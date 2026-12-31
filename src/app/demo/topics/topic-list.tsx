import { ChevronDown, CircleAlert, ImageOff } from "lucide-react";
import {
  materials,
  platforms,
  type Platform,
} from "@/lib/topic-planner/examples";
import {
  openingFor,
  schedule,
  type Calendar,
  type PlannedTopic,
  type TopicPlan,
} from "@/lib/topic-planner/plan";
import { SampleArt } from "../sample-art";
import styles from "./planner.module.css";

type TopicListProps = {
  plan: TopicPlan;
  platform: Platform;
  calendar: Calendar;
  audience: string;
  useReference: boolean;
  onPlatform: (platform: Platform) => void;
};

function TopicDetails({
  topic,
  index,
  platform,
  audience,
  useReference,
}: Pick<TopicListProps, "audience" | "platform" | "useReference"> & {
  topic: PlannedTopic;
  index: number;
}) {
  const { source, opening } = openingFor(topic, platform, useReference);
  return (
    <details className="group">
      <summary className={styles.topic}>
        <SampleArt source={topic.sources[0]} />
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="flex items-baseline gap-2 text-base font-semibold leading-snug sm:text-lg">
            <span className="text-sm text-signal">0{index + 1}</span>
            <span className="text-balance">
              {topic.question}
              {topic.isBackup && (
                <span className="ml-1 whitespace-nowrap text-xs text-comparison">
                  替代题
                </span>
              )}
              {source && (
                <span className="ml-1 whitespace-nowrap text-xs text-signal">
                  借鉴讲法
                </span>
              )}
            </span>
          </span>
          <span className="text-sm leading-6 text-muted-foreground">
            {topic.reason}
          </span>
        </span>
        <ChevronDown
          className="self-start text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          size={19}
          aria-hidden
        />
        <span className={styles.methods}>
          {platforms.map((account) => (
            <span
              key={account}
              className="flex items-baseline gap-2 text-sm leading-6"
            >
              <span
                className={
                  account === "抖音"
                    ? "shrink-0 text-xs font-semibold text-signal"
                    : "shrink-0 text-xs font-semibold text-comparison"
                }
              >
                {account}
              </span>
              {topic.publish[account]}
            </span>
          ))}
        </span>
      </summary>
      <dl className={styles.detail}>
        <dt>给谁看</dt>
        <dd>{audience}</dd>
        <dt>素材依据</dt>
        <dd>{topic.sources.map((id) => materials[id]).join("、")}</dd>
        <dt>{platform}开场</dt>
        <dd>{opening}</dd>
        {source && (
          <>
            <dt>讲法参考</dt>
            <dd>{source}</dd>
          </>
        )}
        <dt>发布后看</dt>
        <dd>{topic.observe}</dd>
      </dl>
    </details>
  );
}

export function TopicList({
  plan,
  platform,
  calendar,
  audience,
  useReference,
  onPlatform,
}: TopicListProps) {
  const { missing, deferred, standby } = plan;
  const event = calendar[platform];
  const topics = schedule(plan.topics, calendar)[platform];
  const first = topics[0];
  const backup = topics.find((topic) => topic.isBackup);
  const variant = topics.find((topic) => topic.hasOtherVersion);
  return (
    <section
      className="min-w-0 rounded-2xl border bg-card"
      aria-labelledby="list-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
        <h2
          id="list-title"
          className="flex items-center gap-2 text-lg font-bold"
        >
          共用清单
          <span className="rounded-md bg-muted px-2 py-1 text-sm font-medium">
            {topics.length} 条
          </span>
        </h2>
        <div
          role="group"
          aria-label="按账号排序"
          className="flex items-center gap-3"
        >
          <span className="hidden text-sm text-muted-foreground lg:inline">
            按账号排序
          </span>
          <div className="flex rounded-xl bg-muted p-1">
            {platforms.map((account) => (
              <button
                className="min-w-14 rounded-lg px-1.5 py-1.5 text-sm font-medium text-secondary-foreground hover:text-signal aria-pressed:bg-card aria-pressed:text-signal aria-pressed:shadow-sm sm:min-w-20"
                key={account}
                aria-pressed={platform === account}
                onClick={() => onPlatform(account)}
              >
                {account}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true" className={styles.notes}>
        <span className="sr-only">
          {platform}顺序，共 {topics.length} 条。
          {first && "第一条是" + first.name + "。"}
        </span>
        {missing.length > 0 && (
          <p className="flex items-start gap-2 text-warning">
            <CircleAlert aria-hidden size={16} className="mt-1 shrink-0" />
            <span>
              缺少{missing.join("、")}，暂缓{deferred.join("、")}。
              {backup && "已补入「" + backup.name + "」。"}
            </span>
          </p>
        )}
        {standby && (
          <p>
            清单已有 {topics.length} 题，「{standby}」留作备选。
          </p>
        )}
        {variant && <p>两个版本都回答「{variant.name}」，只计一条。</p>}
        {event && (
          <p>
            {platform} · {event}
            {first?.event === event
              ? "，优先准备「" + first.name + "」。"
              : "对应的素材不全，暂不提前。"}
          </p>
        )}
      </div>
      {topics.length ? (
        <ol className="divide-y">
          {topics.map((topic, index) => (
            <li key={topic.name}>
              <TopicDetails
                topic={topic}
                index={index}
                platform={platform}
                audience={audience}
                useReference={useReference}
              />
            </li>
          ))}
        </ol>
      ) : (
        <div className="grid justify-items-center gap-2 px-4 py-12 text-center sm:py-20">
          <ImageOff
            aria-hidden
            size={32}
            className="mb-2 text-muted-foreground"
          />
          <h3 className="font-semibold">暂无可做的选题</h3>
          <p className="text-sm text-muted-foreground">
            勾选可展示的素材，或重置本例。
          </p>
        </div>
      )}
    </section>
  );
}
