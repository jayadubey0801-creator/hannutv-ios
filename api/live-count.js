export const config = {
  runtime: "edge",
};

const FIREBASE_DB = "https://hannutv-54545-default-rtdb.firebaseio.com";

function classifyChannel(u, key) {
  const p = String((u && u.platform) || "").toLowerCase();
  const ot = String((u && u.onlineType) || "").toLowerCase();
  const id = String((u && u.id) || key || "").toLowerCase();
  const mdl = String((u && u.model) || "").toLowerCase();
  const os = String((u && (u.os || u.android)) || "").toLowerCase();

  if (ot === "iphone_home" || (u && u.iosPwa === true) || (mdl.includes("home app") && /iphone|ipad|ios/.test(mdl + " " + os + " " + p))) return "ios_home";
  if (ot === "iphone_web" || p === "ios" || id.startsWith("ios_") || /iphone|ipad|ipod|\bios\b/.test(mdl + " " + os)) return "ios_web";
  if (p === "tv" || p === "android_tv" || (u && u.isTv === true) || /android tv|google tv|fire\s?tv|mi\s?tv|bravia|shield|mibox|smart\s?tv/.test(mdl)) return "android_tv";
  if (p === "android" || p === "apk" || p === "mobile" || (!id.startsWith("web_") && !id.startsWith("ios_") && !mdl.includes("browser") && ((u && u.android) || /samsung|sm-|redmi|xiaomi|poco|oneplus|vivo|oppo|realme|pixel|moto|iqoo|infinix|tecno/.test(mdl)))) return "android_apk";
  return "web";
}

export default async function handler(req) {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Cache-Control": "no-store"
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  try {
    const reqUrl = new URL(req.url);
    const winSec = Math.max(15, Math.min(3600, parseInt(reqUrl.searchParams.get("win") || "300", 10) || 300));
    const now = Date.now();

    const r = await fetch(`${FIREBASE_DB}/analytics/users.json?t=${now}`, { cache: "no-store" });
    if (!r.ok) {
      return new Response(JSON.stringify({ ok: false, error: "Firebase HTTP " + r.status }), {
        status: 502, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
      });
    }
    const data = await r.json();
    const map = (data && typeof data === "object") ? data : {};
    const keys = Object.keys(map);

    let live30s = 0, live1m = 0, live2m = 0, live5m = 0, live15m = 0, live30m = 0, active24h = 0, streamingNow = 0;
    const platforms = { ios_home: 0, ios_web: 0, android_apk: 0, android_tv: 0, web: 0 };
    const titleCounts = {};

    for (const k of keys) {
      const u = map[k];
      if (!u || typeof u !== "object") continue;
      const lastSeen = Number(u.lastSeen) || 0;
      const agoMs = Math.max(0, now - lastSeen);
      const explicitOffline = (u.isLive === false);
      const ch = classifyChannel(u, k);

      if (agoMs <= 30 * 1000 && !explicitOffline) live30s++;
      if (agoMs <= 60 * 1000 && !explicitOffline) live1m++;
      if (agoMs <= 2 * 60 * 1000) live2m++;
      if (agoMs <= 5 * 60 * 1000) live5m++;
      if (agoMs <= 15 * 60 * 1000) live15m++;
      if (agoMs <= 30 * 60 * 1000) live30m++;
      if (agoMs <= 24 * 3600 * 1000) active24h++;

      if (agoMs <= winSec * 1000 && !(winSec <= 60 && explicitOffline)) {
        platforms[ch] = (platforms[ch] || 0) + 1;
        if (u.watchingTitle) {
          streamingNow++;
          const t = String(u.watchingTitle).trim();
          if (t) titleCounts[t] = (titleCounts[t] || 0) + 1;
        }
      }
    }

    const watchingTop = Object.entries(titleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([title, count]) => ({ title, count }));

    return new Response(JSON.stringify({
      ok: true,
      runtime: "cloudflare-pages-edge",
      ts: now,
      windowSec: winSec,
      live: {
        now30s: live30s,
        m1: live1m,
        m2: live2m,
        m5: live5m,
        m15: live15m,
        m30: live30m,
        active24h,
        totalFleet: keys.length,
        streamingNow
      },
      platforms,
      watchingTop
    }), {
      status: 200,
      headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "Live count error" }), {
      status: 500, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
    });
  }
}
