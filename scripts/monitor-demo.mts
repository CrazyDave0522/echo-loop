import { setTimeout } from "node:timers/promises";
import { clock } from "../src/lib/monitoring-demo/monitor.mts";
import { times } from "../src/lib/monitoring-demo/scenarios.mts";
import { saveNext } from "../src/lib/monitoring-demo/storage.mts";

const help = [
  "npm run demo:monitor           每两秒推进一次，结束后自动退出",
  "npm run demo:monitor -- --step 只推进一次",
  "npm run demo:monitor -- --fast 直接运行到结束",
  "npm run demo:monitor -- --reset 清空本地演示进度",
].join("\n");

async function run(args: string[]) {
  const [mode = ""] = args;
  if (
    args.length > 1 ||
    !["", "--step", "--fast", "--reset", "--help"].includes(mode)
  ) {
    console.error(help);
    process.exitCode = 1;
    return;
  }
  if (mode === "--help") return console.log(help);
  if (mode === "--reset") {
    saveNext(true);
    return console.log("本地演示进度已重置。");
  }

  console.log(
    "回响 · 本地助手｜仅模拟数据，不连接平台。开发网页可在 /demo/monitoring 查看。",
  );
  while (true) {
    const frames = saveNext();
    const frame = frames.at(-1)!;
    const comments = frame.paired.map(
      ({ platform, works }) =>
        platform + " " + (works[0]?.samples.at(-1)?.comments ?? "—"),
    );
    console.log(
      "[" + frames.length + "/" + times.length + "]",
      clock(frame.time),
      "最近收到的评论数",
      comments.join(" · "),
      "｜补查场景已发现",
      frame.recovery[0].works.length,
      "条作品",
    );
    if (frames.length === times.length)
      return console.log("模拟回放已结束，重复运行不会增加记录。");
    if (mode === "--step") return;
    if (mode !== "--fast") await setTimeout(2000);
  }
}

try {
  await run(process.argv.slice(2));
} catch {
  console.error(
    "无法读写本地演示进度。请检查 .echo-loop-demo/monitoring.sqlite，保留副本后再重试。",
  );
  process.exitCode = 1;
}
