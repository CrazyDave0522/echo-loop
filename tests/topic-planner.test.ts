import { expect, test } from "vitest";
import {
  examples,
  materials,
  type Example,
  type Material,
} from "@/lib/topic-planner/examples";
import { openingFor, schedule, selectTopics } from "@/lib/topic-planner/plan";

const { latte, brew, lesson } = examples;

function combinations(example: Example) {
  const ids = [...example.initial, ...(example.extra ?? [])];
  return Array.from({ length: 2 ** ids.length }, (_, mask) =>
    ids.filter((_, i) => mask & (1 << i)),
  );
}

test("连续镜头不可用时保留配方和成品，备选只能补位", () => {
  const remaining: Material[] = ["pair", "recipe"];
  const plan = selectTopics(latte, remaining);
  expect(plan.topics.map((t) => t.name)).toEqual(["成品对照", "单杯用量"]);
  expect(plan.deferred).toEqual(["分步回放"]);
  expect(plan.missing).toEqual(["倒奶到分层的连续镜头"]);

  const next = selectTopics(latte, [...remaining, "sizes"]);
  expect(next.topics).toHaveLength(3);
  expect(next.topics.at(-1)).toMatchObject({
    name: "选杯",
    isBackup: true,
    sources: ["sizes"],
  });
  expect(next.missing).toEqual(plan.missing);
  const restored = selectTopics(latte, [...latte.initial, "sizes"]);
  expect(restored.topics.map((t) => t.name)).toEqual([
    "成品对照",
    "单杯用量",
    "分步回放",
  ]);
  expect(restored.deferred).toEqual([]);
  expect(restored.standby).toBe("选杯");
  expect(next.standby).toBeNull();
});

test("两版配方卡不重复计数，原卡不可用时引用换封面的版本", () => {
  const both = selectTopics(latte, ["cover", "recipe"]);
  expect(both.topics).toHaveLength(1);
  expect(both.topics[0]).toMatchObject({
    sources: ["recipe"],
    hasOtherVersion: true,
  });
  expect(selectTopics(latte, ["cover"]).topics[0]).toMatchObject({
    name: "单杯用量",
    sources: ["cover"],
    hasOtherVersion: false,
  });
});

test("课件需要两张共用图，缺一张就撤下三题，缺项只提示一次", () => {
  for (const available of combinations(lesson)) {
    const plan = selectTopics(lesson, available);
    expect(plan.topics).toHaveLength(available.length === 2 ? 3 : 0);
    expect(plan.missing).toEqual(
      lesson.initial
        .filter((id) => !available.includes(id))
        .map((id) => materials[id]),
    );
    expect(plan.deferred).toHaveLength(3 - plan.topics.length);
  }
});

test("所有素材组合只列可用依据，不靠换版或借用其他样例补题", () => {
  for (const example of [latte, brew, lesson]) {
    for (const available of combinations(example)) {
      const { topics } = selectTopics(example, available);
      expect(new Set(topics.map((t) => t.name)).size).toBe(topics.length);
      for (const topic of topics) {
        expect(topic.sources.length).toBeGreaterThan(0);
        expect(topic.sources.every((id) => available.includes(id))).toBe(true);
      }
      if (example === latte) {
        const primary =
          Number(available.includes("pair")) +
          Number(available.includes("recipe") || available.includes("cover")) +
          Number(available.includes("pour"));
        expect(topics).toHaveLength(
          Math.min(3, primary + Number(available.includes("sizes"))),
        );
      }
    }
    expect(selectTopics(example, []).topics).toEqual([]);
    expect(selectTopics(example, example.initial).topics).toHaveLength(3);
  }
});

test("两边独立排序，取消外拍只恢复抖音，素材缺失时不补造器具题", () => {
  const { topics } = selectTopics(brew, brew.initial);
  const [temperature, gear, flow] = topics;
  const calendar = { 抖音: "周末外拍", 小红书: "周中室内控水课" };
  expect(schedule(topics, calendar)).toEqual({
    抖音: [gear, temperature, flow],
    小红书: [flow, temperature, gear],
  });
  expect(schedule(topics, { ...calendar, 抖音: "" })).toEqual({
    抖音: [temperature, gear, flow],
    小红书: [flow, temperature, gear],
  });
  const reduced = selectTopics(brew, ["temperature", "flow"]);
  expect(schedule(reduced.topics, calendar)).toEqual({
    抖音: [temperature, flow],
    小红书: [flow, temperature],
  });
  expect(schedule(topics, calendar).抖音[0]).toBe(gear);
});

test("手冲的 8 种素材组合和两边各 4 种安排共用同一批问题", () => {
  const orders = {
    "": ["水温", "出门器具", "控水"],
    周一水温答疑: ["水温", "出门器具", "控水"],
    周末外拍: ["出门器具", "水温", "控水"],
    周中室内控水课: ["控水", "水温", "出门器具"],
  };
  const needs: Record<string, Material> = {
    水温: "temperature",
    出门器具: "gear",
    控水: "flow",
  };
  for (const available of combinations(brew)) {
    const { topics } = selectTopics(brew, available);
    const supported = (name: string) => available.includes(needs[name]);
    for (const [left, leftNames] of Object.entries(orders)) {
      for (const [right, rightNames] of Object.entries(orders)) {
        const byAccount = schedule(topics, { 抖音: left, 小红书: right });
        expect(byAccount.抖音.map((t) => t.name)).toEqual(
          leftNames.filter(supported),
        );
        expect(byAccount.小红书.map((t) => t.name)).toEqual(
          rightNames.filter(supported),
        );
      }
    }
    expect(topics.map((t) => t.name)).toEqual(orders[""].filter(supported));
  }
});

test("讲法只用于抖音首发比较题，撤回后恢复自己的开场", () => {
  const [comparison, ...others] = selectTopics(lesson, lesson.initial).topics;
  const original = openingFor(comparison, "抖音", false);
  expect(original.source).toBeNull();
  expect(original.opening).toContain("一样大");
  const withReference = openingFor(comparison, "抖音", true);
  expect(withReference.source).toContain("虚构同行");
  expect(withReference.opening).toContain("猜");
  expect(comparison.sources).toEqual(["halves", "thirds"]);
  expect(openingFor(comparison, "小红书", true)).toEqual(original);
  expect(openingFor(comparison, "抖音", false)).toEqual(original);
  for (const topic of others) {
    expect(openingFor(topic, "抖音", true)).toEqual(
      openingFor(topic, "抖音", false),
    );
  }
});
