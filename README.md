# rsi-flow-platform

上游：`https://github.com/ymxiong/rsi-flow-platform`（`dev_main` / `a82a93a`）

## 相对上游的改动

| 文件 | 类型 | 说明 |
|---|---|---|
| `src/xpages/Login/index.tsx` | 修改 | 保留“运行记忆编排”，新增 P01–P10 选择、基线/人工编排、回放/真实重跑面板 |
| `next.config.ts` | 修改 | 新增 `/eval-api/*` → `http://localhost:8765/*` rewrite |
| `package.json` | 修改 | `dev` 改为 `node scripts/dev.mjs`，新增 `dev:web` |
| `.gitignore` | 修改 | 忽略根目录 `dist/` |
| `scripts/dev.mjs` | 新增 | `pnpm dev` 自动启动 eval 桥，可查找 `../eval` 或 `../experiment/eval` |
| `src/flows/mem/index.ts` | 新增 | STORE / RECALL / UPDATE 调用封装 |
| `src/flows/eval/index.ts` | 新增 | eval 桥的 `/health`、`/cases`、`/runs` 调用封装 |
| `src/xpages/Login/test/mem_flow_orchestration_test.tsx` | 新增 | 三条记忆流程的画布定义 |

## 说明

- 本仓库只含前端；`rsi-flow-visual` 需单独 clone 到同级目录，供 `package.json` 的 `file:../rsi-flow-visual` 使用。
- 老师验收从首页右侧面板选择 case；eval 桥在实验仓库单独启动（`:8765`）。
