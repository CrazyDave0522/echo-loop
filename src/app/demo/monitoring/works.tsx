import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  clock,
  firstDay,
  hour,
  latestKnown,
  type Account,
  type Work,
} from "@/lib/monitoring-demo/monitor.mts";
import styles from "./report.module.css";

export function ObservationHistory({
  work,
  platform,
}: {
  work: Work;
  platform: Account["platform"];
}) {
  if (!work.samples.length)
    return (
      <p className="p-4 text-center text-sm">已发现作品，尚无观察记录。</p>
    );
  return (
    <div className="overflow-x-auto rounded-lg bg-muted/60 p-1.5 sm:p-3">
      <table
        className={cn(styles.history, "w-full text-right text-xs sm:text-sm")}
      >
        <caption className="sr-only">
          {platform}《{work.title}》的观察记录
        </caption>
        <thead className="text-muted-foreground">
          <tr>
            {["检查时间", "统计截止", "覆盖时长", "评论", "分享"].map(
              (name) => (
                <th
                  key={name}
                  scope="col"
                  className="font-medium first:text-left"
                >
                  {name}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {work.samples.toReversed().map((sample, i) => {
            const duration =
              sample.through == null
                ? null
                : (sample.through - work.publishedAt) / hour;
            return (
              <tr className="border-t" key={i}>
                <td className="text-left">{clock(sample.checkedAt)}</td>
                <td>
                  {sample.through == null ? "未知" : clock(sample.through)}
                </td>
                <td className={cn(duration === 24 && "font-bold text-signal")}>
                  {duration == null ? "未知" : duration + " 小时"}
                </td>
                <td>{sample.comments}</td>
                <td>{sample.shares ?? "未提供"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Works({
  accounts,
  time,
}: {
  accounts: Account[];
  time: number;
}) {
  const columns = ["作品与发布时间", "最近收到", "最新统计", "首日评论"];
  const rows = accounts.flatMap(({ platform, works }) =>
    works.map((work) => ({ platform, work })),
  );

  return (
    <section
      aria-labelledby="works-title"
      className="mt-5 rounded-2xl border bg-card px-4 sm:px-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 py-5">
        <h2 id="works-title" className="text-lg font-bold">
          作品记录
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {rows.length} 条
          </span>
        </h2>
        <span className="text-xs text-muted-foreground">
          {clock(time)} · 展开查看每次观察
        </span>
      </div>
      <div
        className={cn(
          styles.row,
          "hidden pb-3 text-sm text-muted-foreground md:grid",
        )}
      >
        {columns.map((title) => (
          <span key={title}>{title}</span>
        ))}
      </div>
      {rows.map(({ platform, work }) => {
        const recent = work.samples.at(-1);
        const dated = latestKnown(work);
        const first = firstDay(work);
        const metrics = [
          [recent, recent ? clock(recent.checkedAt) + " 收到" : "暂无记录"],
          [
            dated,
            dated?.through != null
              ? "截至" + clock(dated.through)
              : "缺少截止时间",
          ],
          [
            first,
            first
              ? "覆盖 24 小时"
              : time < work.publishedAt + 24 * hour
                ? "未满 24 小时"
                : "缺少首日记录",
          ],
        ] as const;
        return (
          <details
            key={platform + work.id}
            className="group border-t open:pb-4"
          >
            <summary
              className={cn(
                styles.row,
                "grid cursor-pointer list-none items-center gap-y-4 py-4",
              )}
            >
              <span className="col-span-3 min-w-0 md:col-span-1">
                <span className="block text-sm font-semibold">
                  {work.title}
                </span>
                <span className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <span
                    className={cn(
                      "font-semibold",
                      platform === "抖音" ? "text-signal" : "text-comparison",
                    )}
                  >
                    {platform}
                  </span>
                  {clock(work.publishedAt)} 发布
                </span>
              </span>
              {metrics.map(([sample, note], i) => (
                <span key={columns[i + 1]}>
                  <span className="block text-xs text-muted-foreground md:sr-only">
                    {columns[i + 1]}
                  </span>
                  <span className="text-lg font-semibold">
                    {sample?.comments ?? "—"}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {note}
                  </span>
                </span>
              ))}
              <ChevronDown
                size={18}
                aria-hidden
                className="col-start-4 row-start-1 text-muted-foreground group-open:rotate-180 md:col-start-5"
              />
            </summary>
            <ObservationHistory work={work} platform={platform} />
          </details>
        );
      })}
      <p className="border-t py-4 text-xs leading-5 text-muted-foreground">
        表中数值均为累计评论数。「最新统计」按已知的统计截止时间排序。「首日评论」只取恰好覆盖发布后
        24 小时的记录。缺失值用「—」表示。
      </p>
    </section>
  );
}
