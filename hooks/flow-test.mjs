import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const args = new Map();
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--url=')) args.set('url', arg.slice(6));
  if (arg === '--help') { console.log('Usage: node hooks/flow-test.mjs --url=http://127.0.0.1:5173/kemai/'); process.exit(0); }
}
const base = (args.get('url') || process.env.KEMAI_FLOW_URL || 'http://127.0.0.1:5173/kemai/').replace(/\/?$/, '/');
const studentUser = process.env.KEMAI_FLOW_STUDENT_USER || '';
const studentPass = process.env.KEMAI_FLOW_STUDENT_PASSWORD || '';
const adminUser = process.env.KEMAI_FLOW_ADMIN_USER || '';
const adminPass = process.env.KEMAI_FLOW_ADMIN_PASSWORD || '';
const parentUser = process.env.KEMAI_FLOW_PARENT_USER || '';
const parentPass = process.env.KEMAI_FLOW_PARENT_PASSWORD || '';
const results = [];
const failures = [];
const skips = [];

function record(name, status, detail) {
  results.push({ name, status, detail });
  if (status === 'FAIL') failures.push({ name, detail });
  if (status === 'SKIP') skips.push({ name, detail });
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
async function login(ctx, user, pass, role) {
  const res = await ctx.request.post(base + 'api/v1/auth/login', { data: { loginName: user, password: pass } });
  if (res.status() !== 200) throw new Error(role + ' 登录失败 HTTP ' + res.status());
  const body = await res.json();
  if (!body || body.code !== 'OK') throw new Error(role + ' 登录返回异常');
}

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});

try {
  const health = await (await fetch(base + 'api/v1/auth/health')).json();
  assert(health.code === 'OK', '健康检查不是 OK');
  record('健康检查', 'PASS', health.data?.status || 'UP');

  if (!studentUser || !studentPass) {
    record('学生流程', 'SKIP', '未配置 KEMAI_FLOW_STUDENT_USER/PASSWORD');
  } else {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const failedResponses = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 500) failedResponses.push(r.status() + ' ' + r.url()); });
    let step = '登录';
    try {
      await login(ctx, studentUser, studentPass, '学生');
      step = '今日计划接口';
      const today1 = await (await ctx.request.get(base + 'api/v1/student/today')).json();
      const today2 = await (await ctx.request.get(base + 'api/v1/student/today')).json();
      const ids1 = (today1.data?.questions || []).map((q) => q.id);
      const ids2 = (today2.data?.questions || []).map((q) => q.id);
      assert(ids1.length > 0, '今日计划没有题目');
      assert(JSON.stringify(ids1) === JSON.stringify(ids2), '今日计划两次加载不一致');
      record('今日计划稳定', 'PASS', ids1.join(','));
      step = '知识点页';
      await page.goto(base + 'student/knowledge', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelectorAll('.knowledge-card').length > 1, null, { timeout: 60000 });
      const knowledge = await page.locator('.knowledge-card').count();
      assert(knowledge > 0, '知识点页没有知识点卡');
      const cards = page.locator('.knowledge-card');
      assert(await cards.count() > 1, '知识点卡不足两个');
      await cards.first().click();
      step = '知识点专项练习页';
      await page.waitForURL((url) => url.pathname.includes('/student/practice'), { timeout: 30000 });
      await page.waitForFunction(() => {
        const h = document.querySelector('.page-head h2');
        return h && h.innerText.includes('专练');
      }, null, { timeout: 30000 });
      await page.locator('.question-card').first().waitFor({ timeout: 30000 });
      const url1 = page.url();
      assert(url1.includes('/student/practice'), '知识点练习未进入 /student/practice');
      assert(url1.includes('mode=NODE'), '知识点练习 URL 缺少 mode=NODE');
      const title1 = await page.locator('.page-head h2').innerText();
      assert(title1.includes('专练'), '知识点练习标题不是专练');
      assert(await page.locator('.question-card').count() > 0, '知识点练习没有题目卡');
      assert(await page.locator('.today-stats').count() === 0, '知识点练习仍显示今日统计');
      record('知识点专项练习', 'PASS', title1 + ' · ' + url1);
      await page.locator('.option').first().click();
      step = '提交答案反馈';
      await page.getByRole('button', { name: '提交答案' }).click();
      await page.locator('.feedback').first().waitFor({ timeout: 30000 });
      assert(await page.locator('.feedback').count() > 0, '提交后没有反馈');
      assert(await page.locator('.explanation-text').count() > 0, '反馈没有结构化解析');
      record('练习作答与解析', 'PASS', '反馈和解析正常');

      step = '知识点切换';
      await page.goto(base + 'student/knowledge', { waitUntil: 'domcontentloaded' });
      const cards2 = page.locator('.knowledge-card');
      await cards2.nth(1).waitFor({ timeout: 60000 });
      await cards2.nth(1).click();
      await page.waitForURL((url) => url.pathname.includes('/student/practice'), { timeout: 30000 });
      await page.waitForFunction((old) => {
        const h = document.querySelector('.page-head h2');
        return h && h.innerText.includes('专练') && h.innerText !== old;
      }, title1, { timeout: 30000 });
      const url2 = page.url();
      const title2 = await page.locator('.page-head h2').innerText();
      assert(url2.includes('/student/practice'), '第二个知识点未进入专项练习');
      assert(url2 !== url1, '第二个知识点复用了第一个知识点的 URL');
      assert(title2 !== title1, '第二个知识点标题未变化，疑似复用旧会话');
      record('知识点切换', 'PASS', title2);

      step = '错题页';
      await page.goto(base + 'student/review', { waitUntil: 'domcontentloaded' });
      await page.locator('.wrong-item, .el-empty').first().waitFor({ timeout: 60000 });
      const retry = page.getByRole('button', { name: '重练这题' }).first();
      if (await retry.count()) {
        await retry.click();
        await page.waitForURL((url) => url.pathname.includes('/student/practice'), { timeout: 30000 });
        await page.waitForFunction(() => {
          const h = document.querySelector('.page-head h2');
          return h && h.innerText.includes('单题练习');
        }, null, { timeout: 30000 });
        assert(page.url().includes('/student/practice?questionId='), '错题重练未进入单题专项页');
        assert((await page.locator('.page-head h2').innerText()).includes('单题练习'), '错题重练标题错误');
        record('错题重练', 'PASS', page.url());
      } else {
        record('错题重练', 'SKIP', '当前账号没有错题');
      }
      const studentIssues = [...failedResponses, ...consoleErrors];
      record('学生控制台', studentIssues.length === 0 ? 'PASS' : 'FAIL', studentIssues.slice(0, 5).join(' | '));
      if (studentIssues.length) failures.push({ name: '学生控制台', detail: studentIssues.slice(0, 5).join(' | ') });
    } catch (e) {
      record('学生流程', 'FAIL', step + '：' + e.message);
    } finally { await ctx.close(); }
  }

  if (!adminUser || !adminPass) {
    record('管理员流程', 'SKIP', '未配置 KEMAI_FLOW_ADMIN_USER/PASSWORD');
  } else {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
    const page = await ctx.newPage();
    try {
      await login(ctx, adminUser, adminPass, '管理员');
      await page.goto(base + 'admin/questions', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => /共\s*\d+\s*题/.test(document.body.innerText), null, { timeout: 60000 });
      const totalText = await page.locator('body').innerText();
      assert(/共\s*\d+\s*题/.test(totalText), '题库总数未显示');
      await page.getByRole('button', { name: '新增题目' }).click();
      await page.locator('.editor-dialog').waitFor({ state: 'visible', timeout: 30000 });
      const box = await page.locator('.editor-dialog').evaluate((el) => {
        const r = el.getBoundingClientRect();
        const body = el.querySelector('.el-dialog__body');
        return { top: r.top, bottom: r.bottom, width: r.width, height: r.height, bodyClient: body?.clientHeight || 0, bodyScroll: body?.scrollHeight || 0 };
      });
      assert(box.bottom <= 1000, '题目编辑弹窗底部超出视口');
      assert(box.bodyClient > 0 && box.bodyScroll >= box.bodyClient, '题目编辑弹窗没有可滚动 body');
      record('题目编辑弹窗', 'PASS', JSON.stringify(box));
      const csv = await ctx.request.get(base + 'api/v1/admin/questions/template');
      const xlsx = await ctx.request.get(base + 'api/v1/admin/questions/template.xlsx');
      assert(csv.status() === 200, 'CSV 模板不可用');
      assert(xlsx.status() === 200, 'Excel 模板不可用');
      record('导入模板', 'PASS', 'CSV/XLSX 200');
    } catch (e) {
      record('管理员流程', 'FAIL', e.message);
    } finally { await ctx.close(); }
  }

  if (!parentUser || !parentPass) {
    record('家长流程', 'SKIP', '未配置 KEMAI_FLOW_PARENT_USER/PASSWORD');
  } else {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
    const page = await ctx.newPage();
    try {
      await login(ctx, parentUser, parentPass, '家长');
      await page.goto(base + 'parent/assignments', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.body.innerText.includes('家长空间'), null, { timeout: 60000 });
      const text = await page.locator('body').innerText();
      assert(text.includes('任务') && text.includes('家长空间'), '家长任务页内容异常: ' + text.slice(0, 120).replace(/\n/g, ' '));
      record('家长任务页', 'PASS', text.slice(0, 80).replace(/\n/g, ' '));
    } catch (e) {
      record('家长流程', 'FAIL', e.message);
    } finally { await ctx.close(); }
  }
} finally {
  await browser.close();
}

const status = failures.length ? 'FAIL' : (skips.length ? 'PARTIAL' : 'PASS');
const report = { at: new Date().toISOString(), base, status, results, failures, skips };
const outDir = path.resolve('_research');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'flow-test-report.json'), JSON.stringify(report, null, 2));
const md = ['# Flow Test Report', '', 'Base: ' + base, 'Status: ' + status, '', '| Case | Status | Detail |', '|---|---|---|', ...results.map((r) => '| ' + r.name + ' | ' + r.status + ' | ' + String(r.detail || '').replace(/\|/g, '/').replace(/\n/g, ' ') + ' |')];
fs.writeFileSync(path.join(outDir, 'flow-test-report.md'), md.join('\n'));
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exit(1);
if (skips.length) process.exit(2);
