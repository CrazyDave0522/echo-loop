import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import RootLayout, { metadata } from "@/app/layout";
import Home from "@/app/page";

test("根布局声明简体中文，页面标题包含回响", () => {
  render(
    <RootLayout params={Promise.resolve({})}>
      <Home />
    </RootLayout>,
    { container: document },
  );

  expect(document.documentElement).toHaveAttribute("lang", "zh-CN");
  expect(metadata.title).toContain("回响");
});

test("首页显示中英文名称和产品说明", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "回响 Echo Loop" }),
  ).toBeVisible();
  expect(
    screen.getByText("读懂每次反馈，让下一条内容更有方向。"),
  ).toBeVisible();
});

test("首页只在开发模式提供四个本地演示入口", () => {
  try {
    vi.stubEnv("NODE_ENV", "development");
    const { rerender } = render(<Home />);
    expect(
      screen.getByRole("link", { name: "查看本周选题演示" }),
    ).toHaveAttribute("href", "/demo/topics");
    expect(
      screen.getByRole("link", { name: "查看发布前评估演示" }),
    ).toHaveAttribute("href", "/demo/review");
    expect(
      screen.getByRole("link", { name: "查看本地助手演示" }),
    ).toHaveAttribute("href", "/demo/monitoring");
    expect(
      screen.getByRole("link", { name: "查看发布后复盘演示" }),
    ).toHaveAttribute("href", "/demo/recap");
    vi.stubEnv("NODE_ENV", "production");
    rerender(<Home />);
    expect(
      screen.queryByRole("navigation", { name: "本地演示" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  } finally {
    vi.unstubAllEnvs();
  }
});
