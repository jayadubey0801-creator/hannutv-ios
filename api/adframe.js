export const config = {
  runtime: "edge",
};

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS"
      }
    });
  }

  const reqUrl = new URL(req.url);

  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, mode: "direct-adsterra-v5.7", version: "5.7.0" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  }

  // Direct 302 redirect to real Adsterra invoke.js (uses user's real mobile IP instead of Vercel datacenter IP)
  if (reqUrl.searchParams.get("adjs") === "1") {
    const key = (reqUrl.searchParams.get("k") || "").replace(/[^a-zA-Z0-9]/g, "");
    if (!key) return new Response("", { status: 400 });
    return Response.redirect(`https://www.highrevenueformat.com/${key}/invoke.js`, 302);
  }

  // Direct 302 redirect to real Adsterra Smartlink (fixes blank white screen on iOS PWA & counts real CPM!)
  const target = (reqUrl.searchParams.get("url") || "").trim();
  if (/^https?:\/\//i.test(target)) {
    return Response.redirect(target, 302);
  }

  return new Response("HANNUTV Direct Adsterra Relay v5.7", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
  });
}
