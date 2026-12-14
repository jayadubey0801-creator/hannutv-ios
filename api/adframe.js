export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const target = String(req.query.url || "");
  if (!/^https?:\/\//i.test(target)) {
    return res.status(400).send("Invalid ad URL");
  }

  try {
    const upstream = await fetch(target, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
        "Referer": "https://hannutv.blogspot.com/"
      }
    });

    const finalUrl = upstream.url || target;
    const ct = upstream.headers.get("content-type") || "text/html; charset=utf-8";

    // Intentionally DO NOT forward X-Frame-Options or CSP frame-ancestors so full-screen ad renders cleanly!
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

    if (ct.includes("text/html")) {
      let html = await upstream.text();
      // Remove any meta frame-busting CSP tags
      html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
      const baseTag = `<base href="${finalUrl.replace(/"/g, "&quot;")}" target="_blank">`;
      const guard = `<style>html,body{margin:0;padding:0;max-width:100vw;min-height:100dvh;overflow-x:hidden;}</style>`
        + `<script>(function(){try{window.onbeforeunload=null;}catch(e){}})();<\/script>`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, m => m + baseTag + guard);
      } else {
        html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${baseTag}${guard}</head><body>${html}</body></html>`;
      }
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(html);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", ct);
    return res.status(upstream.status).send(buf);
  } catch (err) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(`<!DOCTYPE html><html><body style="margin:0;background:#08070C;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:24px;"><div><h3 style="margin:0 0 8px;">HANNUTV Sponsored</h3><p style="opacity:.75;font-size:13px;">Loading sponsor offer...</p></div></body></html>`);
  }
}
