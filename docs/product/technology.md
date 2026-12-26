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

**调研日期为 2026-12-21。** 当前只有个人开发者身份。关注的是用户照常在抖音和小红书发布后，回响能否发现作品、取得成品并跟踪表现。本次只查阅公开资料和脱敏示例，没有接入真实账号。下列渠道均未选定。

**目前还没有验证通过的免费自动取数方案。** 已查到的官方接口有主体、授权或用途限制。第三方列出了部分所需字段，仍要核实能否合法使用、持续免费且数据可靠。创作者后台的导出示例能帮助核对字段，无法证明后台能自动同步。

### 抖音

- [开发者入驻说明](https://developer.open-douyin.com/docs/resource/zh-CN/developer/join/issues)列出的个人开发者应用类型不含网站应用。网站的[视频互动数据](https://developer.open-douyin.com/capacity-center-page/capacity-detail/7448483112163590181)涉及播放、平均播放时长、点赞、评论和分享，有主体与用途限制。通过[投稿任务绑定视频](https://developer.open-douyin.com/docs/resource/zh-CN/dop/develop/openapi/video-management/posting-task/bind-video)还要求作品经对应应用发布，无法覆盖用户此前自行发布的所有作品。
- 小程序的[作者视频列表](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/reach-marketing/mount/self_mount/get-user-video-list)要求企业开发者和作者授权，分页时间限制在近 30 天。[特定公开视频实时数据](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/user-video-data/video-data)也要求企业开发者另获权限。示例中的封面、分享链接和计数不能证明能取得完整视频和音轨。
- [近 30 天视频基础数据](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/user-recent-video-data/get-base-bc)需要相应授权，后续数据约在次日上午 10 时刷新。[评论列表](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/video-review-data/comment-list)标明暂不开放。即使能读到评论数，也要另查能否读到评论正文。

### 小红书

- [创建应用](https://openaccount.xiaohongshu.com/console/apply)要求主体名称与营业执照一致。按[授权范围](https://openaccount.xiaohongshu.com/docs/scope)，可直接申请的是用户基本信息，读取本人笔记和详细档案仍在内测。
- [公开接口目录](https://openaccount.xiaohongshu.com/docs/api-reference)没有列出可直接用来跟踪全部笔记表现的接口。[事件通知](https://openaccount.xiaohongshu.com/docs/webhook)覆盖撤销授权和扫码确认，未列出新笔记或互动变化。尚不能确认个人开发者可以自动获取完整图文、视频、评论正文、曝光和观看等数据。

### 其他可核对的来源

**创作者后台导出可用于校验。** [抖音导出字段示例](https://aicsi.cn/materials/tutorial)包含播放量、完播率、平均播放时长和互动。[小红书脱敏样表](https://github.com/DeanThompson/xhs-trail/tree/main/sample-data)及其[读取示例](https://github.com/DeanThompson/xhs-trail/blob/main/src/xhs_trail/import_excel.py)包含曝光、观看量、封面点击率和互动。这些来自第三方示例，试用账号的实际字段、作品标识和统计截止时间仍需核对。一次导出无法还原历史增长过程，日常使用不要求反复导表。

**第三方公开数据只作为候选。** 以 SandBase 为例，[抖音作品列表](https://www.sandbase.ai/apis/douyin/app-v3/user-post-videos)和[小红书笔记列表](https://www.sandbase.ai/apis/xiaohongshu/app-v2/user-posted-notes)列出了作品标识、发布时间、文案和部分互动数据。小红书文档还列出图片和视频流信息。能否稳定获取实际发布版、音轨和全部作品需要实测。供应商的[抖音样例](https://www.sandbase.ai/blog/zh-CN/douyin-creator-video-research-api/)中同一作品的播放量在不同接口上不一致，不能直接据此计算互动率。

## 零支出下还要验证什么

**已确认**　首版不花钱。可以考虑第三方服务，但不能依赖试用赠金、充值、付费补查或超额计费。免费条件不成立时保留数据缺口，不自动切到收费服务。

**估算用量的依据**　试用者每周大约制作并发布 3～5 条新内容，大多一稿双发，两边的标题和文案也接近，少数只发一个平台。这个数量来自试用习惯，与[推荐条数](recommendations.md#每周自动生成选题清单)无关。每周清单按共同策划的组数和单独运营的账号数估算生成用量，另算选题展开、成品分析和每次发布的监测。

**发布前评估单独核算**　例如，用户先[提交文案](recommendations.md#发布前怎样检查文案和成片)，再分别提交两版成片，最后把第二版发到两个平台。这是 3 次评估、2 次发布。按文案和成片分别核算文本长度或视频时长、处理时间、存储量和模型调用量，再与其他环节合计，验证能否持续免费。

1. **先核实授权与费用。** 确认服务允许读取、保存和分析自有作品，另行核验[账号归属](dashboard.md#还有哪些选择)。按 SandBase 的[计费说明](https://www.sandbase.ai/docs/guides/billing)，两个列表与其他符合条件的接口共享每个组织每天 100 次免费调用，零余额可用，超过后转为计费。其[服务条款第 9、10 节](https://www.sandbase.ai/terms)要求遵守上游规则，也未保证支出控制能完全避免超支。若不能排除付费风险，就不启用。
2. **按实际用量算。** 首批两个账号，假设每 4 小时各查一页，每天共 12 次。翻页、作品详情、评论、重试和首次回看历史都另算。这个例子只估算用量，未确定刷新频率。建议每次核对免费资格和剩余额度，无法核对或额度不足时暂停，显示最后成功时间。
3. **核对真实结果。** 后续在允许的条件下选一组双发和单发作品，对照发布时间、标题、素材版本和互动数。分别记录检查时间和平台提供的统计截止时间，核对[发布约一天后](monitoring.md#什么时候记录和判断)能否取得可比数据，能否识别截止时间缺失、更新延迟和取数失败。
4. **分别验证托管、存储与 AI。** [Vercel 免费方案](https://vercel.com/pricing)有用途限制，[Supabase 免费方案](https://supabase.com/pricing)有存储、用量和项目暂停条件。数据接口的免费次数不覆盖 AI 模型。需单独验证音视频分析、每周自动生成清单及选中后展开方案能否持续零支出。

## 新增数据来源怎样验证

两平台可以先后验证接入，首版日常使用仍需同时覆盖两边。导出样表或人工记录可以验证分析过程。要验收自动监测，还需在网页关闭期间连续获取带时间的真实数据，并核对中断后的恢复情况。

| 来源           | 优先核实什么                                                                                                                            | 证据不足时怎么处理                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 自有账号       | 核实账号归属、授权范围、作品版本和统计窗口。区分单条作品的表现与账号汇总数据。                                                          | 保留可核对的事实，注明缺项。仅凭一次累计值无法补出[所选时段的变化](monitoring.md#怎样选择查看范围)。 |
| 同行公开样本   | 分别核实能否查看、保存、分析和持续更新。先用允许使用的单条样本验证[新号选题](recommendations.md#新账号从哪里开始)，再估算多个来源的更新用量。 | 标明参考来源与实际可见的指标。无法获取样本时不虚构趋势，也不推算同行未公开的曝光量和留存率。         |
| 用户提供的素材 | 区分获准展示的版本、仅供内部参考的资料和缺失片段，核对使用权限、保存和删除方式。                                                        | 无法确认可以展示时，先标待确认，不作为公开演示的依据。                                               |

前面每天 12 次的示例只计算两个自有账号的列表查询。同行更新、评论和新增素材分析都要另算。需分别验证可用额度、暂停条件和恢复方式，不承诺固定研究频率或免费覆盖全部来源。

## 技术建议

- **让监测独立于网页运行。** 首版要求[关闭网页后继续记录](monitoring.md)。可评估由 [Supabase 定时任务](https://supabase.com/docs/guides/cron)触发后台检查，用户下次访问时读取记录。具体运行方式待定。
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
