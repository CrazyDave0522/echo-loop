import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import Recap from "@/app/demo/recap/recap";

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function round(value: string) {
  fireEvent.change(screen.getByRole("combobox", { name: "回放时点" }), {
    target: { value },
  });
}

function day(post: string) {
  return within(
    screen.getByRole("table", { name: post + "发布后 24 小时表现" }),
  );
}

function topics() {
  return within(screen.getByRole("region", { name: /共用清单/ })).getAllByRole(
    "listitem",
  );
}

test("从第七轮进入，先看抖音首日和小红书 20 小时，再逐轮核对迟到与下降", () => {
  render(<Recap initialRound="7" />);
  expect(screen.getByText("模拟数据")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("周二 14:00");
  expect(screen.getByText(/统计截止于周二 12:00/)).toBeVisible();
  expect(day("抖音视频").getByText("42")).toBeVisible();
  expect(day("抖音视频").getAllByText("未知")).toHaveLength(2);
  expect(screen.getByText(/实际 42 条，落在预估区间内/)).toBeVisible();
  fireEvent.click(screen.getByText(/首日预估/));
  expect(screen.getByText(/「冰量对照」25 条/)).toBeVisible();
  click(/小红书视频/);
  expect(screen.getByText(/12 条评论，覆盖发布后 20 小时/)).toBeVisible();
  expect(screen.queryByText(/首日预估/)).not.toBeInTheDocument();
  expect(
    screen.queryByRole("table", { name: /发布后 24 小时表现/ }),
  ).not.toBeInTheDocument();
  round("8");
  expect(day("小红书视频").getByText("30")).toBeVisible();
  click(/抖音视频/);
  expect(screen.getByText(/收到 30 条评论.*晚到/)).toBeVisible();
  expect(day("抖音视频").getByText("42")).toBeVisible();
  round("9");
  expect(screen.getByText(/收到 41 条评论/)).toBeVisible();
  expect(day("抖音视频").getByText("42")).toBeVisible();
  fireEvent.click(screen.getByText(/查看历次观察/));
  expect(
    screen.getByRole("table", { name: /抖音《两杯拿铁/ }),
  ).toHaveTextContent("24 小时");
  click(/小红书视频/);
  expect(screen.getByText(/收到 29 条评论/)).toBeVisible();
  expect(day("小红书视频").getByText("30")).toBeVisible();
  expect(screen.queryByText(/小红书图文/)).not.toBeInTheDocument();
});

test("倒回未发布与失败轮次，保留已知值并撤下后续确认与评论", () => {
  render(<Recap />);
  click(/小红书图文/);
  round("1");
  expect(screen.getByText(/小红书视频尚未发布/)).toBeVisible();
  expect(screen.getByText(/收到 0 条评论.*暂缺首日数据/)).toBeVisible();
  expect(screen.queryByText(/与各自平时相比/)).not.toBeInTheDocument();
  click("建议记录");
  expect(screen.queryByText("小红书视频")).not.toBeInTheDocument();
  click(/一镜到底/);
  expect(screen.getByText(/采纳情况未知/)).toBeVisible();
  click("返回发布表现");
  round("4");
  click(/小红书视频/);
  expect(screen.getByText(/6 条评论，平台未提供统计截止时间/)).toBeVisible();
  round("5");
  expect(screen.getByText(/请求超时.*收到 6 条评论/)).toBeVisible();
  click(/抖音视频/);
  expect(screen.getByText(/缺少权限.*收到 18 条评论/)).toBeVisible();
  round("6");
  expect(screen.getByText(/暂停请求.*收到 18 条评论/)).toBeVisible();
  click("看下周选题");
  expect(
    screen.queryByRole("group", { name: "可读评论" }),
  ).not.toBeInTheDocument();
  click("切到周末复盘");
  expect(topics()).toHaveLength(3);
});

test("按平台核对发布结果和建议，视频与配方图文可双向追溯", () => {
  render(<Recap />);
  expect(screen.getByText("2 份成品 · 3 次发布")).toBeVisible();
  expect(screen.getByText(/评论多 22 条.*收藏少 18 次/)).toBeVisible();
  expect(screen.getByText(/评论多 20 条.*点赞少 50 次/)).toBeVisible();
  click(/成品对照.*改后采纳/);
  expect(screen.getByRole("region", { name: "建议记录" })).toHaveFocus();
  expect(screen.getByText(/你平时先倒哪一种/)).toBeVisible();
  expect(screen.getByText("仅推测")).toBeVisible();
  click(/首日 30 条评论.*查看小红书视频发布表现/);
  expect(day("小红书视频").getByText("50")).toBeVisible();
  expect(screen.getByText(/不套用抖音预估/)).toBeVisible();
  click(/延长用量字幕.*未知/);
  expect(screen.getByText(/4～7 秒没有用量字幕/)).toBeVisible();
  expect(screen.getByText(/用户确认这次没改字幕/)).toBeVisible();
  click(/单杯用量.*已采纳/);
  expect(screen.getByText(/只确认了这篇图文.*第 2 张/)).toBeVisible();
  click(/首日 0 条评论.*查看小红书图文发布表现/);
  expect(day("小红书图文").getAllByText("未知")).toHaveLength(2);
  expect(day("小红书图文").getByText("0")).toBeVisible();
  expect(day("小红书图文").getByText("6")).toBeVisible();
  expect(screen.getByText(/不和视频比较/)).toBeVisible();
  click(/单杯用量.*已采纳/);
  click(/分步回放/);
  expect(screen.getByText(/没剪慢放教程.*不计为失败/)).toBeVisible();
  click(/倒入速度/);
  expect(screen.getByText(/采纳情况未知.*不计为失败/)).toBeVisible();
});

test("切换正文与素材只改下周清单，切回早期时点没有周末反馈，重置清空调整", () => {
  render(<Recap />);
  click("下周选题");
  expect(topics()[0]).toHaveTextContent("选多大的杯子");
  expect(screen.queryByText(/牛奶是多少毫升/)).not.toBeInTheDocument();
  click("追问用量");
  expect(screen.getByText(/牛奶是多少毫升/)).toBeVisible();
  expect(
    screen.getByText(/字幕在 3～4 秒.*第 2 张.*牛奶 150 毫升/),
  ).toBeVisible();
  const tutorial = topics()[0];
  fireEvent.click(within(tutorial).getByText(/怎样一镜到底/));
  expect(within(tutorial).getByText(/正文覆盖范围可比/)).toBeVisible();
  click("小红书");
  expect(within(tutorial).getByText("小红书开场")).toBeVisible();
  click("分享做法");
  expect(screen.getByText(/我也先倒奶/)).toBeVisible();
  expect(topics()[0]).toHaveTextContent("快倒和慢倒");
  expect(screen.getByRole("heading", { name: /42 条评论/ })).toBeVisible();
  const footage = screen.getByRole("checkbox");
  fireEvent.click(footage);
  expect(topics()).toHaveLength(2);
  expect(screen.getByText(/缺镜头，先做选杯/)).toBeVisible();
  expect(topics()[1]).toHaveTextContent("两人份");
  fireEvent.click(footage);
  expect(topics()[0]).toHaveTextContent("快倒和慢倒");
  fireEvent.click(footage);
  round("9");
  expect(screen.queryByText(/我也先倒奶/)).not.toBeInTheDocument();
  click("重置");
  expect(day("抖音视频").getByText("42")).toBeVisible();
  click("下周选题");
  expect(screen.getByRole("checkbox")).toBeChecked();
  expect(
    screen.getByRole("button", { name: "仅有数量", pressed: true }),
  ).toBeVisible();
  expect(topics()[0]).toHaveTextContent("选多大的杯子");
});

test("无效的轮次回到周末。即使选择没变，重置也会收起预估和历史", () => {
  render(<Recap initialRound="10" />);
  expect(screen.getByRole("combobox")).toHaveValue("weekend");
  fireEvent.click(screen.getByText(/首日预估/));
  fireEvent.click(screen.getByText(/查看历次观察/));
  expect(screen.getByText(/一次命中/)).toBeVisible();
  click("重置");
  expect(screen.getByText(/一次命中/)).not.toBeVisible();
  expect(
    screen.getByText(/查看历次观察/).closest("details"),
  ).not.toHaveAttribute("open");
});
