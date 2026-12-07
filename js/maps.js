// Cartes réelles (Leaflet + OpenStreetMap) et calcul d'itinéraire (OSRM).
import { TILES, ROUTER, START } from './config.js?v=__V__';
/* global L */

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Fond de carte : « nuit » (style Apple Plans : vert-bleu foncé, routes claires) par défaut, satellite, ou plan clair
const STY = ['night', 'sat', 'plan'];
let STYLE = 'night'; try { const v = localStorage.getItem('osgo-map'); if (STY.includes(v)) STYLE = v; } catch (e) {}
export function baseLayers(m) {
  const E = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  const L3 = {
    night: L.layerGroup([
      L.tileLayer(E + 'Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16, className: 'tl-night', attribution: '© Esri' }),
      L.tileLayer(E + 'Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16 })]),
    sat: L.layerGroup([
      L.tileLayer(E + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 18, attribution: 'Imagery © Esri' }),
      L.tileLayer(E + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 18 })]),
    plan: L.tileLayer(TILES.url, { maxZoom: TILES.maxZoom, attribution: TILES.attribution })
  };
  L3[STYLE].addTo(m); m.getContainer().dataset.sty = STYLE;
  const ICO = { night: '🌙', sat: '🛰️', plan: '🗺️' };
  const C = L.Control.extend({ options: { position: 'bottomleft' }, onAdd() {
    const b = L.DomUtil.create('button', 'mapsw'); b.type = 'button'; b.title = 'Nuit / Satellite / Plan';
    const nx = () => STY[(STY.indexOf(STYLE) + 1) % STY.length]; b.textContent = ICO[nx()];
    L.DomEvent.disableClickPropagation(b);
    b.onclick = () => { m.removeLayer(L3[STYLE]); STYLE = nx(); try { localStorage.setItem('osgo-map', STYLE); } catch (e) {} L3[STYLE].addTo(m); m.getContainer().dataset.sty = STYLE; b.textContent = ICO[nx()]; };
    return b; } });
  new C().addTo(m);
}
export function makeMap(el) {
  const m = L.map(el, { zoomControl: false, attributionControl: false }).setView([START.lat, START.lon], START.zoom);
  baseLayers(m);
  const layer = L.layerGroup().addTo(m);
  return { m, layer, key: '' };
}

const icon = (cls, html, w = 0, h = 0) => L.divIcon({ className: 'mk ' + cls, html, iconSize: [w, h], iconAnchor: [w / 2, h] });
export const meIcon = () => L.divIcon({ className: 'mk me', html: '<i></i>', iconSize: [22, 22], iconAnchor: [11, 11] });
export const carIcon = () => L.divIcon({ className: 'mk car', html: '<svg viewBox="0 0 24 24"><path d="M5 16h14l-2-6H7z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg>', iconSize: [34, 34], iconAnchor: [17, 17] });
export const placeIcon = (label, kind) => icon('pl ' + kind, `<b>${esc(label)}</b><em></em>`, 0, 0);
export const pinIcon = (label, sel) => icon('pin' + (sel ? ' sel' : ''), `<b>${esc(label)}</b><em></em>`, 0, 0);

/**
 * Dessine une scène sur une carte.
 * s = { from:{lat,lon,label}, to:{...}, route:[[lat,lon]...], me:{lat,lon}, car:{lat,lon}, pins:[{id,lat,lon,label,sel}], dots:[{lat,lon}], fitPad:[t,r,b,l], onPin }
 * key : si identique à l'appel précédent, la vue n'est pas recadrée (le chauffeur peut déplacer la carte).
 */
export function draw(map, s, key) {
  const { m, layer } = map;
  layer.clearLayers();
  const pts = [];
  if (s.route && s.route.length > 1) {
    L.polyline(s.route, { color: '#0b0b0b', weight: 9, opacity: .55 }).addTo(layer);
    L.polyline(s.route, { color: '#00c2ff', weight: 5 }).addTo(layer);
    s.route.forEach(p => pts.push(p));
  }
  (s.dots || []).forEach(d => L.circleMarker([d.lat, d.lon], { radius: 6, color: '#0b0b0b', weight: 2, fillColor: '#00c2ff', fillOpacity: 1 }).addTo(layer));
  // restaurants et zones de demande : halo jaune (calme) → orange → rouge (beaucoup de commandes)
  (s.heat || []).forEach(h => {
    const c = ['#f5c400', '#ff8a00', '#ff3b1f'][h.lvl] || '#f5c400';
    // halo en pixels : même taille à tous les zooms (ne recouvre pas toute la ville en zoom proche)
    [[h.lvl === 2 ? 46 : h.lvl === 1 ? 38 : 28, .18], [h.lvl === 2 ? 28 : h.lvl === 1 ? 22 : 17, .28]].forEach(([r, o]) => L.circleMarker([h.lat, h.lon], { radius: r, stroke: false, fillColor: c, fillOpacity: o, interactive: false }).addTo(layer));
    const mk = L.marker([h.lat, h.lon], { icon: L.divIcon({ className: 'mk rst l' + h.lvl, html: `<i style="background:${c}"><svg viewBox="0 0 24 24"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M9 3v6M17 21V3c-2 1-3 4-3 7h3"/></svg></i>${h.label ? `<b>${String(h.label).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x])}</b>` : ''}`, iconSize: [30, 30], iconAnchor: [15, 15] }), zIndexOffset: 100 + h.lvl * 10 }).addTo(layer);
    if (s.onHeat) mk.on('click', () => s.onHeat(h));
    if (s.fitHeat) pts.push([h.lat, h.lon]);
  });
  // étapes numérotées : restaurants en bleu, clients en vert
  (s.stops || []).forEach(p => { L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'mk stp ' + p.kind, html: `${p.label ? `<b>${esc(p.label)}</b>` : ''}<i>${p.kind === 'r' && !p.n ? '<svg viewBox="0 0 24 24"><path d="M4 10h16l-1-5H5zM5 10v9h14v-9M10 19v-5h4v5"/></svg>' : esc(p.n)}</i>`, iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 600 }).addTo(layer); pts.push([p.lat, p.lon]); });
  if (s.from) { L.marker([s.from.lat, s.from.lon], { icon: placeIcon(s.from.label, 'a') }).addTo(layer); pts.push([s.from.lat, s.from.lon]); }
  if (s.to) { L.marker([s.to.lat, s.to.lon], { icon: placeIcon(s.to.label, 'b') }).addTo(layer); pts.push([s.to.lat, s.to.lon]); }
  (s.pins || []).forEach(p => {
    const mk = L.marker([p.lat, p.lon], { icon: pinIcon(p.label, p.sel), zIndexOffset: p.sel ? 500 : 0 }).addTo(layer);
    if (s.onPin) mk.on('click', () => s.onPin(p.id));
    if (s.fitPins) pts.push([p.lat, p.lon]);
  });
  if (s.car) { L.marker([s.car.lat, s.car.lon], { icon: carIcon(), zIndexOffset: 800 }).addTo(layer); pts.push([s.car.lat, s.car.lon]); }
  if (s.me) { L.marker([s.me.lat, s.me.lon], { icon: meIcon(), zIndexOffset: 900 }).addTo(layer); pts.push([s.me.lat, s.me.lon]); }
  m.invalidateSize();
  if (key !== map.key) {
    map.key = key;
    const [t, r, b, l] = s.fitPad || [40, 40, 40, 40];
    if (pts.length > 1) m.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [l, t], paddingBottomRight: [r, b], maxZoom: 15 });
    else if (pts.length === 1) m.setView(pts[0], s.zoom || 13);
  }
  setTimeout(() => m.invalidateSize(), 0);
}

// ---- Itinéraire par la route (OSRM), avec cache ----
const cache = new Map();
export function haversine(a, b) {
  const r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
/** Retourne tout de suite {km, min, line, real}; si la route réelle n'est pas encore connue, la demande et appelle onReady. */
export function route(a, b, onReady) {
  const k = [a.lat, a.lon, b.lat, b.lon].map(v => (+v).toFixed(4)).join(',');
  const c = cache.get(k);
  if (c && c.km != null) return c;
  const est = haversine(a, b) * 1.3 + 0.3;
  const guess = { km: est, min: Math.round(4 + est * 1.6), line: [[a.lat, a.lon], [b.lat, b.lon]], real: false };
  if (!c) {
    cache.set(k, { pending: true });
    fetch(`${ROUTER}${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson`)
      .then(r => r.json())
      .then(j => {
        const rt = j.routes && j.routes[0];
        if (!rt) throw 0;
        cache.set(k, { km: rt.distance / 1000, min: Math.round(rt.duration / 60), line: rt.geometry.coordinates.map(([x, y]) => [y, x]), real: true });
        onReady && onReady();
      })
      .catch(() => cache.set(k, guess));
  }
  return guess;
}

// Navigation dans l'appli : itinéraire détaillé (OSRM) avec les manœuvres
export async function navRoute(a, b) {
  const r = await fetch(`${ROUTER}${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson&steps=true`);
  const j = await r.json(), rt = j.routes && j.routes[0]; if (!rt) throw new Error('no-route');
  const steps = (rt.legs[0] && rt.legs[0].steps || []).map(st => ({ lat: st.maneuver.location[1], lon: st.maneuver.location[0], type: st.maneuver.type, mod: st.maneuver.modifier || '', exit: st.maneuver.exit || 0, name: st.name || '', dist: st.distance }));
  return { line: rt.geometry.coordinates.map(([x, y]) => [y, x]), km: rt.distance / 1000, min: Math.round(rt.duration / 60), steps };
}
