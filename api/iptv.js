export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  const target = String(req.query.url || "https://iptv-org.github.io/iptv/index.m3u");
  if (!/^https?:\/\//i.test(target)) return res.status(400).send("Invalid URL");

  try {
    const upstream = await fetch(target, {
      headers: { "User-Agent": "HANNUTV-IPTV/2.0" }
    });
    const text = await upstream.text();
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
    return res.status(upstream.status).send(text);
  } catch {
    return res.status(502).send("IPTV fetch failed");
  }
}
