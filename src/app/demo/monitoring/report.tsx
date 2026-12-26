"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  AudioLines,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clock } from "@/lib/monitoring-demo/monitor.mts";
import {
  timeline,
  times,
  type Frame,
} from "@/lib/monitoring-demo/scenarios.mts";
import { RoundChart } from "./round-chart";
import { Works } from "./works";
import styles from "./report.module.css";

const scenes = { paired: "错时双发", recovery: "离线补查" };
type Scene = keyof typeof scenes;

function RunGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className={styles.control}
        onClick={() => dialog.current?.showModal()}
      >
        <Terminal size={16} aria-hidden /> 运行说明
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="guide-title"
        className="m-auto w-[min(92vw,30rem)] rounded-2xl bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between">
          <h2 id="guide-title" className="text-lg font-bold">
            在本机运行助手
          </h2>
          <button
            aria-label="关闭说明"
            className={styles.control}
            onClick={() => dialog.current?.close()}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
        <p className="mt-4 text-sm leading-6">
          在项目根目录另开一个终端，运行以下命令。助手每两秒推进一步，共{" "}
          {times.length}{" "}
          步。关掉网页后保持终端运行，重开网页或点击「刷新进度」查看记录。
        </p>
        <pre className="my-4 rounded-lg bg-muted p-4 text-sm">
          <code>npm run demo:monitor</code>
        </pre>
        <p className="text-sm leading-6">
          中途退出后可再次运行，接着上次的进度继续。单步查看或清空本地演示记录时，先停止正在运行的助手。
        </p>
        <dl className="my-4 grid gap-2 text-sm">
          {Object.entries({
            step: "前进一步",
            fast: "直接跑完",
            reset: "重置进度",
          }).map(([flag, label]) => (
            <div key={flag} className="flex flex-wrap justify-between gap-1">
              <dt>{label}</dt>
              <dd>
                <code>npm run demo:monitor -- --{flag}</code>
              </dd>
            </div>
          ))}
        </dl>
        <p className="border-t pt-4 text-sm text-muted-foreground">
          仅使用内置样例，不会登录平台、读取浏览器或调用 AI。
        </p>
      </dialog>
    </>
  );
}

export function Report({
  frames,
  isPreview,
}: {
  frames: Frame[];
  isPreview: boolean;
}) {
  const [scene, setScene] = useState<Scene>("paired");
  const [selected, setSelected] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const rounds = timeline(frames, scene);
  const last = rounds.length - 1;
  const index = Math.min(selected ?? last, last);
  const current = rounds[index];

  function refresh() {
    startTransition(() => {
      setSelected(null);
      router.refresh();
    });
  }

  return (
    <div
      className={cn(styles.report, "min-h-svh bg-muted/50 pb-14 tabular-nums")}
    >
      <header className="border-b bg-card">
        <div
          className={cn(
            styles.wrap,
            "flex h-16 items-center justify-between gap-2",
          )}
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold"
            aria-label="回响首页"
          >
            <AudioLines
              aria-hidden
              size={31}
              strokeWidth={2.8}
              className="text-signal"
            />
            回响
            <span className="ml-2 hidden border-l pl-4 text-sm font-normal text-muted-foreground sm:block">
              本地助手
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <RunGuide />
            <button
              className={styles.control}
              disabled={pending}
              onClick={refresh}
            >
              <RefreshCw
                aria-hidden
                className={pending ? "motion-safe:animate-spin" : ""}
                size={15}
              />
              刷新进度
            </button>
          </div>
        </div>
      </header>

      <main className={styles.wrap}>
        <div className="mb-6 mt-8 flex flex-wrap items-end justify-between gap-5 sm:mt-10">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                作品监测
              </h1>
              <span className="rounded-md bg-signal/10 px-2 py-1 text-xs font-semibold text-signal">
                模拟数据
              </span>
            </div>
            <p
              role="status"
              className="mt-2.5 text-sm leading-6 text-muted-foreground"
            >
              {isPreview
                ? "示例预览 · 尚无本地进度，点「运行说明」开始。"
                : "本地进度 " +
                  frames.length +
                  " / " +
                  times.length +
                  " · " +
                  (frames.length === times.length
                    ? "回放已结束"
                    : "已保存到" + clock(frames.at(-1)!.time))}
            </p>
          </div>
          <div
            role="group"
            aria-label="选择场景"
            className="flex w-full rounded-xl border bg-card p-1 sm:w-auto"
          >
            {(Object.keys(scenes) as Scene[]).map((key) => (
              <button
                key={key}
                aria-pressed={scene === key}
                className="flex-1 whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() => {
                  setScene(key);
                  setSelected(null);
                }}
              >
                {scenes[key]}
              </button>
            ))}
          </div>
        </div>
        <section
          className="overflow-hidden rounded-2xl border bg-card"
          aria-labelledby="chart-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6">
            <h2 id="chart-title" className="text-lg font-bold">
              {scene === "paired" ? "每轮收到的评论数" : "累计发现的作品数"}
            </h2>
            <div className="flex items-center gap-2">
              <span className="mr-1 text-sm text-muted-foreground">
                第 {index + 1} / {rounds.length} 轮
              </span>
              <button
                className={styles.control}
                aria-label="上一轮"
                disabled={index === 0}
                onClick={() => setSelected(index - 1)}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <button
                className={styles.control}
                aria-label="下一轮"
                disabled={index === last}
                onClick={() => setSelected(index + 1)}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </div>
          </div>
          <RoundChart
            scene={scene}
            rounds={rounds}
            index={index}
            select={setSelected}
          />
        </section>
        <Works key={scene} accounts={current[scene]} time={current.time} />
      </main>
    </div>
  );
}
