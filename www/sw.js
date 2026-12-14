// FindTrack · service worker: hace que la versión web (iPhone) abra sin internet.
// Red primero y, si no hay conexión, la copia guardada. Sube la versión V cuando cambie la lista de archivos.
// En la app de Android no se usa (app.js lo desactiva ahí).
const V = 'findtrack-v3';
const FILES = ['./', 'index.html', 'styles.css', 'animations.css', 'version.js', 'novedades.js', 'core.js', 'i18n.js', 'animations.js', 'sounds.js', 'notify.js', 'copias.js', 'app.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request)
    .then(r => { if (r.ok) { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
