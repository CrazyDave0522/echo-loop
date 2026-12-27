import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  accessSync,
  constants,
  existsSync,
  lstatSync,
  readFileSync,
} from "node:fs";
import { arch, platform } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { probe } from "./probe.mts";
import { checkFees, ProbeError } from "./protocol.mts";

// 先按照官方 SHA256SUMS-1.0.12 核对压缩包，再记录其中未修改的可执行文件摘要。
const binaries: Record<string, string> = {
  "darwin-arm64":
    "c7d25487ed6c75ed94be2e386582d5482f3b75e7b61e3681f6657ea7de6176bf",
  "darwin-x64":
    "4cd21609f0302abe713ff3b9db692f0271a4d3e8f24a3440f942f346aee01003",
  "linux-arm64":
    "5b1c0f7b8c2d0e98b04e9f9f4b025bc7a8b0cd6ebff4afe08ab11379fb76b70e",
  "linux-x64":
    "fb01fbaaed5d8bb638c1f20701897f5d7d8102a9492298110ae8c92e256df6f8",
};

const limits = {
  timeout: 20_000,
  maxBuffer: 1024 * 1024,
  killSignal: "SIGKILL" as const,
};

export function inspect(file: string) {
  if (!isAbsolute(file)) throw new ProbeError("请提供官方工具的绝对路径。");
  const target = platform() + "-" + arch();
  const expected = binaries[target];
  if (!expected) throw new ProbeError("尚未核对当前平台的官方发行版。");
  const info = lstatSync(file, { throwIfNoEntry: false });
  if (!info)
    throw new ProbeError("未找到抖音官方工具。请核对官方发行文件的位置。");
  if (
    !info.isFile() ||
    info.size > 32 * 1024 * 1024 ||
    createHash("sha256").update(readFileSync(file)).digest("hex") !== expected
  ) {
    throw new ProbeError("文件与已核对的 1.0.12 发行版不符，未执行。");
  }
  try {
    accessSync(file, constants.X_OK);
  } catch {
    throw new ProbeError("当前用户不能执行此文件，已停止。");
  }
  if (platform() === "darwin") {
    const assessment = spawnSync(
      "/usr/sbin/spctl",
      ["--assess", "--type", "execute", file],
      limits,
    );
    if (assessment.status !== 0)
      throw new ProbeError(
        "文件摘要匹配，但 macOS 执行评估未通过。请保留系统保护，等待可验证的官方版本。",
      );
  }
  if (existsSync(join(dirname(file), ".douyin-open-cli-install"))) {
    throw new ProbeError(
      "此安装可能自动升级。请使用已单独校验的官方发行文件。",
    );
  }
  return target === "linux-arm64" ? "preview-only" : "ready";
}

function execute(file: string, args: string[]) {
  // 每次启动前重新核对，拒绝把标准错误、命令参数或原始响应带进异常消息。
  if (inspect(file) === "preview-only" && !args.includes("--dry-run")) {
    throw new ProbeError("当前发行版只支持预览。");
  }
  const result = spawnSync(file, args, {
    ...limits,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.stderr) checkFees(result.stderr);
  if (result.status !== 0 && result.stdout) checkFees(result.stdout);
  if (
    result.error &&
    "code" in result.error &&
    result.error.code === "ETIMEDOUT"
  )
    throw new ProbeError("工具执行超时，未重试。");
  if (result.error || result.status !== 0)
    throw new ProbeError("官方工具执行失败，未重试。");
  return result.stdout;
}

export function check(file: string, mode: "inspect" | "preview" | "read") {
  if (mode === "inspect")
    return inspect(file) === "ready"
      ? "官方工具 1.0.12 文件检查通过，尚未核对登录状态或读取作品。"
      : "当前发行版只可预览，不支持扫码所需的设备验证。";
  return probe((args) => execute(file, args), mode);
}
