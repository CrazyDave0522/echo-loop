import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import Planner from "@/app/demo/topics/planner";

function select(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function setEvent(name: string, value: string) {
  fireEvent.change(screen.getByRole("combobox", { name }), {
    target: { value },
  });
}

function toggle(name: RegExp) {
  fireEvent.click(screen.getByRole("checkbox", { name }));
}

function list() {
  return within(screen.getByRole("region", { name: /共用清单/ }));
}

function firstTopic() {
  return list().getAllByRole("listitem")[0];
}

test("只有冰拿铁样例引导查看送评样片", () => {
  render(<Planner />);
  expect(screen.getByRole("link", { name: "查看发布前评估" })).toHaveAttribute(
    "href",
    "/demo/review",
  );
  select("手冲咖啡");
  expect(
    screen.queryByRole("link", { name: "查看发布前评估" }),
  ).not.toBeInTheDocument();
});

test("按问题换题，不能把替代题当作原方案继续展示", () => {
  render(<Planner />);
  expect(screen.getByText("模拟数据")).toBeVisible();
  expect(screen.getByText(/未调用 AI/)).toBeVisible();
  expect(list().getAllByRole("listitem")).toHaveLength(3);
  const steps = list().getByText(/怎么跟着做一遍/);
  fireEvent.click(steps);
  expect(list().getByText(/从第一次倒奶开始/)).toBeVisible();
  toggle(/连续镜头/);
  expect(list().getAllByRole("listitem")).toHaveLength(2);
  expect(steps).not.toBeInTheDocument();
  expect(list().queryByText(/从第一次倒奶开始/)).not.toBeInTheDocument();
  expect(list().getByText(/缺少倒奶到分层的连续镜头/)).toBeVisible();
  toggle(/选杯尺寸卡/);
  expect(list().getAllByRole("listitem")).toHaveLength(3);
  expect(list().getByText("替代题")).toBeVisible();
  expect(list().getByText(/暂缓分步回放。已补入「选杯」/)).toBeVisible();
  toggle(/连续镜头/);
  expect(list().getByText(/「选杯」留作备选/)).toBeVisible();
  expect(list().queryByText("替代题")).not.toBeInTheDocument();
  expect(list().getByText(/从第一次倒奶开始/)).not.toBeVisible();
});

test("展开用量题时能核查事实，换版和改序后详情仍属于用量题", () => {
  render(<Planner />);
  fireEvent.click(list().getByText(/一杯冰拿铁要用/));
  const recipe = list().getByText(/牛奶 150 毫升、咖啡 30 毫升/);
  expect(recipe).toBeVisible();
  expect(list().getByText(/有评论正文时再核对/)).toBeVisible();
  expect(list().getByText("单杯配方卡")).toBeVisible();
  toggle(/换封面/);
  expect(list().getByText(/只计一条/)).toBeVisible();
  expect(list().getAllByRole("listitem")).toHaveLength(3);
  toggle(/^单杯配方卡$/);
  expect(list().queryByText("单杯配方卡")).not.toBeInTheDocument();
  expect(list().getByText("配方卡（换封面）")).toBeVisible();
  setEvent("小红书", "周三配方答疑");
  expect(firstTopic()).toContainElement(recipe);
  expect(recipe).toBeVisible();
  expect(within(firstTopic()).getByText("小红书开场")).toBeVisible();
  expect(firstTopic()).toHaveTextContent("逐项圈出两种原料的用量");
  expect(firstTopic()).toHaveTextContent("单独放一页配方");

  toggle(/换封面/);
  expect(recipe).not.toBeInTheDocument();
  expect(list().getByText(/缺少单杯配方卡（任一版本）/)).toBeVisible();
  expect(list().getByText(/周三配方答疑对应的素材不全/)).toBeVisible();
  toggle(/^单杯配方卡$/);
  expect(firstTopic()).toHaveTextContent("一杯冰拿铁要用");
  expect(list().queryByText(/对应的素材不全/)).not.toBeInTheDocument();
});

test("两个账号共用选题，外拍取消或缺少照片不影响另一边控水课", () => {
  render(<Planner />);
  select("手冲咖啡");
  expect(firstTopic()).toHaveTextContent("水温怎么选");
  setEvent("抖音", "周末外拍");
  expect(firstTopic()).toHaveTextContent("出门手冲");
  setEvent("小红书", "周中室内控水课");
  expect(firstTopic()).toHaveTextContent("练习控水");
  expect(list().getByText(/小红书 · 周中室内控水课/)).toBeVisible();
  select("抖音");
  expect(firstTopic()).toHaveTextContent("出门手冲");
  toggle(/平铺照/);
  expect(list().getByText(/周末外拍对应的素材不全/)).toBeVisible();
  expect(firstTopic()).toHaveTextContent("水温怎么选");
  toggle(/平铺照/);
  expect(firstTopic()).toHaveTextContent("出门手冲");
  setEvent("抖音", "");
  expect(firstTopic()).toHaveTextContent("水温怎么选");
  select("小红书");
  expect(firstTopic()).toHaveTextContent("练习控水");
  expect(list().getAllByRole("listitem")).toHaveLength(3);
});

test("参考讲法仅改变抖音比较题，撤掉共用图后清单和开场都清空", () => {
  render(<Planner />);
  select("数学课件");
  fireEvent.click(list().getByText(/为什么二分之一/));
  const own = /先确认两个整体一样大/;
  expect(list().getByText(own)).toBeVisible();
  toggle(/借鉴同行/);
  expect(list().getByText(/先请老师猜/)).toBeVisible();
  expect(list().getByText(/虚构同行短片/)).toBeVisible();
  expect(
    within(firstTopic()).getByText("甲图 · 二等分、乙图 · 三等分"),
  ).toBeVisible();
  select("小红书");
  expect(list().queryByText(/虚构同行短片/)).not.toBeInTheDocument();
  expect(list().getByText(own)).toBeVisible();
  select("抖音");
  toggle(/借鉴同行/);
  expect(list().getByText(own)).toBeVisible();
  toggle(/甲图/);
  expect(list().getByText("暂无可做的选题")).toBeVisible();
  expect(list().getByText(/缺少甲图/)).toBeVisible();
  expect(list().queryByRole("listitem")).not.toBeInTheDocument();
  expect(list().queryByText(own)).not.toBeInTheDocument();
  toggle(/甲图/);
  expect(list().getAllByRole("listitem")).toHaveLength(3);
});

test("切换场景保留各自的操作，重置只影响当前样例，重新加载不恢复改动", () => {
  const { unmount } = render(<Planner />);
  toggle(/连续镜头/);
  select("手冲咖啡");
  setEvent("小红书", "周末外拍");
  fireEvent.click(list().getByText(/出门手冲要带/));
  expect(list().getByText(/你出门最容易漏带/)).toBeVisible();
  select("重置本例");
  expect(screen.getByRole("combobox", { name: "小红书" })).toHaveValue("");
  expect(
    screen.getByRole("button", { name: "抖音", pressed: true }),
  ).toBeVisible();
  expect(list().getByText(/你出门最容易漏带/)).not.toBeVisible();
  select("冰拿铁");
  expect(list().getAllByRole("listitem")).toHaveLength(2);
  unmount();
  render(<Planner />);
  expect(list().getAllByRole("listitem")).toHaveLength(3);
});
