// 学び直しスタンプ帳：オフライン用。アプリを更新したら VERSION を変える
const VERSION = 'v1';
const CACHE = 'stamp-' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './icon.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('stamp-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// まず保存済みの画面をすぐ出し、裏で新しい版を取りに行く（フォントも一度読めば保存）
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
