import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "回响 · Echo Loop",
  description: "读懂每次反馈，让下一条内容更有方向。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
