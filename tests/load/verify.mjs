// Contrôle d'intégrité APRÈS la charge (lecture complète de la base de test) :
// commandes perdues / en double, un seul chauffeur par course, paiements uniques, soldes exacts, commissions exactes, données personnelles.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const P = process.env.PROJECT || 'speed-test', FS = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`, H = { Authorization: 'Bearer owner' };
const dec = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
async function all(col) {
  const out = []; let tok = '';
  do { const r = await (await fetch(`${FS}/${col}?pageSize=1000${tok ? '&pageToken=' + encodeURIComponent(tok) : ''}`, { headers: H })).json();
    (r.documents || []).forEach(d => out.push({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)])) })); tok = r.nextPageToken || ''; } while (tok);
  return out;
}
const U = JSON.parse(readFileSync(new URL('./out/users.json', import.meta.url)));
const sums = readdirSync(new URL('./out/', import.meta.url)).filter(f => /^summary-.*\.json$/.test(f)).map(f => JSON.parse(readFileSync(new URL('./out/' + f, import.meta.url))));
const cnt = k => sums.reduce((a, s) => a + ((s.metrics[k] && s.metrics[k].values.count) || 0), 0);
const [O, TX, W, L] = await Promise.all(['orders', 'tx', 'wallets', 'ledger'].map(all));
const byId = Object.fromEntries(O.map(o => [o.id, o])), res = [];
const ok = (name, pass, detail = '') => { res.push({ name, pass, detail }); console.log((pass ? '✓ ' : '✗ ') + name + (detail ? ' — ' + detail : '')); };
ok('aucune commande perdue : commandes en base = commandes confirmées par le serveur', O.length === cnt('orders_ok'), `${O.length} en base, ${cnt('orders_ok')} confirmées, ${cnt('orders_fail')} refusées`);
ok('aucune commande en double (identifiants uniques)', new Set(O.map(o => o.id)).size === O.length);
const acc = O.filter(o => o.status >= 1);
ok('un seul chauffeur par course : le 2e chauffeur n’a jamais réussi', cnt('race_second_driver_WON') === 0, `${cnt('race_second_driver_tries')} tentatives concurrentes`);
ok('chaque course acceptée a son chauffeur, celui à qui elle a été proposée', acc.every(o => o.pid && o.disp && o.disp.pid === o.pid), `${acc.length} courses`);
ok('aucun paiement débité deux fois (double appui)', cnt('pay_double_tap_BOTH_OK') === 0, `${cnt('pay_double_tap_tries')} doubles appuis`);
const paidO = O.filter(o => o.paid === 'wallet'), txById = Object.fromEntries(TX.map(t => [t.id, t]));
ok('chaque commande payée a exactement une trace de paiement, et inversement', paidO.every(o => txById[o.id]) && TX.every(t => byId[t.id] && byId[t.id].paid === 'wallet'), `${paidO.length} payées, ${TX.length} traces`);
ok('montant payé = prix de la commande ; parts + commission = montant', TX.every(t => t.amt === Math.round(byId[t.id].total * 100) && Object.values(t.sh).reduce((a, b) => a + b, 0) + t.fee === t.amt));
const food = TX.filter(t => byId[t.id].rid);
ok('commission restaurant exacte (15 % des plats)', food.every(t => t.sh[byId[t.id].rid] === Math.round(byId[t.id].sub * 85)), `${food.length} paiements de repas`);
ok('commission Speed sur la course respectée (≥ 15 %)', TX.every(t => { const o = byId[t.id], base = t.amt - (o.rid ? o.sub * 100 : 0); return t.fee >= Math.floor(base * 0.15) + (o.rid ? o.sub * 15 : 0) - 2; }));
const wal = Object.fromEntries(W.map(w => [w.id, w.bal])), refunds = L.filter(l => l.kind === 'refund');
let badC = 0; for (const c of U.C) { const spent = TX.filter(t => t.cid === c.uid).reduce((a, t) => a + t.amt, 0), back = refunds.filter(l => l.uid === c.uid).reduce((a, l) => a + l.amtc, 0); if ((wal[c.uid] ?? U.BAL) !== U.BAL - spent + back) badC++; }
ok('soldes clients exacts : départ − paiements + remboursements', badC === 0, `${U.C.length} clients, ${badC} incorrects, ${refunds.length} remboursements`);
let badD = 0; for (const d of U.D) { const earned = TX.filter(t => t.cl && t.cl[d.uid]).reduce((a, t) => a + (t.sh[d.uid] || 0), 0); if ((wal[d.uid] || 0) !== earned) badD++; }
ok('soldes chauffeurs exacts : somme des parts encaissées (une fois chacune)', badD === 0, `${U.D.length} chauffeurs, ${badD} incorrects ; parts non encaissées après échec : ${cnt('claim_fail')}`);
ok('remboursement au plus une fois par commande', new Set(refunds.map(l => l.oid)).size === refunds.length);
ok('aucun numéro de téléphone dans les commandes', O.every(o => !('cphone' in o) && !('pphone' in o)));
const nos = O.reduce((m, o) => (m[o.no] = (m[o.no] || 0) + 1, m), {}), dupNo = Object.values(nos).filter(n => n > 1).reduce((a, n) => a + n - 1, 0);
ok('numéros de commande affichés uniques (3 chiffres)', dupNo === 0, `${dupNo} numéros en double sur ${O.length} commandes · ${cnt('order_no_fallback')} numéros tirés au hasard (compteur saturé)`);
writeFileSync(new URL('./out/integrity.json', import.meta.url), JSON.stringify({ at: new Date().toISOString(), orders: O.length, tx: TX.length, refunds: refunds.length, results: res }, null, 1));
console.log(`\nintégrité : ${res.filter(r => r.pass).length}/${res.length} contrôles réussis`);
