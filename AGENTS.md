# Echo Loop 项目协作要求

处理仓库改动前先阅读 [开发与 Git 协作规则](CONTRIBUTING.md) 和 [OpenSpec 配置](openspec/config.yaml)。

## OpenSpec

- 所有开发任务统一走 OpenSpec。先在仓库根目录运行 `openspec list --json` 和 `openspec list --specs`，阅读相关规格并复用对应的进行中变更。
- 没有对应变更时，先创建提案，明确范围、验收场景和任务。按需记录技术设计。仅请求提案时，交付计划后等待实施指令。
- 实施前用 `openspec status --change <name>` 检查计划，按任务逐项实现和验证。需求变化时先更新受影响的变更文档。
- 运行 `openspec validate <name> --type change --strict`，另行确认任务全部完成且验收通过。归档时同步受影响的规格，再运行 `openspec validate --all --strict` 和 `openspec validate --archived --strict`。PR 关联变更名和对应路径。

## Git 与合并权限

- 新任务从原仓库最新的 `main` 创建独立分支。修改已有 PR 时，继续使用该 PR 的来源分支。
- 检查改动范围并完成相关验证。只提交本次任务的文件，在 PR 中记录验证结果和未验证项。
- 提交 PR 后将链接交给仓库所有者 `@CrazyDave0522`，等待确认。即使当前账号有合并权限，也只有在所有者明确授权合并该 PR 的当前版本后，才可代为合并。若有新提交，重新请求确认。
- 禁止直接推送、强制推送或删除 `main`。不得通过自动合并或修改保护规则绕过所有者确认。
