# 回响 · Echo Loop

**读懂每次反馈，让下一条内容更有方向。**

回响是一个规划中的 AI 内容运营决策工具，面向同时运营多个抖音和小红书账号的人。它结合账号定位和每条帖子或视频的表现，串联账号体检、选题、发布前评估、发布后监测与复盘，帮助运营者决定下一条内容做什么。

回响使用 TypeScript、React 和 Next.js（App Router）开发，界面采用 shadcn/ui 和 Tailwind CSS。计划部署到 Vercel，数据库选用 Supabase。

首版为两位开发同事预建用户，各自使用邮箱和密码登录，暂不开放注册。每位用户都能在个人面板查看自己接入的全部账号及其表现，其他用户的数据不可见。网页关闭后，后台继续记录变化，用户下次打开时再查看。

**[阅读产品讨论稿](docs/product/README.md)** · [网页与账号面板](docs/product/dashboard.md) · [数据与监测](docs/product/monitoring.md) · [内容理解](docs/product/content-understanding.md) · [体检、选题与复盘](docs/product/decisions.md) · [技术选型](docs/product/technology.md)

## 计划中的核心能力

- **内容理解**：读懂文案、图片及图中文字，分析画面配色和背景，结合视频中的动作、字幕、口播和语速，理解作品讲了什么、如何表达。
- **账号体检**：结合历史内容与表现数据，识别内容特点、问题和改进机会。
- **内容档案**：记录每条内容的主题、形式、表现变化及相关运营动作。
- **选题建议**：在准备内容前，结合账号历史表现，给出可尝试的方向、具体话题和判断依据。
- **发布前评估**：参考账号历史表现，提供相对潜力评估、判断依据与修改建议。
- **实时监测与预警**：及时发现新内容，持续更新各项表现，在出现异常或机会时提醒运营者。
- **建议跟踪与复盘**：记住每条建议及其依据，记录运营者是否采纳、做了哪些调整、实际结果如何。下次为同一账号出主意时，说明哪些判断值得保留，哪些需要修正。

## 最小闭环

首版可以先选一个平台验证，具体顺序待定。当前先分别看各项表现，暂不设主要经营目标。

获取历史作品与表现 → 理解内容 → 账号体检 → 选题建议 → 记录采纳与调整 → 新内容监测与预警 → 复盘并改进下一次建议。

首版优先验证建议是否有用、结果是否可追踪。发布前评估需表达不确定性，效果复盘需区分相关性与因果关系。

## 当前状态

已初始化网页工程，产品功能仍在讨论中，尚未部署。首批接入平台、数据获取方式和更新频率尚未确定。面板功能和数据呈现留到设计阶段。

- 中文名：回响
- 英文名：Echo Loop
- 仓库名：`echo-loop`

## 本地开发

项目使用 Node.js 26.x。本地验证版本为 [Node.js 26.15.1](.nvmrc) 和 [npm 12.2.3](package.json)。使用 nvm 时，首次在仓库根目录运行 `nvm install`，以后用 `nvm use` 切换。若 npm 版本不同，可在这个 nvm 环境里执行 `npm install -g npm@12.2.3`。

在仓库根目录安装依赖并启动开发服务，无需配置 Supabase 或其他服务凭据。

```bash
npm ci
npm run dev
```

打开终端提示的本地地址（默认 `http://localhost:3000`），即可看到回响的起始页。页面入口为 [src/app/page.tsx](src/app/page.tsx)，根布局为 [src/app/layout.tsx](src/app/layout.tsx)。

### 交付前检查

只改不参与构建、测试或运行的文档时，对改动的文件运行拼写检查，例如 `npm run spellcheck -- README.md`。核对内容、链接、锚点和命令示例，校对中文和术语，并运行 `git diff --check`。无需运行测试或构建。

其他改动（包括小修复、配置和混合改动）在仓库根目录运行 `npm run check`。它依次执行以下五步，遇到失败会停止并返回非零退出码。具体要求见 [AI 交付前必查](AGENTS.md#ai-交付前必查)。

| 命令 | 检查内容 |
| --- | --- |
| `npm run lint` | ESLint 检查代码语法、React Hooks 和 Next.js 规则 |
| `npm run typecheck` | 生成路由类型，使用 TypeScript 7 检查类型 |
| `npm run spellcheck` | CSpell 检查源码、测试、配置和文档中的英文拼写 |
| `npm test` | 运行全量 Vitest 测试 |
| `npm run build` | 验证 Next.js 生产构建 |

中文错别字和术语需另行校对。仅将核实过的专有名词加入 [CSpell 配置](cspell.json) 的 `words` 列表。项目采用 [Next.js 的兼容方案](https://nextjs.org/docs/app/api-reference/config/eslint#with-typescript-7)，`tsc` 来自 `@typescript/native` 别名，ESLint 和当前构建内置检查仍依赖 TypeScript 6，因此保留独立的类型检查。

完整检查通过后，停止本地开发服务，运行 `npm start` 即可查看生产版本。也可以单独运行 `npm run build` 生成生产构建。

### 按需添加界面组件

[shadcn/ui 配置](components.json)使用默认的 `base-nova` 预设，组件源码放在 `src/components/ui/`。以按钮为例，运行 `npx shadcn add button --dry-run` 预览改动，确定需要时去掉 `--dry-run` 即可添加。

遵循 [CSS 模块化约定](AGENTS.md#css-模块化)，先复用现有组件、变体、主题变量和 Tailwind 工具类。以[首页](src/app/page.tsx)为例，布局和说明使用工具类，标题的自适应排版放在同目录的 [page.module.css](src/app/page.module.css)。

[全局入口](src/app/globals.css)只负责导入和基础规则。修改全站配色时编辑[主题变量](src/styles/tokens.css)，调整工具类与变量的对应关系时编辑 [Tailwind 映射](src/styles/tailwind-theme.css)。

### 运行测试

安装依赖后即可运行 [Vitest](vitest.config.mts)，无需启动网站或连接数据库。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 运行一次，失败时返回非零退出码 |
| `npm run test:watch` | 文件改动后自动重跑相关测试，按 `q` 退出 |
| `npm run test:coverage` | 在终端查看覆盖率，在 `coverage/index.html` 查看逐行报告 |

[网页入口测试](tests/web-entry.test.tsx)演示如何用 React Testing Library 和 jsdom 验证同步组件。测试可直接使用 `@/` 路径别名。实际 HTTP 响应和异步服务端组件需要在运行中的应用里验证，见 [Next.js 测试指南](https://nextjs.org/docs/app/guides/testing/vitest)。

## 参与开发

改字、整合文档和局部小修复可以直接修改并验证。新功能、复杂或高风险改动使用 [OpenSpec](openspec/config.yaml)，先查阅[现行规格](openspec/specs/)和[进行中的变更](openspec/changes/)。详见[开发与 Git 协作流程](CONTRIBUTING.md)。

所有改动都要从独立分支发起 Pull Request（PR），由仓库所有者 [@CrazyDave0522](https://github.com/CrazyDave0522) 确认后合并到 `main`。
