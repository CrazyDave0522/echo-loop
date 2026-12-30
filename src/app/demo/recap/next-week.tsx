import { useState } from "react";
import { ArrowRight, MessagesSquare } from "lucide-react";
import type { Platform } from "@/lib/topic-planner/examples";
import { examples } from "@/lib/topic-planner/examples";
import { caption, recipePage } from "@/lib/weekly-recap/advice";
import {
  feedback,
  planNextWeek,
  type Feedback,
} from "@/lib/weekly-recap/next-week";
import type { Recap } from "@/lib/weekly-recap/observations";
import { cn } from "@/lib/utils";
import { TopicList } from "../topics/topic-list";
import styles from "./recap.module.css";

type NextProps = {
  recap: Recap;
  source: Feedback;
  setSource: (value: Feedback) => void;
  footage: boolean;
  setFootage: (value: boolean) => void;
  finish: () => void;
};

export function NextWeek({
  recap,
  source,
  setSource,
  footage,
  setFootage,
  finish,
}: NextProps) {
  const [platform, select] = useState<Platform>("抖音");
  if (!recap.weekend) {
    return (
      <section className={cn(styles.card, styles.inset)}>
        <h2 className="text-lg font-bold">本轮先记录表现</h2>
        <p className="mt-2 text-sm leading-6">
          {recap.moment.label}{" "}
          还没有周末核对的评论正文和下周素材。仅凭评论数不能判断观众想看什么。
        </p>
        <button className={styles.link} onClick={finish}>
          切到周末复盘 <ArrowRight aria-hidden size={16} />
        </button>
      </section>
    );
  }
  const plan = planNextWeek(source, footage);
  const evidence = feedback[source];
  const count = recap.posts.find((p) => p.id === "抖音视频")?.day?.comments;
  return (
    <div className={styles.workspace}>
      <aside
        className={cn(styles.card, "p-4 sm:p-5")}
        aria-label="试换评论和素材"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <MessagesSquare aria-hidden size={19} className="text-signal" />
          抖音首日 · {count} 条评论
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          保持总数不变，切换可读的评论样例。
        </p>
        <div role="group" aria-label="可读评论" className={styles.switches}>
          {(Object.keys(feedback) as Feedback[]).map((key) => (
            <button
              key={key}
              aria-pressed={key === source}
              onClick={() => setSource(key)}
            >
              {feedback[key].label}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-4 grid gap-2 text-sm leading-6">
          {evidence.comments.map((text) => (
            <blockquote className="rounded-lg bg-muted px-3 py-2" key={text}>
              “{text}”
            </blockquote>
          ))}
          {evidence.comments.length > 0 && (
            <p className="text-xs leading-5 text-muted-foreground">
              仅两条模拟评论，不能代表全部反馈或小红书观众。
            </p>
          )}
          <p>{evidence.reason}</p>
          {source === "amount" && (
            <p className="text-sm leading-6 text-muted-foreground">
              {caption.evidence}小红书图文的{recipePage.evidence}
            </p>
          )}
        </div>
        <div className="mt-5 border-t pt-4">
          <h3 className="text-sm font-semibold">下周可用素材</h3>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              autoComplete="off"
              checked={footage}
              className="size-4 accent-signal"
              onChange={(e) => setFootage(e.target.checked)}
            />
            有连续镜头和快慢对照
          </label>
          <p className="text-sm leading-6 text-muted-foreground">
            始终保留选杯尺寸卡和单杯配方卡。
            {!plan.priorityAvailable && "原先想试的题目缺镜头，先做选杯。"}
          </p>
        </div>
      </aside>
      <TopicList
        plan={plan}
        audience={examples.latte.audience}
        calendar={{ 抖音: "", 小红书: "" }}
        platform={platform}
        onPlatform={select}
        useReference={false}
      />
    </div>
  );
}
