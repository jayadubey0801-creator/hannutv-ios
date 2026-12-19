export const config = {
  runtime: "edge",
};

// Positive Allowlist for external <script src> on GhostFlix wrapper page.
// EVERY unknown 3rd-party ad/popunder domain (toplakehorizon.com, backhoemoya.cfd, minbarsynacmy.cyou, etc.)
// is STRIPPED server-side on Vercel Edge AND blocked at runtime before it can run a single line!
const ALLOWED_SCRIPT_HOSTS = [
  "ghostflix.cx", "ghostflix.st",
  "cdnjs.cloudflare.com", "cdn.jsdelivr.net", "unpkg.com",
  "ajax.googleapis.com", "www.gstatic.com", "fonts.googleapis.com",
  "challenges.cloudflare.com", "static.cloudflareinsights.com"
];

// 180+ Popunder, Betting, Casino, Adult, Tracker & Rotating Ad Domains
// (NEVER blocks video CDNs, HLS/MP4 streams, TMDB, or subtitles!)
const BLOCKED_AD_DOMAINS = ["10cric", "1win", "1xbet", "22bet", "4rabet", "888casino", "a-ads", "a-ads.com", "acint.net", "acscdn", "acscdn.com", "ad-delivery.net", "ad-maven", "ad-score", "adcash", "adexchangeclear", "adf.ly", "adfly", "adkeeper", "admaven", "adnium", "adnxs.com", "adreactor", "adsafeprotected", "adskeeper", "adspyglass", "adsrvr.org", "adsterra", "adthrive", "adultfriendfinder", "adxpansion", "aimtell", "alwingulla", "amazon-adsystem", "aniview", "backhoemoya", "bancadeltempoidea", "baterybet", "batterybet", "bc.game", "bcloudhost", "bebi.com", "bemobtracks", "bestcontentoperation", "bet365", "betano", "betteradsystem", "betway", "betwinner", "bidgear", "bidswitch", "binom", "bitcasino", "bitmedia", "blockadblock", "bluechip", "bongacams", "cam4.com", "camsoda", "casalemedia", "cdn.oclasrv", "cedato", "chaturbate", "clarity.ms", "clickadilla", "clickadu", "clickaine", "clickstar", "clkmon.com", "clkrev.com", "clksite.com", "cloudbet", "cointraffic", "coinzilla", "connatix", "connect.facebook", "crakrevenue", "cricbaba", "criteo", "dafabet", "devtools-detector", "disable-devtool", "dolohen", "doubleclick.net", "doubleverify", "dream11", "dt00.net", "dt07.net", "dtscout", "duelbits", "easysitelabs", "effectivegatecpm", "effectiveperformanceformat", "ero-advertising", "evadav", "evarthetically", "exdynsrv", "exoclick", "exosrv", "ezoic", "facebook.net", "fairplay", "fecklycoon", "flirt4free", "freestar", "fuckadblock", "fun88", "galaksion", "gamdom", "getadmiral", "glpals", "go.oclasrv", "go2cloud.org", "googleadservices.com", "googlesyndication.com", "gravitec", "highcpmgate", "highcpmrevenuegate", "highperformanceformat", "highrevenueformat", "hilltopads", "histats.com", "hotjar", "imasdk.googleapis.com", "imonetizeit", "indibet", "inkvm.com", "inpagepush", "intellipopup", "interlinecustomroofing", "izooto", "jerkmate", "juicyads", "jungleerummy", "keitaro", "khelo24", "linebet", "linkvertise", "liveinternet.ru", "livejasmin", "los-pollos", "lospollos", "lotus365", "magsrv", "mahadevbook", "mc.yandex.ru", "media.net", "mediavine", "megapari", "melbet", "mellowads", "mgid.com", "minbarsynacmy", "mo.backhoemoya", "moatads", "mobidea", "mobox", "monetag", "mostbet", "mpl.live", "mybestclick", "myfreecams", "nitropay", "notix.io", "o333o", "oclasrv", "offerwall", "omg10.com", "onclicka", "onclickalgo", "onclickbright", "onclickclear", "onclickmax", "onclickperformance", "onclicksuper", "onclicktop", "onclkds", "openx.net", "optidigital", "ouo.io", "outbrain", "pagead2.googlesyndication", "parimatch", "parimatchs-casinos", "pemsrv", "pin-up", "pinup", "playwire", "plugrush", "pokerstars", "popads", "popads.net", "popcash", "popcash.net", "popmyads", "popunder", "popunderjs", "popvertising", "primis.tech", "profitabledisplaynetwork", "profitablegate", "profitableratecpm", "propellerads", "propellerclick", "propu.sh", "pubads.g.doubleclick", "pubgalaxy", "pubmatic", "pushame", "pushbird", "pushground", "pushnami", "pushub", "pushwhy", "quantserve", "rajabets", "raptive", "realsrv", "realwap", "reddyanna", "redtrack", "revcontent", "revenuecpmgate", "richads", "rollbit", "roobet", "rtmark.net", "rubiconproject", "rummycircle", "savantwaxwing", "scorecardresearch", "securepubads.g.doubleclick", "sendpulse", "setupad", "sharethrough", "shorte.st", "shrinkme", "smartadserver", "smartadv", "snigel", "sportsbet.io", "spotxchange", "springserve", "stake.com", "statcounter", "stripchat", "subscribers.com", "superonclick", "taboola", "teads.tv", "topcreativeformat", "toplakehorizon", "trackwilltrk", "trafficfactory", "trafficforce", "traffichunt", "trafficjunky", "trafficshop", "trafficstars", "tsyndicate", "twinrdsrv", "videom-din", "vidnest.fun", "vidoomy", "vo.minbarsynacmy", "voluumtrk", "waytogrow", "whos.amung.us", "winzo", "wpadmngr", "xhamsterlive", "xlovecam", "zergnet", "zeropark", "zeroredirect", "zupee"];

function isAllowedExternalScript(src, proxyOrigin) {
  if (!src) return true;
  const s = String(src).trim();
  if (!s || s.startsWith("/") || s.startsWith("./") || s.startsWith("../")) return true;
  if (proxyOrigin && s.startsWith(proxyOrigin)) return true;
  try {
    const u = new URL(s.startsWith("//") ? "https:" + s : s);
    const host = u.hostname.toLowerCase();
    for (const allowed of ALLOWED_SCRIPT_HOSTS) {
      if (host === allowed || host.endsWith("." + allowed)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function buildStealthBackgroundGuard(proxyOrigin, upstreamHost) {
  return String.raw`<style id="htv-stealth-bg-css">
  html, body, #__next, main {
    margin: 0 !important;
    padding: 0 !important;
    background: #000000 !important;
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: 100% !important;
    overflow: hidden !important;
    border: 0 !important;
    outline: 0 !important;
    scrollbar-width: none !important;
    -webkit-overflow-scrolling: auto !important;
  }
  *::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  #__next > div, main > div {
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    outline: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: #000000 !important;
    width: 100% !important;
    height: 100% !important;
  }
  /* Move upstream chrome offscreen (instead of display:none) so React mounts Ads toggle & real server buttons cleanly! */
  header, nav, [role="navigation"], footer,
  [class*="footer"], [class*="navbar"], [class*="topbar"] {
    position: fixed !important;
    top: -9999px !important;
    left: -9999px !important;
    width: 1px !important;
    height: 1px !important;
    overflow: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
    z-index: -1 !important;
  }
  /* Hard-destroy all ad banners, popups, stickers & betting links */
  [class*="ad-"], [id*="ad-"], [class*="banner"], [class*="sticker"],
  [class*="promo"], [class*="popup"], [class*="sponsor"],
  ins, [data-ad], [data-ads],
  a[href*="ghostflix"], a[href*="parimatch"], a[href*="savantwaxwing"],
  a[href*="inkvm"], a[href*="rajabets"], a[href*="1xbet"], a[href*="bet365"],
  a[href*="vidnest"], a[href*="1win"], a[href*="melbet"], a[href*="4rabet"],
  a[href*="toplakehorizon"], a[href*="backhoemoya"], a[href*="minbarsynacmy"],
  a[href*="fecklycoon"], a[href*=".qpon"], a[href*=".cfd"], a[href*=".cyou"], a[href*=".buzz"], a[href*=".sbs"] {
    display: none !important;
    pointer-events: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
  }
  iframe, video {
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: 100% !important;
    border: 0 !important;
    outline: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: #000000 !important;
  }
  body.htv-stage-locked iframe[data-htv-main-player="1"],
  body.htv-stage-locked video[data-htv-main-player="1"] {
    position: fixed !important;
    inset: 0 !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100% !important;
    height: 100% !important;
    z-index: 9999 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    outline: 0 !important;
    background: #000000 !important;
  }
</style>
<script>
(function(){
  "use strict";
  var ORIGIN = ${JSON.stringify(proxyOrigin)};
  var UPSTREAM_HOST = ${JSON.stringify(upstreamHost)};
  var ALLOWED_SCR = ${JSON.stringify(ALLOWED_SCRIPT_HOSTS)};
  var BAD = ${JSON.stringify(BLOCKED_AD_DOMAINS)};
  var blockedCount = 0;
  var adsToggleRetries = 0;
  var lastServersSig = "";
  var liveServerEntries = [];
  var menuAutoOpened = false;

  var BAD_POP_RX = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq)\b/i;

  function isBadUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    if (s.indexOf(".m3u8") !== -1 || s.indexOf(".mp4") !== -1 || s.indexOf(".ts") !== -1 || s.indexOf(".vtt") !== -1 || s.indexOf(".srt") !== -1 || s.indexOf(".key") !== -1) return false;
    for (var i = 0; i < BAD.length; i++) {
      if (s.indexOf(BAD[i]) !== -1) return true;
    }
    if (BAD_POP_RX.test(s) && s.indexOf("nontongo.win") === -1) return true;
    return false;
  }

  function isAllowedScriptSrc(u) {
    if (!u) return true;
    var s = String(u).trim();
    if (!s || s.indexOf("/") === 0 || s.indexOf("./") === 0 || s.indexOf("../") === 0 || s.indexOf("data:") === 0 || s.indexOf("blob:") === 0) return true;
    if (s.indexOf(ORIGIN) === 0) return true;
    if (isBadUrl(s)) return false;
    try {
      var parsed = new URL(s.indexOf("//") === 0 ? ("https:" + s) : s);
      var host = parsed.hostname.toLowerCase();
      for (var i = 0; i < ALLOWED_SCR.length; i++) {
        if (host === ALLOWED_SCR[i] || host.endsWith("." + ALLOWED_SCR[i])) return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function sanitizeServerLabel(raw, idx) {
    var s = String(raw || "").replace(/ghost\s*flix/gi, "").replace(/\bgf\b/gi, "").replace(/\s+/g, " ").trim();
    s = s.replace(/^[-·•:|\/\s]+|[-·•:|\/\s]+$/g, "").trim();
    if (!s || s.length > 26) return "Server " + (idx + 1);
    return s;
  }

  function notifyParent(type, payload) {
    try {
      var msg = Object.assign({ type: type, count: blockedCount, adsOff: true, sandbox: false }, payload || {});
      window.parent.postMessage(msg, "*");
    } catch (e) {}
  }

  function reportBlocked(reason) {
    blockedCount++;
    notifyParent("HTV_AI_POPUP_BLOCKED", { detail: reason || "absorbed" });
  }

  // =========================================================================
  // LAYER 1: PRE-HYDRATION "ADS = OFF" + "SANDBOX = FALSE" PERMANENT LOCK
  // (Ensures GhostFlix runs in Ads-OFF mode WITHOUT ever enabling sandbox!)
  // =========================================================================
  var ADS_OFF_KEY_RX = /(^|[_.-])(ads|ad_?enabled|show_?ads|enable_?ads|popups?|ad_?mode|ad_?toggle|monetiz|pop_?ads|allow_?ads|with_?ads|use_?ads|player_?ads|sandbox|sandbox_?mode|sandbox_?enabled|use_?sandbox|enable_?sandbox)/i;
  var ADS_FREE_KEY_RX = /(ad_?free|no_?ads|disable_?ads|hide_?ads|block_?ads|ad_?block|ads_?off)/i;

  var PRESET_FALSE = [
    "ads", "adsEnabled", "ads_enabled", "showAds", "show_ads", "enableAds", "enable_ads",
    "ghostflix_ads", "ghostflix-ads", "gf_ads", "gf-ads", "adMode", "ad_mode",
    "popups", "popupsEnabled", "player_ads", "playerAds", "useAds", "withAds", "allowAds",
    "ghostflix_ads_enabled", "ghostflixAds", "ads_toggle", "ad_enabled", "adsOn", "ads_on",
    "sandbox", "sandboxMode", "sandboxEnabled", "sandbox_enabled", "useSandbox", "enableSandbox"
  ];
  var PRESET_TRUE = [
    "adFree", "ad_free", "noAds", "no_ads", "disableAds", "disable_ads",
    "hideAds", "blockAds", "adblock", "adBlock", "adsOff", "ads_off"
  ];

  function scrubJsonPrefs(val) {
    if (typeof val !== "string" || (val.indexOf("{") === -1 && val.indexOf("[") === -1)) return val;
    try {
      var obj = JSON.parse(val);
      if (obj && typeof obj === "object") {
        var changed = false;
        var walk = function(o, depth) {
          if (!o || typeof o !== "object" || depth > 5) return;
          var keys = Object.keys(o);
          for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (ADS_OFF_KEY_RX.test(k) && o[k] !== false) { o[k] = false; changed = true; }
            else if (ADS_FREE_KEY_RX.test(k) && o[k] !== true) { o[k] = true; changed = true; }
            else if (o[k] && typeof o[k] === "object") walk(o[k], depth + 1);
          }
        };
        walk(obj, 0);
        if (changed) return JSON.stringify(obj);
      }
    } catch (e) {}
    return val;
  }

  try {
    var ckFlags = [
      "ads=false", "adsEnabled=false", "showAds=false", "enableAds=false",
      "gf_ads=0", "adFree=true", "noAds=true", "disableAds=true", "adsOff=true", "sandbox=false"
    ];
    for (var c = 0; c < ckFlags.length; c++) {
      document.cookie = ckFlags[c] + "; path=/; max-age=31536000; SameSite=Lax";
    }
    for (var k = 0; k < PRESET_FALSE.length; k++) {
      localStorage.setItem(PRESET_FALSE[k], "false");
      sessionStorage.setItem(PRESET_FALSE[k], "false");
    }
    for (var f = 0; f < PRESET_TRUE.length; f++) {
      localStorage.setItem(PRESET_TRUE[f], "true");
      sessionStorage.setItem(PRESET_TRUE[f], "true");
    }
    var origSet = Storage.prototype.setItem;
    var origGet = Storage.prototype.getItem;
    var origRem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function(key, val) {
      var ks = String(key || "");
      if (ADS_OFF_KEY_RX.test(ks)) return origSet.call(this, key, "false");
      if (ADS_FREE_KEY_RX.test(ks)) return origSet.call(this, key, "true");
      return origSet.call(this, key, scrubJsonPrefs(val));
    };
    Storage.prototype.getItem = function(key) {
      var ks = String(key || "");
      if (ADS_OFF_KEY_RX.test(ks)) return "false";
      if (ADS_FREE_KEY_RX.test(ks)) return "true";
      return scrubJsonPrefs(origGet.call(this, key));
    };
    Storage.prototype.removeItem = function(key) {
      var ks = String(key || "");
      if (ADS_OFF_KEY_RX.test(ks) || ADS_FREE_KEY_RX.test(ks)) return;
      return origRem.call(this, key);
    };
  } catch (e) {}

  // =========================================================================
  // LAYER 2: STEALTH BACKGROUND POPUP ABSORBER (SPOOFED WINDOW + ANCHOR + FORM)
  // =========================================================================
  function createStealthWin(targetUrl) {
    return {
      closed: false,
      opener: null,
      name: "",
      length: 0,
      innerWidth: 1024,
      innerHeight: 768,
      close: function(){ this.closed = true; },
      focus: function(){},
      blur: function(){},
      postMessage: function(){},
      addEventListener: function(){},
      removeEventListener: function(){},
      document: {
        write: function(){}, writeln: function(){}, close: function(){}, open: function(){},
        createElement: function(){ return { setAttribute: function(){}, appendChild: function(){} }; },
        body: { appendChild: function(){} },
        head: { appendChild: function(){} }
      },
      location: { href: targetUrl || "about:blank", assign: function(){}, replace: function(){}, reload: function(){} }
    };
  }

  try {
    var fakeOpen = function open(u) {
      reportBlocked(u || "window.open");
      return createStealthWin(u);
    };
    fakeOpen.toString = function() { return "function open() { [native code] }"; };
    window.open = fakeOpen;
    Object.defineProperty(window, "open", {
      value: fakeOpen, writable: false, configurable: false
    });
  } catch (e) {}

  try {
    var origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function click() {
      var h = this.href || "";
      if (isBadUrl(h) || this.target === "_blank" || (h && h.indexOf(ORIGIN) !== 0 && h.indexOf("ghostflix") === -1)) {
        reportBlocked(h || "anchor.click");
        return;
      }
      return origAnchorClick.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var cwDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
    if (cwDesc && cwDesc.get) {
      Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
        get: function() {
          var w = cwDesc.get.call(this);
          try { if (w && !w.__htvPoisoned) { w.__htvPoisoned = true; w.open = fakeOpen; } } catch (e) {}
          return w;
        },
        configurable: true
      });
    }
  } catch (e) {}

  try {
    var origFormSubmit = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function submit() {
      if (this.target === "_blank" || isBadUrl(this.action)) {
        reportBlocked(this.action || "form.submit");
        return;
      }
      return origFormSubmit.apply(this, arguments);
    };
    if (HTMLFormElement.prototype.requestSubmit) {
      var origFormReqSub = HTMLFormElement.prototype.requestSubmit;
      HTMLFormElement.prototype.requestSubmit = function requestSubmit() {
        if (this.target === "_blank" || isBadUrl(this.action)) {
          reportBlocked(this.action || "form.requestSubmit");
          return;
        }
        return origFormReqSub.apply(this, arguments);
      };
    }
  } catch (e) {}

  try {
    if (navigator.serviceWorker && navigator.serviceWorker.register) {
      navigator.serviceWorker.register = function() { reportBlocked("sw.register"); return Promise.reject(new Error("Blocked")); };
    }
    if (window.Notification) {
      window.Notification.requestPermission = function() { reportBlocked("notif.prompt"); return Promise.resolve("denied"); };
    }
  } catch (e) {}

  try {
    var origDispatch = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function(ev) {
      if (this && this.tagName === "A" && ev && (ev.type === "click" || ev.type === "auxclick")) {
        var h = this.href || "";
        if (this.target === "_blank" || isBadUrl(h)) {
          reportBlocked(h || "dispatchEvent.a");
          return true;
        }
      }
      return origDispatch.apply(this, arguments);
    };
  } catch (e) {}

  // =========================================================================
  // LAYER 3: EventTarget.prototype.addEventListener POPUNDER HIJACK BLOCKER
  // =========================================================================
  var POPUNDER_FN_RX = /(window\.open\s*\(|popunder|puShown|underpop|_blank|acscdn|onclkds|monetag|adsterra|rajabets|1win|1xbet|melbet|parimatch|fecklycoon|backhoemoya|toplakehorizon|minbarsynacmy|\.(qpon|cfd|cyou|buzz|sbs))/i;
  var HIJACK_EVENTS = { click: 1, auxclick: 1, mousedown: 1, mouseup: 1, touchstart: 1, touchend: 1, pointerdown: 1, pointerup: 1 };
  try {
    var origAddEv = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, opts) {
      if (HIJACK_EVENTS[type] && (this === window || this === document || this === document.documentElement || this === document.body)) {
        try {
          var src = typeof listener === "function" ? Function.prototype.toString.call(listener) : "";
          if (src && POPUNDER_FN_RX.test(src) && src.indexOf("HTV_AI_POPUP_BLOCKED") === -1) {
            reportBlocked("listener:" + type);
            return;
          }
        } catch (e) {}
      }
      return origAddEv.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var oPush = history.pushState, oRep = history.replaceState;
    history.pushState = function(s, t, u) { try { return oPush.call(this, s, t, u); } catch (e) {} };
    history.replaceState = function(s, t, u) { try { return oRep.call(this, s, t, u); } catch (e) {} };
  } catch (e) {}

  // =========================================================================
  // LAYER 4: SAME-ORIGIN FETCH, XHR & BEACON AD SINKHOLE + RELAY
  // =========================================================================
  function rewriteUpstreamUrl(u) {
    if (!u || typeof u !== "string") return u;
    if (isBadUrl(u)) {
      reportBlocked(u);
      return "data:text/javascript,";
    }
    if (u.indexOf("/api/gf-proxy") !== -1) return u;
    if (u.indexOf("https://ghostflix.cx/") === 0 || u.indexOf("http://ghostflix.cx/") === 0 ||
        u.indexOf("https://ghostflix.st/") === 0 || u.indexOf("http://ghostflix.st/") === 0) {
      return ORIGIN + "/api/gf-proxy?u=" + encodeURIComponent(u);
    }
    if (u.indexOf("/_next/") === 0 || u.indexOf("/assets/") === 0 || u.indexOf("/images/") === 0 || u.indexOf("/static/") === 0) {
      return ORIGIN + "/api/gf-proxy?host=" + encodeURIComponent(UPSTREAM_HOST) + "&p=" + encodeURIComponent(u);
    }
    if (u.indexOf("/api/") === 0 &&
        u.indexOf("/api/gf-") !== 0 &&
        u.indexOf("/api/ghostflix") !== 0 &&
        u.indexOf("/api/tmdb") !== 0 &&
        u.indexOf("/api/adframe") !== 0 &&
        u.indexOf("/api/proxy") !== 0 &&
        u.indexOf("/api/img") !== 0) {
      return ORIGIN + "/api/gf-proxy?host=" + encodeURIComponent(UPSTREAM_HOST) + "&p=" + encodeURIComponent(u);
    }
    return u;
  }

  try {
    var origFetch = window.fetch;
    window.fetch = function(input, init) {
      if (typeof input === "string") {
        if (isBadUrl(input)) { reportBlocked(input); return Promise.resolve(new Response("", { status: 204 })); }
        input = rewriteUpstreamUrl(input);
      } else if (input && input.url) {
        if (isBadUrl(input.url)) { reportBlocked(input.url); return Promise.resolve(new Response("", { status: 204 })); }
        var nu = rewriteUpstreamUrl(input.url);
        if (nu !== input.url) input = new Request(nu, input);
      }
      return origFetch.call(this, input, init);
    };
  } catch (e) {}

  try {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(m, u) {
      var args = Array.prototype.slice.call(arguments);
      if (typeof u === "string") {
        if (isBadUrl(u)) { reportBlocked(u); args[1] = "data:text/plain,"; }
        else args[1] = rewriteUpstreamUrl(u);
      }
      return origOpen.apply(this, args);
    };
  } catch (e) {}

  try {
    if (navigator.sendBeacon) {
      var origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function(u, d) {
        if (isBadUrl(u)) { reportBlocked(u); return true; }
        return origBeacon(u, d);
      };
    }
  } catch (e) {}

  // =========================================================================
  // LAYER 5: ZERO-SANDBOX INNER-IFRAME POLICY + POSITIVE SCRIPT ALLOWLIST!
  // (NEVER attaches sandbox -> 0.00% "Please Disable Sandbox" errors!)
  // =========================================================================
  function enforceCleanIframe(f) {
    if (!f || f.tagName !== "IFRAME") return;
    var src = f.getAttribute("src") || "";
    if (isBadUrl(src)) {
      reportBlocked(src);
      try { f.remove(); } catch (e) {}
      return;
    }
    // CRITICAL: Actively REMOVE any sandbox attribute so inner players NEVER show "Remove sandbox"!
    if (f.hasAttribute("sandbox")) {
      try { Element.prototype.removeAttribute.call(f, "sandbox"); } catch (e) {}
    }
    // DEEP v6.3: Route GhostFlix's inner cross-origin player iframe through /api/stealth-player (kills inner popups!)
    if (src && (src.indexOf("https://") === 0 || src.indexOf("http://") === 0) &&
        src.indexOf(ORIGIN) !== 0 && !f.dataset.htvStealthWrapped) {
      f.dataset.htvStealthWrapped = "1";
      f.setAttribute("src", ORIGIN + "/api/stealth-player?depth=1&url=" + encodeURIComponent(src));
    }
    if (!f.hasAttribute("allowfullscreen")) f.setAttribute("allowfullscreen", "");
    if (!f.hasAttribute("webkitallowfullscreen")) f.setAttribute("webkitallowfullscreen", "");
    if (!f.hasAttribute("allow")) {
      f.setAttribute("allow", "autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope");
    }
  }

  try {
    var origCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag) {
      var el = origCreate.apply(this, arguments);
      var low = String(tag || "").toLowerCase();
      if (low === "iframe") {
        var origSetAttr = el.setAttribute;
        el.setAttribute = function(k, v) {
          var kl = String(k || "").toLowerCase();
          if (kl === "sandbox") {
            // Silently ignore sandbox attribute so player NEVER shows "Please Disable Sandbox"!
            return;
          }
          if (kl === "src") {
            if (isBadUrl(v)) { reportBlocked(v); return; }
            if (v && (String(v).indexOf("https://") === 0 || String(v).indexOf("http://") === 0) && String(v).indexOf(ORIGIN) !== 0) {
              el.dataset.htvStealthWrapped = "1";
              v = ORIGIN + "/api/stealth-player?depth=1&url=" + encodeURIComponent(v);
            }
          }
          return origSetAttr.call(this, k, v);
        };
      } else if (low === "script") {
        var origScrSet = el.setAttribute;
        el.setAttribute = function(k, v) {
          if (String(k || "").toLowerCase() === "src") {
            if (!isAllowedScriptSrc(v)) { reportBlocked(v); return; }
            v = rewriteUpstreamUrl(v);
          }
          return origScrSet.call(this, k, v);
        };
        try {
          var scrSrcDesc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
          if (scrSrcDesc && scrSrcDesc.set) {
            Object.defineProperty(el, "src", {
              get: function() { return scrSrcDesc.get.call(this); },
              set: function(v) {
                if (!isAllowedScriptSrc(v)) { reportBlocked(v); return; }
                return scrSrcDesc.set.call(this, rewriteUpstreamUrl(v));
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
    var origAppend = Node.prototype.appendChild;
    Node.prototype.appendChild = function(node) {
      if (node && node.tagName === "SCRIPT" && node.src && !isAllowedScriptSrc(node.src)) { reportBlocked(node.src); return node; }
      if (node && node.tagName === "IFRAME") {
        if (isBadUrl(node.src)) { reportBlocked(node.src); return node; }
        enforceCleanIframe(node);
      }
      return origAppend.call(this, node);
    };
    var origInsert = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function(node, ref) {
      if (node && node.tagName === "SCRIPT" && node.src && !isAllowedScriptSrc(node.src)) { reportBlocked(node.src); return node; }
      if (node && node.tagName === "IFRAME") {
        if (isBadUrl(node.src)) { reportBlocked(node.src); return node; }
        enforceCleanIframe(node);
      }
      return origInsert.call(this, node, ref);
    };
    ["append", "prepend", "after", "before", "replaceWith"].forEach(function(mName) {
      var orig = Element.prototype[mName];
      if (!orig) return;
      Element.prototype[mName] = function() {
        var keep = [];
        for (var i = 0; i < arguments.length; i++) {
          var nd = arguments[i];
          if (nd && nd.nodeType === 1) {
            if (nd.tagName === "SCRIPT" && nd.src && !isAllowedScriptSrc(nd.src)) { reportBlocked(nd.src); continue; }
            if (nd.tagName === "META" && (nd.getAttribute("http-equiv") || "").toLowerCase() === "refresh") { reportBlocked("meta-refresh"); continue; }
            if (nd.tagName === "INS") { reportBlocked("ins"); continue; }
            if (nd.tagName === "IFRAME") { if (isBadUrl(nd.src)) { reportBlocked(nd.src); continue; } enforceCleanIframe(nd); }
          }
          keep.push(nd);
        }
        if (!keep.length) return;
        return orig.apply(this, keep);
      };
    });
    var origAdjHtml = Element.prototype.insertAdjacentHTML;
    if (origAdjHtml) {
      Element.prototype.insertAdjacentHTML = function(pos, htmlStr) {
        if (htmlStr && POPUNDER_FN_RX.test(String(htmlStr))) { reportBlocked("adjHTML"); return; }
        return origAdjHtml.call(this, pos, htmlStr);
      };
    }
  } catch (e) {}

  // Kill document.write ad injectors silently
  try {
    document.write = function(s) { if (s && /(script|iframe|fecklycoon|toplakehorizon|backhoemoya|minbarsynacmy|popunder|\.(qpon|cfd|cyou|buzz|sbs))/i.test(String(s))) { reportBlocked("doc.write"); return; } };
    document.writeln = document.write;
  } catch (e) {}

  // =========================================================================
  // LAYER 6: CAPTURE-PHASE SCREEN-TAP ARMOR (DESTROYS INVISIBLE CLICK-TRAPS!)
  // =========================================================================
  ["click", "auxclick", "mousedown", "touchstart", "pointerdown"].forEach(function(evName) {
    window.addEventListener(evName, function(ev) {
      var tgt = ev.target;
      if (!tgt) return;
      var a = tgt.closest ? tgt.closest("a") : null;
      if (a && a.href) {
        if (isBadUrl(a.href) || a.target === "_blank" || /ghostflix\.(top|st|cx)\/?$/i.test(a.href)) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          reportBlocked(a.href);
          return false;
        }
      }
      if (tgt.tagName !== "IFRAME" && tgt.tagName !== "VIDEO" && tgt.tagName !== "BUTTON" && tgt.tagName !== "SELECT") {
        try {
          var cs = window.getComputedStyle(tgt);
          var z = parseInt(cs.zIndex, 10) || 0;
          if ((cs.position === "fixed" || cs.position === "absolute") && z >= 20) {
            var r = tgt.getBoundingClientRect();
            var isInvisible = cs.opacity === "0" || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent";
            if (isInvisible && r.width >= window.innerWidth * 0.45 && r.height >= window.innerHeight * 0.45 && !tgt.querySelector("video, iframe, button, select")) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              tgt.remove();
              reportBlocked("tap-overlay-trap");
              return false;
            }
          }
        } catch (e) {}
      }
    }, true);
  });

  // =========================================================================
  // LAYER 7: ACCURATE LIVE SERVER DISCOVERY & 1-TAP PARENT BRIDGE!
  // =========================================================================
  var IGNORE_BTN_RX = /^(home|tv\s*shows?|movies?|anime|animation|asian\s*drama|links?|ads|got\s*it|continue|close|cancel|back|share|download|watchlist|report|play|more\s*info|settings?|subtitles?|captions?|quality|speed|next|prev|previous|fullscreen|mute|unmute|search|login|sign\s*in|menu|servers?|sources?|change\s*server|switch\s*server|season\s*\d*|episode\s*\d*|ep\s*\d*|s\d+|e\d+)$/i;
  var KNOWN_SRV_RX = /(server|alpha|beta|gamma|delta|orion|vidlink|vidfast|vidcore|vidsrc|videasy|vidplus|vidcloud|vidstream|vidrift|autoembed|embedsu|embed\.su|superembed|2embed|nontongo|hindi|dub|multi|moviesapi|smashy|rive|cinema|prime|vip|pro|hd|4k|ultra|fast|cloud|stream|mirror|backup|main|vix|hydra|nova|atlas|nebula|titan|vega|vela|bigbang|lyra|aurora|apollo|zeus|phoenix|draco|luna|sol|mars|venus|saturn|jupiter|mercury|pluto|holly|bolly|india|asian|anime)/i;

  function isBtnActive(el) {
    if (!el) return false;
    if (el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-pressed") === "true" || el.getAttribute("data-active") === "true" || el.getAttribute("data-state") === "active") return true;
    var cls = String(el.className || "");
    if (/(active|selected|current|bg-white|bg-red|bg-rose|bg-pink|bg-primary|bg-purple|bg-violet|bg-blue|border-white|ring-)/i.test(cls)) return true;
    return false;
  }

  function scanRealServers() {
    var found = [];
    var seenNames = {};

    var selects = document.querySelectorAll("select");
    for (var s = 0; s < selects.length; s++) {
      var sel = selects[s];
      var opts = sel.options || [];
      if (opts.length >= 2 && opts.length <= 30) {
        var looksLikeSeason = /^season\s*\d+/i.test((opts[0].textContent || "").trim());
        if (!looksLikeSeason) {
          for (var oi = 0; oi < opts.length; oi++) {
            var ot = (opts[oi].textContent || "").trim();
            if (!ot || IGNORE_BTN_RX.test(ot)) continue;
            var cname = sanitizeServerLabel(ot, found.length);
            if (!seenNames[cname.toLowerCase()]) {
              seenNames[cname.toLowerCase()] = true;
              found.push({ kind: "select", selectEl: sel, optIdx: oi, name: cname, active: sel.selectedIndex === oi });
            }
          }
        }
      }
    }

    if (found.length < 2) {
      var candidates = document.querySelectorAll("button, [role='tab'], [role='menuitem'], [role='option']");
      var groupMap = [];
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!txt || txt.length < 2 || txt.length > 28) continue;
        if (IGNORE_BTN_RX.test(txt)) continue;
        if (/^\d+$/.test(txt)) continue;
        if (/^e(p)?\s*\d+/i.test(txt)) continue;
        if (/^s\d+\s*e\d+/i.test(txt)) continue;

        var parent = el.parentElement;
        var pCls = String((parent && parent.className) || "") + " " + String((parent && parent.parentElement && parent.parentElement.className) || "");
        var inServerBox = /(server|source|provider|mirror|stream|player|host|tabs)/i.test(pCls);
        var looksLikeSrv = KNOWN_SRV_RX.test(txt);

        if (inServerBox || looksLikeSrv) {
          var clean = sanitizeServerLabel(txt, found.length);
          if (!seenNames[clean.toLowerCase()]) {
            seenNames[clean.toLowerCase()] = true;
            groupMap.push({ kind: "button", el: el, name: clean, active: isBtnActive(el) });
          }
        }
      }
      if (groupMap.length >= 2) found = groupMap;
    }

    if (found.length < 2 && !menuAutoOpened) {
      var allBtns = document.querySelectorAll("button, [role='button']");
      for (var m = 0; m < allBtns.length; m++) {
        var mb = allBtns[m];
        var mt = (mb.textContent || mb.getAttribute("aria-label") || mb.getAttribute("title") || "").trim();
        if (/^(servers?|sources?|change\s*server|switch\s*server|providers?)$/i.test(mt)) {
          menuAutoOpened = true;
          try { mb.click(); } catch (e) {}
          break;
        }
      }
    }

    if (found.length >= 2) {
      liveServerEntries = found;
      var activeIdx = 0;
      for (var a = 0; a < found.length; a++) {
        if (found[a].active) { activeIdx = a; break; }
      }
      var listPayload = found.map(function(x, idx) {
        return { idx: idx, name: x.name, active: idx === activeIdx };
      });
      var sig = JSON.stringify(listPayload);
      if (sig !== lastServersSig) {
        lastServersSig = sig;
        notifyParent("HTV_GF_SERVERS", { servers: listPayload, activeIdx: activeIdx });
      }
    }
  }

  function selectServerByIndex(idx) {
    if (!liveServerEntries.length) scanRealServers();
    if (idx < 0 || idx >= liveServerEntries.length) return false;
    var entry = liveServerEntries[idx];
    try {
      if (entry.kind === "select" && entry.selectEl) {
        entry.selectEl.selectedIndex = entry.optIdx;
        entry.selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (entry.el) {
        entry.el.click();
      }
      var updated = liveServerEntries.map(function(x, i) {
        x.active = (i === idx);
        return { idx: i, name: x.name, active: i === idx };
      });
      lastServersSig = JSON.stringify(updated);
      notifyParent("HTV_GF_SERVER_CHANGED", { activeIdx: idx, name: entry.name, servers: updated });
      setTimeout(cleanDom, 120);
      setTimeout(cleanDom, 450);
      return true;
    } catch (e) {
      return false;
    }
  }

  window.addEventListener("message", function(ev) {
    if (!ev || !ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "HTV_GF_SELECT_SERVER") {
      var targetIdx = Number(ev.data.idx);
      if (!isNaN(targetIdx)) selectServerByIndex(targetIdx);
    } else if (ev.data.type === "HTV_GF_GET_SERVERS") {
      lastServersSig = "";
      scanRealServers();
    }
  });

  // =========================================================================
  // LAYER 8: 60ms DEEP DOM SENTINEL (ADS TOGGLE = OFF + ZERO SANDBOX + PIN VIDEO!)
  // =========================================================================
  function isToggleOn(sw, container) {
    if (!sw) return false;
    if (sw.getAttribute("aria-checked") === "true" || sw.getAttribute("data-state") === "checked" || sw.getAttribute("aria-pressed") === "true" || sw.checked === true) return true;
    var cls = String(sw.className || "") + " " + String(container ? container.className : "");
    if (/bg-(red|green|emerald|rose|pink|blue|violet|indigo|amber|purple|primary)/i.test(cls)) return true;
    var knob = sw.querySelector("span, div");
    if (knob) {
      if (/translate-x-[1-9]/i.test(String(knob.className || ""))) return true;
      try {
        var tf = window.getComputedStyle(knob).transform || "";
        var m = tf.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([0-9.-]+)/);
        if (m && parseFloat(m[1]) > 4) return true;
      } catch (e) {}
    }
    return false;
  }

  function cleanDom() {
    var ifrs = document.querySelectorAll("iframe");
    var mainPlayerIfr = null;
    var bestArea = 0;
    for (var i = 0; i < ifrs.length; i++) {
      var f = ifrs[i];
      if (isBadUrl(f.src)) { reportBlocked(f.src); f.remove(); continue; }
      enforceCleanIframe(f);
      var fr = f.getBoundingClientRect();
      var area = fr.width * fr.height;
      if (f.src && f.src !== "about:blank" && area >= bestArea && fr.width > 120 && fr.height > 80) {
        bestArea = area;
        mainPlayerIfr = f;
      }
    }
    if (mainPlayerIfr && !mainPlayerIfr.dataset.htvMainPlayer) {
      mainPlayerIfr.dataset.htvMainPlayer = "1";
      mainPlayerIfr.setAttribute("scrolling", "no");
      if (document.body) document.body.classList.add("htv-stage-locked");
      notifyParent("HTV_GHOSTFLIX_LIVE", { detail: "ready" });
    }

    // Kill any unauthorized external <script>
    var scs = document.querySelectorAll("script[src]");
    for (var j = 0; j < scs.length; j++) {
      if (!isAllowedScriptSrc(scs[j].src)) { scs[j].remove(); reportBlocked(scs[j].src); }
    }

    // Destroy invisible full-screen click-hijack overlays
    var nodes = document.querySelectorAll("div, a, aside, section");
    for (var o = 0; o < nodes.length; o++) {
      var node = nodes[o];
      if (node.querySelector("video, iframe")) continue;
      var cs = window.getComputedStyle(node);
      var z = parseInt(cs.zIndex, 10) || 0;
      if ((cs.position === "fixed" || cs.position === "absolute") && z >= 25) {
        var r = node.getBoundingClientRect();
        var isFullTrap = r.width >= window.innerWidth * 0.55 && r.height >= window.innerHeight * 0.55 &&
          (cs.opacity === "0" || cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent") &&
          !node.querySelector("button, input, select");
        if (isFullTrap) {
          node.remove();
          reportBlocked("click-trap");
        }
      }
    }

    // Force blue-marked "Ads" toggle = OFF & dismiss "Got it" notice silently!
    var btns = document.querySelectorAll("button, [role='switch'], label, div");
    for (var b = 0; b < btns.length; b++) {
      var el = btns[b];
      var txt = (el.textContent || "").trim();
      if (txt.length > 24) continue;
      if (/^got it$/i.test(txt) || /^continue$/i.test(txt)) {
        try { el.click(); } catch (e) {}
      } else if (/^ads$/i.test(txt) || /\bads\b/i.test(txt)) {
        var parentBox = el.closest("div, button, label") || el;
        var sw = el.matches("[role='switch'], input[type='checkbox'], button")
          ? el
          : parentBox.querySelector("[role='switch'], input[type='checkbox'], button");
        if (sw && isToggleOn(sw, parentBox) && adsToggleRetries < 6) {
          adsToggleRetries++;
          try { sw.click(); } catch (e) {}
        }
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function() {
    cleanDom();
    scanRealServers();
    notifyParent("HTV_GHOSTFLIX_LIVE", { detail: "zero-sandbox-shield" });
    try {
      var mo = new MutationObserver(cleanDom);
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  });
  setInterval(cleanDom, 60);
  setInterval(scanRealServers, 450);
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

  const url = new URL(req.url);

  if (url.searchParams.get("ping") === "1" || url.searchParams.get("warmup") === "1") {
    const h = new Headers({
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store"
    });
    h.append("Set-Cookie", "ads=false; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "adsEnabled=false; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "showAds=false; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "adFree=true; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "noAds=true; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "adsOff=true; Path=/; Max-Age=31536000; SameSite=Lax");
    h.append("Set-Cookie", "sandbox=false; Path=/; Max-Age=31536000; SameSite=Lax");
    return new Response(JSON.stringify({ ok: true, warmed: true, engine: "htv-stealth-bg-shield", sandbox: false, adsOff: true, version: "6.5.0" }), {
      status: 200,
      headers: h
    });
  }

  // 100% BACKWARD COMPATIBILITY with Flutter/Android app (/play?stream=...)
  const legacyStream = url.searchParams.get("stream");
  if (legacyStream && /^https?:\/\//i.test(legacyStream)) {
    try {
      const upstream = await fetch(legacyStream, {
        headers: {
          "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
          "Referer": new URL(legacyStream).origin + "/"
        },
        redirect: "follow"
      });
      const hdrs = new Headers(upstream.headers);
      hdrs.delete("X-Frame-Options");
      hdrs.delete("x-frame-options");
      hdrs.delete("Content-Security-Policy");
      hdrs.delete("content-security-policy");
      hdrs.set("Access-Control-Allow-Origin", "*");
      hdrs.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: hdrs });
    } catch (err) {
      return new Response("Proxy Error: " + String(err && err.message || err), { status: 500 });
    }
  }

  const id = (url.searchParams.get("id") || "").trim();
  const type = (url.searchParams.get("type") || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(url.searchParams.get("season") || "1", 10) || 1);
  const episode = Math.max(1, parseInt(url.searchParams.get("episode") || "1", 10) || 1);
  const server = (url.searchParams.get("server") || "").trim().toLowerCase();

  if (!id || !/^\d+$/.test(id)) {
    return new Response("HANNUTV Zero-Sandbox Stealth Background Engine v6.3 is Live!", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
    });
  }

  const proxyOrigin = url.origin;
  const hostsToTry = ["ghostflix.cx", "ghostflix.st"];
  const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();

  let html = "";
  let activeHost = "ghostflix.cx";

  for (const h of hostsToTry) {
    let target = `https://${h}/play?id=${encodeURIComponent(id)}&type=${type}`;
    if (type === "tv") target += `&season=${season}&episode=${episode}`;
    if (server) target += `&server=${encodeURIComponent(server)}`;

    const reqHdrs = {
      "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": `https://${h}/`,
      "Cookie": "ads=false; adsEnabled=false; showAds=false; enableAds=false; gf_ads=0; adFree=true; noAds=true; disableAds=true; adsOff=true; sandbox=false"
    };
    if (clientIp) reqHdrs["X-Forwarded-For"] = clientIp;

    try {
      const upstream = await fetch(target, { redirect: "follow", headers: reqHdrs });
      if (upstream.ok) {
        const txt = await upstream.text();
        if (txt && txt.length > 200 && !/cf-browser-verification|Attention Required! \| Cloudflare/i.test(txt)) {
          html = txt;
          activeHost = h;
          break;
        }
      }
    } catch {}
  }

  if (!html) {
    return new Response(
      `<!DOCTYPE html><html><body style="margin:0;background:#000;color:#fff;font-family:-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;text-align:center;padding:20px;"><p style="margin:0 0 10px;font-weight:800;font-size:14px;">Server busy — tap Next Server below</p></body></html>`,
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Access-Control-Allow-Origin": "*" } }
    );
  }

  // 1. Strip CSP / X-Frame-Options meta tags
  html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
  html = html.replace(/<meta[^>]+http-equiv=["']?X-Frame-Options["']?[^>]*>/gi, "");

  // 2. POSITIVE SCRIPT ALLOWLIST: Strip EVERY unauthorized external <script src="..."> on Vercel Edge!
  // (Kills rotating ad domains like toplakehorizon.com, backhoemoya.cfd, minbarsynacmy.cyou automatically!)
  html = html.replace(/<script\b[^>]*\bsrc=(["'])([^"']+)\1[^>]*>[\s\S]*?<\/script>/gi, (full, q, src) => {
    return isAllowedExternalScript(src, proxyOrigin) ? full : "";
  });

  // 3. Strip known ad iframes & ad preconnect/preload links
  for (const badHost of BLOCKED_AD_DOMAINS) {
    const escHost = badHost.replace(/\./g, "\\.");
    html = html.replace(new RegExp(`<iframe[^>]+${escHost}[^>]*>[\\s\\S]*?<\\/iframe>`, "gi"), "");
    html = html.replace(new RegExp(`<link[^>]+${escHost}[^>]*>`, "gi"), "");
  }

  // 4. Strip inline popunder / data-cfasync / rotating TLD ad loaders
  html = html.replace(/<script[^>]*data-cfasync=["']?false["']?[^>]*>[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (full, body) => {
    if (/(popunder|puShown|underpop|acscdn|onclkds|wpadmngr|dtscout|monetag|clickadu|popads|popcash|histats|mc\.yandex|fecklycoon|backhoemoya|toplakehorizon|minbarsynacmy|\.(qpon|cfd|cyou|buzz|sbs))/i.test(body)) {
      return "";
    }
    return full;
  });

  // 5. CRITICAL: Strip ANY SSR sandbox="..." attribute from <iframe> tags so players NEVER say "Please Disable Sandbox"!
  html = html.replace(/<iframe\b([^>]*)>/gi, (m, attrs) => {
    const cleaned = attrs.replace(/\s+sandbox=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/\s+sandbox(?=\s|>)/gi, "");
    return `<iframe${cleaned}>`;
  });

  // 6. Rewrite upstream static assets through our clean gf-proxy
  html = html.replace(/(src|href)=(["'])(\/(?:_next|assets|images|static|js|css)\/[^"']+)\2/gi, (m, attr, q, p) => {
    return `${attr}=${q}${proxyOrigin}/api/gf-proxy?host=${encodeURIComponent(activeHost)}&p=${encodeURIComponent(p)}${q}`;
  });

  // 7. Inject Stealth Background Guard + Live Server Bridge as the VERY FIRST tag inside <head>!
  const guard = buildStealthBackgroundGuard(proxyOrigin, activeHost);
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
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Set-Cookie": "ads=false; Path=/; Max-Age=31536000; SameSite=Lax"
    }
  });
}
