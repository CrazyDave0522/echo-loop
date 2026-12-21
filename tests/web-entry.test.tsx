import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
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
  expect(screen.getByText("读懂每次反馈，让下一条内容更有方向。")).toBeVisible();
});
