export const config = {
  runtime: "edge",
};

const AD_SEG_RX = /(promo|preroll|pre-roll|bumper|advert|doubleclick|exoclick|juicyads|tsyndicate|adsterra|popads|monetag|rajabets|1xbet|parimatch)/i;

function absUrl(rel, base) {
  try { return new URL(rel, base).href; } catch { return rel; }
}

function stripAdDiscontinuities(m3u8Text) {
  // Remove short discontinuity ad pods whose segment URLs match known promo/ad markers
  const lines = m3u8Text.split(/\r?\n/);
  const out = [];
  let inAdPod = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("#EXT-X-DISCONTINUITY")) {
      // Look ahead up to 12 lines to see if this pod is an ad/promo block
      let isAd = false;
      for (let j = i + 1; j < Math.min(lines.length, i + 14); j++) {
        if (lines[j].startsWith("#EXT-X-DISCONTINUITY")) break;
        if (!lines[j].startsWith("#") && AD_SEG_RX.test(lines[j])) { isAd = true; break; }
      }
      if (isAd) { inAdPod = true; continue; }
      if (inAdPod) { inAdPod = false; continue; }
    }
    if (inAdPod) continue;
    out.push(l);
  }
  return out.join("\n");
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        "Access-Control-Allow-Headers": "Range, Content-Type, Accept"
      }
    });
  }

  const reqUrl = new URL(req.url);
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, engine: "htv-hls-native-0ad", version: "6.5.0" }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }

  const target = (reqUrl.searchParams.get("u") || "").trim();
  const ref = (reqUrl.searchParams.get("ref") || "").trim();
  const org = (reqUrl.searchParams.get("org") || "").trim();
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("Missing stream URL", { status: 400, headers: { "Access-Control-Allow-Origin": "*" } });
  }

  let tUrl;
  try { tUrl = new URL(target); } catch { return new Response("Bad URL", { status: 400 }); }

  const refHdr = (ref && /^https?:\/\//i.test(ref)) ? ref : (tUrl.origin + "/");
  const orgHdr = (org && /^https?:\/\//i.test(org)) ? org : new URL(refHdr).origin;
  const hdrs = {
    "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
    "Accept": "*/*",
    "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
    "Referer": refHdr,
    "Origin": orgHdr
  };
  const rng = req.headers.get("range");
  if (rng) hdrs["Range"] = rng;

  try {
    const upstream = await fetch(target, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      redirect: "follow",
      headers: hdrs
    });
    if (!upstream.ok && upstream.status !== 206) {
      return new Response("Upstream stream status " + upstream.status, {
        status: upstream.status,
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }

    const ct = (upstream.headers.get("content-type") || "").toLowerCase();
    const isM3u8 = target.toLowerCase().includes(".m3u8") || ct.includes("mpegurl") || ct.includes("x-mpegurl");

    if (isM3u8 && req.method !== "HEAD") {
      const finalBase = upstream.url || target;
      let text = await upstream.text();
      if (text.includes("#EXTM3U")) {
        text = stripAdDiscontinuities(text);
        const proxySelf = reqUrl.origin + "/api/hls-proxy";
        const wrapUrl = (raw) => {
          const full = absUrl(raw.trim(), finalBase);
          return `${proxySelf}?u=${encodeURIComponent(full)}&ref=${encodeURIComponent(refHdr)}&org=${encodeURIComponent(orgHdr)}`;
        };
        const rewritten = text.split(/\r?\n/).map(line => {
          const trimmed = line.trim();
          if (!trimmed) return line;
          if (trimmed.startsWith("#")) {
            // Rewrite URI="..." inside #EXT-X-KEY, #EXT-X-MAP, #EXT-X-MEDIA, #EXT-X-I-FRAME-STREAM-INF
            return line.replace(/URI="([^"]+)"/gi, (_, u) => `URI="${wrapUrl(u)}"`);
          }
          return wrapUrl(trimmed);
        }).join("\n");

        return new Response(rewritten, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store"
          }
        });
      }
    }

    const outHdrs = new Headers();
    outHdrs.set("Access-Control-Allow-Origin", "*");
    outHdrs.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    outHdrs.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
    for (const k of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const v = upstream.headers.get(k);
      if (v) outHdrs.set(k, v);
    }
    outHdrs.set("Cache-Control", "public, max-age=300");

    return new Response(req.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers: outHdrs
    });
  } catch {
    return new Response("HLS Proxy Error", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
  }
}
