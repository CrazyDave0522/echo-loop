"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  examples,
  materials,
  platforms,
  type Example,
  type ExampleId,
  type Material,
  type Platform,
} from "@/lib/topic-planner/examples";
import { selectTopics, type Calendar } from "@/lib/topic-planner/plan";
import { DemoPage, DemoStep } from "../demo-page";
import demo from "../demo.module.css";
import { TopicList } from "./topic-list";
import styles from "./planner.module.css";

type Settings = {
  available: Material[];
  calendar: Calendar;
  platform: Platform;
  useReference: boolean;
};

function defaults(example: Example): Settings {
  return {
    available: example.initial,
    calendar: { 抖音: "", 小红书: "" },
    platform: "抖音",
    useReference: false,
  };
}

function Conditions({
  example,
  settings,
  update,
}: {
  example: Example;
  settings: Settings;
  update: (changes: Partial<Settings>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { available, calendar, useReference } = settings;
  const sources = [...example.initial, ...(example.extra ?? [])];
  const events = platforms.filter((account) => calendar[account]).length;

  return (
    <aside className="rounded-2xl border bg-card" aria-label="调整本周条件">
      <button
        className="flex w-full items-center gap-2 px-4 py-4 text-sm font-semibold md:hidden"
        aria-controls="conditions"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal size={16} className="text-signal" aria-hidden />
        素材与日历
        <span className="ml-auto text-xs font-normal text-muted-foreground">
          {available.length} 份素材 · {events ? events + " 项安排" : "无安排"}
        </span>
        <ChevronDown
          aria-hidden
          size={16}
          className={expanded ? "rotate-180" : ""}
        />
      </button>
      <div
        id="conditions"
        className={expanded ? "border-t md:border-0" : "hidden md:block"}
      >
        <fieldset className={styles.group}>
          <legend>
            <Layers aria-hidden size={18} />
            可展示素材
            <span className="ml-auto text-sm font-normal text-muted-foreground">
              {available.length} / {sources.length}
            </span>
          </legend>
          {sources.map((id) => (
            <label key={id} className={styles.option}>
              <input
                type="checkbox"
                checked={available.includes(id)}
                onChange={(e) =>
                  update({
                    available: e.target.checked
                      ? [...available, id]
                      : available.filter((item) => item !== id),
                  })
                }
              />
              {materials[id]}
              {example.backup?.needs.some((group) => group.includes(id)) && (
                <span className="ml-auto text-xs text-muted-foreground">
                  备选
                </span>
              )}
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.group}>
          <legend>
            <CalendarDays aria-hidden size={18} />
            账号日历
          </legend>
          {platforms.map((account) => (
            <label
              key={account}
              className="mt-3 flex items-center gap-3 text-sm"
            >
              <span className="w-12 shrink-0">{account}</span>
              <select
                autoComplete="off"
                className="h-10 min-w-0 grow cursor-pointer rounded-lg border bg-card px-2"
                value={calendar[account]}
                onChange={(e) =>
                  update({
                    calendar: { ...calendar, [account]: e.target.value },
                    platform: account,
                  })
                }
              >
                <option value="">无安排</option>
                {example.topics.map((topic) => (
                  <option key={topic.name}>{topic.event}</option>
                ))}
              </select>
            </label>
          ))}
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            安排只影响对应账号的顺序。
          </p>
        </fieldset>

        {example.topics.some((topic) => topic.reference) && (
          <div className="border-t px-5 py-4">
            <label className={styles.option}>
              <input
                type="checkbox"
                checked={useReference}
                onChange={(e) =>
                  update({
                    useReference: e.target.checked,
                    platform: "抖音",
                  })
                }
              />
              抖音比较题借鉴同行讲法
            </label>
            <p className="text-xs leading-5 text-muted-foreground">
              抖音是新号。虚构短片只提供开场思路，发布后先记录反馈，暂不预测表现。
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

export default function Planner() {
  const [scene, setScene] = useState<ExampleId>("latte");
  const [settings, setSettings] = useState(() => ({
    latte: defaults(examples.latte),
    brew: defaults(examples.brew),
    lesson: defaults(examples.lesson),
  }));
  const [resetCount, setResetCount] = useState(0);
  const current = settings[scene];
  const example = examples[scene];
  const plan = selectTopics(example, current.available);
  const { calendar, platform } = current;

  function update(changes: Partial<Settings>) {
    setSettings((previous) => ({
      ...previous,
      [scene]: { ...previous[scene], ...changes },
    }));
  }

  return (
    <DemoPage
      title="本周选题"
      description="调整素材和日历，展开选题查看方案。演示未调用 AI。"
      scene={scene}
      scenes={examples}
      onSelect={setScene}
      actions={
        <button
          className={demo.control}
          onClick={() => {
            update(defaults(example));
            setResetCount((n) => n + 1);
          }}
        >
          <RotateCcw aria-hidden size={15} />
          重置本例
        </button>
      }
    >
      <div key={scene + resetCount} className={styles.workspace}>
        <Conditions example={example} settings={current} update={update} />
        <TopicList
          audience={example.audience}
          plan={plan}
          platform={platform}
          calendar={calendar}
          useReference={current.useReference}
          onPlatform={(platform) => update({ platform })}
        />
      </div>
      {scene === "latte" && (
        <div className="mt-5">
          <DemoStep href="/demo/review" label="查看发布前评估">
            下一步用两杯拿铁的固定样片检查字幕，不带入本页调整。
          </DemoStep>
        </div>
      )}
    </DemoPage>
  );
}
