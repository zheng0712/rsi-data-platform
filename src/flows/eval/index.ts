/**
 * 本地评测桥（eval/serve.py）的前端调用。
 * 开发环境由 next.config.ts 将 /eval-api/* rewrite 到 http://localhost:8765/*。
 */

export interface EvalCase {
  id: string;
  task_id: string;
  family_id: string;
  family_path: string;
  sequence: string[];
  grade_episode: string;
  reference?: {
    before?: { score?: number; passed?: boolean; components?: Record<string, number> };
    after?: { score?: number; passed?: boolean; components?: Record<string, number> };
  };
}

export interface EvalHealth {
  ok: boolean;
  /** eval 桥进程（Hermes）读取的 QWEN_API_KEY。 */
  agent_key: boolean;
  /** eval 桥实际调用后端 flow 验证：后端进程的 EMBEDDING_API_KEY 是否可用。 */
  embedding_key: boolean;
  embedding_error?: string;
  flow_backend: boolean;
  flow_error?: string;
  runner_url?: string;
}

export interface EvalRun {
  run_id: string;
  case_id: string;
  arm: string;
  mode: string;
  status: 'running' | 'completed' | 'failed';
  returncode?: number | null;
  log_tail?: string;
  summary?: Array<Record<string, any>>;
  started_at?: string;
  finished_at?: string;
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/eval-api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.detail;
    const message = typeof detail === 'string' ? detail : detail?.message ?? `HTTP ${response.status}`;
    const error = new Error(message) as Error & { missing?: string[] };
    error.missing = detail?.missing;
    throw error;
  }
  return payload as T;
};

export const getEvalHealth = (): Promise<EvalHealth> => request<EvalHealth>('/health');

export const getEvalCases = (): Promise<{ cases: EvalCase[] }> => request('/cases');

export const startEvalRun = (body: {
  case_id: string;
  arm: 'baseline' | 'harness' | 'both';
  mode: 'real' | 'replay';
}): Promise<EvalRun> =>
  request<EvalRun>('/runs', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const getEvalRun = (runId: string): Promise<EvalRun> => request<EvalRun>(`/runs/${runId}`);
