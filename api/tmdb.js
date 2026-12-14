const TMDB_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzZDJkOTExNmM5ZGU3MjA5ZWUyNzdiYjhjYzlhZWVkOCIsIm5iZiI6MTc5MDI2OTE4NC42MjksInN1YiI6IjZhYjU1NzAwNzZiMTg1ODU3MGFjNDM4NSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.xZJX8fowhVhVJsgl-5wOW6Y7ZfUr9Zu_Ey1qMkhnPd0";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const rawPath = String(req.query.path || "");
    if (!rawPath || !rawPath.startsWith("/")) {
      return res.status(400).json({ error: "Missing valid TMDB path" });
    }
    const target = "https://api.themoviedb.org/3" + rawPath;
    const upstream = await fetch(target, {
      headers: {
        Authorization: "Bearer " + TMDB_TOKEN,
        Accept: "application/json",
        "User-Agent": "HANNUTV-Vercel-Proxy/2.0"
      }
    });
    const text = await upstream.text();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ error: "TMDB proxy error", detail: String(err && err.message || err) });
  }
}
