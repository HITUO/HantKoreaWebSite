const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

function authorized(request, env) {
  const expected = env.ADMIN_TOKEN || "";
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied || supplied.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  return diff === 0;
}

function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "请求来源无效。" }, 403);
  if (!authorized(request, env)) return json({ ok: false, error: "管理员验证失败。" }, 401);
  if (!env.DB) return json({ ok: false, error: "数据库尚未配置。" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "请求内容无效。" }, 400); }
  if (body.action === "verify") return json({ ok: true });
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id < 1) return json({ ok: false, error: "留言编号无效。" }, 400);
  try {
    if (body.action === "reply") {
      const reply = String(body.reply || "").trim();
      if (!reply || reply.length > 500) return json({ ok: false, error: "回复必须为 1–500 个字符。" }, 400);
      const result = await env.DB.prepare("UPDATE comments SET reply = ?, replied_at = datetime('now') WHERE id = ? AND hidden = 0").bind(reply, id).run();
      if (!result.meta.changes) return json({ ok: false, error: "留言不存在或已删除。" }, 404);
      return json({ ok: true });
    }
    if (body.action === "delete") {
      const result = await env.DB.prepare("UPDATE comments SET hidden = 1 WHERE id = ? AND hidden = 0").bind(id).run();
      if (!result.meta.changes) return json({ ok: false, error: "留言不存在或已删除。" }, 404);
      return json({ ok: true });
    }
    return json({ ok: false, error: "不支持的管理操作。" }, 400);
  } catch {
    return json({ ok: false, error: "管理操作失败，请稍后重试。" }, 500);
  }
}