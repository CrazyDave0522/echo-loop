// @vitest-environment node

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import { preview } from "@/lib/monitoring-demo/scenarios.mts";

const command = resolve("scripts/monitor-demo.mts");
let cwd: string;
let file: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "echo-loop-test-"));
  file = join(cwd, ".echo-loop-demo", "monitoring.sqlite");
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

function run(...args: string[]) {
  return spawnSync(process.execPath, [command, ...args], {
    cwd,
    encoding: "utf8",
    timeout: 5000,
  });
}

function snapshots() {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    return db
      .prepare("SELECT snapshot FROM demo_frames ORDER BY step")
      .all()
      .map(({ snapshot }) => JSON.parse(String(snapshot)));
  } finally {
    db.close();
  }
}

test("独立进程在翻页失败后恢复，完成后再次运行不重复写入", () => {
  const expected = preview();
  for (let i = 1; i <= 5; i++)
    expect(run("--step").stdout).toContain("[" + i + "/10]");
  expect(snapshots()).toEqual(expected.slice(0, 5));
  expect(run("--fast").stdout).toContain("[6/10]");
  expect(snapshots()).toEqual(expected);
  expect(run("--step").stdout).toContain("已结束");
  expect(snapshots()).toEqual(expected);
  expect(run("--reset").status).toBe(0);
  expect(snapshots()).toEqual([]);
  expect(run("--fast").status).toBe(0);
  expect(snapshots()).toEqual(expected);
});

test("帮助和不受支持的参数不创建演示目录，不接受额外输入", () => {
  expect(run("--help").stdout).toContain("--step");
  expect(run("--reset", "--fast").status).toBe(1);
  expect(run("--other").status).toBe(1);
  expect(existsSync(join(cwd, ".echo-loop-demo"))).toBe(false);
});

test("遇到不匹配的记录或损坏文件时保留现场，错误不回显内容", () => {
  expect(run("--step").status).toBe(0);
  const db = new DatabaseSync(file);
  db.prepare("UPDATE demo_frames SET snapshot = ?").run('{"private":"other"}');
  db.close();
  const failed = run("--step");
  expect(failed.status).toBe(1);
  expect(failed.stderr).toContain("无法读写");
  expect(failed.stderr).not.toContain("private");
  expect(snapshots()).toEqual([{ private: "other" }]);
  writeFileSync(file, "invalid");
  expect(run("--fast").status).toBe(1);
  expect(readFileSync(file, "utf8")).toBe("invalid");
});
