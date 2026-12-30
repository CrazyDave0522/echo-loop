import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./demo.module.css";

export function DemoStep({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">{children}</span>
      <Link
        href={href}
        className="inline-flex min-h-9 items-center gap-1 font-semibold text-signal hover:underline"
      >
        {label} <ArrowRight aria-hidden size={16} />
      </Link>
    </div>
  );
}

type DemoPageProps<T extends string> = {
  title: string;
  description: string;
  actions: ReactNode;
  scenes: Record<T, { label: string }>;
  scene: T;
  onSelect: (key: T) => void;
  children: ReactNode;
};

export function DemoPage<T extends string>({
  title,
  description,
  actions,
  scenes,
  scene,
  onSelect,
  children,
}: DemoPageProps<T>) {
  return (
    <div className={cn(styles.page, "min-h-svh pb-14 tabular-nums")}>
      <header className="border-b bg-card">
        <div
          className={cn(
            styles.wrap,
            "flex h-16 items-center justify-between gap-2",
          )}
        >
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold"
              aria-label="回响首页"
            >
              <AudioLines
                aria-hidden
                size={31}
                strokeWidth={2.8}
                className="text-signal"
              />
              回响
            </Link>
            <span className="hidden border-l pl-4 text-sm text-muted-foreground sm:block">
              本地助手
            </span>
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </div>
      </header>

      <main className={styles.wrap}>
        <div className="mb-6 mt-8 flex flex-wrap items-end justify-between gap-5 sm:mt-10">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <span className="rounded-md bg-signal/10 px-2 py-1 text-xs font-semibold text-signal">
                模拟数据
              </span>
            </div>
            <p
              role="status"
              className="mt-2.5 text-sm leading-6 text-muted-foreground"
            >
              {description}
            </p>
          </div>
          <div
            role="group"
            aria-label="选择场景"
            className="flex w-full rounded-xl border bg-card p-1 sm:w-auto"
          >
            {(Object.keys(scenes) as T[]).map((key) => (
              <button
                key={key}
                aria-pressed={scene === key}
                className="flex-1 whitespace-nowrap rounded-lg px-2 py-2 sm:px-5 text-sm font-semibold hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() => onSelect(key)}
              >
                {scenes[key].label}
              </button>
            ))}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
