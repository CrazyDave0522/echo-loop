# Proposal

## Why

当前 `globals.css` 同时负责样式导入、主题变量、Tailwind 映射、全站基础规则和首页排版。首页的全局选择器容易影响复用同名类的其他页面，也会选中后来嵌入的标题和段落。

## What Changes

- 将全站主题的取值与 Tailwind 映射分开维护，保留一个全局入口。
- 首页布局和说明优先复用 Tailwind 工具类，保留同目录 CSS Module 处理专属排版。主题只覆盖深色模式中发生变化的值。
- 在根目录 `AGENTS.md` 明确先查找和复用现有样式、按作用域拆分、为有依据的变化预留扩展方式，更新 README 中的维护位置。
- 保持首页外观、文案、亮暗模式和 shadcn/ui 接入方式。此次不调整视觉设计、不新增业务功能或样式依赖。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

无。本次是保持外部行为的样式重构和协作约定更新，`web-entry` 要求不变，因此设置 `skip_specs: true`。

## Impact

涉及首页、全局与局部样式、开发说明和 Agent 协作规则。用手机和桌面宽度的亮暗截图对比验证外观，用额外的同名元素验证样式隔离，并检查主题变量、组件生成、中文首页和未知路径 404。
