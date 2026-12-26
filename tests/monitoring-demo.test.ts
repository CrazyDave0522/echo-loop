import { describe, expect, test, vi } from "vitest";
import {
  account,
  check,
  firstDay,
  hour,
  latestKnown,
  type Source,
} from "@/lib/monitoring-demo/monitor.mts";
import { preview, timeline } from "@/lib/monitoring-demo/scenarios.mts";

const post = { id: "9007199254740992", title: "咖啡", publishedAt: 0 };
const initial = account("抖音", "日常咖啡");

describe("发现与刷新", () => {
  test("短页仍翻页，账号内按原始标识去重，时间上界留给下轮", () => {
    const sameTitle = { ...post, id: "9007199254740993" };
    const boundary = { ...post, id: "3", publishedAt: hour };
    const source: Source = {
      list: (_, __, cursor) =>
        cursor === null
          ? { items: [post], next: "2" }
          : { items: [post, sameTitle, boundary], next: null },
      read: vi.fn(() => []),
    };
    const first = check(initial, hour, source);
    expect(first.works.map((work) => work.id)).toEqual([post.id, sameTitle.id]);
    expect(source.read).toHaveBeenCalledTimes(2);
    expect(check(first, 2 * hour, source).works).toHaveLength(3);
    expect(initial.works).toEqual([]);
  });

  test("游标循环时终止本轮，不提交前页或刷新作品", () => {
    const list = vi.fn<Source["list"]>((_, __, cursor) => ({
      items: [post],
      next: cursor === "one" ? "two" : "one",
    }));
    const read = vi.fn(() => []);
    expect(check(initial, hour, { list, read })).toMatchObject({
      status: "cursor",
      completeUntil: 0,
      works: [],
      lastSuccess: null,
      checkedAt: hour,
    });
    expect(list).toHaveBeenCalledTimes(3);
    expect(read).not.toHaveBeenCalled();
  });

  test("重叠 12 小时，窗口外的旧作品单独刷新，同一时段的后来更正可追溯", () => {
    const original = { comments: 42, shares: 5, through: 24 * hour };
    const first = check(initial, 25 * hour, {
      list: () => ({ items: [post], next: null }),
      read: () => [original, original],
    });
    const list = vi.fn(() => ({ items: [], next: null }));
    const second = check(first, 26 * hour, {
      list,
      read: () => [{ ...original, comments: 39 }],
    });
    expect(list).toHaveBeenCalledWith(13 * hour, 26 * hour, null);
    expect(second.works[0].samples.map((s) => s.comments)).toEqual([42, 39]);
    expect(firstDay(first.works[0])?.comments).toBe(42);
    expect(firstDay(second.works[0])?.comments).toBe(39);
    expect(latestKnown(second.works[0])?.comments).toBe(39);
  });
});

const frames = preview();
const paired = timeline(frames, "paired").map((frame) => frame.paired);
const recovery = timeline(frames, "recovery").map((frame) => frame.recovery[0]);

describe("错时双发", () => {
  test("同名账号与相同作品标识各自记录，区分零、未发布、缺项和未知时段", () => {
    expect(paired).toHaveLength(9);
    expect(paired[0][1].works).toHaveLength(0);
    expect(paired[0][0].works[0].samples[0].comments).toBe(0);
    expect(paired[1][1].works[0].samples[0].comments).toBe(0);
    expect(paired[2][1].works[0].samples.at(-1)?.shares).toBeNull();
    expect(paired[5][1].works[0].samples.at(-1)).toMatchObject({
      comments: 8,
      through: null,
    });
    expect(firstDay(paired[5][1].works[0])).toBeUndefined();
  });

  test("权限暂停不重发，超时不落数，恢复后各算各的首日", () => {
    expect(paired[4].map((a) => a.status)).toEqual(["permission", "timeout"]);
    for (const index of [0, 1])
      expect(paired[4][index].works).toEqual(paired[3][index].works);
    expect(paired[5][0]).toMatchObject({
      status: "paused",
      checkedAt: paired[4][0].checkedAt,
    });
    expect(paired[5][0].works[0].samples.at(-1)?.comments).toBe(18);
    expect(firstDay(paired[6][0].works[0])).toMatchObject({
      checkedAt: 38 * hour + 1,
      through: 36 * hour,
      comments: 42,
    });
    expect(firstDay(paired[6][1].works[0])).toBeUndefined();
    expect(firstDay(paired[7][1].works[0])?.comments).toBe(30);
  });

  test("迟到旧数据不覆盖新时段，允许下降，重复响应只记一次", () => {
    const late = paired[7][0].works[0];
    expect(late.samples.at(-1)?.comments).toBe(30);
    expect(latestKnown(late)?.comments).toBe(42);
    const works = paired[8].map((a) => a.works[0]);
    expect(works.flatMap((w) => w.samples)).toHaveLength(14);
    expect(works.map((w) => latestKnown(w)?.comments)).toEqual([41, 29]);
    expect(works.map((w) => firstDay(w)?.comments)).toEqual([42, 30]);
  });
});

describe("离线补查", () => {
  test("断网、暂停、第二页失败都不推进进度，不补造观察", () => {
    expect(recovery.slice(1, 5).map((a) => a.status)).toEqual([
      "offline",
      "asleep",
      "asleep",
      "page",
    ]);
    for (const a of recovery.slice(1, 5)) {
      expect(a.completeUntil).toBe(14 * hour);
      expect(a.works).toEqual(recovery[0].works);
    }
    expect(recovery[3].checkedAt).toBe(18 * hour);
  });

  test("重试原范围、发现边界和迟到作品，无法反推首日", () => {
    expect(recovery.map((a) => a.works.length)).toEqual([
      1, 1, 1, 1, 1, 4, 5, 6,
    ]);
    expect(recovery[5]).toMatchObject({
      completeUntil: 30 * hour,
      lastSuccess: 30 * hour + 300,
    });
    const { works } = recovery[7];
    expect(works[1].publishedAt).toBe(14 * hour);
    expect(works[4].publishedAt).toBe(30 * hour);
    expect(works[5].publishedAt).toBe(29.5 * hour);
    expect(works[0].samples.map((s) => s.comments)).toEqual([0, 42]);
    expect(firstDay(works[0])).toBeUndefined();
    expect(works[0].samples.at(-1)?.through).toBeNull();
  });
});
