export type Finding = {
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
