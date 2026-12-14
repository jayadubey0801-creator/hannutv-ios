const BLOCKED_AD_RX = /(savantwaxwing|inkvm\.com|videom-din|rajabets|popads|popcash|onclicka|acscdn|exoclick|juicyads|trafficjunky|propellerads|hilltopads|admaven|monetag|omg10\.com|1xbet|bet365|vidnest\.fun|doubleclick|googlesyndication|histats|mc\.yandex|highrevenueformat|highperformanceformat|effectivegatecpm|profitableratecpm)/i;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range, Accept");
  if (req.method === "OPTIONS") return res.status(200).end();

  const rawU = String(req.query.u || "").trim();
  const rawP = String(req.query.p || "").trim();

  let target = "";
  if (rawU && /^https?:\/\//i.test(rawU)) {
    target = rawU;
  } else if (rawP && rawP.startsWith("/")) {
    target = "https://ghostflix.st" + rawP;
  } else {
    return res.status(400).send("Missing target");
  }

  // Strictly block third-party ad/popunder/sticker hosts at the proxy edge!
  if (BLOCKED_AD_RX.test(target)) {
    res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    return res.status(200).send("/* blocked ad */");
  }

  try {
    const u = new URL(target);
    const hdrs = {
      "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
      "Accept": req.headers["accept"] || "*/*",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": "https://ghostflix.st/",
      "Origin": "https://ghostflix.st"
    };
    if (req.headers["range"]) hdrs["Range"] = req.headers["range"];

    const upstream = await fetch(target, { redirect: "follow", headers: hdrs });
    const ct = upstream.headers.get("content-type") || "application/octet-stream";

    res.setHeader("Content-Type", ct);
    if (upstream.headers.get("content-range")) res.setHeader("Content-Range", upstream.headers.get("content-range"));
    if (upstream.headers.get("accept-ranges")) res.setHeader("Accept-Ranges", upstream.headers.get("accept-ranges"));
    if (ct.includes("javascript") || ct.includes("css") || ct.includes("font") || ct.includes("image")) {
      res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    } else {
      res.setHeader("Cache-Control", "no-store");
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(buf);
  } catch (err) {
    return res.status(502).send("Proxy error");
  }
}
