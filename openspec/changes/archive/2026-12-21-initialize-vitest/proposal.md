# Proposal

## Why

回响可以构建和检查类型，仍需要一条能自动验证页面行为的命令。开发者应能在本地和持续集成环境中运行同一组测试，无需启动 Next.js 或配置外部服务。

## What Changes

- 使用兼容 Node.js 26 和 React 19 的 Vitest 稳定版，支持 TypeScript、JSX 和项目路径别名。
- 提供单次运行、监听改动和按需统计覆盖率的命令，在现有中文首页上验证渲染结果。
- 补充使用说明。暂不引入端到端测试框架、持续集成服务或覆盖率门槛。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

无。仅添加测试和开发工具，现行 `web-entry` 的要求与页面行为不变，因此设置 `skip_specs: true`。

## Impact

涉及开发依赖、测试配置、测试文件和本地开发说明。验收时确认安装后能直接运行测试，故意破坏标题时测试失败，恢复后再次通过。仍需独立验证生产构建和网页访问。
