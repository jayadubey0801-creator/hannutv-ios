"use strict";

const PROVIDERS = {
  vidrock:     () => require("./_providers/vidrock"),
  vixsrc:      () => require("./_providers/vixsrc"),
  hdplay4u:    () => require("./_providers/hdplay4u"),
  vegaplay:    () => require("./_providers/vegaplay"),
  play4u:      () => require("./_providers/play4u"),
  flixtrz:     () => require("./_providers/flixtrz"),
  netmirror:   () => require("./_providers/netmirror"),
  castle:      () => require("./_providers/castle"),
  moviebox:    () => require("./_providers/moviebox"),
  tungtube:    () => require("./_providers/tungtube"),
  hdhub4u:     () => require("./_providers/hdhub4u"),
  "4khdhub":   () => require("./_providers/4khdhub"),
  moviesdrive: () => require("./_providers/moviesdrive"),
  vegamovies:  () => require("./_providers/vegamovies"),
  desiflix:    () => require("./_providers/desiflix"),
  gokuhd:      () => require("./_providers/gokuhd"),
  rogmovies:   () => require("./_providers/rogmovies"),
  animeworld:  () => require("./_providers/animeworld"),
  animesalt:   () => require("./_providers/animesalt")
};

const CACHE = new Map();
const CACHE_TTL = 5 * 60 * 1000;

function withTimeout(promise, ms) {
  let tid;
  const timeout = new Promise((resolve) => {
    tid = setTimeout(() => resolve([]), ms);
  });
  return Promise.race([
    Promise.resolve(promise).catch(() => []),
    timeout
  ]).finally(() => clearTimeout(tid));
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
  if (/\b(?:korean|kor)\b/i.test(s)) out.push("Korean");
  if (/\b(?:japanese|jap|jpn)\b/i.test(s)) out.push("Japanese");
  if (/\b(?:spanish|esp)\b/i.test(s)) out.push("Spanish");
  if (/\bdual[- ]?audio\b/i.test(s)) out.push("Dual-Audio");
  if (/\bmulti[- ]?audio\b/i.test(s)) out.push("Multi-Audio");
  return Array.from(new Set(out));
}

function detectServerLabel(s, provKey) {
  const raw = String(s.server || s._serverKey || "") + " " + String(s.name || "") + " " + String(s.title || "");
  const tagM = raw.match(/🏷️\s*([^•|\n]+)/);
  if (tagM && tagM[1]) return tagM[1].trim().slice(0, 24);
  const brM = String(s.name || "").match(/\[([^\]]{2,22})\]/);
  if (brM && brM[1] && !/1080|720|4k|web-dl|hevc/i.test(brM[1])) return brM[1].trim();
  if (/orion/i.test(raw)) return "Orion";
  if (/astra/i.test(raw)) return "Astra";
  if (/vela/i.test(raw)) return "Vela";
  if (/direct r2|r2\.dev/i.test(raw)) return "Direct R2";
  if (/pixelserver|pixeldrain/i.test(raw)) return "PixelServer";
  if (/hubcloud/i.test(raw)) return "HubCloud";
  if (/abyss/i.test(raw)) return "Abyss";
  return provKey.toUpperCase();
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
  const quality = s.quality && String(s.quality) !== "Unknown"
    ? String(s.quality)
    : (qMatch ? qMatch[1].toUpperCase().replace("2160P", "4K") : (isHls ? "1080p" : "HD"));
  const sizeMatch = (String(s.size || "") + " " + rawTitle).match(/\b(\d+(?:\.\d+)?\s*(?:GB|MB))\b/i);
  const size = (s.size && String(s.size) !== "Unknown" && String(s.size) !== "0 B" && !String(s.size).includes("🎬"))
    ? String(s.size).slice(0, 18)
    : (sizeMatch ? sizeMatch[1] : (isHls ? "HLS" : ""));

  const rawLangArr = Array.isArray(s.languages) ? s.languages.join(" ") : "";
  const languages = detectLanguages(rawName + " " + rawTitle + " " + (s.language || "") + " " + rawLangArr);
  const preTracks = Array.isArray(s.audioTracks) && s.audioTracks.length
    ? s.audioTracks.map(t => ({
        name: String(t.name || t.label || "").trim(),
        lang: String(t.lang || t.language || "").trim(),
        label: normManifestLang(t.name || t.label, t.lang || t.language),
        groupId: String(t.groupId || ""),
        isDefault: Boolean(t.isDefault)
      }))
    : undefined;
  const preTrackLangs = preTracks ? Array.from(new Set(preTracks.map(t => t.label).filter(Boolean))) : [];
  const mergedLangs = preTrackLangs.length ? preTrackLangs : (languages.length ? languages : ["Original"]);
  const hasExplicitReal = mergedLangs.some(l => l && !/^original$|^multi-?audio$|^dual-?audio$/i.test(l));
  const serverLabel = detectServerLabel(s, provKey);

  const hdrs = Object.assign(
    {},
    (s.behaviorHints && s.behaviorHints.proxyHeaders && s.behaviorHints.proxyHeaders.request) || {},
    s.headers || {}
  );

  const subs = Array.isArray(s.subtitles)
    ? s.subtitles.filter(x => x && x.url).slice(0, 8).map(x => ({
        url: String(x.url),
        lang: String(x.language || x.lang || "en"),
        label: String(x.name || x.label || x.language || "Subtitle")
      }))
    : [];

  return {
    provider: provKey,
    serverLabel,
    languages: mergedLangs,
    audioTracks: preTracks,
    audioVerified: Boolean(s.audioVerified || preTracks || hasExplicitReal),
    audioInspected: Boolean(preTracks && preTracks.length),
    defaultAudioLang: preTracks ? ((preTracks.find(t => t.isDefault) || preTracks[0]).label) : (hasExplicitReal ? mergedLangs[0] : undefined),
    name: rawName.slice(0, 60),
    title: rawTitle.slice(0, 140),
    quality,
    size,
    url,
    headers: Object.keys(hdrs).length ? hdrs : undefined,
    subtitles: subs.length ? subs : undefined,
    isHls,
    isMp4,
    isMkv,
    playableOnIos: isHls || isMp4
  };
}

function rankStream(a, b) {
  const playScore = (x) => (x.isHls ? 50 : x.isMp4 ? 38 : x.isMkv ? 5 : 15);
  const hiBonus = (x) => (Array.isArray(x.languages) && x.languages.some(l => /hindi|dual|multi/i.test(l))) ? 8 : 0;
  const qScore = (q) => /4k|2160/i.test(q) ? 5 : /1080/i.test(q) ? 4 : /auto/i.test(q) ? 3 : /720/i.test(q) ? 2 : /480/i.test(q) ? 1 : 0;
  return (playScore(b) + hiBonus(b) + qScore(b.quality)) - (playScore(a) + hiBonus(a) + qScore(a.quality));
}

async function runSingleProvider(provKey, tmdbId, mediaType, season, episode, title, year, timeoutMs) {
  const loader = PROVIDERS[provKey];
  if (!loader) return [];
  const cacheKey = `${provKey}:${mediaType}:${tmdbId}:${season}:${episode}`;
  const hit = CACHE.get(cacheKey);
  if (hit && (Date.now() - hit.ts) < CACHE_TTL) return hit.data;

  try {
    const mod = loader();
    if (!mod || typeof mod.getStreams !== "function") return [];
    const sNum = mediaType === "tv" ? Math.max(1, Number(season) || 1) : null;
    const eNum = mediaType === "tv" ? Math.max(1, Number(episode) || 1) : null;
    const raw = await withTimeout(
      provKey === "netmirror"
        ? mod.getStreams(String(tmdbId), mediaType, sNum || 1, eNum || 1, title || "", year || "")
        : mod.getStreams(String(tmdbId), mediaType, sNum, eNum),
      timeoutMs || 8000
    );
    const list = Array.isArray(raw) ? raw.map(x => normalizeStream(x, provKey)).filter(Boolean) : [];
    const seen = new Set();
    const dedup = [];
    for (const item of list) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      dedup.push(item);
    }
    dedup.sort(rankStream);
    if (dedup.length) {
      if (CACHE.size > 240) CACHE.clear();
      CACHE.set(cacheKey, { ts: Date.now(), data: dedup });
    }
    return dedup;
  } catch {
    return [];
  }
}


const DS_ISO_LANG = {
  hi: "Hindi", hin: "Hindi", hindi: "Hindi",
  en: "English", eng: "English", english: "English",
  ta: "Tamil", tam: "Tamil", tamil: "Tamil",
  te: "Telugu", tel: "Telugu", telugu: "Telugu",
  ml: "Malayalam", mal: "Malayalam", malayalam: "Malayalam",
  kn: "Kannada", kan: "Kannada", kannada: "Kannada",
  bn: "Bengali", ben: "Bengali", bengali: "Bengali",
  pa: "Punjabi", pan: "Punjabi", punjabi: "Punjabi",
  mr: "Marathi", mar: "Marathi", marathi: "Marathi",
  gu: "Gujarati", guj: "Gujarati", gujarati: "Gujarati",
  ko: "Korean", kor: "Korean", korean: "Korean",
  ja: "Japanese", jpn: "Japanese", jap: "Japanese", japanese: "Japanese",
  es: "Spanish", spa: "Spanish", esp: "Spanish", spanish: "Spanish",
  fr: "French", fre: "French", fra: "French", french: "French",
  it: "Italian", ita: "Italian", italian: "Italian",
  de: "German", ger: "German", deu: "German", german: "German",
  ar: "Arabic", ara: "Arabic", arabic: "Arabic",
  ru: "Russian", rus: "Russian", russian: "Russian",
  tr: "Turkish", tur: "Turkish", turkish: "Turkish",
  pt: "Portuguese", por: "Portuguese", portuguese: "Portuguese",
  zh: "Chinese", zho: "Chinese", chi: "Chinese", chinese: "Chinese"
};

function normManifestLang(name, lang) {
  const n = String(name || "").trim();
  const l = String(lang || "").trim().toLowerCase().split(/[-_]/)[0];
  if (l && DS_ISO_LANG[l]) return DS_ISO_LANG[l];
  const lowN = n.toLowerCase();
  for (const k of Object.keys(DS_ISO_LANG)) {
    if (k.length >= 3 && new RegExp("\\b" + k + "\\b", "i").test(lowN)) return DS_ISO_LANG[k];
  }
  if (n && !/^und$|^unknown$|^audio\s*\d*$/i.test(n)) return n;
  return "Original";
}

async function probeHlsAudioManifest(streamObj, timeoutMs) {
  if (!streamObj || !streamObj.url || !streamObj.isHls) return null;
  const ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  const tid = setTimeout(() => { try { ctrl && ctrl.abort(); } catch {} }, timeoutMs || 2400);
  try {
    const hdrs = Object.assign({
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
      "Accept": "*/*"
    }, streamObj.headers || {});
    let r = await fetch(streamObj.url, { method: "GET", redirect: "follow", headers: hdrs, signal: ctrl ? ctrl.signal : undefined });
    if (r.status === 403 || r.status === 401) {
      r = await fetch(streamObj.url, { method: "GET", redirect: "follow", headers: { "User-Agent": hdrs["User-Agent"], "Accept": "*/*" }, signal: ctrl ? ctrl.signal : undefined });
    }
    if (!r.ok) return null;
    const text = await r.text();
    if (!text || !text.includes("#EXTM3U")) return null;
    const tracks = [];
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line.startsWith("#EXT-X-MEDIA:") || !/TYPE=AUDIO/i.test(line)) continue;
      const nameM = line.match(/NAME="([^"]*)"/i);
      const langM = line.match(/LANGUAGE="([^"]*)"/i);
      const grpM  = line.match(/GROUP-ID="([^"]*)"/i);
      const defM  = line.match(/DEFAULT=(YES|NO)/i);
      const name = nameM ? nameM[1].trim() : "";
      const lang = langM ? langM[1].trim() : "";
      const label = normManifestLang(name, lang);
      tracks.push({
        name: name || label,
        lang,
        label,
        groupId: grpM ? grpM[1] : "",
        isDefault: defM ? defM[1].toUpperCase() === "YES" : false
      });
    }
    return tracks;
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

async function enrichStreamsWithRealAudio(streams) {
  if (!Array.isArray(streams) || !streams.length) return streams;
  // Inspect up to 14 HLS streams simultaneously in parallel (at least 1 from EVERY distinct provider!)
  const picked = [];
  const pickedSet = new Set();
  const seenProv = new Set();
  for (let i = 0; i < streams.length && picked.length < 14; i++) {
    const s = streams[i];
    if (s && s.isHls && !s.audioInspected && !seenProv.has(s.provider)) {
      seenProv.add(s.provider);
      picked.push(s);
      pickedSet.add(s);
    }
  }
  for (let i = 0; i < streams.length && picked.length < 14; i++) {
    const s = streams[i];
    if (s && s.isHls && !s.audioInspected && !pickedSet.has(s)) {
      picked.push(s);
      pickedSet.add(s);
    }
  }
  await Promise.all(picked.map(async (s) => {
    const tracks = await probeHlsAudioManifest(s, 2400);
    s.audioInspected = true;
    if (Array.isArray(tracks) && tracks.length > 0) {
      s.audioTracks = tracks;
      const labels = Array.from(new Set(tracks.map(t => t.label).filter(Boolean)));
      if (labels.length) {
        s.languages = labels;
        s.audioVerified = true;
        const defTr = tracks.find(t => t.isDefault) || tracks[0];
        if (defTr) s.defaultAudioLang = defTr.label;
      }
    } else {
      const explicitReal = (s.languages || []).filter(l => l && !/^multi-?audio$|^dual-?audio$|^original$/i.test(l));
      if (explicitReal.length) {
        s.languages = explicitReal;
        s.audioVerified = true;
        s.defaultAudioLang = explicitReal[0];
      } else {
        s.languages = ["Original"];
        s.audioVerified = false;
      }
    }
  }));
  // Mark non-HLS streams with real explicit provider languages (Castle MP4, MovieBox, HDHub4u, MoviesDrive) as audioVerified!
  for (const s of streams) {
    if (!s || s.audioVerified) continue;
    const explicitReal = (s.languages || []).filter(l => l && !/^multi-?audio$|^dual-?audio$|^original$/i.test(l));
    if (explicitReal.length) {
      s.languages = explicitReal;
      s.audioVerified = true;
      s.defaultAudioLang = explicitReal[0];
    }
  }
  return streams;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  const q = req.query || {};
  if (q.ping === "1") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({
      ok: true,
      version: "9.0.0",
      mode: "hannuplay-universal-deep-analyzer",
      providers: Object.keys(PROVIDERS)
    }));
  }

  const provider = String(q.provider || "auto_fast").trim().toLowerCase();
  const tmdbId = String(q.id || "").trim();
  const mediaType = String(q.type || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(q.season || "1", 10) || 1);
  const episode = Math.max(1, parseInt(q.episode || "1", 10) || 1);
  const title = String(q.title || "").trim();
  const year = String(q.year || "").trim();

  if (!tmdbId || !/^\d+$/.test(tmdbId)) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({ ok: false, error: "Valid numeric TMDB id required", streams: [] }));
  }

  let streams = [];
  if (provider === "auto_fast" || provider === "deep_all") {
    // ULTRA-FAST PARALLEL DEEP SCAN: Fire ALL 13 fast HLS/MP4 + Indian multi-dub providers simultaneously!
    const fastBatch = ["vidrock", "castle", "netmirror", "hdplay4u", "vegaplay", "play4u", "desiflix", "vixsrc", "flixtrz", "moviebox", "tungtube", "hdhub4u", "moviesdrive"];
    const results = await Promise.all(
      fastBatch.map(p => runSingleProvider(p, tmdbId, mediaType, season, episode, title, year, 5200))
    );
    const seen = new Set();
    for (const arr of results) {
      for (const s of arr) {
        if (!seen.has(s.url)) {
          seen.add(s.url);
          streams.push(s);
        }
      }
    }
    streams.sort(rankStream);
  } else if (provider === "all_dl") {
    const dlBatch = ["hdhub4u", "4khdhub", "moviesdrive", "vegamovies", "gokuhd", "rogmovies"];
    const results = await Promise.all(
      dlBatch.map(p => runSingleProvider(p, tmdbId, mediaType, season, episode, title, year, 7200))
    );
    const seen = new Set();
    for (const arr of results) {
      for (const s of arr) {
        if (!seen.has(s.url)) {
          seen.add(s.url);
          streams.push(s);
        }
      }
    }
  } else {
    streams = await runSingleProvider(provider, tmdbId, mediaType, season, episode, title, year, 8500);
  }

  await enrichStreamsWithRealAudio(streams);
  const dubMap = new Map();
  streams.forEach((s, idx) => {
    const langs = (Array.isArray(s.audioTracks) && s.audioTracks.length)
      ? s.audioTracks.map(t => t.label)
      : (s.audioVerified ? (s.languages || []) : []);
    for (const l of langs) {
      if (!l || /^original$|^multi-?audio$|^dual-?audio$/i.test(l)) continue;
      if (!dubMap.has(l)) dubMap.set(l, { language: l, count: 0, bestStreamIdx: idx, providers: [] });
      const entry = dubMap.get(l);
      entry.count++;
      const pUp = String(s.provider || "Direct").toUpperCase();
      if (!entry.providers.includes(pUp)) entry.providers.push(pUp);
    }
  });
  const dubCatalog = Array.from(dubMap.values());
  const dubLanguages = dubCatalog.map(x => x.language);
  const subServers = Array.from(new Set(streams.map(s => `${s.provider.toUpperCase()} (${s.serverLabel})`)));

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.end(JSON.stringify({
    ok: true,
    provider,
    count: streams.length,
    dubLanguages,
    dubCatalog,
    subServers,
    streams
  }));
};
