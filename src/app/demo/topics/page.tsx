import { notFound } from "next/navigation";

export const metadata = { title: "本周选题 · 回响本地演示" };

export default async function TopicsDemo() {
  if (process.env.NODE_ENV === "development") {
    const { default: Planner } = await import("./planner");
    return <Planner />;
  }
  notFound();
}
