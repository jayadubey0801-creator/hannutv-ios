const BLOCKED_AD_DOMAINS = [
  "savantwaxwing", "inkvm.com", "videom-din.site", "rajabets", "popads.net", "popcash.net",
  "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky", "vidnest.fun",
  "propellerads", "hilltopads", "admaven", "1xbet", "bet365", "doubleclick.net",
  "googlesyndication.com", "histats.com", "mc.yandex.ru", "monetag", "omg10.com",
  "effectivegatecpm", "profitableratecpm", "topcreativeformat", "adsterra",
  "highrevenueformat", "highperformanceformat", "bancadeltempoidea", "chaturbate",
  "stripchat", "bongacams", "exosrv", "tsyndicate", "realsrv", "mgid.com", "adskeeper"
];

// ONLY Jio/Airtel-verified, fast working backup engines (ZERO blocked vidsrc.xyz / vidsrc.vip / vidsrc.pro sad-faces!)
function verifiedBackupEmbed(server, type, id, s, e) {
  const isTv = type === "tv";
  switch (server) {
    case "flix":        return isTv ? `https://player.vidplus.to/embed/tv/${id}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${id}`;
    case "nflix":       return isTv ? `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true&title=true` : `https://vidlink.pro/movie/${id}?autoplay=true&title=true`;
    case "vidup":       return isTv ? `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true` : `https://vidlink.pro/movie/${id}?autoplay=true`;
    case "videasy":     return isTv ? `https://player.videasy.net/tv/${id}/${s}/${e}` : `https://player.videasy.net/movie/${id}`;
    case "vidfast":     return isTv ? `https://vidfast.pro/tv/${id}/${s}/${e}?autoPlay=true` : `https://vidfast.pro/movie/${id}?autoPlay=true`;
    case "vidcore":     return isTv ? `https://vidcore.net/tv/${id}/${s}/${e}` : `https://vidcore.net/movie/${id}`;
    case "vidrift":     return isTv ? `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true&title=true` : `https://vidlink.pro/movie/${id}?autoplay=true&title=true`;
    case "screenscape": return isTv ? `https://www.nontongo.win/embed/tv/${id}/${s}/${e}` : `https://www.nontongo.win/embed/movie/${id}`;
    case "playapi":     return isTv ? `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` : `https://player.smashy.stream/movie/${id}`;
    case "cinezo":      return isTv ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` : `https://vidsrc.cc/v2/embed/movie/${id}`;
    case "vidstuck":    return isTv ? `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}` : `https://player.autoembed.cc/embed/movie/${id}`;
    case "vidqueen":    return isTv ? `https://embed.su/embed/tv/${id}/${s}/${e}` : `https://embed.su/embed/movie/${id}`;
    case "vidly":       return isTv ? `https://moviesapi.club/tv/${id}-${s}-${e}` : `https://moviesapi.club/movie/${id}`;
    default:            return isTv ? `https://player.vidplus.to/embed/tv/${id}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${id}`;
  }
}

// Deep AI Anti-Popup, Sticker-Killer & Permanent GhostFlix Ads=OFF Sentinel (Runs BEFORE any page JS!)
function buildDeepGhostflixGuard(proxyOrigin) {
  return `<style>
  html, body {
    margin: 0 !important; padding: 0 !important; background: #000 !important;
    width: 100vw !important; height: 100vh !important; overflow: hidden !important;
  }
  /* Hide GhostFlix backup-link popup, ad banners, stickers, promo overlays, & Ads toggle */
  [class*="ad-"], [id*="ad-"], [class*="banner"], [class*="sticker"], [class*="promo"],
  a[href*="ghostflix.top"], a[href*="savantwaxwing"], a[href*="inkvm"], a[href*="rajabets"],
  a[href*="1xbet"], a[href*="bet365"], a[href*="vidnest"] {
    display: none !important; pointer-events: none !important; visibility: hidden !important;
  }
  iframe, video { max-width: 100vw !important; max-height: 100vh !important; border: 0 !important; }
</style>
<script>
(function(){
  var ORIGIN = ${JSON.stringify(proxyOrigin)};
  var BAD = ${JSON.stringify(BLOCKED_AD_DOMAINS)};
  var blockedCount = 0;

  function isBadUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    return false;
  }

  function notifyParent(type, detail) {
    try { window.parent.postMessage({ type: type, detail: detail || "" }, "*"); } catch (e) {}
  }

  // 1. PERMANENT BACKGROUND GHOSTFLIX "Ads = OFF" LOCK (localStorage + sessionStorage + Cookie!)
  var ADS_KEY_RX = /(^|[_-])(ads|ad_?enabled|show_?ads|enable_?ads|popups?|ad_?mode|adblock_?off|monetiz)/i;
  var PRESET_OFF = [
    "ads", "adsEnabled", "ads_enabled", "showAds", "show_ads", "enableAds",
    "ghostflix_ads", "ghostflix-ads", "gf_ads", "adMode", "popups", "popupsEnabled"
  ];
  try {
    document.cookie = "ads=false; path=/; max-age=31536000";
    document.cookie = "adsEnabled=false; path=/; max-age=31536000";
    for (var k = 0; k < PRESET_OFF.length; k++) {
      localStorage.setItem(PRESET_OFF[k], "false");
      sessionStorage.setItem(PRESET_OFF[k], "false");
    }
    var origSet = Storage.prototype.setItem;
    var origGet = Storage.prototype.getItem;
    Storage.prototype.setItem = function(key, val) {
      if (key && ADS_KEY_RX.test(String(key))) return origSet.call(this, key, "false");
      return origSet.call(this, key, val);
    };
    Storage.prototype.getItem = function(key) {
      if (key && ADS_KEY_RX.test(String(key))) return "false";
      return origGet.call(this, key);
    };
  } catch (e) {}

  // 2. AI POPUP & REDIRECT KILLER (Zero Popups WITHOUT HTML5 Sandbox!)
  var dummyWin = { closed: false, close: function(){}, focus: function(){}, blur: function(){}, postMessage: function(){}, location: { href: "" } };
  try {
    window.open = function(u) {
      blockedCount++;
      notifyParent("HTV_AI_POPUP_BLOCKED", u || "");
      return dummyWin;
    };
    Object.defineProperty(window, "open", {
      value: function(u){ blockedCount++; notifyParent("HTV_AI_POPUP_BLOCKED", u || ""); return dummyWin; },
      writable: false, configurable: false
    });
  } catch (e) {}

  // Block synthetic anchor.click() popunders
  try {
    var origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function() {
      var h = this.href || "";
      if (isBadUrl(h) || this.target === "_blank") {
        blockedCount++;
        notifyParent("HTV_AI_POPUP_BLOCKED", h);
        return;
      }
      return origAnchorClick.apply(this, arguments);
    };
  } catch (e) {}

  // Safe history.pushState/replaceState so GhostFlix Next.js router never throws SecurityError
  try {
    var oPush = history.pushState, oRep = history.replaceState;
    history.pushState = function(s, t, u) { try { return oPush.call(this, s, t, u); } catch (e) {} };
    history.replaceState = function(s, t, u) { try { return oRep.call(this, s, t, u); } catch (e) {} };
  } catch (e) {}

  // 3. SAME-ORIGIN FETCH & XHR RELAY FOR GHOSTFLIX API CALLS (Zero CORS + Zero Jio/Airtel Block!)
  function rewriteGhostUrl(u) {
    if (!u || typeof u !== "string") return u;
    if (isBadUrl(u)) {
      blockedCount++;
      notifyParent("HTV_AI_POPUP_BLOCKED", u);
      return "data:text/javascript,";
    }
    if (u.indexOf("/api/gf-proxy") !== -1) return u;
    if (u.indexOf("https://ghostflix.st/") === 0 || u.indexOf("http://ghostflix.st/") === 0) {
      return ORIGIN + "/api/gf-proxy?u=" + encodeURIComponent(u);
    }
    if (u.indexOf("/api/") === 0 && u.indexOf("/api/gf-") !== 0 && u.indexOf("/api/ghostflix") !== 0 && u.indexOf("/api/tmdb") !== 0) {
      return ORIGIN + "/api/gf-proxy?p=" + encodeURIComponent(u);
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

  // 4. STRIP SANDBOX FROM ALL NESTED IFRAMES & BLOCK AD SCRIPTS!
  try {
    var origCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag) {
      var el = origCreate.apply(this, arguments);
      var low = String(tag || "").toLowerCase();
      if (low === "iframe") {
        var origSetAttr = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k || "").toLowerCase() === "sandbox") return;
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

  // Capture-phase click shield: blocks external ad links & _blank popups
  document.addEventListener("click", function(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (a && a.href) {
      if (isBadUrl(a.href) || a.target === "_blank") {
        ev.preventDefault(); ev.stopImmediatePropagation();
        blockedCount++;
        notifyParent("HTV_AI_POPUP_BLOCKED", a.href);
        return false;
      }
    }
  }, true);

  // 5. AI DOM SENTINEL: Force GhostFlix "Ads" Toggle OFF, Dismiss Modals, Destroy Click-Traps & Stickers!
  function cleanDom() {
    // Strip sandbox & remove ad iframes
    var ifrs = document.querySelectorAll("iframe");
    for (var i = 0; i < ifrs.length; i++) {
      var f = ifrs[i];
      if (f.hasAttribute("sandbox")) f.removeAttribute("sandbox");
      if (isBadUrl(f.src)) { f.remove(); blockedCount++; }
    }
    // Remove injected ad scripts
    var scs = document.querySelectorAll("script[src]");
    for (var j = 0; j < scs.length; j++) {
      if (isBadUrl(scs[j].src)) scs[j].remove();
    }
    // Destroy invisible full-screen click-hijack overlays (common popunder trap!)
    var overlays = document.querySelectorAll("div, a");
    for (var o = 0; o < overlays.length; o++) {
      var node = overlays[o];
      if (node.querySelector("video, iframe, button")) continue;
      var cs = window.getComputedStyle(node);
      var z = parseInt(cs.zIndex, 10) || 0;
      if ((cs.position === "fixed" || cs.position === "absolute") && z >= 999) {
        var r = node.getBoundingClientRect();
        if (r.width >= window.innerWidth * 0.7 && r.height >= window.innerHeight * 0.7 && (cs.opacity === "0" || cs.backgroundColor === "rgba(0, 0, 0, 0)")) {
          node.remove();
          blockedCount++;
          notifyParent("HTV_AI_POPUP_BLOCKED", "invisible-click-trap");
        }
      }
    }
    // Permanently force GhostFlix "Ads" toggle OFF & dismiss "Got it" backup modal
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
        // Hide the Ads toggle container visually once handled
        var wrap = el.closest("div");
        if (wrap && (wrap.textContent || "").trim().length < 14) wrap.style.display = "none";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function() {
    cleanDom();
    notifyParent("HTV_GHOSTFLIX_LIVE", "ghostflix");
    try {
      var mo = new MutationObserver(cleanDom);
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  });
  setInterval(cleanDom, 450);
})();
</script>`;
}

function renderCleanFallbackEmbed(embedUrl) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;background:#000;border:0;overflow:hidden;}</style></head><body>`
    + `<iframe src="${embedUrl.replace(/"/g, "&quot;")}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope" allowfullscreen referrerpolicy="no-referrer"></iframe>`
    + `<script>try{window.parent.postMessage({type:"HTV_GHOSTFLIX_FALLBACK",detail:"mirror"},"*");}catch(e){}<\/script>`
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

  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const proxyOrigin = host ? `${proto}://${host}` : "";

  let target = `https://ghostflix.st/play?id=${encodeURIComponent(id)}&type=${type}`;
  if (type === "tv") target += `&season=${season}&episode=${episode}`;
  if (server) target += `&server=${encodeURIComponent(server)}`;

  const fbUrl = verifiedBackupEmbed(server, type, id, season, episode);

  try {
    const clientIp = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const hdrs = {
      "User-Agent": req.headers["user-agent"] || "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": "https://ghostflix.st/",
      "Cookie": "ads=false; adsEnabled=false; showAds=false; gf_ads=0"
    };
    if (clientIp) hdrs["X-Forwarded-For"] = clientIp;

    const upstream = await fetch(target, { redirect: "follow", headers: hdrs });
    const htmlRaw = await upstream.text();
    const isBlocked = !upstream.ok || htmlRaw.length < 300 || /just a moment|cf-browser-verification|challenge-platform|attention required|access denied/i.test(htmlRaw);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, no-cache");

    if (isBlocked) {
      return res.status(200).send(renderCleanFallbackEmbed(fbUrl));
    }

    let html = htmlRaw;
    // Strip CSP frame-ancestors & X-Frame-Options meta tags
    html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
    // Strip known third-party ad/popunder script tags
    for (const hostBad of BLOCKED_AD_DOMAINS) {
      const rx = new RegExp(`<script[^>]+${hostBad.replace(/\./g, "\\.")}[^>]*>[\\s\\S]*?<\\/script>`, "gi");
      html = html.replace(rx, "");
    }
    // Strip sandbox attributes from server-rendered iframes
    html = html.replace(/\s+sandbox=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    // Rewrite root-relative GhostFlix Next.js & static assets to full proxyOrigin so it works even cross-origin!
    if (proxyOrigin) {
      html = html.replace(/(src|href)=(["'])(\/(?:_next|assets|images|static|js|css)\/[^"']+)\2/gi, (m, attr, q, p) => {
        return `${attr}=${q}${proxyOrigin}/api/gf-proxy?p=${encodeURIComponent(p)}${q}`;
      });
    }

    const guard = buildDeepGhostflixGuard(proxyOrigin);
    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, m => m + guard);
    } else {
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${guard}</head><body>${html}</body></html>`;
    }

    return res.status(200).send(html);
  } catch (err) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(renderCleanFallbackEmbed(fbUrl));
  }
}
