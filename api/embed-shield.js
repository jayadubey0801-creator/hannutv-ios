export const config = {
  runtime: "edge",
};

const ALLOWED_EMBED_HOSTS = [
  "vidlink.pro", "www.nontongo.win", "nontongo.win",
  "www.2embed.cc", "2embed.cc", "vidfast.pro", "vidcore.net"
];

const AD_BLOCK_LIST = [
  "popads", "popcash", "onclicka", "acscdn", "savantwaxwing", "inkvm.com", "videom-din",
  "rajabets", "1xbet", "bet365", "melbet", "mostbet", "parimatch", "1win", "4rabet",
  "propellerads", "hilltopads", "admaven", "monetag", "omg10.com", "exoclick", "exosrv",
  "juicyads", "trafficjunky", "clickadu", "onclkds", "pemsrv", "magsrv", "adcash",
  "evadav", "galaksion", "adspyglass", "vidnest.fun", "doubleclick.net", "googlesyndication",
  "histats.com", "mc.yandex.ru", "effectivegatecpm", "profitableratecpm", "topcreativeformat",
  "highrevenueformat", "highperformanceformat", "bancadeltempoidea", "adsterra", "popunder"
];

function buildBraveScriptlet(originUrl) {
  return `<script>
(function(){
  var BAD = ${JSON.stringify(AD_BLOCK_LIST)};
  function isAd(u){
    if(!u) return false;
    var s = String(u).toLowerCase();
    for(var i=0;i<BAD.length;i++) if(s.indexOf(BAD[i])!==-1) return true;
    return false;
  }
  function pingBlocked(u){
    try{ window.parent.postMessage({type:"HTV_EDGE_POPUP_BLOCKED", url: String(u||"")}, "*"); }catch(e){}
  }
  // 1. Kill window.open WITHOUT HTML5 sandbox (passes every sandbox detector!)
  var dummy = { closed:true, close:function(){}, focus:function(){}, blur:function(){}, postMessage:function(){}, location:{href:"about:blank",replace:function(){},assign:function(){}} };
  try {
    Object.defineProperty(window, "open", {
      value: function(u){ pingBlocked(u); return dummy; },
      writable: false, configurable: false
    });
  } catch(e){ window.open = function(u){ pingBlocked(u); return dummy; }; }

  // 2. Kill synthetic anchor & form popups
  try {
    var oClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function(){
      if(this.target==="_blank" || isAd(this.href)){ pingBlocked(this.href); return; }
      return oClick.apply(this, arguments);
    };
  } catch(e){}
  try {
    var oSub = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function(){
      if(this.target==="_blank" || isAd(this.action)){ pingBlocked(this.action); return; }
      return oSub.apply(this, arguments);
    };
  } catch(e){}

  // 3. Capture-phase click blocker for target=_blank / ad anchors
  ["click","auxclick"].forEach(function(evName){
    document.addEventListener(evName, function(ev){
      var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
      if(a && (a.target==="_blank" || isAd(a.href))){
        ev.preventDefault(); ev.stopImmediatePropagation(); pingBlocked(a.href); return false;
      }
    }, true);
  });

  // 4. Intercept ad scripts & invisible click-hijack overlays (Brave-style DOM scrub)
  try {
    var oCreate = Document.prototype.createElement;
    Document.prototype.createElement = function(tag){
      var el = oCreate.apply(this, arguments);
      var low = String(tag||"").toLowerCase();
      if(low==="script" || low==="iframe"){
        var oSet = el.setAttribute;
        el.setAttribute = function(k, v){
          if(String(k).toLowerCase()==="src" && isAd(v)){ pingBlocked(v); return; }
          return oSet.call(this, k, v);
        };
      }
      return el;
    };
  } catch(e){}

  setInterval(function(){
    var els = document.querySelectorAll("div, a, section");
    for(var i=0;i<els.length;i++){
      var n = els[i];
      if(n.querySelector("video, iframe, button, input")) continue;
      var cs = getComputedStyle(n);
      var z = parseInt(cs.zIndex, 10) || 0;
      if((cs.position==="fixed" || cs.position==="absolute") && z >= 50){
        var r = n.getBoundingClientRect();
        if(r.width > innerWidth*0.6 && r.height > innerHeight*0.6 && (cs.opacity==="0" || cs.backgroundColor==="rgba(0, 0, 0, 0)")){
          n.remove(); pingBlocked("overlay-trap");
        }
      }
    }
  }, 150);
})();
</script>`;
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  const reqUrl = new URL(req.url);
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, shield: "brave-edge-v3.7" }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" }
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
        "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
        "Referer": u.origin + "/",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });
    const finalUrl = upstream.url || target;
    const finalOrigin = new URL(finalUrl).origin;
    let html = await upstream.text();

    // Strip frame-busters & ad scripts at HTML level (NO HTML5 sandbox!)
    html = html.replace(/<meta[^>]+http-equiv=["']?(?:Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "");
    for (const bad of AD_BLOCK_LIST) {
      const rx = new RegExp(`<script[^>]+${bad.replace(/\./g, "\\.")}[^>]*>[\\s\\S]*?<\\/script>`, "gi");
      html = html.replace(rx, "");
    }
    const baseTag = `<base href="${finalOrigin}/">`;
    const inject = baseTag + buildBraveScriptlet(finalOrigin);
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
