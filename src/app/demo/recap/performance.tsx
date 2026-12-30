import { ArrowRight, ChartNoAxesColumn, History } from "lucide-react";
import { clock, hour } from "@/lib/monitoring-demo/monitor.mts";
import { linkedAdvice, type Advice } from "@/lib/weekly-recap/advice";
import type { Post, PostId, Recap } from "@/lib/weekly-recap/observations";
import { cn } from "@/lib/utils";
import { SampleArt } from "../sample-art";
import { ObservationHistory } from "../monitoring/works";
import { DayMetrics } from "./day-metrics";
import styles from "./recap.module.css";

function observationNote({ recent, latest, day, work, status }: Post) {
  if (!recent) return "已发现作品，尚无观察记录。";
  const stopped = {
    permission: "本轮缺少权限。",
    timeout: "本轮请求超时。",
    paused: "本轮暂停请求。",
  };
  const warning =
    status === "permission" || status === "timeout" || status === "paused"
      ? stopped[status]
      : "";
  const received = `${clock(recent.checkedAt)} 收到 ${recent.comments} 条评论`;
  if (recent.through === null)
    return `${warning}${received}，平台未提供统计截止时间，不能用作首日数据。`;
  const hours = (recent.through - work.publishedAt) / hour;
  if (!day)
    return `${warning}${received}，覆盖发布后 ${hours} 小时，暂缺首日数据。`;
  if (latest !== recent)
    return `${received}，只统计到${clock(recent.through)}。这条晚到的记录不改变首日值。`;
  if (recent !== day)
    return `${received}，覆盖发布后 ${hours} 小时。仍按 24 小时的记录复盘。`;
  return `统计截止于${clock(recent.through)}，${clock(day.checkedAt)} 收到记录，恰好覆盖发布后 24 小时。`;
}

function VideoSummary({ posts }: Pick<Recap, "posts">) {
  return (
    <div className={cn(styles.card, "grid gap-2 p-4 text-sm leading-6 sm:p-5")}>
      <h2 className="font-semibold">视频首日与各自平时相比</h2>
      {posts.map(({ platform, id, totals, typical }) => {
        if (!typical) return null;
        const changes = (["评论", "点赞", "收藏", "分享"] as const).flatMap(
          (metric) => {
            const count = totals[metric];
            if (count == null || count === typical[metric]) return [];
            const delta = count - typical[metric];
            return [
              `${metric}${delta > 0 ? "多" : "少"} ${Math.abs(delta)} ${metric === "评论" ? "条" : "次"}`,
            ];
          },
        );
        return (
          <p key={id}>
            <span className="mr-2 font-medium">{platform}</span>
            {changes.length ? changes.join("，") : "各项持平"}。
          </p>
        );
      })}
      <p className="text-muted-foreground">
        要判断大家在讨论什么，还得回看评论正文。
      </p>
      <p className="mt-2 border-t pt-3 text-muted-foreground">
        同一视频错时双发，图文只发小红书。视频的点赞、收藏和图文记录来自周末补充的模拟材料。
      </p>
    </div>
  );
}

type PerformanceProps = {
  recap: Recap;
  post: Post;
  select: (id: PostId) => void;
  advice: Advice[];
  viewAdvice: (item: Advice) => void;
};

export function Performance({
  recap,
  post,
  select,
  advice,
  viewAdvice,
}: PerformanceProps) {
  const { posts, assets, weekend } = recap;
  return (
    <div className={cn(styles.workspace, weekend && "md:grid-rows-[auto_1fr]")}>
      <aside className={styles.card} aria-label="选择发布记录">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4 sm:p-5">
          <h2 className="text-lg font-bold">本周发布</h2>
          <span className="text-sm text-muted-foreground">
            {assets} 份成品 · {posts.length} 次发布
          </span>
        </div>
        <div className="grid gap-1 p-2">
          {posts.map(({ id, platform, work, day, asset }) => (
            <button
              key={id}
              className={styles.choice}
              aria-pressed={post.id === id}
              onClick={() => select(id)}
            >
              <span className={styles.thumb}>
                <SampleArt source={asset} />
              </span>
              <span className="grow">
                <span className="block text-sm font-semibold">
                  {asset === "pair" ? "两杯拿铁对照" : "单杯配方卡"}
                </span>
                <span className="mt-1 block text-xs text-foreground/70">
                  <span
                    className={cn(
                      "mr-1.5 font-semibold",
                      platform === "抖音" ? "text-signal" : "text-comparison",
                    )}
                  >
                    {id}
                  </span>
                  {clock(work.publishedAt)}
                </span>
              </span>
              <span className="shrink-0 text-right text-xs text-foreground/70">
                <span className="block text-xl font-semibold text-foreground">
                  {day?.comments ?? "—"}
                </span>
                首日评论
              </span>
            </button>
          ))}
        </div>
        {!weekend && (
          <p className="border-t p-4 text-sm leading-6 text-muted-foreground sm:p-5">
            {posts.length === 1
              ? "小红书视频尚未发布。这里回放内置样例，不改变本地助手的进度。"
              : "同一份视频，两边相隔 6 小时发布。首日表现按各自发布后 24 小时计算。"}
          </p>
        )}
      </aside>
      <section
        className={cn(styles.card, weekend && "md:row-span-2")}
        key={post.id + recap.moment.key}
        aria-labelledby="post-title"
      >
        <div className={styles.inset}>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <ChartNoAxesColumn aria-hidden size={17} />
            {post.id} · {clock(post.work.publishedAt)} 发布
          </p>
          <h2 id="post-title" className="mt-2 text-xl font-bold sm:text-2xl">
            {post.work.title}
          </h2>
          <DayMetrics post={post} />
          <p
            className={cn(
              "mt-3 text-sm leading-6",
              post.day ? "text-muted-foreground" : "text-warning",
            )}
          >
            {observationNote(post)}
          </p>
          <details className="mt-2">
            <summary className={styles.link}>
              <History size={16} aria-hidden /> 查看历次观察（
              {post.work.samples.length}）
            </summary>
            <ObservationHistory work={post.work} platform={post.platform} />
          </details>
        </div>
        <div className={cn(styles.inset, "border-t")}>
          <h3 className="mb-2 font-semibold">关联建议</h3>
          {linkedAdvice(advice, post).map(({ item, status }) => (
            <button
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm hover:bg-muted"
              key={item.name}
              onClick={() => viewAdvice(item)}
            >
              <span className="mr-auto text-signal">{item.name}</span>
              <span className={styles.badge}>{status}</span>
              <ArrowRight size={16} aria-hidden />
            </button>
          ))}
        </div>
      </section>
      {weekend && <VideoSummary posts={posts} />}
    </div>
  );
}
