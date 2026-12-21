# Proposal

## Why

回响已选定 shadcn/ui 和 Tailwind CSS。现有工程还没有接入这套工具，开发者使用的 Node.js 和 TypeScript 版本也不一致。需要在面板设计前准备好可复现的开发环境。

## What Changes

- **BREAKING** 将项目运行环境统一到 Node.js 26，记录本地验证的 Node.js 和 npm 版本。
- 核对直接依赖的最新稳定版本，排除预发布版。升级编译器和类型定义，保留 ESLint 所需的兼容接口。
- 配置 Tailwind CSS 和 shadcn/ui，支持按需添加组件，源码与样式由项目维护。更新本地开发说明与技术选型。
- 保持起始页现有内容和布局。本次不设计面板、不预装业务组件、不接入外部服务或部署。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

无。变更仅涉及工具配置、样式基础和文档，`web-entry` 的访问行为保持不变，因此设置 `skip_specs: true`。

## Impact

涉及运行时版本文件、npm 清单与锁文件、PostCSS、全局样式和组件生成配置。验收时从干净目录安装并检查版本，在临时副本中验证组件生成与样式编译。开发和生产模式均应无需凭据即可访问中文首页，未定义路径仍返回 404。
