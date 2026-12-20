"use strict";

const TMDB_API = "https://api.themoviedb.org/3";
const TMDB_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzZDJkOTExNmM5ZGU3MjA5ZWUyNzdiYjhjYzlhZWVkOCIsIm5iZiI6MTc5MDI2OTE4NC42MjksInN1YiI6IjZhYjU1NzAwNzZiMTg1ODU3MGFjNDM4NSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.xZJX8fowhVhVJsgl-5wOW6Y7ZfUr9Zu_Ey1qMkhnPd0";
const NM_DOMAINS = ["https://net11.cc", "https://net20.cc", "https://net51.cc", "https://net52.cc"];
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function cleanTitle(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function titleScore(cand, target, year) {
  const a = cleanTitle(cand);
  const b = cleanTitle(target);
  if (!a || !b) return 0;
  if (a === b) return 100;
  let score = 0;
  if (a.includes(b) || b.includes(a)) score += 65;
  const wa = new Set(a.split(" ").filter(Boolean));
  const wb = b.split(" ").filter(Boolean);
  let hits = 0;
  for (const w of wb) if (wa.has(w)) hits++;
  if (wb.length) score += Math.round((hits / wb.length) * 55);
  if (year && String(cand).includes(String(year))) score += 10;
  return score;
}

async function fetchJsonWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), ms || 7000);
  try {
    const r = await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
    if (!r.ok) return null;
    const txt = await r.text();
    try { return JSON.parse(txt); } catch { return null; }
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

async function getBypassCookie(base) {
  const hdrs = { "User-Agent": UA, "Referer": base + "/home", "Origin": base, "X-Requested-With": "XMLHttpRequest" };
  let cookies = "ott=nf; hd=on; user_token=233123f803cf02184bf6c67e149cdd50";
  for (const ep of ["/tv/p.php", "/verify2.php", "/verify.php"]) {
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(base + ep, { method: "POST", headers: hdrs, signal: ctrl.signal });
      clearTimeout(tid);
      const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : (r.headers.get("set-cookie") ? [r.headers.get("set-cookie")] : []);
      const found = [];
      for (const c of sc) {
        const m = String(c).match(/t_hash_t=([^;]+)/);
        if (m && m[1]) found.push("t_hash_t=" + m[1]);
      }
      if (found.length) {
        cookies = found[0] + "; " + cookies;
        return cookies;
      }
      const txt = await r.text().catch(() => "");
      if (txt.includes('"r":"n"') || txt.includes("verify")) return cookies;
    } catch {}
  }
  return cookies;
}

async function resolveTmdbMeta(tmdbId, mediaType, hintTitle, hintYear) {
  if (hintTitle) return { title: hintTitle, year: hintYear || "" };
  try {
    const kind = mediaType === "tv" ? "tv" : "movie";
    const d = await fetchJsonWithTimeout(`${TMDB_API}/${kind}/${tmdbId}?language=en-US`, {
      headers: { Authorization: "Bearer " + TMDB_TOKEN, Accept: "application/json" }
    }, 6000);
    if (d) {
      return {
        title: d.title || d.name || d.original_title || d.original_name || "",
        year: String(d.release_date || d.first_air_date || "").slice(0, 4)
      };
    }
  } catch {}
  return { title: "", year: "" };
}

function normalizePlaylistResponse(raw, base, cookieHdr, titleLabel) {
  const out = [];
  const items = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.sources) ? [raw] : []);
  for (const item of items) {
    const sources = Array.isArray(item && item.sources) ? item.sources : [];
    for (const s of sources) {
      let file = String((s && (s.file || s.url)) || "").trim();
      if (!file) continue;
      if (file.startsWith("//")) file = "https:" + file;
      else if (file.startsWith("/")) file = base + file;
      if (!/^https?:\/\//i.test(file)) continue;
      const lbl = String((s && s.label) || "Auto HD").trim();
      out.push({
        name: "NetMirror",
        title: `${titleLabel} · ${lbl}`,
        quality: lbl,
        size: "HLS",
        url: file,
        headers: {
          "Referer": base + "/",
          "Origin": base,
          "Cookie": cookieHdr,
          "User-Agent": UA
        },
        provider: "netmirror"
      });
    }
  }
  return out;
}

async function tryNetMirrorDomain(base, meta, mediaType, season, episode) {
  const cookieHdr = await getBypassCookie(base);
  const ts = Math.floor(Date.now() / 1000);
  const hdrs = {
    "User-Agent": UA,
    "Accept": "application/json, text/plain, */*",
    "Referer": base + "/home",
    "Origin": base,
    "Cookie": cookieHdr,
    "X-Requested-With": "XMLHttpRequest"
  };

  // Try both Netflix (nf) & Prime Video (pv) search endpoints on NetMirror
  const searchPaths = [
    `/search.php?s=${encodeURIComponent(meta.title)}&t=${ts}`,
    `/pv/search.php?s=${encodeURIComponent(meta.title)}&t=${ts}`
  ];

  let bestMatch = null;
  let isPv = false;

  for (let i = 0; i < searchPaths.length; i++) {
    const res = await fetchJsonWithTimeout(base + searchPaths[i], { headers: hdrs }, 6000);
    const list = (res && Array.isArray(res.searchResult)) ? res.searchResult : [];
    for (const item of list) {
      if (!item || !item.id) continue;
      const sc = titleScore(item.t || item.title || "", meta.title, meta.year);
      if (sc >= 50 && (!bestMatch || sc > bestMatch._sc)) {
        bestMatch = Object.assign({ _sc: sc }, item);
        isPv = (i === 1);
      }
    }
    if (bestMatch && bestMatch._sc >= 85) break;
  }

  if (!bestMatch || !bestMatch.id) return [];

  let playId = String(bestMatch.id);
  let playTitle = String(bestMatch.t || meta.title);
  const prefix = isPv ? "/pv" : "";

  // For TV series, resolve the exact episode ID from post.php / episodes.php!
  if (mediaType === "tv") {
    const postData = await fetchJsonWithTimeout(`${base}${prefix}/post.php?id=${encodeURIComponent(playId)}&t=${ts}`, { headers: hdrs }, 6000);
    if (postData) {
      const targetS = Math.max(1, Number(season) || 1);
      const targetE = Math.max(1, Number(episode) || 1);
      let eps = Array.isArray(postData.episodes) ? postData.episodes : [];
      if (Array.isArray(postData.season) && postData.season.length) {
        const sObj = postData.season.find(x => Number(x.s) === targetS) || postData.season[targetS - 1];
        if (sObj && sObj.id) {
          const epRes = await fetchJsonWithTimeout(`${base}${prefix}/episodes.php?s=${encodeURIComponent(sObj.id)}&series=${encodeURIComponent(playId)}&t=${ts}`, { headers: hdrs }, 6000);
          if (epRes && Array.isArray(epRes.episodes) && epRes.episodes.length) eps = epRes.episodes;
        }
      }
      const epMatch = eps.find(x => x && Number(x.ep ? String(x.ep).replace(/\D/g, "") : 0) === targetE) || eps[targetE - 1];
      if (epMatch && epMatch.id) {
        playId = String(epMatch.id);
        playTitle = `${meta.title} S${targetS}E${targetE}`;
      }
    }
  }

  // Fetch HLS playlist from playlist.php (with tv/playlist.php fallback)
  const plPaths = [
    `${prefix}/playlist.php?id=${encodeURIComponent(playId)}&t=${encodeURIComponent(playTitle)}&tm=${ts}`,
    `/tv${prefix}/playlist.php?id=${encodeURIComponent(playId)}&t=${encodeURIComponent(playTitle)}&tm=${ts}`
  ];
  for (const pp of plPaths) {
    const pl = await fetchJsonWithTimeout(base + pp, { headers: hdrs }, 6500);
    const streams = normalizePlaylistResponse(pl, base, cookieHdr, playTitle);
    if (streams.length) return streams;
  }

  // Fallback: NewTV player endpoint (returns embedded m3u8 source)
  try {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 5500);
    const pr = await fetch(`${base}/newtv/player.php?id=${encodeURIComponent(playId)}`, { headers: hdrs, signal: ctrl.signal });
    clearTimeout(tid);
    if (pr.ok) {
      const html = await pr.text();
      const m = html.match(/https?:\/\/[^"'\\\s]+\.m3u8[^"'\\\s]*/i);
      if (m && m[0]) {
        return [{
          name: "NetMirror",
          title: `${playTitle} · NewTV HD`,
          quality: "1080p",
          size: "HLS",
          url: m[0],
          headers: { "Referer": base + "/", "Origin": base, "Cookie": cookieHdr, "User-Agent": UA },
          provider: "netmirror"
        }];
      }
    }
  } catch {}

  return [];
}

async function getStreams(tmdbId, mediaType = "movie", season = 1, episode = 1, hintTitle = "", hintYear = "") {
  const meta = await resolveTmdbMeta(tmdbId, mediaType, hintTitle, hintYear);
  if (!meta.title) return [];
  for (const domain of NM_DOMAINS) {
    try {
      const res = await tryNetMirrorDomain(domain, meta, mediaType, season, episode);
      if (res && res.length) return res;
    } catch {}
  }
  return [];
}

module.exports = { getStreams };
