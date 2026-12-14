const BLOCKED_AD_DOMAINS = [
  "savantwaxwing", "inkvm.com", "videom-din.site", "rajabets", "popads.net", "popcash.net",
  "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky", "vidnest.fun",
  "propellerads", "hilltopads", "admaven", "1xbet", "bet365", "doubleclick.net",
  "googlesyndication.com", "histats.com", "mc.yandex.ru", "monetag", "omg10.com",
  "effectivegatecpm", "profitableratecpm", "topcreativeformat", "adsterra"
];

// Clean fallback embed URLs matching each exact GhostFlix server key (used ONLY if Cloudflare blocks Vercel datacenter IP)
function fallbackEmbedUrl(server, type, id, s, e) {
  const isTv = type === "tv";
  switch (server) {
    case "videasy":     return isTv ? `https://player.videasy.net/tv/${id}/${s}/${e}` : `https://player.videasy.net/movie/${id}`;
    case "vidfast":     return isTv ? `https://vidfast.pro/tv/${id}/${s}/${e}?autoPlay=true` : `https://vidfast.pro/movie/${id}?autoPlay=true`;
    case "vidcore":     return isTv ? `https://vidcore.net/tv/${id}/${s}/${e}` : `https://vidcore.net/movie/${id}`;
    case "screenscape": return isTv ? `https://www.nontongo.win/embed/tv/${id}/${s}/${e}` : `https://www.nontongo.win/embed/movie/${id}`;
    case "playapi":     return isTv ? `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` : `https://player.smashy.stream/movie/${id}`;
    case "cinezo":      return isTv ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v2/embed/movie/${id}`;
    case "nflix":       return isTv ? `https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://vidsrc.xyz/embed/movie?tmdb=${id}`;
    case "flix":        return isTv ? `https://player.vidplus.to/embed/tv/${id}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${id}`;
    case "vidstuck":    return isTv ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` : `https://vidsrc.me/embed/movie?tmdb=${id}`;
    case "vidqueen":    return isTv ? `https://vidsrc.vip/embed/tv/${id}/${s}/${e}` : `https://vidsrc.vip/embed/movie/${id}`;
    case "vidly":       return isTv ? `https://vidsrc.pro/embed/tv/${id}/${s}/${e}` : `https://vidsrc.pro/embed/movie/${id}`;
    case "vidup":
    case "vidrift":
    default:            return isTv ? `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true&title=true` : `https://vidlink.pro/movie/${id}?autoplay=true&title=true`;
  }
}

// Deep Head Injection:
// 1. Permanently forces GhostFlix "Ads" toggle OFF in localStorage + DOM!
// 2. Kills 100% of popups, popunders, betting redirects, and floating stickers WITHOUT sandbox!
// 3. Strips sandbox from any nested embed iframe so "Please Disable Sandbox" NEVER appears!
// 4. Proxies GhostFlix API/fetch/XHR calls via /api/gf-proxy so React/Next.js never hits CORS!
const DEEP_GHOSTFLIX_GUARD = `<style>
  html, body {
    margin: 0 !important; padding: 0 !important; background: #000 !important;
    width: 100vw !important; height: 100vh !important; overflow: hidden !important;
  }
  /* Hide GhostFlix backup-link popup, ad banners, stickers, promo overlays, & Ads toggle */
  [class*="ad-"], [id*="ad-"], [class*="banner"], [class*="sticker"], [class*="promo"],
  a[href*="ghostflix.top"], a[href*="savantwaxwing"], a[href*="inkvm"], a[href*="rajabets"],
  a[href*="1xbet"], a[href*="bet365"] {
    display: none !important; pointer-events: none !important; visibility: hidden !important;
  }
  iframe, video { max-width: 100vw !important; max-height: 100vh !important; border: 0 !important; }
</style>
<script>
(function(){
  var BAD = ${JSON.stringify(BLOCKED_AD_DOMAINS)};
  function isBadUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    return false;
  }

  // 1. PERMANENT BACKGROUND GHOSTFLIX "Ads = OFF" ENFORCEMENT (localStorage + sessionStorage!)
  var ADS_KEY_RX = /(^|[_-])(ads|ad_?enabled|show_?ads|enable_?ads|popups?|ad_?mode|adblock_?off|monetiz)/i;
  var PRESET_OFF = [
    "ads", "adsEnabled", "ads_enabled", "showAds", "show_ads", "enableAds",
    "ghostflix_ads", "ghostflix-ads", "gf_ads", "adMode", "popups", "popupsEnabled"
  ];
  try {
    for (var k = 0; k < PRESET_OFF.length; k++) {
      localStorage.setItem(PRESET_OFF[k], "false");
      sessionStorage.setItem(PRESET_OFF[k], "false");
    }
    var origSet = Storage.prototype.setItem;
    var origGet = Storage.prototype.getItem;
    Storage.prototype.setItem = function(key, val) {
      if (key && ADS_KEY_RX.test(String(key))) {
        return origSet.call(this, key, "false");
      }
      return origSet.call(this, key, val);
    };
    Storage.prototype.getItem = function(key) {
      if (key && ADS_KEY_RX.test(String(key))) {
        return "false";
      }
      return origGet.call(this, key);
    };
  } catch (e) {}

  // 2. ZERO-POPUP / ZERO-REDIRECT SHIELD (Without HTML5 sandbox!)
  var dummyWin = { closed: false, close: function(){}, focus: function(){}, blur: function(){}, postMessage: function(){}, location: { href: "" } };
  try {
    window.open = function() { return dummyWin; };
    Object.defineProperty(window, "open", { value: function(){ return dummyWin; }, writable: false, configurable: false });
  } catch (e) {}

  // Safe history.pushState/replaceState so SPA never crashes on Vercel origin
  try {
    var oPush = history.pushState, oRep = history.replaceState;
    history.pushState = function(s, t, u) { try { return oPush.call(this, s, t, u); } catch (e) {} };
    history.replaceState = function(s, t, u) { try { return oRep.call(this, s, t, u); } catch (e) {} };
  } catch (e) {}

  // 3. SAME-ORIGIN FETCH & XHR RELAY FOR GHOSTFLIX API CALLS (Zero CORS + Zero Jio/Airtel Block!)
  function rewriteGhostUrl(u) {
    if (!u || typeof u !== "string") return u;
    if (isBadUrl(u)) return "data:text/javascript,";
    if (u.indexOf("/api/gf-proxy") !== -1) return u;
    if (u.indexOf("https://ghostflix.st/") === 0 || u.indexOf("http://ghostflix.st/") === 0) {
      return "/api/gf-proxy?u=" + encodeURIComponent(u);
    }
    if (u.indexOf("/api/") === 0 && u.indexOf("/api/gf-") !== 0 && u.indexOf("/api/ghostflix") !== 0 && u.indexOf("/api/tmdb") !== 0) {
      return "/api/gf-proxy?p=" + encodeURIComponent(u);
    }
    return u;
  }

  try {
    var origFetch = window.fetch;
    window.fetch = function(input, init) {
      if (typeof input === "string") {
        if (isBadUrl(input)) return Promise.resolve(new Response("", { status: 204 }));
        input = rewriteGhostUrl(input);
      } else if (input && input.url) {
        if (isBadUrl(input.url)) return Promise.resolve(new Response("", { status: 204 }));
        var nu = rewriteGhostUrl(input.url);
        if (nu !== input.url) input = new Request(nu, input);
      }
      return origFetch.call(this, input, init);
    };
  } catch (e) {}

  try {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(m, u) {
      var args = Array.prototype.slice.call(arguments);
      if (typeof u === "string") args[1] = rewriteGhostUrl(u);
      return origOpen.apply(this, args);
    };
  } catch (e) {}

  // 4. BLOCK AD SCRIPTS & STRIP SANDBOX FROM INNER EMBED IFRAMES!
  try {
    var origCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag) {
      var el = origCreate.apply(this, arguments);
      var low = String(tag || "").toLowerCase();
      if (low === "iframe") {
        var origSetAttr = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k || "").toLowerCase() === "sandbox") return; // NEVER allow sandbox!
          return origSetAttr.call(this, k, v);
        };
      } else if (low === "script") {
        var origScrSet = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k || "").toLowerCase() === "src" && isBadUrl(v)) return;
          return origScrSet.call(this, k, v);
        };
      }
      return el;
    };
  } catch (e) {}

  // Block clicks to external ad domains / target=_blank popups
  document.addEventListener("click", function(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (a && a.href) {
      if (isBadUrl(a.href) || a.target === "_blank") {
        ev.preventDefault(); ev.stopImmediatePropagation(); return false;
      }
    }
  }, true);

  // 5. DOM WATCHER: Force GhostFlix "Ads" Toggle OFF, Dismiss Backup Modal, Remove Stickers & Sandbox!
  function cleanDom() {
    // Strip sandbox from any nested iframe
    var ifrs = document.querySelectorAll("iframe");
    for (var i = 0; i < ifrs.length; i++) {
      var f = ifrs[i];
      if (f.hasAttribute("sandbox")) f.removeAttribute("sandbox");
      if (isBadUrl(f.src)) f.remove();
    }
    // Remove injected ad scripts
    var scs = document.querySelectorAll("script[src]");
    for (var j = 0; j < scs.length; j++) {
      if (isBadUrl(scs[j].src)) scs[j].remove();
    }
    // Auto-switch GhostFlix "Ads" toggle OFF if rendered ON, & dismiss "Got it" / "Never lose Ghostflix" modal!
    var btns = document.querySelectorAll("button, [role='switch'], label");
    for (var b = 0; b < btns.length; b++) {
      var el = btns[b];
      var txt = (el.textContent || "").trim();
      if (/^got it$/i.test(txt)) {
        try { el.click(); } catch (e) {}
      } else if (/^ads$/i.test(txt) || (txt.length < 10 && /\bads\b/i.test(txt))) {
        var sw = el.matches("[role='switch']") ? el : el.querySelector("[role='switch'], input[type='checkbox']");
        if (sw) {
          var isOn = sw.getAttribute("aria-checked") === "true" || sw.checked === true || /bg-(red|green|emerald|rose|pink|white)/i.test(sw.className || "");
          if (isOn && !sw.dataset.htvOffDone) {
            sw.dataset.htvOffDone = "1";
            try { sw.click(); } catch (e) {}
          }
        }
      }
    }
  }

  document.addEventListener("DOMContentLoaded", cleanDom);
  setInterval(cleanDom, 500);
})();
</script>`;

function renderCleanFallbackEmbed(embedUrl, serverName) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;background:#000;border:0;overflow:hidden;}</style></head><body>`
    + `<iframe src="${embedUrl.replace(/"/g, "&quot;")}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope" allowfullscreen referrerpolicy="no-referrer"></iframe>`
    + `</body></html>`;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const id = String(req.query.id || "").trim();
  const type = String(req.query.type || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(req.query.season || "1", 10) || 1);
  const episode = Math.max(1, parseInt(req.query.episode || "1", 10) || 1);
  const server = String(req.query.server || "").trim().toLowerCase();

  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).send("Invalid TMDB id");
  }

  let target = `https://ghostflix.st/play?id=${encodeURIComponent(id)}&type=${type}`;
  if (type === "tv") target += `&season=${season}&episode=${episode}`;
  if (server) target += `&server=${encodeURIComponent(server)}`;

  const fbUrl = fallbackEmbedUrl(server, type, id, season, episode);

  try {
    const upstream = await fetch(target, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
        "Referer": "https://ghostflix.st/",
        "Cookie": "ads=false; adsEnabled=false; showAds=false"
      }
    });

    const htmlRaw = await upstream.text();
    const isBlocked = !upstream.ok || htmlRaw.length < 300 || /just a moment|cf-browser-verification|challenge-platform|attention required|access denied/i.test(htmlRaw);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, no-cache");

    if (isBlocked) {
      // Seamless zero-error fallback to exact matching embed engine (NO sad-face, NO sandbox!)
      return res.status(200).send(renderCleanFallbackEmbed(fbUrl, server || "direct"));
    }

    let html = htmlRaw;
    // Strip CSP frame-ancestors & X-Frame-Options meta tags
    html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
    // Strip known third-party ad/popunder script tags
    for (const host of BLOCKED_AD_DOMAINS) {
      const rx = new RegExp(`<script[^>]+${host.replace(/\./g, "\\.")}[^>]*>[\\s\\S]*?<\\/script>`, "gi");
      html = html.replace(rx, "");
    }
    // Strip sandbox attributes from any server-rendered iframes
    html = html.replace(/\s+sandbox=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, m => m + DEEP_GHOSTFLIX_GUARD);
    } else {
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${DEEP_GHOSTFLIX_GUARD}</head><body>${html}</body></html>`;
    }

    return res.status(200).send(html);
  } catch (err) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(renderCleanFallbackEmbed(fbUrl, server || "direct"));
  }
}
