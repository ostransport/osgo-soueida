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

// Notifications push (Firebase Cloud Messaging) : affichées même quand l'appli est fermée ; un appui ouvre la bonne appli
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { notification: { title: 'Speed', body: e.data ? e.data.text() : '' } }; }
  const n = d.notification || {}, data = d.data || {};
  if (!n.title && !n.body) return;
  // appel Speed Connect : reste affiché jusqu'à la réponse et vibre longuement ; « appel manqué » remplace la même notification
  const call = data.kind === 'call', tag = (data.kind === 'call' || data.kind === 'call_miss' ? 'call' : data.kind || '') + (data.id || '');
  e.waitUntil(self.registration.showNotification(n.title || 'Speed', { body: n.body || '', icon: n.icon || 'icons/icon-192.png', badge: 'icons/icon-192.png', tag, renotify: call, requireInteraction: call,
    data: { url: (d.fcmOptions && d.fcmOptions.link) || data.url || './' }, vibrate: call ? [600, 300, 600, 300, 600, 300, 600, 300, 600] : [200, 100, 200] }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || './', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { for (const c of L) if (c.url.startsWith(self.location.origin)) { c.focus(); return c.navigate ? c.navigate(url).catch(() => {}) : null; } return self.clients.openWindow(url); }));
});
