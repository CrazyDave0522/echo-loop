# 回响的开发与 Git 协作规则

**所有改动都要先提 Pull Request（PR）。只有仓库所有者 [@CrazyDave0522](https://github.com/CrazyDave0522) 能确认并合并到 `main`。** 这条规则同样适用于所有者自己的改动、文档更新和紧急修复。

## 谁来确认合并

- 贡献者在独立分支上工作，提交 PR 后可以继续修改。没有仓库写入权限时，先 Fork 仓库，再从自己的分支向本仓库提 PR。
- 任何人都可以参与评审。其他人的 `Approve` 不授予合并权限。所有者看过最新改动后，点击合并即完成最终确认。
- 自动化工具和 AI 助手提交 PR 后应停下来等待。即使使用所有者的账号，也必须得到所有者明确授权才能代为合并指定 PR。确认后如有新提交，需重新确认。

## 与 AI 协作

一次讨论聚焦一个结果。给出目标、相关材料、不可改变的约束和验收条件，明确哪些决定可以自行处理、工作停在哪一步。项目通用规则已放在 [AGENTS.md](AGENTS.md)，无需反复粘贴。

| 当前意图 | 可以这样说 |
| --- | --- |
| 探索 | “比较两种方案，用同一个例子说明各自的代价，指出可能不成立的假设。先不改文件。” |
| 确认 | “整理已经确认的结论、仍需证据的问题和需要我决定的取舍。只出提案，不实施。” |
| 执行 | “按已确认的范围修订。保留尚未决定的选项，核对受影响的例子，验证后提 PR 等我确认。” |

每项产品规则在对应专题详细说明。总览保留读者需要的摘要和入口。规则变化时复核相关页面和进行中的变更，只改受影响的说法或验收条件。不要把讨论稿直接当作现行规格。审查语义时可直接说“检查文档一致性”，技能维护者可按[回归用例](tests/skills/docs-consistency/README.md)复测。

## 从分支到合并

### 1. 从最新的主分支开始

建议每个分支聚焦一项改动，用简短的分支名说明用途，例如 `feat/account-report`、`fix/empty-chart` 或 `docs/update-readme`。

**如果你有写入权限**，直接克隆本仓库，从 `origin/main` 创建分支。

```bash
git fetch origin main
git switch --no-track -c docs/update-readme origin/main
```

**如果你通过 Fork 参与**，请克隆自己的 Fork，让 `origin` 指向它。用 `upstream` 指向原仓库，从 `upstream/main` 创建分支。如果已配置 `upstream`，跳过第一行。

```bash
git remote add upstream https://github.com/CrazyDave0522/echo-loop.git
git fetch upstream main
git switch --no-track -c docs/update-readme upstream/main
```

### 2. 判断是否需要 OpenSpec

根据工作量、复杂度和实际风险判断。改字、整合文档、局部样式调整或修复原因明确且影响有限的小问题，直接修改，转到第 4 步。无需为此创建 OpenSpec 变更。发现影响扩大时，先重新评估。

新功能、重要行为或接口变更、跨模块重构、需要分步设计或验收的工作使用 [OpenSpec 的 `spec-driven` 流程](openspec/config.yaml)。权限、数据迁移等高风险改动即使只有一行也要走该流程。已纳入进行中变更的任务沿用原计划。

需要 OpenSpec 时，先运行 `openspec --version`。本项目验证过 2.4.1，尚未安装可在项目的 Node.js 环境中运行 `npm install -g @fission-ai/openspec@2.4.1`，详见[官方安装说明](https://github.com/Fission-AI/OpenSpec/blob/main/docs/installation.md)。CLI 独立安装，无需重新初始化仓库。

在仓库根目录运行以下命令，先看[进行中的变更](openspec/changes/)和[现行规格](openspec/specs/)，再通读相关内容。

```bash
openspec list --json
openspec list --specs
```

如果已有变更覆盖本次需求，继续使用它。否则用 `openspec new change <name>` 创建变更，再用 `openspec instructions proposal --change <name>` 查看提案模板和项目要求。将文中的 `<name>` 换成实际变更名，例如 `add-account-report`。

在 `openspec/changes/<name>/` 中准备以下内容，动手实现前先核对范围和验收条件。

| 文件                         | 需要回答的问题                             |
| ---------------------------- | ------------------------------------------ |
| `proposal.md`                | 为什么改？范围、影响和明确排除的内容有哪些？ |
| `specs/<capability>/spec.md` | 哪些行为会变化？用什么场景验收？           |
| `design.md`                  | 有哪些需要说明的技术决策和取舍？按需编写。 |
| `tasks.md`                   | 哪些工作可以独立完成？每个复选框写明怎样验证。 |

遵循[官方默认流程](https://github.com/Fission-AI/OpenSpec/blob/main/docs-lab/reference/schemas/spec-driven/index.md)。提案用简短场景说明本次如何验收，任务引用相关细节即可。涉及产品行为变化时，规格差异仍要完整写出要求和场景。归档会多一层目录，变更内的文件互相引用可用相对路径，指向其他目录时可用 [GitHub 支持的仓库根路径](https://docs.github.com/zh/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#relative-links)，例如 `/docs/product/README.md`。

已采用 OpenSpec 且确定没有规格变化时，在变更的 `.openspec.yaml` 中设置 `skip_specs: true`，并在提案里说明原因。这只跳过规格差异文件，仍需提案、任务和验证记录。

### 3. 实施、验证和归档 OpenSpec 变更

1. 用 `openspec status --change <name>` 查看计划。按 `tasks.md` 逐项实施，验证通过后勾选。需求有变化时先更新提案、相关规格和任务。
2. 对照验收场景运行相关测试或人工检查，用 `openspec validate <name> --type change --strict` 校验变更文档。两类结果都写入 PR。
3. 严格校验通过后，用 `openspec list --json` 确认已完成的任务数与总数一致。尚未完成的变更保留在原目录。完成后在工作分支上用 `openspec archive <name>` 或 OpenSpec 归档技能同步受影响的规格，并将变更移至[归档目录](openspec/changes/archive/)。
4. 运行 `openspec validate --all --strict` 检查现行规格和进行中的变更，用 `openspec validate --archived --strict` 检查归档任务。核对规格与实现一致后，将实现、规格更新和归档记录一同提交。归档不会合并 Git 分支。

### 4. 检查、提交并推送

AI 助手须遵守 [AI 交付前必查](AGENTS.md#ai-交付前必查)。按本次完整改动选择检查，即使不提交也要验证最终版本。

| 改动示例                         | OpenSpec      | 交付前检查                                                                        |
| -------------------------------- | ------------- | --------------------------------------------------------------------------------- |
| 修正 README 错字、整合产品讨论稿 | 直接修改      | `npm run spellcheck -- 文件路径` 和 `npm run docs:check`，复核内容和命令示例 |
| 修改一行页面文案、修复局部样式   | 直接修改      | `npm run check`，验证受影响的页面                                                 |
| 新增功能、修改账号访问权限       | 使用 OpenSpec | `npm run check`、场景验收和第 3 步的严格校验                                      |

[文档检查](README.md#交付前检查)已包含在全量检查中。纯文档流程仅适用于不影响构建、测试或运行的说明材料。涉及 OpenSpec 文件时另做相应校验，归档后按最终改动重新检查，留意路径变化。每次都要校对中文和术语，核对改动是否达到预期。检查失败时修复后重跑。

只暂存本次改动涉及的文件，确认没有混入密钥、账号数据或无关文件。以下示例仅修改 README。

```bash
npm run spellcheck -- README.md
npm run docs:check
git diff --check
git add -- README.md
git diff --cached
git diff --cached --check
git commit -m "docs: 补充 README 中的参与开发说明"
git push -u origin HEAD
```

### 5. 发起 PR 并处理反馈

在 GitHub 上选择 `CrazyDave0522/echo-loop` 的 `main` 作为目标分支，核对来源分支和 **Files changed**。按 [PR 模板](.github/pull_request_template.md) 写清改动目的、验证结果和需要所有者关注的地方。使用 OpenSpec 时附变更名及路径，直接修改时简述原因即可。

收到修改意见后，在原分支继续提交并推送，原 PR 会随之更新。遇到冲突时，在工作分支解决冲突并重新验证，再请所有者查看最新差异。

### 6. 由所有者确认并合并

所有者检查最终差异和验证结果，决定是否合并。尚未确认时，保持 PR 开放。合并后可以删除已合并的工作分支，下次开发再从最新的 `main` 创建分支。

## GitHub 如何保护主分支

[主分支保护规则](https://github.com/CrazyDave0522/echo-loop/rules/30092454) 要求所有人通过 PR 提交改动，禁止直接推送、强制推送和删除 `main`。[合并权限规则](https://github.com/CrazyDave0522/echo-loop/rules/30092456) 只允许所有者通过 PR 更新 `main`。仓库已关闭自动合并。

GitHub 显示的必需批准数为 `0`，表示所有者可以合并自己发起的 PR，无需另找一人批准。其他贡献者仍需等待所有者最终确认并合并。
