import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { clock } from "@/lib/monitoring-demo/monitor.mts";
import type { Advice } from "@/lib/weekly-recap/advice";
import type { PostId } from "@/lib/weekly-recap/observations";
import { cn } from "@/lib/utils";
import styles from "./recap.module.css";

type RecordsProps = {
  advice: Advice[];
  selected: Advice;
  select: (name: string) => void;
  viewPost: (post: PostId) => void;
};

function summary({ links, skipped }: Advice) {
  if (links.length > 1) return `${links.length} 次关联`;
  if (links.length === 1) return links[0].status;
  return skipped ? "未尝试" : "未知";
}

export function Records({ advice, selected, select, viewPost }: RecordsProps) {
  return (
    <div className={styles.workspace}>
      <aside className={styles.card} aria-label="选择建议">
        <h2 className="border-b p-4 text-lg font-bold sm:p-5">原建议与调整</h2>
        <div className="grid gap-1 p-2">
          {advice.map((item) => (
            <button
              key={item.name}
              className={styles.choice}
              aria-pressed={selected.name === item.name}
              onClick={() => select(item.name)}
            >
              <span className="mr-auto text-sm font-medium">{item.name}</span>
              <span className="text-xs text-foreground/70">
                {summary(item)}
              </span>
              <ChevronRight aria-hidden size={16} />
            </button>
          ))}
        </div>
      </aside>
      <section
        className={cn(styles.card, styles.inset)}
        aria-labelledby="advice-title"
      >
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <BookOpen aria-hidden size={17} /> {selected.when}
        </p>
        <h2 id="advice-title" className="mt-2 text-xl font-bold leading-snug">
          {selected.original}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {selected.basis}
        </p>
        <h3 className="mt-6 border-t pt-5 font-semibold">实际发布与采纳</h3>
        {selected.links.length ? (
          <ul className="mt-3 grid gap-3">
            {selected.links.map(({ release, status, detail }) => (
              <li key={release.id} className="rounded-xl border px-4 pb-2 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold">{release.id}</h4>
                  <span className="text-xs text-muted-foreground">
                    {clock(release.work.publishedAt)}
                  </span>
                  <span className={cn(styles.badge, "ml-auto")}>{status}</span>
                </div>
                <p className="mt-2 text-sm leading-6">{detail}</p>
                <button
                  className={styles.link}
                  onClick={() => viewPost(release.id)}
                >
                  {release.day
                    ? `首日 ${release.day.comments} 条评论`
                    : "暂无首日记录"}
                  <span className="sr-only">，查看{release.id}发布表现</span>
                  <ArrowRight aria-hidden size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.note}>
            {selected.skipped
              ? `${selected.skipped}这条建议记为未尝试。`
              : "截至当前时点没有关联发布，也没有收到用户反馈。采纳情况未知。"}
            不计为失败。
          </p>
        )}
      </section>
    </div>
  );
}
