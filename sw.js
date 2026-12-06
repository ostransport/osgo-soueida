// Service worker : garde l'appli disponible hors connexion (pas les cartes ni les données).
const V = 'osgo-v7';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/config.js', 'js/store.js', 'js/maps.js', 'js/places.js', 'js/i18n.js', 'js/account.js', 'js/camera.js', 'js/home-i18n.js', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // cartes, Firebase, itinéraires : toujours en ligne
  // toujours vérifier la dernière version auprès du serveur (évite les anciennes versions en mémoire)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
