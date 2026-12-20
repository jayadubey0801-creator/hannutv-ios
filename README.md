# HANNUTV – Cloudflare Workers version (Vercel se migrate)

Sirf hosting badli hai (Vercel -> Cloudflare). App ka code same hai:
`public/index.html`, `admin.html`, `sw.js`, `manifest.json`, icons aur `api/*` (saare handlers + providers)
original zip se **byte-for-byte identical** hain. Rotate / mute / unmute / iOS fullscreen sab wahi hai.

## Kya naya hai (sirf 4 files)
| File | Kaam |
|---|---|
| `wrangler.jsonc` | Cloudflare config (static files + worker + nodejs_compat) |
| `worker/index.js` | `/api/*` routing + vercel.json ke saare rewrites (`/play`, `/_next`, `/assets`, `/images`, `/static`, `/admin`, `/favicon.ico`) + CORS headers |
| `worker/node-compat.js` | `api/direct-streams.js` (Node style `req,res`) ko bina badle Workers par chalata hai |
| `public/_headers` | vercel.json ke cache / service-worker headers |

`vercel.json` ab zaroori nahi (hata diya).

## Deploy – tareeka 1 (bina PC ke, GitHub se)
1. Is folder ko GitHub repo me upload karo (`node_modules` mat daalna).
2. Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Import a repository** -> repo chuno.
3. Deploy command: `npx wrangler deploy` (build command khali).
4. Deploy hone ke baad URL milega: `https://hannutv.<tumhara-subdomain>.workers.dev`

## Deploy – tareeka 2 (PC / Termux se)
```
npm install
npx wrangler login
npx wrangler deploy
```
Local test: `npx wrangler dev`

Naam badalna ho to `wrangler.jsonc` me `"name": "hannutv"` change karo.

## Deploy ke baad ZAROOR karo
1. **Admin panel** -> config me *"Vercel Jio/Airtel Proxy URL"* me naya Cloudflare URL daalo
   (ya khali chhod do – app khud `/api/ghostflix?warmup=1` se detect kar leta hai).
   Agar yahan purana `vercel.app` URL raha to app purane Vercel par hi jaata rahega.
2. Agar tumhara apna custom domain hai to Worker -> **Settings -> Domains & Routes** me wahi domain jodo.
   Domain same rahega to users ka watchlist / continue-watching bhi same rahega
   (naya domain = browser ka localStorage naya, purana data nahi dikhega).
3. iPhone par PWA purana dikhaye to: Home Screen se hata ke Safari se dobara add karo.

## Plan ki limit (important)
- **Workers Free**: 10 ms CPU, 50 subrequests/request, 100k requests/din. TMDB / images / IPTV / proxy theek chalenge,
  lekin `/api/direct-streams` (13 providers ek saath) free plan me limit tod dega.
- **Workers Paid ($5/month)**: 30 s CPU (default), 10,000 subrequests -> direct-streams poora chalega. Recommended.
