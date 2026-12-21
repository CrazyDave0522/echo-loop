# Design

## Context

仓库已有 Git、OpenSpec、协作规则和产品讨论稿。应用沿用已选定的 TypeScript、React 与 Next.js App Router。

## Goals / Non-Goals

在仓库根目录执行安装、检查、开发和构建命令。应用入口保持独立，不依赖产品方案定稿或云端配置。

## Decisions

- 采用单个根目录 npm 项目，源码放在 `src/app`。与增加一层独立项目目录相比，开发者只需要一个工作目录和一个锁文件。
- 使用官方空白模板，在临时目录生成后选择性引入源码和配置，保留已有文档及 Git 历史。
- 根页面使用服务端组件和系统字体，避免初始化阶段依赖浏览器脚本、远程字体或第三方服务。
- 分别运行 ESLint、类型检查和生产构建，确保首次安装后也能独立执行各项检查。
- 模板的 ESLint 10 与预设中部分插件声明的版本范围冲突。按 [Next.js 的直接插件配置](https://nextjs.org/docs/app/api-reference/config/eslint)组合 Next.js、React Hooks 和 TypeScript 规则，用严格依赖检查验证安装。

## Risks / Trade-offs

- 脚手架可能覆盖现有仓库文件 → 对照原分支复核 README、协作规则和忽略规则。
- 本机缓存可能掩盖缺失的依赖或生成文件 → 从锁文件全新安装，在构建前运行类型检查，并验证开发和生产服务。
