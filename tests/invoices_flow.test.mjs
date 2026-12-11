// Facturation hebdomadaire automatique, contre l'émulateur Firestore (données fictives) : calcul exact, une seule facture
// par restaurant et par semaine, jamais d'écriture dans les commandes ni les soldes, fenêtre du lundi (heure de Syrie).
import { runInvoices, inWindow } from '../workers/invoices/run.js';
import { computeInvoice, weekStart, verify, NEXT } from '../js/invcalc.js';
const P = 'speed-inv', FS = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`, H = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
let pass = 0, fail = 0; const t = (n, ok, x = '') => { ok ? pass++ : fail++; console.log(ok ? '✓' : '✗', n, ok ? '' : JSON.stringify(x).slice(0, 300)); };
const enc = v => typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === 'number' ? { doubleValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } :
  v && typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } } : { stringValue: String(v) };
const put = (p, o) => fetch(`${FS}/${p}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)])) }) });
const get = async p => { const r = await fetch(`${FS}/${p}`, { headers: H }); return r.status === 404 ? null : (await r.json()).fields; };
const del = p => fetch(`${FS}/${p}`, { method: 'DELETE', headers: H });
const DAY = 864e5, ENV = { EMU: '1', FS_BASE: FS, PROJECT: P };

// ---- calcul pur ----
const WK = weekStart(Date.UTC(2026, 11, 2, 12)), d = WK + 2 * DAY;
const O = [{ id: 'a', rid: 'R', status: 3, doneAt: d, sub: 10 }, { id: 'b', rid: 'R', status: 3, doneAt: d, sub: 20, paid: 'wallet' }, { id: 'c', rid: 'R', status: -1, doneAt: d, sub: 50 },
  { id: 'e', rid: 'R', status: 3, doneAt: d, sub: 8, src: 'store' }, { id: 'f', rid: 'X', status: 3, doneAt: d, sub: 99 }, { id: 'g', rid: 'R', status: 3, doneAt: WK + 7 * DAY, sub: 5 }, { id: 'h', rid: 'R', status: 3, doneAt: d, sub: 0.1, paid: 'wallet' }];
const c = computeInvoice({ rid: 'R', wk: WK, orders: O, rate: 15 });
t('weekStart: Monday 00:00 Syria time', new Date(WK + 3 * 36e5).getUTCDay() === 1 && new Date(WK + 3 * 36e5).getUTCHours() === 0);
t('only completed orders of the week and of this restaurant', c.n === 4 && c.lines.map(l => l.oid).join() === 'a,b,e,h', c.lines);
t('sales exclude direct orders, commission 15 %', c.salesC === 3010 && c.commC === 150 + 300 + 2 && c.directC === 800, c);
t('cash / electronic split', c.cashC === 1800 && c.elecC === 2010, c);
t('net = restaurant share on balance − cash commission', c.walC === (2000 - 300) + (10 - 2) && c.cashCommC === 150 && c.netC === c.walC - c.cashCommC, c);
t('integer cents everywhere', ['salesC', 'commC', 'cashC', 'elecC', 'walC', 'cashCommC', 'netC'].every(k => Number.isInteger(c[k])));
const ca = computeInvoice({ rid: 'R', wk: WK, orders: O, rate: 15, adj: [{ amtC: -500, why: 'remb.' }, { amtC: 0, why: 'vide' }, { amtC: 1.5, why: 'pas entier' }] });
t('adjustments: only non-zero integer cents', ca.adjC === -500 && ca.adj.length === 1 && ca.netC === c.netC - 500, ca);
t('verify: no difference on a fresh calculation', verify(c, computeInvoice({ rid: 'R', wk: WK, orders: O, rate: 15 })).length === 0);
t('verify: a changed amount is reported', verify({ ...c, commC: 1 }, c).some(x => x.k === 'commC'));
t('verify: wrong formula is reported', verify({ ...c, netC: c.netC + 1 }, { ...c, netC: c.netC + 1 }).some(x => x.k === 'formule'));
t('statuses: a paid invoice is final', NEXT.paid.length === 0 && !NEXT.pending.includes('paid') && NEXT.due.includes('paid'));
// ---- fenêtre du lundi ----
const MON = weekStart(Date.now()) + 7 * DAY;
t('window: Monday 00:20 Syria', inWindow(MON + 20 * 60e3)); t('window: not Monday 07:00', !inWindow(MON + 7 * 36e5)); t('window: not Sunday 23:00', !inWindow(MON - 36e5));

// ---- service planifié contre l'émulateur ----
const now = MON + 30 * 60e3, wk = MON - 7 * DAY, at = wk + 3 * DAY;
await put('config/tarifs', { comm: 15, rcomm: 12 });
await put('restos/R1', { name: 'Chez Sami', comm: 10, at: 'soueida-centre' });
await put('restos/R2', { name: 'Pizza Nour', at: 'shahba' });
await put('private/R1', { role: 'resto', resto: { fn: 'Sami', ln: 'A', ph: '0933' } });
await put('orders/o1', { rid: 'R1', status: 3, doneAt: at, sub: 10, no: '1' });
await put('orders/o2', { rid: 'R1', status: 3, doneAt: at + 1, sub: 20, paid: 'wallet', no: '2' });
await put('orders/o3', { rid: 'R1', status: -1, doneAt: at + 2, sub: 50, no: '3' });
await put('orders/o4', { rid: 'R2', status: 3, doneAt: at + 3, sub: 40, no: '4' });
await put('orders/o5', { rid: 'R1', status: 3, doneAt: MON + 1000, sub: 7, no: '5' });
await put('orders/o6', { rid: 'sample1', status: 3, doneAt: at, sub: 7, no: '6' });
await put('wallets/R1', { bal: 2500, op: 'claim', ref: 'o2', at: 1 });
const before = JSON.stringify([await get('orders/o1'), await get('orders/o2'), await get('wallets/R1')]);
let r = await runInvoices(ENV, { now: now - 3 * DAY });
t('outside the Monday window: nothing runs', r.skipped === 'hors fenêtre', r);
r = await runInvoices(ENV, { now });
t('two invoices created (sample restaurant ignored)', r.made === 2 && r.wk === wk, r);
const i1 = await get(`inv/i_${wk}_R1`), i2 = await get(`inv/i_${wk}_R2`);
const N = f => f && +(f.integerValue ?? f.doubleValue);
t('R1: amounts with its own 10 % commission', i1 && N(i1.n) === 2 && N(i1.salesC) === 3000 && N(i1.commC) === 300 && N(i1.walC) === 1800 && N(i1.cashCommC) === 100 && N(i1.netC) === 1700, i1);
t('R2: general restaurant commission 12 %', i2 && N(i2.commC) === 480 && N(i2.netC) === -480 && N(i2.rate) === 12, i2);
t('created awaiting validation, not visible to the restaurant', i1.status.stringValue === 'pending' && i1.pub.booleanValue === false && N(i1.rev) === 1);
const bf = i1.buyer?.mapValue?.fields || {};
t('buyer details frozen in the invoice', bf.ph?.stringValue === '0933' && /Soue/.test(bf.zone?.stringValue || '') && bf.name?.stringValue === 'Chez Sami', i1.buyer);
t('order lines stored as a real list (not text)', (i1.lines?.arrayValue?.values || []).length === 2 && i1.lines.arrayValue.values[0].mapValue.fields.oid.stringValue === 'o1', i1.lines);
t('Speed details stored as a map', i1.seller?.mapValue?.fields?.name?.stringValue === 'Speed', i1.seller);
const l1 = await get(`invlog/i_${wk}_R1_1`); t('history line written by the automatic service', l1 && l1.by.stringValue === 'speed-auto' && l1.act.stringValue === 'gen');
t('orders and balances untouched', JSON.stringify([await get('orders/o1'), await get('orders/o2'), await get('wallets/R1')]) === before);
r = await runInvoices(ENV, { now: now + 2 * 60e3 });
t('next run the same Monday: already done (1 read)', r.skipped === 'déjà fait', r);
await fetch(`${FS}/inv/i_${wk}_R1?updateMask.fieldPaths=status`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { status: { stringValue: 'validated' } } }) });
await del('invgen/' + wk);
r = await runInvoices(ENV, { now: now + 4 * 60e3 });
t('re-run after the marker is lost: no double invoice, validated one untouched', r.made === 0 && r.skip === 2 && (await get(`inv/i_${wk}_R1`)).status.stringValue === 'validated', r);
console.log(`\n${pass} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
