# 技术选型

[返回讨论稿](README.md) · [网页与账号面板](dashboard.md) · [数据与监测](monitoring.md)

## 已确定的选择

- **开发语言与界面**　使用 TypeScript 开发网页和数据接口，用 React 构建用户界面。
- **应用框架**　采用 [Next.js（App Router）](https://nextjs.org/docs)，用同一个项目组织页面、登录流程和数据接口。Next.js [内置 TypeScript 支持](https://nextjs.org/docs/app/getting-started/installation)。
- **界面组件与样式**　采用 [shadcn/ui](https://ui.shadcn.com/docs/installation/next) 和 [Tailwind CSS](https://tailwindcss.com/docs/installation/framework-guides/nextjs)。按需引入组件，在项目内维护源码和样式。面板布局和数据呈现留到设计阶段。
- **版本选择**　Node.js、npm、框架和开发工具优先使用相互兼容的最新稳定版。升级时检查依赖兼容性和生产构建，具体版本与启动方式见[本地开发](../../README.md#本地开发)。
- **自动化测试**　用 [Vitest](https://vitest.dev/guide/) 做单元测试，配合 React Testing Library 验证同步组件。运行方式见[测试说明](../../README.md#运行测试)。
- **网页部署**　将 [Next.js 应用部署到 Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)。
- **数据库**　使用 [Supabase 提供的 Postgres 数据库](https://supabase.com/docs/guides/database/overview)。平台账号、作品表现和建议记录都要能追溯到对应的回响用户。
- **用户登录**　首版仅供两位开发同事使用，各自用邮箱和密码登录回响，无需另取用户名。暂不开放自助注册，保留以后开放的可能。

## 技术建议

- **先验证平台数据。** 确认抖音和小红书分别允许获取哪些作品和指标、多久能取得更新，再决定监测方式。
- **让监测独立于网页运行。** 首版要求[关闭网页后继续记录](monitoring.md)。建议由后台负责数据采集，用户下次访问时从 Supabase 读取记录。具体运行方式待定。
- **将耗时分析与监测分开。** [Vercel 函数有执行时限](https://vercel.com/docs/functions/configuring-functions/duration)。建议异步处理音视频，让分析耗时或失败不影响指标更新。

可参考 [Supabase 与 Next.js 的集成示例](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)。

## 首版怎样创建两个用户

**已确认**　试用前，项目所有者提供两个登录邮箱。维护者在 Supabase 中为两位同事各建一个回响用户，分别设置初始密码。两人用各自的邮箱和初始密码登录网页。创建回响用户无需提供抖音或小红书的密码。

**安全建议**　建号时为每人独立生成随机强密码。项目所有者通过密码管理器把每个密码单独分享给对应的同事。数据库保存密码的加盐哈希，不保存明文密码。真实邮箱、密码和管理密钥都不写进仓库、PR 或日志。参见 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。

## 登录功能怎样实现

**建议，尚未定案**　采用 Supabase Auth。它支持[邮箱和密码登录](https://supabase.com/docs/guides/auth/passwords)，并负责[密码哈希和校验](https://supabase.com/docs/guides/auth/password-security)。如果采用这一方案，首版可以这样处理。

1. 在服务端使用[管理员创建用户接口](https://supabase.com/docs/reference/javascript/auth-admin-createuser)预建两个用户。管理密钥只留在服务端，业务表无需另存密码。
2. 登录页不提供注册入口，并在[身份验证设置](https://supabase.com/docs/guides/auth/general-configuration)中关闭自助注册。即使第三个人直接请求注册接口，也无法自行创建用户。
3. 按登录用户的唯一标识关联平台账号和运营记录。建议用[行级安全策略](https://supabase.com/docs/guides/database/postgres/row-level-security)限制数据访问，并按[面板可见范围](dashboard.md#怎样核对可见范围)核对统计、提醒和 AI 回答。

**待确认**　身份验证服务、图片与视频原件的存放位置、平台数据的获取方式和频率、后台监测与音视频分析在哪里运行，仍待讨论。
