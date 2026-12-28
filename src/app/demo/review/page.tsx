import { notFound } from "next/navigation";

export const metadata = { title: "发布前评估 · 回响本地演示" };

export default async function ReviewDemo() {
  if (process.env.NODE_ENV === "development") {
    const { default: Review } = await import("./review");
    return <Review />;
  }
  notFound();
}
