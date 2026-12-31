import type { Finding, ReviewResult } from "./report";

export const framesPerSecond = 10;
export const duration = 15 * framesPerSecond;

// 这组标注已经按读音展开数字。时段从首帧算起，含起点，不含终点。
export const speech = {
  start: 30,
  end: 70,
  words: "两杯各用一百五十毫升牛奶和三十毫升咖啡",
  milk: 150,
  coffee: 30,
};

export const audioLabels = {
  speech: "有配方口播",
  music: "仅有音乐",
  missing: "未取得音轨",
};

export type VideoDraft = {
  kind: "video";
  start: string;
  end: string;
  milk: number;
  darkBacking: boolean;
  audio: keyof typeof audioLabels;
};

export const originalVideo: VideoDraft = {
  kind: "video",
  start: "3",
  end: "4",
  milk: 150,
  darkBacking: false,
  audio: "speech",
};

export type Interval = { start: number; end: number };

function seconds(frames: number) {
  return frames / framesPerSecond;
}

export function timeLabel(range: Interval) {
  return `${seconds(range.start)}～${seconds(range.end)} 秒`;
}

export function captionInterval({ start, end }: VideoDraft): Interval | null {
  // 空字符串不能当作第 0 帧，也不能默默舍入到邻近帧。
  if (![start, end].every((value) => /^(?:\d+|\d*\.\d0*)$/.test(value))) {
    return null;
  }
  const first = Number(start) * framesPerSecond;
  const last = Number(end) * framesPerSecond;
  if (first >= last || last > duration) return null;
  return { start: first, end: last };
}

export function coverage(voice: Interval, caption: Interval) {
  const left = Math.max(voice.start, caption.start);
  const right = Math.min(voice.end, caption.end);
  if (left >= right)
    return { frames: 0, gaps: [{ start: voice.start, end: voice.end }] };
  const gaps: Interval[] = [];
  if (left > voice.start) gaps.push({ start: voice.start, end: left });
  if (right < voice.end) gaps.push({ start: right, end: voice.end });
  return { frames: right - left, gaps };
}

function compareTime(caption: Interval): Finding {
  const { frames, gaps } = coverage(speech, caption);
  const covered = seconds(frames);
  const length = seconds(speech.end - speech.start);
  const evidence = `配方口播在 ${timeLabel(speech)}，字幕在 ${timeLabel(caption)}。`;
  if (!gaps.length)
    return {
      check: "caption-coverage",
      kind: "note",
      title: "字幕已覆盖整段配方口播",
      evidence,
    };
  return {
    check: "caption-coverage",
    kind: "change",
    title: frames
      ? `${length} 秒口播中，字幕只覆盖了 ${covered} 秒`
      : "字幕与配方口播没有重叠",
    evidence: evidence + `${gaps.map(timeLabel).join("、")}没有用量字幕。`,
    suggestion: `把用量字幕调到 ${timeLabel(speech)}，从说出配方开始保留到口播结束。`,
  };
}

function compareAmounts(caption: Interval, milk: number): Finding {
  const evidence = `字幕（${timeLabel(caption)}）写牛奶 ${milk} 毫升，口播（${timeLabel(speech)}）说牛奶 ${speech.milk} 毫升。两处咖啡都是 ${speech.coffee} 毫升。`;
  return milk === speech.milk
    ? { kind: "note", title: "字幕和口播的用量一致", evidence }
    : {
        kind: "verify",
        title: "牛奶用量不一致",
        evidence,
        suggestion: "请先核对这版的原配方，再修改有误的字幕或配音。",
      };
}

export function reviewVideo(draft: VideoDraft): ReviewResult {
  const caption = captionInterval(draft);
  if (!caption)
    return {
      error:
        "请填写 0～15 秒内的起止时间，精确到 0.1 秒，结束时间要晚于开始时间。",
    };
  const color = draft.darkBacking ? "深底白字" : "浅底白字";
  const summary = `字幕 ${timeLabel(caption)} · 牛奶 ${draft.milk} 毫升 · ${color} · ${audioLabels[draft.audio]}`;
  const findings: Finding[] = [];
  if (draft.audio === "speech") {
    findings.push(compareTime(caption), compareAmounts(caption, draft.milk));
    const length = seconds(speech.end - speech.start);
    const count = speech.words.length;
    const rate = Math.round((count / length) * 60);
    findings.push({
      kind: "note",
      title: `配方段约 ${rate} 字/分钟`,
      evidence: `“${speech.words}。”按读音计 ${count} 字，口播持续 ${length} 秒。仅凭语速无法判断观众能否跟上。`,
    });
  } else {
    const missing = draft.audio === "missing";
    findings.push(
      {
        kind: "verify",
        title: missing ? "未取得音轨" : "仅有音乐，未检测到口播",
        evidence: missing
          ? "这版没有提供声音，无法判断原片是否有口播。"
          : "已提供音轨，这段标注为音乐。",
        suggestion: missing
          ? "补齐对应版本的音轨后再核对口播。"
          : "如果想让观众听到用量，可以加一句配方说明。",
      },
      {
        kind: "note",
        title: "画面中的用量字幕",
        evidence: `${timeLabel(caption)}显示牛奶 ${draft.milk} 毫升、咖啡 30 毫升。`,
      },
    );
  }
  if (!draft.darkBacking) {
    findings.push({
      kind: "change",
      title: "浅底白字可能不易看清",
      evidence: `${timeLabel(caption)}的用量小字和背景都偏亮。`,
      suggestion: "给用量字幕加深色底，再按实际画面大小检查。",
    });
  }
  return { summary, findings };
}
