import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Report } from "@/app/demo/monitoring/report";
import { preview } from "@/lib/monitoring-demo/scenarios.mts";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const frames = preview();

function select(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

test("错时双发只把所选轮次交给复盘，离线补查没有这个入口", () => {
  render(<Report frames={frames} isPreview />);
  const link = () => screen.getByRole("link", { name: "复盘这一轮" });
  expect(link()).toHaveAttribute("href", "/demo/recap?round=9");
  select("上一轮");
  expect(link()).toHaveAttribute("href", "/demo/recap?round=8");
  select(/^周二 14:00/);
  expect(link()).toHaveAttribute("href", "/demo/recap?round=7");
  select("离线补查");
  expect(
    screen.queryByRole("link", { name: "复盘这一轮" }),
  ).not.toBeInTheDocument();
});

test("预览标注来源，切换轮次时分开显示收到的旧值和最新统计", () => {
  render(<Report frames={frames} isPreview />);
  expect(screen.getByRole("status")).toHaveTextContent("示例预览");
  expect(screen.getByRole("button", { name: "下一轮" })).toBeDisabled();
  select("上一轮");
  expect(screen.getByRole("complementary")).toHaveTextContent("晚到");
  const row = screen
    .getAllByText("两杯拿铁，哪杯更适合早晨？")[0]
    .closest("summary")!;
  expect(within(row).getByText("30")).toBeVisible();
  expect(within(row).getAllByText("42")).toHaveLength(2);
  fireEvent.click(row);
  const table = screen.getByRole("table", { name: /抖音《两杯拿铁/ });
  expect(table).toBeVisible();
  expect(table).toHaveTextContent("24 小时");
  select(/^周二 06:00/);
  expect(screen.getByRole("complementary")).toHaveTextContent("超时");
  select("下一轮");
  expect(screen.getByRole("complementary")).toHaveTextContent("暂停请求");
});

test("本地进度只展示已完成的轮次，刷新后可查看补查记录与缺口", () => {
  const { rerender } = render(
    <Report frames={frames.slice(0, 5)} isPreview={false} />,
  );
  expect(screen.getByRole("status")).toHaveTextContent("本地进度 5 / 10");
  expect(screen.getByRole("link", { name: "复盘这一轮" })).toHaveAttribute(
    "href",
    "/demo/recap?round=5",
  );
  expect(screen.queryByText(/示例预览/)).not.toBeInTheDocument();
  select("离线补查");
  expect(
    screen.queryByRole("button", { name: /^周二 06:05/ }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("complementary")).toHaveTextContent("翻页失败");
  expect(screen.getByRole("complementary")).toHaveTextContent(
    "作品查到 周一 14:00",
  );
  select("刷新进度");
  expect(refresh).toHaveBeenCalledOnce();
  rerender(<Report frames={frames} isPreview={false} />);
  expect(screen.getByRole("heading", { name: /作品记录.*6 条/ })).toBeVisible();
  fireEvent.click(screen.getByText("手冲咖啡的三种注水方式"));
  const history = within(screen.getByRole("table", { name: /手冲咖啡/ }));
  expect(history.getByText("42")).toBeVisible();
  expect(history.getByText("未提供")).toBeVisible();
  expect(history.getAllByText("未知")).toHaveLength(2);
  expect(screen.getByText("缺少首日记录")).toBeVisible();
  select(/^周二 06:05/);
  expect(screen.getByRole("heading", { name: /作品记录.*4 条/ })).toBeVisible();
});
