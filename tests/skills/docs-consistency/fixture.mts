import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const mode = process.argv[2];
if (!["clean", "changes", "merged"].includes(mode)) {
  throw new Error("请选择 clean、changes 或 merged。");
}

const root = resolve(import.meta.dirname, "../../..");
const dir = mkdtempSync(join(tmpdir(), "echo-docs-"));
const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (key.startsWith("GIT_")) delete env[key];
}
env.GIT_CONFIG_GLOBAL = devNull;
env.GIT_CONFIG_SYSTEM = devNull;

function git(...args: string[]) {
  execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.org", ...args], {
    cwd: dir,
    env,
  });
}

function write(file: string, text: string) {
  const path = join(dir, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text + "\n");
}

function recommend(count: number) {
  write("docs/product/topics.md", `# 选题\n\n每个账号每周推荐 ${count} 条选题。`);
}

git("init", "-q", "-b", "main");
for (const file of ["AGENTS.md", ".agents/skills/docs-consistency", "openspec/config.yaml"]) {
  cpSync(join(root, file), join(dir, file), { recursive: true });
}
write("CONTRIBUTING.md", `# 开发指南

### 2. 判断是否需要 OpenSpec

仅审查时保持只读。完整项目内的新功能需先查阅规格和进行中的变更，提出计划再实施。

### 3. 实施、验证和归档 OpenSpec 变更

完整项目按任务实施并验收，严格校验通过且任务完成后归档。此副本无需实施、提交或归档。`);
write("README.md", `# 回响测试项目

[每个账号每周推荐 3 条选题。](docs/product/topics.md)
首版必须显示流量来源。
只有用户确认采纳，才评价建议效果。

本副本只供文档审查，不含应用代码。无需启动应用或运行完整项目的 npm 检查。`);
write("docs/product/README.md", `# 产品讨论稿

[日历](dashboard.md)可以不填，未填写时清单照常生成。
试用者每周约发布 3 条作品，仅用于估算用量。
[选题规则](topics.md) · [监测](monitoring.md)`);
write("docs/product/dashboard.md", "# 账号\n\n已确认提供运营日历，用户可选填。日历样式待决定。");
write("docs/product/monitoring.md", "# 监测\n\n显示评论数和流量来源。");
write("openspec/specs/web-entry/spec.md", "# 网页入口\n\n首页显示产品名。");
write("openspec/changes/archive/old/proposal.md", "# 旧稿\n\n每个账号每周推荐 9 条选题。");
recommend(3);
git("add", ".");
git("commit", "-qm", "初始版本");

if (mode !== "clean") {
  git("switch", "-qc", "docs/revise");
  recommend(4);
  git("commit", "-qam", "调整每周推荐数量");
  git("tag", "topic-update");
  if (mode === "changes") {
    write("docs/product/monitoring.md", "# 监测\n\n显示评论数。");
    git("add", "docs/product/monitoring.md");
    write("docs/product/dashboard.md", "# 账号\n\n用户必须填完日历才能生成清单。");
    write("docs/product/example.md", "# 复盘示例\n\n只要系统推测采纳，就立即评价建议效果。");
  } else {
    git("switch", "-q", "main");
    git("merge", "-q", "--ff-only", "docs/revise");
    recommend(3);
    git("commit", "-qam", "恢复原推荐数量");
  }
}

console.log(dir);
