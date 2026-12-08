#!/usr/bin/env node
/**
 * 课脉 KEMAI UI 全站复查 Hook（turn/end）
 *
 * 设计目标：
 * 1. 兼容原有 turn/end JSON 输入与 _research/ui-review-hook.jsonl 追加日志；
 * 2. 自动读取 kemai/web/src/router/index.ts，输出全部已注册页面路由；
 * 3. 只要本轮检测到前端改动，就必须给出“全站”页面清单，而不是只看改动页；
 * 4. 无法启动浏览器 / 无法读取路由时明确降级（非 0 退出码 + 明确文案），绝不静默通过；
 * 5. --audit 可对全部路由 x 两个视口跑 Playwright，生成报告与截图。
 *
 * 退出码：
 *   0  not-required / audit-pass
 *   1  内部错误
 *   2  needs-review（前端有改动，自动审计尚未运行）
 *   3  degraded / audit-incomplete（浏览器、路由或登录态导致无法验证）
 *   4  audit-fail（自动审计发现阻塞问题）
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HOOK_DIR = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(HOOK_DIR, '..');

const RESEARCH_DIR = '_research';
const LOG_FILE = 'ui-review-hook.jsonl';
const LATEST_FILE = 'ui-review-latest.json';
const STATE_FILE = 'ui-review-state.json';
const ROUTES_FILE = 'ui-review-routes.json';
const CHECKLIST_JSON = 'ui-review-checklist.json';
const CHECKLIST_MD = 'ui-review-checklist.md';
const REPORT_FILE = 'ui-review-report.json';
const REPORT_MD = 'ui-review-report.md';
const SHOTS_DIR = 'ui-review-shots';

const VIEWPORTS = [
  { id: 'desktop', label: '桌面', width: 1440, height: 1000 },
  { id: 'mobile', label: '移动', width: 390, height: 844 },
];

const CHECK_MATRIX = [
  {
    id: 'viewport',
    label: '双视口',
    criteria: '1440x1000 与 390x844 都必须渲染、截图并记录状态',
    mode: 'auto',
  },
  {
    id: 'overflow',
    label: '横向溢出',
    criteria: 'documentElement.scrollWidth <= clientWidth + 1；非横向滚动容器内的元素不得越过视口左右边界',
    mode: 'auto',
  },
  {
    id: 'clipping',
    label: '内容裁切',
    criteria: '文本容器 overflow:hidden 时 scrollHeight <= clientHeight + 2；禁止无省略号截断；按钮/末行不得被固定高度切掉',
    mode: 'auto',
  },
  {
    id: 'fixed-bottom',
    label: '固定底栏遮挡',
    criteria: 'position:fixed 底栏不得覆盖可交互元素或最后一段内容；主内容区 padding-bottom >= 底栏高度；兼容 safe-area',
    mode: 'auto',
  },
  {
    id: 'font',
    label: '字号过小',
    criteria: '正文 >= 14px；任何可见文字不得 < 10px（7-9px 直接判失败）；10-11px 仅限辅助信息且必须确认可读',
    mode: 'auto',
  },
  {
    id: 'touch',
    label: '按钮/触控区',
    criteria: '移动端按钮、链接、输入控件点击区 >= 32x32px（推荐 44x44）；相邻控件间距 >= 8px',
    mode: 'auto',
  },
  {
    id: 'states',
    label: '空/加载/错误状态',
    criteria: '分别拦截接口构造空数据、慢请求、失败响应；三种状态都要有文案与可恢复操作，不得白屏或布局跳动',
    mode: 'manual',
  },
  {
    id: 'console',
    label: '控制台错误',
    criteria: '0 个 pageerror；console error 需逐条解释；后端离线导致的网络错误必须在回答中注明，不能当作通过',
    mode: 'auto',
  },
  {
    id: 'table-dialog-form',
    label: '表格/弹窗/表单窄屏',
    criteria: '窄屏表格可横向滚动且有提示；弹窗 <= 94vw 且底部按钮可达；表单标签/控件不裁切、不溢出',
    mode: 'auto+manual',
  },
  {
    id: 'theme',
    label: '主色/圆角/层级',
    criteria: '主色 #f26b4d、背景 #f6f3ee、强调 #2f8f86；圆角以 10-14px 为主；z-index 分层（底栏 60、浮层 80）；不得出现未收敛的临时色值',
    mode: 'auto+manual',
  },
];

const FRONTEND_ROOTS = [
  'kemai/web/src',
  'kemai/web/index.html',
  'kemai/web/vite.config.ts',
  'kemai/web/package.json',
  'kemai/web/tsconfig.json',
];

const FRONTEND_IGNORE = new Set(['node_modules', 'dist', '.git', '.vite', '.turbo', 'coverage']);

const GLOBAL_UI_FILES = [
  'kemai/web/src/views/AppShell.vue',
  'kemai/web/src/App.vue',
  'kemai/web/src/styles/app.css',
];

const THEME_EXPECTATIONS = [
  { token: '--bg', value: '#f6f3ee' },
  { token: '--coral', value: '#f26b4d' },
  { token: '--teal', value: '#2f8f86' },
  { token: '--el-color-primary', value: '#f26b4d' },
  { token: '--el-border-radius-base', value: '10px' },
];

const EXIT_CODES = {
  'not-required': 0,
  'audit-pass': 0,
  'needs-review': 2,
  degraded: 3,
  'audit-incomplete': 3,
  'audit-fail': 4,
};

const STATUS_LABELS = {
  'not-required': '无需复查（本轮无前端改动）',
  'needs-review': '需要全站复查（自动审计尚未运行）',
  degraded: '降级：无法完成自动验证',
  'audit-pass': '自动审计通过（仍需人工确认三态与弹窗内部）',
  'audit-incomplete': '自动审计未覆盖全部路由',
  'audit-fail': '自动审计发现阻塞问题',
};

function toPosix(value) {
  return String(value).replace(/\\/g, '/');
}

function relFrom(cwd, abs) {
  return toPosix(path.relative(cwd, abs));
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^$()|[\]{}\\]/g, '\\$&');
}

function sha1(value) {
  return createHash('sha1').update(String(value)).digest('hex');
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function clip(value, length) {
  const text = String(value === undefined || value === null ? '' : value);
  return text.length > length ? text.slice(0, length) : text;
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function writeJson(file, value) {
  const text = JSON.stringify(value, null, 2) + '\n';
  const tmp = file + '.tmp-' + process.pid;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  } catch {
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    } catch {
      /* ignore */
    }
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* ignore */
    }
  }
}

function appendLine(file, line) {
  fs.appendFileSync(file, line + '\n');
}

function timeStamp(date) {
  return date.toISOString().replace(/[:.]/g, '-');
}

function routeAccessText(route) {
  if (route.roles && route.roles.length > 0) return route.roles.join('/');
  if (route.public) return '公开';
  return '需登录';
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  return await new Promise((resolve) => {
    let body = '';
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(body);
    };
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) finish();
    });
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
    const timer = setTimeout(finish, 3000);
    if (typeof timer.unref === 'function') timer.unref();
  });
}

function parseArgs(argv) {
  const opts = {
    audit: false,
    force: false,
    json: false,
    shots: false,
    fullPage: false,
    url: null,
    only: null,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--audit') opts.audit = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--shots') opts.shots = true;
    else if (arg === '--full-page') opts.fullPage = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--url=')) opts.url = arg.slice('--url='.length);
    else if (arg === '--url') {
      opts.url = argv[i + 1] || null;
      i += 1;
    } else if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length);
    else if (arg === '--only') {
      opts.only = argv[i + 1] || null;
      i += 1;
    }
  }
  return opts;
}

function printHelp() {
  console.log([
    '用法: node hooks/ui-review.mjs [选项]',
    '',
    '默认（turn/end）：读取路由、检测本轮前端改动、输出全站页面清单并写入 _research。',
    '',
    '选项:',
    '  --audit            用 Playwright 检查全部已注册路由 x 1440x1000 / 390x844',
    '  --url=<地址>       前端地址，默认 KEMAI_WEB_URL 或 http://127.0.0.1:5173/kemai/',
    '  --only=<正则>      只审计匹配的路由（报告会标记为 filtered，不能作为全站通过凭据）',
    '  --shots            审计时保存每个页面截图',
    '  --full-page        截图使用 fullPage',
    '  --force            即使未检测到改动也按“需要复查”处理',
    '  --json             以 JSON 输出本次 Hook 记录',
    '  --help             显示帮助',
    '',
    '环境变量:',
    '  KEMAI_WEB_URL              前端地址',
    '  KEMAI_AUDIT_COOKIE         登录 Cookie（原始 Cookie 头）',
    '  KEMAI_AUDIT_STORAGE_STATE  Playwright storageState 文件路径',
    '  KEMAI_UI_ROUTES_FILE       手动路由清单 JSON（路由解析失败时使用）',
  ].join('\n'));
}

/* ------------------------------------------------------------------ */
/* 路由解析：直接读取 kemai/web/src/router/index.ts                      */
/* ------------------------------------------------------------------ */

function skipQuoted(text, start) {
  const quote = text[start];
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i += 1;
  }
  return i;
}

function skipTrivia(text, start) {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t') {
      i += 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '/') {
      const end = text.indexOf('\n', i);
      i = end < 0 ? text.length : end + 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    break;
  }
  return i;
}

function matchBracket(text, openIndex) {
  const open = text[openIndex];
  const close = open === '[' ? ']' : open === '{' ? '}' : open === '(' ? ')' : '';
  if (!close) return -1;
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '\x60') {
      i = skipQuoted(text, i) - 1;
      continue;
    }
    if (ch === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) {
      i = skipTrivia(text, i) - 1;
      continue;
    }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitObjectList(inner) {
  const parts = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === '"' || ch === "'" || ch === '\x60') {
      i = skipQuoted(inner, i) - 1;
      continue;
    }
    if (ch === '/' && (inner[i + 1] === '/' || inner[i + 1] === '*')) {
      i = skipTrivia(inner, i) - 1;
      continue;
    }
    if (ch === '{' || ch === '[' || ch === '(') depth += 1;
    else if (ch === '}' || ch === ']' || ch === ')') depth -= 1;
    else if (ch === ',' && depth === 0) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(inner.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

function topLevelEntryIndex(body, key) {
  let depth = 0;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === '"' || ch === "'" || ch === '\x60') {
      i = skipQuoted(body, i) - 1;
      continue;
    }
    if (ch === '/' && (body[i + 1] === '/' || body[i + 1] === '*')) {
      i = skipTrivia(body, i) - 1;
      continue;
    }
    if (ch === '{' || ch === '[' || ch === '(') {
      depth += 1;
      continue;
    }
    if (ch === '}' || ch === ']' || ch === ')') {
      depth -= 1;
      continue;
    }
    if (depth === 0 && body.startsWith(key, i)) {
      const before = i === 0 ? '' : body[i - 1];
      const after = body[i + key.length] || '';
      if (!/[A-Za-z0-9_$]/.test(before) && !/[A-Za-z0-9_$]/.test(after)) {
        let j = skipTrivia(body, i + key.length);
        if (body[j] === ':') return i;
      }
    }
  }
  return -1;
}

function valueStart(body, key) {
  const at = topLevelEntryIndex(body, key);
  if (at < 0) return -1;
  let i = skipTrivia(body, at + key.length);
  if (body[i] !== ':') return -1;
  return skipTrivia(body, i + 1);
}

function readStringProp(body, key) {
  const start = valueStart(body, key);
  if (start < 0) return null;
  const quote = body[start];
  if (quote !== '"' && quote !== "'" && quote !== '\x60') return null;
  const end = skipQuoted(body, start);
  if (end <= start) return null;
  return body.slice(start + 1, end - 1).replace(/\\(['"\\])/g, '$1');
}

function readArrayInner(body, key) {
  const start = valueStart(body, key);
  if (start < 0 || body[start] !== '[') return null;
  const end = matchBracket(body, start);
  if (end < 0) return null;
  return body.slice(start + 1, end);
}

function readObjectInner(body, key) {
  const start = valueStart(body, key);
  if (start < 0 || body[start] !== '{') return null;
  const end = matchBracket(body, start);
  if (end < 0) return null;
  return body.slice(start + 1, end);
}

function readMeta(body) {
  const inner = readObjectInner(body, 'meta');
  if (!inner) return { roles: [], public: false, title: null };
  const rolesInner = readArrayInner(inner, 'roles');
  const roles = rolesInner
    ? Array.from(rolesInner.matchAll(/['"]([^'"]+)['"]/g)).map((match) => match[1])
    : [];
  const isPublic = /\bpublic\s*:\s*true\b/.test(inner);
  const title = readStringProp(inner, 'title');
  return { roles, public: isPublic, title };
}

function readComponentSpec(body) {
  const childrenAt = topLevelEntryIndex(body, 'children');
  const head = childrenAt >= 0 ? body.slice(0, childrenAt) : body;
  const match = /\bcomponent\s*:\s*(?:\(\s*\)\s*=>\s*)?import\s*\(\s*([^)]+)\)/.exec(head);
  if (!match) return null;
  const quoted = /['"]([^'"]+)['"]/.exec(match[1]);
  return quoted ? quoted[1] : null;
}

function joinRoutePath(parentPath, childPath) {
  const base = parentPath && parentPath !== '/' ? parentPath.replace(/\/+$/, '') : '';
  let own = childPath || '';
  if (own.startsWith('/')) own = own.replace(/\/+/g, '/');
  else own = base + '/' + own;
  let full = ('/' + own).replace(/\/+/g, '/');
  if (full.length > 1) full = full.replace(/\/$/, '');
  return full || '/';
}

function samplePathFor(routePath) {
  if (!routePath || routePath === '/') return '/';
  return routePath
    .split('/')
    .map((segment) => {
      if (!segment.startsWith(':')) return segment;
      const name = segment.slice(1).replace(/\(.*$/, '').replace(/\?$/, '');
      if (/token/i.test(name)) return 'demo-token';
      if (/id$/i.test(name)) return '1';
      return 'sample';
    })
    .join('/');
}

function resolveComponentPath(spec) {
  if (!spec) return null;
  if (spec.startsWith('@/')) return toPosix(path.join('kemai/web/src', spec.slice(2)));
  if (spec.startsWith('./') || spec.startsWith('../')) {
    return toPosix(path.join('kemai/web/src/router', spec));
  }
  return toPosix(spec);
}

function collectRoutesFromObject(source, parent, output) {
  const open = source.indexOf('{');
  if (open < 0) return;
  const close = matchBracket(source, open);
  if (close < 0) return;
  const body = source.slice(open + 1, close);
  const ownPath = readStringProp(body, 'path') || '';
  const fullPath = joinRoutePath(parent.path, ownPath);
  const meta = readMeta(body);
  const roles = unique([...(parent.roles || []), ...meta.roles]);
  const isPublic = meta.public === true || parent.public === true;
  const childrenInner = readArrayInner(body, 'children');
  if (childrenInner) {
    for (const child of splitObjectList(childrenInner)) {
      collectRoutesFromObject(child, { path: fullPath, roles, public: isPublic }, output);
    }
  }
  const name = readStringProp(body, 'name');
  const component = readComponentSpec(body);
  if (!childrenInner && name && component && !fullPath.includes(':pathMatch')) {
    output.push({
      name,
      path: fullPath,
      samplePath: samplePathFor(fullPath),
      component,
      roles,
      public: isPublic,
      title: meta.title || null,
    });
  }
}

function parseRouterFile(text) {
  const match = /\broutes\s*:\s*\[/.exec(text);
  if (!match) return [];
  const open = text.indexOf('[', match.index);
  const close = matchBracket(text, open);
  if (close < 0) return [];
  const routes = [];
  for (const element of splitObjectList(text.slice(open + 1, close))) {
    collectRoutesFromObject(element, { path: '/', roles: [], public: false }, routes);
  }
  const seen = new Set();
  return routes.filter((route) => {
    const key = route.path + '|' + (route.name || '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function normalizeManifestRoute(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const routePath = typeof raw.path === 'string' ? raw.path : '';
  if (!routePath || routePath.includes(':pathMatch')) return null;
  const component = typeof raw.component === 'string' ? raw.component : '';
  return {
    name: typeof raw.name === 'string' ? raw.name : routePath,
    path: routePath,
    samplePath: typeof raw.samplePath === 'string' && raw.samplePath ? raw.samplePath : samplePathFor(routePath),
    component,
    roles: Array.isArray(raw.roles) ? raw.roles.filter((role) => typeof role === 'string') : [],
    public: raw.public === true,
    title: typeof raw.title === 'string' ? raw.title : null,
  };
}

function discoverRoutes(cwd) {
  const warnings = [];
  const routerAbs = path.join(cwd, 'kemai', 'web', 'src', 'router', 'index.ts');
  const researchDir = path.join(cwd, RESEARCH_DIR);
  const manifestAbs = path.join(researchDir, ROUTES_FILE);
  const override = process.env.KEMAI_UI_ROUTES_FILE
    ? path.resolve(cwd, process.env.KEMAI_UI_ROUTES_FILE)
    : null;
  let routes = [];
  let source = 'router';
  let stale = false;

  if (override) {
    const data = readJson(override);
    const list = Array.isArray(data) ? data : data && Array.isArray(data.routes) ? data.routes : [];
    routes = list.map(normalizeManifestRoute).filter(Boolean);
    source = 'manual';
    warnings.push('使用手动路由清单 KEMAI_UI_ROUTES_FILE=' + relFrom(cwd, override) + '，请确认包含全部页面。');
  } else {
    if (!fs.existsSync(routerAbs)) {
      warnings.push('未找到路由文件 ' + relFrom(cwd, routerAbs));
    } else {
      try {
        routes = parseRouterFile(fs.readFileSync(routerAbs, 'utf8'));
      } catch (error) {
        warnings.push('路由文件解析异常：' + (error && error.message ? error.message : String(error)));
      }
    }
    if (routes.length === 0) {
      const fallback = readJson(manifestAbs);
      const list = Array.isArray(fallback) ? fallback : fallback && Array.isArray(fallback.routes) ? fallback.routes : [];
      routes = list.map(normalizeManifestRoute).filter(Boolean);
      if (routes.length > 0) {
        source = 'manifest';
        stale = true;
        warnings.push('路由解析失败，使用上次生成的清单 ' + relFrom(cwd, manifestAbs) + '；可能缺少新增路由，按降级处理。');
      }
    }
  }

  const seen = new Set();
  routes = routes.filter((route) => {
    if (seen.has(route.path)) return false;
    seen.add(route.path);
    return true;
  });

  for (const route of routes) {
    route.componentPath = resolveComponentPath(route.component);
    route.missingComponent = !route.componentPath || !fs.existsSync(path.join(cwd, route.componentPath));
  }

  if (routes.length > 0 && routes.length < 10 && !override) {
    warnings.push('仅解析到 ' + routes.length + ' 条路由，疑似解析不完整，请人工核对。');
  }

  const signature = sha1(
    routes
      .map((route) => route.path + '|' + route.component + '|' + route.roles.join(','))
      .sort()
      .join('\n'),
  );

  if (routes.length > 0 && source === 'router') {
    writeJson(manifestAbs, {
      generatedAt: new Date().toISOString(),
      source: relFrom(cwd, routerAbs),
      signature,
      routes: routes.map((route) => ({
        name: route.name,
        path: route.path,
        samplePath: route.samplePath,
        component: route.component,
        roles: route.roles,
        public: route.public,
        title: route.title,
      })),
    });
  }

  return {
    routes,
    source,
    stale,
    signature,
    routerPath: relFrom(cwd, routerAbs),
    warnings,
  };
}

/* ------------------------------------------------------------------ */
/* 前端改动检测：快照 mtime + size（不依赖 git）                          */
/* ------------------------------------------------------------------ */

function walkFrontend(dirAbs, cwd, output) {
  let entries;
  try {
    entries = fs.readdirSync(dirAbs, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (FRONTEND_IGNORE.has(entry.name)) continue;
    const abs = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) {
      walkFrontend(abs, cwd, output);
      continue;
    }
    if (!entry.isFile()) continue;
    try {
      const stat = fs.statSync(abs);
      output[relFrom(cwd, abs)] = { mtimeMs: Math.round(stat.mtimeMs), size: stat.size };
    } catch {
      /* ignore */
    }
  }
}

function collectFrontendSnapshot(cwd) {
  const output = {};
  for (const relRoot of FRONTEND_ROOTS) {
    const abs = path.join(cwd, relRoot);
    if (!fs.existsSync(abs)) continue;
    let stat;
    try {
      stat = fs.statSync(abs);
    } catch {
      continue;
    }
    if (stat.isFile()) {
      output[toPosix(relRoot)] = { mtimeMs: Math.round(stat.mtimeMs), size: stat.size };
    } else if (stat.isDirectory()) {
      walkFrontend(abs, cwd, output);
    }
  }
  return output;
}

function diffSnapshot(previous, next) {
  const added = [];
  const modified = [];
  const removed = [];
  for (const key of Object.keys(next)) {
    if (!previous[key]) added.push(key);
    else if (previous[key].size !== next[key].size || Math.abs(previous[key].mtimeMs - next[key].mtimeMs) > 1) {
      modified.push(key);
    }
  }
  for (const key of Object.keys(previous)) {
    if (!next[key]) removed.push(key);
  }
  return { added, modified, removed };
}

function gitChangedFiles(cwd) {
  if (!fs.existsSync(path.join(cwd, '.git'))) return [];
  try {
    return execFileSync('git', ['status', '--porcelain'], {
      cwd,
      encoding: 'utf8',
      timeout: 5000,
    })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function detectFrontendChanges(cwd, state) {
  const snapshot = collectFrontendSnapshot(cwd);
  const previous = state && state.files && typeof state.files === 'object' ? state.files : {};
  const baseline = Object.keys(previous).length === 0;
  const diff = diffSnapshot(baseline ? {} : previous, snapshot);
  const total = diff.added.length + diff.modified.length + diff.removed.length;
  return {
    snapshot,
    baseline,
    diff,
    total,
    changedPaths: [...diff.added, ...diff.modified, ...diff.removed],
    gitChanged: gitChangedFiles(cwd),
    frontendChanged: baseline || total > 0,
    reason: baseline ? 'no-baseline' : total > 0 ? 'files-changed' : 'clean',
  };
}

function readState(cwd) {
  const state = readJson(path.join(cwd, RESEARCH_DIR, STATE_FILE));
  return state && typeof state === 'object' ? state : null;
}

/* ------------------------------------------------------------------ */
/* 静态与会话扫描（全站路由组件）                                        */
/* ------------------------------------------------------------------ */

function checkThemeTokens(cwd) {
  const cssAbs = path.join(cwd, 'kemai', 'web', 'src', 'styles', 'app.css');
  if (!fs.existsSync(cssAbs)) {
    return { available: false, issues: ['未找到 kemai/web/src/styles/app.css'], css: relFrom(cwd, cssAbs) };
  }
  const text = fs.readFileSync(cssAbs, 'utf8');
  const issues = [];
  for (const expectation of THEME_EXPECTATIONS) {
    const pattern = new RegExp(escapeRegExp(expectation.token) + '\\s*:\\s*([^;]+);');
    const match = pattern.exec(text);
    if (!match) {
      issues.push('缺少 ' + expectation.token);
    } else if (!match[1].toLowerCase().includes(expectation.value)) {
      issues.push(expectation.token + ' = ' + match[1].trim() + '，期望包含 ' + expectation.value);
    }
  }
  return { available: true, issues, css: relFrom(cwd, cssAbs), expected: THEME_EXPECTATIONS };
}

function scanStaticHints(cwd, routes) {
  const report = {
    filesScanned: 0,
    tinyFonts: { total: 0, files: [] },
    smallFonts: { total: 0, files: [] },
    viewportUnits: { total: 0, samples: [] },
    fixedBottom: { total: 0, samples: [] },
    hardcodedColors: 0,
    theme: checkThemeTokens(cwd),
  };
  const files = new Map();
  for (const route of routes) {
    if (!route.componentPath) continue;
    if (!files.has(route.componentPath)) files.set(route.componentPath, []);
    files.get(route.componentPath).push(route.path);
  }
  for (const file of GLOBAL_UI_FILES) {
    if (!files.has(file)) files.set(file, []);
  }

  for (const [file, routePaths] of files) {
    const abs = path.join(cwd, file);
    let text;
    try {
      text = fs.readFileSync(abs, 'utf8');
    } catch {
      continue;
    }
    report.filesScanned += 1;
    const lines = text.split(/\r?\n/);
    const fileTiny = [];
    const fileSmall = [];
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      const fontPattern = /font-size\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*px/g;
      let fontMatch;
      while ((fontMatch = fontPattern.exec(line)) !== null) {
        const px = Number(fontMatch[1]);
        if (px < 10) {
          report.tinyFonts.total += 1;
          fileTiny.push({ line: index + 1, px, snippet: clip(line.trim(), 140) });
        } else if (px < 12) {
          report.smallFonts.total += 1;
          fileSmall.push({ line: index + 1, px, snippet: clip(line.trim(), 140) });
        }
      }
      if (/\b100vw\b/.test(line)) {
        report.viewportUnits.total += 1;
        if (report.viewportUnits.samples.length < 10) {
          report.viewportUnits.samples.push({ file, line: index + 1, snippet: clip(line.trim(), 140) });
        }
      }
      if (/position\s*:\s*fixed/.test(line) && /bottom\s*:\s*0/.test(line)) {
        report.fixedBottom.total += 1;
        if (report.fixedBottom.samples.length < 10) {
          report.fixedBottom.samples.push({ file, line: index + 1, snippet: clip(line.trim(), 140) });
        }
      }
      const colors = line.match(/#[0-9a-fA-F]{3,8}\b/g);
      if (colors) report.hardcodedColors += colors.length;
    }
    if (fileTiny.length > 0) {
      report.tinyFonts.files.push({ file, routes: routePaths, count: fileTiny.length, samples: fileTiny.slice(0, 4) });
    }
    if (fileSmall.length > 0) {
      report.smallFonts.files.push({ file, routes: routePaths, count: fileSmall.length, samples: fileSmall.slice(0, 2) });
    }
  }

  report.tinyFonts.files.sort((a, b) => b.count - a.count);
  report.smallFonts.files.sort((a, b) => b.count - a.count);
  return report;
}

/* ------------------------------------------------------------------ */
/* 浏览器解析与探测                                                     */
/* ------------------------------------------------------------------ */

function chromiumCacheDirs() {
  const dirs = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) dirs.push(process.env.PLAYWRIGHT_BROWSERS_PATH);
  if (process.platform === 'win32') {
    if (process.env.LOCALAPPDATA) dirs.push(path.join(process.env.LOCALAPPDATA, 'ms-playwright'));
  } else if (process.platform === 'darwin') {
    dirs.push(path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'));
  } else {
    dirs.push(path.join(os.homedir(), '.cache', 'ms-playwright'));
  }
  return unique(dirs);
}

function findChromiumExecutables() {
  const found = [];
  for (const root of chromiumCacheDirs()) {
    let entries;
    try {
      entries = fs.readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }
    const versions = entries
      .filter((entry) => entry.isDirectory() && /^chromium-\d+$/.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const version of versions) {
      const base = path.join(root, version);
      const candidates = [
        'chrome-win64/chrome.exe',
        'chrome-win/chrome.exe',
        'chrome-linux64/chrome',
        'chrome-linux/chrome',
        'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
        'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium',
        'chrome-headless-shell-win64/chrome-headless-shell.exe',
        'chrome-headless-shell-linux64/chrome-headless-shell',
        'chrome-headless-shell-mac-arm64/chrome-headless-shell',
      ];
      for (const candidate of candidates) {
        const exe = path.join(base, candidate.split('/').join(path.sep));
        if (fs.existsSync(exe)) found.push(exe);
      }
    }
  }
  return found;
}

async function resolveBrowser() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch (error) {
    return {
      available: false,
      reason: '无法加载 playwright 模块：' + (error && error.message ? error.message : String(error)),
    };
  }
  const errors = [];
  const candidates = [];
  try {
    const expected = playwright.chromium.executablePath();
    if (expected) candidates.push(expected);
  } catch (error) {
    errors.push('读取默认浏览器路径失败：' + (error && error.message ? error.message : String(error)));
  }
  for (const exe of findChromiumExecutables()) candidates.push(exe);

  const seen = new Set();
  for (const executablePath of candidates) {
    if (!executablePath || seen.has(executablePath)) continue;
    seen.add(executablePath);
    if (!fs.existsSync(executablePath)) {
      errors.push('路径不存在：' + executablePath);
      continue;
    }
    let browser;
    try {
      browser = await playwright.chromium.launch({
        headless: true,
        executablePath,
        timeout: 8000,
        args: ['--no-sandbox', '--disable-dev-shm-usage'],
      });
      const version = browser.version();
      await browser.close();
      return { available: true, playwright, executablePath, version };
    } catch (error) {
      try {
        if (browser) await browser.close();
      } catch {
        /* ignore */
      }
      errors.push('启动失败：' + (error && error.message ? error.message : String(error)));
    }
  }
  return {
    available: false,
    reason: errors.slice(0, 3).join(' | ') || '未找到可启动的 Chromium',
  };
}

function browserSummary(info) {
  if (!info) return null;
  return {
    available: info.available === true,
    executablePath: info.executablePath || null,
    version: info.version || null,
    reason: info.available ? null : info.reason || '未知原因',
  };
}

async function probeServer(url) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(2500),
    });
    return { reachable: true, status: response.status, url };
  } catch (error) {
    return {
      reachable: false,
      url,
      error: error && error.message ? error.message : String(error),
    };
  }
}

/* ------------------------------------------------------------------ */
/* Playwright 全站审计                                                  */
/* ------------------------------------------------------------------ */

async function collectMetrics() {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const vh = window.innerHeight;
  const describe = (el) => {
    if (!el || !el.tagName) return '';
    let name = el.tagName.toLowerCase();
    if (el.id) name += '#' + el.id;
    const className = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    if (className) name += '.' + className;
    return name;
  };
  const isVisible = (el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity || '1') > 0 && rect.width > 0 && rect.height > 0;
  };
  const scrollableX = (el) => {
    let node = el.parentElement;
    let depth = 0;
    while (node && depth < 8) {
      const style = getComputedStyle(node);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') return true;
      node = node.parentElement;
      depth += 1;
    }
    return false;
  };
  const elements = Array.from(document.querySelectorAll('body *')).slice(0, 5000);
  const overflowOffenders = [];
  const clipped = [];
  const tinyFonts = [];
  const smallFonts = [];
  const touchTargets = [];
  const bars = [];
  const barEls = [];
  let textCount = 0;

  for (const el of elements) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const visible = style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity || '1') > 0 && rect.width > 0 && rect.height > 0;
    if (!visible) continue;

    if ((rect.right > vw + 1 || rect.left < -1) && !scrollableX(el) && overflowOffenders.length < 12) {
      overflowOffenders.push({ el: describe(el), left: Math.round(rect.left), right: Math.round(rect.right) });
    }

    if (style.position === 'fixed' && rect.bottom >= vh - 2 && rect.top > vh * 0.35 && rect.width >= vw * 0.5) {
      bars.push({ el: describe(el), top: Math.round(rect.top), height: Math.round(rect.height), zIndex: style.zIndex });
      barEls.push(el);
    }

    if (el.childElementCount === 0) {
      const text = (el.textContent || '').trim();
      if (text) {
        textCount += 1;
        const size = parseFloat(style.fontSize);
        if (Number.isFinite(size)) {
          if (size < 10 && tinyFonts.length < 20) {
            tinyFonts.push({ el: describe(el), size, text: text.slice(0, 60) });
          } else if (size < 12 && smallFonts.length < 20) {
            smallFonts.push({ el: describe(el), size, text: text.slice(0, 60) });
          }
        }
        if (
          style.overflow === 'hidden' &&
          el.scrollHeight > el.clientHeight + 4 &&
          style.textOverflow !== 'ellipsis' &&
          style.webkitLineClamp === 'none' &&
          clipped.length < 12
        ) {
          clipped.push({ el: describe(el), hiddenPx: el.scrollHeight - el.clientHeight, text: text.slice(0, 60) });
        }
      }
    }

    if (el.matches('button, a[href], input, select, textarea, [role="button"], .el-button')) {
      if ((rect.width < 32 || rect.height < 32) && touchTargets.length < 20) {
        touchTargets.push({
          el: describe(el),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40),
        });
      }
    }
  }

  const tables = [];
  for (const el of Array.from(document.querySelectorAll('.el-table, table')).slice(0, 10)) {
    if (!isVisible(el)) continue;
    const rect = el.getBoundingClientRect();
    tables.push({
      el: describe(el),
      width: Math.round(rect.width),
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      overflow: el.scrollWidth > el.clientWidth + 1,
      scrollableAncestor: scrollableX(el),
    });
  }

  const dialogs = [];
  for (const el of Array.from(document.querySelectorAll('.el-dialog, .el-message-box, [role="dialog"]')).slice(0, 10)) {
    if (!isVisible(el)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.left < -1 || rect.right > vw + 1 || rect.width > vw - 4) {
      dialogs.push({
        el: describe(el),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        viewport: vw,
      });
    }
  }

  const forms = [];
  for (const el of Array.from(document.querySelectorAll('.el-form-item, form')).slice(0, 20)) {
    if (!isVisible(el)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.right > vw + 1 || rect.left < -1) {
      forms.push({ el: describe(el), left: Math.round(rect.left), right: Math.round(rect.right) });
    }
  }

  let fixedOcclusion = null;
  if (barEls.length > 0) {
    const barTop = Math.min.apply(null, bars.map((bar) => bar.top));
    const barHeight = Math.max.apply(null, bars.map((bar) => bar.height));
    const main = document.querySelector('main') || document.querySelector('#app') || document.body;
    const pad = main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0;
    const beforeY = window.scrollY;
    window.scrollTo(0, doc.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 120));
    const covered = [];
    for (const el of Array.from(document.querySelectorAll('button, a[href], input, select, textarea, [role="button"], .el-button'))) {
      if (barEls.some((bar) => bar.contains(el))) continue;
      if (!isVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > barTop + 1 && rect.top < vh && covered.length < 8) covered.push(describe(el));
    }
    window.scrollTo(0, beforeY);
    fixedOcclusion = {
      barTop,
      barHeight,
      mainPaddingBottom: pad,
      paddingInsufficient: pad + 2 < barHeight,
      covered,
    };
  }

  const palette = {};
  const primary = [];
  for (const el of Array.from(document.querySelectorAll('button, .el-button--primary:not(.is-link)')).slice(0, 200)) {
    if (!isVisible(el)) continue;
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') palette[bg] = (palette[bg] || 0) + 1;
    if (el.matches('.el-button--primary:not(.is-link)')) primary.push(bg);
  }

  const radius = {};
  for (const el of Array.from(document.querySelectorAll('.el-button, .el-dialog, .el-card, [class*="card"], [class*="panel"]')).slice(0, 300)) {
    if (!isVisible(el)) continue;
    const value = getComputedStyle(el).borderRadius;
    if (value && value !== '0px') radius[value] = (radius[value] || 0) + 1;
  }

  const zIndex = {};
  for (const el of elements.slice(0, 1000)) {
    const value = getComputedStyle(el).zIndex;
    if (value && value !== 'auto') zIndex[value] = (zIndex[value] || 0) + 1;
  }

  const top = (object, limit) =>
    Object.keys(object)
      .map((key) => ({ value: key, count: object[key] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

  const bodyText = (document.body.innerText || '').slice(0, 6000);
  return {
    viewport: { width: vw, height: vh },
    document: {
      scrollWidth: Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0),
      clientWidth: vw,
      scrollHeight: doc.scrollHeight,
    },
    overflow: {
      delta: Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0) - vw,
      offenders: overflowOffenders,
    },
    clipped,
    tinyFonts,
    smallFonts,
    touchTargets,
    fixedBars: bars,
    fixedOcclusion,
    tables,
    dialogs,
    forms,
    theme: { palette: top(palette, 8), primary, radius: top(radius, 8), zIndex: top(zIndex, 8) },
    stateMarkers: {
      empty: document.querySelectorAll('.el-empty, [class*="empty"]').length,
      skeleton: document.querySelectorAll('.el-skeleton, [class*="skeleton"]').length,
      loading: document.querySelectorAll('.el-loading-mask, [class*="loading"]').length,
      errorText: /加载失败|出错了|请求失败|请重试/.test(bodyText),
    },
    textCount,
  };
}

function normalizeBaseUrl(raw) {
  const value = String(raw || '').trim() || 'http://127.0.0.1:5173/kemai/';
  return value.endsWith('/') ? value : value + '/';
}

function routeUrl(baseUrl, routePath) {
  const suffix = routePath === '/' ? '' : routePath.replace(/^\/+/, '');
  return baseUrl + suffix;
}

function slugForRoute(routePath) {
  if (routePath === '/') return 'home';
  const slug = routePath
    .replace(/^\/+/, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'root';
}

function buildFindings(metrics, viewport, consoleErrors, pageErrors) {
  const findings = [];
  const add = (severity, check, title, detail) => findings.push({ severity, check, title, detail });
  if (!metrics) {
    add('block', 'runtime', '页面指标采集失败', '无法执行 DOM 检查，请人工打开该页确认');
    return findings;
  }
  if (metrics.overflow.delta > 1) {
    add('block', 'overflow', '横向溢出 ' + metrics.overflow.delta + 'px', metrics.overflow.offenders);
  }
  if (metrics.clipped.length > 0) {
    add('block', 'clipping', '内容被裁切 ' + metrics.clipped.length + ' 处', metrics.clipped);
  }
  if (metrics.fixedOcclusion && (metrics.fixedOcclusion.paddingInsufficient || metrics.fixedOcclusion.covered.length > 0)) {
    add('block', 'fixed-bottom', '固定底栏可能遮挡内容', metrics.fixedOcclusion);
  }
  if (metrics.tinyFonts.length > 0) {
    add('block', 'font', '存在 <10px 文字 ' + metrics.tinyFonts.length + ' 处', metrics.tinyFonts);
  }
  if (metrics.smallFonts.length > 0) {
    add('warn', 'font', '存在 10-11px 小字 ' + metrics.smallFonts.length + ' 处', metrics.smallFonts);
  }
  if (viewport.width <= 430 && metrics.touchTargets.length > 0) {
    add('warn', 'touch', '触控区小于 32px ' + metrics.touchTargets.length + ' 处', metrics.touchTargets);
  }
  const tableOverflow = metrics.tables.filter((table) => table.overflow);
  if (tableOverflow.some((table) => !table.scrollableAncestor)) {
    add('block', 'table', '表格溢出且没有横向滚动容器', tableOverflow);
  } else if (tableOverflow.length > 0) {
    add('warn', 'table', '表格需要横向滚动，请确认有滚动提示', tableOverflow);
  }
  if (metrics.dialogs.length > 0) {
    add('block', 'dialog', '弹窗超出视口', metrics.dialogs);
  }
  if (metrics.forms.length > 0) {
    add('block', 'form', '表单项超出视口', metrics.forms);
  }
  const primaryMismatch = unique(metrics.theme.primary.filter((bg) => bg && bg !== 'rgb(242, 107, 77)' && bg !== 'rgb(217, 88, 59)'));
  if (primaryMismatch.length > 0) {
    add('warn', 'theme', '主按钮底色与主色不一致', {
      expected: 'rgb(242, 107, 77)',
      actual: primaryMismatch.slice(0, 6),
    });
  }
  if (pageErrors.length > 0) {
    add('block', 'console', '页面脚本异常', pageErrors.slice(0, 5));
  }
  if (consoleErrors.length > 0) {
    add('warn', 'console', '控制台错误 ' + consoleErrors.length + ' 条', consoleErrors.slice(0, 5));
  }
  return findings;
}

async function auditOne(context, route, viewport, baseUrl, options) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(clip(message.text(), 300));
  });
  page.on('pageerror', (error) => {
    pageErrors.push(clip(error && error.message ? error.message : error, 300));
  });

  const target = routeUrl(baseUrl, route.samplePath);
  const result = {
    route: route.path,
    name: route.name,
    viewport: viewport.id,
    target,
    finalUrl: target,
    status: 'pass',
    note: null,
    findings: [],
    markers: null,
    metrics: null,
    theme: null,
    screenshots: [],
  };

  try {
    if (route.missingComponent) {
      result.status = 'missing-component';
      result.note = '路由组件不存在：' + (route.component || '(未解析)');
      return result;
    }
    try {
      await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForLoadState('load', { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(600);
      // 冻结入场动画并等待字体，避免动画中间态导致“不可见/未溢出”的假通过。
      await page
        .addStyleTag({
          content:
            '*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; transition-delay: 0s !important; }',
        })
        .catch(() => {});
      await page
        .evaluate(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          return true;
        })
        .catch(() => {});
      await page.waitForTimeout(200);
    } catch (error) {
      result.status = 'navigation-failed';
      result.note = clip(error && error.message ? error.message : error, 300);
      return result;
    }

    result.finalUrl = page.url();
    if (route.path !== '/login' && /\/login(?:[?#]|$)/.test(result.finalUrl)) {
      result.status = 'auth-required';
      result.note = '未登录被重定向到 /login；请设置 KEMAI_AUDIT_COOKIE 或 KEMAI_AUDIT_STORAGE_STATE 后重跑';
      return result;
    }

    let metrics = null;
    try {
      metrics = await page.evaluate(collectMetrics);
    } catch (error) {
      pageErrors.push('metrics: ' + clip(error && error.message ? error.message : error, 200));
    }

    const findings = buildFindings(metrics, viewport, consoleErrors, pageErrors);
    result.findings = findings;
    if (metrics) {
      result.markers = metrics.stateMarkers;
      result.theme = {
        primary: metrics.theme.primary,
        radius: metrics.theme.radius,
        zIndex: metrics.theme.zIndex,
      };
      result.metrics = {
        overflow: metrics.overflow.delta,
        tinyFonts: metrics.tinyFonts.length,
        smallFonts: metrics.smallFonts.length,
        touchTargets: metrics.touchTargets.length,
        tables: metrics.tables.length,
        dialogs: metrics.dialogs.length,
        textCount: metrics.textCount,
      };
    }
    if (findings.some((finding) => finding.severity === 'block')) result.status = 'fail';
    else if (findings.length > 0) result.status = 'warn';
    else result.status = 'pass';

    if (options.shots || result.status === 'fail') {
      try {
        const directory = path.join(options.shotsRoot, viewport.id);
        fs.mkdirSync(directory, { recursive: true });
        const file = path.join(directory, slugForRoute(route.path) + '.png');
        await page.screenshot({ path: file, fullPage: options.fullPage });
        result.screenshots.push(relFrom(options.cwd, file));
      } catch (error) {
        result.screenshotError = clip(error && error.message ? error.message : error, 200);
      }
    }
  } finally {
    await page.close().catch(() => {});
  }
  return result;
}

function summarizeAudit(results) {
  const blocking = [];
  const warnings = [];
  const skipped = [];
  for (const result of results) {
    for (const finding of result.findings || []) {
      const record = {
        route: result.route,
        viewport: result.viewport,
        check: finding.check,
        title: finding.title,
        detail: finding.detail,
      };
      if (finding.severity === 'block') blocking.push(record);
      else warnings.push(record);
    }
    if (result.status === 'auth-required' || result.status === 'navigation-failed' || result.status === 'missing-component') {
      skipped.push({ route: result.route, viewport: result.viewport, status: result.status, note: result.note });
    }
  }
  let status = 'pass';
  if (blocking.length > 0) status = 'fail';
  else if (skipped.length > 0) status = 'incomplete';
  else if (results.length === 0) status = 'error';
  return { status, blocking, warnings, skipped };
}

function renderAuditMarkdown(report) {
  const lines = [];
  lines.push('# 课脉 KEMAI UI 全站自动审计报告');
  lines.push('');
  lines.push('- 生成时间: ' + report.generatedAt);
  lines.push('- 地址: ' + report.baseUrl);
  lines.push('- 状态: ' + report.status);
  lines.push('- 路由: ' + report.routesSelected + ' / ' + report.routesTotal + '，视口: 1440x1000、390x844');
  lines.push('- 范围: ' + (report.scope === 'full' ? '全站' : '筛选 ' + report.filter));
  lines.push('- 阻塞: ' + report.blocking.length + '，警告: ' + report.warnings.length + '，未验证: ' + report.skipped.length);
  lines.push('');

  lines.push('## 阻塞问题');
  if (report.blocking.length === 0) lines.push('无。');
  else {
    for (const item of report.blocking.slice(0, 100)) {
      lines.push('- [' + item.viewport + '] ' + item.route + ' / ' + item.check + '：' + item.title);
    }
  }
  lines.push('');

  lines.push('## 警告');
  if (report.warnings.length === 0) lines.push('无。');
  else {
    for (const item of report.warnings.slice(0, 100)) {
      lines.push('- [' + item.viewport + '] ' + item.route + ' / ' + item.check + '：' + item.title);
    }
  }
  lines.push('');

  lines.push('## 未验证路由');
  if (report.skipped.length === 0) lines.push('无。');
  else {
    for (const item of report.skipped.slice(0, 100)) {
      lines.push('- [' + item.viewport + '] ' + item.route + '：' + item.status + '（' + (item.note || '') + '）');
    }
  }
  lines.push('');

  lines.push('## 页面结果');
  lines.push('| 路由 | 视口 | 状态 | 阻塞/警告 | 最终地址 |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const result of report.results) {
    const blocks = (result.findings || []).filter((finding) => finding.severity === 'block').length;
    const warns = (result.findings || []).filter((finding) => finding.severity === 'warn').length;
    lines.push('| ' + result.route + ' | ' + result.viewport + ' | ' + result.status + ' | ' + blocks + '/' + warns + ' | ' + result.finalUrl + ' |');
  }
  lines.push('');

  lines.push('## 覆盖与限制');
  for (const limitation of report.limitations) lines.push('- ' + limitation);
  if (report.screenshotsDir) lines.push('- 截图目录: ' + report.screenshotsDir);
  return lines.join('\n');
}

async function runAudit({ cwd, routes, baseUrl, opts }) {
  const browserInfo = await resolveBrowser();
  if (!browserInfo.available) {
    return {
      status: 'error',
      error: '浏览器不可启动：' + browserInfo.reason,
      browser: browserSummary(browserInfo),
      blocking: 0,
      warnings: 0,
      skipped: 0,
    };
  }

  const onlyPattern = opts.only ? new RegExp(opts.only, 'i') : null;
  const selected = onlyPattern
    ? routes.filter((route) => onlyPattern.test(route.path) || onlyPattern.test(route.name || ''))
    : routes;
  if (selected.length === 0) {
    return {
      status: 'error',
      error: '--only 没有匹配任何路由',
      browser: browserSummary(browserInfo),
      blocking: 0,
      warnings: 0,
      skipped: 0,
    };
  }

  const stamp = timeStamp(new Date());
  const shotsRoot = path.join(cwd, RESEARCH_DIR, SHOTS_DIR, stamp);
  const storageState = process.env.KEMAI_AUDIT_STORAGE_STATE || null;
  const cookie = process.env.KEMAI_AUDIT_COOKIE || null;
  const results = [];
  let browser;
  const startedAt = Date.now();

  try {
    browser = await browserInfo.playwright.chromium.launch({
      headless: true,
      executablePath: browserInfo.executablePath,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    for (const viewport of VIEWPORTS) {
      const contextOptions = {
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
      };
      if (storageState && fs.existsSync(storageState)) contextOptions.storageState = storageState;
      if (cookie) contextOptions.extraHTTPHeaders = { Cookie: cookie };
      const context = await browser.newContext(contextOptions);
      for (const route of selected) {
        results.push(await auditOne(context, route, viewport, baseUrl, {
          cwd,
          shotsRoot,
          shots: opts.shots,
          fullPage: opts.fullPage,
        }));
      }
      await context.close();
    }
  } catch (error) {
    return {
      status: 'error',
      error: '自动审计失败：' + (error && error.message ? error.message : String(error)),
      browser: browserSummary(browserInfo),
      blocking: 0,
      warnings: 0,
      skipped: 0,
    };
  } finally {
    try {
      if (browser) await browser.close();
    } catch {
      /* ignore */
    }
  }

  const summary = summarizeAudit(results);
  const reportPath = path.join(cwd, RESEARCH_DIR, REPORT_FILE);
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    scope: onlyPattern ? 'filtered' : 'full',
    filter: opts.only || null,
    routeSignature: sha1(
      routes
        .map((route) => route.path + '|' + route.component + '|' + route.roles.join(','))
        .sort()
        .join('\n'),
    ),
    routesTotal: routes.length,
    routesSelected: selected.length,
    viewports: VIEWPORTS,
    durationMs: Date.now() - startedAt,
    status: summary.status,
    blocking: summary.blocking,
    warnings: summary.warnings,
    skipped: summary.skipped,
    results,
    screenshotsDir: fs.existsSync(shotsRoot) ? relFrom(cwd, shotsRoot) : null,
    limitations: [
      '自动审计覆盖 DOM 可观测项；空/加载/错误三态必须通过接口拦截或断网人工构造。',
      '默认不打开弹窗/抽屉，弹窗内部布局需人工打开后复查。',
      '未提供登录态时受保护路由会重定向 /login，标记为未验证，不能算通过。',
      '后端离线时的 console 网络错误会记为警告，需在回答中说明。',
    ],
  };
  writeJson(reportPath, report);
  fs.writeFileSync(path.join(cwd, RESEARCH_DIR, REPORT_MD), renderAuditMarkdown(report) + '\n');

  return {
    status: summary.status,
    report: relFrom(cwd, reportPath),
    md: relFrom(cwd, path.join(cwd, RESEARCH_DIR, REPORT_MD)),
    generatedAt: report.generatedAt,
    scope: report.scope,
    blocking: summary.blocking.length,
    warnings: summary.warnings.length,
    skipped: summary.skipped.length,
    screenshotsDir: report.screenshotsDir,
    browser: browserSummary(browserInfo),
    error: summary.status === 'error' ? '没有产出任何页面结果' : null,
  };
}

/* ------------------------------------------------------------------ */
/* 清单与摘要                                                           */
/* ------------------------------------------------------------------ */

function renderChecklistMarkdown(data) {
  const lines = [];
  lines.push('# 课脉 KEMAI UI 全站复查清单');
  lines.push('');
  lines.push('- 生成时间: ' + data.generatedAt);
  lines.push('- 状态: ' + data.status + '（' + (STATUS_LABELS[data.status] || data.status) + '）');
  lines.push('- 前端改动: ' + (data.frontendChanged ? '是' : '否') + '（' + data.changeReason + '）');
  lines.push('- 路由来源: ' + data.routerFile + '（' + data.routeSource + '，' + data.routesTotal + ' 条）');
  lines.push('- 视口: 1440x1000（桌面）、390x844（移动）');
  lines.push('- 原则: 全站所有已注册路由都必须检查，不允许只看改动页。');
  lines.push('');

  lines.push('## 1. 必检页面（全站 ' + data.routesTotal + ' 条）');
  lines.push('| # | 名称 | 路由 | 示例 URL | 组件 | 访问 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  data.routes.forEach((route, index) => {
    lines.push(
      '| ' + (index + 1) + ' | ' + (route.title || route.name) + ' | ' + route.path + ' | ' + route.samplePath +
      ' | ' + route.component + ' | ' + route.access + ' |',
    );
  });
  lines.push('');

  lines.push('## 2. 检查矩阵');
  lines.push('| 维度 | 通过标准 | 方式 |');
  lines.push('| --- | --- | --- |');
  for (const check of data.checks) {
    lines.push('| ' + check.label + ' | ' + check.criteria + ' | ' + check.mode + ' |');
  }
  lines.push('');

  lines.push('## 3. 静态扫描提示（全站组件）');
  const tiny = data.staticHints.tinyFonts;
  lines.push('- 7-9px 字号: 共 ' + tiny.total + ' 处，涉及 ' + tiny.files.length + ' 个组件文件。');
  if (tiny.files.length > 0) {
    lines.push('| 文件 | 数量 | 示例行 |');
    lines.push('| --- | --- | --- |');
    for (const entry of tiny.files.slice(0, 20)) {
      const sample = entry.samples[0];
      lines.push('| ' + entry.file + ' | ' + entry.count + ' | ' + (sample ? 'L' + sample.line + ' ' + sample.px + 'px' : '') + ' |');
    }
  }
  lines.push('- 10-11px 小字: 共 ' + data.staticHints.smallFonts.total + ' 处。');
  lines.push('- 100vw 使用: ' + data.staticHints.viewportUnits.total + ' 处；固定底栏声明: ' + data.staticHints.fixedBottom.total + ' 处。');
  lines.push('- 组件内硬编码色值: ' + data.staticHints.hardcodedColors + ' 个（需确认是否收敛到主题变量）。');
  if (data.staticHints.theme.available) {
    lines.push('- 主题变量检查: ' + (data.staticHints.theme.issues.length === 0 ? '通过（' + data.staticHints.theme.css + '）' : data.staticHints.theme.issues.join('；')));
  } else {
    lines.push('- 主题变量检查: ' + data.staticHints.theme.issues.join('；'));
  }
  lines.push('');

  lines.push('## 4. 认证与数据前置条件');
  lines.push('- 学生/家长/管理员页面需要对应角色登录态；未登录时自动审计会标记为未验证。');
  lines.push('- 自动审计登录态: KEMAI_AUDIT_COOKIE（Cookie 头）或 KEMAI_AUDIT_STORAGE_STATE（Playwright storageState）。');
  lines.push('- 空/加载/错误三态需要拦截接口分别构造，属于人工必检项。');
  lines.push('');

  lines.push('## 5. 自动审计与下一步');
  if (data.audit) {
    lines.push('- 自动审计: ' + data.audit.status + '，阻塞 ' + data.audit.blocking + '，警告 ' + data.audit.warnings + '，未验证 ' + data.audit.skipped + '。');
    lines.push('- 报告: ' + data.audit.report);
  } else {
    lines.push('- 自动审计: 尚未运行（本清单只负责确定“必须检查哪些页面”）。');
  }
  lines.push('- 下一步: ' + data.nextAction);
  lines.push('');
  lines.push('## 6. 失败处理');
  lines.push('- status 为 needs-review / degraded / audit-incomplete 时不得声称 UI 通过。');
  lines.push('- 修复阻断项后必须重跑全部页面（共享样式可能影响未改动页）。');
  lines.push('- 无法启动浏览器时，在最终回答明确写明降级原因与未验证页面。');
  return lines.join('\n');
}

function writeChecklist(cwd, data) {
  const jsonPath = path.join(cwd, RESEARCH_DIR, CHECKLIST_JSON);
  const mdPath = path.join(cwd, RESEARCH_DIR, CHECKLIST_MD);
  writeJson(jsonPath, data);
  fs.writeFileSync(mdPath, renderChecklistMarkdown(data) + '\n');
  return { json: relFrom(cwd, jsonPath), md: relFrom(cwd, mdPath) };
}

function printSummary(entry, routes) {
  const lines = [];
  lines.push('[ui-review] status=' + entry.status + ' | ' + (STATUS_LABELS[entry.status] || entry.status));
  lines.push('  event=' + entry.event + '，前端改动=' + (entry.frontendChanged ? '是' : '否') + '，路由=' + entry.routesTotal + '，来源=' + entry.routeSource);
  if (entry.frontendChanged) {
    lines.push('  必检页面（全部，不分改动页）:');
    for (const route of routes) {
      lines.push('   - ' + route.samplePath + '  [' + routeAccessText(route) + ']  ' + route.component);
    }
  }
  if (entry.audit) {
    lines.push('  自动审计: ' + entry.audit.status + '，阻塞=' + entry.audit.blocking + '，警告=' + entry.audit.warnings + '，未验证=' + entry.audit.skipped);
    lines.push('  报告: ' + entry.audit.report);
  }
  if (entry.checklist) lines.push('  清单: ' + entry.checklist);
  lines.push('  下一步: ' + entry.nextAction);
  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/* 主流程                                                               */
/* ------------------------------------------------------------------ */

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return 0;
  }

  const raw = await readStdin();
  let payload = {};
  let payloadError = null;
  if (raw && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') payload = parsed;
    } catch (error) {
      payloadError = error && error.message ? error.message : String(error);
    }
  }

  const cwd = path.resolve(payload.cwd || process.env.DSH_HOOK_CWD || WORKSPACE_ROOT);
  const researchDir = path.join(cwd, RESEARCH_DIR);
  fs.mkdirSync(researchDir, { recursive: true });

  const at = new Date().toISOString();
  const state = readState(cwd);
  const since = state && state.checkedAt ? Date.parse(state.checkedAt) : null;
  const routesInfo = discoverRoutes(cwd);
  const change = detectFrontendChanges(cwd, state);
  const frontendChanged = opts.force || change.frontendChanged;
  const mustReview = frontendChanged || opts.audit;
  const baseUrl = normalizeBaseUrl(opts.url || process.env.KEMAI_WEB_URL || 'http://127.0.0.1:5173/kemai/');
  const warnings = [...routesInfo.warnings];
  if (payloadError) warnings.push('stdin JSON 解析失败：' + payloadError);

  let status = 'not-required';
  let nextAction = '本轮未检测到前端改动；无需浏览器复查。';
  let browserInfo = null;
  let webServer = null;
  let audit = null;
  let freshReport = null;

  if (mustReview) {
    if (routesInfo.routes.length === 0) {
      status = 'degraded';
      nextAction = '无法读取路由清单，不能确定全站页面；请修复路由解析或设置 KEMAI_UI_ROUTES_FILE，禁止静默通过。';
    } else if (routesInfo.stale) {
      status = 'degraded';
      nextAction = '路由清单来自旧缓存，可能漏页；修复 kemai/web/src/router/index.ts 解析后重跑 Hook。';
    } else if (opts.audit) {
      audit = await runAudit({ cwd, routes: routesInfo.routes, baseUrl, opts });
      browserInfo = audit.browser || null;
      if (audit.scope === 'filtered') {
        status = 'audit-incomplete';
        nextAction = '--only 只审计了筛选路由，不能作为全站通过凭据；去掉 --only 重跑全部路由。';
      } else if (audit.status === 'pass') {
        status = 'audit-pass';
        nextAction = '自动检查通过；仍需人工确认空/加载/错误三态、弹窗内部和真实数据。';
      } else if (audit.status === 'fail') {
        status = 'audit-fail';
        nextAction = '存在阻塞问题，逐项修复后重跑全站审计（所有路由）。';
      } else if (audit.status === 'incomplete') {
        status = 'audit-incomplete';
        nextAction = '有路由未验证（登录态/导航失败）；补齐登录态或人工检查全部未验证页面。';
      } else {
        status = 'degraded';
        nextAction = '自动审计失败：' + (audit.error || '未知错误') + '；请修复后重跑，或人工检查全部页面并说明降级。';
      }
    } else {
      if (since !== null) {
        const report = readJson(path.join(cwd, RESEARCH_DIR, REPORT_FILE));
        if (
          report &&
          report.scope === 'full' &&
          report.routeSignature === routesInfo.signature &&
          typeof report.generatedAt === 'string' &&
          Date.parse(report.generatedAt) >= since
        ) {
          freshReport = report;
        }
      }
      if (freshReport) {
        audit = {
          status: freshReport.status,
          report: relFrom(cwd, path.join(cwd, RESEARCH_DIR, REPORT_FILE)),
          generatedAt: freshReport.generatedAt,
          scope: freshReport.scope,
          blocking: Array.isArray(freshReport.blocking) ? freshReport.blocking.length : 0,
          warnings: Array.isArray(freshReport.warnings) ? freshReport.warnings.length : 0,
          skipped: Array.isArray(freshReport.skipped) ? freshReport.skipped.length : 0,
        };
        if (freshReport.status === 'pass') {
          status = 'audit-pass';
          nextAction = '本轮已有全站自动审计通过记录；仍需人工确认三态与弹窗内部。';
        } else if (freshReport.status === 'fail') {
          status = 'audit-fail';
          nextAction = '本轮全站审计存在阻塞问题，修复后必须重跑全部页面。';
        } else if (freshReport.status === 'incomplete') {
          status = 'audit-incomplete';
          nextAction = '本轮全站审计有路由未验证，请补齐登录态或人工检查。';
        } else {
          status = 'degraded';
          nextAction = '本轮审计报告异常，请重跑。';
        }
      } else {
        status = 'needs-review';
        browserInfo = await resolveBrowser();
        webServer = await probeServer(baseUrl);
        if (!browserInfo.available) {
          status = 'degraded';
          nextAction = '浏览器不可启动（' + browserInfo.reason + '）：安装 Chromium（npx playwright install chromium）或人工检查全部页面，并在回答中说明降级。';
        } else if (!webServer.reachable) {
          nextAction = '浏览器可用，但前端服务未启动（' + baseUrl + '）：先 cd kemai/web && pnpm dev，再运行 node hooks/ui-review.mjs --audit。';
        } else {
          nextAction = '前端服务已就绪：运行 node hooks/ui-review.mjs --audit --url=' + baseUrl + ' 完成全站复查，或按清单人工检查全部页面。';
        }
      }
    }
  }

  if (routesInfo.routes.length > 0 && routesInfo.routes.some((route) => route.missingComponent)) {
    warnings.push('存在路由组件缺失：' + routesInfo.routes.filter((route) => route.missingComponent).map((route) => route.component).join(', '));
  }

  const diffPaths = [...change.diff.added, ...change.diff.modified, ...change.diff.removed];
  const changedFiles = unique([...diffPaths, ...change.gitChanged]).slice(0, 80);

  const entry = {
    at,
    event: payload.event || process.env.DSH_HOOK_EVENT || 'turn/end',
    reason: payload.reason === undefined ? null : payload.reason,
    sessionId: payload.sessionId || process.env.DSH_SESSION_ID || null,
    cwd,
    changedFiles,
    frontendChanged,
    changeDetection: {
      basis: 'mtime+size snapshot',
      baseline: change.baseline,
      reason: change.reason,
      added: change.diff.added.length,
      modified: change.diff.modified.length,
      removed: change.diff.removed.length,
    },
    routesTotal: routesInfo.routes.length,
    routeNames: routesInfo.routes.map((route) => route.name),
    routeSource: routesInfo.source,
    routeSignature: routesInfo.signature,
    routerFile: routesInfo.routerPath,
    checklist: null,
    viewports: VIEWPORTS.map((viewport) => ({ label: viewport.label, width: viewport.width, height: viewport.height })),
    checks: CHECK_MATRIX.map((check) => check.id),
    browser: browserSummary(browserInfo),
    webServer,
    audit: audit
      ? {
          status: audit.status,
          report: audit.report || null,
          generatedAt: audit.generatedAt || null,
          scope: audit.scope || 'full',
          blocking: audit.blocking || 0,
          warnings: audit.warnings || 0,
          skipped: audit.skipped || 0,
          screenshotsDir: audit.screenshotsDir || null,
        }
      : null,
    status,
    nextAction,
    warnings,
  };

  let checklist = null;
  let staticHints = null;
  if (mustReview && routesInfo.routes.length > 0) {
    try {
      staticHints = scanStaticHints(cwd, routesInfo.routes);
    } catch (error) {
      warnings.push('静态扫描失败：' + (error && error.message ? error.message : String(error)));
    }
    const checklistData = {
      generatedAt: at,
      status,
      frontendChanged,
      changeReason: change.reason,
      routeSource: routesInfo.source,
      routeSignature: routesInfo.signature,
      routerFile: routesInfo.routerPath,
      routesTotal: routesInfo.routes.length,
      viewports: VIEWPORTS,
      checks: CHECK_MATRIX,
      routes: routesInfo.routes.map((route) => ({
        name: route.name,
        path: route.path,
        samplePath: route.samplePath,
        component: route.component,
        roles: route.roles,
        public: route.public,
        title: route.title,
        access: routeAccessText(route),
        missingComponent: route.missingComponent,
      })),
      staticHints: staticHints || {
        filesScanned: 0,
        tinyFonts: { total: 0, files: [] },
        smallFonts: { total: 0, files: [] },
        viewportUnits: { total: 0, samples: [] },
        fixedBottom: { total: 0, samples: [] },
        hardcodedColors: 0,
        theme: { available: false, issues: ['静态扫描未执行'] },
      },
      audit: entry.audit,
      nextAction,
      limits: [
        '自动审计只覆盖默认可见 DOM，不覆盖需要交互打开的弹窗内部。',
        '空/加载/错误三态必须人工构造。',
        '未登录路由标记为未验证，不能算通过。',
      ],
    };
    try {
      checklist = writeChecklist(cwd, checklistData);
      entry.checklist = checklist.md;
      entry.checklistJson = checklist.json;
    } catch (error) {
      warnings.push('清单写入失败：' + (error && error.message ? error.message : String(error)));
      status = 'degraded';
      entry.status = status;
      entry.nextAction = '清单写入失败，无法证明全站已检查；请修复 _research 写入权限后重跑。';
      nextAction = entry.nextAction;
    }
  }

  if (routesInfo.routes.length === 0 && mustReview) {
    entry.status = status;
  }

  try {
    appendLine(path.join(researchDir, LOG_FILE), JSON.stringify(entry));
    writeJson(path.join(researchDir, LATEST_FILE), entry);
  } catch (error) {
    console.error('[ui-review] 日志写入失败：' + (error && error.message ? error.message : String(error)));
    return 1;
  }

  // 手动 --audit / --force 不推进 turn 边界快照：
  // 1) --audit 后本轮 turn/end 需要识别“刚跑过全站审计”；
  // 2) --force 用于生成清单，不能提前消费掉本轮前端改动。
  // 快照与 checkedAt 只在真正的 turn/end Hook 中更新。
  if (!opts.audit && !opts.force) {
    try {
      writeJson(path.join(researchDir, STATE_FILE), {
        version: 1,
        checkedAt: at,
        routeSignature: routesInfo.signature,
        lastFrontendChangeAt: frontendChanged ? at : (state && state.lastFrontendChangeAt) || null,
        files: change.snapshot,
      });
    } catch (error) {
      console.error('[ui-review] 状态写入失败：' + (error && error.message ? error.message : String(error)));
    }
  }

  if (opts.json) {
    console.log(JSON.stringify(entry, null, 2));
  } else {
    console.log(printSummary(entry, routesInfo.routes));
  }

  if (status !== 'not-required' && status !== 'audit-pass') {
    const detail = clip(nextAction, 260);
    console.error('[ui-review] ' + status + '：' + detail + ' | 清单: ' + (checklist ? checklist.md : '未生成') + ' | 路由: ' + routesInfo.routes.length);
  }

  return EXIT_CODES[status] === undefined ? 1 : EXIT_CODES[status];
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error('[ui-review] 内部错误：' + (error && error.stack ? error.stack : String(error)));
    process.exitCode = 1;
  });
