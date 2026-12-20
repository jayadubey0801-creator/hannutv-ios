// Adapter: runs a Vercel/Node style handler  `(req, res) => {...}`  on Cloudflare Workers.
// api/direct-streams.js is written that way (module.exports = async (req, res) => ...),
// so instead of rewriting it we give it a tiny req/res that behaves like Vercel's.

const NO_BODY_STATUS = new Set([101, 204, 205, 304]);

function toBytes(chunk, enc) {
  if (chunk == null) return null;
  if (typeof chunk === "string") return new TextEncoder().encode(chunk);
  if (chunk instanceof Uint8Array) return chunk;
  if (chunk instanceof ArrayBuffer) return new Uint8Array(chunk);
  if (ArrayBuffer.isView(chunk)) return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  return new TextEncoder().encode(String(chunk));
}

function concat(chunks) {
  let len = 0;
  for (const c of chunks) len += c.byteLength;
  const out = new Uint8Array(len);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.byteLength; }
  return out;
}

async function buildReq(request) {
  const url = new URL(request.url);

  // req.query  (Vercel: repeated keys become arrays)
  const query = {};
  for (const [k, v] of url.searchParams) {
    if (Object.prototype.hasOwnProperty.call(query, k)) query[k] = [].concat(query[k], v);
    else query[k] = v;
  }

  // req.headers  (plain object, lower-case keys, like Node)
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });

  // req.body  (Vercel auto-parses JSON and urlencoded bodies)
  let body;
  if (request.method !== "GET" && request.method !== "HEAD") {
    const ct = (headers["content-type"] || "").toLowerCase();
    const text = await request.text();
    if (ct.includes("application/json")) {
      try { body = JSON.parse(text); } catch { body = text; }
    } else if (ct.includes("application/x-www-form-urlencoded")) {
      body = Object.fromEntries(new URLSearchParams(text));
    } else {
      body = text;
    }
  }

  return {
    method: request.method,
    url: url.pathname + url.search,
    headers,
    query,
    body,
    cookies: {},
    socket: { remoteAddress: headers["cf-connecting-ip"] || "" },
    connection: { remoteAddress: headers["cf-connecting-ip"] || "" },
    on() { return this; },
    once() { return this; },
  };
}

export function nodeStyle(handler) {
  return async function workerHandler(request) {
    const req = await buildReq(request);

    return new Promise((resolve) => {
      const state = { status: 200, headers: new Headers(), chunks: [], done: false };

      const finish = () => {
        if (state.done) return;
        state.done = true;
        const status = state.status;
        const body = NO_BODY_STATUS.has(status) || request.method === "HEAD" ? null : concat(state.chunks);
        resolve(new Response(body, { status, headers: state.headers }));
      };

      const setHeader = (name, value) => {
        state.headers.delete(name);
        if (Array.isArray(value)) value.forEach((v) => state.headers.append(name, String(v)));
        else state.headers.set(name, String(value));
        return res;
      };

      const res = {
        get statusCode() { return state.status; },
        set statusCode(v) { state.status = Number(v) || 200; },
        get headersSent() { return state.done; },
        get finished() { return state.done; },
        get writableEnded() { return state.done; },
        status(code) { state.status = Number(code) || 200; return res; },
        setHeader,
        set: setHeader,
        header: setHeader,
        appendHeader(name, value) { state.headers.append(name, String(value)); return res; },
        getHeader(name) { return state.headers.get(name) ?? undefined; },
        getHeaders() { const o = {}; state.headers.forEach((v, k) => { o[k] = v; }); return o; },
        hasHeader(name) { return state.headers.has(name); },
        removeHeader(name) { state.headers.delete(name); },
        writeHead(code, a, b) {
          state.status = Number(code) || 200;
          const h = (typeof a === "object" && a) ? a : (b || {});
          for (const k of Object.keys(h)) setHeader(k, h[k]);
          return res;
        },
        write(chunk, enc, cb) {
          const b = toBytes(chunk, enc);
          if (b) state.chunks.push(b);
          if (typeof enc === "function") enc();
          else if (typeof cb === "function") cb();
          return true;
        },
        end(chunk, enc, cb) {
          if (typeof chunk === "function") { cb = chunk; chunk = undefined; }
          const b = toBytes(chunk, enc);
          if (b) state.chunks.push(b);
          finish();
          if (typeof cb === "function") cb();
          return res;
        },
        send(data) {
          if (data !== null && typeof data === "object" && !(data instanceof Uint8Array) && !(data instanceof ArrayBuffer)) {
            return res.json(data);
          }
          if (typeof data === "string" && !state.headers.has("content-type")) {
            state.headers.set("content-type", "text/html; charset=utf-8");
          }
          return res.end(data);
        },
        json(obj) {
          if (!state.headers.has("content-type")) state.headers.set("content-type", "application/json; charset=utf-8");
          return res.end(JSON.stringify(obj));
        },
        redirect(a, b) {
          const code = typeof a === "number" ? a : 307;
          const loc = typeof a === "number" ? b : a;
          state.status = code;
          state.headers.set("location", String(loc));
          return res.end();
        },
        on() { return res; },
        once() { return res; },
        flushHeaders() {},
      };

      Promise.resolve()
        .then(() => handler(req, res))
        .then(() => { if (!state.done) finish(); })
        .catch((err) => {
          if (state.done) return;
          state.status = 500;
          state.headers.set("content-type", "application/json; charset=utf-8");
          state.headers.set("access-control-allow-origin", "*");
          state.chunks = [toBytes(JSON.stringify({ ok: false, error: "Function error: " + String((err && err.message) || err) }))];
          finish();
        });
    });
  };
}
