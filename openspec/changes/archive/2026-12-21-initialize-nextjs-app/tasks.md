# Tasks

## 1. 初始化根目录项目

- [x] 1.1 引入 npm、Next.js、React、TypeScript 和 ESLint 配置，生成锁文件，运行 `npm ci`，用 `git check-ignore` 核对依赖、环境文件和构建产物。
- [x] 1.2 建立 `src/app` 中文入口，运行 `npm run lint` 和 `npm run typecheck`，确保无需先启动服务或构建。
- [x] 1.3 在 README 说明环境和本地运行方式，按说明启动开发服务，验证根路径的状态码、文档语言、标题、正文及不存在路径的 404 响应。

## 2. 集成验证

- [x] 2.1 按锁文件在干净目录安装并运行生产构建与服务，复核网页入口的正常和异常场景，运行 OpenSpec 严格校验并检查提交差异。
