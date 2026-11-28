# rsi-flow-platform

前端页面与编排画布（发布仓库对应 `rsi-data-platform`）。首页 `/` 提供两个入口：

1. **运行记忆编排**：固定执行 `STORE → RECALL → UPDATE`，验证平台 → flow 引擎链路。
2. **PAST-Bench 10 条问题（eval 桥）**：选择 P01–P10、基线/人工编排、回放/真实重跑，展示前后分数。

## 上游基准

- 原作者仓库：`https://github.com/ymxiong/rsi-flow-platform`
- 基线分支 / 提交：`dev_main` / `a82a93a0581bf1c298274c44cc6af27de4ffab0f`
- 说明：上游默认分支是 `master`；本仓库基于 `dev_main`，与之前保留的 `.git-backup` 基线一致。
- 对比方式：以上游 `dev_main` 为基准，对比当前工作区。

## 相对上游的改动

| 文件 | 类型 | 说明 |
|---|---|---|
| `src/xpages/Login/index.tsx` | 修改 | +502 / −9：保留“运行记忆编排”，新增 P01–P10 选择、基线/人工编排、回放/真实重跑面板 |
| `next.config.ts` | 修改 | 新增 `/eval-api/*` → `http://localhost:8765/*` rewrite |
| `package.json` | 修改 | `dev` 改为 `node scripts/dev.mjs`，新增 `dev:web` |
| `.gitignore` | 修改 | 增加 `dist/` |
| `scripts/dev.mjs` | 新增 | `pnpm dev` 自动拉起 eval 桥；桥不存在或 `EVAL_BRIDGE=0` 时跳过 |
| `src/flows/mem/index.ts` | 新增 | STORE / RECALL / UPDATE 三条 flow 的调用封装 |
| `src/flows/eval/index.ts` | 新增 | eval 桥 `/health`、`/cases`、`/runs` 调用封装 |
| `src/xpages/Login/test/mem_flow_orchestration_test.tsx` | 新增 | 三条记忆流程的画布定义 |
| `README.md` | 修改 | 本文件（独立仓库说明） |

> 本次对比中，`node_horsecoder` 目录与上游 tracked 内容一致，未检测到需要提交的 tracked 改动；如果本地存在未跟踪的 vendor 修改，不会自动进入仓库。

## 页面说明

- 右上角面板显示 `flow / Agent key` 状态；Embedding key 由 flow 后端进程读取，前端不检测；
- 真实重跑缺 Agent key 时提示并禁用运行按钮；
- 回放模式不需要 key；
- 底部弹窗保留原「运行记忆编排」的 `STORE → RECALL → UPDATE` 原始 JSON 结果。

## 独立仓库运行

### 依赖

- Node 24、pnpm
- 后端 flow 引擎：`http://localhost:39910`（另一个独立仓库）
- `@horsecoder/visual-core`：`package.json` 使用 `file:../rsi-flow-visual`。独立 clone 时把 `rsi-flow-visual` 放在同级目录，或把依赖改为你的 git/npm 地址。
- eval 桥（可选）：在实验仓库根目录运行 `python -m uvicorn eval.serve:app --host 127.0.0.1 --port 8765`；**`eval/` 是独立实验仓库，不属于本前端仓库**。本仓库只通过 `/eval-api` rewrite 调它，不包含 eval 源码。`scripts/dev.mjs` 会尝试查找 `../eval` 或 `../experiment/eval`。

### 启动

```bash
pnpm install

# 只启动前端
pnpm dev:web
# 或跳过 eval 桥
EVAL_BRIDGE=0 pnpm dev
# PowerShell: $env:EVAL_BRIDGE="0"; pnpm dev

# 如果同级目录已 clone 了 rsi-flow-visual，且实验仓库在 ../experiment，可直接：
pnpm dev
# http://localhost:3000
```

`pnpm dev` 的 eval 桥逻辑：

| 命令 / 环境变量 | 行为 |
|---|---|
| `pnpm dev` | 依次查找 `../eval/serve.py`、`../experiment/eval/serve.py`；找到后启动 bridge，再启动前端 |
| `pnpm dev:web` | 只启动前端 |
| `EVAL_BRIDGE=0 pnpm dev` | 跳过 bridge |
| `EVAL_DIR=...` | 显式指定实验仓库的 `eval/` 目录 |
| `EVAL_PY=...` | 指定 Python 解释器；默认优先实验仓库 `.venv` |

开发环境 rewrite：

```text
/flowTesting-core/*  -> http://localhost:39910/*
/eval-api/*          -> http://localhost:8765/*
```

> 评测面板依赖 `pnpm dev` / `pnpm dev:web` 的 dev rewrite；`next build` 的静态导出不包含这些 rewrite。

### 真实重跑

- eval 桥进程需要 `QWEN_API_KEY`（或 `DASHSCOPE_API_KEY`）；
- 后端进程需要 `EMBEDDING_API_KEY`；
- 缺 key 时面板会提示，真实重跑按钮禁用；回放模式仍可用。

## 配套仓库

四个仓库保持独立，按需 clone：

| 仓库 | 地址 |
|---|---|
| 后端项目 | `https://github.com/zheng0712/rsi-data-spring-boot` |
| 前端项目 | `https://github.com/zheng0712/rsi-data-platform` |
| 前端编排框架 | `https://github.com/zheng0712/rsi-data-visual` |
| 后端编排框架 | `https://github.com/zheng0712/rsi-flow` |
| 实验包 / 数据集 | `https://github.com/zheng0712/cross-session_experience_storage` |

> 地址中的 `zheng0712` / `rsi-data-*` 按你的实际 GitHub 仓库替换。

## 常见问题

- **面板显示评测服务未启动**：确认 bridge 终端有 `Uvicorn running on http://127.0.0.1:8765`；独立仓库中没有 `../eval` 时，需要从实验仓库手动启动 bridge。
- **运行记忆编排失败**：确认后端 39910 已启动，且后端进程设置了 `EMBEDDING_API_KEY`。
- **真实重跑按钮禁用**：检查 eval 桥进程是否设置了 `QWEN_API_KEY`，然后点“刷新”。
- **真实重跑召回 401/700**：`EMBEDDING_API_KEY` 由后端进程读取，需在后端启动环境中配置并重启 39910。
- **pnpm install 找不到 visual-core**：把 `rsi-flow-visual` clone 到同级目录，或把 `package.json` 的 `file:../rsi-flow-visual` 改成你的依赖地址。
