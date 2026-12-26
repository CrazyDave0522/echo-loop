import { notFound } from "next/navigation";

export const metadata = { title: "作品监测 · 回响本地演示" };

export default async function MonitoringDemo() {
  // 避免生产构建追踪本地 SQLite 文件或打包示例数据。
  if (process.env.NODE_ENV === "development") {
    const { default: LocalReport } = await import("./local-report");
    return <LocalReport />;
  }
  notFound();
}
