export const config = {
  runtime: "edge",
};

const BLOCKED_AD_DOMAINS = ["fecklycoon", "toplakehorizon", "minbarsynacmy", "backhoemoya", "mo.backhoemoya", "vo.minbarsynacmy", "parimatch", "parimatchs-casinos", "savantwaxwing", "inkvm.com", "videom-din", "rajabets", "popads.net", "popcash.net", "onclicka", "acscdn.com", "exoclick", "juicyads", "trafficjunky", "vidnest.fun", "propellerads", "hilltopads", "admaven", "1xbet", "bet365", "doubleclick.net", "googlesyndication.com", "googleadservices.com", "histats.com", "mc.yandex.ru", "monetag", "omg10.com", "effectivegatecpm", "profitableratecpm", "topcreativeformat", "adsterra", "highrevenueformat", "highperformanceformat", "bancadeltempoidea", "chaturbate", "stripchat", "bongacams", "livejasmin", "exosrv", "tsyndicate", "realsrv", "mgid.com", "adskeeper", "taboola", "outbrain", "a-ads.com", "ad-maven", "popunder", "clickadu", "pushame", "alwingulla", "onclkds", "pemsrv", "magsrv", "betway", "1win", "melbet", "mostbet", "stake.com", "bc.game", "dafabet", "fairplay", "4rabet", "10cric", "lotus365", "reddyanna", "mahadevbook", "indibet", "bluechip", "pin-up", "pinup", "linebet", "megapari", "22bet", "batterybet", "jungleerummy", "rummycircle", "dream11", "mpl.live", "zupee", "winzo", "adcash", "evadav", "richads", "galaksion", "pushground", "zeropark", "adspyglass", "mobox", "interlinecustomroofing", "intellipopup", "easysitelabs", "evarthetically", "wpadmngr", "dtscout", "o333o", "adnium", "trafficstars", "ero-advertising", "plugrush", "betteradsystem", "superonclick", "go.oclasrv", "cdn.oclasrv", "onclickmax", "onclickperformance", "onclickbright", "onclickclear", "onclickalgo", "propu.sh", "pushwhy", "pushnami", "notix.io", "gravitec", "sendpulse", "adexchangeclear", "realwap", "bidgear", "adkeeper", "revcontent", "zergnet", "connatix", "teads.tv", "rubiconproject", "pubmatic", "openx", "criteo", "casalemedia", "adsrvr", "adnxs", "smartadserver", "quantserve", "scorecardresearch", "hotjar", "clarity.ms", "facebook.net", "connect.facebook", "highcpmgate", "highcpmrevenuegate", "revenuecpmgate", "profitablegate", "waytogrow", "ad-score", "bebi.com", "twinrdsrv", "bcloudhost", "profitabledisplaynetwork", "inpagepush", "popcash", "popads", "clickaine", "adsterra", "hilltopads", "a-ads", "trackwilltrk", "mybestclick", "bestcontentoperation", "dolohen", "glpals", "pushub", "pushbird", "izooto", "aimtell", "subscribers.com"];
const BAD_TLD_RX = /\/\/[^\/]*\.(qpon|cfd|cyou|buzz|sbs|click|rest|icu|gdn|bid|loan|racing|date|trade|cam|mom|lol|monster|quest|makeup|hair|skin|beauty|boats|autos|homes|yachts|bond|lat|pics|uno|ink|pw|tk|ml|ga|cf|gq)\b/i;

function isBlockedUrl(u) {
  if (!u) return true;
  const s = String(u).toLowerCase();
  if (s.includes(".m3u8") || s.includes(".mp4") || s.includes(".ts") || s.includes(".m4s") || s.includes(".vtt") || s.includes(".srt") || s.includes(".key")) return false;
  for (let i = 0; i < BLOCKED_AD_DOMAINS.length; i++) {
    if (s.includes(BLOCKED_AD_DOMAINS[i])) return true;
  }
  if (BAD_TLD_RX.test(s) && !s.includes("nontongo.win")) return true;
  return false;
}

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
    return new Response("/* HANNUTV v6.3 Stealth Asset Blocked */", {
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
    outHdrs.set("Access-Control-Allow-Origin", "*");
    outHdrs.set("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS");

    const ct = outHdrs.get("content-type") || "application/octet-stream";
    if (ct.includes("javascript") || ct.includes("css") || ct.includes("font") || ct.includes("image")) {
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
