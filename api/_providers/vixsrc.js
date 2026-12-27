"use strict";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function fetchHtml(url, ms) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), ms || 6500);
  try {
    const r = await fetch(url, {
      headers: {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Referer": "https://vixsrc.to/"
      },
      redirect: "follow",
      signal: ctrl.signal
    });
    if (!r.ok) return "";
    return await r.text();
  } catch {
    return "";
  } finally {
    clearTimeout(tid);
  }
}

async function getStreams(tmdbId, mediaType = "movie", season = 1, episode = 1) {
  const pageUrl = mediaType === "tv"
    ? `https://vixsrc.to/tv/${tmdbId}/${Math.max(1, Number(season) || 1)}/${Math.max(1, Number(episode) || 1)}`
    : `https://vixsrc.to/movie/${tmdbId}`;

  const html = await fetchHtml(pageUrl, 7000);
  if (!html) return [];

  // Extract window.masterPlaylist = { params: { 'token': '...', 'expires': '...' }, url: '...' }
  const urlM = html.match(/masterPlaylist[\s\S]{0,600}?url\s*:\s*['"]([^'"]+)['"]/i);
  const tokM = html.match(/['"]?token['"]?\s*:\s*['"]([^'"]+)['"]/i);
  const expM = html.match(/['"]?expires['"]?\s*:\s*['"]?(\d+)['"]?/i);
  const fhd = /canPlayFHD\s*=\s*true/i.test(html);

  let m3u8Url = "";
  if (urlM && urlM[1]) {
    try {
      const u = new URL(urlM[1].replace(/\\\//g, "/"));
      if (tokM && tokM[1]) u.searchParams.set("token", tokM[1]);
      if (expM && expM[1]) u.searchParams.set("expires", expM[1]);
      if (fhd) u.searchParams.set("h", "1");
      u.searchParams.set("lang", "en");
      m3u8Url = u.toString();
    } catch {}
  }

  if (!m3u8Url) {
    const directM = html.match(/https?:\/\/[^"'\\\s]+\.m3u8[^"'\\\s]*/i);
    if (directM && directM[0]) m3u8Url = directM[0].replace(/\\\//g, "/");
  }

  if (!m3u8Url) return [];

  return [{
    name: "VixSrc Direct",
    title: fhd ? "VixSrc · 1080p Adaptive HLS" : "VixSrc · Adaptive HLS",
    quality: fhd ? "1080p" : "720p",
    size: "HLS",
    url: m3u8Url,
    type: "m3u8",
    headers: {
      "Referer": pageUrl,
      "Origin": "https://vixsrc.to",
      "User-Agent": UA
    },
    provider: "vixsrc"
  }];
}

module.exports = { getStreams };
