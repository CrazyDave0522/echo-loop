import {
  examples,
  type Example,
  type Topic,
} from "@/lib/topic-planner/examples";
import { selectTopics } from "@/lib/topic-planner/plan";

export const feedback = {
  counts: {
    label: "仅有数量",
    comments: [],
    reason:
      "评论数不能说明观众在问什么。先用新到的尺寸卡试一道选杯题，回看原帖后再调整。",
  },
  amount: {
    label: "追问用量",
    comments: ["牛奶是多少毫升？字幕没看清。", "咖啡是 30 毫升吗？"],
    reason: "两条都在问用量。原片说过配方，可以试着让观众有更长时间看清数字。",
  },
  method: {
    label: "分享做法",
    comments: ["我也先倒奶，倒快了就混了。", "先放咖啡，牛奶沿杯壁慢慢倒。"],
    reason: "两条都提到倒入速度。下次固定顺序，只改速度，看看分层有没有差别。",
  },
};

export type Feedback = keyof typeof feedback;

const tutorial: Topic = {
  name: "一镜到底",
  question: "从量奶到分层，怎样一镜到底做拿铁？",
  needs: [["pour"], ["recipe"]],
  reason:
    "连续镜头保留了步骤，配方卡可核对用量。这周没拍的一镜到底，下周可以试一次。",
  opening: "先把量杯刻度放大，边说边标，让用量字幕覆盖整段配方口播。",
  publish: {
    抖音: "一镜到底，用量字幕覆盖整段配方口播",
    小红书: "沿用视频，在正文写清用量和步骤",
  },
  observe:
    "两边各自核对首日的用量追问。只有两期评论正文覆盖范围可比时才看追问是否减少。",
};

const speed: Topic = {
  name: "倒入速度",
  question: "倒入顺序不变，快倒和慢倒有什么不同？",
  needs: [["speed"]],
  reason: "有快慢两段对照镜头，配方和倒入顺序相同，可以单独观察速度。",
  opening: "同时播放两段镜头，标出快倒和慢倒。两杯差别不明显也照实展示。",
  publish: {
    抖音: "同步展示两杯，结尾征集做法",
    小红书: "并排标出两种速度，正文补充相同条件",
  },
  observe:
    "分别查看各平台的首日评论正文，核实有没有人描述自己的倒入速度和结果。",
};

const cups = examples.latte.backup!;

const next: Example = {
  label: "下周冰拿铁",
  audience: examples.latte.audience,
  initial: ["sizes", "recipe", "pour", "speed"],
  topics: [cups, tutorial, speed],
  backup: {
    name: "双杯用量",
    question: "两人份冰拿铁，一共需要多少原料？",
    needs: [["recipe"]],
    reason: "按单杯配方换算两人份，一次备齐两杯的原料。",
    opening:
      "并排写出单杯用量和两倍用量。两杯共用牛奶 300 毫升、咖啡 60 毫升。",
    publish: {
      抖音: "在配方卡上逐项演示换算",
      小红书: "做一张双杯备料表",
    },
    observe: "先看两边可见的收藏数，有评论正文再核对是否有人追问其他份量。",
  },
};

export function planNextWeek(source: Feedback, footage: boolean) {
  const first = { counts: cups, amount: tutorial, method: speed }[source];
  const topics = [first, ...next.topics.filter((topic) => topic !== first)];
  const plan = selectTopics(
    { ...next, topics },
    footage ? next.initial : ["sizes", "recipe"],
  );
  return { ...plan, priorityAvailable: plan.topics[0]?.name === first.name };
}
