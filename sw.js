// Arena Store — service worker (app instalável + abre sem internet)
// Ao publicar uma versão nova do site, troque o número abaixo (v2 → v3...).
const CACHE = 'arena-v2';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './css/base.css', './css/extra.css',
  './js/config.js', './js/vendor/supabase.js', './js/data.js', './js/app.js',
  './icons/logo.png', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Páginas: internet primeiro (pega novidades), cache se estiver offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => put('./index.html', r)).catch(() => caches.match('./index.html')));
    return;
  }
  // Arquivos do próprio site: mostra do cache na hora e atualiza por trás
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => put(req, r)).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Fotos/vídeos do Supabase e fontes: cache primeiro (os endereços nunca mudam)
  if (url.pathname.includes('/storage/v1/object/public/') || url.host.endsWith('fonts.gstatic.com') || url.host.endsWith('fonts.googleapis.com')) {
    if (req.headers.get('range')) return; // vídeo em streaming: direto da rede
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => put(req, r))));
  }
  // Banco de dados, login e analytics: sempre direto da internet
});
