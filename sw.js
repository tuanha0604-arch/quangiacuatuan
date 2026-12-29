// Giữ sẵn vỏ app để mở nhanh và mở được khi mất mạng.
// Có mạng thì luôn lấy index.html mới nhất từ GitHub. Không bao giờ lưu dữ liệu từ Apps Script.
const TEN = 'qlcn-v2';
const VO = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(TEN).then(c => c.addAll(VO)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('qlcn-') && k !== TEN).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;
  const luu = r => { if (r.ok) { const b = r.clone(); caches.open(TEN).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, b)); } return r; };
  if (e.request.mode === 'navigate') {
    const mang = fetch(e.request).then(luu);
    const cham = new Promise(ok => setTimeout(() => caches.match('./').then(ok), 4000));
    e.respondWith(Promise.race([mang, cham.then(r => r || mang)]).catch(() => caches.match('./')));
    e.waitUntil(mang.catch(() => {}));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(luu)));
  }
});
