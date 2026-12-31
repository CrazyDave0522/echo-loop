import { expect, test } from "vitest";
import { clock, hour } from "@/lib/monitoring-demo/monitor.mts";
import { preview, timeline } from "@/lib/monitoring-demo/scenarios.mts";
import {
  compareEstimate,
  estimate,
  moments,
  recapAt,
} from "@/lib/weekly-recap/observations";

test("逐轮对照双发回放，不提前带入周末补充的材料", () => {
  const frames = timeline(preview(), "paired");
  expect(moments).toHaveLength(frames.length + 1);
  expect(moments.map((m) => m.label)).not.toContain("周二 06:05");
  frames.forEach((frame, index) => {
    const recap = recapAt(String(index + 1));
    expect(recap.moment.label).toBe(clock(frame.time));
    expect(recap.weekend).toBe(false);
    expect(recap.assets).toBe(1);
    expect(recap.posts.map((p) => p.work)).toEqual(
      frame.paired.flatMap((account) => account.works),
    );
    for (const post of recap.posts) {
      expect(post.totals.点赞).toBeNull();
      expect(post.totals.收藏).toBeNull();
      expect(post.day?.comments).toBe(
        post.platform === "抖音"
          ? index >= 6
            ? 42
            : undefined
          : index >= 7
            ? 30
            : undefined,
      );
    }
  });
});

test("未发布、明确为零、缺截止时间和请求失败都不能算作首日", () => {
  const first = recapAt("1");
  expect(first.posts).toHaveLength(1);
  expect(first.posts[0].recent?.comments).toBe(0);
  expect(first.posts[0].totals.评论).toBeNull();
  expect(first.posts[0].comparison).toBeNull();
  expect(recapAt("3").posts[1].recent?.shares).toBeNull();
  const unknown = recapAt("4").posts[1];
  expect(unknown.recent).toMatchObject({ through: null, comments: 6 });
  expect(unknown.latest?.comments).toBe(2);
  const stopped = recapAt("5").posts;
  expect(stopped.map((p) => p.status)).toEqual(["permission", "timeout"]);
  expect(stopped.map((p) => p.recent?.comments)).toEqual([18, 6]);
  expect(recapAt("6").posts[0].status).toBe("paused");
});

test("20 小时不作首日，迟到的 22 小时记录和更晚的下降不改变原判断", () => {
  const [video, note] = recapAt("7").posts;
  expect(video.day).toMatchObject({
    comments: 42,
    shares: 17,
    checkedAt: 38 * hour + 1,
    through: 36 * hour,
  });
  expect(video.forecast).toBe(estimate);
  expect(video.comparison).toBe("落在预估区间内");
  expect(note.recent).toMatchObject({ through: 38 * hour, comments: 12 });
  expect(note.day).toBeUndefined();
  expect(note.forecast).toBeNull();
  const late = recapAt("8").posts;
  expect(late[0].recent?.comments).toBe(30);
  expect(late[0].latest?.comments).toBe(42);
  expect(late[1].comparison).toBeNull();
  expect(late[1].day?.comments).toBe(30);
  const end = recapAt("9").posts;
  expect(end.map((p) => p.latest?.comments)).toEqual([41, 29]);
  expect(end.map((p) => p.totals.评论)).toEqual([42, 30]);
});

test("预估只按事先给定的上下限计算偏差", () => {
  expect(compareEstimate(0)).toBe("低于下限 25 条");
  expect(compareEstimate(25)).toBe("落在预估区间内");
  expect(compareEstimate(45)).toBe("落在预估区间内");
  expect(compareEstimate(51)).toBe("高于上限 6 条");
});

test("两份成品三次发布，图文只在小红书有记录，不借用视频的参照和预估", () => {
  const recap = recapAt();
  expect(recap.weekend).toBe(true);
  expect(recap.assets).toBe(2);
  expect(recap.posts.map((p) => p.id)).toEqual([
    "抖音视频",
    "小红书视频",
    "小红书图文",
  ]);
  const [video, note, card] = recap.posts;
  expect(video.totals).toEqual({ 点赞: 260, 评论: 42, 收藏: 12, 分享: 17 });
  expect(note.totals).toEqual({ 点赞: 50, 评论: 30, 收藏: 20, 分享: 8 });
  expect(video.typical?.评论).toBe(20);
  expect(note.typical?.评论).toBe(10);
  expect(card.totals).toEqual({ 点赞: null, 评论: 0, 收藏: 6, 分享: null });
  expect(clock(card.work.publishedAt)).toBe("周三 12:00");
  expect(clock(card.day!.through!)).toBe("周四 12:00");
  expect(card.typical).toBeNull();
  expect(card.comparison).toBeNull();
  expect(card.forecast).toBeNull();
});

test("无效轮次回到明确标注的周末样例", () => {
  for (const key of ["", "-1", "1.0", "10", "7x", "__proto__"])
    expect(recapAt(key).moment.key).toBe("weekend");
});
