const CACHE = 'hannutv-pwa-v6.0.1';
const STATIC_ASSETS = ['./manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const FIREBASE_DB = 'https://hannutv-54545-default-rtdb.firebaseio.com';
const SEEN_CACHE = 'hannutv-seen-meta';

// Third-party betting / popunder sinkhole ONLY (NEVER touches Adsterra, Google Ads probes, TMDB, Firebase, or video streams!)
const POPUP_SINKHOLE_RX = /(interlinecustomroofing|intellipopup|popads\.net|popcash\.net|onclicka|acscdn\.com|savantwaxwing|inkvm\.com|videom-din|rajabets|1xbet|bet365|melbet|mostbet|parimatch|4rabet|propellerads|hilltopads|admaven|ad-maven|monetag|omg10\.com|exoclick|exosrv|juicyads|trafficjunky|clickadu|onclkds|pemsrv|magsrv|realsrv|tsyndicate|adcash|evadav|galaksion|adspyglass|vidnest\.fun|histats\.com|mc\.yandex\.ru|stripchat|chaturbate|bongacams|livejasmin|easysitelabs|evarthetically|lotus365|fairplay|dafabet|linebet|megapari|22bet|alwingulla|pushame|richads|pushground|zeropark|1win|stake\.com|bc\.game|10cric|indibet|pinup|pin-up|batterybet|reddyanna|mahadevbook|wpadmngr|dtscout|adskeeper|mgid\.com|taboola|outbrain)/i;

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC_ASSETS)).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SEEN_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let u;
  try { u = new URL(req.url); } catch { return; }

  if (u.origin !== location.origin && POPUP_SINKHOLE_RX.test(u.href)) {
    e.respondWith(new Response('', { status: 204 }));
    return;
  }

  if (u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/play') || u.pathname.startsWith('/_next/')) return;

  const isDoc = req.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  if (isDoc) {
    // CRITICAL FIX: Never wrap a navigate Request with new Request(req, init) — throws TypeError in WebKit/Chromium!
    e.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
        .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});

async function getLastSeenTs() {
  try {
    const c = await caches.open(SEEN_CACHE);
    const r = await c.match('/__last_seen_bc');
    if (r) return Number(await r.text()) || 0;
  } catch {}
  return 0;
}

async function setLastSeenTs(ts) {
  try {
    const c = await caches.open(SEEN_CACHE);
    await c.put('/__last_seen_bc', new Response(String(ts)));
  } catch {}
}

// Safe OS Notification Shade dispatcher (auto-falls back cleanly on iOS Safari if actions/image unsupported)
async function showSafeNotification(title, m, tagId) {
  const safeTitle = title || 'HANNUTV Alert';
  const safeBody = (m && (m.body || m.message)) || 'New update on HANNUTV!';
  const safeUrl = (m && (m.url || m.link)) || './index.html';
  const richOpts = {
    body: safeBody,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: tagId || ('hannutv-bc-' + Date.now()),
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [200, 100, 200],
    actions: [{ action: 'open', title: (m && m.buttonText) || 'Watch Now' }],
    data: { url: safeUrl }
  };
  if (m && m.image && /^https?:\/\//i.test(m.image)) richOpts.image = m.image;
  try {
    await self.registration.showNotification(safeTitle, richOpts);
  } catch {
    try {
      await self.registration.showNotification(safeTitle, {
        body: safeBody,
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: tagId || ('hannutv-bc-' + Date.now()),
        data: { url: safeUrl }
      });
    } catch {}
  }
}

async function checkFirebaseBroadcastsInBg() {
  try {
    const res = await fetch(FIREBASE_DB + '/broadcasts.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || typeof data !== 'object') return;
    const lastSeen = await getLastSeenTs();
    const cutoff = Date.now() - 48 * 3600 * 1000;
    const items = Object.keys(data)
      .map(k => Object.assign({ _k: k }, data[k]))
      .filter(m => {
        if (!m || (Number(m.time || m.id) || 0) < cutoff) return false;
        // Skip private single-UID pings and Android-APK/TV-only alerts in generic SW background sync
        if (m.targetUid && String(m.targetUid).trim()) return false;
        const t = String(m.target || 'all').toLowerCase();
        if (t === 'android' || t === 'tv') return false;
        return true;
      })
      .sort((a, b) => (Number(b.time || b.id) || 0) - (Number(a.time || a.id) || 0));
    if (!items.length) return;
    const newest = items[0];
    const ts = Number(newest.time || newest.id) || 0;
    if (ts > lastSeen) {
      await setLastSeenTs(ts);
      await showSafeNotification(newest.title || 'HANNUTV Alert', newest, 'hannutv-bc-' + ts);
    }
  } catch {}
}

self.addEventListener('periodicsync', e => {
  if (e.tag === 'hannutv-broadcast-check') e.waitUntil(checkFirebaseBroadcastsInBg());
});

self.addEventListener('push', e => {
  let payload = { title: 'HANNUTV', body: 'New release available!', url: './index.html' };
  try { if (e.data) payload = Object.assign(payload, e.data.json()); } catch {
    try { if (e.data) payload.body = e.data.text(); } catch {}
  }
  e.waitUntil(showSafeNotification(payload.title || 'HANNUTV', payload, 'hannutv-push-' + Date.now()));
});

self.addEventListener('message', e => {
  if (!e.data) return;
  if (e.data.type === 'SHOW_NOTIF') {
    const m = e.data.payload || {};
    const ts = Number(m.time || m.id) || Date.now();
    e.waitUntil(setLastSeenTs(ts).then(() => showSafeNotification(m.title || 'HANNUTV Alert', m, 'hannutv-bc-' + ts)));
  } else if (e.data.type === 'CHECK_BG') {
    e.waitUntil(checkFirebaseBroadcastsInBg());
  }
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const targetUrl = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if ('focus' in client) {
          client.focus();
          if (targetUrl.startsWith('http') && client.navigate) client.navigate(targetUrl).catch(() => {});
          return;
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
