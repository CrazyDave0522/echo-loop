# 技术选型

[返回讨论稿](README.md) · [网页与账号面板](dashboard.md) · [数据与监测](monitoring.md)

## 已确定的选择

- **网页部署**　回响以网页应用的形式部署到 Vercel。
- **数据库**　使用 [Supabase 提供的 Postgres 数据库](https://supabase.com/docs/guides/database/overview)。平台账号、作品表现和建议记录都要能追溯到对应的回响用户。
- **用户登录**　首版仅供两位开发同事使用，各自用邮箱和密码登录回响，无需另取用户名。暂不开放自助注册，保留以后开放的可能。

## 首版怎样创建两个用户

**已确认**　试用前，项目所有者提供两个登录邮箱。维护者在 Supabase 中为两位同事各建一个回响用户，分别设置初始密码。两人用各自的邮箱和初始密码登录网页。创建回响用户无需提供抖音或小红书的密码。

**安全建议**　建号时为每人独立生成随机强密码。项目所有者通过密码管理器把每个密码单独分享给对应的同事。数据库保存密码的加盐哈希，不保存明文密码。真实邮箱、密码和管理密钥都不写进仓库、PR 或日志。参见 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。

## 登录功能怎样实现

**建议，尚未定案**　采用 Supabase Auth。它支持[邮箱和密码登录](https://supabase.com/docs/guides/auth/passwords)，并负责[密码哈希和校验](https://supabase.com/docs/guides/auth/password-security)。如果采用这一方案，首版可以这样处理。

1. 在服务端使用[管理员创建用户接口](https://supabase.com/docs/reference/javascript/auth-admin-createuser)预建两个用户。管理密钥只留在服务端，业务表无需另存密码。
2. 登录页不提供注册入口，并在[身份验证设置](https://supabase.com/docs/guides/auth/general-configuration)中关闭自助注册。即使第三个人直接请求注册接口，也无法自行创建用户。
3. 按登录用户的唯一标识关联平台账号和运营记录。建议用[行级安全策略](https://supabase.com/docs/guides/database/postgres/row-level-security)限制数据访问，并按[面板可见范围](dashboard.md#怎样核对可见范围)核对统计、提醒和 AI 回答。

**待确认**　应用框架、身份验证服务、图片与视频原件的存放位置，以及音视频分析在哪里运行，仍待讨论。
