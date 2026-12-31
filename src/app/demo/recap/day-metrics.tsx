import type { Post } from "@/lib/weekly-recap/observations";
import styles from "./recap.module.css";

function Forecast({ post }: { post: Post }) {
  const { forecast, comparison, day } = post;
  if (!forecast) {
    return (
      <p className={styles.note}>
        {post.typical
          ? "小红书视频有平时参照，发布前未给出可靠区间，不套用抖音预估。"
          : "这篇图文没有足够的同类样本，只记录实绩，不和视频比较。"}
      </p>
    );
  }
  return (
    <details className={styles.note}>
      <summary className="cursor-pointer">
        <strong>
          首日预估 {forecast.low}～{forecast.high} 条评论
        </strong>
        <span className="ml-2">
          {day ? `实际 ${day.comments} 条，${comparison}。` : "等待首日记录。"}
        </span>
      </summary>
      <p className="mt-2">{forecast.basis}一次命中不能证明预测可靠。</p>
    </details>
  );
}

export function DayMetrics({ post }: { post: Post }) {
  const { totals, day, typical, platform } = post;
  const metrics = Object.keys(totals) as (keyof typeof totals)[];
  return (
    <>
      {day && (
        <>
          <table
            className={styles.metrics}
            data-platform={platform}
            aria-label={post.id + "发布后 24 小时表现"}
          >
            <thead>
              <tr>
                <th scope="col">指标</th>
                <th scope="col">首日</th>
                {typical && (
                  <>
                    <th scope="col" className="hidden sm:table-cell">
                      <span className="sr-only">首日与平时对比</span>
                    </th>
                    <th scope="col">平时</th>
                    <th scope="col">相差</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {metrics.map((metric) => {
                const count = totals[metric];
                const usual = typical?.[metric];
                const delta =
                  count != null && usual != null ? count - usual : null;
                const scale = Math.max(1, count ?? 0, usual ?? 0);
                return (
                  <tr key={metric}>
                    <th scope="row">{metric}</th>
                    <td className="font-bold">{count ?? "未知"}</td>
                    {typical && (
                      <>
                        <td className="hidden w-2/5 sm:table-cell">
                          {count != null && usual != null && (
                            <div className={styles.bars} aria-hidden>
                              <span
                                style={{ width: `${(count / scale) * 100}%` }}
                              />
                              <span
                                style={{ width: `${(usual / scale) * 100}%` }}
                              />
                            </div>
                          )}
                        </td>
                        <td>{usual}</td>
                        <td
                          className={
                            delta != null && delta < 0
                              ? "text-warning"
                              : undefined
                          }
                        >
                          {delta == null
                            ? "—"
                            : delta > 0
                              ? "+" + delta
                              : delta}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {typical && (
            <p className="mb-4 text-xs leading-5 text-muted-foreground">
              <span className="hidden sm:inline">
                每行单独比，上方是首日值，下方是平时值。
              </span>
              平时取自同账号同类视频的首日表现。缺少曝光数据，无法判断互动率。
            </p>
          )}
        </>
      )}
      <Forecast post={post} />
    </>
  );
}
