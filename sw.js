const CACHE = 'camquyt-v7';
const FILES = ["./", "cam-khoc.png", "cam.png", "chu.png", "game.js", "gfx.js", "icon-192.png", "icon-512.png", "img/magnet.png", "img/med.png", "img/owner.png", "img/pate.png", "img/robot.png", "img/slipper.png", "img/soup.png", "img/toilet.png", "index.html", "manifest.json", "outfits.js", "profiles.js", "quyt-khoc.png", "quyt.png", "scenes.js", "shop.js", "skills.js", "style.css", "ui.css", "ui.js"];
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
