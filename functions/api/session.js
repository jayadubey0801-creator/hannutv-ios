// functions/api/session.js (Cloudflare Pages Function - Device ID + IP Fallback Session Sync)
export async function onRequest(context) {
  const { request, env } = context;
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-cache"
  };
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ua = (request.headers.get("User-Agent") || "").slice(0, 80);

  if (request.method === "POST") {
    try {
      const body = await request.json();
      if (!body || !body.item) {
        return new Response(JSON.stringify({ ok: false, error: "Invalid payload" }), { status: 400, headers: cors });
      }
      const payload = JSON.stringify(Object.assign({}, body, { savedAt: Date.now() }));
      if (env && env.SESSION_KV) {
        if (body.deviceId) {
          await env.SESSION_KV.put(`dev:${String(body.deviceId).slice(0, 64)}`, payload, { expirationTtl: 1800 });
        }
        await env.SESSION_KV.put(`ip:${ip}:${ua}`, payload, { expirationTtl: 900 });
      }
      return new Response(JSON.stringify({ ok: true, kv: Boolean(env && env.SESSION_KV) }), { headers: cors });
    } catch {
      return new Response(JSON.stringify({ ok: false }), { status: 400, headers: cors });
    }
  }

  try {
    const url = new URL(request.url);
    const devId = (url.searchParams.get("deviceId") || "").slice(0, 64);
    let raw = null;
    if (env && env.SESSION_KV) {
      if (devId) raw = await env.SESSION_KV.get(`dev:${devId}`);
      if (!raw) raw = await env.SESSION_KV.get(`ip:${ip}:${ua}`);
    }
    return new Response(raw || JSON.stringify({ empty: true }), { headers: cors });
  } catch {
    return new Response(JSON.stringify({ empty: true }), { headers: cors });
  }
}
