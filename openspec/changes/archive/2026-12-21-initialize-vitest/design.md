# Design

## Context

应用基于 Next.js App Router、React 19 和 TypeScript。首页是同步组件，开发者需要直接验证用户能看到的内容。测试环境需与 Node.js 26 和现有 `@/*` 路径兼容。

## Goals / Non-Goals

**Goals**

支持快速运行、监听和检查测试覆盖范围，测试代码也接受现有 ESLint 和 TypeScript 检查。

**Non-Goals**

不修改首页或规定面板样式，不引入真实平台账号、浏览器服务或外部数据库。

## Decisions

- 采用 [Next.js 的 Vitest 方案](https://nextjs.org/docs/app/guides/testing/vitest)，用 jsdom 和 React Testing Library 渲染组件，按可访问角色和可见文本检查页面。每项测试完成后清理 DOM。
- 用 [Vite 的内置路径解析](https://vite.dev/config/shared-options#resolve-tsconfigpaths) 读取 `tsconfig.json`，避免维护重复的别名配置。Vite 只参与测试，网页继续用 Next.js 构建。
- `npm test` 运行一次并返回退出码，监听和 V8 覆盖率统计按需运行。覆盖率报告只统计应用源码，不提交生成的报告。

## Risks / Trade-offs

- jsdom 无法验证完整的 App Router 行为 → 单独启动服务检查 HTTP 状态和文档。未来异步服务端组件的完整流程留给端到端测试。
- 测试可能通过却没有验证实际输出 → 在临时副本里改错标题并检查失败退出码，恢复后重跑。
