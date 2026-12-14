export const config = {
  runtime: "edge",
};

// All verified HANNUTV embed hosts allowed through our Brave-Engine AdShield
const ALLOWED_EMBED_HOSTS = [
  "embed.vidrift.net", "vidrift.net",
  "vidstuck.cc", "www.vidstuck.cc",
  "vidfast.pro", "www.vidfast.pro",
  "web.screenscape.fun", "screenscape.fun",
  "vidlink.pro", "www.vidlink.pro",
  "www.nontongo.win", "nontongo.win",
  "www.2embed.cc", "2embed.cc",
  "vidcore.net", "www.vidcore.net"
];

// Comprehensive Brave-style EasyList / Popunder / Betting / Adult / Sticker domain filter
const AD_BLOCK_LIST = [
  "popads", "popcash", "onclicka", "acscdn", "savantwaxwing", "inkvm.com", "videom-din",
  "rajabets", "1xbet", "bet365", "melbet", "mostbet", "parimatch", "1win", "4rabet",
  "propellerads", "hilltopads", "admaven", "ad-maven", "monetag", "omg10.com", "exoclick",
  "exosrv", "juicyads", "trafficjunky", "trafficstars", "clickadu", "onclkds", "pemsrv",
  "magsrv", "realsrv", "tsyndicate", "adcash", "evadav", "galaksion", "adspyglass",
  "vidnest.fun", "doubleclick.net", "googlesyndication", "googleadservices", "histats.com",
  "mc.yandex.ru", "effectivegatecpm", "profitableratecpm", "topcreativeformat",
  "highrevenueformat", "highperformanceformat", "bancadeltempoidea", "adsterra", "popunder",
  "mgid.com", "adskeeper", "taboola", "outbrain", "revcontent", "bidvertiser", "zeropark",
  "stripchat", "chaturbate", "bongacams", "livejasmin", "cam4", "camsoda", "xhamster",
  "pushground", "richpush", "wpadmngr", "clksite", "dtscout", "bidgear", "notifpush",
  "pushwoosh", "dtspush", "adnium", "adsterra", "plugrush", "ero-advertising", "adxpansion",
  "crakrevenue", "superonclick", "inpagepush", "vignette", "interstitial-ad"
];

function buildBraveEngineInjection() {
  return `<style id="htv-adshield-css">
  /* Cosmetic Ad & Sticker Killer (Brave-Style) */
  [class*="popunder"], [id*="popunder"], [class*="ad-banner"], [id*="ad-banner"],
  [class*="ads-container"], [id*="ads-container"], [class*="sticky-ad"], [id*="sticky-ad"],
  [class*="floating-ad"], [id*="floating-ad"], [data-ad], [data-ad-slot], [data-banner],
  ins.adsbygoogle, iframe[src*="ads"], iframe[src*="pop"], iframe[src*="bet"],
  a[target="_blank"] > img[width], a[rel*="sponsored"] {
    display: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
    opacity: 0 !important;
    width: 0 !important;
    height: 0 !important;
  }
</style>
<script>
(function(){
  if (window.__HTV_ADSHIELD_ACTIVE__) return;
  window.__HTV_ADSHIELD_ACTIVE__ = true;

  var BAD = ${JSON.stringify(AD_BLOCK_LIST)};
  var blockedCount = 0;

  function isAdUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    if (s.indexOf("javascript:") === 0 || s.indexOf("data:text/html") === 0) return true;
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    return false;
  }

  function pingBlocked(reason) {
    blockedCount++;
    try {
      window.parent.postMessage({
        type: "HTV_EDGE_POPUP_BLOCKED",
        count: blockedCount,
        reason: String(reason || "")
      }, "*");
    } catch (e) {}
  }

  // 1. BRAVE-STYLE window.open KILLER (No HTML5 sandbox needed — passes ALL sandbox detectors!)
  var fakeWin = {
    closed: false,
    close: function(){ this.closed = true; },
    focus: function(){},
    blur: function(){},
    postMessage: function(){},
    addEventListener: function(){},
    removeEventListener: function(){},
    document: { write: function(){}, close: function(){}, open: function(){} },
    location: { href: "about:blank", replace: function(){}, assign: function(){} }
  };
  try {
    Object.defineProperty(window, "open", {
      value: function(u){ pingBlocked("popup:" + (u || "")); return fakeWin; },
      writable: false,
      configurable: false
    });
  } catch (e) {
    window.open = function(u){ pingBlocked("popup:" + (u || "")); return fakeWin; };
  }

  // 2. BLOCK SYNTHETIC SECOND-TAB CLICKS & FORM SUBMITS
  try {
    var origAClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function() {
      if (this.target === "_blank" || isAdUrl(this.href)) {
        pingBlocked("a.click:" + this.href);
        return;
      }
      return origAClick.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var origFormSub = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function() {
      if (this.target === "_blank" || isAdUrl(this.action)) {
        pingBlocked("form.submit:" + this.action);
        return;
      }
      return origFormSub.apply(this, arguments);
    };
  } catch (e) {}

  // 3. CAPTURE-PHASE SECOND-TAB & AD-LINK INTERCEPTOR
  ["click", "auxclick", "mousedown", "pointerdown", "touchstart"].forEach(function(evName) {
    document.addEventListener(evName, function(ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
      if (a) {
        var href = a.getAttribute("href") || a.href || "";
        if (a.target === "_blank" || isAdUrl(href)) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          pingBlocked("link:" + href);
          return false;
        }
      }
    }, true);
  });

  // 4. NETWORK-LEVEL FETCH & XHR AD BLOCKER (Blocks third-party ad requests silently!)
  if (typeof window.fetch === "function") {
    var origFetch = window.fetch;
    window.fetch = function(input, init) {
      var u = typeof input === "string" ? input : (input && input.url ? input.url : "");
      if (isAdUrl(u)) {
        pingBlocked("fetch:" + u);
        return Promise.resolve(new Response("", { status: 204 }));
      }
      return origFetch.apply(this, arguments);
    };
  }
  if (typeof XMLHttpRequest !== "undefined") {
    var origXhrOpen = XMLHttpRequest.prototype.open;
    var origXhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(method, url) {
      this.__htvBlocked = isAdUrl(url);
      if (this.__htvBlocked) pingBlocked("xhr:" + url);
      return origXhrOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function() {
      if (this.__htvBlocked) return;
      return origXhrSend.apply(this, arguments);
    };
  }

  // 5. DYNAMIC SCRIPT / IFRAME / STICKER INJECTION BLOCKER
  function shouldDropNode(node) {
    if (!node || node.nodeType !== 1) return false;
    var tag = (node.tagName || "").toLowerCase();
    if (tag === "script" || tag === "iframe" || tag === "img") {
      var src = node.src || (node.getAttribute && node.getAttribute("src")) || "";
      if (isAdUrl(src)) { pingBlocked(tag + ":" + src); return true; }
    }
    if (tag === "a") {
      var href = node.href || (node.getAttribute && node.getAttribute("href")) || "";
      if (isAdUrl(href)) { pingBlocked("a:" + href); return true; }
    }
    return false;
  }

  try {
    var origCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag) {
      var el = origCreate.apply(this, arguments);
      var low = String(tag || "").toLowerCase();
      if (low === "script" || low === "iframe" || low === "img") {
        var origSetAttr = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k).toLowerCase() === "src" && isAdUrl(v)) {
            pingBlocked("setAttr:" + v);
            return;
          }
          return origSetAttr.call(this, k, v);
        };
      }
      return el;
    };
    var origAppend = Node.prototype.appendChild;
    Node.prototype.appendChild = function(child) {
      if (shouldDropNode(child)) return child;
      return origAppend.apply(this, arguments);
    };
    var origInsert = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function(child, ref) {
      if (shouldDropNode(child)) return child;
      return origInsert.apply(this, arguments);
    };
  } catch (e) {}

  // 6. REAL-TIME DOM SCRUBBER (Kills Floating Ad Stickers & Transparent Overlay Click-Hijackers!)
  function scrubDom() {
    var nodes = document.querySelectorAll("div, a, section, aside, iframe, img");
    var iw = window.innerWidth || 360;
    var ih = window.innerHeight || 220;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || !n.parentNode) continue;
      var tag = n.tagName.toLowerCase();

      if ((tag === "iframe" || tag === "img") && isAdUrl(n.src || n.getAttribute("src"))) {
        n.remove(); pingBlocked("scrub-media"); continue;
      }
      if (tag === "a" && (n.target === "_blank" || isAdUrl(n.href || n.getAttribute("href")))) {
        var rA = n.getBoundingClientRect();
        if (n.querySelector("img") || (rA.width > iw * 0.4 && rA.height > ih * 0.4)) {
          n.remove(); pingBlocked("scrub-sticker"); continue;
        }
      }
      if (tag === "div" || tag === "section" || tag === "aside") {
        if (n.querySelector("video, button, input, select")) continue;
        var cs = getComputedStyle(n);
        var z = parseInt(cs.zIndex, 10) || 0;
        if ((cs.position === "fixed" || cs.position === "absolute") && z >= 40) {
          var r = n.getBoundingClientRect();
          // Kill invisible full-screen click-hijack traps
          if (r.width > iw * 0.55 && r.height > ih * 0.55 && (cs.opacity === "0" || cs.backgroundColor === "rgba(0, 0, 0, 0)")) {
            n.remove(); pingBlocked("overlay-trap"); continue;
          }
          // Kill floating corner/bottom ad stickers
          if (n.querySelector("a[target='_blank']")) {
            n.remove(); pingBlocked("floating-sticker"); continue;
          }
        }
      }
    }
  }

  try {
    var mo = new MutationObserver(function(muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          if (shouldDropNode(added[j]) && added[j].parentNode) added[j].parentNode.removeChild(added[j]);
        }
      }
    });
    mo.observe(document.documentElement || document, { childList: true, subtree: true });
  } catch (e) {}

  setInterval(scrubDom, 220);
})();
</script>`;
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  const reqUrl = new URL(req.url);
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, shield: "htv-adshield-edge-v4.6", hosts: ALLOWED_EMBED_HOSTS.length }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  }
  const target = (reqUrl.searchParams.get("url") || "").trim();
  if (!/^https?:\/\//i.test(target)) {
    return new Response("Invalid URL", { status: 400, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  let u;
  try { u = new URL(target); } catch { return new Response("Bad URL", { status: 400 }); }
  if (!ALLOWED_EMBED_HOSTS.includes(u.hostname.toLowerCase())) {
    return new Response("Host not allowed", { status: 403, headers: { "Access-Control-Allow-Origin": "*" } });
  }

  try {
    const upstream = await fetch(target, {
      redirect: "follow",
      headers: {
        "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
        "Referer": u.origin + "/",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
      }
    });
    const finalUrl = upstream.url || target;
    const finalOrigin = new URL(finalUrl).origin;
    let html = await upstream.text();

    // 1. Strip frame-busters & CSP headers from HTML meta tags
    html = html.replace(/<meta[^>]+http-equiv=["']?(?:Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "");

    // 2. Strip ALL known third-party ad/popup/sticker <script>, <iframe>, and <a> tags before browser sees them
    for (const bad of AD_BLOCK_LIST) {
      const escBad = bad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(`<script[^>]*${escBad}[^>]*>[\\s\\S]*?<\\/script>`, "gi"), "");
      html = html.replace(new RegExp(`<iframe[^>]*${escBad}[^>]*>[\\s\\S]*?<\\/iframe>`, "gi"), "");
      html = html.replace(new RegExp(`<a[^>]*${escBad}[^>]*>[\\s\\S]*?<\\/a>`, "gi"), "");
    }
    // Strip inline popunder / atOptions blocks
    html = html.replace(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?(?:atOptions|popunder|onclicka|acscdn|propellerads)[\s\S]*?<\/script>/gi, "");

    // 3. Inject <base> + Brave-Engine CSS + Runtime Scriptlet right after <head>
    const baseTag = `<base href="${finalOrigin}/">`;
    const inject = baseTag + buildBraveEngineInjection();
    html = /<head[^>]*>/i.test(html)
      ? html.replace(/<head[^>]*>/i, m => m + inject)
      : (inject + html);

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  } catch (err) {
    return new Response("Upstream unavailable", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
  }
}
