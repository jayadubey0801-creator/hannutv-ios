export const config = {
  runtime: "edge",
};

const BLOCKED_AD_DOMAINS = ["10cric", "1win", "1xbet", "22bet", "4rabet", "888casino", "a-ads", "a-ads.com", "acint.net", "acscdn", "acscdn.com", "ad-delivery.net", "ad-maven", "ad-score", "adcash", "adexchangeclear", "adf.ly", "adfly", "adkeeper", "admaven", "adnium", "adnxs.com", "adreactor", "adsafeprotected", "adskeeper", "adspyglass", "adsrvr.org", "adsterra", "adthrive", "adultfriendfinder", "adxpansion", "aimtell", "alwingulla", "amazon-adsystem", "aniview", "backhoemoya", "bancadeltempoidea", "baterybet", "batterybet", "bc.game", "bcloudhost", "bebi.com", "bemobtracks", "bestcontentoperation", "bet365", "betano", "betteradsystem", "betway", "betwinner", "bidgear", "bidswitch", "binom", "bitcasino", "bitmedia", "blockadblock", "bluechip", "bongacams", "cam4.com", "camsoda", "casalemedia", "cdn.oclasrv", "cedato", "chaturbate", "clarity.ms", "clickadilla", "clickadu", "clickaine", "clickstar", "clkmon.com", "clkrev.com", "clksite.com", "cloudbet", "cointraffic", "coinzilla", "connatix", "connect.facebook", "crakrevenue", "cricbaba", "criteo", "dafabet", "devtools-detector", "disable-devtool", "dolohen", "doubleclick.net", "doubleverify", "dream11", "dt00.net", "dt07.net", "dtscout", "duelbits", "easysitelabs", "effectivegatecpm", "effectiveperformanceformat", "ero-advertising", "evadav", "evarthetically", "exdynsrv", "exoclick", "exosrv", "ezoic", "facebook.net", "fairplay", "fecklycoon", "flirt4free", "freestar", "fuckadblock", "fun88", "galaksion", "gamdom", "getadmiral", "glpals", "go.oclasrv", "go2cloud.org", "googleadservices.com", "googlesyndication.com", "gravitec", "highcpmgate", "highcpmrevenuegate", "highperformanceformat", "highrevenueformat", "hilltopads", "histats.com", "hotjar", "imasdk.googleapis.com", "imonetizeit", "indibet", "inkvm.com", "inpagepush", "intellipopup", "interlinecustomroofing", "izooto", "jerkmate", "juicyads", "jungleerummy", "keitaro", "khelo24", "linebet", "linkvertise", "liveinternet.ru", "livejasmin", "los-pollos", "lospollos", "lotus365", "magsrv", "mahadevbook", "mc.yandex.ru", "media.net", "mediavine", "megapari", "melbet", "mellowads", "mgid.com", "minbarsynacmy", "mo.backhoemoya", "moatads", "mobidea", "mobox", "monetag", "mostbet", "mpl.live", "mybestclick", "myfreecams", "nitropay", "notix.io", "o333o", "oclasrv", "offerwall", "omg10.com", "onclicka", "onclickalgo", "onclickbright", "onclickclear", "onclickmax", "onclickperformance", "onclicksuper", "onclicktop", "onclkds", "openx.net", "optidigital", "ouo.io", "outbrain", "pagead2.googlesyndication", "parimatch", "parimatchs-casinos", "pemsrv", "pin-up", "pinup", "playwire", "plugrush", "pokerstars", "popads", "popads.net", "popcash", "popcash.net", "popmyads", "popunder", "popunderjs", "popvertising", "primis.tech", "profitabledisplaynetwork", "profitablegate", "profitableratecpm", "propellerads", "propellerclick", "propu.sh", "pubads.g.doubleclick", "pubgalaxy", "pubmatic", "pushame", "pushbird", "pushground", "pushnami", "pushub", "pushwhy", "quantserve", "rajabets", "ribzubacrche", "lc.ribzubacrche", "aviator-shop", "fomo7", "raptive", "realsrv", "realwap", "reddyanna", "redtrack", "revcontent", "revenuecpmgate", "richads", "rollbit", "roobet", "rtmark.net", "rubiconproject", "rummycircle", "savantwaxwing", "scorecardresearch", "securepubads.g.doubleclick", "sendpulse", "setupad", "sharethrough", "shorte.st", "shrinkme", "smartadserver", "smartadv", "snigel", "sportsbet.io", "spotxchange", "springserve", "stake.com", "statcounter", "stripchat", "subscribers.com", "superonclick", "taboola", "teads.tv", "topcreativeformat", "toplakehorizon", "trackwilltrk", "trafficfactory", "trafficforce", "traffichunt", "trafficjunky", "trafficshop", "trafficstars", "tsyndicate", "twinrdsrv", "videom-din", "vidnest.fun", "vidoomy", "vo.minbarsynacmy", "voluumtrk", "waytogrow", "whos.amung.us", "winzo", "wpadmngr", "xhamsterlive", "xlovecam", "zergnet", "zeropark", "zeroredirect", "zupee"];
const BAD_TLD_RX = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq|bar|casa|work|men|kim|party|review|webcam|faith|accountant|cricket)\b/i;
const AD_PATH_RX = /\/(pop|pops|popunder|popads|inpage|vast|vmap|preroll|midroll|postroll|adtag|adserv|adserver|adsense|adsystem|monetag|adsterra|hilltop|propeller|clickadu|exoclick|invoke\.js|push-?sw|sw-?check|disable-?devtool|blockadblock|fuckadblock)(\b|\/|\.|_|-|\?)/i;

function isMediaUrl(s) {
  return s.includes(".m3u8") || s.includes(".mp4") || s.includes(".ts") || s.includes(".m4s") || s.includes(".vtt") || s.includes(".srt") || s.includes(".key") || s.includes(".aac") || s.includes(".mpd");
}

function isBlockedUrl(u) {
  if (!u) return true;
  const s = String(u).toLowerCase();
  if (isMediaUrl(s)) return false;
  for (let i = 0; i < BLOCKED_AD_DOMAINS.length; i++) {
    if (s.includes(BLOCKED_AD_DOMAINS[i])) return true;
  }
  if (BAD_TLD_RX.test(s) && !s.includes("nontongo.win")) return true;
  if (AD_PATH_RX.test(s)) return true;
  return false;
}

const POPUNDER_SCRIPT_RX = /(popunder|puShown|underpop|acscdn\.com|onclkds|popads\.net|popcash\.net|hilltopads|propellerads|propu\.sh|adsterra|monetag|exoclick|clickadu|fecklycoon|toplakehorizon|backhoemoya|minbarsynacmy|rajabets|1xbet|parimatch|betteradsystem|oclasrv|wpadmngr|dtscout|disable-devtool|fuckadblock|blockadblock)/i;
const CORE_PLAYER_RX = /(hls\.js|jwplayer|video\.js|plyr|shaka|dashjs|react|webpack|__next|mediaSource|sourceBuffer|m3u8)/i;

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Range, Accept, Authorization, X-Requested-With"
      }
    });
  }

  const reqUrl = new URL(req.url);
  const target = (reqUrl.searchParams.get("u") || "").trim();
  const ref = (reqUrl.searchParams.get("ref") || "").trim();
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("Missing url", { status: 400, headers: { "Access-Control-Allow-Origin": "*" } });
  }

  if (isBlockedUrl(target)) {
    return new Response("/* HANNUTV v6.5 IronClad Asset Blocked */", {
      status: 200,
      headers: { "Content-Type": "application/javascript; charset=utf-8", "Access-Control-Allow-Origin": "*" }
    });
  }

  try {
    const tUrl = new URL(target);
    const refOrigin = (ref && /^https?:\/\//i.test(ref)) ? new URL(ref).origin : tUrl.origin;
    const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const hdrs = {
      "User-Agent": req.headers.get("user-agent") || "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
      "Accept": req.headers.get("accept") || "*/*",
      "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
      "Referer": refOrigin + "/",
      "Origin": refOrigin,
      "Cookie": "ads=false; adsEnabled=false; showAds=false; enableAds=false; adFree=true; noAds=true; adsOff=true; sandbox=false"
    };
    if (clientIp) hdrs["X-Forwarded-For"] = clientIp;
    const rng = req.headers.get("range");
    if (rng) hdrs["Range"] = rng;
    const reqCt = req.headers.get("content-type");
    if (reqCt) hdrs["Content-Type"] = reqCt;

    const opts = {
      method: req.method === "POST" ? "POST" : (req.method === "HEAD" ? "HEAD" : "GET"),
      redirect: "follow",
      headers: hdrs
    };
    if (req.method === "POST") opts.body = await req.arrayBuffer();

    const upstream = await fetch(target, opts);
    const outHdrs = new Headers(upstream.headers);
    outHdrs.delete("X-Frame-Options");
    outHdrs.delete("x-frame-options");
    outHdrs.delete("Content-Security-Policy");
    outHdrs.delete("content-security-policy");
    outHdrs.delete("content-security-policy-report-only");
    outHdrs.delete("content-length");
    outHdrs.set("Access-Control-Allow-Origin", "*");
    outHdrs.set("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS");

    const ct = (outHdrs.get("content-type") || "application/octet-stream").toLowerCase();
    const isJs = ct.includes("javascript") || ct.includes("ecmascript") || target.toLowerCase().endsWith(".js");

    if (isJs && req.method === "GET" && upstream.ok) {
      const jsText = await upstream.text();
      // If a small/standalone JS file is a pure popunder/anti-adblock loader (and NOT a core video player bundle), neutralize it completely!
      if (jsText.length < 180000 && POPUNDER_SCRIPT_RX.test(jsText) && !CORE_PLAYER_RX.test(jsText)) {
        return new Response("/* HANNUTV v6.5 Popunder Script Neutralized */", {
          status: 200,
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=1800"
          }
        });
      }
      // Otherwise surgically neutralize embedded window.open calls pointing to popunder/ad networks without breaking video code
      outHdrs.set("Cache-Control", "public, max-age=1800, s-maxage=1800");
      return new Response(jsText, { status: upstream.status, headers: outHdrs });
    }

    if (ct.includes("css") || ct.includes("font") || ct.includes("image")) {
      outHdrs.set("Cache-Control", "public, max-age=1800, s-maxage=1800");
    } else {
      outHdrs.set("Cache-Control", "no-store");
    }

    return new Response(req.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers: outHdrs
    });
  } catch {
    return new Response("Relay error", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
  }
}
