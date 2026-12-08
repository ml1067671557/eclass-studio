# UI Review Hook

这是“每轮回答结束后”的 UI 复查触发点，配合工作区根目录的 AGENTS.md 使用。

## 触发条件

DSH 生命周期事件 `turn/end`（`when: completed`）执行：

- `node hooks/ui-review.mjs`

脚本会：

1. 读取 `kemai/web/src/router/index.ts`，解析全部已注册页面路由（当前 31 条）。
2. 用 `_research/ui-review-state.json` 的前端文件快照（mtime + size）判断本轮是否涉及前端改动。
3. 只要涉及前端改动，就输出**全站**页面清单，而不是只看改动页。
4. 探测 Playwright/Chromium 是否可用；不可用时明确降级（退出码 3 + stderr 文案），绝不静默通过。
5. 若本轮（上次 turn/end 之后）已跑过全站审计，读取 `_research/ui-review-report.json` 判定结果。

## 检查范围

全站每个已注册路由 × 两个视口（1440×1000、390×844），逐项检查：

- 横向溢出、内容裁切
- 固定底栏遮挡、safe-area
- 7–9px 等过小字号
- 按钮/触控区尺寸
- 空/加载/错误三态（人工构造）
- 浏览器控制台错误
- 表格、弹窗、表单在窄屏的可用性
- 主色、圆角、z-index 层级一致性

## 如何运行

```powershell
# 1. 生成全站清单（回答前必须看到页面列表）
node hooks/ui-review.mjs --force

# 2. 启动前端
cd kemai/web
pnpm dev

# 3. 全站自动审计（全部路由 × 两个视口）
node hooks/ui-review.mjs --audit --url=http://127.0.0.1:5173/kemai/

# 可选：带登录态
$env:KEMAI_AUDIT_COOKIE = "SESSION=..."
# 或
$env:KEMAI_AUDIT_STORAGE_STATE = "C:\path\to\storage-state.json"

# 可选：保存全部截图
node hooks/ui-review.mjs --audit --shots
```

常用参数：

| 参数 | 说明 |
| --- | --- |
| `--audit` | 用 Playwright 审计全部路由 |
| `--url=<地址>` | 前端地址，默认 `KEMAI_WEB_URL` 或 `http://127.0.0.1:5173/kemai/` |
| `--only=<正则>` | 只审计匹配路由；报告标记 `filtered`，不能作为全站通过凭据 |
| `--shots` / `--full-page` | 保存截图 / fullPage 截图 |
| `--force` | 无改动也按“需要复查”处理 |
| `--json` | 输出本次 Hook 记录 JSON |
| `--help` | 帮助 |

## 输出文件

| 文件 | 说明 |
| --- | --- |
| `_research/ui-review-hook.jsonl` | 每轮追加，保持原有字段 `at/event/reason/sessionId/cwd/changedFiles`，新增 status 等字段 |
| `_research/ui-review-latest.json` | 最近一次记录（字段为 jsonl 的超集） |
| `_research/ui-review-state.json` | 前端文件快照，用于判断下一轮改动 |
| `_research/ui-review-routes.json` | 从 router 生成的全站路由清单 |
| `_research/ui-review-checklist.md/.json` | 本轮全站必检页面 + 检查矩阵 + 静态扫描提示 |
| `_research/ui-review-report.json/.md` | `--audit` 生成的全站自动审计报告 |
| `_research/ui-review-shots/` | 阻塞页截图 |

## 状态与退出码

| status | 退出码 | 含义 | 处理 |
| --- | --- | --- | --- |
| `not-required` | 0 | 本轮无前端改动 | 无需浏览器复查 |
| `audit-pass` | 0 | 全站自动审计通过 | 仍需人工确认三态/弹窗 |
| `needs-review` | 2 | 有前端改动，但本轮还没跑全站审计 | 跑 `--audit` 或人工全站检查 |
| `degraded` | 3 | 浏览器不可用 / 路由读取失败 / 清单写入失败 | 修复后重跑，或人工检查并说明降级 |
| `audit-incomplete` | 3 | 有路由未验证（登录态、导航失败） | 补登录态或人工检查未验证页 |
| `audit-fail` | 4 | 自动审计发现阻塞问题 | 修复后重跑全部页面 |

Hook 在非 0 时会在 stderr 输出一行明确原因与清单路径。DSH 的 `turn/end` Hook 在后台运行，失败会体现在 `/hooks` 最近运行记录与日志中。

## 失败处理与降级

- **浏览器无法启动**：先 `npx playwright install chromium`；仍失败时必须人工检查全部页面，并在最终回答写明“UI 复查降级：原因 + 未验证页面”。
- **路由解析失败**：不能只检查“看到的页面”。修复 `router/index.ts` 解析，或用 `KEMAI_UI_ROUTES_FILE` 提供完整清单；脚本会把旧缓存清单标记为 `degraded`。
- **未登录**：受保护路由会重定向 `/login`，审计记为 `auth-required`，整体 `incomplete`。补齐 Cookie/storageState，或人工登录逐页检查。
- **后端离线**：页面可能停在错误/空状态，console 网络错误记为警告；不能当作通过，最终回答需注明。
- **自动审计的盲区**：弹窗内部、三态、真实长文本、复杂交互仍需人工。

## 如何人工复核

1. 打开 `_research/ui-review-checklist.md`，按“必检页面”表逐页走查（不允许跳过）。
2. 两个视口分别看：1440×1000、390×844（DevTools 设备模拟）。
3. 每页至少检查：首屏、滚动到底、打开一个弹窗/抽屉、提交一次表单（可取消）。
4. 三态构造：DevTools 网络面板设 Offline/慢速，或拦截接口返回空数组/500。
5. 记录问题：页面、视口、维度、截图；修复后重跑 `--audit`，不能只回归单页。
6. 最终回答附“UI 复查”小结与报告路径。

## 安装与兼容

- DSH 侧已安装 dsh-hooks-lite，配置在 `~/.dsh/hooks.json`。
- Hook 保持原有 `turn/end` stdin JSON 契约，`ui-review-hook.jsonl` 只追加、不重写；新增字段向后兼容。
- 修改配置后可用 `/hooks-reload` 重读；GUI 未加载时重启 DSH。

## 限制

- 无后端/无登录态时，自动审计只能验证公开页，其余标记未验证。
- 自动审计检查默认可见 DOM，不主动遍历弹窗内部。
- 静态扫描（7–9px 字号、硬编码色值）是启发式提示，最终以浏览器实际渲染为准。
- `--only` 生成的 filtered 报告不能用于声称全站通过。

## Flow Test Hook

用于防止新增功能阻断既有流程，覆盖学生知识点练习、知识点切换、作答反馈、错题重练、题目编辑弹窗、导入模板、家长任务页。

运行：

    node hooks/flow-test.mjs --url=http://127.0.0.1:5173/kemai/

或：

    npm run flow-test

环境变量：

- KEMAI_FLOW_URL
- KEMAI_FLOW_STUDENT_USER / KEMAI_FLOW_STUDENT_PASSWORD
- KEMAI_FLOW_ADMIN_USER / KEMAI_FLOW_ADMIN_PASSWORD
- KEMAI_FLOW_PARENT_USER / KEMAI_FLOW_PARENT_PASSWORD
- PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH

状态：

- PASS：退出码 0
- PARTIAL：缺凭据，退出码 2，不能当作全流程通过
- FAIL：退出码 1，必须先修复

报告：

- _research/flow-test-report.json
- _research/flow-test-report.md
