// @vitest-environment node

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

const command = resolve("scripts/check-douyin.mts");
let directory: string;
let fake: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "echo-loop-cli-test-"));
  fake = join(directory, "private-cli");
  writeFileSync(fake, "#!/bin/sh\ntouch executed\necho secret\n", {
    mode: 0o700,
  });
});
afterEach(() => rmSync(directory, { force: true, recursive: true }));

function run(...args: string[]) {
  return spawnSync(process.execPath, [command, ...args], {
    cwd: directory,
    env: { ...process.env, HOME: directory, USERPROFILE: directory },
    encoding: "utf8",
    timeout: 5000,
  });
}

test("帮助和默认检查不启动登录，没有额外的数据目录", () => {
  const help = run("--help");
  expect(help.status).toBe(0);
  expect(help.stdout).toContain("--preview");
  const missing = run();
  expect(missing.status).toBe(1);
  expect(missing.stderr).toMatch(/未找到|尚未核对/);
  expect(existsSync(join(directory, ".echo-loop-demo"))).toBe(false);
});

test("不执行伪造程序和符号链接，不回显本地绝对路径或附加参数", () => {
  const link = join(directory, "private-link");
  if (process.platform !== "win32") symlinkSync(fake, link);
  for (const args of [
    ["--cli", "private-cli"],
    ["--preview", "--cli", fake],
    ["--read", "--cli", link],
    ["--preview", "--read"],
    ["--read", "--cli", fake, "--count", "4"],
    ["--cli", fake, "--read"],
    ["--debug", "secret"],
  ]) {
    const failed = run(...args);
    expect(failed.status).toBe(1);
    expect(failed.stdout).toBe("");
    expect(failed.stderr).not.toMatch(/private|secret/);
    expect(existsSync(join(directory, "executed"))).toBe(false);
  }
});
