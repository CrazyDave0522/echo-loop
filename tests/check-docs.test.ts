// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import { devNull, tmpdir } from "node:os";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, onTestFinished, test } from "vitest";

const checker = resolve(import.meta.dirname, "../scripts/check-docs.mts");

function project() {
  const cwd = mkdtempSync(join(tmpdir(), "echo-check-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith("GIT_")) delete env[key];
  }
  env.GIT_CONFIG_SYSTEM = devNull;
  env.GIT_CONFIG_GLOBAL = devNull;

  const git = (...args: string[]) => execFileSync("git", args, { cwd, env, encoding: "utf8" });
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
  };
  const check = () => spawnSync(process.execPath, [checker], { cwd, env, encoding: "utf8" });
  git("init", "-q");
  write("package.json", JSON.stringify({ scripts: { check: "exit 1", test: "exit 1" } }));
  return { cwd, write, git, check };
}

test("按 GitHub 规则解析中文、重复标题、编码和仓库根路径", () => {
  const { write, check } = project();
  write("docs/账号 说明.md", "# 选题，怎么办？\n## **AI** 检查\n## AI 检查\n[本页](#ai-检查-1)");
  write("docs/logo.png", "");
  write("docs/README.md", "# 目录");
  write(
    "README.md",
    [
      "[标题](docs/账号%20说明.md#选题怎么办)",
      "[重复标题](docs/账号%20说明.md?plain=1#ai-%E6%A3%80%E6%9F%A5-1)",
      "[专题](/docs/#目录)",
      "![标志][logo]",
      "",
      "[logo]: /docs/logo.png",
    ].join("\n"),
  );
  const result = check();
  expect(result.status, result.stderr).toBe(0);
  expect(result.stdout).toContain("5 处本地链接");
  write("docs/README.md", "# 已更名");
  expect(check().stderr).toContain("README.md:3 找不到标题锚点：/docs/#目录");
});

test("报告所有失效位置，不执行示例或请求外部链接", () => {
  const { write, check } = project();
  write(
    "README.md",
    [
      "[文件](missing.md)",
      "[旧标题](#删除了)",
      "[错误编码](%ZZ)",
      "![图片](image.png)",
      "[外部](https://example.invalid/page#test) [外部](//example.invalid/)",
      "`[示意](ignore.md)`",
      "~~~md\n[示意](ignore.md)\n~~~",
      "[链接][ref]\n\n[ref]: lost.md",
    ].join("\n"),
  );
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("README.md:1 找不到目标：missing.md");
  expect(result.stderr).toContain("README.md:2 找不到标题锚点：#删除了");
  expect(result.stderr).toContain("README.md:3 链接编码无效：%ZZ");
  expect(result.stderr).toContain("README.md:4 找不到目标：image.png");
  expect(result.stderr).toContain("README.md:12 找不到目标：lost.md");
  expect(result.stderr.trim().split("\n")).toHaveLength(5);
});

test("只读检查暂存、未暂存和未跟踪的内容，跳过忽略文件", () => {
  const { write, git, check, cwd } = project();
  write(".gitignore", "out/\n");
  write("out/page.md", "[生成物](ignored.md)");
  write("README.md", "[已删除文件](old.md)");
  write("old.md", "");
  write("docs/guide.md", "# 修改前");
  git("add", ".");
  rmSync(join(cwd, "old.md"));
  write("docs/guide.md", "# 修改后");
  write(".github/template.md", "[旧标题](../docs/guide.md#修改前)\n[大小写](/readme.md)");
  const before = [git("status", "--porcelain"), git("diff"), git("diff", "--cached")];
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("README.md:1 找不到目标：old.md");
  expect(result.stderr).toContain(".github/template.md:1 找不到标题锚点");
  expect(result.stderr).toContain(".github/template.md:2 找不到目标");
  expect(result.stderr).not.toContain("ignored.md");
  expect([git("status", "--porcelain"), git("diff"), git("diff", "--cached")]).toEqual(before);
});

test("OpenSpec 归档后重新检查相对路径，仓库根路径保持有效", () => {
  const { cwd, write, check } = project();
  const active = "openspec/changes/demo";
  const archived = "openspec/changes/archive/2026-12-21-demo";
  write("docs/guide.md", "# 示例");
  write(`${active}/tasks.md`, "[入口](/docs/guide.md#示例)");
  write(`${active}/proposal.md`, "[入口](../../../docs/guide.md#示例)");
  expect(check().status).toBe(0);
  mkdirSync(join(cwd, "openspec/changes/archive"));
  renameSync(join(cwd, active), join(cwd, archived));
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(`${archived}/proposal.md:1`);
  expect(result.stderr).not.toContain("tasks.md");
  write(`${archived}/proposal.md`, "[入口](/docs/guide.md#示例)");
  expect(check().status).toBe(0);
});

test("只核对现行文档中实际写出的 npm 脚本，不执行命令", () => {
  const { write, check } = project();
  const guide = [
    "`npm test` 和 `npm run check -- README.md`",
    "~~~sh",
    "npm run check && npm run missing:job",
    "npm install example",
    "~~~",
    "`npm run-script other`",
    "~~~js\nnpm run ignored\n~~~",
  ].join("\n");
  write("openspec/changes/archive/old/proposal.md", "`npm run retired`");
  write("README.md", guide);
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr.trim().split("\n")).toEqual([
    "README.md:3 未定义 npm 脚本：missing:job",
    "README.md:6 未定义 npm 脚本：other",
  ]);
  write("README.md", guide.replace("missing:job", "check").replace("other", "test"));
  expect(check().status).toBe(0);
});

test("核对项目技能的名称、描述、默认提示词和调用策略", () => {
  const { write, check } = project();
  const dir = ".agents/skills/example";
  write(`${dir}/SKILL.md`, "---\nname: different\ndescription: ''\n---\n# 示例");
  write(
    `${dir}/agents/openai.yaml`,
    [
      "interface:",
      "  default_prompt: 请使用 $example-extra",
      "policy:",
      "  allow_implicit_invocation: 'false'",
    ].join("\n"),
  );
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("SKILL.md:1 name");
  expect(result.stderr).toContain("SKILL.md:1 description");
  expect(result.stderr).toContain("openai.yaml:1 default_prompt");
  expect(result.stderr).toContain("openai.yaml:1 allow_implicit_invocation");
  write(`${dir}/SKILL.md`, "---\nname: example\ndescription: 示例\n---\n# 示例");
  write(`${dir}/agents/openai.yaml`, "interface:\n  default_prompt: 请用 $example。");
  write(".agents/skills/simple/SKILL.md", "---\nname: simple\ndescription: 无可选配置\n---");
  expect(check().status).toBe(0);
});

test("技能缺少入口、文件头或 YAML 无效时分别报告", () => {
  const { write, check } = project();
  write(".agents/skills/first/agents/openai.yaml", "interface: {}");
  write(".agents/skills/second/SKILL.md", "# 说明");
  write(".agents/skills/third/SKILL.md", "---\nname: [\n---");
  write(".agents/skills/third/agents/openai.yaml", "interface: 123\npolicy: true");
  write(".agents/skills/fourth/SKILL.md", "---\nname: fourth\n---");
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("first/SKILL.md:1 技能缺少入口文件");
  expect(result.stderr).toContain("second/SKILL.md:1 缺少 YAML 文件头");
  expect(result.stderr).toContain("third/SKILL.md:1 YAML 无效");
  expect(result.stderr).toContain("openai.yaml:1 interface 应为键值表");
  expect(result.stderr).toContain("openai.yaml:1 policy 应为键值表");
  expect(result.stderr).toContain("fourth/SKILL.md:1 description");
});
