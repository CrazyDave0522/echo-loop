import {
  clock,
  firstDay,
  hour,
  latestKnown,
  type Account,
  type Work,
} from "@/lib/monitoring-demo/monitor.mts";
import { preview, timeline } from "@/lib/monitoring-demo/scenarios.mts";

// 平时参照沿用讨论稿的同类视频。预估另看其中的对照实验，固定在发布前。
const reference = {
  抖音: { 点赞: 250, 评论: 20, 收藏: 30, 分享: 10 },
  小红书: { 点赞: 100, 评论: 10, 收藏: 20, 分享: 8 },
};

export const estimate = {
  low: 25,
  high: 45,
  basis:
    "上周五 · 抖音同账号对照视频，首日评论示例有「冰量对照」25 条、「深浅烘焙」36 条、「奶温对照」45 条。区间为事先给定的模拟预测。",
};

// 这些补充标注仅在周末可见，不能用来填补监测回放中未知的时段。
const extra = {
  抖音: { 点赞: 260, 收藏: 12 },
  小红书: { 点赞: 50, 收藏: 20 },
};

const recipe: Work = {
  id: "recipe",
  title: "一杯分层拿铁用多少牛奶和咖啡？",
  publishedAt: 60 * hour,
  samples: [
    { through: 84 * hour, checkedAt: 86 * hour, comments: 0, shares: null },
  ],
};

export type PostId = "抖音视频" | "小红书视频" | "小红书图文";

type Release = {
  id: PostId;
  platform: Account["platform"];
  work: Work;
  status: Account["status"];
};

export function compareEstimate(count: number) {
  if (count < estimate.low) return `低于下限 ${estimate.low - count} 条`;
  if (count > estimate.high) return `高于上限 ${count - estimate.high} 条`;
  return "落在预估区间内";
}

function observe(release: Release, weekend: boolean) {
  const { work, platform, id } = release;
  const gallery = id === "小红书图文";
  const day = firstDay(work);
  const recent = work.samples.at(-1);
  const latest = latestKnown(work);
  const supplement = gallery ? { 点赞: null, 收藏: 6 } : extra[platform];

  return {
    ...release,
    asset: gallery ? ("recipe" as const) : ("pair" as const),
    day,
    recent,
    latest,
    forecast: id === "抖音视频" ? estimate : null,
    comparison: id === "抖音视频" && day ? compareEstimate(day.comments) : null,
    typical: gallery ? null : reference[platform],
    totals: {
      点赞: weekend ? supplement.点赞 : null,
      评论: day?.comments ?? null,
      收藏: weekend ? supplement.收藏 : null,
      分享: day?.shares ?? null,
    },
  };
}

export type Post = ReturnType<typeof observe>;

const paired = timeline(preview(), "paired");
export const moments = [
  ...paired.map((frame, index) => ({
    key: String(index + 1),
    label: clock(frame.time),
    frame,
  })),
  { key: "weekend", label: "周末复盘", frame: paired.at(-1)! },
];

// 只接受双发场景实际存在的轮次。周二 06:05 是另一组样例的重试。
export function recapAt(round?: string) {
  const moment = moments.find(({ key }) => key === round) ?? moments.at(-1)!;
  const weekend = moment.key === "weekend";
  const releases: Release[] = [];
  for (const { name, platform, works, status } of moment.frame.paired) {
    const video = works.find(({ id }) => id === "video");
    if (name === "日常咖啡" && video) {
      releases.push({ id: `${platform}视频`, platform, status, work: video });
    }
  }
  if (weekend)
    releases.push({
      id: "小红书图文",
      platform: "小红书",
      status: "success",
      work: recipe,
    });

  const posts = releases.map((release) => observe(release, weekend));
  return {
    moment,
    weekend,
    posts,
    assets: new Set(posts.map((post) => post.asset)).size,
  };
}

export type Recap = ReturnType<typeof recapAt>;
