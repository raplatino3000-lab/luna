// Luna: guarda la app en el teléfono para abrirla sin internet.
const CACHE = 'luna-v1';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'api.anthropic.com') return; // la IA siempre en línea
  // Primero la red (para recibir mejoras), si no hay internet, lo guardado.
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok && (url.origin === location.origin || url.hostname.endsWith('fonts.gstatic.com') || url.hostname.endsWith('fonts.googleapis.com') || url.hostname === 'cdn.jsdelivr.net')) {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(req, copia));
      }
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
