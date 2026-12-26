import {
  account,
  check,
  hour,
  type Account,
  type Publication,
  type Reading,
  type Source,
} from "./monitor.mts";

// 两组独立样例共用模拟时钟。06:05 只重试补查，14:00 后只更新双发视频。
const retry = 30 * hour + 5 * 60;
export const times = [14, 18, 22, 26, 30, 34, 38, 42, 46].flatMap((h) =>
  h === 30 ? [h * hour, retry] : [h * hour],
);

export type Frame = {
  time: number;
  paired: Account[];
  recovery: Account[];
};

function reading(
  through: number | null,
  comments: number,
  shares: number | null,
): Reading {
  return {
    through: through === null ? null : through * hour,
    comments,
    shares,
  };
}

const video = { id: "video", title: "两杯拿铁，哪杯更适合早晨？" };
const pairedReadings: Record<Account["platform"], Record<number, Reading>> = {
  抖音: {
    14: reading(14, 0, 0),
    18: reading(18, 5, 2),
    22: reading(22, 9, 4),
    26: reading(26, 18, 8),
    38: reading(36, 42, 17),
    42: reading(34, 30, 13),
    46: reading(46, 41, 18),
  },
  小红书: {
    18: reading(18, 0, 0),
    22: reading(22, 2, null),
    26: reading(null, 6, 2),
    34: reading(null, 8, 3),
    38: reading(38, 12, 6),
    42: reading(42, 30, 8),
    46: reading(46, 29, 8),
  },
};

function updateVideo(previous: Account, time: number) {
  const h = time / hour;
  const first = previous.platform === "抖音";
  const post = { ...video, publishedAt: (first ? 12 : 18) * hour };
  const value = pairedReadings[previous.platform][h];

  // 整点后一秒检查，周一 18:00 的发布已在列表内。
  const now = time + 1;
  if (first && h === 34) return check(previous, now, "paused");
  return check(previous, now, {
    list(from, to) {
      if (h === 30) return first ? "permission" : "timeout";
      const visible = post.publishedAt >= from && post.publishedAt < to;
      return { items: visible ? [post] : [], next: null };
    },
    read: () => (!first && h === 42 ? [value, value] : [value]),
  });
}

const posts: Publication[] = [
  { id: "1", title: "手冲咖啡的三种注水方式", publishedAt: 12 * hour },
  { id: "2", title: "在家复刻燕麦拿铁", publishedAt: 14 * hour },
  { id: "3", title: "新手怎么挑咖啡豆", publishedAt: 19 * hour },
  { id: "4", title: "冷萃浸泡多久刚好？", publishedAt: 25 * hour },
  { id: "5", title: "早起五分钟，做一杯冰美式", publishedAt: 30 * hour },
  { id: "6", title: "滤杯对比，哪只更顺手？", publishedAt: 29.5 * hour },
];

function updateRecovery(previous: Account, time: number) {
  if (time === 22 * hour || time === 26 * hour)
    return check(previous, time, "asleep");

  const source: Source = {
    list(from, to, cursor) {
      if (time === 18 * hour) return "offline";
      if (time === 30 * hour && cursor) return "page";
      const visible = posts.filter((post) => {
        const available = post.id === "6" ? 34.5 * hour : post.publishedAt;
        return (
          post.publishedAt >= from && post.publishedAt < to && available <= time
        );
      });
      if (!cursor && visible.length > 1)
        return { items: visible.slice(0, 1), next: "more" };
      return { items: visible.slice(cursor ? 1 : 0), next: null };
    },
    read(post) {
      if (time === 14 * hour) return [reading(14, 0, 0)];
      if (time !== 38 * hour) return [];
      if (post.id === "1")
        return [reading(null, 42, null), reading(null, 42, null)];
      const comments: Record<string, number> = {
        "2": 15,
        "3": 24,
        "4": 12,
        "5": 7,
        "6": 0,
      };
      return [reading(38, comments[post.id], null)];
    },
  };
  // 06:05 重试原来失败的范围，恰好 06:00 发布的作品留给下一轮。
  return check(previous, time, source, time === retry ? 30 * hour : time);
}

export function advance(previous?: Frame): Frame {
  const index = previous ? times.indexOf(previous.time) + 1 : 0;
  const time = times[index];
  if (time === undefined || (previous && index === 0))
    throw new Error("模拟时间无效或已结束");

  const paired = previous?.paired ?? [
    account("抖音", "日常咖啡"),
    account("小红书", "日常咖啡"),
  ];
  const recovery = previous?.recovery ?? [account("抖音", "咖啡手记")];
  return {
    time,
    paired:
      time === retry ? paired : paired.map((item) => updateVideo(item, time)),
    recovery: time > 38 * hour ? recovery : [updateRecovery(recovery[0], time)],
  };
}

export function preview() {
  const frames: Frame[] = [];
  while (frames.length < times.length) frames.push(advance(frames.at(-1)));
  return frames;
}

export function timeline(frames: Frame[], scene: "paired" | "recovery") {
  return frames.filter(({ time }) =>
    scene === "paired" ? time !== retry : time <= 38 * hour,
  );
}
