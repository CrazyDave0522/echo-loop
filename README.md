# 回响 · Echo Loop

**读懂每次反馈，让下一条内容更有方向。**

回响是一款为抖音和小红书创作者规划的 AI 内容运营工具。它从账号定位、可用素材和历史作品出发，帮助用户决定这周拍什么、怎么拍。用户可以在发布前提交文案或成片，获取修改建议。发布后的反馈会用于调整下周的选题。

**[阅读产品讨论稿](docs/product/README.md)** · [体检、选题与复盘](docs/product/recommendations.md) · [本地开发](#本地开发) · [参与开发](#参与开发)

## 当前状态

网页工程已初始化，尚未部署。当前可在本地运行起始页，产品功能仍在讨论，尚未实现。已实现的行为要求见[网页入口规格](openspec/specs/web-entry/spec.md)。

- **开发与部署**　使用 TypeScript、React、Next.js（App Router）、shadcn/ui 和 Tailwind CSS。计划部署到 Vercel，数据库选用 Supabase。
- **首版约束**　AI 分析可以付费，已按 [OpenAI API 标价试算](docs/product/ai-validation.md#openai-api-费用试算)。双平台取数、获取成品、托管和存储仍[要求零支出](docs/product/technology.md#首版哪些费用可以接受)。不使用第三方取数 API，日常使用不依赖反复手动导表。[双平台自动取数](docs/product/platform-validation.md)尚未通过真实账号验证。

## 本地开发

项目使用 Node.js 26.x。本地验证版本为 [Node.js 26.15.1](.nvmrc) 和 [npm 12.2.3](package.json)。使用 nvm 时，首次在仓库根目录运行 `nvm install`，以后用 `nvm use` 切换。若 npm 版本不同，可在这个 nvm 环境里执行 `npm install -g npm@12.2.3`。

在仓库根目录安装依赖并启动开发服务，无需配置 Supabase 或其他服务凭据。

```bash
npm ci
npm run dev
```

打开终端提示的本地地址（默认 `http://localhost:3000`），即可看到回响的起始页。页面入口为 [src/app/page.tsx](src/app/page.tsx)，根布局为 [src/app/layout.tsx](src/app/layout.tsx)。

### 交付前检查

按[交付规则](AGENTS.md#ai-交付前必查)选择命令。只改普通文档时运行 `npm run spellcheck -- README.md`（换成实际文件）和 `npm run docs:check`。其他改动运行 `npm run check`，按下表顺序执行，失败时停止并返回非零退出码。

| 命令                 | 检查内容                                                         |
| -------------------- | ---------------------------------------------------------------- |
| `npm run lint`       | ESLint 检查代码语法、React Hooks 和 Next.js 规则                 |
| `npm run typecheck`  | 生成路由类型，使用 TypeScript 7 检查类型                         |
| `npm run spellcheck` | CSpell 检查源码、测试、配置和文档中的英文拼写                    |
| `npm run docs:check` | 离线核对 Markdown 本地链接、标题锚点、npm 脚本名和项目技能元数据 |
| `npm test`           | 运行全量 Vitest 测试                                             |
| `npm run build`      | 验证 Next.js 生产构建                                            |

[文档检查](scripts/check-docs.mts)需要 Git。它读取工作区中的已跟踪文件和未被忽略的新文件，支持相对路径和以 `/` 开头的仓库根路径。归档后也会检查链接。仅在现行文档的行内代码和命令块中核对明写的 npm 脚本名。它不会执行示例或访问外部链接，命令参数、内容含义和技能是否正确触发仍需人工复核。

中文错别字和术语需另行校对。仅将核实过的专有名词加入 [CSpell 配置](cspell.json) 的 `words` 列表。项目采用 [Next.js 的兼容方案](https://nextjs.org/docs/app/api-reference/config/eslint#with-typescript-7)，`tsc` 来自 `@typescript/native` 别名，ESLint 和当前构建内置检查仍依赖 TypeScript 6，因此保留独立的类型检查。

完整检查通过后，停止本地开发服务，运行 `npm start` 即可查看生产版本。也可以单独运行 `npm run build` 生成生产构建。

### 按需添加界面组件

[shadcn/ui 配置](components.json)使用默认的 `base-nova` 预设，组件源码放在 `src/components/ui/`。以按钮为例，运行 `npx shadcn add button --dry-run` 预览改动，确定需要时去掉 `--dry-run` 即可添加。

遵循 [CSS 模块化约定](AGENTS.md#css-模块化)，先复用现有组件、变体、主题变量和 Tailwind 工具类。以[首页](src/app/page.tsx)为例，布局和说明使用工具类，标题的自适应排版放在同目录的 [page.module.css](src/app/page.module.css)。

[全局入口](src/app/globals.css)只负责导入和基础规则。修改全站配色时编辑[主题变量](src/styles/tokens.css)，调整工具类与变量的对应关系时编辑 [Tailwind 映射](src/styles/tailwind-theme.css)。

### 运行测试

安装依赖后即可运行 [Vitest](vitest.config.mts)，无需启动网站或连接数据库。

| 命令                    | 用途                                                    |
| ----------------------- | ------------------------------------------------------- |
| `npm test`              | 运行一次，失败时返回非零退出码                          |
| `npm run test:watch`    | 文件改动后自动重跑相关测试，按 `q` 退出                 |
| `npm run test:coverage` | 在终端查看覆盖率，在 `coverage/index.html` 查看逐行报告 |

[网页入口测试](tests/web-entry.test.tsx)演示如何用 React Testing Library 和 jsdom 验证同步组件。测试可直接使用 `@/` 路径别名。实际 HTTP 响应和异步服务端组件需要在运行中的应用里验证，见 [Next.js 测试指南](https://nextjs.org/docs/app/guides/testing/vitest)。

## 参与开发

参阅[与 AI 协作](CONTRIBUTING.md#与-ai-协作)和[从分支到合并](CONTRIBUTING.md#从分支到合并)，了解何时使用 OpenSpec、怎样验收和提交 PR。所有改动由仓库所有者 [@CrazyDave0522](https://github.com/CrazyDave0522) 确认后合并到 `main`。
