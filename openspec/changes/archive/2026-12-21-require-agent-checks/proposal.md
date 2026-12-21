# Proposal

## Why

当前协作规则要求完成相关验证，但没有规定 AI 每次交付前要完整运行哪些命令。项目已有 ESLint、TypeScript 和 Vitest，仍缺少统一入口与通用拼写检查。

## What Changes

- 在根目录 `AGENTS.md` 明确 AI 完成仓库改动或提交前的必跑检查、中文校对、失败处理和结果记录要求。
- 增加 `npm run check`，依次执行代码检查、类型检查、英文拼写检查、全量 Vitest 和生产构建。保留各项独立命令。
- 同步开发文档，区分统一检查、针对具体变更的验收和 OpenSpec 校验。
- 本次不改 Git 钩子、GitHub 工作流、分支规则或页面功能。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

无。改动只涉及本地开发工具与 AI 协作要求，网页入口行为保持不变，因此设置 `skip_specs: true`。

## Impact

更新 npm 开发依赖、脚本、拼写配置和协作文档。干净安装后应能一条命令完成检查。在独立副本中引入语法错误、类型错误、拼写错误或失败的测试时，命令应返回非零状态。在修复后重新执行应通过。
