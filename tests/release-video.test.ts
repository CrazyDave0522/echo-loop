import { expect, test } from "vitest";
import {
  captionInterval,
  coverage,
  originalVideo,
  reviewVideo,
  speech,
  type VideoDraft,
} from "@/lib/release-review/video";

function review(changes: Partial<VideoDraft> = {}) {
  const result = reviewVideo({ ...originalVideo, ...changes });
  if ("error" in result) throw new Error(result.error);
  return result.findings;
}

test("逐帧核对 15 秒样片中每一种字幕时段的重叠和缺口", () => {
  let checked = 0;
  const missed = [];
  for (let start = 0; start < 150; start++) {
    for (let end = start + 1; end <= 150; end++) {
      const interval = captionInterval({
        ...originalVideo,
        start: String(start / 10),
        end: String(end / 10),
      });
      if (!interval) throw new Error(`未识别第 ${start} 到 ${end} 帧`);
      const { frames, gaps } = coverage(speech, interval);
      let visible = 0;
      for (let frame = 30; frame < 70; frame++) {
        const displayed = frame >= start && frame < end;
        if (displayed) visible++;
        const matches = gaps.filter((g) => g.start <= frame && frame < g.end);
        if (matches.length !== (displayed ? 0 : 1)) {
          missed.push({ start, end, frame });
          break;
        }
      }
      if (
        visible !== frames ||
        gaps.some((g) => g.start < 30 || g.end > 70 || g.start >= g.end)
      )
        missed.push({ start, end, frames });
      checked++;
    }
  }
  expect(missed).toEqual([]);
  expect(checked).toBe(11325);
});

test("覆盖不按字幕总时长算，能定位左右两段、边界相接和不足一秒的缺口", () => {
  expect(coverage(speech, { start: 35, end: 52 })).toEqual({
    frames: 17,
    gaps: [
      { start: 30, end: 35 },
      { start: 52, end: 70 },
    ],
  });
  for (const interval of [
    { start: 0, end: 30 },
    { start: 70, end: 150 },
  ]) {
    expect(coverage(speech, interval)).toEqual({
      frames: 0,
      gaps: [{ start: 30, end: 70 }],
    });
  }
  expect(review({ start: "2", end: "6" })[0]).toMatchObject({
    title: "4 秒口播中，字幕只覆盖了 3 秒",
    evidence: expect.stringContaining("6～7 秒没有用量字幕"),
  });
  expect(review({ start: "4.1", end: "6.9" })[0].evidence).toContain(
    "3～4.1 秒、6.9～7 秒",
  );
  expect(review({ start: "7", end: "9" })[0].title).toContain("没有重叠");
});

test("原版给出具体时段和底色改法，改好后不重复提醒，语速始终按口播计算", () => {
  const original = review();
  expect(original[0].title).toContain("只覆盖了 1 秒");
  expect(original[0].evidence).toContain("字幕在 3～4 秒");
  expect(original[0].evidence).toContain("4～7 秒");
  expect(original[0].suggestion).toContain("3～7 秒");
  expect(
    original.find((f) => f.title.includes("浅底白字"))?.suggestion,
  ).toContain("深色底");
  const fixed = review({ end: "7", darkBacking: true });
  expect(fixed.every((f) => f.kind === "note")).toBe(true);
  expect(fixed.find((f) => f.title.includes("整段"))).toBeDefined();
  for (const set of [original, fixed]) {
    expect(
      set.find((f) => f.title.includes("285 字/分钟"))?.evidence,
    ).toContain("19 字，口播持续 4 秒");
  }
});

test("用量冲突分别指出两个来源、数字和时间，要求核对原配方", () => {
  const conflict = review({ milk: 180 }).find((f) => f.kind === "verify")!;
  expect(conflict.evidence).toContain("字幕（3～4 秒）写牛奶 180 毫升");
  expect(conflict.evidence).toContain("口播（3～7 秒）说牛奶 150 毫升");
  expect(conflict.suggestion).toContain("核对这版的原配方");
  expect(conflict.suggestion).not.toMatch(/150|180/);
});

test("音乐和未取得音轨分别说明，保留可查字幕，不能补出口播证据", () => {
  for (const audio of ["music", "missing"] as const) {
    const findings = review({ audio, milk: 180 });
    const text = JSON.stringify(findings);
    expect(text).toContain(
      audio === "missing" ? "无法判断原片是否有口播" : "未检测到口播",
    );
    expect(text).not.toContain(
      audio === "missing" ? "未检测到口播" : "未取得音轨",
    );
    expect(text).toContain("3～4 秒显示牛奶 180 毫升、咖啡 30 毫升");
    expect(text).toContain("浅底白字");
    expect(text).not.toMatch(/150 毫升|字\/分钟|一致|覆盖|3～7 秒|一百五十/);
  }
});

test("空白、越界、倒置和非整帧输入都不生成报告", () => {
  for (const [start, end] of [
    ["", "4"],
    [" ", "5"],
    ["3", ""],
    ["-1", "0"],
    ["3", "15.1"],
    ["7", "3"],
    ["4", "4"],
    ["3.05", "4"],
    ["3e0", "7"],
    ["3.00000000000000001", "4"],
  ]) {
    expect(reviewVideo({ ...originalVideo, start, end })).toHaveProperty(
      "error",
    );
  }
  expect(
    captionInterval({ ...originalVideo, start: ".5", end: "15.0" }),
  ).toEqual({ start: 5, end: 150 });
});
