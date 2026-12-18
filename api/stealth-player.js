export const config = {
  runtime: "edge",
};

const BLOCKED_AD_DOMAINS = ["fecklycoon", "toplakehorizon", "minbarsynacmy", "backhoemoya", "mo.backhoemoya", "vo.minbarsynacmy", "parimatch", "parimatchs-casinos", "savantwaxwing", "inkvm.com", "videom-din", "rajabets", "popads.net", "popcash.net", "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky", "vidnest.fun", "propellerads", "hilltopads", "admaven", "1xbet", "bet365", "doubleclick.net", "googlesyndication.com", "googleadservices.com", "histats.com", "mc.yandex.ru", "monetag", "omg10.com", "effectivegatecpm", "profitableratecpm", "topcreativeformat", "adsterra", "highrevenueformat", "highperformanceformat", "bancadeltempoidea", "chaturbate", "stripchat", "bongacams", "livejasmin", "exosrv", "tsyndicate", "realsrv", "mgid.com", "adskeeper", "taboola", "outbrain", "a-ads.com", "ad-maven", "popunder", "clickadu", "pushame", "alwingulla", "onclkds", "pemsrv", "magsrv", "betway", "1win", "melbet", "mostbet", "stake.com", "bc.game", "dafabet", "fairplay", "4rabet", "10cric", "lotus365", "reddyanna", "mahadevbook", "indibet", "bluechip", "pin-up", "pinup", "linebet", "megapari", "22bet", "batterybet", "jungleerummy", "rummycircle", "dream11", "mpl.live", "zupee", "winzo", "adcash", "evadav", "richads", "galaksion", "pushground", "zeropark", "adspyglass", "mobox", "interlinecustomroofing", "intellipopup", "easysitelabs", "evarthetically", "wpadmngr", "dtscout", "o333o", "adnium", "trafficstars", "ero-advertising", "plugrush", "betteradsystem", "superonclick", "go.oclasrv", "cdn.oclasrv", "onclickmax", "onclickperformance", "onclickbright", "onclickclear", "onclickalgo", "propu.sh", "pushwhy", "pushnami", "notix.io", "gravitec", "sendpulse", "adexchangeclear", "realwap", "bidgear", "adkeeper", "revcontent", "zergnet", "connatix", "teads.tv", "rubiconproject", "pubmatic", "openx", "criteo", "casalemedia", "adsrvr", "adnxs", "smartadserver", "quantserve", "scorecardresearch", "hotjar", "clarity.ms", "facebook.net", "connect.facebook", "highcpmgate", "highcpmrevenuegate", "revenuecpmgate", "profitablegate", "waytogrow", "ad-score", "bebi.com", "twinrdsrv", "bcloudhost", "profitabledisplaynetwork", "inpagepush", "popcash", "popads", "clickaine", "adsterra", "hilltopads", "a-ads", "trackwilltrk", "mybestclick", "bestcontentoperation", "dolohen", "glpals", "pushub", "pushbird", "izooto", "aimtell", "subscribers.com"];
const BAD_TLD_RX = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq)\b/i;

const SAFE_CDN_HOSTS = [
  "cdnjs.cloudflare.com", "cdn.jsdelivr.net", "unpkg.com",
  "ajax.googleapis.com", "www.gstatic.com", "fonts.googleapis.com",
  "challenges.cloudflare.com", "static.cloudflareinsights.com",
  "jwpltx.com", "content.jwplatform.com", "cdn.plyr.io", "vjs.zencdn.net"
];

function getRootDomain(host) {
  const parts = String(host || "").toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  return parts.slice(-2).join(".");
}

function isBadUrl(u) {
  if (!u) return false;
  const s = String(u).toLowerCase();
  if (s.includes(".m3u8") || s.includes(".mp4") || s.includes(".ts") || s.includes(".m4s") || s.includes(".vtt") || s.includes(".srt") || s.includes(".key")) return false;
  for (let i = 0; i < BLOCKED_AD_DOMAINS.length; i++) {
    if (s.includes(BLOCKED_AD_DOMAINS[i])) return true;
  }
  if (BAD_TLD_RX.test(s) && !s.includes("nontongo.win")) return true;
  return false;
}

function isAllowedScript(src, upstreamRoot, proxyOrigin) {
  if (!src) return true;
  const s = String(src).trim();
  if (!s || s.startsWith("/") || s.startsWith("./") || s.startsWith("../") || s.startsWith("data:") || s.startsWith("blob:")) {
    return !isBadUrl(s);
  }
  if (proxyOrigin && s.startsWith(proxyOrigin)) return true;
  if (isBadUrl(s)) return false;
  try {
    const u = new URL(s.startsWith("//") ? "https:" + s : s);
    const h = u.hostname.toLowerCase();
    if (h === upstreamRoot || h.endsWith("." + upstreamRoot)) return true;
    for (const c of SAFE_CDN_HOSTS) {
      if (h === c || h.endsWith("." + c)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function buildFallbackHandoff(targetUrl, reason) {
  return new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;width:100%;height:100%;}</style></head><body><script>
try{window.parent.postMessage({type:"HTV_STEALTH_FALLBACK",url:${JSON.stringify(targetUrl)},reason:${JSON.stringify(reason)}},"*");}catch(e){}
location.replace(${JSON.stringify(targetUrl)});
</script></body></html>`, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store"
    }
  });
}

function buildUltraStealthGuard(proxyOrigin, targetUrl, upstreamOrigin, upstreamRoot, upstreamPathSearch, depth) {
  return String.raw`<style id="htv-ultra-stealth-css">
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #000 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
  }
  a[target="_blank"],
  [class*="ad-"], [id*="ad-"], [class*="popunder"], [id*="popunder"],
  [class*="banner"], [class*="sponsor"], ins, [data-ad], [data-ads],
  a[href*=".qpon"], a[href*=".cfd"], a[href*=".cyou"], a[href*=".buzz"], a[href*=".sbs"],
  a[href*="fecklycoon"], a[href*="toplakehorizon"], a[href*="backhoemoya"], a[href*="minbarsynacmy"],
  a[href*="parimatch"], a[href*="1xbet"], a[href*="rajabets"], a[href*="1win"] {
    display: none !important;
    pointer-events: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
  }
</style>
<script>
(function(){
  "use strict";
  var PROXY_ORIGIN = ${JSON.stringify(proxyOrigin)};
  var TARGET_URL = ${JSON.stringify(targetUrl)};
  var UP_ORIGIN = ${JSON.stringify(upstreamOrigin)};
  var UP_ROOT = ${JSON.stringify(upstreamRoot)};
  var UP_PATH_SEARCH = ${JSON.stringify(upstreamPathSearch)};
  var DEPTH = ${Number(depth) || 0};
  var BAD = ${JSON.stringify(BLOCKED_AD_DOMAINS)};
  var SAFE_CDNS = ${JSON.stringify(SAFE_CDN_HOSTS)};
  var BAD_TLD = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq)\b/i;
  var blockedCount = 0;

  try {
    if (UP_PATH_SEARCH && UP_PATH_SEARCH.charAt(0) === "/") {
      history.replaceState(history.state, "", UP_PATH_SEARCH);
    }
  } catch (e) {}

  function isMediaUrl(s) {
    return s.indexOf(".m3u8") !== -1 || s.indexOf(".mp4") !== -1 || s.indexOf(".ts") !== -1 ||
      s.indexOf(".m4s") !== -1 || s.indexOf(".vtt") !== -1 || s.indexOf(".srt") !== -1 || s.indexOf(".key") !== -1;
  }

  function isBadUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    if (isMediaUrl(s)) return false;
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    if (BAD_TLD.test(s) && s.indexOf("nontongo.win") === -1) return true;
    return false;
  }

  function isAllowedScript(u) {
    if (!u) return true;
    var s = String(u).trim();
    if (!s || s.indexOf("/") === 0 || s.indexOf("./") === 0 || s.indexOf("../") === 0 || s.indexOf("data:") === 0 || s.indexOf("blob:") === 0) {
      return !isBadUrl(s);
    }
    if (s.indexOf(PROXY_ORIGIN) === 0) return true;
    if (isBadUrl(s)) return false;
    try {
      var p = new URL(s.indexOf("//") === 0 ? "https:" + s : s);
      var h = p.hostname.toLowerCase();
      if (h === UP_ROOT || h.endsWith("." + UP_ROOT)) return true;
      for (var i = 0; i < SAFE_CDNS.length; i++) {
        if (h === SAFE_CDNS[i] || h.endsWith("." + SAFE_CDNS[i])) return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function reportBlocked(why) {
    blockedCount++;
    try {
      window.parent.postMessage({ type: "HTV_AI_POPUP_BLOCKED", count: blockedCount, detail: why || "stealth" }, "*");
    } catch (e) {}
  }

  function makeSpoofWindow(u) {
    var baseObj = {
      closed: false,
      opener: window,
      name: "",
      length: 0,
      innerWidth: 1024,
      innerHeight: 768,
      outerWidth: 1024,
      outerHeight: 768,
      close: function() { baseObj.closed = true; },
      focus: function() {},
      blur: function() {},
      postMessage: function() {},
      addEventListener: function() {},
      removeEventListener: function() {},
      document: {
        write: function() {}, writeln: function() {}, open: function() {}, close: function() {},
        createElement: function() { return { setAttribute: function(){}, appendChild: function(){}, style: {} }; },
        body: { appendChild: function(){}, style: {} },
        head: { appendChild: function(){} },
        documentElement: { style: {} }
      },
      location: {
        href: u || "about:blank",
        assign: function(x){ baseObj.location.href = x; },
        replace: function(x){ baseObj.location.href = x; },
        reload: function(){}
      }
    };
    try {
      return new Proxy(baseObj, {
        get: function(t, p) { return p in t ? t[p] : function(){}; },
        set: function(t, p, v) { t[p] = v; return true; }
      });
    } catch (e) {
      return baseObj;
    }
  }

  try {
    var fakeOpen = function open(u) {
      reportBlocked(u || "window.open");
      return makeSpoofWindow(u);
    };
    fakeOpen.toString = function() { return "function open() { [native code] }"; };
    window.open = fakeOpen;
    Object.defineProperty(window, "open", { value: fakeOpen, writable: false, configurable: false });
  } catch (e) {}

  try {
    var oAClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function click() {
      var h = this.href || "";
      if (this.target === "_blank" || isBadUrl(h) || (h && h.indexOf(UP_ORIGIN) !== 0 && h.indexOf(PROXY_ORIGIN) !== 0 && !isMediaUrl(h.toLowerCase()))) {
        reportBlocked(h || "a.click");
        return;
      }
      return oAClick.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var oFSub = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function submit() {
      if (this.target === "_blank" || isBadUrl(this.action)) {
        reportBlocked(this.action || "form.submit");
        return;
      }
      return oFSub.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var oDisp = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function(ev) {
      if (this && this.tagName === "A" && ev && (ev.type === "click" || ev.type === "auxclick")) {
        if (this.target === "_blank" || isBadUrl(this.href || "")) {
          reportBlocked(this.href || "dispatch.a");
          return true;
        }
      }
      return oDisp.apply(this, arguments);
    };
  } catch (e) {}

  var POP_FN_RX = /(window\.open\s*\(|popunder|puShown|underpop|_blank|acscdn|onclkds|monetag|adsterra|fecklycoon|toplakehorizon|backhoemoya|minbarsynacmy|rajabets|1xbet|parimatch|\.(qpon|cfd|cyou|buzz|sbs))/i;
  var TAP_EVS = { click: 1, auxclick: 1, mousedown: 1, mouseup: 1, touchstart: 1, touchend: 1, pointerdown: 1, pointerup: 1 };
  try {
    var oAddEv = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, opts) {
      if (TAP_EVS[type] && (this === window || this === document || this === document.documentElement || this === document.body)) {
        try {
          var src = typeof listener === "function" ? Function.prototype.toString.call(listener) : "";
          if (src && POP_FN_RX.test(src) && src.indexOf("HTV_AI_POPUP_BLOCKED") === -1) {
            reportBlocked("listener:" + type);
            return;
          }
        } catch (e) {}
      }
      return oAddEv.apply(this, arguments);
    };
  } catch (e) {}

  function relayUrl(u) {
    if (!u || typeof u !== "string") return u;
    if (isBadUrl(u)) { reportBlocked(u); return "data:text/plain,"; }
    if (u.indexOf("/api/stealth-") !== -1 || u.indexOf("/api/gf-") !== -1 || u.indexOf("/api/ghostflix") !== -1) return u;
    var low = u.toLowerCase();
    if (isMediaUrl(low)) return u;
    var abs = u;
    if (u.indexOf("//") === 0) abs = "https:" + u;
    else if (u.indexOf("/") === 0) abs = UP_ORIGIN + u;
    else if (u.indexOf("http://") !== 0 && u.indexOf("https://") !== 0) return u;

    if (abs.indexOf(PROXY_ORIGIN) === 0) {
      abs = UP_ORIGIN + abs.slice(PROXY_ORIGIN.length);
    }
    try {
      var parsed = new URL(abs);
      if (parsed.hostname.toLowerCase() === UP_ROOT || parsed.hostname.toLowerCase().endsWith("." + UP_ROOT)) {
        return PROXY_ORIGIN + "/api/stealth-asset?u=" + encodeURIComponent(abs) + "&ref=" + encodeURIComponent(UP_ORIGIN + "/");
      }
    } catch (e) {}
    return u;
  }

  try {
    var oFetch = window.fetch;
    window.fetch = function(input, init) {
      if (typeof input === "string") {
        if (isBadUrl(input)) { reportBlocked(input); return Promise.resolve(new Response("", { status: 204 })); }
        input = relayUrl(input);
      } else if (input && input.url) {
        if (isBadUrl(input.url)) { reportBlocked(input.url); return Promise.resolve(new Response("", { status: 204 })); }
        var nu = relayUrl(input.url);
        if (nu !== input.url) input = new Request(nu, input);
      }
      return oFetch.call(this, input, init);
    };
  } catch (e) {}

  try {
    var oXhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(m, u) {
      var args = Array.prototype.slice.call(arguments);
      if (typeof u === "string") {
        if (isBadUrl(u)) { reportBlocked(u); args[1] = "data:text/plain,"; }
        else args[1] = relayUrl(u);
      }
      return oXhrOpen.apply(this, args);
    };
  } catch (e) {}

  try {
    if (navigator.sendBeacon) {
      var oBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function(u, d) {
        if (isBadUrl(u)) { reportBlocked(u); return true; }
        return oBeacon(u, d);
      };
    }
  } catch (e) {}

  function wrapChildIframeSrc(raw) {
    if (!raw || typeof raw !== "string") return raw;
    if (isBadUrl(raw)) { reportBlocked(raw); return "about:blank"; }
    if (DEPTH >= 2) return raw;
    if (raw.indexOf(PROXY_ORIGIN) === 0 || raw.indexOf("about:") === 0 || raw.indexOf("blob:") === 0 || raw.indexOf("data:") === 0) return raw;
    if (raw.indexOf("https://") === 0 || raw.indexOf("http://") === 0) {
      return PROXY_ORIGIN + "/api/stealth-player?depth=" + (DEPTH + 1) + "&url=" + encodeURIComponent(raw);
    }
    return raw;
  }

  function sanitizeIframe(f) {
    if (!f || f.tagName !== "IFRAME") return;
    if (f.hasAttribute("sandbox")) {
      try { Element.prototype.removeAttribute.call(f, "sandbox"); } catch (e) {}
    }
    var src = f.getAttribute("src") || "";
    if (isBadUrl(src)) { reportBlocked(src); try { f.remove(); } catch (e) {} return; }
    if (src && DEPTH < 2 && (src.indexOf("https://") === 0 || src.indexOf("http://") === 0) && src.indexOf(PROXY_ORIGIN) !== 0) {
      f.setAttribute("src", wrapChildIframeSrc(src));
    }
  }

  try {
    var oCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag) {
      var el = oCreate.apply(this, arguments);
      var low = String(tag || "").toLowerCase();
      if (low === "iframe") {
        var oSet = el.setAttribute;
        el.setAttribute = function(k, v) {
          var kl = String(k || "").toLowerCase();
          if (kl === "sandbox") return;
          if (kl === "src") v = wrapChildIframeSrc(v);
          return oSet.call(this, k, v);
        };
      } else if (low === "script") {
        var oSSet = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k || "").toLowerCase() === "src" && !isAllowedScript(v)) { reportBlocked(v); return; }
          return oSSet.call(this, k, v);
        };
        try {
          var d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
          if (d && d.set) {
            Object.defineProperty(el, "src", {
              get: function() { return d.get.call(this); },
              set: function(v) {
                if (!isAllowedScript(v)) { reportBlocked(v); return; }
                return d.set.call(this, v);
              },
              configurable: true
            });
          }
        } catch (e) {}
      }
      return el;
    };
  } catch (e) {}

  try {
    var oApp = Node.prototype.appendChild;
    Node.prototype.appendChild = function(node) {
      if (node && node.tagName === "SCRIPT" && node.src && !isAllowedScript(node.src)) { reportBlocked(node.src); return node; }
      if (node && node.tagName === "IFRAME") {
        if (isBadUrl(node.src)) { reportBlocked(node.src); return node; }
        sanitizeIframe(node);
      }
      return oApp.call(this, node);
    };
    var oIns = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function(node, ref) {
      if (node && node.tagName === "SCRIPT" && node.src && !isAllowedScript(node.src)) { reportBlocked(node.src); return node; }
      if (node && node.tagName === "IFRAME") {
        if (isBadUrl(node.src)) { reportBlocked(node.src); return node; }
        sanitizeIframe(node);
      }
      return oIns.call(this, node, ref);
    };
  } catch (e) {}

  try {
    document.write = function(s) { if (s && /(script|iframe|fecklycoon|toplakehorizon|backhoemoya|minbarsynacmy|popunder|\.(qpon|cfd|cyou|buzz|sbs))/i.test(String(s))) { reportBlocked("doc.write"); return; } };
    document.writeln = document.write;
  } catch (e) {}

  ["click", "auxclick", "mousedown", "touchstart", "pointerdown"].forEach(function(evName) {
    window.addEventListener(evName, function(ev) {
      var tgt = ev.target;
      if (!tgt) return;
      var a = tgt.closest ? tgt.closest("a") : null;
      if (a && a.href) {
        if (a.target === "_blank" || isBadUrl(a.href) || (a.href.indexOf(UP_ORIGIN) !== 0 && a.href.indexOf(PROXY_ORIGIN) !== 0 && !isMediaUrl(a.href.toLowerCase()))) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          reportBlocked(a.href);
          return false;
        }
      }
      if (tgt.tagName !== "VIDEO" && tgt.tagName !== "IFRAME" && tgt.tagName !== "BUTTON" && tgt.tagName !== "INPUT" && tgt.tagName !== "SELECT") {
        try {
          var cs = window.getComputedStyle(tgt);
          var z = parseInt(cs.zIndex, 10) || 0;
          if ((cs.position === "fixed" || cs.position === "absolute") && z >= 15) {
            var r = tgt.getBoundingClientRect();
            var op = parseFloat(cs.opacity);
            var isTransparent = (op <= 0.08) || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent";
            var hasControls = tgt.querySelector("video, iframe, button, input, select, svg");
            if (isTransparent && !hasControls && r.width >= window.innerWidth * 0.4 && r.height >= window.innerHeight * 0.4) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              tgt.remove();
              reportBlocked("single-touch-trap");
              return false;
            }
          }
        } catch (e) {}
      }
    }, true);
  });

  function sweepDom() {
    var ifrs = document.querySelectorAll("iframe");
    for (var i = 0; i < ifrs.length; i++) sanitizeIframe(ifrs[i]);
    var scs = document.querySelectorAll("script[src]");
    for (var j = 0; j < scs.length; j++) {
      if (!isAllowedScript(scs[j].src)) { scs[j].remove(); reportBlocked(scs[j].src); }
    }
    var divs = document.querySelectorAll("div, a, section, aside");
    for (var k = 0; k < divs.length; k++) {
      var el = divs[k];
      if (el.querySelector("video, iframe, button, input, select, svg")) continue;
      var cs = window.getComputedStyle(el);
      var z = parseInt(cs.zIndex, 10) || 0;
      if ((cs.position === "fixed" || cs.position === "absolute") && z >= 25) {
        var r = el.getBoundingClientRect();
        var op = parseFloat(cs.opacity);
        var isInv = (op <= 0.05) || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent";
        if (isInv && r.width >= window.innerWidth * 0.5 && r.height >= window.innerHeight * 0.5) {
          el.remove();
          reportBlocked("dom-trap");
        }
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function() {
    sweepDom();
    try {
      var mo = new MutationObserver(sweepDom);
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(function() {
      try {
        var hasPlayer = document.querySelector("video, iframe[src]:not([src='about:blank']), canvas");
        var txt = (document.body ? document.body.innerText : "").trim();
        var looksBroken = !hasPlayer && (!txt || /404|not found|access denied|domain not allowed|unauthorized|blocked/i.test(txt));
        if (looksBroken) {
          window.parent.postMessage({ type: "HTV_STEALTH_NEED_DIRECT", rawUrl: TARGET_URL }, "*");
        }
      } catch (e) {}
    }, 5500);
  });
  setInterval(sweepDom, 50);
})();
</script>`;
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Range, Accept"
      }
    });
  }

  const reqUrl = new URL(req.url);
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, engine: "htv-ultra-stealth-player", sandbox: false, version: "6.3.0" }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" }
    });
  }

  const target = (reqUrl.searchParams.get("url") || "").trim();
  const depth = Math.min(2, Math.max(0, parseInt(reqUrl.searchParams.get("depth") || "0", 10) || 0));
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("HANNUTV Ultra-Stealth Zero-Sandbox Player v6.3 is Live!", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
    });
  }
  if (isBadUrl(target)) {
    return new Response("", { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  }

  let tUrl;
  try { tUrl = new URL(target); } catch { return new Response("Invalid URL", { status: 400 }); }
  const proxyOrigin = reqUrl.origin;
  const upstreamOrigin = tUrl.origin;
  const upstreamRoot = getRootDomain(tUrl.hostname);
  const upstreamPathSearch = tUrl.pathname + tUrl.search;
  const baseHref = upstreamOrigin + tUrl.pathname.replace(/[^/]*$/, "");
  const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();

  try {
    const hdrs = {
      "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": upstreamOrigin + "/",
      "Cookie": "ads=false; adsEnabled=false; showAds=false; enableAds=false; adFree=true; noAds=true; adsOff=true; sandbox=false"
    };
    if (clientIp) hdrs["X-Forwarded-For"] = clientIp;

    const upstream = await fetch(target, { redirect: "follow", headers: hdrs });
    const ct = (upstream.headers.get("content-type") || "").toLowerCase();
    if (!upstream.ok || !ct.includes("text/html")) {
      return buildFallbackHandoff(target, "status-" + upstream.status);
    }

    let html = await upstream.text();
    if (!html || html.length < 120 || /cf-browser-verification|Attention Required! \| Cloudflare|Just a moment\.\.\.|Sorry, you have been blocked|cdn-cgi\/challenge-platform/i.test(html)) {
      return buildFallbackHandoff(target, "cloudflare");
    }

    html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
    html = html.replace(/<meta[^>]+http-equiv=["']?X-Frame-Options["']?[^>]*>/gi, "");

    html = html.replace(/<script\b[^>]*\bsrc=(["'])([^"']+)\1[^>]*>[\s\S]*?<\/script>/gi, (full, q, src) => {
      return isAllowedScript(src, upstreamRoot, proxyOrigin) ? full : "";
    });

    html = html.replace(/<script[^>]*data-cfasync=["']?false["']?[^>]*>[\s\S]*?<\/script>/gi, "");
    html = html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (full, body) => {
      if (/(popunder|puShown|underpop|acscdn|onclkds|wpadmngr|dtscout|monetag|clickadu|popads|popcash|histats|mc\.yandex|fecklycoon|backhoemoya|toplakehorizon|minbarsynacmy|\.(qpon|cfd|cyou|buzz|sbs))/i.test(body)) {
        return "";
      }
      return full;
    });

    for (const badHost of BLOCKED_AD_DOMAINS) {
      const escHost = badHost.replace(/\./g, "\\.");
      html = html.replace(new RegExp(`<iframe[^>]+${escHost}[^>]*>[\\s\\S]*?<\\/iframe>`, "gi"), "");
      html = html.replace(new RegExp(`<link[^>]+${escHost}[^>]*>`, "gi"), "");
    }

    html = html.replace(/<iframe\b([^>]*)>/gi, (m, attrs) => {
      const cleaned = attrs.replace(/\s+sandbox=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/\s+sandbox(?=\s|>)/gi, "");
      return `<iframe${cleaned}>`;
    });

    const guard = `<base href="${baseHref}">` + buildUltraStealthGuard(proxyOrigin, target, upstreamOrigin, upstreamRoot, upstreamPathSearch, depth);
    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, m => m + guard);
    } else {
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">${guard}</head><body>${html}</body></html>`;
    }

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store, no-cache, must-revalidate"
      }
    });
  } catch {
    return buildFallbackHandoff(target, "fetch-error");
  }
}
