// Facturation hebdomadaire automatique (tâche planifiée du service Cloudflare « speed-security », offre gratuite).
// Chaque lundi entre 00:15 et 06:00 (heure de Syrie) : crée UNE facture « en attente de validation » par restaurant
// ayant des commandes terminées la semaine précédente. Même calcul que Speed Admin et Speed Store (js/invcalc.js).
// Il n'écrit QUE les factures (inv), leur historique (invlog) et un repère (invgen) : jamais les commandes, soldes ni paiements.
// Pas de double facturation : chaque facture est créée avec la condition « n'existe pas encore » (sinon ignorée).
// Coût : 1 lecture du repère par passage dans la fenêtre du lundi (au plus ~170 par semaine) + une seule lecture des commandes de la semaine.
import { computeInvoice, weekStart, invId, rateOf, DAY, TZ } from '../../js/invcalc.js';
import { gtoken, PROJECT } from '../security/core.js';
import { enc, dec, rest } from '../push/push.js';
import { PLD } from '../../js/places.js';
const PN = Object.fromEntries(PLD.map(([id, fr, ar]) => [id, fr + ' · ' + ar]));

export const inWindow = now => { const d = new Date(now + TZ), m = d.getUTCHours() * 60 + d.getUTCMinutes(); return d.getUTCDay() === 1 && m >= 15 && m < 360; };
const SELLER0 = { name: 'Speed', addr: 'Soueïda, Syrie', ph: '', em: 'support@speedsweida.com', web: 'speedsweida.com', tid: '' };

export async function runInvoices(env, deps = {}) {
  const f = deps.fetch || fetch, now = deps.now || Date.now();
  if (!deps.force && !inWindow(now)) return { skipped: 'hors fenêtre' };
  // lecture / écriture avec cartes et listes complètes (lignes, coordonnées, ajustements)
  const R = rest(env, f), base = env.FS_BASE || `https://firestore.googleapis.com/v1/projects/${env.PROJECT || PROJECT}/databases/(default)/documents`, root = base.replace(/^https?:\/\/[^/]+\/v1\//, '');
  const H = { Authorization: 'Bearer ' + await gtoken(env, f), 'Content-Type': 'application/json' };
  const db = { get: async p => { const d = await R.get(p); return d ? { data: d } : null; },
    commit: async W => { const r = await f(base.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: H, body: JSON.stringify({ writes: W.map(w => ({ update: { name: `${root}/${w.path}`, fields: Object.fromEntries(Object.entries(w.data).map(([k, v]) => [k, enc(v)])) }, ...(w.pre ? { currentDocument: w.pre } : {}) })) }) });
      if (!r.ok) throw new Error('écriture refusée ' + r.status); } };
  const wk = weekStart(now) - 7 * DAY;
  if (await db.get('invgen/' + wk)) return { skipped: 'déjà fait', wk };
  // commandes terminées pendant la semaine (une seule requête, filtre sur la date de fin)
  const q = { structuredQuery: { from: [{ collectionId: 'orders' }], where: { compositeFilter: { op: 'AND', filters: [
    { fieldFilter: { field: { fieldPath: 'doneAt' }, op: 'GREATER_THAN_OR_EQUAL', value: enc(wk) } },
    { fieldFilter: { field: { fieldPath: 'doneAt' }, op: 'LESS_THAN', value: enc(wk + 7 * DAY) } }] } }, limit: 20000 } };
  const r = await f(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify(q) });
  if (!r.ok) throw new Error('lecture des commandes impossible ' + r.status);
  const orders = (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...Object.fromEntries(Object.entries(x.document.fields || {}).map(([k, v]) => [k, dec(v)])) }));
  const rids = [...new Set(orders.filter(o => o.status === 3 && o.rid && !String(o.rid).startsWith('sample')).map(o => o.rid))];
  const tarifs = ((await db.get('config/tarifs')) || {}).data || {}, seller = { ...SELLER0, ...(((await db.get('config/billing')) || {}).data || {}) };
  delete seller.at; delete seller.by;
  let made = 0, skip = 0;
  for (const rid of rids) {
    const resto = ((await db.get('restos/' + rid)) || {}).data || {}, pv = (((await db.get('private/' + rid)) || {}).data || {}).resto || {};
    const c = computeInvoice({ rid, wk, orders, rate: rateOf(rid, resto, tarifs), resto }); if (!c.n) continue;
    const id = invId(wk, rid), at = Date.now();
    const buyer = { name: resto.name || pv.rn || '', owner: [pv.fn, pv.ln].filter(Boolean).join(' ') || resto.owner || '', zone: PN[resto.at] || resto.at || '', ph: pv.ph || '' };
    try {
      await db.commit([{ path: 'inv/' + id, data: { ...c, id, seller, buyer, status: 'pending', pub: false, rev: 1, at, upd: at, gen: 'auto' }, pre: { exists: false } },
        { path: 'invlog/' + id + '_1', data: { inv: id, no: c.no, rid, rev: 1, act: 'gen', from: '', to: 'pending', by: 'speed-auto', byName: 'Speed (automatique)', at, netC: c.netC }, pre: { exists: false } }]);
      made++;
    } catch (e) { skip++; }   // déjà créée (par l'équipe ou un passage précédent) : jamais de doublon
  }
  await db.commit([{ path: 'invgen/' + wk, data: { wk, at: Date.now(), made, skip, restos: rids.length } }]);
  return { wk, made, skip };
}
