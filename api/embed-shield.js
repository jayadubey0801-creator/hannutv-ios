export const config = {
  runtime: "edge",
};

const ALLOWED_EMBED_HOSTS = [
  "embed.vidrift.net", "vidrift.net",
  "vidstuck.cc", "www.vidstuck.cc",
  "vidfast.vc", "www.vidfast.vc",
  "vidfast.pro", "www.vidfast.pro",
  "web.screenscape.fun", "screenscape.fun",
  "player.autoembed.cc", "autoembed.cc",
  "vidsrc.xyz", "www.vidsrc.xyz",
  "vidsrc.cc", "www.vidsrc.cc",
  "moviesapi.club", "www.moviesapi.club",
  "vidlink.pro", "www.vidlink.pro",
  "www.nontongo.win", "nontongo.win",
  "www.2embed.cc", "2embed.cc",
  "vidcore.net", "www.vidcore.net"
];

export default function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  const reqUrl = new URL(req.url);

  // Permanently disable legacy v4.7/v4.8 datacenter video proxy on all phones
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: false, disabled: true, version: "5.3.0" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  }

  // Redirect any old cached iframe directly to real server (eliminates Cloudflare block & black screen)
  const target = (reqUrl.searchParams.get("url") || "").trim();
  if (/^https?:\/\//i.test(target)) {
    try {
      const u = new URL(target);
      if (ALLOWED_EMBED_HOSTS.includes(u.hostname.toLowerCase())) {
        return Response.redirect(target, 302);
      }
    } catch {}
  }

  return new Response("Direct Zero-Popup Mode Active (v5.3.0)", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
  });
}
