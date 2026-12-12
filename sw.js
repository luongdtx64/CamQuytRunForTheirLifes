const CACHE = 'camquyt-v5';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'gfx.js', 'cam-khoc.png', 'quyt-khoc.png', 'manifest.json', 'icon-192.png', 'icon-512.png', 'cam.png', 'quyt.png', 'chu.png'];
self.addEventListener('install', e => {
  // thiếu file nào (vd chưa có ảnh) thì bỏ qua file đó
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));
  self.skipWaiting();
});
// Ưu tiên mạng, mất mạng thì lấy bản đã lưu
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
