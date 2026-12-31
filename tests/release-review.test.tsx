import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import Review from "@/app/demo/review/review";

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function result() {
  return within(screen.getByRole("region", { name: "评估结果" }));
}

function history() {
  return within(screen.getByRole("region", { name: "之前的评估" }));
}

function choose(name: string, value: string) {
  fireEvent.change(screen.getByRole("combobox", { name }), {
    target: { value },
  });
}

function time(which: "开始" | "结束", value: string) {
  fireEvent.change(
    screen.getByRole("spinbutton", { name: `字幕${which}（秒）` }),
    { target: { value } },
  );
}

test("只有视频样例引导查看错时双发，不传送修改后的草稿", () => {
  render(<Review />);
  time("结束", "7");
  expect(screen.getByRole("link", { name: "查看作品监测" })).toHaveAttribute(
    "href",
    "/demo/monitoring",
  );
  click("图文");
  expect(
    screen.queryByRole("link", { name: "查看作品监测" }),
  ).not.toBeInTheDocument();
});

test("只在主动提交后评估，改动后原版只留在历史，重查新时段和配色", () => {
  render(<Review />);
  expect(screen.getByText("模拟数据")).toBeVisible();
  expect(screen.getByText(/未调用 AI/)).toBeVisible();
  expect(result().getByText("尚未提交")).toBeVisible();
  expect(result().queryByText(/字幕只覆盖了/)).not.toBeInTheDocument();
  click("提交评估");
  expect(result().getByText("第 1 版")).toBeVisible();
  expect(result().getByText(/字幕只覆盖了 1 秒/)).toBeVisible();
  expect(screen.getByRole("button", { name: "本版已评估" })).toBeDisabled();
  expect(result().getByRole("heading", { level: 2 })).toHaveFocus();
  click("对齐口播");
  expect(result().getByText("待重新提交")).toBeVisible();
  expect(result().queryByText(/字幕只覆盖了/)).not.toBeInTheDocument();
  expect(history().getByText(/字幕只覆盖了 1 秒/)).not.toBeVisible();
  choose("字幕样式", "dark");
  click("提交评估");
  expect(result().getByText("第 2 版")).toBeVisible();
  expect(result().getByText("字幕已覆盖整段配方口播")).toBeVisible();
  expect(result().queryByText(/浅底白字/)).not.toBeInTheDocument();
  fireEvent.click(history().getByText("第 1 版"));
  expect(history().getByText(/浅底白字可能/)).toBeVisible();
  expect(history().getByText(/字幕只覆盖了 1 秒/)).toBeVisible();
  expect(screen.getByRole("button", { name: "对齐口播" })).toBeDisabled();
});

test("输入错误不创建版本，错位和冲突各自列明依据", () => {
  render(<Review />);
  time("结束", "3");
  click("提交评估");
  expect(screen.getByRole("alert")).toHaveTextContent("结束时间要晚于开始时间");
  expect(result().getByText("尚未提交")).toBeVisible();
  time("开始", "2");
  time("结束", "6");
  choose("字幕牛奶用量", "180");
  click("提交评估");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(result().getByText("第 1 版")).toBeVisible();
  expect(result().getByText(/6～7 秒没有用量字幕/)).toBeVisible();
  expect(
    result().getByText(
      /字幕（2～6 秒）写牛奶 180 毫升，口播（3～7 秒）说牛奶 150 毫升/,
    ),
  ).toBeVisible();
  expect(result().getByText(/先核对这版的原配方/)).toBeVisible();
});

test("只有音乐与音轨缺失均不能带入上版的语速和口播结论", () => {
  render(<Review />);
  click("提交评估");
  expect(result().getByText(/285 字/)).toBeVisible();
  for (const [audio, title] of [
    ["music", "仅有音乐，未检测到口播"],
    ["missing", "未取得音轨"],
  ]) {
    choose("声音", audio);
    expect(screen.getByRole("button", { name: "对齐口播" })).toBeDisabled();
    click("提交评估");
    expect(result().getByText(title)).toBeVisible();
    expect(result().getByText(/画面中的用量字幕/)).toBeVisible();
    expect(result().queryByText(/字\/分钟|覆盖|一致/)).not.toBeInTheDocument();
  }
  expect(history().getByText("第 2 版")).toBeVisible();
  expect(history().getByText("第 1 版")).toBeVisible();
});

test("文案不能空交，试用改写只替换第一句，保留原版供回看", () => {
  render(<Review />);
  click("文案");
  const field = screen.getByRole("textbox", { name: "送评文案" });
  fireEvent.change(field, { target: { value: "   " } });
  click("提交评估");
  expect(screen.getByRole("alert")).toHaveTextContent("请先填写");
  fireEvent.change(field, {
    target: { value: "看看哪杯不同？最后一起揭晓。" },
  });
  click("提交评估");
  expect(result().getByText(/可以试试“配方一样/)).toBeVisible();
  click("试用示例开头");
  expect(field).toHaveValue("配方一样，先倒奶还是先倒咖啡？最后一起揭晓。");
  click("提交评估");
  expect(result().getByText("开头已提到配方和倒入顺序")).toBeVisible();
  expect(result().queryByText(/字幕|语速|可以试试/)).not.toBeInTheDocument();
  expect(history().getByText("第 1 版")).toBeVisible();
});

test("只交封面时不复用旧配方，切换、重置和重载分别处理各样例的报告", () => {
  const { unmount } = render(<Review />);
  click("提交评估");
  click("图文");
  expect(result().getByText("尚未提交")).toBeVisible();
  click("提交评估");
  expect(result().getByText("用量在第 2 张图")).toBeVisible();
  choose("送评图片", "swapped");
  click("提交评估");
  expect(result().getByText("用量在第 3 张图")).toBeVisible();
  choose("送评图片", "cover");
  click("提交评估");
  expect(
    screen.getByRole("list", { name: "本次提供的图片" }).children,
  ).toHaveLength(1);
  expect(result().getByText("缺少配方内页")).toBeVisible();
  expect(result().queryByText(/毫升|第 [23] 张/)).not.toBeInTheDocument();
  click("视频");
  expect(result().getByText(/字幕只覆盖了/)).toBeVisible();
  click("图文");
  expect(result().getByText("第 3 版")).toBeVisible();
  click("重置本例");
  expect(screen.getByRole("combobox", { name: "送评图片" })).toHaveValue(
    "original",
  );
  expect(
    screen.queryByRole("region", { name: "之前的评估" }),
  ).not.toBeInTheDocument();
  expect(result().getByText("尚未提交")).toBeVisible();
  click("视频");
  expect(result().getByText("第 1 版")).toBeVisible();
  unmount();
  render(<Review />);
  expect(result().getByText("尚未提交")).toBeVisible();
});
