import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className="grid min-h-svh place-content-center px-6 text-center">
      <h1 className={styles.title}>
        回响 <span lang="en">Echo Loop</span>
      </h1>
      <p className="mt-3 text-balance leading-[1.7]">
        读懂每次反馈，让下一条内容更有方向。
      </p>
      {process.env.NODE_ENV === "development" && (
        <nav
          aria-label="本地演示"
          className="mx-auto mt-6 grid gap-3 text-sm font-medium *:rounded-lg *:px-4 *:py-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Link
            href="/demo/topics"
            className="bg-primary text-primary-foreground hover:opacity-85"
          >
            查看本周选题演示
          </Link>
          <Link href="/demo/review" className="border bg-card hover:bg-muted">
            查看发布前评估演示
          </Link>
          <Link
            href="/demo/monitoring"
            className="border bg-card hover:bg-muted"
          >
            查看本地助手演示
          </Link>
          <Link href="/demo/recap" className="border bg-card hover:bg-muted">
            查看发布后复盘演示
          </Link>
        </nav>
      )}
    </main>
  );
}
