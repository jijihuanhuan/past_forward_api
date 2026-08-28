import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const root = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await readFile(path.join(root, 'hackathon.config.json'), 'utf8'));
const publicDir = path.join(root, 'public');
const zhihuSkillDir = path.join(root, '.codex', 'skills', 'zhihu');
const execFileAsync = promisify(execFile);
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
]);

function headers(type = 'application/json; charset=utf-8') {
  return {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  };
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, headers());
  response.end(JSON.stringify(payload));
}

function httpError(statusCode, message, code = 'ERROR') {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function clampInt(value, min, max, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

async function resolveCliPath() {
  try {
    const { stdout } = await execFileAsync(
      '/bin/bash',
      [path.join(zhihuSkillDir, 'scripts', 'run.sh'), 'status'],
      { timeout: 15000 },
    );
    return JSON.parse(stdout)?.cli?.binary_path || null;
  } catch {
    return null;
  }
}

let cliPathPromise;
function getCliPath() {
  cliPathPromise ??= resolveCliPath();
  return cliPathPromise;
}

async function runCli(args, timeout = 30000) {
  const cli = await getCliPath();
  if (!cli) throw httpError(503, 'zhihu-cli 不可用，请先安装并配置官方 Skill。', 'CLI_UNAVAILABLE');
  try {
    const { stdout } = await execFileAsync(cli, args, { timeout });
    const payload = JSON.parse(stdout);
    if (payload && payload.Code !== undefined && payload.Code !== 0) {
      throw httpError(502, payload.Message || `开放平台错误 ${payload.Code}`, `API_${payload.Code}`);
    }
    return payload && Object.prototype.hasOwnProperty.call(payload, 'Data') ? payload.Data : payload;
  } catch (error) {
    if (error.statusCode) throw error;
    let detail = '命令执行失败';
    try {
      const raw = error.stdout || error.stderr;
      if (raw) detail = JSON.parse(raw)?.error?.message || String(raw).trim();
    } catch {
      detail = error?.message || detail;
    }
    throw httpError(502, detail, 'COMMAND_FAILED');
  }
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8').trim();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw httpError(400, '请求体必须是合法 JSON。', 'BAD_JSON');
  }
}

async function handleHot(url) {
  const limit = clampInt(url.searchParams.get('limit'), 1, 30, 10);
  const data = await runCli(['hot', '--limit', String(limit)]);
  const items = data.Items || [];
  return { ok: true, items, total: data.Total ?? items.length };
}

async function handleSearch(url) {
  const query = String(url.searchParams.get('q') || '').trim().slice(0, 100);
  if (!query) throw httpError(400, '缺少搜索关键词 q。', 'QUERY_REQUIRED');
  const type = url.searchParams.get('type') === 'zhihu' ? 'zhihu' : 'global';
  const maxCount = type === 'zhihu' ? 10 : 20;
  const count = clampInt(url.searchParams.get('count'), 1, maxCount, 10);
  const args =
    type === 'zhihu'
      ? ['search', 'zhihu', '--query', query, '--count', String(count)]
      : ['search', 'global', '--query', query, '--count', String(count)];
  const data = await runCli(args);
  return { ok: true, type, searchHashId: data.SearchHashId || null, items: data.Items || [] };
}

async function handleAnswer(body) {
  const query = String(body.query || '').trim().slice(0, 500);
  if (!query) throw httpError(400, '缺少问题 query。', 'QUERY_REQUIRED');
  const model = ['zhida-fast-1p5', 'zhida-thinking-1p5', 'zhida-agent'].includes(body.model) ? body.model : 'zhida-fast-1p5';
  const payload = await runCli(['answer', '--query', query, '--model', model], 120000);
  return { ok: true, model, answer: payload.choices?.[0]?.message?.content || '' };
}

async function handleMeContents(url) {
  const type = String(url.searchParams.get('type') || 'all');
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10);
  const data = await runCli(['me', 'contents', '--type', type, '--limit', String(limit)]);
  return { ok: true, items: data.Items || [], paging: data.Paging || null };
}

async function handleMeFollowees(url) {
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10);
  const data = await runCli(['me', 'followees', '--limit', String(limit)]);
  return { ok: true, items: data.Items || [], paging: data.Paging || null };
}

async function handleFavoritesRecent(url) {
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10);
  const data = await runCli(['me', 'favorites', 'recent', '--limit', String(limit)]);
  return { ok: true, items: data.Items || [] };
}

async function handleFavoritesLists(url) {
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10);
  const data = await runCli(['me', 'favorites', 'lists', '--limit', String(limit)]);
  return { ok: true, items: data.Items || [] };
}

async function handleKnowledgeBases(url) {
  const scope = ['all', 'created', 'subscribed'].includes(url.searchParams.get('scope')) ? url.searchParams.get('scope') : 'all';
  const data = await runCli(['knowledge', 'bases', '--scope', scope]);
  return { ok: true, items: data.Items || [] };
}

async function handleKnowledgeItems(url) {
  const baseId = String(url.searchParams.get('baseId') || '').trim();
  if (!baseId) throw httpError(400, '缺少知识库 ID baseId。', 'BASE_REQUIRED');
  const limit = clampInt(url.searchParams.get('limit'), 1, 20, 10);
  const data = await runCli(['knowledge', 'items', '--base-id', baseId, '--limit', String(limit)]);
  return { ok: true, items: data.Items || [], cursor: data.Cursor || null, hasMore: data.HasMore ?? false };
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${config.host}:${config.port}`);
  try {
    if (request.method === 'GET' && url.pathname === '/api/health') {
      sendJson(response, 200, { ok: true, project: config.projectName, oauthEnabled: false });
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/hot') {
      sendJson(response, 200, await handleHot(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/search') {
      sendJson(response, 200, await handleSearch(url));
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/answer') {
      sendJson(response, 200, await handleAnswer(await readJsonBody(request)));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/me/contents') {
      sendJson(response, 200, await handleMeContents(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/me/followees') {
      sendJson(response, 200, await handleMeFollowees(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/me/favorites/recent') {
      sendJson(response, 200, await handleFavoritesRecent(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/me/favorites/lists') {
      sendJson(response, 200, await handleFavoritesLists(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/knowledge/bases') {
      sendJson(response, 200, await handleKnowledgeBases(url));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/knowledge/items') {
      sendJson(response, 200, await handleKnowledgeItems(url));
      return;
    }
    if (request.method !== 'GET') {
      sendJson(response, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
      return;
    }
    const requested = url.pathname === '/' ? '/index.html' : url.pathname;
    const filePath = path.join(publicDir, path.normalize(requested));
    if (!filePath.startsWith(publicDir) || !existsSync(filePath)) {
      sendJson(response, 404, { ok: false, error: 'NOT_FOUND' });
      return;
    }
    response.writeHead(200, headers(contentTypes.get(path.extname(filePath)) || 'application/octet-stream'));
    response.end(await readFile(filePath));
  } catch (error) {
    sendJson(response, error.statusCode || 500, { ok: false, error: error.code || 'ERROR', detail: error.message });
  }
});

server.listen(config.port, config.host, () => {
  process.stdout.write(`zhihu-demo: http://${config.host}:${config.port}/\n`);
});

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
