import { expect, test } from "vitest";
import { examples as drafts, review } from "@/lib/release-review/drafts";
import { examples } from "@/lib/topic-planner/examples";
import {
  adviceFor,
  caption,
  linkedAdvice,
  recipePage,
} from "@/lib/weekly-recap/advice";
import {
  feedback,
  planNextWeek,
  type Feedback,
} from "@/lib/weekly-recap/next-week";
import { recapAt } from "@/lib/weekly-recap/observations";

const week = recapAt();
const advice = adviceFor(week);

test("选题和评估都能回查原依据，不按标题或同一视频合并发布", () => {
  const [pair, subtitle, recipe] = advice;
  expect(pair.original).toBe(examples.latte.topics[0].question);
  expect(recipe.original).toBe(examples.latte.topics[1].question);
  expect(subtitle.basis).toContain("4～7 秒没有用量字幕");
  expect(subtitle.original).toContain("3～7 秒");
  expect(subtitle.basis).toBe(caption.evidence);
  expect(recipePage.evidence).toContain("第 2 张");
  expect(recipePage.evidence).toContain("牛奶 150 毫升、咖啡 30 毫升");
  expect(review(drafts.video.initial)).toMatchObject({
    findings: expect.arrayContaining([caption]),
  });
  expect(review(drafts.gallery.initial)).toMatchObject({
    findings: expect.arrayContaining([recipePage]),
  });
  expect(pair.links.map(({ status, release }) => [status, release.id])).toEqual(
    [
      ["改后采纳", "抖音视频"],
      ["仅推测", "小红书视频"],
    ],
  );
  expect(pair.links[0].detail).toContain("你平时先倒哪一种");
});

test("每条关联都能从作品回到建议，图文确认不改变小红书视频的推测", () => {
  expect(
    week.posts.map((post) =>
      linkedAdvice(advice, post).map(({ item, status }) => [item.name, status]),
    ),
  ).toEqual([
    [
      ["成品对照", "改后采纳"],
      ["延长用量字幕", "未尝试"],
    ],
    [
      ["成品对照", "仅推测"],
      ["延长用量字幕", "未知"],
    ],
    [["单杯用量", "已采纳"]],
  ]);
  for (const item of advice) {
    for (const link of item.links) {
      const reverse = linkedAdvice(advice, link.release);
      expect(reverse).toContainEqual({ item, ...link });
    }
  }
  expect(
    advice.filter((item) => item.skipped).map((item) => item.name),
  ).toEqual(["分步回放", "一镜到底"]);
  expect(advice.find((item) => item.name === "倒入速度")).toMatchObject({
    links: [],
    skipped: undefined,
  });
});

test("回到较早的轮次时不泄露未来的发布、确认或周末补充", () => {
  const first = adviceFor(recapAt("1"));
  expect(first.flatMap((item) => item.links.map((l) => l.release.id))).toEqual([
    "抖音视频",
    "抖音视频",
  ]);
  expect(first.some((item) => item.skipped)).toBe(false);
  const last = adviceFor(recapAt("9"));
  expect(last.find((a) => a.name === "单杯用量")?.links).toEqual([]);
  expect(last.some((item) => item.skipped)).toBe(false);
});

test("相同评论总数下只按可查的内容改变清单，不修改原记录", () => {
  const before = structuredClone(advice);
  expect(feedback.counts.comments).toHaveLength(0);
  expect(feedback.counts.reason).toContain("不能说明");
  const orders: Record<Feedback, string[]> = {
    counts: ["选杯", "一镜到底", "倒入速度"],
    amount: ["一镜到底", "选杯", "倒入速度"],
    method: ["倒入速度", "选杯", "一镜到底"],
  };
  for (const source of Object.keys(orders) as Feedback[]) {
    const complete = planNextWeek(source, true);
    expect(complete.topics.map((t) => t.name)).toEqual(orders[source]);
    expect(complete.priorityAvailable).toBe(true);
    const limited = planNextWeek(source, false);
    expect(limited.priorityAvailable).toBe(source === "counts");
    expect(limited.topics.map((t) => t.name)).toEqual(["选杯", "双杯用量"]);
    expect(limited.topics[1].isBackup).toBe(true);
    expect(limited.topics.flatMap((t) => t.sources)).toEqual([
      "sizes",
      "recipe",
    ]);
    expect(limited.missing).toHaveLength(2);
    expect(planNextWeek(source, true)).toEqual(complete);
  }
  const lesson = planNextWeek("amount", true).topics[0];
  expect(lesson.opening).toContain("覆盖整段配方口播");
  expect(lesson.observe).toContain("正文覆盖范围可比");
  expect(planNextWeek("method", true).topics[0].sources).toEqual(["speed"]);
  expect(adviceFor(recapAt())).toEqual(before);
});
