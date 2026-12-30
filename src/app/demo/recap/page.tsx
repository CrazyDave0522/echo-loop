import { notFound } from "next/navigation";

export const metadata = { title: "发布后复盘 · 回响本地演示" };

export default async function RecapDemo({
  searchParams,
}: PageProps<"/demo/recap">) {
  if (process.env.NODE_ENV === "development") {
    const { default: Recap } = await import("./recap");
    const { round } = await searchParams;
    return (
      <Recap initialRound={typeof round === "string" ? round : undefined} />
    );
  }
  notFound();
}
