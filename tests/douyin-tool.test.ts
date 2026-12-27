// @vitest-environment node

import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { check } from "@/lib/douyin/tool.mts";

const host = vi.hoisted(() => ({
  os: "linux",
  arch: "x64",
  digest: "",
  spawn: vi.fn(),
}));
vi.mock("node:os", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:os")>()),
  platform: () => host.os,
  arch: () => host.arch,
}));
vi.mock("node:crypto", () => ({
  createHash: () => ({ update: () => ({ digest: () => host.digest }) }),
}));
vi.mock("node:child_process", () => ({ spawnSync: host.spawn }));

let directory: string;
let file: string;
beforeEach(() => {
  host.os = "linux";
  host.arch = "x64";
  host.digest =
    "fb01fbaaed5d8bb638c1f20701897f5d7d8102a9492298110ae8c92e256df6f8";
  host.spawn.mockReset();
  directory = mkdtempSync(join(tmpdir(), "echo-loop-tool-test-"));
  file = join(directory, "douyin-open-cli");
  writeFileSync(file, "fixture", { mode: 0o700 });
});
afterEach(() => rmSync(directory, { force: true, recursive: true }));

test("本机检查只验证文件。拒绝未核对的平台和受自动升级管理的程序", () => {
  expect(check(file, "inspect")).toContain("尚未核对登录状态");
  writeFileSync(join(directory, ".douyin-open-cli-install"), "");
  expect(() => check(file, "read")).toThrow("自动升级");
  host.os = "unsupported";
  expect(() => check(file, "read")).toThrow("尚未核对");
  expect(host.spawn).not.toHaveBeenCalled();
});

test.skipIf(process.platform === "win32")("文件缺少执行权限时停止", () => {
  chmodSync(file, 0o600);
  expect(() => check(file, "preview")).toThrow("不能执行");
  expect(host.spawn).not.toHaveBeenCalled();
});

test("macOS 评估拒绝后不执行文件，不显示系统返回的内容", () => {
  host.os = "darwin";
  host.arch = "arm64";
  host.digest =
    "c7d25487ed6c75ed94be2e386582d5482f3b75e7b61e3681f6657ea7de6176bf";
  host.spawn.mockReturnValue({ status: 3, stderr: "private" });
  expect(() => check(file, "preview")).toThrow("macOS 执行评估未通过");
  expect(host.spawn).toHaveBeenCalledExactlyOnceWith(
    "/usr/sbin/spctl",
    ["--assess", "--type", "execute", file],
    expect.anything(),
  );
});

test("Linux ARM64 可检查但不允许查询账号或作品", () => {
  host.arch = "arm64";
  host.digest =
    "5b1c0f7b8c2d0e98b04e9f9f4b025bc7a8b0cd6ebff4afe08ab11379fb76b70e";
  expect(check(file, "inspect")).toContain("只可预览");
  expect(() => check(file, "read")).toThrow("只支持预览");
  expect(host.spawn).not.toHaveBeenCalled();
});

test.each([
  [
    {
      status: null,
      error: Object.assign(new Error("private"), { code: "ETIMEDOUT" }),
    },
    "工具执行超时，未重试。",
  ],
  [
    { status: 1, stderr: "private", stdout: "private" },
    "官方工具执行失败，未重试。",
  ],
  [
    { status: 0, stderr: "请先付费 private", stdout: "private" },
    "出现收费提示，已停止。",
  ],
  [
    { status: 1, stdout: '{"error":"PAYMENT_REQUIRED private"}' },
    "出现收费提示，已停止。",
  ],
] as const)(
  "超时、执行失败和费用提示均只输出固定原因 %#",
  (response, reason) => {
    host.spawn.mockReturnValue(response);
    expect(() => check(file, "read")).toThrow(new Error(reason));
    expect(host.spawn).toHaveBeenCalledExactlyOnceWith(
      file,
      ["auth", "status"],
      expect.objectContaining({
        timeout: 20_000,
        maxBuffer: 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      }),
    );
  },
);

test("在预览前再次核对文件，发现替换便停止", () => {
  host.spawn.mockImplementation(() => {
    host.digest = "changed";
    return {
      status: 0,
      stdout: JSON.stringify({
        ok: true,
        data: {
          logged_in: true,
          open_id: "test",
          granted_scopes: ["user.video.list.info"],
        },
      }),
    };
  });
  expect(() => check(file, "read")).toThrow("发行版不符");
  expect(host.spawn).toHaveBeenCalledTimes(1);
});
