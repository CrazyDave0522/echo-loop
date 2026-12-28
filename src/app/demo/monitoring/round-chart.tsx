import { CheckCircle2, CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { clock, type Account } from "@/lib/monitoring-demo/monitor.mts";
import type { Frame } from "@/lib/monitoring-demo/scenarios.mts";
import styles from "./report.module.css";

const status = {
  ready: "待检查",
  success: "已完成",
  offline: "断网",
  asleep: "错过检查",
  permission: "缺少权限",
  paused: "暂停请求",
  timeout: "超时",
  page: "翻页失败",
  cursor: "游标异常",
};

// 对应两组固定样例中的检查轮次。事件说明与实际读回的数值分开。
const notes = {
  paired: [
    "抖音视频已发布两小时，返回 0 条评论。小红书版尚未发布。",
    "同一个视频晚六小时发到小红书，两个平台分别计算首日。",
    "小红书返回了评论数，未提供分享数。展开作品可以查看缺项。",
    "小红书未说明统计截止时间，保留评论数，暂时无法判断覆盖时长。",
    "抖音缺少权限，小红书请求超时。保留上次成功的数据，这一轮留空。",
    "抖音暂停请求。小红书恢复后仍未提供统计截止时间。",
    "抖音恢复后拿到了截止中午的数据，刚好覆盖首日。小红书版只覆盖了 20 小时。",
    "抖音数据只统计到上午 10 点，晚到的旧值不会覆盖中午的记录。小红书首日数据重复送达，只记一次。",
    "两个平台的累计评论数都下降了 1 条。首日数据按各自发布后 24 小时的记录保留。",
  ],
  recovery: [
    "首次发现中午的作品。恰好在 14:00 发布的下一条留给下轮。",
    "网络中断，发现进度保留在上次查完的时刻。",
    "模拟电脑休眠，没有发起检查，也没有新增观察。",
    "继续休眠。恢复时能补查作品，无法还原此刻的累计评论。",
    "恢复后第一页只有一条，但仍有下一页。第二页读取失败，本轮没有推进进度。",
    "重新查完两页，补入三条作品。检查在 06:05 成功，查完的范围到 06:00。",
    "发现恰好 06:00 发布的第五条。已发现的作品不会重复入库。",
    "向前回查 12 小时，找到 05:30 发布、10:30 才可见的作品。旧作品的新计数缺少截止时间，无法还原首日。",
  ],
};

function valueOf(account: Account, paired: boolean) {
  if (!paired) return account.works.length;
  if (account.status !== "success") return undefined;
  return account.works[0]?.samples.at(-1)?.comments;
}

type ChartProps = {
  scene: keyof typeof notes;
  rounds: Frame[];
  index: number;
  select: (index: number) => void;
};

export function RoundChart({ scene, rounds, index, select }: ChartProps) {
  const paired = scene === "paired";
  const current = rounds[index];
  const accounts = current[scene];
  const ticks = paired ? [50, 40, 30, 20, 10, 0] : [6, 5, 4, 3, 2, 1, 0];
  const unit = paired ? " 条评论" : " 条作品";
  const failed = accounts.some((a) => a.status !== "success");
  const Icon = failed ? CircleAlert : CheckCircle2;

  return (
    <div className="grid gap-6 px-4 pb-5 pt-4 sm:px-6 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
          {accounts.map((a, position) => (
            <span key={a.platform} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "size-2.5 rounded-xs",
                  position ? "bg-comparison" : "bg-signal",
                )}
              />
              {a.platform} · {a.name}
            </span>
          ))}
          <span className="text-muted-foreground">
            {paired ? "— 本轮无数据" : "斜纹表示未完成"}
          </span>
        </div>
        <div role="group" aria-label="选择检查轮次" className={styles.chart}>
          <div className={styles.grid} aria-hidden>
            {ticks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
          {rounds.map((frame, i) => {
            const time = clock(frame.time);
            const group = frame[scene];
            const label = group
              .map((a) => {
                const count = valueOf(a, paired);
                return (
                  a.platform +
                  (count == null ? "无数据" : count + unit) +
                  "，" +
                  status[a.status]
                );
              })
              .join("，");
            return (
              <button
                key={frame.time}
                aria-pressed={i === index}
                className={styles.column}
                onClick={() => select(i)}
              >
                <span className="sr-only">
                  {time}，{label}
                </span>
                {group.map((a, position) => {
                  const count = valueOf(a, paired);
                  const missing = count == null;
                  return missing ? (
                    <span aria-hidden key={a.platform} className={styles.empty}>
                      —
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      key={a.platform}
                      className={cn(
                        styles.bar,
                        position ? "bg-comparison" : "bg-signal",
                        a.status !== "success" && styles.interrupted,
                      )}
                      style={{ height: (count * 100) / ticks[0] + "%" }}
                    >
                      <span>{count}</span>
                    </span>
                  );
                })}
                <span aria-hidden className={styles.time}>
                  {time.endsWith(":00") ? (
                    <>
                      {time.slice(3, 5)}
                      <span className="max-[24rem]:hidden">:00</span>
                      <span className="min-[24rem]:hidden">时</span>
                    </>
                  ) : (
                    time.slice(3)
                  )}
                  {(i === 0 ||
                    time.slice(0, 2) !==
                      clock(rounds[i - 1].time).slice(0, 2)) && (
                    <span className="mt-1 block">{time.slice(0, 2)}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <aside aria-live="polite" className="rounded-xl bg-muted/50 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-base font-bold">
          <Icon
            aria-hidden
            className={failed ? "text-warning" : "text-comparison"}
            size={18}
          />
          {clock(current.time)}
        </div>
        <p className="mb-4 mt-2 text-sm leading-6">{notes[scene][index]}</p>
        {accounts.map((a) => (
          <div key={a.platform} className="mt-2.5 border-t pt-2.5">
            <div className="flex items-center justify-between gap-2 text-sm font-semibold">
              <span>
                {a.platform} · {status[a.status]}
              </span>
              <span>
                {valueOf(a, paired) == null ? "—" : valueOf(a, paired) + unit}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
              <span>上次检查 {a.checkedAt && clock(a.checkedAt)}</span>
              <span>成功于 {a.lastSuccess && clock(a.lastSuccess)}</span>
            </div>
            {!paired && (
              <p className="mt-1 text-xs text-muted-foreground">
                作品查到 {clock(a.completeUntil)}
              </p>
            )}
          </div>
        ))}
      </aside>
    </div>
  );
}
