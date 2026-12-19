export const config = {
  runtime: "edge",
};

const BLOCKED_AD_DOMAINS = ["10cric", "1win", "1xbet", "22bet", "4rabet", "888casino", "a-ads", "a-ads.com", "acint.net", "acscdn", "acscdn.com", "ad-delivery.net", "ad-maven", "ad-score", "adcash", "adexchangeclear", "adf.ly", "adfly", "adkeeper", "admaven", "adnium", "adnxs.com", "adreactor", "adsafeprotected", "adskeeper", "adspyglass", "adsrvr.org", "adsterra", "adthrive", "adultfriendfinder", "adxpansion", "aimtell", "alwingulla", "amazon-adsystem", "aniview", "backhoemoya", "bancadeltempoidea", "baterybet", "batterybet", "bc.game", "bcloudhost", "bebi.com", "bemobtracks", "bestcontentoperation", "bet365", "betano", "betteradsystem", "betway", "betwinner", "bidgear", "bidswitch", "binom", "bitcasino", "bitmedia", "blockadblock", "bluechip", "bongacams", "cam4.com", "camsoda", "casalemedia", "cdn.oclasrv", "cedato", "chaturbate", "clarity.ms", "clickadilla", "clickadu", "clickaine", "clickstar", "clkmon.com", "clkrev.com", "clksite.com", "cloudbet", "cointraffic", "coinzilla", "connatix", "connect.facebook", "crakrevenue", "cricbaba", "criteo", "dafabet", "devtools-detector", "disable-devtool", "dolohen", "doubleclick.net", "doubleverify", "dream11", "dt00.net", "dt07.net", "dtscout", "duelbits", "easysitelabs", "effectivegatecpm", "effectiveperformanceformat", "ero-advertising", "evadav", "evarthetically", "exdynsrv", "exoclick", "exosrv", "ezoic", "facebook.net", "fairplay", "fecklycoon", "flirt4free", "freestar", "fuckadblock", "fun88", "galaksion", "gamdom", "getadmiral", "glpals", "go.oclasrv", "go2cloud.org", "googleadservices.com", "googlesyndication.com", "gravitec", "highcpmgate", "highcpmrevenuegate", "highperformanceformat", "highrevenueformat", "hilltopads", "histats.com", "hotjar", "imasdk.googleapis.com", "imonetizeit", "indibet", "inkvm.com", "inpagepush", "intellipopup", "interlinecustomroofing", "izooto", "jerkmate", "juicyads", "jungleerummy", "keitaro", "khelo24", "linebet", "linkvertise", "liveinternet.ru", "livejasmin", "los-pollos", "lospollos", "lotus365", "magsrv", "mahadevbook", "mc.yandex.ru", "media.net", "mediavine", "megapari", "melbet", "mellowads", "mgid.com", "minbarsynacmy", "mo.backhoemoya", "moatads", "mobidea", "mobox", "monetag", "mostbet", "mpl.live", "mybestclick", "myfreecams", "nitropay", "notix.io", "o333o", "oclasrv", "offerwall", "omg10.com", "onclicka", "onclickalgo", "onclickbright", "onclickclear", "onclickmax", "onclickperformance", "onclicksuper", "onclicktop", "onclkds", "openx.net", "optidigital", "ouo.io", "outbrain", "pagead2.googlesyndication", "parimatch", "parimatchs-casinos", "pemsrv", "pin-up", "pinup", "playwire", "plugrush", "pokerstars", "popads", "popads.net", "popcash", "popcash.net", "popmyads", "popunder", "popunderjs", "popvertising", "primis.tech", "profitabledisplaynetwork", "profitablegate", "profitableratecpm", "propellerads", "propellerclick", "propu.sh", "pubads.g.doubleclick", "pubgalaxy", "pubmatic", "pushame", "pushbird", "pushground", "pushnami", "pushub", "pushwhy", "quantserve", "rajabets", "ribzubacrche", "lc.ribzubacrche", "aviator-shop", "fomo7", "raptive", "realsrv", "realwap", "reddyanna", "redtrack", "revcontent", "revenuecpmgate", "richads", "rollbit", "roobet", "rtmark.net", "rubiconproject", "rummycircle", "savantwaxwing", "scorecardresearch", "securepubads.g.doubleclick", "sendpulse", "setupad", "sharethrough", "shorte.st", "shrinkme", "smartadserver", "smartadv", "snigel", "sportsbet.io", "spotxchange", "springserve", "stake.com", "statcounter", "stripchat", "subscribers.com", "superonclick", "taboola", "teads.tv", "topcreativeformat", "toplakehorizon", "trackwilltrk", "trafficfactory", "trafficforce", "traffichunt", "trafficjunky", "trafficshop", "trafficstars", "tsyndicate", "twinrdsrv", "videom-din", "vidnest.fun", "vidoomy", "vo.minbarsynacmy", "voluumtrk", "waytogrow", "whos.amung.us", "winzo", "wpadmngr", "xhamsterlive", "xlovecam", "zergnet", "zeropark", "zeroredirect", "zupee"];
const BAD_TLD_RX = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq|bar|casa|work|men|kim|party|review|webcam|faith|accountant|cricket)\b/i;
const AD_PATH_RX = /\/(pop|pops|popunder|popads|inpage|vast|vmap|preroll|midroll|postroll|adtag|adserv|adserver|adsense|adsystem|monetag|adsterra|hilltop|propeller|clickadu|exoclick|invoke\.js|push-?sw|sw-?check|disable-?devtool|blockadblock|fuckadblock)(\b|\/|\.|_|-|\?)/i;
const VAST_RX = /(vast|vmap|imasdk\.googleapis|doubleclick\.net\/gampad|pubads\.g\.doubleclick|\/preroll|\/midroll|\/adtag|ad_?type=vast)/i;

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

function isMediaUrl(s) {
  return s.includes(".m3u8") || s.includes(".mp4") || s.includes(".ts") || s.includes(".m4s") || s.includes(".vtt") || s.includes(".srt") || s.includes(".key") || s.includes(".aac") || s.includes(".mpd");
}

function isBadUrl(u) {
  if (!u) return false;
  const s = String(u).toLowerCase();
  if (isMediaUrl(s)) return false;
  for (let i = 0; i < BLOCKED_AD_DOMAINS.length; i++) {
    if (s.includes(BLOCKED_AD_DOMAINS[i])) return true;
  }
  if (BAD_TLD_RX.test(s) && !s.includes("nontongo.win")) return true;
  if (AD_PATH_RX.test(s)) return true;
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
  return String.raw`<style id="htv-ironclad-css">
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #000 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
  }
  a[target="_blank"],
  [class*="ad-"], [id*="ad-"], [class*="ads-"], [id*="ads-"],
  [class*="popunder"], [id*="popunder"], [class*="popup"], [id*="popup"],
  [class*="banner"], [class*="sponsor"], [class*="advert"], [id*="advert"],
  [class*="exo-"], [class*="vast-"], [class*="ima-ad"], [id*="ima-ad"],
  ins, [data-ad], [data-ads], [data-zone], [data-cfasync="false"],
  a[href*=".qpon"], a[href*=".cfd"], a[href*=".cyou"], a[href*=".buzz"], a[href*=".sbs"],
  a[href*="fecklycoon"], a[href*="toplakehorizon"], a[href*="backhoemoya"], a[href*="minbarsynacmy"],
  a[href*="parimatch"], a[href*="1xbet"], a[href*="rajabets"], a[href*="1win"], a[href*="melbet"], a[href*="betway"] {
    display: none !important;
    pointer-events: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    width: 0 !important;
    height: 0 !important;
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
  var BAD_TLD = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq|bar|casa|work|men|kim|party|review|webcam|faith|accountant|cricket)\b/i;
  var AD_PATH = /\/(pop|pops|popunder|popads|inpage|vast|vmap|preroll|midroll|postroll|adtag|adserv|adserver|adsense|adsystem|monetag|adsterra|hilltop|propeller|clickadu|exoclick|invoke\.js|push-?sw|sw-?check|disable-?devtool|blockadblock|fuckadblock)(\b|\/|\.|_|-|\?)/i;
  var VAST_RX = /(vast|vmap|imasdk\.googleapis|doubleclick\.net\/gampad|pubads\.g\.doubleclick|\/preroll|\/midroll|\/adtag|ad_?type=vast)/i;
  var PROMO_RX = /\/(promo|promos|preroll|pre-roll|bumper|bumpers|ads?)\//i;
  var blockedCount = 0;
  var lastSniffedUrl = "";

  try {
    if (UP_PATH_SEARCH && UP_PATH_SEARCH.charAt(0) === "/") {
      history.replaceState(history.state, "", UP_PATH_SEARCH);
    }
  } catch (e) {}

  function isMediaUrl(s) {
    return s.indexOf(".m3u8") !== -1 || s.indexOf(".mp4") !== -1 || s.indexOf(".ts") !== -1 ||
      s.indexOf(".m4s") !== -1 || s.indexOf(".vtt") !== -1 || s.indexOf(".srt") !== -1 || s.indexOf(".key") !== -1 || s.indexOf(".mpd") !== -1;
  }

  function isVastUrl(u) {
    if (!u) return false;
    return VAST_RX.test(String(u).toLowerCase());
  }

  function isBadUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    if (isMediaUrl(s)) return false;
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    if (BAD_TLD.test(s) && s.indexOf("nontongo.win") === -1) return true;
    if (AD_PATH.test(s)) return true;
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
      window.top.postMessage({ type: "HTV_AI_POPUP_BLOCKED", count: blockedCount, detail: why || "ironclad" }, "*");
    } catch (e) {}
  }

  // ==================== LIVE STREAM SNIFFER (SPOTS REAL .m3u8 FOR 100% NATIVE 0-AD PLAYBACK!) ====================
  function maybeSniffStream(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return;
    var s = rawUrl.trim();
    if (s.indexOf("http") !== 0 && s.indexOf("//") === 0) s = "https:" + s;
    if (s.indexOf("http") !== 0) return;
    var low = s.toLowerCase();
    if (low.indexOf("/api/hls-proxy") !== -1) return;
    if (PROMO_RX.test(low)) return;
    var isHls = low.indexOf(".m3u8") !== -1;
    if (!isHls) return;
    if (s === lastSniffedUrl) return;
    // Prefer master playlists over individual variant playlists if we already found master
    if (lastSniffedUrl && lastSniffedUrl.toLowerCase().indexOf("master") !== -1 && low.indexOf("master") === -1) return;
    lastSniffedUrl = s;
    try {
      window.top.postMessage({
        type: "HTV_SNIFFED_STREAM",
        url: s,
        ref: TARGET_URL,
        origin: UP_ORIGIN
      }, "*");
    } catch (e) {}
  }

  // ==================== LAYER 1: SPOOFED WINDOW.OPEN + CROSS-FRAME CLEAN-WINDOW POISONING ====================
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

  var fakeOpen = function open(u) {
    reportBlocked(u || "window.open");
    return makeSpoofWindow(u);
  };
  fakeOpen.toString = function() { return "function open() { [native code] }"; };

  function poisonWindowOpen(win) {
    try {
      if (!win || win.__htvPoisoned) return;
      win.__htvPoisoned = true;
      win.open = fakeOpen;
      Object.defineProperty(win, "open", { value: fakeOpen, writable: false, configurable: false });
    } catch (e) {}
  }
  poisonWindowOpen(window);

  // Stop ad scripts from stealing a clean window.open from a newly created about:blank <iframe>!
  try {
    var cwDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
    if (cwDesc && cwDesc.get) {
      Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
        get: function() {
          var w = cwDesc.get.call(this);
          try { if (w) poisonWindowOpen(w); } catch (e) {}
          return w;
        },
        configurable: true
      });
    }
  } catch (e) {}

  // ==================== LAYER 2: ANCHOR, FORM (SUBMIT + REQUESTSUBMIT) & SYNTHETIC EVENT KILLER ====================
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
    if (HTMLFormElement.prototype.requestSubmit) {
      var oFReqSub = HTMLFormElement.prototype.requestSubmit;
      HTMLFormElement.prototype.requestSubmit = function requestSubmit() {
        if (this.target === "_blank" || isBadUrl(this.action)) {
          reportBlocked(this.action || "form.requestSubmit");
          return;
        }
        return oFReqSub.apply(this, arguments);
      };
    }
  } catch (e) {}

  try {
    var oDisp = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function(ev) {
      if (this && (this.tagName === "A" || this.tagName === "AREA") && ev && (ev.type === "click" || ev.type === "auxclick" || ev.type === "mousedown" || ev.type === "pointerdown")) {
        if (this.target === "_blank" || isBadUrl(this.href || "")) {
          reportBlocked(this.href || "dispatch.a");
          return true;
        }
      }
      return oDisp.apply(this, arguments);
    };
  } catch (e) {}

  // ==================== LAYER 3: EVENT LISTENER + INLINE ON* PROPERTY SETTER GUARD ====================
  var POP_FN_RX = /(window\.open\s*\(|popunder|puShown|underpop|_blank|acscdn|onclkds|monetag|adsterra|fecklycoon|toplakehorizon|backhoemoya|minbarsynacmy|rajabets|1xbet|parimatch|exoclick|clickadu|hilltopads|propellerads|propu\.sh|\.(qpon|cfd|cyou|buzz|sbs|click|icu))/i;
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

  // Guard inline document.onclick / window.onclick / document.onmousedown assignments
  ["onclick", "onmousedown", "ontouchstart", "onpointerdown"].forEach(function(prop) {
    [window, document].forEach(function(obj) {
      try {
        var d = Object.getOwnPropertyDescriptor(obj, prop) || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(obj), prop);
        if (d && d.set) {
          Object.defineProperty(obj, prop, {
            get: function() { return d.get ? d.get.call(this) : null; },
            set: function(fn) {
              if (typeof fn === "function") {
                try {
                  var s = Function.prototype.toString.call(fn);
                  if (POP_FN_RX.test(s)) { reportBlocked("prop:" + prop); return; }
                } catch (e) {}
              }
              return d.set.call(this, fn);
            },
            configurable: true
          });
        }
      } catch (e) {}
    });
  });

  // ==================== LAYER 4: BLOCK ROGUE SERVICEWORKERS, NOTIFICATIONS, BEACONS & AD WEBSOCKETS ====================
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.register) {
      navigator.serviceWorker.register = function() {
        reportBlocked("sw.register");
        return Promise.reject(new Error("Blocked"));
      };
    }
  } catch (e) {}
  try {
    if (window.Notification) {
      window.Notification.requestPermission = function() {
        reportBlocked("notif.prompt");
        return Promise.resolve("denied");
      };
    }
  } catch (e) {}
  try {
    var OrigWS = window.WebSocket;
    if (OrigWS) {
      window.WebSocket = function(url, protocols) {
        if (isBadUrl(url)) { reportBlocked(url); throw new Error("Blocked"); }
        return protocols !== undefined ? new OrigWS(url, protocols) : new OrigWS(url);
      };
      window.WebSocket.prototype = OrigWS.prototype;
    }
  } catch (e) {}

  // ==================== LAYER 5: FETCH, XHR & BEACON — VAST PRE-ROLL KILLER + STREAM SNIFFER + RELAY ====================
  var EMPTY_VAST = '<?xml version="1.0" encoding="UTF-8"?><VAST version="3.0"></VAST>';

  function relayUrl(u) {
    if (!u || typeof u !== "string") return u;
    maybeSniffStream(u);
    if (isBadUrl(u)) { reportBlocked(u); return "data:text/plain,"; }
    if (u.indexOf("/api/stealth-") !== -1 || u.indexOf("/api/gf-") !== -1 || u.indexOf("/api/ghostflix") !== -1 || u.indexOf("/api/hls-proxy") !== -1) return u;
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
      var uStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
      if (uStr) {
        maybeSniffStream(uStr);
        if (isVastUrl(uStr)) {
          reportBlocked("vast:" + uStr);
          return Promise.resolve(new Response(EMPTY_VAST, { status: 200, headers: { "Content-Type": "application/xml" } }));
        }
        if (isBadUrl(uStr)) {
          reportBlocked(uStr);
          return Promise.resolve(new Response("", { status: 204 }));
        }
      }
      if (typeof input === "string") {
        input = relayUrl(input);
      } else if (input && input.url) {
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
        maybeSniffStream(u);
        if (isVastUrl(u)) {
          reportBlocked("xhr-vast:" + u);
          args[1] = "data:application/xml;charset=utf-8," + encodeURIComponent(EMPTY_VAST);
        } else if (isBadUrl(u)) {
          reportBlocked(u);
          args[1] = "data:text/plain,";
        } else {
          args[1] = relayUrl(u);
        }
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

  // ==================== LAYER 6: FULL DOM INSERTION INTERCEPTION (append/prepend/after/before/insertAdjacentHTML/createElement!) ====================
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

  function shouldBlockNode(node) {
    if (!node || node.nodeType !== 1) return false;
    var tag = node.tagName;
    if (tag === "SCRIPT") {
      if (node.src && !isAllowedScript(node.src)) { reportBlocked(node.src); return true; }
      if (node.getAttribute && node.getAttribute("data-cfasync") === "false") { reportBlocked("cfasync"); return true; }
      var txt = node.textContent || "";
      if (txt && POP_FN_RX.test(txt) && txt.indexOf("HTV_AI_POPUP_BLOCKED") === -1) { reportBlocked("inline-pop"); return true; }
    } else if (tag === "META") {
      var eq = (node.getAttribute && node.getAttribute("http-equiv") || "").toLowerCase();
      if (eq === "refresh") { reportBlocked("meta-refresh"); return true; }
    } else if (tag === "IFRAME") {
      if (isBadUrl(node.src || (node.getAttribute && node.getAttribute("src")))) { reportBlocked(node.src || "ad-iframe"); return true; }
      sanitizeIframe(node);
    } else if (tag === "INS") {
      reportBlocked("ins-ad"); return true;
    }
    return false;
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
          if (String(k || "").toLowerCase() === "src") {
            if (!isAllowedScript(v)) { reportBlocked(v); return; }
            v = relayUrl(v);
          }
          return oSSet.call(this, k, v);
        };
        try {
          var d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
          if (d && d.set) {
            Object.defineProperty(el, "src", {
              get: function() { return d.get.call(this); },
              set: function(v) {
                if (!isAllowedScript(v)) { reportBlocked(v); return; }
                return d.set.call(this, relayUrl(v));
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
      if (shouldBlockNode(node)) return node;
      return oApp.call(this, node);
    };
    var oIns = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function(node, ref) {
      if (shouldBlockNode(node)) return node;
      return oIns.call(this, node, ref);
    };
    var oRep = Node.prototype.replaceChild;
    Node.prototype.replaceChild = function(node, old) {
      if (shouldBlockNode(node)) return old;
      return oRep.call(this, node, old);
    };
    ["append", "prepend", "after", "before", "replaceWith"].forEach(function(mName) {
      var orig = Element.prototype[mName];
      if (!orig) return;
      Element.prototype[mName] = function() {
        var keep = [];
        for (var i = 0; i < arguments.length; i++) {
          if (!shouldBlockNode(arguments[i])) keep.push(arguments[i]);
        }
        if (!keep.length) return;
        return orig.apply(this, keep);
      };
    });
    var oAdjEl = Element.prototype.insertAdjacentElement;
    if (oAdjEl) {
      Element.prototype.insertAdjacentElement = function(pos, el) {
        if (shouldBlockNode(el)) return el;
        return oAdjEl.call(this, pos, el);
      };
    }
    var oAdjHtml = Element.prototype.insertAdjacentHTML;
    if (oAdjHtml) {
      Element.prototype.insertAdjacentHTML = function(pos, htmlStr) {
        if (htmlStr && POP_FN_RX.test(String(htmlStr))) { reportBlocked("adjHTML"); return; }
        return oAdjHtml.call(this, pos, htmlStr);
      };
    }
  } catch (e) {}

  try {
    document.write = function(s) { if (s && (POP_FN_RX.test(String(s)) || /<(script|iframe|meta[^>]+refresh)/i.test(String(s)))) { reportBlocked("doc.write"); return; } };
    document.writeln = document.write;
  } catch (e) {}

  // ==================== LAYER 7: CAPTURE-PHASE CLICK-TRAP ANNIHILATOR + AUTO PASS-THROUGH ====================
  ["click", "auxclick", "mousedown", "touchstart", "pointerdown"].forEach(function(evName) {
    window.addEventListener(evName, function(ev) {
      var tgt = ev.target;
      if (!tgt) return;
      var a = tgt.closest ? tgt.closest("a") : null;
      if (a && a.href) {
        if (a.target === "_blank" || isBadUrl(a.href) || (a.href.indexOf(UP_ORIGIN) !== 0 && a.href.indexOf(PROXY_ORIGIN) !== 0 && !isMediaUrl(a.href.toLowerCase()))) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          try { a.remove(); } catch (e) {}
          reportBlocked(a.href);
          return false;
        }
      }
      if (tgt.tagName !== "VIDEO" && tgt.tagName !== "IFRAME" && tgt.tagName !== "BUTTON" && tgt.tagName !== "INPUT" && tgt.tagName !== "SELECT") {
        try {
          var cs = window.getComputedStyle(tgt);
          var z = parseInt(cs.zIndex, 10) || 0;
          if ((cs.position === "fixed" || cs.position === "absolute") && z >= 10) {
            var r = tgt.getBoundingClientRect();
            var op = parseFloat(cs.opacity);
            var isTransparent = (op <= 0.12) || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent";
            var hasControls = tgt.querySelector("video, iframe, button, input, select, svg, canvas");
            if (isTransparent && !hasControls && r.width >= window.innerWidth * 0.3 && r.height >= window.innerHeight * 0.3) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              tgt.remove();
              reportBlocked("single-touch-trap");
              // Auto-pass click to the real video/play element underneath so user never has to tap twice!
              if (evName === "click" && typeof ev.clientX === "number") {
                try {
                  var under = document.elementFromPoint(ev.clientX, ev.clientY);
                  if (under && under !== tgt) under.click();
                } catch (e) {}
              }
              return false;
            }
          }
        } catch (e) {}
      }
    }, true);
  });

  // ==================== LAYER 8: 40ms DEEP DOM SENTINEL + VIDEO SRC SNIFFER ====================
  function sweepDom() {
    var ifrs = document.querySelectorAll("iframe");
    for (var i = 0; i < ifrs.length; i++) sanitizeIframe(ifrs[i]);
    var scs = document.querySelectorAll("script[src]");
    for (var j = 0; j < scs.length; j++) {
      if (!isAllowedScript(scs[j].src)) { scs[j].remove(); reportBlocked(scs[j].src); }
    }
    var vids = document.querySelectorAll("video, source");
    for (var v = 0; v < vids.length; v++) {
      var vs = vids[v].currentSrc || vids[v].src || "";
      if (vs) maybeSniffStream(vs);
    }
    var divs = document.querySelectorAll("div, a, section, aside, ins");
    for (var k = 0; k < divs.length; k++) {
      var el = divs[k];
      if (el.tagName === "INS") { el.remove(); reportBlocked("ins"); continue; }
      if (el.querySelector("video, iframe, button, input, select, svg, canvas")) continue;
      var cs = window.getComputedStyle(el);
      var z = parseInt(cs.zIndex, 10) || 0;
      if ((cs.position === "fixed" || cs.position === "absolute") && z >= 15) {
        var r = el.getBoundingClientRect();
        var op = parseFloat(cs.opacity);
        var isInv = (op <= 0.08) || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent";
        if (isInv && r.width >= window.innerWidth * 0.45 && r.height >= window.innerHeight * 0.45) {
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
  setInterval(sweepDom, 45);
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
    return new Response(JSON.stringify({ ok: true, engine: "htv-ironclad-stealth-v6.5", sandbox: false, version: "6.5.0" }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" }
    });
  }

  const target = (reqUrl.searchParams.get("url") || "").trim();
  const depth = Math.min(2, Math.max(0, parseInt(reqUrl.searchParams.get("depth") || "0", 10) || 0));
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("HANNUTV IronClad Zero-Popup Player v6.5 is Live!", {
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

    // Strip meta refresh, CSP, X-Frame-Options
    html = html.replace(/<meta[^>]+http-equiv=["']?(Content-Security-Policy|X-Frame-Options|refresh)["']?[^>]*>/gi, "");

    // Strip ALL unauthorized external scripts & route same-root scripts through Edge Popunder Neutralizer!
    html = html.replace(/<script\b([^>]*)\bsrc=(["'])([^"']+)\2([^>]*)>[\s\S]*?<\/script>/gi, (full, pre, q, src, post) => {
      if (!isAllowedScript(src, upstreamRoot, proxyOrigin)) return "";
      try {
        const resolved = new URL(src, baseHref).href;
        const h = new URL(resolved).hostname.toLowerCase();
        if (h === upstreamRoot || h.endsWith("." + upstreamRoot)) {
          const proxied = `${proxyOrigin}/api/stealth-asset?u=${encodeURIComponent(resolved)}&ref=${encodeURIComponent(upstreamOrigin + "/")}`;
          return `<script${pre}src=${q}${proxied}${q}${post}></script>`;
        }
      } catch {}
      return full;
    });

    // Strip inline popunder, anti-adblock & data-cfasync scripts
    html = html.replace(/<script[^>]*data-cfasync=["']?false["']?[^>]*>[\s\S]*?<\/script>/gi, "");
    html = html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (full, body) => {
      if (/(popunder|puShown|underpop|acscdn|onclkds|wpadmngr|dtscout|monetag|clickadu|popads|popcash|histats|mc\.yandex|fecklycoon|backhoemoya|toplakehorizon|minbarsynacmy|exoclick|hilltopads|propellerads|propu\.sh|disable-devtool|fuckadblock|blockadblock|\.(qpon|cfd|cyou|buzz|sbs))/i.test(body)) {
        return "";
      }
      return full;
    });

    // Strip <ins> ad slots & known ad iframes/links
    html = html.replace(/<ins\b[^>]*>[\s\S]*?<\/ins>/gi, "");
    for (const badHost of BLOCKED_AD_DOMAINS) {
      const escHost = badHost.replace(/\./g, "\\.");
      html = html.replace(new RegExp(`<iframe[^>]+${escHost}[^>]*>[\\s\\S]*?<\\/iframe>`, "gi"), "");
      html = html.replace(new RegExp(`<link[^>]+${escHost}[^>]*>`, "gi"), "");
    }

    // Strip inline onclick="window.open(...)" & SSR sandbox="..."
    html = html.replace(/\bonclick=(["'])[^"']*window\.open[^"']*\1/gi, "");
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
