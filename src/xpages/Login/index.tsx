import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Modal, Radio, Select, Space, Table, Tag, message } from 'antd';
import styles from './index.module.css';
import type { LoginProps } from './types';

import VisualDiagram, { VisualToolbarConfig } from '@horsecoder/visual-core';


import {
  VisualCanvasConfig,
  VisualElementConfig,
  VisualElementProps,
  VisualLinkConfig,
} from '@horsecoder/visual-core';
import StandardModelEntityWrapper from '@/components/StandardModelEntity/wrapper';
import StandardModelLinkWrapper from '@/components/StandardModelLink/wrapper';
import { refreshCanvasLocked, setView } from './handler/handler/diagramHandler';

import { first_test } from './test/first_test';
import { user_favorites_test } from './test/user_favorites_test';
import { user_excel_test } from './test/user_excel_test';
import { mem_flow_orchestration_test } from './test/mem_flow_orchestration_test';
import { flowMemRecall, flowMemStore, flowMemUpdate } from '@/src/flows/mem';
import { getEvalCases, getEvalHealth, getEvalRun, startEvalRun } from '@/src/flows/eval';
import type { EvalCase, EvalHealth, EvalRun } from '@/src/flows/eval';

const ALL_CASE_ID = 'ALL';


/**
 * 流程/节点卡片渲染：参考标准模型实体的标题栏样式
 */
const FlowNodeEntity: React.FC<VisualElementProps> = ({ element, pendant }) => {
  const detail = (pendant?.data?.detail ?? {}) as {
    node?: { title?: string; reference?: string };
    flow?: { flowTitle?: string; name?: string };
    fields?: Array<{ field?: { fieldTitle?: string; name?: string } }>;
  };
  const title = detail.node?.title ?? detail.flow?.flowTitle ?? element.state.name;
  const reference = detail.node?.reference ?? detail.flow?.name ?? '';
  const subtitle = reference.startsWith('@') ? reference.split('/').pop() : reference;
  const fieldLabels = (detail.fields ?? [])
    .map((item) => item.field?.fieldTitle ?? item.field?.name)
    .filter((label): label is string => Boolean(label))
    .slice(0, 2);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#fff',
        border: '1px solid #eee',
        borderRadius: 6,
      }}
    >
      <div
        style={{
          padding: '4px 8px',
          background: element.state.color || '#5cdbd3',
          color: '#fff',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: '28px',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          padding: '6px 8px',
          color: '#666',
          fontSize: 12,
          overflow: 'hidden',
        }}
      >
        {fieldLabels.length > 0
          ? fieldLabels.map((label) => (
            <div
              key={label}
              style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {label}
            </div>
          ))
          : subtitle && (
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {subtitle}
            </div>
          )}
      </div>
    </div>
  );
};

/**
 * 组件布局: 登录
 */
const LoginPage: React.FC<LoginProps> = () => {



  // 内部数据: diagramRefInner(diagramRef)
  const diagramRef = useRef<any>(null);
  // 内部数据: 工具栏配置(toolbarConfig)
  const toolbarConfig: VisualToolbarConfig = useMemo(() => [], []);

  // 记忆编排试运行：STORE -> RECALL -> UPDATE
  const [memRunning, setMemRunning] = useState(false);
  const [memLog, setMemLog] = useState('');

  // PAST-Bench 10 条问题：本地 eval 桥
  const [evalHealth, setEvalHealth] = useState<EvalHealth | null>(null);
  const [evalCases, setEvalCases] = useState<EvalCase[]>([]);
  const [evalCaseId, setEvalCaseId] = useState('');
  const [evalArm, setEvalArm] = useState<'baseline' | 'harness' | 'both'>('both');
  const [evalMode, setEvalMode] = useState<'replay' | 'real'>('replay');
  const [evalRun, setEvalRun] = useState<EvalRun | null>(null);
  const [evalStarting, setEvalStarting] = useState(false);
  const [evalError, setEvalError] = useState('');

  const refreshEvalMeta = async () => {
    try {
      const health = await getEvalHealth();
      setEvalHealth(health);
    } catch {
      setEvalHealth(null);
    }
    try {
      const response = await getEvalCases();
      setEvalCases(response.cases || []);
      setEvalCaseId((current) => current || response.cases?.[0]?.id || '');
    } catch {
      setEvalCases([]);
    }
  };

  useEffect(() => {
    void refreshEvalMeta();
  }, []);

  // 切到真实重跑时重新做一次后端校验（embedding key 可能刚配好/后端刚重启）。
  useEffect(() => {
    if (evalMode === 'real') {
      void refreshEvalMeta();
    }
  }, [evalMode]);

  useEffect(() => {
    if (!evalRun || evalRun.status !== 'running') {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const next = await getEvalRun(evalRun.run_id);
        setEvalRun(next);
      } catch {
        // 轮询失败不覆盖当前结果，下一次继续
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [evalRun?.run_id, evalRun?.status]);

  // Agent key 由 eval 桥进程读取；Embedding key 由 eval 桥调用后端 flow 实际验证。
  const agentKeyMissing = !!evalHealth && !evalHealth.agent_key;
  const embeddingKeyMissing = !!evalHealth && evalHealth.flow_backend && !evalHealth.embedding_key;

  const selectedEvalCase = evalCases.find((item) => item.id === evalCaseId);

  // summary.json 是按臂嵌套的 [{ baseline, harness }]，这里展开成表格行。
  const evalSummaryRows = (evalRun?.summary ?? []).map((row) => {
    const baseline = (row.baseline ?? {}) as Record<string, any>;
    const harness = (row.harness ?? {}) as Record<string, any>;
    const before = typeof baseline.score === 'number' ? baseline.score : null;
    const after = typeof harness.score === 'number' ? harness.score : null;
    return {
      case_id: baseline.case_id ?? harness.case_id ?? '',
      task_id: baseline.task_id ?? harness.task_id ?? '',
      before,
      after,
      delta: before !== null && after !== null ? after - before : null,
    };
  });

  const handleStartEval = async () => {
    if (evalCaseId !== ALL_CASE_ID && !selectedEvalCase) {
      return;
    }
    setEvalStarting(true);
    setEvalError('');
    setEvalRun(null);
    try {
      const run = await startEvalRun({
        case_id: evalCaseId,
        arm: evalArm,
        mode: evalMode,
      });
      setEvalRun(run);
    } catch (error) {
      const missing = (error as Error & { missing?: string[] }).missing;
      setEvalError(
        missing?.length
          ? `${error instanceof Error ? error.message : String(error)}（缺少：${missing.join('、')}）`
          : error instanceof Error
            ? error.message
            : String(error),
      );
    } finally {
      setEvalStarting(false);
    }
  };

  const handleRunMemOrchestration = async () => {
    setMemRunning(true);
    setMemLog('');
    const storePath = 'D:/tmp/platform_mem_demo.json';
    const taskScope = 'platform_demo';
    const base = {
      storePath,
      embedModel: 'qwen3.7-text-embedding',
      vectorThreshold: 0.2,
      finalThreshold: 30,
    };
    const logs: string[] = [];
    try {
      const storeRes = await flowMemStore({
        ...base,
        userText: 'Remember the platform demo fact for project ALPHA.',
        phase: 'end',
        taskFinished: true,
        rawContent: 'Platform demo fact: the code phrase for project ALPHA is BLUE-FALCON.',
        memoryType: 'fact',
        memKey: 'platform_demo:fact:1',
        taskScope,
        keywordsJson: JSON.stringify(['BLUE-FALCON', 'ALPHA']),
        sessionId: 'platform-demo-store',
      });
      logs.push(`[1] STORE  -> ${JSON.stringify(storeRes.data.value)}`);

      const recallRes = await flowMemRecall({
        ...base,
        queryText: 'What is the code phrase for project ALPHA?',
        queryKeywordsJson: JSON.stringify(['BLUE-FALCON', 'ALPHA']),
        queryTaskType: taskScope,
        perTypeTopK: 1,
      });
      logs.push(`[2] RECALL -> ${JSON.stringify(recallRes.data.value)}`);

      const updateRes = await flowMemUpdate({
        ...base,
        queryText: 'Correction: the code phrase for project ALPHA is now RED-FALCON.',
        queryKeywordsJson: JSON.stringify(['BLUE-FALCON', 'ALPHA']),
        queryTaskType: taskScope,
        newRawContent: 'Platform demo fact (corrected): the code phrase for project ALPHA is RED-FALCON.',
        memoryType: 'fact',
        memKey: 'platform_demo:fact:1',
        taskScope,
        newKeywordsJson: JSON.stringify(['RED-FALCON', 'ALPHA']),
        sessionId: 'platform-demo-update',
        trigger: 'correction',
        now: Date.now(),
      });
      logs.push(`[3] UPDATE -> ${JSON.stringify(updateRes.data.value)}`);
      message.success('记忆编排运行完成');
    } catch (error) {
      logs.push(`[ERROR] ${error instanceof Error ? error.message : String(error)}`);
      message.error('记忆编排运行失败');
    } finally {
      setMemLog(logs.join('\n\n'));
      setMemRunning(false);
    }
  };

  useEffect(() => {
    if (diagramRef.current) {
      refreshCanvasLocked(diagramRef, false);
      setView(diagramRef, mem_flow_orchestration_test);
    };
  }, [])




  const elementConfig: VisualElementConfig = useMemo(
    () => ({
      components: {
        model: {
          component: StandardModelEntityWrapper,
          minSize: {
            width: 100,
            height: 55,
          },
        },
        flow: {
          component: FlowNodeEntity,
          minSize: {
            width: 140,
            height: 85,
          },
        },
        node: {
          component: FlowNodeEntity,
          minSize: {
            width: 120,
            height: 70,
          },
        },
      },
    }),
    [],
  );

  const linkConfig: VisualLinkConfig = useMemo(
    () => ({
      components: {
        relation: {
          component: StandardModelLinkWrapper,
          hasArrow: true,
          showName: true,
        },
        route: {
          component: StandardModelLinkWrapper,
          hasArrow: true,
          showName: true,
        },
      },
    }),
    [],
  );

    const canvasConfig: VisualCanvasConfig = useMemo(
    () => ({
      toolbarConfig,
      elementConfig,
      linkConfig,
      globalConfig: {
        gridSize: 25,
      },
    }),
    [toolbarConfig, elementConfig, linkConfig],
  );


  return (
    <>
      <div
        className={styles.div}
      >
        <Button
          className={styles.divButton0}
          type="primary"
          loading={memRunning}
          onClick={handleRunMemOrchestration}
        >
          {memRunning ? '运行中...' : '运行记忆编排'}
        </Button>
      </div>
      <div
        style={{
          position: 'fixed',
          top: 64,
          right: 12,
          zIndex: 20,
          width: 420,
          maxHeight: '72vh',
          overflow: 'auto',
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          padding: 12,
          fontSize: 12,
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 8 }}>PAST-Bench 10 条问题（eval 桥）</div>
        {!evalHealth ? (
          <Alert
            type="warning"
            showIcon
            title="评测服务未启动"
            description="pnpm dev 会自动拉起；也可手动运行：python -m uvicorn eval.serve:app --host 127.0.0.1 --port 8765"
            action={<Button size="small" onClick={refreshEvalMeta}>刷新</Button>}
          />
        ) : (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Space size={4} wrap>
              <Tag color={evalHealth.flow_backend ? 'green' : 'red'}>
                flow {evalHealth.flow_backend ? 'OK' : '离线'}
              </Tag>
              <Tag color={evalHealth.agent_key ? 'green' : 'orange'}>
                Agent key {evalHealth.agent_key ? 'OK' : '缺失'}
              </Tag>
              <Tag color={!evalHealth.flow_backend ? 'default' : evalHealth.embedding_key ? 'green' : 'red'}>
                Embedding key {!evalHealth.flow_backend ? '-' : evalHealth.embedding_key ? 'OK' : '异常'}
              </Tag>
              <Button size="small" type="link" onClick={refreshEvalMeta}>刷新</Button>
            </Space>
            <div>
              <div style={{ color: '#666', marginBottom: 4 }}>选择 case</div>
              <Select
                style={{ width: '100%' }}
                value={evalCaseId || undefined}
                placeholder="选择 P01–P10"
                onChange={setEvalCaseId}
                options={[
                  { value: ALL_CASE_ID, label: '全部 10 条（P01–P10）' },
                  ...evalCases.map((item) => ({
                    value: item.id,
                    label: `${item.id} · ${item.task_id}`,
                  })),
                ]}
              />
            </div>
            <div>
              <div style={{ color: '#666', marginBottom: 4 }}>对照臂</div>
              <Radio.Group
                value={evalArm}
                onChange={(event) => setEvalArm(event.target.value)}
                optionType="button"
                buttonStyle="solid"
                options={[
                  { label: '基线', value: 'baseline' },
                  { label: '人工编排', value: 'harness' },
                  { label: '两者都跑', value: 'both' },
                ]}
              />
            </div>
            <div>
              <div style={{ color: '#666', marginBottom: 4 }}>运行方式</div>
              <Radio.Group
                value={evalMode}
                onChange={(event) => setEvalMode(event.target.value)}
                options={[
                  { label: '回放（无需 key）', value: 'replay' },
                  { label: '真实重跑', value: 'real' },
                ]}
              />
            </div>
            {evalMode === 'real' && agentKeyMissing && (
              <Alert
                type="warning"
                showIcon
                title="真实重跑缺少 Agent 密钥"
                description="缺少：QWEN_API_KEY。请在启动 eval 桥的终端（pnpm dev 所在终端）配置后重启；回放模式不需要 key。"
              />
            )}
            {evalMode === 'real' && embeddingKeyMissing && (
              <Alert
                type="error"
                showIcon
                title="后端 embedding 校验失败"
                description={`${evalHealth?.embedding_error || '后端无法调用 embedding 服务'}。请在后端启动环境中配置 EMBEDDING_API_KEY 并重启 39910。`}
              />
            )}
            {evalMode === 'real' && !evalHealth.flow_backend && (
              <Alert
                type="error"
                showIcon
                title="flow 后端不可达"
                description={evalHealth.flow_error || `请先启动后端 ${evalHealth.runner_url || ''}`}
              />
            )}
            <Button
              type="primary"
              block
              loading={evalStarting}
              disabled={
                !evalCaseId ||
                (evalMode === 'real' &&
                  (agentKeyMissing || embeddingKeyMissing || !evalHealth.flow_backend))
              }
              onClick={handleStartEval}
            >
              {evalCaseId === ALL_CASE_ID ? '运行全部 10 条' : '运行选中 case'}
            </Button>
            {evalError && <Alert type="error" showIcon title={evalError} />}
            {evalRun && (
              <div>
                <Space size={4} wrap>
                  <Tag
                    color={
                      evalRun.status === 'running'
                        ? 'blue'
                        : evalRun.status === 'completed'
                          ? 'green'
                          : 'red'
                    }
                  >
                    {evalRun.status}
                  </Tag>
                  <span style={{ color: '#888' }}>{evalRun.run_id}</span>
                </Space>
                {evalSummaryRows.length > 0 && (
                  <Table
                    size="small"
                    pagination={false}
                    style={{ marginTop: 8 }}
                    rowKey={(row) => row.case_id}
                    dataSource={evalSummaryRows}
                    columns={[
                      {
                        title: 'Case',
                        dataIndex: 'case_id',
                        render: (_: unknown, row: Record<string, any>) => (
                          <div>
                            <div>{row.case_id}</div>
                            <div style={{ color: '#999', fontSize: 10, wordBreak: 'break-all' }}>
                              {row.task_id}
                            </div>
                          </div>
                        ),
                      },
                      {
                        title: '基线',
                        dataIndex: 'before',
                        render: (value: number | null) =>
                          value === null ? '-' : value.toFixed(2),
                      },
                      {
                        title: '人工编排',
                        dataIndex: 'after',
                        render: (value: number | null) =>
                          value === null ? '-' : value.toFixed(2),
                      },
                      {
                        title: '提升',
                        dataIndex: 'delta',
                        render: (value: number | null) =>
                          value === null
                            ? '-'
                            : `${value >= 0 ? '+' : ''}${value.toFixed(2)}`,
                      },
                    ]}
                  />
                )}
                {evalRun.log_tail && (
                  <pre
                    style={{
                      marginTop: 8,
                      marginBottom: 0,
                      padding: 8,
                      maxHeight: 180,
                      overflow: 'auto',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-all',
                      background: '#fafafa',
                      borderRadius: 6,
                      fontSize: 11,
                      lineHeight: 1.5,
                    }}
                  >
                    {evalRun.log_tail}
                  </pre>
                )}
              </div>
            )}
          </Space>
        )}
      </div>
      <VisualDiagram
        // className={styles.divDiv0}
        ref={diagramRef}
        // {...props.actions.eventsDiv}
        canvasConfig={canvasConfig}
      />
      <Modal
        open={Boolean(memLog)}
        title="记忆编排运行结果（STORE → RECALL → UPDATE）"
        footer={null}
        width={760}
        onCancel={() => setMemLog('')}
      >
        <pre
          style={{
            margin: 0,
            padding: 12,
            maxHeight: 480,
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
            background: '#fafafa',
            borderRadius: 6,
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          {memLog}
        </pre>
      </Modal>
    </>
  );
};

export default LoginPage;
