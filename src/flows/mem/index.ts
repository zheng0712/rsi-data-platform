import request from '@/utils/axios';
import type { StandardPromise } from '@/utils/axios';

/**
 * 记忆编排流程的前端调用封装。
 * 与 harness 调用的是同一个引擎端点：POST /flowTesting-core/api/engine/flow
 * （开发环境由 next.config.ts rewrite 到 http://localhost:39910）
 */

export interface MemFlowBaseParams {
  storePath: string;
  embedModel: string;
  vectorThreshold: number;
  finalThreshold: number;
}

export interface MemStoreParams extends MemFlowBaseParams {
  userText: string;
  phase: string;
  taskFinished: boolean;
  rawContent: string;
  memoryType: string;
  memKey: string;
  taskScope: string;
  keywordsJson: string;
  sessionId: string;
}

export interface MemStoreResult {
  itemId?: string;
  action?: string;
  matched?: boolean;
  reason?: string;
}

export interface MemRecallParams extends MemFlowBaseParams {
  queryText: string;
  queryKeywordsJson: string;
  queryTaskType: string;
  perTypeTopK: number;
}

export interface MemRecallResult {
  selectedJson?: string;
  selectedIds?: string;
  selectedItemId?: string;
  injectedText?: string;
  hit?: boolean;
  detail?: string;
}

export interface MemUpdateParams extends MemFlowBaseParams {
  queryText: string;
  queryKeywordsJson: string;
  queryTaskType: string;
  newRawContent: string;
  memoryType: string;
  memKey: string;
  taskScope: string;
  newKeywordsJson: string;
  sessionId: string;
  trigger: string;
  now: number;
}

export interface MemUpdateResult {
  itemId?: string;
  action?: string;
  deprecatedId?: string;
  hit?: boolean;
}

const MEM_STORE_FLOW = '@cn.edu.whu/FLOW_MEM_STORE';
const MEM_RECALL_FLOW = '@cn.edu.whu/FLOW_MEM_RECALL';
const MEM_UPDATE_FLOW = '@cn.edu.whu/FLOW_MEM_UPDATE';

export const flowMemStore = async (params: MemStoreParams): StandardPromise<MemStoreResult> => {
  return request('/flowTesting-core/api/engine/flow', {
    method: 'POST',
    data: { flowId: MEM_STORE_FLOW, params },
  });
};

export const flowMemRecall = async (params: MemRecallParams): StandardPromise<MemRecallResult> => {
  return request('/flowTesting-core/api/engine/flow', {
    method: 'POST',
    data: { flowId: MEM_RECALL_FLOW, params },
  });
};

export const flowMemUpdate = async (params: MemUpdateParams): StandardPromise<MemUpdateResult> => {
  return request('/flowTesting-core/api/engine/flow', {
    method: 'POST',
    data: { flowId: MEM_UPDATE_FLOW, params },
  });
};
