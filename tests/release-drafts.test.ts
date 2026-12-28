import { expect, test } from "vitest";
import {
  review,
  replaceOpening,
  examples,
  suggestedOpening,
  type Draft,
} from "@/lib/release-review/drafts";

function report(draft: Draft) {
  const result = review(draft);
  if ("error" in result) throw new Error(result.error);
  return result;
}

test("只核对开场原句，给出具体改法。改写后不再提示已补的条件", () => {
  const original = report(examples.copy.initial);
  const issue = original.findings[0];
  expect(issue.evidence).toContain("两杯拿铁为什么不一样？");
  expect(issue.evidence).not.toContain("看完就知道");
  expect(issue.evidence).toContain("两杯配方相同");
  expect(issue.evidence).toContain("比较倒入顺序");
  expect(issue.suggestion).toContain("配方一样，先倒奶还是先倒咖啡？");
  const changed = report({
    kind: "copy",
    text: replaceOpening(original.summary),
  });
  expect(changed.summary).toBe(suggestedOpening + "看完就知道。");
  expect(replaceOpening("第一行\n第二行")).toBe(suggestedOpening + "\n第二行");
  expect(changed.findings[0].kind).toBe("note");
  expect(changed.findings[0].suggestion).toBeUndefined();
  expect(original.summary).toEqual(examples.copy.initial.text);
});

test("文案保留原句与后文，局部补充只提示剩余条件，不补造视频证据", () => {
  for (const [text, missing, present] of [
    ["先倒牛奶还是咖啡？两杯用同一份配方。", "两杯配方相同", "比较倒入顺序"],
    ["相同的配方\n先倒奶还是先倒咖啡？", "比较倒入顺序", "两杯配方相同"],
  ]) {
    const { summary, findings } = report({ kind: "copy", text });
    expect(summary).toEqual(text);
    expect(findings[0].evidence).toContain(missing);
    expect(findings[0].evidence).not.toContain(present);
    expect(JSON.stringify(findings)).not.toMatch(
      /语速|字幕|播放量|口播|第 \d 张|口感/,
    );
  }
  expect(review({ kind: "copy", text: "  \n  " })).toHaveProperty("error");
});

test("图文报告跟随配方页，数字和单位只来自这版可用内页", () => {
  for (const [layout, position] of [
    ["original", 2],
    ["swapped", 3],
  ] as const) {
    const entry = report({ kind: "gallery", layout }).findings[0];
    expect(entry.title).toContain(`第 ${position} 张`);
    expect(entry.evidence).toContain("每杯牛奶 150 毫升、咖啡 30 毫升");
    expect(entry.evidence).toContain("正文只引导读者往后翻，没有列出用量");
    expect(entry.suggestion).toContain(`第 ${position} 张`);
  }
  const partial = report({ kind: "gallery", layout: "cover" });
  expect(partial.findings[0].title).toContain("缺少配方内页");
  expect(JSON.stringify(partial)).not.toMatch(
    /150|30|毫升|第 \d 张|口播|语速|字幕/,
  );
});
