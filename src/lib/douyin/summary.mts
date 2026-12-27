import { object, pageSize, ProbeError } from "./protocol.mts";

type Item = Record<string, unknown>;

function normalize(key: string) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

function find(item: Item, names: string[]) {
  return Object.entries(item).find(([key]) =>
    names.includes(normalize(key)),
  )?.[1];
}

function list(data: Item) {
  const candidates = [
    "aweme_list",
    "item_list",
    "items",
    "list",
    "publish_list",
    "video_list",
    "videos",
  ];
  const records = find(data, candidates);
  if (!Array.isArray(records))
    throw new ProbeError("无法识别本人作品列表结构，不能判断是否有作品。");
  if (records.length > pageSize)
    throw new ProbeError("返回数量超出约定，未处理作品。");
  return records.map(object);
}

const metrics = {
  点赞: ["digg_count", "like_count"],
  评论: ["comment_count"],
  收藏: ["collect_count", "favorite_count"],
  分享: ["share_count"],
  播放: ["play_count", "view_count"],
};

function numeric(value: unknown) {
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return typeof value === "number" ? value : NaN;
}

function milliseconds(value: unknown) {
  const number = numeric(value);
  if (!Number.isSafeInteger(number)) return;
  if (number >= 1e9 && number < 1e10) return number * 1000;
  if (number >= 1e12 && number < 1e13) return number;
}

function hasId(item: Item) {
  const id = find(item, ["aweme_id", "item_id", "video_id"]);
  return typeof id === "string"
    ? id.trim().length > 0
    : Number.isSafeInteger(id) && Number(id) > 0;
}

export function summarize(
  data: Item,
  owner: string,
  start: number,
  end: number,
) {
  const payload = data.data == null ? data : object(data.data);
  if (data.submitted === false || payload.submitted === false)
    throw new ProbeError("只收到预览，没有实际查询结果。");
  const records = list(payload);
  for (const item of [data, payload, ...records]) {
    const id = find(item, ["open_id"]);
    if (id !== undefined && id !== owner)
      throw new ProbeError("返回的账号不一致，未汇总作品。");
  }
  if (!records.length)
    return "本次查询返回空列表，无法判断历史作品或字段可用性。";
  const times = records.map((row) =>
    milliseconds(find(row, ["create_time", "publish_time"])),
  );
  if (
    times.some((time) => time !== undefined && (time < start || time >= end))
  ) {
    throw new ProbeError("发布时间超出约定范围，未汇总作品。");
  }

  // 只汇总已识别字段的覆盖数。未知键、原始计数、标识、正文和链接不进入报告。
  const coverage = [
    "作品标识 " + records.filter(hasId).length,
    "发布时间 " + times.filter((time) => time !== undefined).length,
    "统计截止时间 " +
      records.filter(
        (row) =>
          milliseconds(find(row, ["statistics_time", "stat_end_time"])) !==
          undefined,
      ).length,
  ];
  for (const [label, keys] of Object.entries(metrics)) {
    const counts = records
      .map((row) => {
        const stats = find(row, ["statistics", "stats", "statistic"]);
        const nested = stats == null ? undefined : find(object(stats), keys);
        return numeric(nested ?? find(row, keys));
      })
      .filter((count) => Number.isSafeInteger(count) && count >= 0);
    coverage.push(
      label +
        " " +
        counts.length +
        "（零值 " +
        counts.filter((value) => value === 0).length +
        "）",
    );
  }
  return (
    "本页 " +
    records.length +
    " 条作品。以下为识别到各字段的作品数，未识别不代表平台不提供。\n" +
    coverage.join("，")
  );
}
