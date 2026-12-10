// Données FICTIVES pour le test de charge (émulateurs Firebase uniquement, jamais la vraie base) :
// restaurants validés avec menus, chauffeurs validés, clients avec un solde Speed, un administrateur « finance ».
// Les comptes sont créés dans l'émulateur d'authentification ; leurs jetons sont écrits dans tests/load/out/users.json pour k6.
import { writeFileSync, mkdirSync } from 'node:fs';
const P = process.env.PROJECT || 'speed-test', FS = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
const AU = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const NC = +(process.env.CLIENTS || 5000), ND = +(process.env.DRIVERS || 1000), NR = +(process.env.RESTOS || 100), BAL = +(process.env.BAL || 100000); // solde : 1 000 $ (centimes)
const H = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
export const enc = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) }
  : typeof v === 'number' ? { doubleValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } } : { stringValue: String(v) };
const name = p => `projects/${P}/databases/(default)/documents/${p}`;
async function commit(writes) {
  for (let i = 0; i < writes.length; i += 400) {
    const r = await fetch(`${FS}:commit`, { method: 'POST', headers: H, body: JSON.stringify({ writes: writes.slice(i, i + 400) }) });
    if (!r.ok) throw new Error('seed commit ' + r.status + ' ' + (await r.text()).slice(0, 300));
  }
}
const set = (p, o) => ({ update: { name: name(p), fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)])) } });
// comptes : création en parallèle (limité), jeton + jeton de renouvellement
async function users(prefix, n) {
  const out = []; let i = 0;
  async function one() { while (i < n) { const k = i++; const r = await (await fetch(`${AU}/accounts:signUp?key=fake-key`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `${prefix}${k}@load.test`, password: 'secret12', returnSecureToken: true }) })).json();
    if (!r.localId) throw new Error('signUp ' + JSON.stringify(r)); out[k] = { uid: r.localId, tok: r.idToken, rt: r.refreshToken }; } }
  await Promise.all(Array.from({ length: 40 }, one)); return out;
}
const t0 = Date.now();
const [C, D, R, A] = await Promise.all([users('c', NC), users('d', ND), users('r', NR), users('a', 1)]);
console.log(`comptes créés : ${NC} clients, ${ND} chauffeurs, ${NR} restaurants, 1 admin en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const W = [];
W.push(set('config/tarifs', { comm: 15, rcomm: 15, tb: 1, tk: 0.35, fb: 0.5, fk: 0.15, wm: 0 }));
W.push(set('config/connect', { on: true, max: 120 }));
W.push(set('counters/orders', { n: 0 }));
W.push(set('admins/' + A[0].uid, { role: 'staff', active: true, perms: { finance: true, orders: true } }));
R.forEach((r, k) => { W.push(set('restos/' + r.uid, { name: 'Resto ' + k, status: 'approved', open: true, at: 'soueida-centre', cui: 'grill', owner: 'Test', phone: '0930000' + String(k).padStart(3, '0'),
  menu: Array.from({ length: 25 }, (_, j) => ({ id: 'm' + j, n: 'Plat ' + j, p: 2 + (j % 7), av: true, cat: 'Cat ' + (j % 5) })) }));
  W.push(set('private/' + r.uid, { role: 'resto', resto: { fn: 'R', ln: String(k), ph: '0990000' + k, rn: 'Resto ' + k, ra: 'soueida-centre' } })); });
D.forEach((d, k) => { W.push(set('pros/' + d.uid, { name: 'Chauffeur ' + k, status: 'approved', skills: ['food', 'taxi'], veh: 1, at: 'soueida-centre', rad: 10, online: true }));
  W.push(set('private/' + d.uid, { role: 'pro', pro: { fn: 'D', ln: String(k), ph: '0991' + String(k).padStart(6, '0') } })); });
// jetons de notification fictifs (envois simulés) pour faire travailler le service de notifications
[...D, ...R].forEach((u, k) => W.push(set('push/' + u.uid, { t: { a1: { tok: 'fake-' + u.uid, k: 'fcm', app: 'driver', lang: 'ar', at: 1 } } })));
C.forEach((c, k) => { W.push(set('private/' + c.uid, { role: 'client', client: { fn: 'Client', ln: String(k), ph: '0992' + String(k).padStart(6, '0'), vil: 'soueida-centre' } }));
  W.push(set('wallets/' + c.uid, { bal: BAL, op: 'seed', ref: 'seed', at: 1 })); });
await commit(W);
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
writeFileSync(new URL('./out/users.json', import.meta.url), JSON.stringify({ C, D, R, A, BAL }));
console.log(`données écrites : ${W.length} documents en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
