export const materials = {
  pair: "两杯成品对照图",
  recipe: "单杯配方卡",
  pour: "倒奶到分层的连续镜头",
  speed: "快倒和慢倒的对照镜头",
  sizes: "选杯尺寸卡",
  cover: "配方卡（换封面）",
  temperature: "水温选择卡",
  gear: "外出器具平铺照",
  flow: "室内控水练习录像",
  halves: "甲图 · 二等分",
  thirds: "乙图 · 三等分",
};

export type Material = keyof typeof materials;
export const platforms = ["抖音", "小红书"] as const;
export type Platform = (typeof platforms)[number];

export type Topic = {
  name: string;
  question: string;
  // 每组至少有一个可展示的版本，所有组都满足时才能做这道题。
  needs: Material[][];
  event?: string;
  reason: string;
  opening: string;
  reference?: { source: string; opening: string };
  publish: Record<Platform, string>;
  observe: string;
};

export type Example = {
  label: string;
  audience: string;
  initial: Material[];
  extra?: Material[];
  topics: Topic[];
  backup?: Topic;
};

const latte: Example = {
  label: "冰拿铁",
  audience: "第一次在家做冰拿铁的人",
  initial: ["pair", "recipe", "pour"],
  extra: ["sizes", "cover"],
  topics: [
    {
      name: "成品对照",
      question: "先倒奶还是先倒咖啡，成品有区别吗？",
      needs: [["pair"]],
      event: "周末双杯对照",
      reason: "两杯都标了倒入顺序，可以直接对照最后的样子。",
      opening:
        "把两杯并排放大，先让观众找差别，再揭晓顺序。差别不明显也如实展示。",
      publish: {
        抖音: "同屏展示两杯，揭晓顺序",
        小红书: "并排放图，标出先倒的原料",
      },
      observe:
        "分别记录两边首日评论数。能读到正文时，再看有没有人分享自己的做法。",
    },
    {
      name: "单杯用量",
      question: "一杯冰拿铁要用多少牛奶和咖啡？",
      needs: [["recipe", "cover"]],
      event: "周三配方答疑",
      reason: "配方卡列出了每杯用量，新手拿量杯就能照着做。",
      opening:
        "先问“一人份怎么量？”，再把牛奶 150 毫升、咖啡 30 毫升和单位一起放大。",
      publish: {
        抖音: "逐项圈出两种原料的用量",
        小红书: "单独放一页配方，方便保存",
      },
      observe:
        "先记录两个账号各自的评论数。有评论正文时再核对是否有人追问用量。",
    },
    {
      name: "分步回放",
      question: "从倒奶到分层，怎么跟着做一遍？",
      needs: [["pour"]],
      event: "周五跟做课",
      reason: "连续镜头保留了动作先后，可以放慢关键步骤。",
      opening: "从第一次倒奶开始，连续播到分层出现，再放慢转折处并标出下一步。",
      publish: {
        抖音: "慢放倒入动作，逐步标注",
        小红书: "沿用慢放视频，正文补步骤",
      },
      observe: "记录首日评论数。能看正文时，核对哪些步骤仍有人问下一步怎么做。",
    },
  ],
  backup: {
    name: "选杯",
    question: "做一杯冰拿铁，该选多大的杯子？",
    needs: [["sizes"]],
    reason: "尺寸卡能帮新手对照手边的杯子，独立解决选杯问题。",
    opening: "先问“家里这只杯子够用吗？”，再沿着卡上的标记说明怎样量杯子。",
    publish: { 抖音: "放大卡片上的尺寸标记", 小红书: "整张尺寸卡配测量说明" },
    observe: "先看可见的收藏数，有评论正文再核对大家还缺哪项尺寸信息。",
  },
};

const brew: Example = {
  label: "手冲咖啡",
  audience: "刚开始练习手冲咖啡的人",
  initial: ["temperature", "gear", "flow"],
  topics: [
    {
      name: "水温",
      question: "手冲咖啡的水温怎么选？",
      needs: [["temperature"]],
      event: "周一水温答疑",
      reason: "选择卡能帮新手判断水烧开后要不要等一等。",
      opening: "先问“刚烧开的水能直接冲吗？”，再沿着选择卡逐项对照。",
      publish: {
        抖音: "按问题逐项揭开选择卡",
        小红书: "展示整张卡，补上查找方法",
      },
      observe: "记录可见的收藏数。有评论正文时，看观众在哪个选择上拿不准。",
    },
    {
      name: "出门器具",
      question: "出门手冲要带哪些器具？",
      needs: [["gear"]],
      event: "周末外拍",
      reason: "平铺照拍到了出门要带的器具，出发前可以逐件核对。",
      opening:
        "先给出完整平铺照，问“你出门最容易漏带哪一件？”，再按使用顺序圈出器具。",
      publish: {
        抖音: "逐件高亮平铺照中的器具",
        小红书: "配一份出发前的打包清单",
      },
      observe: "记录可见的收藏数和评论数。有正文再看观众还想补上哪些器具。",
    },
    {
      name: "控水",
      question: "在家怎样练习控水？",
      needs: [["flow"]],
      event: "周中室内控水课",
      reason: "室内练习录像能让观众跟着看水柱的变化。",
      opening:
        "先问“壶一抬，水柱就散了怎么办？”，再回放录像中能看清水柱的一段。",
      publish: {
        抖音: "循环播放一段控水练习",
        小红书: "标出可跟练的片段和观察点",
      },
      observe: "按平台记录评论数。有正文再查大家在跟练哪个动作时遇到困难。",
    },
  ],
};

const figures: Material[][] = [["halves"], ["thirds"]];

const lesson: Example = {
  label: "数学课件",
  audience: "准备讲解分数的老师",
  initial: ["halves", "thirds"],
  topics: [
    {
      name: "比较大小",
      question: "为什么二分之一比三分之一大？",
      needs: figures,
      event: "周一分数比较课",
      reason: "两个长方形一样大，各涂一份，可以直接比较涂色面积。",
      opening: "并排放两张图，先确认两个整体一样大，再沿分割线比较涂色面积。",
      reference: {
        source: "虚构同行短片，仅借鉴先猜再讲的方式",
        opening:
          "先请老师猜哪块涂色面积更大，再对照两个等大长方形的分割线揭晓答案。",
      },
      publish: {
        抖音: "并排录屏，保留分割线",
        小红书: "两图并列，解释等大条件",
      },
      observe:
        "先记首周可见的评论数。有正文再看是否有人追问两个整体为什么要一样大。",
    },
    {
      name: "认识分母",
      question: "分数线下面的数字从哪里来？",
      needs: figures,
      event: "周三分母练习",
      reason: "两图的分割线分别把整体平均分成两份和三份。",
      opening: "先问“分母要数涂色块吗？”，再让观众分别数出两图的全部等份。",
      publish: {
        抖音: "沿分割线数出全部等份",
        小红书: "原图旁列出总份数和分母",
      },
      observe: "记录首周评论数。能读到正文时再看有没有人混淆总份数和涂色份数。",
    },
    {
      name: "认识分子",
      question: "两张图分法不同，为什么分子都是一？",
      needs: figures,
      event: "周五分子复习",
      reason: "两图各涂了一份，可以把分子和涂色份数对应起来。",
      opening: "请观众分别指出涂色部分，数完再写出分数线上面的数字。",
      publish: {
        抖音: "依次圈出两图的涂色部分",
        小红书: "图旁标注涂色份数和分子",
      },
      observe: "记录首周评论数。有正文再查是否有人追问分子的含义。",
    },
  ],
};

export const examples = { latte, brew, lesson };
export type ExampleId = keyof typeof examples;
