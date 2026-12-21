# Design

## Context

项目使用 npm、Next.js App Router 和 ESLint。已有 `@/*` 路径别名指向 `src`。入口页可独立运行，面板和数据展示方式仍待讨论。

## Goals / Non-Goals

**Goals**

让两位开发者可以使用同一组稳定版本完成安装、类型检查、构建和组件生成。

**Non-Goals**

保留现有页面和服务端渲染方式，不决定产品的视觉风格、面板结构或交互。

## Decisions

- 从 [Node.js 官方版本清单](https://nodejs.org/dist/index.json) 排除预发布版后选用 26.15.1 LTS。`.nvmrc` 记录本地版本，`engines.node` 使用 `26.x`，便于 [Vercel 管理同一主版本的更新](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)。用 `packageManager` 记录 npm 版本，提交锁文件。
- 依照 [Next.js 的 TypeScript 7 兼容说明](https://nextjs.org/docs/app/api-reference/config/eslint#with-typescript-7) 使用 npm 别名。项目的 `tsc` 使用 TypeScript 7，保留 TypeScript 6 的 JavaScript API 供 `typescript-eslint` 使用。直接替换该 API 会导致代码检查失败。
- 使用 [Tailwind CSS 的 PostCSS 插件](https://tailwindcss.com/docs/installation/framework-guides/nextjs)，将 [shadcn/ui](https://ui.shadcn.com/docs/installation/manual) 的路径配置、主题变量和类名合并函数保存在仓库中。组件随具体需求加入，避免预先引入整套组件。

## Risks / Trade-offs

- npm 别名可能让编译器版本难以辨认 → 分别核对 `tsc --version` 和 ESLint 的实际诊断，检查安装时的依赖约束。
- Tailwind CSS 基础样式可能改变起始页排版 → 检查不同屏宽下的渲染，在独立副本中验证组件生成和编译。
