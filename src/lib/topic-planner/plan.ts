import {
  materials,
  type Example,
  type Material,
  type Platform,
  type Topic,
} from "./examples";

export type PlannedTopic = Topic & {
  sources: Material[];
  hasOtherVersion: boolean;
  isBackup: boolean;
};

export function selectTopics(example: Example, available: readonly Material[]) {
  const topics: PlannedTopic[] = [];
  const deferred: string[] = [];
  const missing = new Set<string>();
  let standby: string | null = null;

  const candidates = example.backup
    ? [...example.topics, example.backup]
    : example.topics;
  for (const topic of candidates) {
    const isBackup = topic === example.backup;
    const sources: Material[] = [];
    let hasOtherVersion = false;
    for (const versions of topic.needs) {
      const matches = versions.filter((id) => available.includes(id));
      if (matches.length) {
        sources.push(matches[0]);
        if (matches.length > 1) hasOtherVersion = true;
      } else if (!isBackup) {
        const name = materials[versions[0]];
        missing.add(versions.length > 1 ? name + "（任一版本）" : name);
      }
    }
    // 备选只补空位，原题的缺口仍需说明。
    if (sources.length !== topic.needs.length) {
      if (!isBackup) deferred.push(topic.name);
    } else if (isBackup && deferred.length === 0) {
      standby = topic.name;
    } else {
      topics.push({ ...topic, sources, hasOtherVersion, isBackup });
    }
  }

  return { topics, deferred, missing: [...missing], standby };
}

export type TopicPlan = ReturnType<typeof selectTopics>;
export type Calendar = Record<Platform, string>;

export function schedule(topics: readonly PlannedTopic[], calendar: Calendar) {
  function order(event: string) {
    const first = topics.find((topic) => topic.event === event);
    return first
      ? [first, ...topics.filter((topic) => topic !== first)]
      : topics;
  }

  // 每次都从同一份原始清单出发，取消安排后自然恢复原序。
  return { 抖音: order(calendar.抖音), 小红书: order(calendar.小红书) };
}

export function openingFor(
  topic: PlannedTopic,
  platform: Platform,
  useReference: boolean,
) {
  if (platform === "抖音" && useReference && topic.reference) {
    return topic.reference;
  }
  return { opening: topic.opening, source: null };
}
