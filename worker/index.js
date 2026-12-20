// HANNUTV – Cloudflare Worker entry point
// Replaces the Vercel runtime: file based /api routing + vercel.json rewrites + vercel.json headers.
// The api/*.js handlers are the SAME files as before (Edge style `(Request) => Response`),
// only api/direct-streams.js is Node style and goes through ./node-compat.js.

import adframe from "../api/adframe.js";
import directStreams from "../api/direct-streams.js";
import embedShield from "../api/embed-shield.js";
import gfProxy from "../api/gf-proxy.js";
import ghostflix from "../api/ghostflix.js";
import hlsProxy from "../api/hls-proxy.js";
import img from "../api/img.js";
import iosAdblock from "../api/ios-adblock.js";
import iosProfile from "../api/ios-profile.js";
import iptv from "../api/iptv.js";
import proxy from "../api/proxy.js";
import serverDubs from "../api/server-dubs.js";
import stealthAsset from "../api/stealth-asset.js";
import stealthPlayer from "../api/stealth-player.js";
import tmdb from "../api/tmdb.js";
import { nodeStyle } from "./node-compat.js";

// /api/<name>  ->  handler   (same names as the old Vercel file names)
const API = {
  "adframe": adframe,
  "direct-streams": nodeStyle(directStreams),
  "embed-shield": embedShield,
  "gf-proxy": gfProxy,
  "ghostflix": ghostflix,
  "hls-proxy": hlsProxy,
  "img": img,
  "ios-adblock": iosAdblock,
  "ios-profile": iosProfile,
  "iptv": iptv,
  "proxy": proxy,
  "server-dubs": serverDubs,
  "stealth-asset": stealthAsset,
  "stealth-player": stealthPlayer,
  "tmdb": tmdb,
};

// vercel.json  ->  headers for "/api/(.*)"
const API_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Range, Accept",
};

// vercel.json  ->  headers for "/play"
const PLAY_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-cache, no-store, must-revalidate",
};

// vercel.json  ->  rewrites  (/_next, /assets, /images, /static  ->  /api/gf-proxy?p=...)
const GF_PREFIXES = ["/_next", "/assets", "/images", "/static"];

const NO_CACHE = "no-cache, no-store, must-revalidate";

function isGfPath(path) {
  for (const p of GF_PREFIXES) {
    if (path === p || path.startsWith(p + "/")) return true;
  }
  return false;
}

// Vercel always sends x-forwarded-for; on Cloudflare the client IP is in cf-connecting-ip.
// Handlers read x-forwarded-for, so make sure it exists.
function withForwardedFor(request) {
  if (request.headers.get("x-forwarded-for")) return request;
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return request;
  const h = new Headers(request.headers);
  h.set("x-forwarded-for", ip);
  return new Request(request, { headers: h });
}

// Add header only when the handler did not already set it (handler wins, like before).
function withDefaultHeaders(response, defaults) {
  const out = new Response(response.body, response); // makes headers mutable
  for (const k of Object.keys(defaults)) {
    if (!out.headers.has(k)) out.headers.set(k, defaults[k]);
  }
  return out;
}

async function runHandler(handler, request, defaults) {
  try {
    const res = await handler(request);
    return withDefaultHeaders(res, defaults);
  } catch (err) {
    return new Response("Function error: " + String((err && err.message) || err), {
      status: 500,
      headers: { ...defaults, "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function serveAsset(env, request, assetPath, extraHeaders) {
  const u = new URL(request.url);
  u.pathname = assetPath;
  const res = await env.ASSETS.fetch(new Request(u.toString(), { method: request.method, headers: request.headers }));
  if (!extraHeaders) return res;
  const out = new Response(res.body, res);
  for (const k of Object.keys(extraHeaders)) out.headers.set(k, extraHeaders[k]);
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // ---- /api/<name> --------------------------------------------------------
    if (path.startsWith("/api/")) {
      const name = path.slice(5).replace(/\/+$/, "");
      const handler = Object.prototype.hasOwnProperty.call(API, name) ? API[name] : null;
      if (!handler) {
        return new Response("Not found", { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });
      }
      return runHandler(handler, withForwardedFor(request), API_CORS);
    }

    // ---- /play  ->  /api/ghostflix ------------------------------------------
    if (path === "/play") {
      return runHandler(ghostflix, withForwardedFor(request), PLAY_HEADERS);
    }

    // ---- /_next /assets /images /static  ->  /api/gf-proxy?p=<path>&<original query> ----
    if (isGfPath(path)) {
      const target = new URL(url.origin + "/api/gf-proxy");
      target.searchParams.set("p", path === "/_next" || path === "/assets" || path === "/images" || path === "/static" ? path + "/" : path);
      for (const [k, v] of url.searchParams) target.searchParams.append(k, v);
      const rewritten = new Request(target.toString(), request);
      return runHandler(gfProxy, withForwardedFor(rewritten), API_CORS);
    }

    // ---- /favicon.ico  ->  /icon-192.png ------------------------------------
    if (path === "/favicon.ico") {
      return serveAsset(env, request, "/icon-192.png");
    }

    // ---- / and /admin  (no .html redirects, same as Vercel) -----------------
    if (path === "/" || path === "") {
      return serveAsset(env, request, "/index.html", { "Cache-Control": NO_CACHE });
    }
    if (path === "/admin") {
      return serveAsset(env, request, "/admin.html", { "Cache-Control": NO_CACHE });
    }

    // ---- everything else: static files (404 if missing) ---------------------
    return env.ASSETS.fetch(request);
  },
};
