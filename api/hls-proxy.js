export const config = {
  runtime: "edge",
};

const AD_SEG_RX = /(promo|preroll|pre-roll|bumper|advert|doubleclick|exoclick|juicyads|tsyndicate|adsterra|popads|monetag|rajabets|1xbet|parimatch)/i;

function absUrl(rel, base) {
  try { return new URL(rel, base).href; } catch { return rel; }
}

function stripAdDiscontinuities(m3u8Text) {
  const lines = m3u8Text.split(/\r?\n/);
  const out = [];
  let inAdPod = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("#EXT-X-DISCONTINUITY")) {
      let isAd = false;
      for (let j = i + 1; j < Math.min(lines.length, i + 14); j++) {
        if (lines[j].startsWith("#EXT-X-DISCONTINUITY")) break;
        if (!lines[j].startsWith("#") && AD_SEG_RX.test(lines[j])) { isAd = true; break; }
      }
      if (isAd) { inAdPod = true; continue; }
      if (inAdPod) { inAdPod = false; continue; }
    }
    if (inAdPod) continue;
    out.push(l);
  }
  return out.join("\n");
}


const ISO_LANG_MAP = {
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
  zh: "Chinese", zho: "Chinese", chi: "Chinese", chinese: "Chinese",
  th: "Thai", tha: "Thai", thai: "Thai",
  id: "Indonesian", ind: "Indonesian", indonesian: "Indonesian"
};

function normAudioLabel(name, lang) {
  const n = String(name || "").trim();
  const l = String(lang || "").trim().toLowerCase().split(/[-_]/)[0];
  if (l && ISO_LANG_MAP[l]) {
    if (n && n.toLowerCase() !== l && !n.toLowerCase().includes(ISO_LANG_MAP[l].toLowerCase())) {
      return ISO_LANG_MAP[l];
    }
    return ISO_LANG_MAP[l];
  }
  const lowN = n.toLowerCase();
  for (const k of Object.keys(ISO_LANG_MAP)) {
    if (k.length >= 3 && new RegExp("\\b" + k + "\\b", "i").test(lowN)) return ISO_LANG_MAP[k];
  }
  if (n && !/^und$|^unknown$|^audio\s*\d*$/i.test(n)) return n;
  return "Original";
}

function parseHlsAudioTracks(m3u8Text) {
  const tracks = [];
  const lines = String(m3u8Text || "").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith("#EXT-X-MEDIA:") || !/TYPE=AUDIO/i.test(line)) continue;
    const nameM = line.match(/NAME="([^"]*)"/i);
    const langM = line.match(/LANGUAGE="([^"]*)"/i);
    const grpM  = line.match(/GROUP-ID="([^"]*)"/i);
    const defM  = line.match(/DEFAULT=(YES|NO)/i);
    const uriM  = line.match(/URI="([^"]*)"/i);
    const name = nameM ? nameM[1].trim() : "";
    const lang = langM ? langM[1].trim() : "";
    const label = normAudioLabel(name, lang);
    tracks.push({
      name: name || label,
      lang: lang || "",
      label,
      groupId: grpM ? grpM[1] : "",
      isDefault: defM ? defM[1].toUpperCase() === "YES" : false,
      hasUri: Boolean(uriM && uriM[1])
    });
  }
  return tracks;
}

function audioLineMatchesPref(line, prefRaw) {
  const pref = String(prefRaw || "").trim().toLowerCase();
  if (!pref) return false;
  const nameM = line.match(/NAME="([^"]*)"/i);
  const langM = line.match(/LANGUAGE="([^"]*)"/i);
  const name = nameM ? nameM[1].trim() : "";
  const lang = langM ? langM[1].trim() : "";
  const norm = normAudioLabel(name, lang).toLowerCase();
  const prefNorm = (ISO_LANG_MAP[pref] || pref).toLowerCase();
  if (norm === prefNorm || norm.includes(prefNorm)) return true;
  if (name.toLowerCase().includes(pref) || lang.toLowerCase() === pref) return true;
  if (lang.toLowerCase().split(/[-_]/)[0] === pref) return true;
  return false;
}

function applyPreferredAudioToM3u8(m3u8Text, prefAudio, forceExclusive) {
  if (!prefAudio) return m3u8Text;
  const lines = m3u8Text.split(/\r?\n/);
  const matchedGroups = new Set();
  for (const raw of lines) {
    const t = raw.trim();
    if (t.startsWith("#EXT-X-MEDIA:") && /TYPE=AUDIO/i.test(t) && audioLineMatchesPref(t, prefAudio)) {
      const gm = t.match(/GROUP-ID="([^"]*)"/i);
      matchedGroups.add(gm ? gm[1] : "__all__");
    }
  }
  if (!matchedGroups.size) return m3u8Text;

  // Rewrite DEFAULT=YES,AUTOSELECT=YES ONLY on matching language track & place FIRST in group.
  // When forceExclusive=true (user explicitly selected a dub on iOS Safari), keep ONLY the chosen language track
  // in its audio group so Apple AVPlayer is 100% physically forced to play that exact voice!
  const matchedAudioLines = [];
  const otherLines = [];
  let firstAudioInsertIdx = -1;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (t.startsWith("#EXT-X-MEDIA:") && /TYPE=AUDIO/i.test(t)) {
      const gm = t.match(/GROUP-ID="([^"]*)"/i);
      const gid = gm ? gm[1] : "__all__";
      if (matchedGroups.has(gid) || matchedGroups.has("__all__")) {
        if (firstAudioInsertIdx < 0) firstAudioInsertIdx = otherLines.length;
        const isHit = audioLineMatchesPref(t, prefAudio);
        if (forceExclusive && !isHit) {
          continue;
        }
        let updated = raw
          .replace(/,?\s*DEFAULT=(YES|NO)/gi, "")
          .replace(/,?\s*AUTOSELECT=(YES|NO)/gi, "");
        updated += isHit ? ",DEFAULT=YES,AUTOSELECT=YES" : ",DEFAULT=NO,AUTOSELECT=NO";
        if (isHit) matchedAudioLines.push(updated);
        else otherLines.push(updated);
        continue;
      }
    }
    otherLines.push(raw);
  }
  if (firstAudioInsertIdx >= 0 && matchedAudioLines.length) {
    otherLines.splice(firstAudioInsertIdx, 0, ...matchedAudioLines);
  }
  return otherLines.join("\n");
}

function rewritePlaylist(text, finalBase, proxySelf, refHdr, orgHdr, ck, uaParam, audioPref, forceAudio) {
  const cleaned = applyPreferredAudioToM3u8(stripAdDiscontinuities(text), audioPref, forceAudio);
  const wrapUrl = (raw) => {
    const full = absUrl(raw.trim(), finalBase);
    return `${proxySelf}?u=${encodeURIComponent(full)}&ref=${encodeURIComponent(refHdr)}&org=${encodeURIComponent(orgHdr)}${ck ? "&ck=" + encodeURIComponent(ck) : ""}${uaParam ? "&ua=" + encodeURIComponent(uaParam) : ""}${audioPref ? "&audio=" + encodeURIComponent(audioPref) : ""}${forceAudio ? "&force=1" : ""}`;
  };
  return cleaned.split(/\r?\n/).map(line => {
    const trimmed = line.trim();
    if (!trimmed) return line;
    if (trimmed.startsWith("#")) {
      return line.replace(/URI="([^"]+)"/gi, (_, u) => `URI="${wrapUrl(u)}"`);
    }
    return wrapUrl(trimmed);
  }).join("\n");
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        "Access-Control-Allow-Headers": "Range, Content-Type, Accept"
      }
    });
  }

  const reqUrl = new URL(req.url);
  if (reqUrl.searchParams.get("ping") === "1") {
    return new Response(JSON.stringify({ ok: true, engine: "htv-hls-native-0ad", version: "10.0.0" }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }

  const target = (reqUrl.searchParams.get("u") || "").trim();
  const ref = (reqUrl.searchParams.get("ref") || "").trim();
  const org = (reqUrl.searchParams.get("org") || "").trim();
  const ck = (reqUrl.searchParams.get("ck") || "").trim();
  const uaParam = (reqUrl.searchParams.get("ua") || "").trim();
  const audioPref = (reqUrl.searchParams.get("audio") || "").trim();
  const forceAudio = reqUrl.searchParams.get("force") === "1";
  const inspectOnly = reqUrl.searchParams.get("inspect") === "1";
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("Missing stream URL", { status: 400, headers: { "Access-Control-Allow-Origin": "*" } });
  }

  let tUrl;
  try { tUrl = new URL(target); } catch { return new Response("Bad URL", { status: 400 }); }

  const refHdr = (ref && /^https?:\/\//i.test(ref)) ? ref : (tUrl.origin + "/");
  const orgHdr = (org && /^https?:\/\//i.test(org)) ? org : new URL(refHdr).origin;
  const hdrs = {
    "User-Agent": uaParam || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
    "Accept": "*/*",
    "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
    "Referer": refHdr,
    "Origin": orgHdr
  };
  if (ck) hdrs["Cookie"] = ck;
  const rng = req.headers.get("range");
  if (rng) hdrs["Range"] = rng;

  try {
    let upstream = await fetch(target, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      redirect: "follow",
      headers: hdrs
    });
    // Retry once without Origin/Referer if CDN rejects strict Origin
    if ((upstream.status === 403 || upstream.status === 401) && req.method !== "HEAD") {
      const altHdrs = { "User-Agent": hdrs["User-Agent"], "Accept": "*/*" };
      if (rng) altHdrs["Range"] = rng;
      const alt = await fetch(target, { method: "GET", redirect: "follow", headers: altHdrs });
      if (alt.ok || alt.status === 206) upstream = alt;
    }

    if (!upstream.ok && upstream.status !== 206) {
      return new Response("Upstream stream status " + upstream.status, {
        status: upstream.status,
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }

    const ct = (upstream.headers.get("content-type") || "").toLowerCase();
    const cl = parseInt(upstream.headers.get("content-length") || "0", 10) || 0;
    const lowTarget = target.toLowerCase();
    // VidRock / VixSrc / CDN playlists often come as text/plain, application/octet-stream, or extensionless URLs!
    const maybePlaylist = req.method !== "HEAD" && (
      lowTarget.includes(".m3u8") ||
      lowTarget.includes("m3u8") ||
      lowTarget.includes("/playlist") ||
      lowTarget.includes("/master") ||
      ct.includes("mpegurl") ||
      ct.includes("text/plain") ||
      (!ct.includes("video/") && !ct.includes("mp2t") && cl > 0 && cl < 400000) ||
      (!ct.includes("video/") && !ct.includes("mp2t") && !rng && !/\.(ts|m4s|mp4|mkv|webm|jpg|png|webp|key)(\?|$)/i.test(lowTarget))
    );

    if (maybePlaylist) {
      const finalBase = upstream.url || target;
      const buf = await upstream.arrayBuffer();
      const headBytes = new Uint8Array(buf.slice(0, 64));
      let headStr = "";
      for (let i = 0; i < headBytes.length; i++) headStr += String.fromCharCode(headBytes[i]);
      if (headStr.includes("#EXTM3U")) {
        const text = new TextDecoder("utf-8").decode(buf);
        if (inspectOnly) {
          const audioTracks = parseHlsAudioTracks(text);
          return new Response(JSON.stringify({
            ok: true,
            isMultiAudio: audioTracks.length > 1,
            audioTracks
          }), {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Access-Control-Allow-Origin": "*",
              "Cache-Control": "no-store"
            }
          });
        }
        const rewritten = rewritePlaylist(text, finalBase, reqUrl.origin + "/api/hls-proxy", refHdr, orgHdr, ck, uaParam, audioPref, forceAudio);
        return new Response(rewritten, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store"
          }
        });
      }
      if (inspectOnly) {
        return new Response(JSON.stringify({ ok: true, isMultiAudio: false, audioTracks: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" }
        });
      }
      // Not a playlist (binary segment/key) — return raw bytes cleanly!
      const rawHdrs = new Headers();
      rawHdrs.set("Access-Control-Allow-Origin", "*");
      rawHdrs.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
      rawHdrs.set("Content-Type", ct || "video/mp2t");
      rawHdrs.set("Cache-Control", "public, max-age=300");
      return new Response(buf, { status: upstream.status, headers: rawHdrs });
    }

    const outHdrs = new Headers();
    outHdrs.set("Access-Control-Allow-Origin", "*");
    outHdrs.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    outHdrs.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
    for (const k of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const v = upstream.headers.get(k);
      if (v) outHdrs.set(k, v);
    }
    outHdrs.set("Cache-Control", "public, max-age=300");

    return new Response(req.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers: outHdrs
    });
  } catch {
    return new Response("HLS Proxy Error", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
  }
}
