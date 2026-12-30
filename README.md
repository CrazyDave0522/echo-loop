# 回响 · Echo Loop

**读懂每次反馈，让下一条内容更有方向。**

回响是一款为抖音和小红书创作者规划的 AI 内容运营工具。它从账号定位、可用素材和历史作品出发，帮助用户决定这周拍什么、怎么拍。用户可以在发布前提交文案或成片，获取修改建议。发布后的反馈会用于调整下周的选题。

**[阅读产品讨论稿](docs/product/README.md)** · [体检、选题与复盘](docs/product/recommendations.md) · [本地开发](#本地开发) · [参与开发](#参与开发)

## 当前状态

本地可以从[起始页](openspec/specs/web-entry/spec.md)试用[本周选题](#试用本周选题演示)、[发布前评估](#试用发布前评估演示)、[作品监测](#运行本地助手演示)和[发布后复盘](#试用发布后复盘演示)。四项演示都使用虚构账号和自制数据，尚未部署。另有独立的[抖音只读核验命令](#核验抖音本人作品列表)。首次联网实测停在扫码前的设备验证，尚未取得真实作品。

- **开发与部署**　使用 TypeScript、React、Next.js（App Router）、shadcn/ui 和 Tailwind CSS。计划部署到 Vercel，数据库选用 Supabase。
- **首版约束**　AI 分析可以付费，已按 [OpenAI API 标价试算](docs/product/ai-validation.md#openai-api-费用试算)。双平台取数、获取成品、托管和存储仍[要求零支出](docs/product/technology.md#首版哪些费用可以接受)。不使用第三方取数 API。[双平台自动取数](docs/product/platform-validation.md)尚未通过真实账号验证。若小红书无法自动更新，可讨论[有限的手动补充](docs/product/platform-validation.md#小红书手动补充有哪些取舍)，具体方案未定。

## 本地开发

项目使用 Node.js 26.x。本地验证版本为 [Node.js 26.15.1](.nvmrc) 和 [npm 12.2.3](package.json)。使用 nvm 时，首次在仓库根目录运行 `nvm install`，以后用 `nvm use` 切换。若 npm 版本不同，可在这个 nvm 环境里执行 `npm install -g npm@12.2.3`。

在仓库根目录安装依赖并启动开发服务，无需配置 Supabase 或其他服务凭据。

```bash
npm ci
npm run dev
```

打开终端提示的本地地址（默认 `http://localhost:3000`），即可看到回响的起始页。页面入口为 [src/app/page.tsx](src/app/page.tsx)，根布局为 [src/app/layout.tsx](src/app/layout.tsx)。

### 试用本周选题演示

在开发首页选择「查看本周选题演示」，或打开 `/demo/topics`。窄屏上先展开「素材与日历」。点击清单里的问题，可以查看受众、素材依据、开场和发布后要观察的反馈。

1. **冰拿铁**　取消勾选「倒奶到分层的连续镜头」，只剩成品对照和单杯用量。勾选「选杯尺寸卡」，第三题换成选杯。再加一张换封面的配方卡，用量题仍只算一条。
2. **手冲咖啡**　给抖音选「周末外拍」，给小红书选「周中室内控水课」。在清单上切换账号，分别先看到出门器具和控水。把抖音改回「无安排」，只有抖音恢复水温优先。
3. **数学课件**　展开比较大小一题，勾选「抖音比较题借鉴同行讲法」，再切到小红书对照开场。取消勾选任一张共用图，三题都暂缓。

切换样例会保留各自的条件。「重置本例」只还原当前样例，刷新网页会还原全部样例。演示使用[人工标注的样例](docs/product/topic-validation.md#在仓库里复测本周清单)，不调用 AI 或平台接口，不读写监测记录。生产环境访问演示地址返回 404。验收场景见[本地选题演示规格](openspec/specs/local-topic-planner/spec.md)。

### 试用发布前评估演示

在开发首页选择「查看发布前评估演示」，或打开 `/demo/review`。先点「提交评估」查看原版，修改后再次提交，可在「之前的评估」回看旧版。窄屏上点「调整字幕和声音」展开视频设置。

1. **视频**　配方口播在第 3～7 秒。把字幕从第 3～4 秒改成第 2～6 秒后提交。现在字幕和口播都长 4 秒，最后 1 秒口播仍没有字幕。点「对齐口播」，把字幕样式改成「深底白字」，再提交查看变化。也可试着把字幕中的牛奶改成 180 毫升，或将声音切换为「未取得音轨」。
2. **文案**　点「试用示例开头」替换第一句，核对比较条件是否写清。这里只匹配拿铁示例的用词，其他表达需要人工确认。
3. **图文**　将「送评图片」改成「交换后两张」后提交，报告会指向第 3 张配方图。改成「仅有封面」后重新检查，报告会提醒补齐内页。

演示根据[人工标注和时间计算](docs/product/ai-validation.md#在仓库里复测发布前评估)给出建议，不上传文件、不调用 AI、不发布作品，也不记录采纳。「重置本例」只还原当前样例，刷新网页清空全部修改和评估记录。生产环境访问演示地址返回 404。验收场景见[本地发布前评估规格](openspec/specs/local-release-review/spec.md)。

### 运行本地助手演示

1. 启动开发服务后，在首页选择「查看本地助手演示」，或打开 `/demo/monitoring`。尚无本地记录时可预览完整示例。网页只读，不会启动取数。
2. 关闭网页，在项目根目录另开终端运行 `npm run demo:monitor`。助手每两秒推进一步，跑完 10 步自动退出。中途退出后再次运行会接着上次的进度继续。
3. 重新打开报告或点击「刷新进度」。切换「错时双发」和「离线补查」，选择图中的轮次，展开作品核对[统计时段和数据缺口](docs/product/monitoring-validation.md#在仓库里回放监测过程)。

| 命令 | 作用 |
| --- | --- |
| `npm run demo:monitor -- --step` | 只推进一步。第 5 步模拟翻页失败，第 6 步重试。 |
| `npm run demo:monitor -- --fast` | 不等待，直接跑完剩余步骤。 |
| `npm run demo:monitor -- --reset` | 停止运行中的助手后，用此命令清空演示进度。下次运行从头开始。 |

本地脚本使用 Node.js 内置的 SQLite，将快照保存在 Git 忽略的 `.echo-loop-demo/monitoring.sqlite`。遇到损坏或不兼容的记录，先停止助手，把文件移到其他目录保留，再重新运行。

演示不登录账号、不读取浏览器、不调用平台或 AI，也不安装常驻任务。生产环境访问演示地址返回 404。验收场景见[本地监测演示规格](openspec/specs/local-monitoring-demo/spec.md)。

### 试用发布后复盘演示

在开发首页选择「查看发布后复盘演示」，或打开 `/demo/recap`，默认查看周末的「日常咖啡」。想顺着创作过程看，可以从「冰拿铁」选题页底部进入「查看发布前评估」，提交原版视频，再点「查看作品监测」。在「错时双发」中选一轮，点「复盘这一轮」。各页使用同一组固定样例，只传轮次，不传草稿和评估记录。

1. **发布表现**　打开 `/demo/recap?round=7` 回到周二 14:00。抖音首日有 42 条评论。点小红书视频，12 条评论只覆盖 20 小时。将「回放时点」依次切到周二 18:00 和 22:00，展开「查看历次观察」，两边的首日值始终为 42 和 30。
2. **建议记录**　切到「周末复盘」，选抖音视频，展开首日预估，再点关联建议「成品对照」。核对增加的结尾提问，点小红书视频的「首日 30 条评论」返回对应的发布。单独查看配方图文，核对零评论与未取得的点赞数。
3. **下周选题**　抖音首日评论总数保持 42。依次切换「仅有数量」「追问用量」「分享做法」，清单第一题依次是选杯、一镜到底、倒入速度。点问题看具体拍法和验证方法。取消勾选「有连续镜头和快慢对照」，只保留能用现有素材做的两题。

「重置」恢复周末默认样例，刷新按网址中的轮次重新开始。复盘使用[内置回放和人工标注](docs/product/recommendations.md#在仓库里复测发布后复盘)，不读写监测数据库，不调用平台或 AI。生产环境访问演示地址返回 404。验收场景见[本地复盘演示规格](openspec/specs/local-weekly-recap/spec.md)。

### 核验抖音本人作品列表

这个开发命令独立于网页和演示数据库。先看[联网实测记录](docs/product/platform-validation.md#抖音扫码卡在哪一步)和[抖音 CLI 使用说明](https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/microapp/86028a46-aa98-44d8-96eb-7b6add11cbe9.html)。命令不会安装工具、发起扫码或索要登录凭据。

| 命令 | 作用 |
| --- | --- |
| `npm run douyin:check` | 只检查本机文件和系统执行条件，不启动抖音工具。 |
| `npm run douyin:check -- --preview` | 启动官方工具核对查询参数，不提交作品查询。官方工具仍可能联网检查版本。 |
| `npm run douyin:check -- --read` | 仅在本人已通过官方工具登录、核对账号和权限并同意本次读取后使用。查询近 7 天发布的本人作品，最多 1 页、3 条。 |

默认检查 `~/.local/bin/douyin-open-cli`。其他位置用绝对路径，例如 `npm run douyin:check -- --preview --cli /opt/douyin-open-cli`。当前只核对了 macOS 和 Linux 的 ARM64、x86-64 独立发行文件 1.0.12。拒绝符号链接和可能自动升级的受管安装。macOS 执行评估未通过时保留系统保护。Linux ARM64 只开放预览。

读取时会在预览前后核对登录状态和账号标识。遇到收费提示、账号变化、超时或异常返回就停止，不自动重试。报告只列出能识别各字段的作品数和其中的零值数，不展示原始内容，也不会把账号数据写到演示里。没有样本时仍无法判断字段是否可用。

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

安装依赖后即可运行 [Vitest](vitest.config.mts)，无需启动网站或配置数据库服务。助手命令测试使用临时目录中的 SQLite，不读写项目里的演示进度。

| 命令                    | 用途                                                    |
| ----------------------- | ------------------------------------------------------- |
| `npm test`              | 运行一次，失败时返回非零退出码                          |
| `npm run test:watch`    | 文件改动后自动重跑相关测试，按 `q` 退出                 |
| `npm run test:coverage` | 在终端查看覆盖率，在 `coverage/index.html` 查看逐行报告 |

[网页入口测试](tests/web-entry.test.tsx)演示如何用 React Testing Library 和 jsdom 验证同步组件。测试可直接使用 `@/` 路径别名。实际 HTTP 响应和异步服务端组件需要在运行中的应用里验证，见 [Next.js 测试指南](https://nextjs.org/docs/app/guides/testing/vitest)。

## 参与开发

参阅[与 AI 协作](CONTRIBUTING.md#与-ai-协作)和[从分支到合并](CONTRIBUTING.md#从分支到合并)，了解何时使用 OpenSpec、怎样验收和提交 PR。所有改动由仓库所有者 [@CrazyDave0522](https://github.com/CrazyDave0522) 确认后合并到 `main`。
