# 技术选型

[返回讨论稿](README.md) · [网页与账号面板](dashboard.md) · [数据与监测](monitoring.md)

## 已确认的技术选择

- **开发语言与界面**　使用 TypeScript 开发网页和数据接口，用 React 构建用户界面。
- **应用框架**　采用 [Next.js（App Router）](https://nextjs.org/docs)，用同一个项目组织页面、登录流程和数据接口。Next.js [内置 TypeScript 支持](https://nextjs.org/docs/app/getting-started/installation)。
- **界面组件与样式**　采用 [shadcn/ui](https://ui.shadcn.com/docs/installation/next) 和 [Tailwind CSS](https://tailwindcss.com/docs/installation/framework-guides/nextjs)。按需引入组件，在项目内维护源码和样式。面板布局和数据呈现留到设计阶段。
- **版本选择**　Node.js、npm、框架和开发工具优先使用相互兼容的最新稳定版。升级时检查依赖兼容性和生产构建，具体版本与启动方式见[本地开发](../../README.md#本地开发)。
- **自动化测试**　用 [Vitest](https://vitest.dev/guide/) 做单元测试，配合 React Testing Library 验证同步组件。运行方式见[测试说明](../../README.md#运行测试)。
- **网页部署**　将 [Next.js 应用部署到 Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)。
- **数据库**　使用 [Supabase 提供的 Postgres 数据库](https://supabase.com/docs/guides/database/overview)。平台账号、作品表现和建议记录都要能追溯到对应的回响用户。
- **用户登录**　遵循[首版登录要求](dashboard.md#谁能登录回响)，无需另取用户名。已确定在 Supabase 中[预建用户](#首版怎样创建两个用户)，具体[身份验证服务](#登录功能怎样实现)仍待决定。

## 个人开发者能拿到哪些数据

**2026-12-26 复核。** 当前只有个人开发者身份。目标是用户照常发布后，回响能自动发现作品、取得成品并跟踪表现。已在本地核对[双平台公开样例](platform-validation.md)，未接入真实账号。下列渠道均未选定。

**目前没有验证通过的免费自动取数渠道。** 先核对开发者资格、授权用途和每个接口的实际费用。公开样例可以帮助核对字段，不能证明关掉网页后还能持续同步。

### 抖音

[个人身份不能直接创建网站应用](https://developer.open-douyin.com/docs/resource/zh-CN/developer/join/issues)。已查到的[网站和小程序接口](platform-validation.md#正常发布后能否自动跟踪)还有主体、用户授权和使用场景限制。通过[投稿任务绑定视频](https://developer.open-douyin.com/docs/resource/zh-CN/dop/develop/openapi/video-management/posting-task/bind-video)要求作品经对应应用发布，无法覆盖用户此前自行发布的所有作品。

### 小红书

[读取本人笔记和详细档案](https://openaccount.xiaohongshu.com/docs/scope)仍在内测。[公开接口目录](https://openaccount.xiaohongshu.com/docs/api-reference)没有列出可直接跟踪全部笔记表现的接口。即使可以登录，也需另行验证[图文和视频的实际覆盖范围](platform-validation.md#正常发布后能否自动跟踪)。

### 其他可核对的来源

**创作者后台导出可用于校验。** [抖音示例和小红书脱敏样表](platform-validation.md#公开样例实际读到了什么)能核对部分字段，但缺少明确的统计截止时间。日常使用不要求反复导表。

**第三方公开数据只作为候选。** 以 SandBase 为例，[抖音作品列表](https://www.sandbase.ai/apis/douyin/app-v3/user-post-videos)和[小红书笔记列表](https://www.sandbase.ai/apis/xiaohongshu/app-v2/user-posted-notes)列出了作品标识、发布时间、文案和部分互动数据。小红书文档还列出图片和视频流信息。能否稳定获取实际发布版、音轨和全部作品需要实测。供应商的[抖音样例](https://www.sandbase.ai/blog/zh-CN/douyin-creator-video-research-api/)中同一作品的播放量在不同接口上不一致，不能直接据此计算互动率。

## 首版哪些费用可以接受

**AI 分析可以付费。** 选题生成与调整、文案和成片评估、发布后的内容分析与复盘都在此范围内。运营者已确认可使用单独计费的 OpenAI 官方 API。当前只按[公开标价试算](ai-validation.md#openai-api-费用试算)，尚未接入，具体模型和预算上限待定。

**取数、获取成品、托管和存储仍要求零支出。** 首版为个人非商业试用，两位同事只做开发验证。可以考虑第三方服务，但这些环节不能依赖试用赠金、充值、付费补查或超额计费。免费条件不成立时保留数据缺口，不自动切到收费服务。

**估算用量的依据**　试用者每周大约制作并发布 3～5 条新内容，大多一稿双发，两边的标题和文案也接近，少数只发一个平台。这个数量来自试用习惯，与[推荐条数](recommendations.md#每周自动生成选题清单)无关。每周清单按共同策划的组数和单独运营的账号数估算生成用量，另算选题展开、成品分析和每次发布的监测。

**发布前评估单独核算**　例如，用户先[提交文案](recommendations.md#发布前怎样检查文案和成片)，再分别提交两版成片，最后把第二版发到两个平台。这是 3 次评估、2 次发布。分别记录文案和成片的处理时间、模型用量与费用。存储量另算，核对能否留在免费额度内。

1. **先核实取数授权与费用。** 确认服务允许读取、保存和分析自有作品，另行核验[账号归属](dashboard.md#还有哪些选择)。逐个接口查免费资格。SandBase 的抖音作品列表可共享免费次数，小红书笔记列表按次收费，[两边的费用分开算](platform-validation.md#第三方接口能否零支出)。若不能排除付费风险，就不启用。
2. **估算取数次数。** 首批两个账号，假设每 4 小时各查一页，每天共 12 次。翻页、作品详情、评论、重试和首次回看历史都另算。这个例子只估算用量，未确定刷新频率。建议每次核对免费资格和剩余额度，无法核对或额度不足时暂停，显示最后成功时间。
3. **核对真实结果。** 后续在允许的条件下选一组双发和单发作品，对照发布时间、标题、素材版本和互动数。分别记录检查时间和平台提供的统计截止时间，核对[发布约一天后](monitoring.md#什么时候记录和判断)能否取得可比数据，能否识别截止时间缺失、更新延迟和取数失败。
4. **核对托管和存储条件。** [本地回放](monitoring-validation.md#关页后能否保留正确的观察时段)已覆盖关页、超时和延迟返回。真实平台和云端连续运行仍待验证。[视频存储试算](monitoring-validation.md#视频原件能保存多久)中，每周留 7 份约 46 MB 的视频，四周就会超过免费文件空间。
5. **核实 AI 的效果和费用。** 用[同一批自制素材](ai-validation.md)复查转写、选题和缺失素材判断。分开记录每项任务的模型、输入输出用量、重试和实际费用，核对相同发布版能否复用分析结果。

## 新增数据来源怎样验证

两平台可以先后验证接入，首版日常使用仍需同时覆盖两边。导出样表或人工记录可以验证分析过程。要验收自动监测，还需在网页关闭期间连续获取带时间的真实数据，并核对中断后的恢复情况。

| 来源           | 优先核实什么                                                                                                                                  | 证据不足时怎么处理                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 自有账号       | 核实账号归属、授权范围、作品版本和统计窗口。区分单条作品的表现与账号汇总数据。                                                                | 保留可核对的事实，注明缺项。仅凭一次累计值无法补出[所选时段的变化](monitoring.md#怎样选择查看范围)。 |
| 同行公开样本   | 分别核实能否查看、保存、分析和持续更新。先用允许使用的单条样本验证[新号选题](recommendations.md#新账号从哪里开始)，再估算多个来源的更新用量。 | 标明参考来源与实际可见的指标。无法获取样本时不虚构趋势，也不推算同行未公开的曝光量和留存率。         |
| 用户提供的素材 | 区分获准展示的版本、仅供内部参考的资料和缺失片段，核对使用权限、保存和删除方式。                                                              | 无法确认可以展示时，先标待确认，不作为公开演示的依据。                                               |

前面每天 12 次的示例只计算两个自有账号的列表查询。同行更新、评论和新增素材分析都要另算。需分别验证可用额度、暂停条件和恢复方式，不承诺固定研究频率或免费覆盖全部来源。

## 技术建议

- **让监测独立于网页运行。** 首版要求[关闭网页后继续记录](monitoring.md)。按[每 4 小时检查一次的示例](monitoring-validation.md#调度和取数分开算)，单个 Vercel Hobby 定时任务不满足频率要求。可评估由 Supabase 定时任务触发后台检查，用户下次访问时读取记录。具体运行方式待定。
- **将耗时分析与监测分开。** [Vercel 函数有执行时限](https://vercel.com/docs/functions/configuring-functions/duration)。建议异步处理音视频，让分析耗时或失败不影响指标更新。

可参考 [Supabase 与 Next.js 的集成示例](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)。

## 首版怎样创建两个用户

**已确认**　试用前，项目所有者提供两个登录邮箱。维护者在 Supabase 中为两位同事各建一个回响用户，分别设置初始密码。两人用各自的邮箱和初始密码登录网页。创建回响用户无需提供抖音或小红书的密码。

**建议**　建号时为每人独立生成随机强密码。项目所有者通过密码管理器把每个密码单独分享给对应的同事。数据库保存密码的加盐哈希，不保存明文密码。真实邮箱、密码和管理密钥都不写进仓库、PR 或日志。参见 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。

## 登录功能怎样实现

**建议**　可采用 Supabase Auth。它支持[邮箱和密码登录](https://supabase.com/docs/guides/auth/passwords)，并负责[密码哈希和校验](https://supabase.com/docs/guides/auth/password-security)。如果采用这一方案，首版可以这样处理。

1. 在服务端使用[管理员创建用户接口](https://supabase.com/docs/reference/javascript/auth-admin-createuser)预建两个用户。管理密钥只留在服务端，业务表无需另存密码。
2. 登录页不提供注册入口，并在[身份验证设置](https://supabase.com/docs/guides/auth/general-configuration)中关闭自助注册。即使第三个人直接请求注册接口，也无法自行创建用户。
3. 按登录用户的唯一标识关联平台账号和运营记录。建议用[行级安全策略](https://supabase.com/docs/guides/database/postgres/row-level-security)限制数据访问，并按[面板可见范围](dashboard.md#怎样核对可见范围)核对统计、提醒和 AI 回答。

**待决定**　身份验证服务、图片与视频原件的存放位置、平台数据的获取方式和频率、后台监测与音视频分析在哪里运行，仍待讨论。
