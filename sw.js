// Service worker : garde l'appli disponible hors connexion (pas les cartes ni les données).
const V = 'osgo-__V__';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // cartes, Firebase, itinéraires : toujours en ligne
  const keep = r => { if (r && r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; };
  // fichiers versionnés (?v=…), bibliothèques, polices, sons, icônes : depuis le téléphone tout de suite (réseau lent en Syrie)
  if (u.searchParams.has('v') || /\/(vendor|fonts|sounds|icons|img)\//.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(keep)));
    return;
  }
  // page : la dernière version si le réseau répond en moins de 4 s, sinon la copie gardée (mise à jour en arrière-plan)
  const net = fetch(e.request, { cache: 'no-cache' }).then(keep);
  e.respondWith(Promise.race([net, new Promise(r => setTimeout(r, 4000))]).then(r => r || caches.match(e.request).then(c => c || net)).catch(() => caches.match(e.request)));
});
