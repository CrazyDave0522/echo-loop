import Link from "next/link";
import { connection } from "next/server";
import { readFrames } from "@/lib/monitoring-demo/storage.mts";
import { preview } from "@/lib/monitoring-demo/scenarios.mts";
import { Report } from "./report";

export default async function LocalReport() {
  await connection();
  let frames;
  try {
    frames = readFrames();
  } catch {
    return (
      <main className="mx-auto max-w-xl px-6 pt-24">
        <h1 className="mb-3 text-2xl font-bold">无法读取本地演示进度</h1>
        <p className="mb-6 leading-7">
          请保留{" "}
          <code className="break-all">.echo-loop-demo/monitoring.sqlite</code>{" "}
          的副本，检查文件权限和样例版本后刷新页面。本次没有写入记录。
        </p>
        <Link href="/" className="text-signal underline">
          回到首页
        </Link>
      </main>
    );
  }
  return (
    <Report
      frames={frames.length ? frames : preview()}
      isPreview={!frames.length}
    />
  );
}
