export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const p = String(req.query.path || "");
    if (!p || !/^\/(w\d+|original)\/[a-zA-Z0-9_.-]+$/.test(p)) {
      return res.status(400).send("Invalid image path");
    }
    const upstream = await fetch("https://image.tmdb.org/t/p" + p);
    if (!upstream.ok) return res.status(upstream.status).send("Image not found");
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=604800");
    return res.status(200).send(buf);
  } catch {
    return res.status(502).send("Image proxy error");
  }
}
