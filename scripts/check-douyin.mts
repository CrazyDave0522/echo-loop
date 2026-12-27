import { homedir } from "node:os";
import { join } from "node:path";
import { ProbeError } from "../src/lib/douyin/protocol.mts";
import { check } from "../src/lib/douyin/tool.mts";

const help = [
  "npm run douyin:check                        仅检查本机官方工具",
  "npm run douyin:check -- --preview           预览，不提交作品查询",
  "npm run douyin:check -- --read              明确授权后查询本人近七天最多三条作品",
  "可在末尾加 --cli 和官方程序的绝对路径。命令不会发起扫码或安装程序。",
].join("\n");

function main(args: string[]) {
  if (args.length === 1 && args[0] === "--help") return help;
  const mode =
    args[0] === "--read" || args[0] === "--preview" ? args.shift() : undefined;
  if (args.length && (args.length !== 2 || args[0] !== "--cli")) {
    throw new ProbeError(help);
  }
  const file = args[1] ?? join(homedir(), ".local", "bin", "douyin-open-cli");
  if (!mode) return check(file, "inspect");
  return check(file, mode === "--read" ? "read" : "preview");
}

try {
  console.log(main(process.argv.slice(2)));
} catch (error) {
  console.error(
    error instanceof ProbeError ? error.message : "本机核验失败，已停止。",
  );
  process.exitCode = 1;
}
