#!/usr/bin/env node
/**
 * pnpm dev：先拉起 eval 桥（python -m uvicorn eval.serve:app），再启动 next dev。
 * 任一侧退出都会结束整组进程；桥启动失败只告警，不影响前端。
 *
 * 环境变量：
 *   EVAL_PY      指定 Python 解释器（默认优先仓库根 .venv，其次 python/python3）
 *   EVAL_BRIDGE  设为 0 可跳过 eval 桥，只启动前端
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const PLATFORM_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_DIR = path.resolve(PLATFORM_DIR, '..');
const EVAL_DIR = (() => {
  if (process.env.EVAL_DIR) return path.resolve(process.env.EVAL_DIR);
  const candidates = [
    path.join(REPO_DIR, 'eval'),
    path.join(REPO_DIR, 'experiment', 'eval'),
  ];
  return candidates.find((dir) => fs.existsSync(path.join(dir, 'serve.py'))) || candidates[0];
})();
const EVAL_REPO_DIR = path.dirname(EVAL_DIR);
const BRIDGE_PORT = 8765;

const children = [];
let shuttingDown = false;

function log(tag, message) {
  for (const line of String(message).split(/\r?\n/)) {
    if (line.trim()) console.log(`[${tag}] ${line}`);
  }
}

function pipeWithTag(child, tag) {
  child.stdout?.on('data', (chunk) => log(tag, chunk));
  child.stderr?.on('data', (chunk) => log(tag, chunk));
}

function resolvePython() {
  if (process.env.EVAL_PY) return process.env.EVAL_PY;
  for (const root of [EVAL_REPO_DIR, REPO_DIR]) {
    const venvWin = path.join(root, '.venv', 'Scripts', 'python.exe');
    const venvUnix = path.join(root, '.venv', 'bin', 'python');
    if (fs.existsSync(venvWin)) return venvWin;
    if (fs.existsSync(venvUnix)) return venvUnix;
  }
  return process.platform === 'win32' ? 'python' : 'python3';
}

function startBridge() {
  if (process.env.EVAL_BRIDGE === '0') {
    log('eval-bridge', '已按 EVAL_BRIDGE=0 跳过');
    return;
  }
  if (!fs.existsSync(path.join(EVAL_DIR, 'serve.py'))) {
    log('eval-bridge', `未找到 ${EVAL_DIR}，跳过（右侧面板会显示评测服务未启动）`);
    return;
  }
  const python = resolvePython();
  const bridge = spawn(
    python,
    ['-m', 'uvicorn', 'eval.serve:app', '--host', '127.0.0.1', '--port', String(BRIDGE_PORT)],
    { cwd: EVAL_REPO_DIR, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  children.push(bridge);
  pipeWithTag(bridge, 'eval-bridge');
  bridge.on('error', (error) => {
    log('eval-bridge', `启动失败：${error.message}；可用 EVAL_PY 指定解释器，或设 EVAL_BRIDGE=0 跳过`);
  });
  bridge.on('exit', (code) => {
    if (!shuttingDown && code !== 0) {
      log('eval-bridge', `已退出（code=${code}）；若端口 ${BRIDGE_PORT} 被占用请先释放，前端会继续运行`);
    }
  });
}

function startNext() {
  const nextBin = require.resolve('next/dist/bin/next');
  const child = spawn(process.execPath, [nextBin, 'dev', ...process.argv.slice(2)], {
    cwd: PLATFORM_DIR,
    env: process.env,
    stdio: 'inherit',
  });
  children.push(child);
  child.on('exit', (code) => {
    shutdown();
    process.exit(code ?? 0);
  });
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) {
      try {
        child.kill();
      } catch {
        // 已退出
      }
    }
  }
}

process.on('SIGINT', () => {
  shutdown();
  process.exit(0);
});
process.on('SIGTERM', () => {
  shutdown();
  process.exit(0);
});

startBridge();
startNext();
