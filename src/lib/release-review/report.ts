export type Finding = {
  // 供复盘回查对应的检查项，文案和排列顺序可以独立调整。
  check?: "caption-coverage" | "recipe-location";
  kind: "change" | "verify" | "note";
  title: string;
  evidence: string;
  suggestion?: string;
};

export type Report = {
  summary: string;
  findings: Finding[];
};

export type ReviewResult = Report | { error: string };
