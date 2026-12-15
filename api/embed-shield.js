export const config = {
  runtime: "edge",
};

const ALLOWED_EMBED_HOSTS = [
  "vidfast.vc", "www.vidfast.vc",
  "vidfast.pro", "www.vidfast.pro",
  "vidcore.net", "www.vidcore.net",
  "vidlink.pro", "www.vidlink.pro",
  "vidstuck.cc", "www.vidstuck.cc",
  "embed.vidrift.net", "vidrift.net",
  "www.nontongo.win", "nontongo.win",
  "www.2embed.cc", "2embed.cc",
  "web.screenscape.fun", "screenscape.fun"
];

export default function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  const reqUrl = new URL(req.url);

  // Permanently disable legacy datacenter video proxy (prevents Cloudflare block & black screen)
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: false, disabled: true, version: "5.4.0" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  }

  // Redirect any old cached iframe directly to real server
  const target = (reqUrl.searchParams.get("url") || "").trim();
  if (/^https?:\/\//i.test(target)) {
    try {
      const u = new URL(target);
      if (ALLOWED_EMBED_HOSTS.includes(u.hostname.toLowerCase())) {
        return Response.redirect(target, 302);
      }
    } catch {}
  }

  return new Response("HANNUTV Direct Clean Mode Active (v5.4.0)", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
  });
}
