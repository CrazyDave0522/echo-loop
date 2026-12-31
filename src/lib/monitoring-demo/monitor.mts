// 模拟时钟以周一零点为起点，单位为秒，与运行电脑的时区无关。
export const hour = 3600;
export const overlap = 12 * hour;

export type Publication = {
  id: string;
  title: string;
  publishedAt: number;
};

export type Reading = {
  through: number | null;
  comments: number;
  shares: number | null;
};

export type Sample = Reading & { checkedAt: number };
export type Work = Publication & { samples: Sample[] };

type Failure = "offline" | "permission" | "timeout" | "page";
type Skip = "asleep" | "paused";
export type Account = {
  platform: "抖音" | "小红书";
  name: string;
  works: Work[];
  checkedAt: number | null;
  lastSuccess: number | null;
  completeUntil: number;
  status: "ready" | "success" | "cursor" | Failure | Skip;
};

export function account(platform: Account["platform"], name: string): Account {
  return {
    platform,
    name,
    works: [],
    checkedAt: null,
    lastSuccess: null,
    completeUntil: 0,
    status: "ready",
  };
}

export type Source = {
  list: (
    from: number,
    to: number,
    cursor: string | null,
  ) => { items: Publication[]; next: string | null } | Failure;
  read: (work: Publication) => Reading[];
};

function record(work: Work, checkedAt: number, readings: Reading[]): Work {
  const samples = [...work.samples];
  for (const reading of readings) {
    const duplicate = samples.some(
      (sample) =>
        sample.checkedAt === checkedAt &&
        sample.through === reading.through &&
        sample.comments === reading.comments &&
        sample.shares === reading.shares,
    );
    if (!duplicate) samples.push({ ...reading, checkedAt });
  }
  return { ...work, samples };
}

// 一个账号一次提交。分页不完整时丢弃本轮临时结果，保留上次成功的作品和时间上界。
export function check(
  previous: Account,
  now: number,
  source: Source | Skip,
  until = now,
): Account {
  if (typeof source === "string") return { ...previous, status: source };

  const attempt = { ...previous, checkedAt: now };
  const from = Math.max(0, previous.completeUntil - overlap);
  const works = new Map(previous.works.map((work) => [work.id, work]));
  const seen = new Set<string>();
  let cursor: string | null = null;

  do {
    const page = source.list(from, until, cursor);
    if (typeof page === "string") return { ...attempt, status: page };
    for (const item of page.items) {
      if (
        item.publishedAt >= from &&
        item.publishedAt < until &&
        !works.has(item.id)
      ) {
        works.set(item.id, { ...item, samples: [] });
      }
    }
    cursor = page.next;
    if (cursor !== null) {
      if (seen.has(cursor) || seen.size >= 100)
        return { ...attempt, status: "cursor" };
      seen.add(cursor);
    }
  } while (cursor !== null);

  // 已经不在发现窗口内的旧作品仍须刷新。
  return {
    ...attempt,
    status: "success",
    completeUntil: until,
    lastSuccess: now,
    works: Array.from(works.values(), (work) =>
      record(work, now, source.read(work)),
    ),
  };
}

// 同一时段收到更正时采用后一次检查的值，原记录仍可回看。
export function latestKnown(work: Work) {
  return work.samples.reduce<Sample | undefined>((latest, sample) => {
    if (sample.through === null) return latest;
    if (latest?.through == null || sample.through >= latest.through)
      return sample;
    return latest;
  }, undefined);
}

export function firstDay(work: Work) {
  return work.samples.findLast(
    (sample) => sample.through === work.publishedAt + 24 * hour,
  );
}

export function clock(time: number) {
  const day = "周" + "一二三四五六日"[Math.floor(time / (24 * hour)) % 7];
  const hours = Math.floor(time / hour) % 24;
  const minutes = Math.floor(time / 60) % 60;
  return (
    day +
    " " +
    String(hours).padStart(2, "0") +
    ":" +
    String(minutes).padStart(2, "0")
  );
}
