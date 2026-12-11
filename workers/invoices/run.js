// Facturation hebdomadaire automatique (tâche planifiée du service Cloudflare « speed-security », offre gratuite).
// Fonctionne par petites étapes, à chaque passage (toutes les 2 minutes) et seulement s'il y a du travail :
//  1. ACCUMULATION : lit une seule fois chaque commande terminée (jamais l'historique), par pages de 150, avec un curseur
//     (heure de fin + identifiant) enregistré dans la MÊME opération que les brouillons par restaurant et par semaine
//     (« invdraft ») : une coupure du serveur reprend exactement où elle s'était arrêtée, rien n'est perdu ni compté deux fois.
//     Les commandes sont lues avec 2 h de décalage (synchronisation tardive d'un téléphone hors ligne).
//  2. CLÔTURE : quand le curseur a dépassé la fin d'une semaine, crée une facture « en attente de validation » par restaurant
//     (15 par passage), avec le solde antérieur sur la 1re facture du restaurant (repère « invprev », une seule fois).
//  3. ANCIENS SOLDES (une seule fois) : restaurants sans commande mais avec un solde Speed → facture « solde antérieur ».
// Il n'écrit QUE inv, invlog, invprev, invdraft et l'état (invgen/state) : jamais les commandes, soldes ni paiements.
// Offre gratuite : au plus ~12 requêtes vers Firebase par passage ; quand il n'y a rien à faire, une seule lecture
// de l'état toutes les 15 minutes (mémoire du service).
import { computeInvoice, weekStart, invId, rateFn, prevOf, sellerOf, DAY } from '../../js/invcalc.js';
import { gtoken, PROJECT } from '../security/core.js';
import { enc, dec } from '../push/push.js';
import { PLD } from '../../js/places.js';
const PN = Object.fromEntries(PLD.map(([id, fr, ar]) => [id, fr + ' · ' + ar]));
export const LAG = 2 * 36e5, STEP = 30 * 60e3, PAGE = 150, FPAGE = 15, PREVMAX = 4, SCAN = 4, IDLE = 15 * 60e3;
const MEM = { next: 0 };
export const resetMem = () => { MEM.next = 0; };

// ---------- accès Firestore (REST) : cartes et listes complètes ----------
export function restIO(env, f) {
  const base = env.FS_BASE || `https://firestore.googleapis.com/v1/projects/${env.PROJECT || PROJECT}/databases/(default)/documents`, root = base.replace(/^https?:\/\/[^/]+\/v1\//, '');
  const H = async () => ({ Authorization: 'Bearer ' + await gtoken(env, f), 'Content-Type': 'application/json' });
  const pathOf = n => n.slice(n.indexOf('/documents/') + 11);
  const docOf = d => ({ id: d.name.split('/').pop(), _path: pathOf(d.name), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)])) });
  const OPS = { '==': 'EQUAL', '>': 'GREATER_THAN', '>=': 'GREATER_THAN_OR_EQUAL', '<': 'LESS_THAN', 'array-contains': 'ARRAY_CONTAINS' };
  return {
    async get(p) { const r = await f(`${base}/${p}`, { headers: await H() }); if (r.status === 404) return null; if (!r.ok) throw new Error('lecture ' + r.status); return docOf(await r.json()); },
    async getAll(paths) {
      if (!paths.length) return {};
      const r = await f(base + ':batchGet', { method: 'POST', headers: await H(), body: JSON.stringify({ documents: paths.map(p => `${root}/${p}`) }) });
      if (!r.ok) throw new Error('lecture groupée ' + r.status); const out = {};
      for (const x of await r.json()) { if (x.found) out[pathOf(x.found.name)] = docOf(x.found); else if (x.missing) out[pathOf(x.missing)] = null; }
      return out;
    },
    // q : { coll, where: [[champ, op, valeur]], order: [champ…, '__name__'], after: [valeurs…], limit }
    async query(q) {
      const W = (q.where || []).map(([fp, op, v]) => ({ fieldFilter: { field: { fieldPath: fp }, op: OPS[op], value: enc(v) } }));
      const sq = { from: [{ collectionId: q.coll }], limit: q.limit || 100,
        ...(W.length ? { where: W.length === 1 ? W[0] : { compositeFilter: { op: 'AND', filters: W } } } : {}),
        ...(q.order ? { orderBy: q.order.map(fp => ({ field: { fieldPath: fp }, direction: 'ASCENDING' })) } : {}),
        ...(q.after ? { startAt: { values: q.after.map((v, i) => q.order[i] === '__name__' ? { referenceValue: `${root}/${q.coll}/${v}` } : enc(v)), before: false } } : {}) };
      const r = await f(base + ':runQuery', { method: 'POST', headers: await H(), body: JSON.stringify({ structuredQuery: sq }) });
      if (!r.ok) throw new Error('requête ' + q.coll + ' ' + r.status);
      return (await r.json()).filter(x => x.document).map(x => docOf(x.document));
    },
    // écritures atomiques (tout ou rien) ; pre : { exists: false } ; mask : champs mis à jour (fusion)
    async commit(W) {
      const r = await f(base.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: await H(), body: JSON.stringify({ writes: W.map(w => ({
        update: { name: `${root}/${w.path}`, fields: Object.fromEntries(Object.entries(w.data).map(([k, v]) => [k, enc(v)])) },
        ...(w.mask ? { updateMask: { fieldPaths: w.mask } } : {}), ...(w.pre ? { currentDocument: w.pre } : {}) })) }) });
      if (!r.ok) throw Object.assign(new Error('écriture refusée ' + r.status), { status: r.status });
    } };
}
const fq = s => '`' + String(s).replace(/[`\\]/g, '') + '`';

export async function runInvoices(env, deps = {}) {
  const f = deps.fetch || fetch, now = deps.now || Date.now(), io = deps.io || restIO(env, f);
  if (!deps.force && MEM.next > now) return { idle: true };
  const st0 = await io.get('invgen/state');
  // premier démarrage : la semaine en cours est la première facturée (factures le lundi suivant)
  const st = st0 ? { ...st0 } : { cur: weekStart(now), curId: '', fin: weekStart(now) - 7 * DAY, fcur: '', scan: false, scur: null };
  const until = now - LAG, wkF = st.fin + 7 * DAY;
  const save = (extra = []) => io.commit([...extra, { path: 'invgen/state', data: { cur: st.cur, curId: st.curId || '', fin: st.fin, fcur: st.fcur || '', scan: !!st.scan, scur: st.scur || null, at: now } }]);

  // ---- 1. accumulation des commandes terminées (une seule lecture par commande) ----
  // lecture par tranches d'au moins 30 minutes (≈ 48 petites lectures par jour), sans attendre s'il reste des pages
  if (st.cur < until && (until - st.cur >= STEP || st.curId)) {
    const rows = await io.query({ coll: 'orders', where: [['doneAt', '>=', st.cur], ['doneAt', '<', until]], order: ['doneAt', '__name__'], ...(st.curId ? { after: [st.cur, st.curId] } : {}), limit: PAGE });
    const by = {};
    rows.filter(o => o.status === 3 && o.rid && !String(o.rid).startsWith('sample') && typeof o.doneAt === 'number').forEach(o => {
      const k = weekStart(o.doneAt) + '_' + o.rid; (by[k] = by[k] || { wk: weekStart(o.doneAt), rid: o.rid, o: {} }).o[o.id] =
        { sub: +o.sub || 0, paid: o.paid || '', src: o.src || '', no: String(o.no || ''), doneAt: o.doneAt, createdAt: o.createdAt || o.doneAt, status: 3 }; });
    const W = Object.entries(by).map(([k, d]) => ({ path: 'invdraft/' + k, data: d, mask: ['wk', 'rid', ...Object.keys(d.o).map(id => 'o.' + fq(id))] }));
    if (rows.length < PAGE) { st.cur = until; st.curId = ''; } else { const z = rows[rows.length - 1]; st.cur = z.doneAt; st.curId = z.id; }
    await save(W);
    return { step: 'accumulate', orders: rows.length, drafts: W.length };
  }
  // ---- 2. clôture d'une semaine dès que toutes ses commandes ont été lues ----
  if (wkF + 7 * DAY <= st.cur && wkF < weekStart(now)) {
    if (st.fcur !== '#scan') {
      const drafts = await io.query({ coll: 'invdraft', where: [['wk', '==', wkF]], order: ['__name__'], ...(st.fcur ? { after: [st.fcur] } : {}), limit: FPAGE });
      const res = await closeWeek(io, now, wkF, drafts.map(d => ({ rid: d.rid, key: d.id, orders: Object.entries(d.o || {}).map(([id, o]) => ({ id, rid: d.rid, ...o })) })));
      if (res.done < drafts.length || drafts.length === FPAGE) st.fcur = res.lastKey;
      else if (!st.scan) st.fcur = '#scan';
      else { st.fcur = ''; st.fin = wkF; }
      await save(res.writes);
      return { step: 'close', wk: wkF, made: res.made, skip: res.skip };
    }
    // ---- 3. anciens soldes des restaurants sans commande cette semaine (une seule fois) ----
    const W = await io.query({ coll: 'wallets', where: [['bal', '>', 0]], order: ['bal', '__name__'], ...(Array.isArray(st.scur) ? { after: st.scur } : {}), limit: SCAN });
    const res = await closeWeek(io, now, wkF, W.map(w => ({ rid: w.id, key: w.id, orders: [], onlyResto: true })));
    if (res.done < W.length) { const z = W[res.done - 1]; st.scur = z ? [z.bal, z.id] : st.scur; }
    else if (W.length < SCAN) { st.scan = true; st.fcur = ''; st.scur = null; st.fin = wkF; }
    else { const z = W[W.length - 1]; st.scur = [z.bal, z.id]; }
    await save(res.writes);
    return { step: 'scan', wk: wkF, made: res.made };
  }
  MEM.next = now + IDLE;
  return { idle: true, cur: st.cur, fin: st.fin };
}

// factures d'une page de restaurants : une seule opération atomique avec l'état (tout ou rien)
async function closeWeek(io, now, wk, list) {
  const rids = list.map(x => x.rid);
  const P = [...new Set(['config/tarifs', 'config/billing', ...rids.flatMap(r => ['restos/' + r, 'private/' + r, 'invprev/' + r, 'wallets/' + r, 'inv/' + invId(wk, r)])])];
  const D = await io.getAll(P), log = await io.query({ coll: 'commlog', limit: 500 });
  const tarifs = D['config/tarifs'] || {}, bill = D['config/billing'] || {}, seller = sellerOf(bill), logo = bill.logo || '';
  const writes = []; let made = 0, skip = 0, done = 0, prevN = 0, lastKey = '';
  for (const x of list) {
    const rid = x.rid, id = invId(wk, rid), resto = D['restos/' + rid], bal = +((D['wallets/' + rid] || {}).bal || 0);
    const needPrev = !!resto && !D['invprev/' + rid] && bal > 0 && !D['inv/' + id];
    if (needPrev && prevN >= PREVMAX) break;   // limite de requêtes par passage : la suite au prochain passage
    done++; lastKey = x.key;
    if ((x.onlyResto && !resto) || String(rid).startsWith('sample')) continue;
    if (D['inv/' + id]) { skip++; continue; }
    let prevC = 0; if (needPrev) { prevN++; prevC = prevOf(bal, await claimedSince(io, rid, wk)); }
    const pv = (D['private/' + rid] || {}).resto || {}, r = resto || {};
    const c = computeInvoice({ rid, wk, orders: x.orders, rateAt: rateFn(rid, r, tarifs, log), resto: r, prevC });
    if (!c.n && !c.prevC) continue;
    const buyer = { name: r.name || pv.rn || '', owner: [pv.fn, pv.ln].filter(Boolean).join(' ') || r.owner || '', zone: PN[r.at] || r.at || '', ph: pv.ph || '' };
    writes.push({ path: 'inv/' + id, data: { ...c, id, seller, logo, buyer, status: 'pending', pub: false, rev: 1, at: now, upd: now, gen: 'auto' }, pre: { exists: false } },
      { path: 'invlog/' + id + '_1', data: { inv: id, no: c.no, rid, rev: 1, act: 'gen', from: '', to: 'pending', by: 'speed-auto', byName: 'Speed (automatique)', at: now, netC: c.netC }, pre: { exists: false } });
    if (c.prevC) writes.push({ path: 'invprev/' + rid, data: { inv: id, prevC: c.prevC, at: now }, pre: { exists: false } });
    made++;
  }
  return { writes, made, skip, done, lastKey };
}
// parts déjà reçues sur le solde pour des commandes terminées depuis le début de la semaine facturée
export async function claimedSince(io, rid, wk) {
  const T = await io.query({ coll: 'tx', where: [['to', 'array-contains', rid]], limit: 1000 });
  const got = T.filter(t => t.cl && t.cl[rid] && t.sh && t.sh[rid] != null && (t.at || 0) >= wk - 2 * DAY);
  const O = await io.getAll(got.map(t => 'orders/' + (t.oid || t.id)));
  return got.reduce((a, t) => { const o = O['orders/' + (t.oid || t.id)]; return a + (o && (o.doneAt || 0) >= wk ? +t.sh[rid] : 0); }, 0);
}
