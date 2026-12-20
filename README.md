# HANNUTV PWA – repaired deployment package

## Deployment layout
Upload the **contents of this folder** to the root of the Vercel project. Keep `index.html`, `manifest.json`, `sw.js`, `vercel.json`, the three `.webp` icons, and the `api/` folder at the same levels shown here.

Vercel functions must be inside `/api/`. This package places the supplied handlers there so `/api/tmdb`, `/api/ghostflix`, `/api/gf-proxy`, `/api/img`, `/api/iptv`, `/api/adframe`, `/api/proxy`, and `/api/ios-profile` resolve.

## What was repaired
- Corrected the PWA icon paths to the uploaded `.webp` files. Previously the manifest and service worker requested `.png` files that were not included; `cache.addAll()` could therefore fail as a whole.
- Added a cache-version bump so clients stop using the old service-worker cache.
- Changed the player overlay to a black, edge-to-edge player-only view with a close control.
- Sandboxed third-party player and banner frames without popup permissions. This prevents frames from opening popups/new tabs, but a provider that requires popups may not work in this strict mode.
- Stopped loading an Adsterra Smartlink destination as a full-screen iframe. Smartlinks are click-through URLs, not a guaranteed full-screen display creative. The in-app gate now displays the configured banner unit instead.
- Removed the unverified fallback ad host from the hand-written banner loader.

## Important limitations
- The package cannot guarantee that an external movie provider has a working source, permits embedding, or supports iOS Safari. Use only streams and embeds you are authorized to distribute.
- iOS Safari requires a user gesture for audible video playback in many cases. The user may need to tap the player’s own Play control. HLS is natively supported by Safari for many streams; other browsers may need the HLS.js CDN.
- For a true full-screen Adsterra interstitial, use the exact Social Bar / Interstitial code generated in your Adsterra publisher dashboard. A 320x50 banner or Smartlink cannot be converted into a genuine full-screen creative by CSS.
- Do not add `allow-popups` to the player iframe if the no-popup requirement is strict. If a particular provider stops working, that provider likely depends on popup or top-level navigation and is not compatible with the requested behavior.

## After deployment on iPhone
1. Open the site in Safari and refresh it once while online.
2. If the old PWA still shows stale code, remove HANNUTV from the Home Screen, close Safari tabs for the site, then reopen the site and add it again.
3. Test on Wi-Fi first. Catalog loading, external embeds, and ad scripts require network access; the PWA cannot make those work offline unless the media is separately licensed and cached for offline use.
