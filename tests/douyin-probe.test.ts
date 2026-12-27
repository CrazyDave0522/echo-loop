// @vitest-environment node

import { expect, test, vi } from "vitest";
import { probe } from "@/lib/douyin/probe.mts";
import { ProbeError, result } from "@/lib/douyin/protocol.mts";

const now = 1_800_000_000_000;
const start = 1_799_395_200_000;
const scope = "user.video.list.info";
const account = {
  logged_in: true,
  open_id: "private-owner",
  token_expired: false,
  requested_scopes: [scope],
  missing_scopes: ["user.video.engagement.records"],
  scope_verification: "requested_only",
};
const preview = {
  body: { MinTime: start, MaxTime: now, Count: 3 },
  query: { aid: ["1090048"] },
  method: "POST",
  scope,
  submitted: false,
  url: "https://open.douyin.com/dy_open_api/v1/doubao/video/publish_list/",
};
const args = [
  "video",
  "list",
  "--count",
  "3",
  "--min-time",
  String(start),
  "--max-time",
  String(now),
];
const status = ["auth", "status"];

const ok = (data: unknown) => JSON.stringify({ ok: true, data });
function sequence(...answers: string[]) {
  return vi.fn(() => {
    const answer = answers.shift();
    if (answer === undefined) throw new Error("发出了额外请求");
    return answer;
  });
}
function read(page: string) {
  return probe(
    sequence(ok(account), ok(preview), ok(account), page),
    "read",
    now,
  );
}

test("预览只调用一次，限定七天、三条和毫秒单位", () => {
  const run = sequence(ok(preview));
  expect(probe(run, "preview", now)).toContain("未向平台提交");
  expect(run.mock.calls).toEqual([[[...args, "--dry-run"]]]);
  expect(() => probe(run, "read", now / 1000)).toThrow("毫秒");
  expect(run).toHaveBeenCalledTimes(1);
});

test.each([
  [{ logged_in: false }, "未登录"],
  [{ credential_status: "missing" }, "未登录"],
  [{ credential_status: "revoked" }, "登录状态"],
  [{ token_expired: "true" }, "登录状态"],
  [{ open_id: " " }, "账号"],
  [{ token_expired: true }, "过期"],
  [{ credential_status: "expired" }, "过期"],
  [{ granted_scopes: [] }, "权限"],
  [{ requested_scopes: [] }, "权限"],
  [{ missing_scopes: [scope] }, "权限"],
  [{ reauthorization_reason: "scope_metadata_missing" }, "权限"],
  [{ message: "需要付费，请充值" }, "收费提示"],
] as const)("登录或权限不足时不预览或查询 %#", (detail, reason) => {
  const run = sequence(ok({ ...account, ...detail }));
  expect(() => probe(run, "read", now)).toThrow(reason);
  expect(run.mock.calls).toEqual([[status]]);
});

test.each([
  { submitted: true },
  { submitted: undefined },
  { method: "GET" },
  { scope: "user_info" },
  { url: preview.url + "other" },
  { query: { aid: ["other"] } },
  { query: { ...preview.query, cursor: ["1"] } },
  { body: { ...preview.body, Count: 4 } },
  { body: { ...preview.body, MaxTime: now / 1000 } },
  { body: { ...preview.body, MinTime: start - 1 } },
  { body: { ...preview.body, Cursor: 1 } },
  { payment_required: true },
])("官方预览异常时停止 %#", (detail) => {
  const run = sequence(ok(account), ok({ ...preview, ...detail }));
  expect(() => probe(run, "read", now)).toThrow(ProbeError);
  expect(run).toHaveBeenCalledTimes(2);
});

test("在预览后再次核对账号，账号被切换时停止", () => {
  const run = sequence(
    ok(account),
    ok(preview),
    ok({ ...account, open_id: "other" }),
  );
  expect(() => probe(run, "read", now)).toThrow("账号变化");
  expect(run).toHaveBeenCalledTimes(3);
});

test("公开单条视频样例中，响应时间不计入统计截止时间", () => {
  // 取自取数验证文档所引的公开小程序示例。替换编号、移动到测试时间窗，仅复用字段形状。
  const report = read(
    ok({
      extra: { now, error_code: 0, sub_error_code: 0 },
      data: {
        list: [
          {
            item_id: "public-example",
            create_time: start / 1000,
            statistics: {
              digg_count: 200,
              comment_count: 100,
              share_count: 10,
              play_count: 300,
            },
          },
        ],
      },
    }),
  );
  expect(report).toContain("作品标识 1，发布时间 1，统计截止时间 0");
  expect(report).toContain(
    "点赞 1（零值 0），评论 1（零值 0），收藏 0（零值 0），分享 1（零值 0），播放 1（零值 0）",
  );
  expect(report).not.toMatch(/public-example|200|100|300/);
});

test("一页即止。区分缺项和零值，只汇总字段覆盖数", () => {
  const page = ok({
    data: {
      open_id: account.open_id,
      has_more: true,
      cursor: "private-cursor",
      VideoList: [
        {
          ItemId: "BIG_ID",
          CreateTime: start,
          Statistics: { DiggCount: 0, comment_count: 68, collect_count: null },
          title: "收费课程",
          url: "https://example.org/private",
        },
        {
          video_id: "id-private",
          publish_time: (now - 1000) / 1000,
          stats: {
            like_count: "0",
            collect_count: -1,
            share_count: "34",
            play_count: "1.5",
          },
          token: "private",
        },
        {
          create_time: "bad",
          statistics_time: now,
          collect_count: 0,
          view_count: 275,
        },
      ],
    },
  }).replace('"BIG_ID"', "9323232323232323233");
  const run = sequence(ok(account), ok(preview), ok(account), page);
  expect(probe(run, "read", now)).toBe(
    "本页 3 条作品。以下为识别到各字段的作品数，未识别不代表平台不提供。\n" +
      "作品标识 2，发布时间 2，统计截止时间 1，点赞 2（零值 2），评论 1（零值 0），收藏 1（零值 1），分享 1（零值 0），播放 1（零值 0）",
  );
  expect(run.mock.calls).toEqual([
    [status],
    [[...args, "--dry-run"]],
    [status],
    [args],
  ]);
});

test("可确认空列表。缺少列表、预览响应或格式不明时不能算成零作品", () => {
  expect(read(ok({ items: [] }))).toContain("空列表");
  for (const payload of [
    {},
    { list: null },
    { items: ["bad"] },
    { submitted: false, list: [] },
    { data: { submitted: false, items: [] } },
  ]) {
    expect(() => read(ok(payload))).toThrow(ProbeError);
  }
});

test.each([
  [{ list: [{}, {}, {}, {}] }, "数量超出"],
  [{ open_id: "other", list: [] }, "账号不一致"],
  [{ list: [{ open_id: "other" }] }, "账号不一致"],
  [{ list: [{ publish_time: now }] }, "时间超出"],
  [{ list: [{ publish_time: start - 1 }] }, "时间超出"],
  [{ data: { list: [], base_resp: { status_code: 28001018 } } }, "业务错误"],
  [{ BaseResp: { StatusCode: 1 }, items: [] }, "业务错误"],
  [{ extra: { sub_error_code: 1 }, items: [] }, "业务错误"],
  [{ warning: "可能产生费用", items: [] }, "收费提示"],
  [{ data: { items: [], success: false } }, "业务错误"],
  [{ data: { items: [], err_msg: "PAYMENT_REQUIRED" } }, "收费提示"],
  [{ data: { items: [], fee_required: true } }, "收费提示"],
  [
    { BaseResp: { StatusCode: 1, StatusMessage: "请充值后重试" }, items: [] },
    "收费提示",
  ],
] as const)("超限、账号不符、业务失败和付费提示不重试 %#", (data, reason) => {
  const run = sequence(ok(account), ok(preview), ok(account), ok(data));
  expect(() => probe(run, "read", now)).toThrow(reason);
  expect(run).toHaveBeenCalledTimes(4);
});

test("异常消息仅使用固定文案，保留大整数原文", () => {
  expect(result('{"ok":true,"data":{"id":9323232323232323233}}').id).toBe(
    "9323232323232323233",
  );
  for (const raw of [
    "private",
    "null",
    "[]",
    '{"ok":false,"error":"private"}',
    ok({ code: "private" }),
  ]) {
    expect(() => read(raw)).toThrow(ProbeError);
    expect(() => read(raw)).not.toThrow("private");
  }
  expect(() => read('{"ok":false,"error":{"message":"需要收费"}}')).toThrow(
    "收费提示",
  );
  expect(() => read("请充值 private")).toThrow("收费提示");
});
