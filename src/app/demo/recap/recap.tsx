"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { adviceFor, type Advice } from "@/lib/weekly-recap/advice";
import { type Feedback } from "@/lib/weekly-recap/next-week";
import { moments, recapAt, type PostId } from "@/lib/weekly-recap/observations";
import { DemoPage } from "../demo-page";
import demo from "../demo.module.css";
import { Performance } from "./performance";
import { Records } from "./records";
import { NextWeek } from "./next-week";
import styles from "./recap.module.css";

const scenes = {
  results: { label: "发布表现" },
  advice: { label: "建议记录" },
  next: { label: "下周选题" },
};
type Scene = keyof typeof scenes;

export default function Recap({ initialRound }: { initialRound?: string }) {
  const [round, setRound] = useState(initialRound);
  const [scene, setScene] = useState<Scene>("results");
  const [postId, setPostId] = useState<PostId>("抖音视频");
  const [adviceName, setAdviceName] = useState<string>();
  const [source, setSource] = useState<Feedback>("counts");
  const [footage, setFootage] = useState(true);
  const [resetCount, setResetCount] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const recap = recapAt(round);
  const advice = adviceFor(recap);
  const post = recap.posts.find((p) => p.id === postId) ?? recap.posts[0];
  const selected = advice.find((item) => item.name === adviceName) ?? advice[0];

  function changeRound(key: string) {
    setRound(key);
    if (!recapAt(key).posts.some((item) => item.id === postId))
      setPostId("抖音视频");
  }

  function reset() {
    setRound("weekend");
    setPostId("抖音视频");
    setAdviceName(undefined);
    setSource("counts");
    setFootage(true);
    setScene("results");
    setResetCount((count) => count + 1);
  }

  function goTo(next: Scene) {
    setScene(next);
    panel.current?.focus();
    panel.current?.scrollIntoView?.({ block: "start" });
  }

  function viewAdvice(item: Advice) {
    setAdviceName(item.name);
    goTo("advice");
  }

  return (
    <DemoPage
      title="发布后复盘"
      description={`日常咖啡 · ${recap.moment.label} · 未接入平台或 AI`}
      scenes={scenes}
      scene={scene}
      onSelect={setScene}
      actions={
        <>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only sm:not-sr-only">回放时点</span>
            <select
              autoComplete="off"
              value={recap.moment.key}
              className={demo.control}
              onChange={(event) => changeRound(event.target.value)}
            >
              {moments.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className={demo.control} onClick={reset}>
            <RotateCcw aria-hidden size={15} /> 重置
          </button>
        </>
      }
    >
      <div
        ref={panel}
        className="scroll-mt-6 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
        role="region"
        aria-label={scenes[scene].label}
        tabIndex={-1}
      >
        {scene === "results" && (
          <Performance
            key={resetCount}
            recap={recap}
            post={post}
            select={setPostId}
            advice={advice}
            viewAdvice={viewAdvice}
          />
        )}
        {scene === "advice" && (
          <Records
            advice={advice}
            selected={selected}
            select={setAdviceName}
            viewPost={(id) => {
              setPostId(id);
              goTo("results");
            }}
          />
        )}
        {scene === "next" && (
          <NextWeek
            recap={recap}
            source={source}
            setSource={setSource}
            footage={footage}
            setFootage={setFootage}
            finish={() => changeRound("weekend")}
          />
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-4">
        {scene !== "results" && (
          <button className={styles.link} onClick={() => goTo("results")}>
            <ArrowLeft aria-hidden size={16} /> 返回发布表现
          </button>
        )}
        {scene !== "next" && (
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-85"
            onClick={() => goTo("next")}
          >
            看下周选题 <ArrowRight aria-hidden size={16} />
          </button>
        )}
      </div>
    </DemoPage>
  );
}
