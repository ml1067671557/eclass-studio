# 课脉工作区规则

## UI Review Hook（强制）

### 触发条件

只要本轮回答涉及以下任一改动，就必须执行**全站** UI 复查：

- 页面、视图、组件、布局、样式、主题、图标
- 路由、导航、菜单、权限可见性
- 交互、弹窗、表格、表单
- 前端构建/依赖配置

**不允许“只改了 A 页，所以只查 A 页”。** 本轮必须覆盖 `kemai/web/src/router/index.ts` 注册的全部页面路由（当前 31 个，以 `_research/ui-review-checklist.md` 为准）。共享样式、AppShell、全局 token 的回归往往不在改动页出现。

### 执行步骤

1. **生成全站清单（回答前必须看到页面列表）**
   - `node hooks/ui-review.mjs --force`
   - 读取 `_research/ui-review-checklist.md` / `.json`：页面数、路由、示例 URL、组件、角色。
   - 若脚本报告 `degraded`（路由解析失败、浏览器不可用），不得跳过，必须在回答中写明降级原因与未验证页面。

2. **类型检查与构建**
   - `cd kemai/web && pnpm typecheck`
   - `cd kemai/web && pnpm build`

3. **启动前端并准备登录态**
   - `cd kemai/web && pnpm dev`
   - 学生/家长/管理员页面需要对应角色。自动审计登录态通过 `KEMAI_AUDIT_COOKIE` 或 `KEMAI_AUDIT_STORAGE_STATE` 提供。
   - 未登录被重定向 `/login` 的页面一律记为“未验证”，**不能算通过**。

4. **跑全站自动审计（全部路由 × 两个视口）**
   - `node hooks/ui-review.mjs --audit --url=http://127.0.0.1:5173/kemai/`
   - 输出 `_research/ui-review-report.json` / `.md`，阻塞问题自动截图到 `_research/ui-review-shots/`。
   - 只有报告 `status=pass` 才算自动检查通过；`fail` 先修复，`incomplete` 补齐登录态或人工检查全部未验证页面。

5. **人工补检自动审计覆盖不到的项**
   - 空、加载、错误三态：拦截接口分别构造，确认文案、可恢复操作、无白屏/跳动。
   - 弹窗、抽屉、更多菜单：实际打开后检查窄屏。
   - 真实数据下的表格列宽、长文本、分页。

### 检查范围（缺一不可）

| 维度 | 通过标准 |
| --- | --- |
| 视口 | 1440×1000 与 390×844 都必须渲染并截图 |
| 横向溢出 | `scrollWidth <= clientWidth + 1`；非横向滚动容器内元素不得越过视口左右边界；表格必须有滚动容器和提示 |
| 内容裁切 | 文本容器 `scrollHeight <= clientHeight + 2`；禁止无省略号截断；按钮/末行不得被固定高度切掉 |
| 固定底栏 | 不得覆盖可交互元素或最后一段内容；主内容区 `padding-bottom >=` 底栏高度；兼容 safe-area |
| 字号过小 | 正文 >= 14px；任何可见文字不得 < 10px（7–9px 直接判失败）；10–11px 仅限辅助信息且需确认可读 |
| 按钮/触控区 | 移动端按钮、链接、输入控件点击区 >= 32×32px（推荐 44×44）；相邻控件间距 >= 8px |
| 空/加载/错误 | 三种状态均有文案与可恢复操作，不得白屏、不得永久 loading、不得布局跳动 |
| 控制台 | 0 个 `pageerror`；`console error` 逐条解释；后端离线导致的网络错误必须注明，不能当作通过 |
| 表格/弹窗/表单窄屏 | 表格可横向滚动且有提示；弹窗 <= 94vw 且底部按钮可达；表单标签/控件不裁切、不溢出 |
| 主色/圆角/层级 | 主色 `#f26b4d`、背景 `#f6f3ee`、强调 `#2f8f86`；圆角以 10–14px 为主；z-index 分层（底栏 60、浮层 80）；不得出现未收敛的临时色值 |

### 失败处理

- 任一阻塞项：直接修复，然后**重跑全部页面**（共享样式可能影响未改动页），不能只回归失败页。
- 浏览器无法启动：安装 `npx playwright install chromium`，或如实降级并人工检查全部页面。
- 前端服务/后端/登录态缺失：自动审计会标记未验证；最终回答必须列出未验证路由，**不得声称 UI 通过**。
- Hook 的 `status` 只允许作为触发与留痕依据，不能替代人工视觉判断。

### 最终回答必须包含

一小段“UI 复查”，写明：

- 全站路由数、两个视口是否都检查
- 自动审计 `status`、阻塞/警告/未验证数量、报告路径
- 修了什么、还剩什么
- 若降级：原因 + 未验证页面 + 后续动作

### 禁止做法

- 只检查改动页/受影响页
- 用代码审查代替浏览器检查
- 没有报告或清单就声称“UI 已通过”
- 静默跳过未登录、未启动服务、浏览器不可用的页面

## 产品约束

- 学生端是主用户，家长端参与，管理员运营。
- 本期不做教师端、教师工作台、教师排课。
- 账号只由管理员开通，不做自助注册。
- 视觉保持暖色互联网方向：--bg:#f6f3ee、--coral:#f26b4d、--teal:#2f8f86。
- 题库是数据资产入口：维护入口优先，导入是效率入口，爬虫只做辅助采集。

## Flow Test Hook（强制）

涉及学生练习路径、路由、表单、权限、题库数据、导入、图片/地图或既有流程改动时，必须运行：

    node hooks/flow-test.mjs --url=http://127.0.0.1:5173/kemai/

凭据通过环境变量提供：

- KEMAI_FLOW_STUDENT_USER / KEMAI_FLOW_STUDENT_PASSWORD
- KEMAI_FLOW_ADMIN_USER / KEMAI_FLOW_ADMIN_PASSWORD
- KEMAI_FLOW_PARENT_USER / KEMAI_FLOW_PARENT_PASSWORD
- PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH（可选）

Hook 覆盖：

- 健康检查
- 知识点专项练习与知识点切换
- 作答反馈/解析
- 错题重练
- 题目编辑弹窗尺寸与可滚动性
- CSV/XLSX 模板
- 家长任务页
- 学生控制台 500/pageerror

通过标准：status=PASS，退出码 0；PARTIAL（缺凭据）退出码 2，不能声称全流程通过；FAIL 退出码 1，必须先修复再回答。

报告：_research/flow-test-report.json / .md。

新增功能不得阻断既有流程：若某个路由或表单改动导致 hook 失败，先回滚/修复，不得用“该页没改”作为跳过理由。

## 环境与服务器信息

新会话涉及部署、联调、登录验证或服务器操作时，先读取工作区根目录：

- ENVIRONMENT.local.md：服务器地址、SSH、账号密码、数据库/MinIO、部署命令（本地机密，不提交）
- wiki/28-服务器与部署手册.md：可公开的环境与部署手册

不要提交 ENVIRONMENT.local.md，也不要在公开回复中输出密码。
