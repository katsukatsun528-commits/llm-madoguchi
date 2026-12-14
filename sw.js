// LLM窓口 v0.1.1 (2026-12-14)
// オフライン用：キャッシュ優先で開き、ネットにつながっていれば裏で新しい版に更新します。
// 更新した版は、アプリを2回開くと反映されます。
const VERSION = '0.1.1';
const CACHE = 'llm-madoguchi-v' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.indexOf('llm-madoguchi-') === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const net = fetch(req)
        .then((r) => {
          if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return r;
        })
        .catch(() => null);
      if (cached) return cached;
      return net.then((r) => r || caches.match('./index.html'));
    })
  );
});
