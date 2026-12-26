const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

async function hash(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ok: false, error: "留言服务尚未完成配置，请稍后再来。" }, 503);
  try {
    const [rows, total] = await Promise.all([
      env.DB.prepare("SELECT id, nickname, content, created_at, reply, replied_at FROM comments WHERE hidden = 0 ORDER BY id DESC LIMIT 100").all(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM comments WHERE hidden = 0").first()
    ]);
    return json({ ok: true, comments: rows.results || [], total: Number(total?.total || 0) });
  } catch {
    return json({ ok: false, error: "读取留言失败，请稍后重试。" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "请求来源无效。" }, 403);
  if (!env.DB) return json({ ok: false, error: "留言服务尚未完成配置，请稍后再来。" }, 503);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ ok: false, error: "请求格式无效。" }, 415);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "无法解析提交内容。" }, 400); }
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });
  const nickname = String(body.nickname || "").trim();
  const content = String(body.content || "").trim();
  if (!nickname || nickname.length > 24) return json({ ok: false, error: "昵称必须为 1–24 个字符。" }, 400);
  if (!content || content.length > 500) return json({ ok: false, error: "留言必须为 1–500 个字符。" }, 400);
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(content)) return json({ ok: false, error: "留言包含不支持的控制字符。" }, 400);

  try {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!env.RATE_LIMIT_SALT) return json({ ok: false, error: "留言服务尚未完成安全配置，请稍后再来。" }, 503);
    const ipHash = await hash(env.RATE_LIMIT_SALT + ":" + ip);
    const recent = await env.DB.prepare("SELECT COUNT(*) AS total FROM rate_limits WHERE ip_hash = ? AND created_at > datetime('now', '-10 minutes')").bind(ipHash).first();
    if (Number(recent?.total || 0) >= 3) return json({ ok: false, error: "提交太频繁，请 10 分钟后再试。" }, 429);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO rate_limits (ip_hash, created_at) VALUES (?, datetime('now'))").bind(ipHash),
      env.DB.prepare("INSERT INTO comments (nickname, content, created_at, hidden) VALUES (?, ?, datetime('now'), 0)").bind(nickname, content),
      env.DB.prepare("DELETE FROM rate_limits WHERE created_at < datetime('now', '-1 day')")
    ]);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "保存留言失败，请稍后重试。" }, 500);
  }
}