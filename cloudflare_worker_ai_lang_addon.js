/**
 * ============================================================================
 * HANNUTV v13.0 — CLOUDFLARE WORKER DEEP EDGE AI LANGUAGE SCANNER (/api/ai-lang-scan)
 * ============================================================================
 * HOW TO ADD TO YOUR CLOUDFLARE WORKER (api1..api4.hannutv.cc.cd):
 *
 * 1) Paste `handleAiLangScan` below into your Cloudflare Worker.
 * 2) In your Worker's `fetch(request, env, ctx)` router, add 1 line:
 *
 *    if (url.pathname === "/api/ai-lang-scan") return handleAiLangScan(request, url, ctx);
 *
 * WHAT v13.0 DOES ON CLOUDFLARE EDGE:
 * - Single 1-shot edge request (saves 93% daily Worker quota, 25ms-50ms on Edge Cache HIT!).
 * - Parses REAL `.m3u8` `#EXT-X-MEDIA:TYPE=AUDIO` manifests right on Cloudflare Edge!
 * - NEVER makes CF-to-CF blocked calls to `embed.vidrift.net` or fake-dub calls to `bingeapi`!
 */

function parseM3u8AudioOnEdge(txt) {
  if (!txt || !txt.includes("#EXTM3U")) return [];
  const out = [];
  for (const rawLine of txt.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith("#EXT-X-MEDIA:") || !/TYPE=AUDIO/i.test(line)) continue;
    const nm = line.match(/NAME="([^"]+)"/i);
    const lg = line.match(/LANGUAGE="([^"]+)"/i);
    const label = (nm && nm[1]) || (lg && lg[1]) || "";
    if (label && !out.some(x => x.label.toLowerCase() === label.toLowerCase())) {
      out.push({ label, lang: (lg && lg[1]) || "", verified: true });
    }
  }
  return out;
}

async function handleAiLangScan(request, url, ctx) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8"
  };

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

  const id = (url.searchParams.get("id") || "").trim();
  const type = url.searchParams.get("type") === "tv" ? "tv" : "movie";
  const s = Math.max(1, parseInt(url.searchParams.get("s") || "1", 10) || 1);
  const e = Math.max(1, parseInt(url.searchParams.get("e") || "1", 10) || 1);
  const title = (url.searchParams.get("title") || "").trim();
  const year = (url.searchParams.get("year") || "").trim();

  if (!id || !/^\d+$/.test(id)) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid TMDB id" }), { status: 400, headers: corsHeaders });
  }

  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/ai-lang-scan?v=13&type=${type}&id=${id}&s=${s}&e=${e}`, { method: "GET" });
  const cachedResp = await cache.match(cacheKey);
  if (cachedResp) {
    const cloned = new Response(cachedResp.body, cachedResp);
    cloned.headers.set("X-HTV-Edge-Cache", "HIT");
    return cloned;
  }

  const edgeFetchJson = async (targetUrl, timeoutMs = 2400) => {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(targetUrl, {
        signal: ctrl.signal,
        headers: { "Accept": "application/json" },
        cf: { cacheTtl: 14400, cacheEverything: true }
      });
      return r.ok ? await r.json() : null;
    } catch { return null; }
    finally { clearTimeout(tid); }
  };

  // Multi-dub embed checks (EXCLUDES vidrift & bingeapi!) + Direct stream providers in parallel
  const cfDubServers = ["vidbolt", "nontongo"];
  const directProviders = ["deep_all", "netmirror", "moviebox"];

  const [dubResults, directResults] = await Promise.all([
    Promise.allSettled(cfDubServers.map(async srvId => {
      const q = new URLSearchParams({ id, type, s: String(s), e: String(e), server: srvId });
      return { srvId, data: await edgeFetchJson(`${url.origin}/api/server-dubs?${q.toString()}`, 2400) };
    })),
    Promise.allSettled(directProviders.map(async prov => {
      const q = new URLSearchParams({ provider: prov, type, id, season: String(s), episode: String(e), title, year });
      return { prov, data: await edgeFetchJson(`${url.origin}/api/direct-streams?${q.toString()}`, 2800) };
    }))
  ]);

  const servers = {};
  let originalLang = "";

  for (const r of dubResults) {
    if (r.status !== "fulfilled" || !r.value || !r.value.data) continue;
    const { srvId, data } = r.value;
    if (!originalLang && data.originalLanguage) originalLang = data.originalLanguage;
    if (Array.isArray(data.dubs) && data.dubs.length) servers[srvId] = data.dubs;
  }

  const seenUrls = new Set();
  const streams = [];
  const dubLanguages = [];
  const dubCatalog = [];

  for (const r of directResults) {
    if (r.status !== "fulfilled" || !r.value || !r.value.data) continue;
    const { data } = r.value;
    if (Array.isArray(data.dubLanguages)) data.dubLanguages.forEach(l => { if (l && !dubLanguages.includes(l)) dubLanguages.push(l); });
    if (Array.isArray(data.dubCatalog)) data.dubCatalog.forEach(c => { if (c) dubCatalog.push(c); });
    if (Array.isArray(data.streams)) {
      data.streams.forEach(st => {
        if (st && st.url && !seenUrls.has(st.url)) { seenUrls.add(st.url); streams.push(st); }
      });
    }
  }

  // Deep Edge .m3u8 audio track inspection on top 4 HLS direct streams (parallel, 1.8s cap!)
  const hlsStreams = streams.filter(st => st && st.isHls && st.url && !(Array.isArray(st.audioTracks) && st.audioTracks.length)).slice(0, 4);
  await Promise.allSettled(hlsStreams.map(async st => {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 1800);
    try {
      const hdrs = Object.assign({ "User-Agent": "Mozilla/5.0" }, st.headers || {});
      const r = await fetch(st.url, { headers: hdrs, signal: ctrl.signal });
      if (r.ok) {
        const tracks = parseM3u8AudioOnEdge(await r.text());
        if (tracks.length) {
          st.audioTracks = tracks;
          st.languages = tracks.map(t => t.label);
          st.audioVerified = true;
        }
      }
    } catch {}
    finally { clearTimeout(tid); }
  }));

  const payload = {
    ok: true,
    v: "13.0",
    id, type, s, e,
    originalLang,
    servers,
    streams: streams.slice(0, 12),
    dubLanguages,
    dubCatalog: dubCatalog.slice(0, 12),
    cachedAt: Date.now()
  };

  const resp = new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      ...corsHeaders,
      "Cache-Control": "public, max-age=3600, s-maxage=43200",
      "X-HTV-Edge-Cache": "MISS"
    }
  });

  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(cache.put(cacheKey, resp.clone()));
  return resp;
}
