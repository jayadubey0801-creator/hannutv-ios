import vidrockMod from "../../api/_providers/vidrock.js";
import flixtrzMod from "../../api/_providers/flixtrz.js";
import vixsrcMod from "../../api/_providers/vixsrc.js";
import hdplay4uMod from "../../api/_providers/hdplay4u.js";
import vegaplayMod from "../../api/_providers/vegaplay.js";
import play4uMod from "../../api/_providers/play4u.js";
import desiflixMod from "../../api/_providers/desiflix.js";
import netmirrorMod from "../../api/_providers/netmirror.js";
import tungtubeMod from "../../api/_providers/tungtube.js";

if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout !== "function") {
  try {
    Object.defineProperty(AbortSignal, "timeout", {
      configurable: true,
      value: (ms) => {
        const ctrl = new AbortController();
        setTimeout(() => { try { ctrl.abort(); } catch {} }, ms);
        return ctrl.signal;
      }
    });
  } catch {}
}

const PROVIDERS = {
  vidrock: vidrockMod,
  flixtrz: flixtrzMod,
  vixsrc: vixsrcMod,
  hdplay4u: hdplay4uMod,
  vegaplay: vegaplayMod,
  play4u: play4uMod,
  desiflix: desiflixMod,
  netmirror: netmirrorMod,
  tungtube: tungtubeMod
};

const CACHE = new Map();
const CACHE_TTL = 5 * 60 * 1000;

function withTimeout(promise, ms) {
  let tid;
  const timeout = new Promise((resolve) => { tid = setTimeout(() => resolve([]), ms); });
  return Promise.race([Promise.resolve(promise).catch(() => []), timeout]).finally(() => clearTimeout(tid));
}

function detectLanguages(text) {
  const s = String(text || "");
  const out = [];
  if (/\b(?:hindi|hin)\b/i.test(s)) out.push("Hindi");
  if (/\b(?:english|eng)\b/i.test(s)) out.push("English");
  if (/\b(?:tamil|tam)\b/i.test(s)) out.push("Tamil");
  if (/\b(?:telugu|tel)\b/i.test(s)) out.push("Telugu");
  if (/\b(?:malayalam|mal)\b/i.test(s)) out.push("Malayalam");
  if (/\b(?:kannada|kan)\b/i.test(s)) out.push("Kannada");
  if (/\b(?:bengali|ben)\b/i.test(s)) out.push("Bengali");
  if (/\b(?:punjabi|pun)\b/i.test(s)) out.push("Punjabi");
  if (/\bdual[- ]?audio\b/i.test(s)) out.push("Dual-Audio");
  if (/\bmulti[- ]?audio\b/i.test(s)) out.push("Multi-Audio");
  return Array.from(new Set(out));
}

function normalizeStream(s, provKey) {
  if (!s || typeof s !== "object" || !s.url || !/^https?:\/\//i.test(String(s.url))) return null;
  const url = String(s.url).trim();
  const low = url.toLowerCase();
  const tField = String(s.type || "").toLowerCase();
  const isHls = tField === "m3u8" || tField === "hls" || low.includes(".m3u8") || low.includes("m3u8") || low.includes("/playlist/") || low.includes("/hls/");
  const isMp4 = low.includes(".mp4");
  const isMkv = low.includes(".mkv") || (!isHls && !isMp4 && /(hubcloud|workers\.dev|r2\.dev|pixeldrain|fast-?dl|gpdl)/i.test(low));
  const rawName = String(s.name || provKey).replace(/\s+/g, " ").trim();
  const rawTitle = String(s.title || s.filename || rawName).replace(/\s+/g, " ").trim();
  const qMatch = (String(s.quality || "") + " " + rawName + " " + rawTitle).match(/\b(2160p|4K|1080p|720p|480p|360p)\b/i);
  const quality = s.quality && String(s.quality) !== "Unknown" ? String(s.quality) : (qMatch ? qMatch[1].toUpperCase().replace("2160P", "4K") : (isHls ? "1080p" : "HD"));
  const languages = detectLanguages(rawName + " " + rawTitle + " " + (s.language || ""));
  const hdrs = Object.assign({}, (s.behaviorHints && s.behaviorHints.proxyHeaders && s.behaviorHints.proxyHeaders.request) || {}, s.headers || {});
  return {
    provider: provKey,
    serverLabel: provKey.toUpperCase(),
    languages: languages.length ? languages : ["Original"],
    audioVerified: languages.some(l => !/^original$|^multi-?audio$|^dual-?audio$/i.test(l)),
    name: rawName.slice(0, 60),
    title: rawTitle.slice(0, 140),
    quality,
    size: isHls ? "HLS" : "",
    url,
    headers: Object.keys(hdrs).length ? hdrs : undefined,
    isHls,
    isMp4,
    isMkv,
    playableOnIos: isHls || isMp4
  };
}

function rankStream(a, b) {
  const playScore = (x) => (x.isHls ? 50 : x.isMp4 ? 38 : x.isMkv ? 5 : 15);
  return playScore(b) - playScore(a);
}

async function runSingleProvider(provKey, tmdbId, mediaType, season, episode, title, year, timeoutMs) {
  const mod = PROVIDERS[provKey];
  const fn = mod && (mod.getStreams || (mod.default && mod.default.getStreams));
  if (typeof fn !== "function") return [];
  const key = `${provKey}:${mediaType}:${tmdbId}:${season}:${episode}`;
  const hit = CACHE.get(key);
  if (hit && (Date.now() - hit.ts) < CACHE_TTL) return hit.data;
  try {
    const sNum = mediaType === "tv" ? Math.max(1, Number(season) || 1) : null;
    const eNum = mediaType === "tv" ? Math.max(1, Number(episode) || 1) : null;
    const raw = await withTimeout(
      provKey === "netmirror" ? fn(String(tmdbId), mediaType, sNum || 1, eNum || 1, title || "", year || "") : fn(String(tmdbId), mediaType, sNum, eNum),
      timeoutMs || 5500
    );
    const list = Array.isArray(raw) ? raw.map(x => normalizeStream(x, provKey)).filter(Boolean) : [];
    list.sort(rankStream);
    if (list.length) { if (CACHE.size > 120) CACHE.clear(); CACHE.set(key, { ts: Date.now(), data: list }); }
    return list;
  } catch { return []; }
}

export async function onRequest(context) {
  const req = context.request;
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept", "Cache-Control": "no-store" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const url = new URL(req.url);
  if (url.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, runtime: "cloudflare-pages-fallback", providers: Object.keys(PROVIDERS) }), { status: 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors) });
  }
  const provider = (url.searchParams.get("provider") || "auto_fast").trim().toLowerCase();
  const tmdbId = (url.searchParams.get("id") || "").trim();
  const mediaType = (url.searchParams.get("type") || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(url.searchParams.get("season") || "1", 10) || 1);
  const episode = Math.max(1, parseInt(url.searchParams.get("episode") || "1", 10) || 1);
  const title = (url.searchParams.get("title") || "").trim();
  const year = (url.searchParams.get("year") || "").trim();
  if (!tmdbId || !/^\d+$/.test(tmdbId)) {
    return new Response(JSON.stringify({ ok: false, error: "Valid numeric TMDB id required", streams: [] }), { status: 400, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors) });
  }
  let streams = [];
  if (provider === "auto_fast" || provider === "deep_all") {
    const batch = ["vidrock", "flixtrz", "vixsrc", "hdplay4u", "desiflix"];
    const res = await Promise.all(batch.map(p => runSingleProvider(p, tmdbId, mediaType, season, episode, title, year, 4500)));
    const seen = new Set();
    for (const arr of res) for (const s of arr) if (!seen.has(s.url)) { seen.add(s.url); streams.push(s); }
    streams.sort(rankStream);
  } else {
    streams = await runSingleProvider(provider, tmdbId, mediaType, season, episode, title, year, 6000);
  }
  return new Response(JSON.stringify({ ok: true, runtime: "cloudflare-pages-fallback", provider, count: streams.length, streams }), {
    status: 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
  });
}
