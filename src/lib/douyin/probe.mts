import { object, pageSize, ProbeError, result, type Run } from "./protocol.mts";
import { summarize } from "./summary.mts";

const listScope = "user.video.list.info";
const endpoint =
  "https://open.douyin.com/dy_open_api/v1/doubao/video/publish_list/";
const week = 7 * 24 * 60 * 60 * 1000;

function checkAccount(run: Run) {
  const data = result(run(["auth", "status"]));
  if (
    data.token_expired === true ||
    data.credential_status === "expired" ||
    data.reauthorization_reason === "token_expired"
  ) {
    throw new ProbeError("登录已过期，请在官方工具中核对。");
  }
  if (
    data.logged_in !== true ||
    data.credential_status === "missing" ||
    data.reauthorization_reason === "credentials_missing" ||
    data.reauthorization_reason === "token_missing"
  ) {
    throw new ProbeError("当前官方工具未登录，未查询作品。");
  }
  if (
    (data.token_expired !== undefined && data.token_expired !== false) ||
    (data.credential_status !== undefined &&
      (typeof data.credential_status !== "string" ||
        !["valid", "active", "present"].includes(data.credential_status)))
  ) {
    throw new ProbeError("无法核实登录状态，未查询作品。");
  }
  if (typeof data.open_id !== "string" || !data.open_id.trim()) {
    throw new ProbeError("无法核对当前账号标识，未查询作品。");
  }
  // 仅申请过权限不代表服务端已授予，仍需检查列表查询的实际业务结果。
  const scopes = data.granted_scopes ?? data.requested_scopes;
  if (
    !Array.isArray(scopes) ||
    !scopes.includes(listScope) ||
    data.reauthorization_reason === "scope_metadata_missing" ||
    (data.reauthorization_reason === "scope_insufficient" &&
      !Array.isArray(data.missing_scopes)) ||
    (data.missing_scopes != null &&
      (!Array.isArray(data.missing_scopes) ||
        data.missing_scopes.includes(listScope)))
  ) {
    throw new ProbeError("缺少本人作品列表权限或无法核实该权限。");
  }
  return data.open_id;
}

export function probe(run: Run, mode: "preview" | "read", now = Date.now()) {
  if (
    !Number.isSafeInteger(now) ||
    now - week < 1_000_000_000_000 ||
    now > 9_999_999_999_999
  ) {
    throw new ProbeError("需要以毫秒表示的当前时间。");
  }
  const start = now - week;
  const args = [
    "video",
    "list",
    "--count",
    String(pageSize),
    "--min-time",
    String(start),
    "--max-time",
    String(now),
  ];
  const owner = mode === "read" ? checkAccount(run) : null;
  const preview = result(run([...args, "--dry-run"]));
  const body = object(preview.body);
  const query = object(preview.query);
  if (
    preview.submitted !== false ||
    preview.method !== "POST" ||
    preview.url !== endpoint ||
    preview.scope !== listScope ||
    Object.keys(query).length !== 1 ||
    !Array.isArray(query.aid) ||
    query.aid.length !== 1 ||
    query.aid[0] !== "1090048" ||
    body.MinTime !== start ||
    body.MaxTime !== now ||
    body.Count !== pageSize ||
    Object.keys(body).length !== 3
  ) {
    throw new ProbeError("官方预览与限定的本人作品查询不一致，已停止。");
  }
  if (owner === null)
    return "预览通过。最近 7 天，最多 3 条，未向平台提交作品查询。";
  if (checkAccount(run) !== owner)
    throw new ProbeError("当前登录账号变化，未查询作品。");
  const data = result(run(args));
  return summarize(data, owner, start, now);
}
