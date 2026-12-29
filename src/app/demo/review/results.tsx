import {
  CircleAlert,
  CircleCheck,
  ChevronDown,
  ScanLine,
  FileText,
  Clock3,
  Images,
  MessageSquareText,
  Eye,
  Volume2,
  ListOrdered,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { Scene } from "@/lib/release-review/drafts";
import type { Report, Finding } from "@/lib/release-review/report";

const checks: Record<Scene, [LucideIcon, string, string][]> = {
  video: [
    [Clock3, "字幕覆盖", "逐段核对用量字幕和配方口播的起止时间。"],
    [Volume2, "配方用量", "有口播时，对照听到和看到的数字与单位。"],
    [Eye, "字幕样式", "核对文字和背景是否容易区分。"],
  ],
  copy: [
    [FileText, "开场原句", "核对第一句有没有交代两杯用了相同的配方。"],
    [MessageSquareText, "比较的变量", "看看开头能否让人知道要比较倒入顺序。"],
  ],
  gallery: [
    [Images, "正文和图片", "核对每杯的用量和单位写在了哪里。"],
    [ListOrdered, "图片顺序", "按这次提供的页序定位配方，检查缺了哪些图片。"],
  ],
};

export function BeforeReview({
  scene,
  edited,
}: {
  scene: Scene;
  edited: boolean;
}) {
  return (
    <>
      <p className="mb-1 text-sm leading-6 text-muted-foreground">
        {edited
          ? "内容已修改，请重新提交。上版结果保留在下方。"
          : "提交后，按这次提供的内容检查以下项目。"}
      </p>
      <ul className="divide-y">
        {checks[scene].map(([Icon, title, detail]) => (
          <li key={title} className="flex gap-3 py-5 last:pb-0">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-signal/10 text-signal">
              <Icon size={19} aria-hidden />
            </span>
            <div>
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {detail}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

const types = {
  change: { icon: CircleAlert, color: "text-warning", label: "建议调整" },
  verify: { icon: ScanLine, color: "text-signal", label: "待核对" },
  note: { icon: CircleCheck, color: "text-comparison", label: "已检查" },
};

function Result({ finding }: { finding: Finding }) {
  const { icon: Icon, color, label } = types[finding.kind];
  return (
    <li className="flex items-start gap-3 py-4 last:pb-0">
      <span className={color}>
        <Icon size={19} className="mt-0.5" aria-hidden />
        <span className="sr-only">{label}</span>
      </span>
      <div className="min-w-0">
        <h3 className="font-semibold leading-6">{finding.title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {finding.evidence}
        </p>
        {finding.suggestion && (
          <p className="mt-1.5 text-sm font-medium leading-6">
            {finding.suggestion}
          </p>
        )}
      </div>
    </li>
  );
}

export function Findings({ report }: { report: Report }) {
  return (
    <div className="wrap-anywhere">
      <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">
        {report.summary}
      </p>
      <ul className="divide-y">
        {report.findings
          .toSorted(
            (a, b) => Number(a.kind === "note") - Number(b.kind === "note"),
          )
          .map((f) => (
            <Result key={f.title} finding={f} />
          ))}
      </ul>
    </div>
  );
}

export function History({ reports }: { reports: Report[] }) {
  if (!reports.length) return null;
  return (
    <section
      aria-labelledby="history-title"
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <h2
        id="history-title"
        className="mb-2 flex items-center gap-2 text-base font-semibold"
      >
        <RotateCcw size={16} aria-hidden />
        之前的评估
      </h2>
      <div className="divide-y">
        {reports.map((report, i) => {
          const version = reports.length - i;
          return (
            <details className="group" key={version}>
              <summary className="flex cursor-pointer list-none items-center gap-3 py-3 text-sm [&::-webkit-details-marker]:hidden">
                <strong className="shrink-0">第 {version} 版</strong>
                <span className="truncate text-muted-foreground">
                  {report.summary}
                </span>
                <ChevronDown
                  size={16}
                  className="ml-auto shrink-0 group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="pb-5">
                <Findings report={report} />
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
