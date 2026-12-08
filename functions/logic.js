// Règles métier pures (testables sans Firebase) : points de fidélité, parrainage, Speed Plus, anti-fraude
export const cents = usd => Math.round((+usd || 0) * 100);
// points : X points par dollar payé (hors pourboire), arrondi vers le bas
export function loyaltyPoints(order, cfg) {
  if (!cfg || !cfg.on || order.status !== 3) return 0;
  const paid = Math.max(0, (+order.total || 0) - (+order.tip || 0));
  return Math.floor(paid * (+cfg.perUsd || 0));
}
// conversion : N points = 1 $ de crédit (multiple entier seulement)
export function redeem(points, cfg) {
  const per = +cfg.redeem || 0; if (!cfg.on || per <= 0 || points < per) return { usd: 0, used: 0 };
  const n = Math.floor(points / per); return { usd: n, used: n * per };
}
// parrainage : récompense une seule fois, à la 1re course terminée du filleul, si le parrain est un autre compte et pas le même téléphone
export function referralDue(order, client, sponsor, cfg, doneCount) {
  if (!cfg || !cfg.on || order.status !== 3 || !client || !client.refBy || client.refPaid) return null;
  if (!sponsor || sponsor.id === client.id || doneCount !== 1) return null;
  const ph = x => String(((x || {}).client || {}).ph || '').replace(/\D/g, '').slice(-9);
  if (ph(client) && ph(client) === ph(sponsor)) return null;
  if (cfg.minOrder && (+order.total || 0) < +cfg.minOrder) return null;
  return { sponsor: cents(cfg.sponsorUsd), friend: cents(cfg.friendUsd) };
}
// Speed Plus : abonnement mensuel payé avec le solde
export function plusRenewal(sub, walletCents, cfg, now) {
  if (!cfg || !cfg.on) return { action: 'none' };
  const price = cents(cfg.priceUsd); if (!sub || !sub.auto || (sub.until || 0) > now + 864e5) return { action: 'none' };
  return walletCents >= price ? { action: 'renew', price, until: Math.max(now, sub.until || 0) + 30 * 864e5 } : { action: 'expire' };
}
// réduction Speed Plus sur la livraison / la course
export const plusDiscount = (fee, cfg, active) => cfg && cfg.on && active ? Math.round(fee * Math.min(100, +cfg.feeOff || 0)) / 100 : 0;
// anti-fraude : trop de commandes en peu de temps, ou trop d'annulations
export function fraudScore(recent, now) {
  const h = recent.filter(o => now - (o.createdAt || 0) < 3600e3), canc = h.filter(o => o.status === -1).length;
  let s = 0; if (h.length > 6) s += 50; if (canc >= 4) s += 40; if (h.filter(o => o.pay === 'wallet' && o.paid !== 'wallet').length > 2) s += 20;
  return s;
}
