const BLOCKED_HOSTS = [
  "inkvm.com", "videom-din.site", "rajabets", "popads.net", "popcash.net",
  "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky",
  "propellerads", "hilltopads", "adsterra", "doubleclick.net", "1xbet", "bet365"
];

const ANTI_POPUP_SCRIPT = `<script>
(function(){
  try {
    window.open = function(){ return null; };
    Object.defineProperty(window, 'open', { value: function(){ return null; }, writable: false });
  } catch(e){}
  const bad = ${JSON.stringify(BLOCKED_HOSTS)};
  document.addEventListener('click', function(ev){
    let a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
    if (a && a.href) {
      const h = a.href.toLowerCase();
      if (bad.some(b => h.includes(b)) || a.target === '_blank') {
        ev.preventDefault(); ev.stopImmediatePropagation(); return false;
      }
    }
  }, true);
})();
</script>`;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const target = String(req.query.url || "");
  if (!/^https?:\/\//i.test(target)) {
    return res.status(400).send("Invalid proxy URL");
  }

  const isDl = req.query.dl === "1";
  const dlName = String(req.query.name || "HANNUTV_Video.mp4").replace(/[^a-zA-Z0-9._ -]/g, "_");

  try {
    const u = new URL(target);
    const upstream = await fetch(target, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
        "Referer": u.origin + "/",
        "Origin": u.origin,
        "Accept": "*/*"
      }
    });

    const ct = upstream.headers.get("content-type") || "application/octet-stream";

    if (isDl) {
      res.setHeader("Content-Type", ct);
      res.setHeader("Content-Disposition", `attachment; filename="${dlName}"`);
      const buf = Buffer.from(await upstream.arrayBuffer());
      return res.status(upstream.status).send(buf);
    }

    if (ct.includes("text/html")) {
      let html = await upstream.text();
      // Strip known ad/popunder script tags
      for (const h of BLOCKED_HOSTS) {
        const rx = new RegExp(`<script[^>]+${h.replace(/\./g, "\\.")}[^>]*>[\\s\\S]*?<\\/script>`, "gi");
        html = html.replace(rx, "");
      }
      // Inject <base> + anti-popup script
      const baseTag = `<base href="${u.origin}/">`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, m => m + baseTag + ANTI_POPUP_SCRIPT);
      } else {
        html = baseTag + ANTI_POPUP_SCRIPT + html;
      }
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      return res.status(upstream.status).send(html);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "s-maxage=60");
    return res.status(upstream.status).send(buf);
  } catch (err) {
    return res.status(502).send("Proxy error: " + String(err && err.message || err));
  }
}
