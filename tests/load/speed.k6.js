// Test de charge Speed (k6) — environnement ISOLÉ : émulateurs Firebase + service speed-security local, données fictives.
// Chaque utilisateur virtuel joue un vrai parcours, avec les mêmes écritures que les applis et les règles de sécurité réelles :
//   catalogue (restaurants + menu) → numéro de commande (transaction) → commande (lot + anti-abus) → notification →
//   restaurant (accepte) → envoi au chauffeur → acceptation (+ tentative concurrente d'un autre chauffeur) → paiement par le solde
//   (+ double appui simulé) → GPS → fin de course → part du chauffeur → Speed Support, Speed Connect, annulation, remboursement.
// Variables : STAGE (nom), VUS, MODE (burst : tous en même temps | ramp | soak), DUR (soak, ex. 60m), PACE (s entre deux commandes en soak)
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter, Rate } from 'k6/metrics';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';

const P = __ENV.PROJECT || 'speed-test';
const FS = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
const DOCS = `projects/${P}/databases/(default)/documents`;
const SEC = 'http://127.0.0.1:8787';
// comptes de test chargés UNE fois en mémoire partagée (et non une copie par utilisateur virtuel)
const RAW = new SharedArray('users', () => { const u = JSON.parse(open('./out/users.json')); return [u]; });
const U = RAW[0];
const TOK = {};   // jetons renouvelés (test prolongé), par compte
const VUS = +(__ENV.VUS || 100), MODE = __ENV.MODE || 'burst', STAGE = __ENV.STAGE || ('s' + VUS), OFF = +(__ENV.OFF || 0);

const t = n => new Trend(n, true);
const T = { browse: t('t_browse'), menu: t('t_menu'), no: t('t_order_no'), create: t('t_order_create'), validate: t('t_order_validate'), resto: t('t_resto_accept'),
  disp: t('t_dispatch'), accept: t('t_driver_accept'), pay: t('t_pay'), gps: t('t_gps'), finish: t('t_finish'), claim: t('t_claim'), push: t('t_push'),
  sup: t('t_support'), cx: t('t_connect'), cancel: t('t_cancel'), refund: t('t_refund') };
const C = n => new Counter(n);
const K = { ordOk: C('orders_ok'), ordFail: C('orders_fail'), noFallback: C('order_no_fallback'), noRetry: C('order_no_retries'),
  accOk: C('accept_ok'), accFail: C('accept_fail'), raceTry: C('race_second_driver_tries'), raceWon: C('race_second_driver_WON'),
  payOk: C('pay_ok'), payFail: C('pay_fail'), dupTry: C('pay_double_tap_tries'), dupBoth: C('pay_double_tap_BOTH_OK'),
  claimOk: C('claim_ok'), claimFail: C('claim_fail'), claimRetry: C('claim_retries'), cancelOk: C('cancel_ok'), refundOk: C('refund_ok'), refundFail: C('refund_fail'),
  supOk: C('support_ok'), cxOk: C('connect_ok'), cxFail: C('connect_fail'), err: C('step_errors') };
const STEPS = ['browse', 'menu', 'order', 'push', 'cancel', 'resto', 'dispatch', 'accept', 'pay', 'gps', 'finish', 'support'];
const SE = Object.fromEntries(STEPS.map(k => [k, C('err_' + k)]));
const okRate = new Rate('journey_ok');

export const options = {
  scenarios: MODE === 'soak'
    ? { soak: { executor: 'constant-vus', vus: VUS, duration: __ENV.DUR || '60m', gracefulStop: '2m' } }
    : MODE === 'ramp'
      ? { ramp: { executor: 'ramping-vus', startVUs: 0, stages: [{ duration: __ENV.RAMP || '30s', target: VUS }, { duration: '30s', target: VUS }], gracefulRampDown: '2m' } }
      : { burst: { executor: 'per-vu-iterations', vus: VUS, iterations: 1, maxDuration: '20m' } },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max', 'count'],
  setupTimeout: '5m', noConnectionReuse: false, discardResponseBodies: false,
};

// ---------- Firestore REST (mêmes règles de sécurité que la production) ----------
const enc = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) }
  : typeof v === 'number' ? { doubleValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } } : { stringValue: String(v) };
const dec = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const H = tok => ({ headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, timeout: '60s' });
const tag = (h, name) => ({ ...h, tags: { name } });
// refus ATTENDUS (2e chauffeur, double appui, solde changé entre-temps, transaction en conflit) : pas comptés comme pannes techniques
const EXP = http.expectedStatuses(200, 403, 409, 400);
const exp = h => ({ ...h, responseCallback: EXP });
http.setResponseCallback(http.expectedStatuses(200, 404));
function get(tok, path, tx) { const r = http.get(`${FS}/${path}${tx ? '?transaction=' + encodeURIComponent(tx) : ''}`, tag(H(tok), 'get ' + path.split('/')[0])); return r.status === 200 ? Object.fromEntries(Object.entries(r.json().fields || {}).map(([k, v]) => [k, dec(v)])) : (r.status === 404 ? null : undefined); }
const create = (p, o) => ({ update: { name: `${DOCS}/${p}`, fields: fields(o) }, currentDocument: { exists: false } });
const merge = (p, o) => ({ update: { name: `${DOCS}/${p}`, fields: fields(o) }, updateMask: { fieldPaths: Object.keys(o) } });
const setDoc = (p, o) => ({ update: { name: `${DOCS}/${p}`, fields: fields(o) } });
function commit(tok, writes, name, tx, expected) { const h = tag(H(tok), name); return http.post(`${FS}:commit`, JSON.stringify(tx ? { writes, transaction: tx } : { writes }), expected ? exp(h) : h); }
const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pick = a => a[Math.floor(Math.random() * a.length)];

// numéro de commande : même logique que la transaction du SDK web (concurrence OPTIMISTE : lecture, puis écriture
// acceptée seulement si le document n'a pas changé entre-temps ; sinon nouvel essai, 5 au plus) ; après 6 s → numéro au hasard (comme l'appli)
function orderNo(tok) {
  // COUNTER=single : ancien compteur unique (3 chiffres) ; sinon : 100 compteurs répartis (4 chiffres), comme l'appli corrigée
  const single = __ENV.COUNTER === 'single', t0 = Date.now(); let tries = 0;
  while (Date.now() - t0 < (single ? 6000 : 3000) && tries < (single ? 5 : 4)) {
    tries++;
    const k = Math.floor(Math.random() * 100), id = single ? 'orders' : 'o' + String(k).padStart(2, '0'), mod = single ? 1000 : 100;
    const g = http.get(`${FS}/counters/${id}`, exp(tag(H(tok), 'get counters')));
    const doc = g.status === 200 ? g.json() : null; if (g.status !== 200 && g.status !== 404) { sleep(0.05 * tries); continue; }
    const cur = doc ? dec((doc.fields || {}).n) : null, n = doc ? ((+cur || 0) + 1) % mod : 0;
    const w = doc ? { update: { name: `${DOCS}/counters/${id}`, fields: { n: enc(n) } }, currentDocument: { updateTime: doc.updateTime } } : create('counters/' + id, { n });
    const r = commit(tok, [w], 'tx counter', null, true);
    if (r.status === 200) { if (tries > 1) K.noRetry.add(tries - 1); T.no.add(Date.now() - t0); return single ? n : k * 100 + n; }
    if (single) sleep(Math.random() * 0.1 * tries);
  }
  K.noFallback.add(1); T.no.add(Date.now() - t0); return Math.floor(Math.random() * (single ? 1000 : 10000));
}

let lastOrd = 0, tokAt = 0;
function me(list, i) { const u = list[i % list.length], k = TOK[u.uid]; return k ? { uid: u.uid, rt: u.rt, tok: k.tok, at: k.at } : { uid: u.uid, rt: u.rt, tok: u.tok }; }
function refresh(u) {
  // jetons de 1 h : renouvelés pour le test prolongé
  if (Date.now() - (u.at || tokAt || Date.now()) < 50 * 60e3) return;
  const r = http.post('http://127.0.0.1:9099/securetoken.googleapis.com/v1/token?key=fake-key', { grant_type: 'refresh_token', refresh_token: u.rt });
  if (r.status === 200) { u.tok = r.json().id_token; u.at = Date.now(); TOK[u.uid] = { tok: u.tok, at: u.at }; }
}

export function setup() { return { t0: Date.now() }; }

export default function (data) {
  tokAt = tokAt || data.t0;
  const vu = exec.vu.idInTest - 1 + OFF, it = exec.vu.iterationInScenario;
  const c = me(U.C, vu), r = me(U.R, vu), d = me(U.D, vu), d2 = me(U.D, vu + 7), adm = U.A[0];
  [c, r, d, d2, adm].forEach(refresh);
  let ok = true; const fail = (what, res) => { ok = false; K.err.add(1); if (SE[what]) SE[what].add(1); if (__ENV.DEBUG && res) console.warn(what, res.status, String(res.body).slice(0, 300)); };
  const food = vu % 2 === 0;

  // 1) catalogue : restaurants ouverts + un menu (comme Speed Go)
  let s0 = Date.now(), q = http.post(`${FS}:runQuery`, JSON.stringify({ structuredQuery: { from: [{ collectionId: 'restos' }], where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'approved' } } }, limit: 100 } }), tag(H(c.tok), 'query restos'));
  T.browse.add(Date.now() - s0); if (!check(q, { 'catalogue lu': x => x.status === 200 })) fail('browse', q);
  s0 = Date.now(); const R0 = get(c.tok, 'restos/' + r.uid); T.menu.add(Date.now() - s0); if (!R0 || !(R0.menu || []).length) fail('menu');

  // 2) validation de la commande : numéro (transaction) + commande et heure anti-abus dans le même lot
  const v0 = Date.now(), no = orderNo(c.tok), oid = nid('o');
  const now = Math.max(Date.now(), lastOrd + 20001); lastOrd = now;
  const sub = 10, km = food ? 2 : 5, fee = 1, total = food ? sub + fee : 3;
  const o = food ? { service: 'food', cid: c.uid, cname: 'Client ' + vu, rid: r.uid, rname: 'Resto', rstatus: 'new', from: 'soueida-centre', to: 'shahba', km, items: [{ n: 'Plat 1', p: 5, q: 2 }], sub, fee, total, status: 0, createdAt: now, no: String(no).padStart(__ENV.COUNTER === 'single' ? 3 : 4, '0'), tried: [] }
    : { service: 'taxi', cid: c.uid, cname: 'Client ' + vu, from: 'soueida-centre', to: 'shahba', km, total, status: 0, createdAt: now, no: String(no).padStart(__ENV.COUNTER === 'single' ? 3 : 4, '0'), tried: [] };
  s0 = Date.now(); let res = commit(c.tok, [create('orders/' + oid, o), merge('private/' + c.uid, { lastOrd: now })], 'order create');
  T.create.add(Date.now() - s0); T.validate.add(Date.now() - v0);
  if (res.status !== 200) { K.ordFail.add(1); fail('order', res); okRate.add(false); return; }
  K.ordOk.add(1);
  s0 = Date.now(); res = http.post(SEC + '/push/ev', JSON.stringify({ type: 'order', id: oid }), tag(H(c.tok), 'push ev')); T.push.add(Date.now() - s0); if (res.status !== 200) fail('push', res);

  // 3) annulation (5 % des repas, avant le restaurant)
  if (food && vu % 20 === 4) { s0 = Date.now(); res = commit(c.tok, [merge('orders/' + oid, { status: -1 })], 'order cancel'); T.cancel.add(Date.now() - s0); if (res.status === 200) K.cancelOk.add(1); else fail('cancel', res); okRate.add(ok); return; }

  // 4) le restaurant reçoit et accepte
  if (food) { s0 = Date.now(); res = commit(r.tok, [merge('orders/' + oid, { rstatus: 'accepted', prep: 15, prepAt: Date.now() })], 'resto accept'); T.resto.add(Date.now() - s0); if (res.status !== 200) fail('resto', res); }

  // 5) envoi au chauffeur le plus proche (appli du client), puis acceptation ; au même moment un AUTRE chauffeur tente de prendre la course.
  //    10 % des courses : deux chauffeurs se proposent la course en même temps (bouton « prendre ») puis acceptent tous les deux.
  const acc = (u, name) => ['POST', `${FS}:commit`, JSON.stringify({ writes: [merge('orders/' + oid, { status: 1, pid: u.uid, pname: 'Chauffeur', pveh: 1, ts: { s1: Date.now() } })] }), exp(tag(H(u.tok), name))];
  const self = u => ['POST', `${FS}:commit`, JSON.stringify({ writes: [merge('orders/' + oid, { disp: { pid: u.uid, until: Date.now() + 60000, at: Date.now() } })] }), exp(tag(H(u.tok), 'self dispatch'))];
  let winner = d, both;
  if (vu % 10 === 3) {
    s0 = Date.now(); const sd = http.batch([self(d), self(d2)]); T.disp.add(Date.now() - s0);
    s0 = Date.now(); both = http.batch([acc(d, 'driver accept'), acc(d2, 'driver accept (race)')]); T.accept.add(Date.now() - s0); K.raceTry.add(1);
    const okA = both[0].status === 200, okB = both[1].status === 200;
    if (okA && okB) K.raceWon.add(1);
    if (!okA && okB) winner = d2;
    if (okA || okB) K.accOk.add(1); else { K.accFail.add(1); fail('accept', both[0]); okRate.add(false); return; }
  } else {
    s0 = Date.now(); res = commit(c.tok, [merge('orders/' + oid, { disp: { pid: d.uid, until: Date.now() + 120000, at: Date.now() } })], 'dispatch'); T.disp.add(Date.now() - s0); if (res.status !== 200) fail('dispatch', res);
    s0 = Date.now(); both = http.batch([acc(d, 'driver accept'), acc(d2, 'driver accept (race)')]); T.accept.add(Date.now() - s0); K.raceTry.add(1);
    if (both[1].status === 200) K.raceWon.add(1);
    if (both[0].status === 200) K.accOk.add(1); else { K.accFail.add(1); fail('accept', both[0]); okRate.add(false); return; }
  }
  const dd = winner;
  http.post(SEC + '/push/ev', JSON.stringify({ type: 'order', id: oid }), tag(H(dd.tok), 'push ev'));

  // 6) paiement par le solde Speed (60 %) ; 1 paiement sur 5 envoyé deux fois en même temps (double appui) : un seul doit passer
  let paid = false, amt = Math.round(total * 100);
  if (vu % 5 !== 0) {
    const w = get(c.tok, 'wallets/' + c.uid) || { bal: 0 };
    const sh = {}; let feeC;
    if (food) { sh[r.uid] = sub * 85; feeC = Math.ceil((amt - sub * 100) * 15 / 100 + sub * 15); sh[dd.uid] = amt - sh[r.uid] - feeC; }
    else { feeC = Math.ceil(amt * 15 / 100); sh[dd.uid] = amt - feeC; }
    const writes = [create('tx/' + oid, { cid: c.uid, oid, amt, sh, to: Object.keys(sh), fee: feeC, cl: {}, at: Date.now() }), setDoc('wallets/' + c.uid, { bal: w.bal - amt, op: 'pay', ref: oid, at: Date.now() }), merge('orders/' + oid, { paid: 'wallet' })];
    s0 = Date.now();
    if (vu % 5 === 1) { K.dupTry.add(1); const two = http.batch([0, 1].map(() => ['POST', `${FS}:commit`, JSON.stringify({ writes }), exp(tag(H(c.tok), 'pay (double tap)'))])); paid = two.some(x => x.status === 200); if (two.every(x => x.status === 200)) K.dupBoth.add(1); }
    else { res = commit(c.tok, writes, 'pay'); paid = res.status === 200; if (!paid) fail('pay', res); }
    T.pay.add(Date.now() - s0); paid ? K.payOk.add(1) : K.payFail.add(1);
  }

  // 7) GPS : 3 positions du chauffeur pendant la course
  for (let i = 0; i < 3; i++) { s0 = Date.now(); res = commit(dd.tok, [setDoc('pos/' + dd.uid, { lat: 32.7 + Math.random() / 100, lon: 36.56 + Math.random() / 100, hd: 90, at: Date.now(), on: true, veh: 1, fleet: '', vis: [c.uid] })], 'gps'); T.gps.add(Date.now() - s0); if (res.status !== 200) fail('gps', res); }

  if (vu % 50 === 9 && !food) { s0 = Date.now(); res = http.post(SEC + '/c/start', JSON.stringify({ oid, with: 'p' }), exp(tag(H(c.tok), 'connect start'))); T.cx.add(Date.now() - s0);
    if (res.status === 200) { K.cxOk.add(1); http.post(SEC + '/c/end', JSON.stringify({ id: res.json().id }), tag(H(c.tok), 'connect end')); } else { K.cxFail.add(1); if (__ENV.DEBUG) console.warn('connect', res.status, res.body); } }
  // 8) taxi : fin de course puis part du chauffeur (créditée une fois, avec reprise si le solde a changé entre-temps)
  if (!food) {
    s0 = Date.now(); res = commit(dd.tok, [merge('orders/' + oid, { status: 2, ts: { s1: Date.now(), s2: Date.now() } })], 'driver start');
    const r3 = commit(dd.tok, [merge('orders/' + oid, { status: 3, doneAt: Date.now(), ts: { s1: Date.now(), s2: Date.now(), s3: Date.now() } })], 'driver finish'); T.finish.add(Date.now() - s0);
    if (res.status !== 200 || r3.status !== 200) fail('finish', r3);
    if (paid) {
      const sh = amt - Math.ceil(amt * 15 / 100); let done = false; s0 = Date.now();
      for (let i = 0; i < 6 && !done; i++) {
        const w = get(dd.tok, 'wallets/' + dd.uid); const b = w ? w.bal : 0;
        const x = commit(dd.tok, [merge('tx/' + oid, { cl: { [dd.uid]: true } }), setDoc('wallets/' + dd.uid, { bal: b + sh, op: 'claim', ref: oid, at: Date.now() })], 'claim', null, true);
        if (x.status === 200) done = true; else { K.claimRetry.add(1); sleep(0.05 + Math.random() * 0.2); }
      }
      T.claim.add(Date.now() - s0); done ? K.claimOk.add(1) : K.claimFail.add(1);
      // remboursement par l'équipe finance (2 %) : écriture du journal + solde du client dans le même lot
      if (done && vu % 50 === 7) {
        let rdone = false; s0 = Date.now();
        for (let i = 0; i < 5 && !rdone; i++) { const w = get(adm.tok, 'wallets/' + c.uid);
          const x = commit(adm.tok, [create('ledger/rf_' + oid, { kind: 'refund', oid, uid: c.uid, amtc: amt, by: adm.uid, why: 'test', at: Date.now() }), setDoc('wallets/' + c.uid, { bal: w.bal + amt, op: 'refund', ref: 'rf_' + oid, at: Date.now() })], 'refund', null, true);
          if (x.status === 200) rdone = true; else sleep(0.1); }
        T.refund.add(Date.now() - s0); rdone ? K.refundOk.add(1) : K.refundFail.add(1);
      }
    }
  }
  // 9) Speed Support (3 %) et Speed Connect (2 %)
  if (vu % 33 === 5) { const sid = nid('s'); s0 = Date.now();
    res = commit(c.tok, [create('sup/' + sid, { uid: c.uid, role: 'client', name: 'Client', oid, ono: o.no, st: 'wait', at: Date.now(), upd: Date.now(), last: { by: 'u', txt: 'Où est ma commande ?', at: Date.now() }, cU: 0, app: 'go' })], 'support');
    if (res.status === 200) res = commit(c.tok, [create(`sup/${sid}/m/m1`, { by: 'u', txt: 'Où est ma commande ?', at: Date.now() })], 'support msg');
    T.sup.add(Date.now() - s0); res.status === 200 ? K.supOk.add(1) : fail('support', res); }
  okRate.add(ok);
  if (MODE === 'soak') sleep(+(__ENV.PACE || 60) * (0.8 + Math.random() * 0.4));
}

export function handleSummary(s) {
  const out = {}; out[`out/summary-${STAGE}.json`] = JSON.stringify({ stage: STAGE, vus: VUS, mode: MODE, at: new Date().toISOString(), metrics: s.metrics, state: s.state });
  const m = k => s.metrics[k] ? s.metrics[k].values : {};
  const line = (k, l) => { const v = m(k); return v.count ? `${l.padEnd(28)} n=${v.count}  moy=${Math.round(v.avg)} ms  p95=${Math.round(v['p(95)'])} ms  p99=${Math.round(v['p(99)'])} ms  max=${Math.round(v.max)} ms` : ''; };
  const cnt = k => (s.metrics[k] && s.metrics[k].values.count) || 0;
  out.stdout = [`\n===== ${STAGE} : ${VUS} utilisateurs (${MODE}) =====`,
    line('t_browse', 'catalogue'), line('t_order_no', 'numéro de commande'), line('t_order_create', 'enregistrement commande'), line('t_order_validate', 'VALIDATION commande'),
    line('t_resto_accept', 'restaurant accepte'), line('t_driver_accept', 'chauffeur accepte'), line('t_pay', 'paiement solde'), line('t_gps', 'GPS'), line('t_claim', 'part chauffeur'), line('t_push', 'notification'), line('t_connect', 'Speed Connect'),
    `commandes OK ${cnt('orders_ok')} / échecs ${cnt('orders_fail')} · numéro au hasard (compteur saturé) ${cnt('order_no_fallback')} · reprises du compteur ${cnt('order_no_retries')}`,
    `acceptations ${cnt('accept_ok')} · 2e chauffeur ACCEPTÉ (doit être 0) ${cnt('race_second_driver_WON')} / ${cnt('race_second_driver_tries')}`,
    `paiements ${cnt('pay_ok')} (échecs ${cnt('pay_fail')}) · double appui payé 2 fois (doit être 0) ${cnt('pay_double_tap_BOTH_OK')} / ${cnt('pay_double_tap_tries')}`,
    `parts chauffeur ${cnt('claim_ok')} (échecs ${cnt('claim_fail')}, reprises ${cnt('claim_retries')}) · remboursements ${cnt('refund_ok')} (échecs ${cnt('refund_fail')}) · annulations ${cnt('cancel_ok')}`,
    'erreurs par étape : ' + STEPS.map(k => k + ' ' + cnt('err_' + k)).join(' · '),
    'requêtes en échec par type : ' + Object.keys(s.metrics).filter(k => k.startsWith('http_req_failed{')).map(k => k + ' ' + (s.metrics[k].values.passes || 0)).join(' · '),
    `parcours réussis : ${((m('journey_ok').rate || 0) * 100).toFixed(2)} % · requêtes HTTP en échec : ${((m('http_req_failed').rate || 0) * 100).toFixed(2)} % · débit : ${(m('http_reqs').rate || 0).toFixed(1)} req/s`,
    ''].filter(Boolean).join('\n');
  return out;
}
