export const pageSize = 3;

export type Run = (args: string[]) => string;
export class ProbeError extends Error {}

export function checkFees(message: string) {
  if (
    /付费|支付|收费|计费|扣费|扣款|充值|费用|资费|余额不足|订购|购买|billing|payment|purchase|insufficient[_ -]funds|(?:fee|charge|pay)[_ -]required|charges? apply|paid plan/i.test(
      message,
    )
  ) {
    throw new ProbeError("出现收费提示，已停止。");
  }
}

export function object(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ProbeError("无法识别官方工具的返回结构。");
  }
  return value as Record<string, unknown>;
}

function decode(raw: string) {
  try {
    // 在数字转为浮点值之前保留大整数的原始十进制文本。
    return JSON.parse(raw, (_key, value, context?: { source?: string }) =>
      typeof value === "number" &&
      Number.isInteger(value) &&
      !Number.isSafeInteger(value)
        ? context?.source
        : value,
    );
  } catch {
    checkFees(raw);
    throw new ProbeError("官方工具没有返回有效的 JSON。");
  }
}

function checkNotices(fields: Record<string, unknown>) {
  // 只检查状态和诊断信息，作品标题中的“收费”等字样不属于平台提示。
  for (const key of [
    "error",
    "message",
    "msg",
    "warning",
    "warnings",
    "status",
    "status_msg",
    "StatusMessage",
    "err_msg",
    "error_message",
    "description",
    "error_code",
    "code",
  ]) {
    if (fields[key] != null) checkFees(JSON.stringify(fields[key]));
  }
  if (
    fields.fee_required ||
    fields.pay_required ||
    fields.payment_required ||
    fields.purchase_required
  ) {
    throw new ProbeError("出现收费提示，已停止。");
  }
}

function checkStatus(fields: Record<string, unknown>) {
  for (const key of [
    "code",
    "error_code",
    "sub_error_code",
    "err_no",
    "status_code",
    "StatusCode",
  ]) {
    if (key in fields && fields[key] !== 0 && fields[key] !== "0") {
      throw new ProbeError("平台返回业务错误，已停止。");
    }
  }
  if (
    fields.ok === false ||
    fields.success === false ||
    fields.error ||
    (typeof fields.status === "string" &&
      /^(failed|error|denied|forbidden)$/i.test(fields.status))
  ) {
    throw new ProbeError("平台返回业务错误，已停止。");
  }
}

export function result(raw: string) {
  const envelope = object(decode(raw));
  const parts = [envelope];
  // 只沿已知的响应层级读取状态。业务错误也可能在 HTTP 成功响应内。
  if (envelope.meta != null) parts.push(object(envelope.meta));
  let section = envelope;
  for (let depth = 0; depth <= 2; depth++) {
    for (const base of [section.BaseResp, section.base_resp, section.extra]) {
      if (base != null) parts.push(object(base));
    }
    if (section.data == null || depth === 2) break;
    section = object(section.data);
    parts.push(section);
  }
  parts.forEach(checkNotices);
  parts.forEach(checkStatus);
  if (envelope.ok !== true)
    throw new ProbeError("官方工具未确认成功，请核对授权或网络状态。");
  return object(envelope.data);
}
