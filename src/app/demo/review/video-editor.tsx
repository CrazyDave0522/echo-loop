import { useState } from "react";
import {
  AlignStartVertical,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  audioLabels,
  captionInterval,
  duration,
  framesPerSecond,
  speech,
  timeLabel,
  type Interval,
  type VideoDraft,
} from "@/lib/release-review/video";
import { SampleArt } from "../sample-art";
import demo from "../demo.module.css";
import styles from "./review.module.css";

const shots = [
  { art: "pair", label: "两杯对照", seconds: 3 },
  { art: "recipe", label: "说明配方", seconds: 4 },
  { art: "pour", label: "倒入顺序", seconds: 5 },
  { art: "pair", label: "结尾提问", seconds: 3 },
] as const;

function Track({ range }: { range: Interval | null }) {
  return (
    <div className={styles.track} aria-hidden>
      {range && (
        <span
          style={{
            left: `${(100 * range.start) / duration}%`,
            width: `${(100 * (range.end - range.start)) / duration}%`,
          }}
        />
      )}
    </div>
  );
}

function Timeline({ draft }: { draft: VideoDraft }) {
  const caption = captionInterval(draft);
  const voice = draft.audio === "speech" ? speech : null;
  return (
    <figure aria-label="15 秒样片标注" className={styles.timeline}>
      <span>画面示意</span>
      <div className={styles.film}>
        {shots.map((shot) => (
          <div key={shot.label} style={{ flexGrow: shot.seconds }}>
            <SampleArt source={shot.art} />
            <span>{shot.label}</span>
          </div>
        ))}
      </div>
      <div className={styles.ticks} aria-hidden>
        {[0, 3, 7, 12, 15].map((second) => (
          <span
            key={second}
            style={{ left: `${(second * framesPerSecond * 100) / duration}%` }}
          >
            {second}
            {second === 0 ? " 秒" : ""}
          </span>
        ))}
      </div>
      <div>
        配方口播
        <small>
          {voice
            ? timeLabel(voice)
            : draft.audio === "music"
              ? "仅有音乐"
              : "缺少音轨"}
        </small>
      </div>
      <div className="text-signal">
        <Track range={voice} />
      </div>
      <div>
        用量字幕<small>{caption ? timeLabel(caption) : "时间待核对"}</small>
      </div>
      <div className="text-comparison">
        <Track range={caption} />
      </div>
    </figure>
  );
}

export function VideoEditor({
  draft,
  change,
  invalid,
}: {
  draft: VideoDraft;
  change: (draft: VideoDraft) => void;
  invalid: boolean;
}) {
  const hasSpeech = draft.audio === "speech";
  const [expanded, setExpanded] = useState(false);
  const caption = captionInterval(draft);
  const aligned = caption?.start === speech.start && caption.end === speech.end;
  return (
    <>
      <Timeline draft={draft} />
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-xl bg-muted/50 px-4 py-3 text-sm leading-6">
        <dt className="font-semibold text-signal">口播</dt>
        <dd>{hasSpeech ? speech.words + "。" : audioLabels[draft.audio]}</dd>
        <dt className="font-semibold text-comparison">字幕</dt>
        <dd>牛奶 {draft.milk} 毫升、咖啡 30 毫升</dd>
      </dl>
      <button
        type="button"
        aria-controls="video-controls"
        aria-expanded={expanded}
        className="mt-4 flex min-h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm font-medium sm:hidden"
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal size={16} aria-hidden className="text-signal" />
        调整字幕和声音
        <ChevronDown
          size={16}
          aria-hidden
          className={cn("ml-auto", expanded && "rotate-180")}
        />
      </button>
      <div id="video-controls" className={expanded ? "" : "hidden sm:block"}>
        <fieldset className={styles.controls}>
          <legend className="sr-only">调整视频标注</legend>
          {(["start", "end"] as const).map((key) => (
            <label key={key}>
              字幕{key === "start" ? "开始" : "结束"}（秒）
              <input
                type="number"
                inputMode="decimal"
                step={1 / framesPerSecond}
                min="0"
                max={duration / framesPerSecond}
                value={draft[key]}
                required
                aria-invalid={invalid}
                aria-describedby={invalid ? "input-error" : undefined}
                onChange={(event) =>
                  change({ ...draft, [key]: event.target.value })
                }
              />
            </label>
          ))}
          <button
            className={cn(demo.control, styles.align)}
            type="button"
            disabled={!hasSpeech || aligned}
            onClick={() =>
              change({
                ...draft,
                start: String(speech.start / framesPerSecond),
                end: String(speech.end / framesPerSecond),
              })
            }
          >
            <AlignStartVertical size={16} aria-hidden />
            对齐口播
          </button>
          <label>
            字幕牛奶用量
            <select
              value={draft.milk}
              onChange={(event) =>
                change({ ...draft, milk: Number(event.target.value) })
              }
            >
              <option value="150">150 毫升</option>
              <option value="180">180 毫升</option>
            </select>
          </label>
          <label>
            字幕样式
            <select
              value={draft.darkBacking ? "dark" : "light"}
              onChange={(event) =>
                change({ ...draft, darkBacking: event.target.value === "dark" })
              }
            >
              <option value="light">浅底白字</option>
              <option value="dark">深底白字</option>
            </select>
          </label>
          <label>
            声音
            <select
              value={draft.audio}
              onChange={(event) =>
                change({
                  ...draft,
                  audio: event.target.value as VideoDraft["audio"],
                })
              }
            >
              {Object.entries(audioLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
      </div>
    </>
  );
}
