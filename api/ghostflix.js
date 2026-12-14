const BLOCKED_AD_DOMAINS = [
  "inkvm.com", "videom-din.site", "rajabets", "popads.net", "popcash.net",
  "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky",
  "propellerads", "hilltopads", "admaven", "1xbet", "bet365", "doubleclick.net",
  "googlesyndication.com", "histats.com", "mc.yandex.ru"
];

const CLEAN_PLAYER_INJECT = `<style>
  html, body { margin: 0 !important; padding: 0 !important; background: #000 !important; overflow: hidden !important; width: 100vw !important; height: 100vh !important; }
  header, nav, footer, .navbar, .site-header, .site-footer, .breadcrumb, .ad-banner, [class*="ad-"], [id*="ad-"] { display: none !important; }
  iframe, video, .player, #player, [class*="player"] { max-width: 100vw !important; max-height: 100vh !important; }
</style>
<script>
(function(){
  try {
    window.open = function(){ return null; };
    Object.defineProperty(window, 'open', { value: function(){ return null; }, writable: false });
  } catch(e){}
  const bad = ${JSON.stringify(BLOCKED_AD_DOMAINS)};
  document.addEventListener('click', function(ev){
    const a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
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

  const id = String(req.query.id || "").trim();
  const type = String(req.query.type || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(req.query.season || "1", 10) || 1);
  const episode = Math.max(1, parseInt(req.query.episode || "1", 10) || 1);
  const server = String(req.query.server || "").trim();

  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).send("Invalid TMDB id");
  }

  let target = `https://ghostflix.st/play?id=${encodeURIComponent(id)}&type=${type}`;
  if (type === "tv") target += `&season=${season}&episode=${episode}`;
  if (server) target += `&server=${encodeURIComponent(server)}`;

  try {
    const upstream = await fetch(target, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
        "Referer": "https://ghostflix.st/"
      }
    });

    const finalUrl = upstream.url || target;
    let html = await upstream.text();

    // Strip frame-busting CSP meta tags and known third-party ad scripts
    html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
    for (const host of BLOCKED_AD_DOMAINS) {
      const rx = new RegExp(`<script[^>]+${host.replace(/\./g, "\\.")}[^>]*>[\\s\\S]*?<\\/script>`, "gi");
      html = html.replace(rx, "");
    }

    const baseTag = `<base href="${finalUrl.replace(/"/g, "&quot;")}">`;
    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, m => m + baseTag + CLEAN_PLAYER_INJECT);
    } else {
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${baseTag}${CLEAN_PLAYER_INJECT}</head><body>${html}</body></html>`;
    }

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, no-cache");
    return res.status(200).send(html);
  } catch (err) {
    // Graceful HTML fallback redirecting iframe directly to GhostFlix if server fetch blocked by CF
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target.replace(/"/g, "&quot;")}"></head><body style="margin:0;background:#000;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">Opening GhostFlix...</body></html>`);
  }
}
