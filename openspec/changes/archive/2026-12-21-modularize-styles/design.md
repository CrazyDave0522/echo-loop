# Design

## Context

根布局加载 `src/app/globals.css`，`components.json` 也将它指定为 shadcn/ui 的 Tailwind 入口。首页是唯一使用 `.home` 的页面。

## Goals / Non-Goals

**Goals**

让开发者能分别定位全站主题、框架映射与页面样式，修改一个组件时将影响范围限制在该组件内。

**Non-Goals**

不设置文件行数上限，不逐个拆分选择器，也不改变配色或暗色模式的切换方式。

## Decisions

- 保持 [shadcn/ui 的 Tailwind 入口](https://ui.shadcn.com/docs/components-json#tailwindcss) 和源码扫描路径不变。`globals.css` 负责导入和全站基础样式。
- `src/styles/tokens.css` 集中定义主题变量及其深色覆盖，深色模式沿用相同的默认值。`src/styles/tailwind-theme.css` 用 [`@theme inline`](https://tailwindcss.com/docs/theme#referencing-other-variables) 将这些变量映射到工具类。保留原导入顺序。
- 首页通过 Tailwind 复用栅格、间距和文本布局。用 [Next.js CSS Modules](https://nextjs.org/docs/app/getting-started/css#css-modules) 局部限定标题的响应式排版。将规则直接应用于目标元素，避免影响嵌套组件。
- 写样式前先检查已有组件、变体、主题变量和工具类。必须新增时，先识别稳定的共性与预期差异，按语义命名并保留清晰的扩展位置。仅因当前色值相同就合并不同用途的变量，会阻碍日后独立调整。

## Risks / Trade-offs

- shadcn/ui 工具可能向入口追加全局规则 → 生成组件后检查差异，按作用域归位。用独立副本确认组件能生成、编译并使用主题。
- CSS 加载顺序变化可能影响渲染 → 检查开发和生产服务，对照重构前后的主题值、截图和作用域。
