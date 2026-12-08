// Speed – Cloud Functions (PRÉPARÉES, NON DÉPLOYÉES). Nécessitent le forfait Blaze : à activer seulement avec l'accord du propriétaire.
// Tout est coupé par défaut : chaque fonction lit config/growth et ne fait rien tant que la fonction concernée n'est pas « on ».
// Limites techniques : 2 instances au plus par fonction, 256 Mo, 30 s ; interrupteur général config/kill.fn (budget dépassé).
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentUpdated, onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onMessagePublished } from 'firebase-functions/v2/pubsub';
import { loyaltyPoints, redeem, referralDue, plusRenewal, fraudScore, cents } from './logic.js';

initializeApp(); const db = getFirestore();
// À régler sur la région de la base Firestore (Console Firebase → Firestore → emplacement) pour éviter les frais de transfert
setGlobalOptions({ region: 'europe-west1', maxInstances: 2, memory: '256MiB', timeoutSeconds: 30 });

const cfg = async () => { const [g, k] = await Promise.all([db.doc('config/growth').get(), db.doc('config/kill').get()]); return { ...(g.exists ? g.data() : {}), off: k.exists && !!k.data().fn }; };
// crédit du solde (centimes) avec une trace ; idempotent grâce à l'identifiant de l'opération
async function credit(t, uid, amt, op, ref) {
  const w = db.doc('wallets/' + uid), mark = db.doc('rewards/' + ref + '_' + uid), [ws, ms] = await Promise.all([t.get(w), t.get(mark)]);
  if (ms.exists || amt <= 0) return false;
  t.set(w, { bal: (ws.exists ? +ws.data().bal || 0 : 0) + amt, op, ref, at: Date.now() }, { merge: true });
  t.set(mark, { uid, amt, op, ref, at: Date.now() }); return true;
}

// 1) Course terminée : points de fidélité + parrainage (une seule fois, à la 1re course du filleul)
export const onOrderDone = onDocumentUpdated('orders/{id}', async ev => {
  const b = ev.data.before.data(), a = ev.data.after.data(); if (!a || b.status === 3 || a.status !== 3 || !a.cid) return;
  const C = await cfg(); if (C.off) return;
  await db.runTransaction(async t => {
    const pr = db.doc('private/' + a.cid), ps = await t.get(pr); if (!ps.exists) return; const client = { id: a.cid, ...ps.data() };
    const pts = loyaltyPoints(a, C.loyalty);
    let ref = null, sp = null;
    if (C.referral && C.referral.on && client.refBy && !client.refPaid) {
      const ss = await t.get(db.doc('private/' + client.refBy)); sp = ss.exists ? { id: ss.id, ...ss.data() } : null;
      const done = await t.get(db.collection('orders').where('cid', '==', a.cid).where('status', '==', 3).limit(2));
      ref = referralDue(a, client, sp, C.referral, done.size);
    }
    if (pts) t.set(pr, { pts: FieldValue.increment(pts) }, { merge: true });
    if (ref) { await credit(t, sp.id, ref.sponsor, 'ref', ev.params.id); await credit(t, a.cid, ref.friend, 'ref', ev.params.id); t.set(pr, { refPaid: true }, { merge: true }); }
  });
});

// 2) Points → crédit (appel depuis Speed Go)
export const redeemPoints = onCall({ enforceAppCheck: false }, async req => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'login');
  const C = await cfg(); if (C.off || !C.loyalty || !C.loyalty.on) throw new HttpsError('failed-precondition', 'off');
  return db.runTransaction(async t => {
    const pr = db.doc('private/' + uid), ps = await t.get(pr), r = redeem(+(ps.data() || {}).pts || 0, C.loyalty); if (!r.usd) return { usd: 0 };
    t.set(pr, { pts: FieldValue.increment(-r.used) }, { merge: true }); await credit(t, uid, cents(r.usd), 'pts', 'pts' + Date.now()); return r;
  });
});

// 3) Speed Plus : souscription payée avec le solde, puis renouvellement automatique chaque jour à 3 h
export const plusSubscribe = onCall(async req => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'login');
  const C = await cfg(); if (C.off || !C.plus || !C.plus.on) throw new HttpsError('failed-precondition', 'off');
  return db.runTransaction(async t => {
    const w = db.doc('wallets/' + uid), pr = db.doc('private/' + uid), [ws, ps] = await Promise.all([t.get(w), t.get(pr)]), now = Date.now();
    const r = plusRenewal({ auto: true, until: ((ps.data() || {}).plus || {}).until || 0 }, ws.exists ? +ws.data().bal || 0 : 0, C.plus, now);
    if (r.action !== 'renew') throw new HttpsError('failed-precondition', 'balance');
    t.set(w, { bal: FieldValue.increment(-r.price), op: 'plus', ref: 'plus' + now, at: now }, { merge: true });
    t.set(pr, { plus: { until: r.until, auto: true } }, { merge: true }); return { until: r.until };
  });
});
export const plusRenew = onSchedule({ schedule: '0 3 * * *', timeZone: 'Asia/Damascus' }, async () => {
  const C = await cfg(); if (C.off || !C.plus || !C.plus.on) return; const now = Date.now();
  const due = await db.collection('private').where('plus.until', '<', now + 864e5).limit(500).get();
  for (const d of due.docs) await db.runTransaction(async t => {
    const w = db.doc('wallets/' + d.id), ws = await t.get(w), r = plusRenewal((d.data() || {}).plus, ws.exists ? +ws.data().bal || 0 : 0, C.plus, now);
    if (r.action === 'renew') { t.set(w, { bal: FieldValue.increment(-r.price), op: 'plus', ref: 'plus' + now, at: now }, { merge: true }); t.set(d.ref, { plus: { until: r.until, auto: true } }, { merge: true }); }
    if (r.action === 'expire') t.set(d.ref, { plus: { auto: false } }, { merge: true });
  });
});

// 4) Anti-fraude : commandes en rafale ou annulations répétées → la commande est mise en attente et l'équipe est prévenue
export const fraudGuard = onDocumentCreated('orders/{id}', async ev => {
  const o = ev.data.data(); if (!o || !o.cid) return; const C = await cfg(); if (C.off || !(C.fraud && C.fraud.on)) return;
  const recent = await db.collection('orders').where('cid', '==', o.cid).where('createdAt', '>', Date.now() - 3600e3).limit(20).get();
  const s = fraudScore(recent.docs.map(d => d.data()), Date.now()); if (s < 50) return;
  await db.doc('alerts/fraud_' + ev.params.id).set({ kind: 'fraud', uid: o.cid, oid: ev.params.id, score: s, at: Date.now() });
  if (s >= 80 && o.status === 0) await ev.data.ref.update({ status: -1, cancelBy: 'fraud' });
});

// 5) Dispositif budget : message Pub/Sub du budget Google Cloud → au-delà du plafond, toutes les fonctions s'arrêtent (config/kill.fn)
export const budgetGuard = onMessagePublished('speed-budget', async ev => {
  const m = ev.data.message.json || {}, spent = +m.costAmount || 0, cap = +(m.budgetAmount || 50);
  if (spent >= cap) await db.doc('config/kill').set({ fn: true, at: Date.now(), spent, cap }, { merge: true });
});
