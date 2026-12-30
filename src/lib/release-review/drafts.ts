import type { Report, ReviewResult } from "./report";
import { originalVideo, reviewVideo, type VideoDraft } from "./video";

export const suggestedOpening = "配方一样，先倒奶还是先倒咖啡？";
const firstSentence = /^[^。！？!?\r\n]*[。！？!?]?/;

export function replaceOpening(text: string) {
  return text.trimStart().replace(firstSentence, suggestedOpening);
}

export const post = "两杯用同一份配方，往后翻看用量和倒入顺序。";
const cover = {
  title: "封面",
  text: "一杯分层拿铁的配方",
  art: "pair",
} as const;
const recipe = {
  title: "配方",
  text: "每杯牛奶 150 毫升、咖啡 30 毫升",
  art: "recipe",
} as const;
const order = {
  title: "倒入顺序",
  text: "先倒奶和先倒咖啡的两杯对照",
  art: "pour",
} as const;

export const galleries = {
  original: { label: "原顺序", pages: [cover, recipe, order] },
  swapped: { label: "交换后两张", pages: [cover, order, recipe] },
  cover: { label: "仅有封面", pages: [cover] },
};

export type CopyDraft = { kind: "copy"; text: string };
export type GalleryDraft = { kind: "gallery"; layout: keyof typeof galleries };
export type Draft = VideoDraft | CopyDraft | GalleryDraft;
export type Scene = Draft["kind"];

export const examples = {
  video: { label: "视频", initial: originalVideo },
  copy: {
    label: "文案",
    initial: { kind: "copy", text: "两杯拿铁为什么不一样？看完就知道。" },
  },
  gallery: { label: "图文", initial: { kind: "gallery", layout: "original" } },
} satisfies Record<Scene, { label: string; initial: Draft }>;

// 只找开头中可以回查的用词，后文提到的条件不能算进开头。
function reviewCopy(draft: CopyDraft): ReviewResult {
  const text = draft.text.trim();
  if (!text) return { error: "请先填写要检查的文案。" };
  const opening = text.match(firstSentence)![0];
  const missing: string[] = [];
  if (!/配方(一样|相同|不变)|同一(份|个)?配方|相同(的)?配方/.test(opening))
    missing.push("两杯配方相同");
  if (!/倒入的?顺序|先倒(牛)?奶.*咖啡|先倒咖啡.*奶/.test(opening))
    missing.push("比较倒入顺序");
  const quote = `开头“${opening}”`;
  return {
    summary: text,
    findings: missing.length
      ? [
          {
            kind: "change",
            title: "把比较条件放在开头",
            evidence: `${quote}没有匹配到“${missing.join("”和“")}”的表述。`,
            suggestion: `可以试试“${suggestedOpening}”`,
          },
        ]
      : [
          {
            kind: "note",
            title: "开头已提到配方和倒入顺序",
            evidence: `${quote}提到了两项条件。请确认描述和这次的拍摄安排相符。`,
          },
        ],
  };
}

function reviewGallery(draft: GalleryDraft): Report {
  const { pages } = galleries[draft.layout];
  const index = pages.findIndex((page) => page === recipe);
  const summary = pages.map((page) => page.title).join(" → ");
  if (index === -1)
    return {
      summary,
      findings: [
        {
          check: "recipe-location",
          kind: "verify",
          title: "缺少配方内页",
          evidence: "只拿到了封面，正文也未列出每杯用量。无法核对数字和单位。",
          suggestion: "请补齐内页，或把核实过的用量写进正文后再检查。",
        },
      ],
    };
  return {
    summary,
    findings: [
      {
        check: "recipe-location",
        kind: "note",
        title: `用量在第 ${index + 1} 张图`,
        evidence: `第 ${index + 1} 张写着“${recipe.text}”。正文只引导读者往后翻，没有列出用量。`,
        suggestion: `可以在正文注明“每杯用量见第 ${index + 1} 张”，让读者直接找到配方。`,
      },
    ],
  };
}

export function review(draft: Draft): ReviewResult {
  switch (draft.kind) {
    case "video":
      return reviewVideo(draft);
    case "copy":
      return reviewCopy(draft);
    case "gallery":
      return reviewGallery(draft);
  }
}
