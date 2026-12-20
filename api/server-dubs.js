export const config = {
  runtime: "edge",
};

const TMDB_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzZDJkOTExNmM5ZGU3MjA5ZWUyNzdiYjhjYzlhZWVkOCIsIm5iZiI6MTc5MDI2OTE4NC42MjksInN1YiI6IjZhYjU1NzAwNzZiMTg1ODU3MGFjNDM4NSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.xZJX8fowhVhVJsgl-5wOW6Y7ZfUr9Zu_Ey1qMkhnPd0";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36";

const ISO_TO_LANG = {
  hi: "Hindi", hin: "Hindi",
  en: "English", eng: "English",
  ta: "Tamil", tam: "Tamil",
  te: "Telugu", tel: "Telugu",
  ml: "Malayalam", mal: "Malayalam",
  kn: "Kannada", kan: "Kannada",
  bn: "Bengali", ben: "Bengali",
  pa: "Punjabi", pan: "Punjabi",
  mr: "Marathi", mar: "Marathi",
  gu: "Gujarati", guj: "Gujarati",
  ko: "Korean", kor: "Korean",
  ja: "Japanese", jpn: "Japanese",
  es: "Spanish", spa: "Spanish",
  fr: "French", fra: "French",
  it: "Italian", ita: "Italian",
  de: "German", deu: "German",
  ar: "Arabic", ara: "Arabic",
  ru: "Russian", rus: "Russian",
  tr: "Turkish", tur: "Turkish",
  pt: "Portuguese", por: "Portuguese",
  zh: "Chinese", zho: "Chinese",
  th: "Thai", tha: "Thai",
  id: "Indonesian", ind: "Indonesian"
};

const LANG_TO_ISO = {
  hindi: "hi", english: "en", tamil: "ta", telugu: "te",
  malayalam: "ml", kannada: "kn", bengali: "bn", punjabi: "pa",
  marathi: "mr", gujarati: "gu", korean: "ko", japanese: "ja",
  spanish: "es", french: "fr", italian: "it", german: "de",
  arabic: "ar", russian: "ru", turkish: "tr", portuguese: "pt",
  chinese: "zh", thai: "th", indonesian: "id"
};

function normLang(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const low = s.toLowerCase();
  const code = low.split(/[-_\s]/)[0];
  if (ISO_TO_LANG[low]) return ISO_TO_LANG[low];
  if (ISO_TO_LANG[code]) return ISO_TO_LANG[code];
  for (const k of Object.keys(LANG_TO_ISO)) {
    if (low.includes(k)) return k.charAt(0).toUpperCase() + k.slice(1);
  }
  return "";
}

async function fetchWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), ms || 2400);
  try {
    return await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

async function fetchTmdbDubProfile(tmdbId, mediaType) {
  const kind = mediaType === "tv" ? "tv" : "movie";
  const append = kind === "movie" ? "translations,release_dates" : "translations";
  const r = await fetchWithTimeout(
    `https://api.themoviedb.org/3/${kind}/${encodeURIComponent(tmdbId)}?language=en-US&append_to_response=${append}`,
    { headers: { Authorization: "Bearer " + TMDB_TOKEN, Accept: "application/json" } },
    3200
  );
  if (!r || !r.ok) return { originalLang: "", dubs: [] };
  const d = await r.json().catch(() => null);
  if (!d) return { originalLang: "", dubs: [] };

  const origCode = String(d.original_language || "").toLowerCase();
  const originalLang = ISO_TO_LANG[origCode] || "";
  const originCountries = Array.isArray(d.origin_country)
    ? d.origin_country
    : (Array.isArray(d.production_countries) ? d.production_countries.map(c => c.iso_3166_1) : []);
  const isIndian = originCountries.includes("IN") || ["hi", "ta", "te", "ml", "kn", "bn", "mr", "pa", "gu"].includes(origCode);
  const pop = Number(d.popularity) || 0;
  const voteCount = Number(d.vote_count) || 0;

  const dubs = [];
  const add = (l) => {
    const clean = normLang(l);
    if (clean && !dubs.includes(clean)) dubs.push(clean);
  };

  // 1. Always start with spoken languages & original language
  if (originalLang) add(originalLang);
  if (Array.isArray(d.spoken_languages)) {
    d.spoken_languages.forEach(sl => add(sl.iso_639_1 || sl.english_name || sl.name));
  }

  // 2. Check real Indian / international translations on TMDB
  const transLangs = new Set();
  const transArr = (d.translations && Array.isArray(d.translations.translations)) ? d.translations.translations : [];
  for (const tr of transArr) {
    const c = String(tr.iso_639_1 || "").toLowerCase();
    if (ISO_TO_LANG[c]) transLangs.add(ISO_TO_LANG[c]);
  }

  // Check if released in India
  let releasedInIndia = isIndian;
  if (d.release_dates && Array.isArray(d.release_dates.results)) {
    if (d.release_dates.results.some(x => x && x.iso_3166_1 === "IN")) releasedInIndia = true;
  }

  if (isIndian) {
    // Indian pan-India titles (Tamil/Telugu/Kannada/Malayalam/Hindi) commonly carry Hindi + South Indian dubs on VidBolt/VidFast/VidLink/VidPlus!
    add("Hindi");
    const isSouth = ["ta", "te", "ml", "kn"].includes(origCode);
    if (isSouth || pop >= 12 || voteCount >= 50 || transLangs.has("Tamil") || transLangs.has("Telugu")) {
      ["Tamil", "Telugu", "Malayalam", "Kannada"].forEach(l => add(l));
    }
    if (transLangs.has("English") || pop >= 15) add("English");
  } else {
    // Hollywood / Korean / Japanese / Global titles
    if (releasedInIndia || transLangs.has("Hindi") || pop >= 8 || voteCount >= 40) add("Hindi");
    add("English");
    ["Tamil", "Telugu", "Malayalam", "Kannada"].forEach(l => {
      if (transLangs.has(l) && (releasedInIndia || pop >= 20)) add(l);
    });
    if (origCode === "ko" || origCode === "ja" || origCode === "es" || origCode === "fr") {
      if (originalLang) add(originalLang);
    }
  }

  return { originalLang, isIndian, dubs };
}

function buildServerProbeUrl(serverId, tmdbId, mediaType, season, episode) {
  const isTv = mediaType === "tv";
  const s = Math.max(1, Number(season) || 1);
  const e = Math.max(1, Number(episode) || 1);
  switch (serverId) {
    case "vidbolt":    return isTv ? `https://vidbolt.st/tv/${tmdbId}/${s}/${e}?theme=FF2D55&autoPlay=true` : `https://vidbolt.st/movie/${tmdbId}?theme=FF2D55&autoPlay=true`;
    case "vidplus":    return isTv ? `https://player.vidplus.to/embed/tv/${tmdbId}/${s}/${e}` : `https://player.vidplus.to/embed/movie/${tmdbId}`;
    case "vidfast":    return isTv ? `https://vidfast.vc/tv/${tmdbId}/${s}/${e}` : `https://vidfast.vc/movie/${tmdbId}`;
    case "vidlink":    return isTv ? `https://vidlink.pro/tv/${tmdbId}/${s}/${e}` : `https://vidlink.pro/movie/${tmdbId}`;
    case "nontongo":   return isTv ? `https://www.nontongo.win/embed/tv/${tmdbId}/${s}/${e}` : `https://www.nontongo.win/embed/movie/${tmdbId}`;
    case "bingeapi":   return isTv ? `https://bingeapi.st/embed/tv/${tmdbId}/${s}/${e}` : `https://bingeapi.st/embed/movie/${tmdbId}`;
    case "vidsrcwiki": return isTv ? `https://vidsrc.wiki/embed/tv/${tmdbId}/${s}/${e}` : `https://vidsrc.wiki/embed/movie/${tmdbId}`;
    default:           return "";
  }
}

async function probeEmbedServerAudio(serverId, tmdbId, mediaType, season, episode) {
  const target = buildServerProbeUrl(serverId, tmdbId, mediaType, season, episode);
  if (!target) return [];
  const r = await fetchWithTimeout(target, {
    redirect: "follow",
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-IN,en-US;q=0.9,hi;q=0.8",
      "Referer": new URL(target).origin + "/"
    }
  }, 2000);
  if (!r || !r.ok) return [];
  const html = await r.text().catch(() => "");
  if (!html) return [];

  const found = [];
  const add = (l) => {
    const clean = normLang(l);
    if (clean && !found.includes(clean)) found.push(clean);
  };

  // 1. Check inline HLS manifest audio lines or audioTracks JSON in SSR HTML
  for (const m of html.matchAll(/#EXT-X-MEDIA:[^\n]*TYPE=AUDIO[^\n]*/gi)) {
    const line = m[0];
    const nm = line.match(/NAME="([^"]*)"/i);
    const lm = line.match(/LANGUAGE="([^"]*)"/i);
    if (lm && lm[1]) add(lm[1]);
    if (nm && nm[1]) add(nm[1]);
  }
  for (const m of html.matchAll(/"(?:audioTracks|audio_tracks|dubs|languages)"\s*:\s*\[([^\]]{2,800})\]/gi)) {
    const chunk = m[1];
    for (const q of chunk.matchAll(/"([A-Za-z-]{2,20})"/g)) add(q[1]);
  }

  // 2. If an inline .m3u8 URL is embedded in SSR HTML, inspect its real #EXT-X-MEDIA:TYPE=AUDIO tracks!
  const m3u8M = html.match(/https?:\/\/[^"'\\\s]+\.m3u8[^"'\\\s]*/i);
  if (m3u8M && m3u8M[0]) {
    const mr = await fetchWithTimeout(m3u8M[0].replace(/\\\//g, "/"), {
      headers: { "User-Agent": UA, "Referer": new URL(target).origin + "/" }
    }, 1600);
    if (mr && mr.ok) {
      const mTxt = await mr.text().catch(() => "");
      if (mTxt && mTxt.includes("#EXT-X-MEDIA:")) {
        for (const raw of mTxt.split(/\r?\n/)) {
          const line = raw.trim();
          if (!line.startsWith("#EXT-X-MEDIA:") || !/TYPE=AUDIO/i.test(line)) continue;
          const nm = line.match(/NAME="([^"]*)"/i);
          const lm = line.match(/LANGUAGE="([^"]*)"/i);
          if (lm && lm[1]) add(lm[1]);
          if (nm && nm[1]) add(nm[1]);
        }
      }
    }
  }
  return found;
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" }
    });
  }

  const url = new URL(req.url);
  const tmdbId = (url.searchParams.get("id") || "").trim();
  const mediaType = (url.searchParams.get("type") || "movie").trim().toLowerCase() === "tv" ? "tv" : "movie";
  const season = Math.max(1, parseInt(url.searchParams.get("s") || "1", 10) || 1);
  const episode = Math.max(1, parseInt(url.searchParams.get("e") || "1", 10) || 1);
  const serverId = (url.searchParams.get("server") || "vidbolt").trim().toLowerCase();

  if (!tmdbId || !/^\d+$/.test(tmdbId)) {
    return new Response(JSON.stringify({ ok: false, dubs: [] }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }

  const [tmdbProf, serverDubs] = await Promise.all([
    fetchTmdbDubProfile(tmdbId, mediaType),
    probeEmbedServerAudio(serverId, tmdbId, mediaType, season, episode)
  ]);

  // Merge: Real server-probed dubs FIRST, then TMDB verified title release/dub languages!
  const merged = [];
  const pushU = (l) => { if (l && !merged.includes(l)) merged.push(l); };
  serverDubs.forEach(pushU);
  (tmdbProf.dubs || []).forEach(pushU);

  const dubEntries = merged.map(l => ({
    label: l,
    code: LANG_TO_ISO[l.toLowerCase()] || l.toLowerCase().slice(0, 2),
    fromServer: serverDubs.includes(l),
    isOriginal: Boolean(tmdbProf.originalLang && l.toLowerCase() === tmdbProf.originalLang.toLowerCase())
  }));

  return new Response(JSON.stringify({
    ok: true,
    server: serverId,
    originalLanguage: tmdbProf.originalLang || "",
    serverDetectedCount: serverDubs.length,
    dubs: dubEntries
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=300"
    }
  });
}
