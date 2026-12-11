// Facturation automatique : scénarios complets avec une base simulée en mémoire (même interface que Firestore REST) :
// coupures du serveur, reprises, anciens soldes, restaurants sans commande, changement de commission en cours de semaine,
// pas de double facture, limites de requêtes par passage. Lancé sans émulateur (rapide) ; le test « invoices_flow » refait
// l'essentiel contre le vrai émulateur Firestore.
import { runInvoices, resetMem, LAG, PAGE } from '../workers/invoices/run.js';
import { weekStart, DAY, invId } from '../js/invcalc.js';
let pass = 0, fail = 0; const t = (n, ok, x = '') => { ok ? pass++ : fail++; console.log(ok ? '✓' : '✗', n, ok ? '' : JSON.stringify(x).slice(0, 400)); };

export function memIO(seed = {}) {
  const db = JSON.parse(JSON.stringify(seed)); let calls = 0, failNext = 0;
  const C = c => (db[c] = db[c] || {}), split = p => { const i = p.indexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
  const doc = (c, id) => db[c] && db[c][id] ? { id, _path: c + '/' + id, ...JSON.parse(JSON.stringify(db[c][id])) } : null;
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  return { db, stats: () => calls, failCommits: n => { failNext = n; },
    async get(p) { calls++; const [c, id] = split(p); return doc(c, id); },
    async getAll(P) { calls++; return Object.fromEntries(P.map(p => { const [c, id] = split(p); return [p, doc(c, id)]; })); },
    async query(q) { calls++;
      let L = Object.keys(C(q.coll)).map(id => doc(q.coll, id)).filter(d => (q.where || []).every(([f, op, v]) => { const x = d[f];
        return op === '==' ? x === v : op === '>=' ? x >= v : op === '>' ? x > v : op === '<' ? x < v : op === 'array-contains' ? Array.isArray(x) && x.includes(v) : false; }));
      const O = q.order || []; L.sort((a, b) => { for (const f of O) { const r = f === '__name__' ? cmp(a.id, b.id) : cmp(a[f], b[f]); if (r) return r; } return 0; });
      if (q.after) L = L.filter(d => { for (let i = 0; i < O.length; i++) { const v = O[i] === '__name__' ? d.id : d[O[i]], r = cmp(v, q.after[i]); if (r) return r > 0; } return false; });
      return L.slice(0, q.limit || 100); },
    async commit(W) { calls++;
      if (failNext > 0) { failNext--; throw new Error('coupure simulée'); }
      for (const w of W) { const [c, id] = split(w.path); if (w.pre && w.pre.exists === false && C(c)[id]) throw new Error('existe déjà'); }
      for (const w of W) { const [c, id] = split(w.path);
        if (!w.mask) { C(c)[id] = JSON.parse(JSON.stringify(w.data)); continue; }
        const cur = C(c)[id] || {};
        for (const m of w.mask) { const parts = m.split('.').map(x => x.replace(/`/g, '')); let src = w.data, dst = cur;
          for (let i = 0; i < parts.length - 1; i++) { src = src[parts[i]]; dst = dst[parts[i]] = dst[parts[i]] || {}; }
          dst[parts[parts.length - 1]] = JSON.parse(JSON.stringify(src[parts[parts.length - 1]])); }
        C(c)[id] = cur; } } };
}
// fait tourner le service jusqu'à ce qu'il n'ait plus rien à faire (un passage = une étape)
async function drain(io, now, max = 200) { const R = []; for (let i = 0; i < max; i++) { resetMem(); const r = await runInvoices({}, { io, now, force: true }); R.push(r); if (r.idle) return R; } throw new Error('ne se termine pas'); }

const W0 = weekStart(Date.UTC(2026, 11, 9, 12)), W1 = W0 + 7 * DAY, W2 = W1 + 7 * DAY;   // W0 = semaine du déploiement
const ord = (id, rid, doneAt, sub, x = {}) => [id, { rid, status: 3, doneAt, createdAt: doneAt - 1800e3, sub, no: id, ...x }];
const seed = {
  config: { tarifs: { comm: 15, rcomm: 12 }, billing: { name: 'Speed SARL', tid: 'SY-123', logo: 'abc' } },
  restos: { R1: { name: 'Chez Sami', comm: 10, at: 'soueida-centre' }, R2: { name: 'Pizza Nour', at: 'shahba' }, R3: { name: 'Café vide' }, R4: { name: 'Sans rien' } },
  private: { R1: { role: 'resto', resto: { fn: 'Sami', ph: '0933' } } },
  wallets: { R1: { bal: 5000 }, R3: { bal: 1234 }, D1: { bal: 900 }, R4: { bal: 0 } },
  orders: Object.fromEntries([
    ord('a1', 'R1', W0 + 1 * DAY, 10), ord('a2', 'R1', W0 + 2 * DAY, 20, { paid: 'wallet' }), ord('a3', 'R1', W0 + 2 * DAY, 50, { status: -1 }),
    ord('a4', 'R1', W0 + 3 * DAY, 8, { src: 'store' }), ord('a5', 'R2', W0 + 3 * DAY, 40), ord('a6', 'sample9', W0 + 3 * DAY, 9),
    // R2 : commission générale passée de 12 % à 20 % le jeudi : commande avant → 12 %, après → 20 %
    ord('a7', 'R2', W0 + 4 * DAY, 40, { createdAt: W0 + 3.5 * DAY }), ord('a8', 'R2', W0 + 5 * DAY, 40, { createdAt: W0 + 4.5 * DAY }),
    ord('b1', 'R1', W1 + 1 * DAY, 30, { paid: 'wallet' }) ]),
  // parts déjà reçues : a2 (semaine facturée, 18,00) ; ancienne part x0 (avant, fait partie du solde antérieur 30,00)
  tx: { a2: { oid: 'a2', to: ['R1', 'D1'], sh: { R1: 1800, D1: 100 }, cl: { R1: true }, at: W0 + 2 * DAY - 3600e3 }, x0: { oid: 'x0', to: ['R1'], sh: { R1: 3000 }, cl: { R1: true }, at: W0 - 5 * DAY } },
  commlog: { c1: { k: 'rcomm', from: 12, v: 20, at: W0 + 4 * DAY, by: 'boss' } }
};
seed.orders.x0 = { rid: 'R1', status: 3, doneAt: W0 - 5 * DAY, createdAt: W0 - 5 * DAY, sub: 33, paid: 'wallet' };
seed.config.tarifs.rcomm = 20;   // valeur actuelle (après le changement)

// ---- déploiement en milieu de semaine W0, puis le temps passe ----
let io = memIO(seed);
let r = await drain(io, W0 + 3 * DAY);
t('first start: state created, current week is the first one billed', io.db.invgen.state.fin === W0 - 7 * DAY && io.db.invgen.state.cur === W0 + 3 * DAY - LAG, io.db.invgen.state);
t('nothing invoiced mid-week', !io.db.inv, io.db.inv);
// coupure du serveur pendant tout le lundi : rattrapage le mardi
io.failCommits(1); resetMem();
let threw = false; try { await runInvoices({}, { io, now: W1 + 1 * DAY, force: true }); } catch (e) { threw = true; }
t('connection cut during a step: nothing half-written', threw && io.db.invgen.state.cur === W0 + 3 * DAY - LAG && !io.db.inv);
r = await drain(io, W1 + 1 * DAY);
const I1 = io.db.inv[invId(W0, 'R1')], I2 = io.db.inv[invId(W0, 'R2')], I3 = io.db.inv[invId(W0, 'R3')];
t('after the interruption, invoices are created anyway (catch-up)', I1 && I2 && I3, Object.keys(io.db.inv || {}));
t('R1: own 10 % commission, cancelled order excluded, direct order without commission', I1.n === 3 && I1.salesC === 3000 && I1.commC === 300 && I1.directC === 800 && I1.walC === 1800 && I1.cashCommC === 100, I1);
t('R1: previous balance = balance − share already received this week (50,00 − 18,00)', I1.prevC === 3200 && I1.netC === 1800 + 3200 - 100, I1);
t('previous balance marker written once', io.db.invprev.R1.inv === invId(W0, 'R1') && io.db.invprev.R1.prevC === 3200);
t('R2: commission change mid-week applies only to later orders (12 % then 20 %)', I2.lines.map(l => l.rate).join() === '12,12,20' && I2.commC === 480 + 480 + 800 && JSON.stringify(I2.rates) === '[12,20]', I2.lines);
t('R3: restaurant without orders but with an old balance: previous-balance invoice', I3.n === 0 && I3.prevC === 1234 && I3.netC === 1234, I3);
t('R4 (no orders, no balance) and the driver wallet: no invoice', !io.db.inv[invId(W0, 'R4')] && !io.db.inv[invId(W0, 'D1')]);
t('sample restaurants ignored', !io.db.inv[invId(W0, 'sample9')]);
t('frozen Speed details and logo', I1.seller.name === 'Speed SARL' && I1.seller.tid === 'SY-123' && I1.logo === 'abc');
t('created awaiting validation, history line by the automatic service', I1.status === 'pending' && I1.pub === false && io.db.invlog[invId(W0, 'R1') + '_1'].by === 'speed-auto');
t('orders and balances never written', JSON.stringify(io.db.orders) === JSON.stringify(memIO(seed).db.orders) && JSON.stringify(io.db.wallets) === JSON.stringify(seed.wallets));
const n1 = Object.keys(io.db.inv).length;
// la semaine suivante : pas de nouveau solde antérieur, pas de doublon même si le repère d'état est perdu
r = await drain(io, W2 + 1 * DAY);
const J1 = io.db.inv[invId(W1, 'R1')];
t('next week: invoice without a second previous balance', J1 && J1.prevC === 0 && J1.walC === 2700 && J1.netC === 2700, J1);
t('next week: restaurants without orders get nothing more', !io.db.inv[invId(W1, 'R3')] && !io.db.inv[invId(W1, 'R2')]);
const n2 = Object.keys(io.db.inv).length;
delete io.db.invgen;   // état perdu (pire cas) : tout est relu, rien n'est recréé en double
io.db.inv[invId(W0, 'R1')].status = 'validated';
r = await drain(io, W2 + 2 * DAY);
t('state lost: no double invoice, validated invoice untouched', Object.keys(io.db.inv).length === n2 && io.db.inv[invId(W0, 'R1')].status === 'validated', Object.keys(io.db.inv));
// coûts : une semaine calme ne coûte presque rien
resetMem(); const c0 = io.stats(); await runInvoices({}, { io, now: W2 + 2 * DAY + 60e3 }); await runInvoices({}, { io, now: W2 + 2 * DAY + 120e3 });
t('nothing to do: one state read, then the service sleeps 15 min (0 read)', io.stats() - c0 === 1, io.stats() - c0);

// ---- volume : 1 000 restaurants × 30 commandes : pages de 300, au plus ~12 requêtes par passage ----
const big = { config: { tarifs: { comm: 15, rcomm: 12 } }, restos: {}, orders: {}, wallets: {} };
for (let i = 0; i < 1000; i++) { big.restos['r' + i] = { name: 'R' + i }; for (let k = 0; k < 30; k++) big.orders[`o${i}_${k}`] = { rid: 'r' + i, status: 3, doneAt: W0 + (k % 7) * DAY + i * 1000 + k, createdAt: W0 + (k % 7) * DAY, sub: 5, paid: k % 5 ? '' : 'wallet' }; }
for (let i = 0; i < 1000; i += 50) big.wallets['r' + i] = { bal: 100 };
io = memIO(big); io.db.invgen = { state: { cur: W0, curId: '', fin: W0 - 7 * DAY, fcur: '', scan: false, scur: null } };
// temps de calcul du service seul (hors base simulée) + coût du décodage JSON d'une vraie réponse Firestore
let ioT = 0; for (const k of ['get', 'getAll', 'query', 'commit']) { const f0 = io[k]; io[k] = async (...a) => { const t0 = performance.now(); const r = await f0(...a); const js = JSON.stringify(r || {}); ioT += performance.now() - t0; JSON.parse(js); JSON.parse(js); return r; }; }
let maxCalls = 0, steps = 0, maxCpu = 0;
for (let i = 0; i < 4000; i++) { resetMem(); const c = io.stats(); ioT = 0; const t0 = performance.now(); const x = await runInvoices({}, { io, now: W1 + DAY, force: true }); const cpu = performance.now() - t0 - ioT; steps++; maxCalls = Math.max(maxCalls, io.stats() - c); if (i > 3) maxCpu = Math.max(maxCpu, cpu); if (x.idle) break; }
const inv = Object.values(io.db.inv || {});
t('1 000 restaurants: 1 000 invoices, all orders counted once', inv.length === 1000 && inv.reduce((a, x) => a + x.n, 0) === 30000, inv.length);

t('requests per step stay within the free plan (≤ 12)', maxCalls <= 12, maxCalls);
console.log('   étapes :', steps, '· requêtes max par passage :', maxCalls, '· requêtes totales :', io.stats(), '· calcul max par passage :', maxCpu.toFixed(1), 'ms');
t('CPU per step well under the free 10 ms (measured on this machine)', maxCpu < 8, maxCpu);
console.log(`\n${pass} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
