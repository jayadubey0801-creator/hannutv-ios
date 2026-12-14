const BLOCKED_AD_RX = /(savantwaxwing|inkvm\.com|videom-din|rajabets|popads|popcash|onclicka|acscdn|exoclick|juicyads|trafficjunky|propellerads|hilltopads|admaven|monetag|omg10\.com|1xbet|bet365|vidnest\.fun|doubleclick|googlesyndication|histats|mc\.yandex|highrevenueformat|highperformanceformat|effectivegatecpm|profitableratecpm|topcreativeformat|bancadeltempoidea|adsterra|chaturbate|stripchat|bongacams|livejasmin|exosrv|tsyndicate|realsrv|a-ads|adskeeper|mgid|taboola|outbrain)/i;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range, Accept, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const rawU = String(req.query.u || "").trim();
  const rawP = String(req.query.p || "").trim();

  let target = "";
  if (rawU && /^https?:\/\//i.test(rawU)) {
    target = rawU;
  } else if (rawP && rawP.startsWith("/")) {
    // Preserve extra query parameters passed alongside ?p=...
    const extras = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query || {})) {
      if (k === "p" || k === "u") continue;
      if (Array.isArray(v)) v.forEach(item => extras.append(k, String(item)));
      else if (v !== undefined) extras.append(k, String(v));
    }
    const qs = extras.toString();
    const sep = rawP.includes("?") ? "&" : "?";
    target = "https://ghostflix.st" + rawP + (qs ? sep + qs : "");
  } else {
    return res.status(400).send("Missing target");
  }

  // Strictly block third-party ad/popunder/sticker hosts at the Vercel edge!
  if (BLOCKED_AD_RX.test(target)) {
    res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    return res.status(200).send("/* HANNUTV AI Shield: blocked ad */");
  }

  try {
    const clientIp = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const hdrs = {
      "User-Agent": req.headers["user-agent"] || "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
      "Accept": req.headers["accept"] || "*/*",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": "https://ghostflix.st/",
      "Origin": "https://ghostflix.st",
      "Cookie": "ads=false; adsEnabled=false; showAds=false; gf_ads=0"
    };
    if (clientIp) hdrs["X-Forwarded-For"] = clientIp;
    if (req.headers["range"]) hdrs["Range"] = req.headers["range"];
    if (req.headers["content-type"]) hdrs["Content-Type"] = req.headers["content-type"];

    const fetchOpts = {
      method: req.method === "POST" ? "POST" : (req.method === "HEAD" ? "HEAD" : "GET"),
      redirect: "follow",
      headers: hdrs
    };
    if (req.method === "POST" && req.body !== undefined) {
      fetchOpts.body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    }

    const upstream = await fetch(target, fetchOpts);
    const ct = upstream.headers.get("content-type") || "application/octet-stream";

    res.setHeader("Content-Type", ct);
    if (upstream.headers.get("content-range")) res.setHeader("Content-Range", upstream.headers.get("content-range"));
    if (upstream.headers.get("accept-ranges")) res.setHeader("Accept-Ranges", upstream.headers.get("accept-ranges"));
    if (ct.includes("javascript") || ct.includes("css") || ct.includes("font") || ct.includes("image")) {
      res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    } else {
      res.setHeader("Cache-Control", "no-store");
    }

    if (req.method === "HEAD") return res.status(upstream.status).end();
    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(buf);
  } catch (err) {
    return res.status(502).send("Proxy error");
  }
}
