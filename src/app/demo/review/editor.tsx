import { PencilLine } from "lucide-react";
import {
  galleries,
  post,
  replaceOpening,
  type Draft,
  type GalleryDraft,
} from "@/lib/release-review/drafts";
import { SampleArt } from "../sample-art";
import demo from "../demo.module.css";
import { VideoEditor } from "./video-editor";

type EditorProps = {
  draft: Draft;
  change: (draft: Draft) => void;
  invalid: boolean;
};

export function Editor({ draft, change, invalid }: EditorProps) {
  switch (draft.kind) {
    case "video":
      return <VideoEditor draft={draft} change={change} invalid={invalid} />;
    case "copy":
      return (
        <>
          <div className="mb-5 flex items-center gap-4 text-sm leading-6">
            <span className="w-20 shrink-0 overflow-hidden rounded-xl">
              <SampleArt source="pair" />
            </span>
            <div>
              <strong>比较条件</strong>
              <p>两杯用同一份配方，只改变先倒牛奶还是先倒咖啡。</p>
            </div>
          </div>
          <label className="text-sm font-medium">
            送评文案
            <textarea
              rows={5}
              value={draft.text}
              required
              className="mt-2 block w-full resize-y rounded-xl border bg-card px-4 py-3 text-base font-normal leading-7"
              aria-invalid={invalid}
              aria-describedby={
                invalid ? "copy-scope input-error" : "copy-scope"
              }
              onChange={(event) =>
                change({ ...draft, text: event.target.value })
              }
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              可直接编辑，或只替换第一句。
            </span>
            <button
              type="button"
              className={demo.control}
              disabled={draft.text === replaceOpening(draft.text)}
              onClick={() =>
                change({ ...draft, text: replaceOpening(draft.text) })
              }
            >
              <PencilLine size={15} aria-hidden />
              试用示例开头
            </button>
          </div>
          <p
            id="copy-scope"
            className="mt-5 text-sm leading-6 text-muted-foreground"
          >
            本例只匹配首句里与配方和顺序有关的用词。同义和否定表达需要人工核对。
          </p>
        </>
      );
    case "gallery":
      return (
        <>
          <p className="mb-5 text-sm leading-6">
            <strong className="mr-3">正文</strong>
            {post}
          </p>
          <ol aria-label="本次提供的图片" className="grid gap-3">
            {galleries[draft.layout].pages.map((page, i) => (
              <li
                key={page.title}
                className="flex items-center gap-4 rounded-xl border p-3"
              >
                <span className="w-20 shrink-0 overflow-hidden rounded-lg">
                  <SampleArt source={page.art} />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    第 {i + 1} 张 · {page.title}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-6">
                    {page.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <label className="mt-5 flex items-center gap-4 text-sm font-medium">
            送评图片
            <select
              className="h-10 min-w-0 grow cursor-pointer rounded-lg border bg-card px-2 font-normal"
              value={draft.layout}
              onChange={(event) =>
                change({
                  ...draft,
                  layout: event.target.value as GalleryDraft["layout"],
                })
              }
            >
              {Object.entries(galleries).map(([id, layout]) => (
                <option key={id} value={id}>
                  {layout.label}
                </option>
              ))}
            </select>
          </label>
        </>
      );
  }
}
