import { examples as drafts, review } from "@/lib/release-review/drafts";
import { examples } from "@/lib/topic-planner/examples";
import type { Post, PostId, Recap } from "./observations";

// 固定样例中，送评稿与发布版的配方段和图序已经逐一核对。
function findingFor(scene: "video" | "gallery") {
  const report = review(drafts[scene].initial);
  if ("error" in report) throw new Error(report.error);
  const check = scene === "video" ? "caption-coverage" : "recipe-location";
  const result = report.findings.find((item) => item.check === check);
  if (!result?.suggestion) throw new Error("找不到对应的送评建议");
  return { ...result, suggestion: result.suggestion };
}

export const caption = findingFor("video");
export const recipePage = findingFor("gallery");

type Adoption = {
  post: PostId;
  status: "改后采纳" | "已采纳" | "仅推测" | "未尝试" | "未知";
  detail: string;
};

type Suggestion = {
  name: string;
  when: string;
  original: string;
  basis: string;
  uses: Adoption[];
  skipped?: string;
};

function latteTopic(name: string) {
  const topic = examples.latte.topics.find((item) => item.name === name);
  if (!topic) throw new Error("找不到对应的拿铁选题");
  return topic;
}

const pair = latteTopic("成品对照");
const recipe = latteTopic("单杯用量");
const steps = latteTopic("分步回放");

const suggestions: Suggestion[] = [
  {
    name: pair.name,
    when: "上周五 · 本周选题",
    original: pair.question,
    basis:
      pair.opening +
      "抖音历史视频「为什么牛奶一倒进去就混了？」首日有 36 条评论，值得再试一次对照。",
    uses: [
      {
        post: "抖音视频",
        status: "改后采纳",
        detail:
          "用户确认用了两杯对照，在最后 3 秒加问“你平时先倒哪一种？”。对照、提问与曝光各自的影响无法分开。",
      },
      {
        post: "小红书视频",
        status: "仅推测",
        detail:
          "成片相同，用户没有确认这一边采用了建议。可对照作品表现，不能评价建议成败。",
      },
    ],
  },
  {
    name: "延长用量字幕",
    when: "周一 10:00 · 发布前评估",
    original: caption.suggestion,
    basis: caption.evidence,
    uses: [
      {
        post: "抖音视频",
        status: "未尝试",
        detail:
          "用户确认这次没改字幕，不能用这条视频的表现评价延长字幕的效果。",
      },
      {
        post: "小红书视频",
        status: "未知",
        detail: "发布版保留了相同的 1 秒字幕，未收到这一边的采纳反馈。",
      },
    ],
  },
  {
    name: recipe.name,
    when: "上周六 · 补充选题",
    original: recipe.question,
    basis: recipe.reason,
    uses: [
      {
        post: "小红书图文",
        status: "已采纳",
        detail:
          "用户只确认了这篇图文。" +
          recipePage.evidence +
          "可比图文不足，先记录表现。",
      },
    ],
  },
  {
    name: steps.name,
    when: "上周六 · 补充选题",
    original: steps.question,
    basis: steps.reason,
    uses: [],
    skipped: "用户确认这周没剪慢放教程。",
  },
  {
    name: "一镜到底",
    when: "上周五 · 本周选题",
    original: "一镜到底做分层拿铁，全程标出用量。",
    basis:
      "抖音历史视频「三步做出分层冰拿铁」首日获赞 360 次、分享 24 次，可以试着把步骤拍得更容易跟做。",
    uses: [],
    skipped: "用户确认这周没拍一镜到底，保留到以后。",
  },
  {
    name: "倒入速度",
    when: "上周五 · 本周选题",
    original: "牛奶倒太快会怎样？",
    basis: "历史视频中出现过分层失败。只改变倒入速度，能单独观察这一项差异。",
    uses: [],
  },
];

export function adviceFor({ posts, weekend }: Recap) {
  return suggestions.map(({ uses, skipped, ...suggestion }) => {
    const links = uses.flatMap(({ post, ...use }) => {
      const release = posts.find((p) => p.id === post);
      return release ? [{ ...use, release }] : [];
    });
    return {
      ...suggestion,
      links,
      skipped: weekend ? skipped : undefined,
    };
  });
}

export type Advice = ReturnType<typeof adviceFor>[number];

export function linkedAdvice(advice: Advice[], post: Post) {
  return advice.flatMap((item) => {
    const link = item.links.find((l) => l.release.id === post.id);
    return link ? [{ item, ...link }] : [];
  });
}
