"use client";

import { useRef, useState, type FormEvent } from "react";
import { ClipboardCheck, RotateCcw } from "lucide-react";
import {
  examples,
  review,
  type Draft,
  type Scene,
} from "@/lib/release-review/drafts";
import type { Report } from "@/lib/release-review/report";
import { DemoPage, DemoStep } from "../demo-page";
import demo from "../demo.module.css";
import { Editor } from "./editor";
import { BeforeReview, Findings, History } from "./results";
import styles from "./review.module.css";

type Session = {
  draft: Draft;
  current: Report | null;
  history: Report[];
  error?: string;
};

function start(scene: Scene): Session {
  return { draft: examples[scene].initial, current: null, history: [] };
}

const titles = {
  video: "两杯拿铁的倒入顺序",
  copy: "两杯拿铁的对照文案",
  gallery: "一杯分层拿铁的配方",
};

export default function Review() {
  const [scene, select] = useState<Scene>("video");
  const [sessions, setSessions] = useState(() => ({
    video: start("video"),
    copy: start("copy"),
    gallery: start("gallery"),
  }));
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const { draft, current, history, error } = sessions[scene];

  function update(session: Session) {
    setSessions((all) => ({ ...all, [scene]: session }));
  }

  function change(next: Draft) {
    update({
      draft: next,
      current: null,
      history: current ? [current, ...history] : history,
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (current) return;
    const report = review(draft);
    if ("error" in report) {
      update({ draft, current, history, error: report.error });
      return;
    }
    update({ draft, current: report, history });
    resultTitle.current?.focus();
  }

  return (
    <DemoPage
      title="发布前评估"
      description="按人工标注检查，提交后查看建议。未调用 AI。"
      actions={
        <button className={demo.control} onClick={() => update(start(scene))}>
          <RotateCcw aria-hidden size={15} />
          重置本例
        </button>
      }
      scenes={examples}
      scene={scene}
      onSelect={select}
    >
      <div key={scene} className={styles.workspace}>
        <form
          className="min-w-0 rounded-2xl border bg-card"
          onSubmit={submit}
          noValidate
          autoComplete="off"
          aria-labelledby="draft-title"
        >
          <div className="p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 id="draft-title" className="text-lg font-bold">
                {titles[scene]}
              </h2>
              <span className="text-sm text-muted-foreground">
                {scene === "video" ? "15 秒 · 10 帧/秒" : "日常咖啡"}
              </span>
            </div>
            <Editor draft={draft} change={change} invalid={!!error} />
            {error && (
              <p
                className="mt-3 text-sm font-medium text-warning"
                id="input-error"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-6">
            <span className="text-sm text-muted-foreground">
              刷新后清空记录
            </span>
            <button
              type="submit"
              disabled={!!current}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground enabled:hover:opacity-85"
            >
              <ClipboardCheck aria-hidden size={17} />
              {current ? "本版已评估" : "提交评估"}
            </button>
          </div>
        </form>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <section
            aria-labelledby="report-title"
            className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2
                className="scroll-mt-4 rounded-sm text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                id="report-title"
                tabIndex={-1}
                ref={resultTitle}
              >
                评估结果
              </h2>
              <span
                role="status"
                className="rounded-md bg-muted px-2 py-1 text-sm font-medium"
              >
                {current
                  ? `第 ${history.length + 1} 版`
                  : history.length
                    ? "待重新提交"
                    : "尚未提交"}
              </span>
            </div>
            {current ? (
              <Findings report={current} />
            ) : (
              <BeforeReview scene={scene} edited={!!history.length} />
            )}
          </section>
          <History reports={history} />
        </div>
      </div>
      {scene === "video" && (
        <div className="mt-5">
          <DemoStep href="/demo/monitoring" label="查看作品监测">
            继续回放原样片的错时双发。这里的修改不会发布或传给监测助手。
          </DemoStep>
        </div>
      )}
    </DemoPage>
  );
}
