// Facturation hebdomadaire des restaurants : calcul PUR (aucune lecture ni écriture), partagé par Speed Admin, Speed Store
// et le service planifié Cloudflare (même code partout : les montants sont toujours identiques).
// Semaine : lundi 00:00 → dimanche 24:00, heure de Syrie (UTC+3), comme les relevés hebdomadaires existants.
// Montants en CENTIMES de dollar (entiers) : aucun arrondi flottant ; affichés ensuite en ancienne livre syrienne.
// Règles financières existantes reprises telles quelles :
//  • seules les commandes TERMINÉES (status 3) comptent ; une commande annulée ou refusée ne génère ni vente ni commission ;
//  • commission du restaurant = sa commission propre (fixée par l'équipe, 0–50 %), sinon la commission « restaurants », sinon la commission générale ;
//  • commande envoyée par le restaurant lui-même (téléphone / WhatsApp, src = « store ») : aucune commission sur ses plats ;
//  • payée avec le solde Speed : la part du restaurant est déjà créditée sur son solde Speed ;
//  • payée en espèces : le restaurant a reçu l'argent des plats du livreur et doit la commission à Speed.
// Montant final = part déjà sur le solde (paiements électroniques) − commission due sur les espèces ± ajustements.
//   > 0 : Speed verse ce montant au restaurant ; < 0 : le restaurant le doit à Speed.
export const DAY = 864e5, TZ = 3 * 36e5;
export const weekStart = ts => { const d = new Date(ts + TZ), wd = (d.getUTCDay() + 6) % 7; return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - wd * DAY - TZ; };
export const C = n => Math.round((+n || 0) * 100);              // dollars → centimes
export const invId = (wk, rid) => 'i_' + wk + '_' + rid;          // une seule facture par restaurant et par semaine (pas de double facturation)
// numéro unique et lisible : SPD-AAAAMMJJ (lundi de la semaine)-6 premiers caractères du restaurant
export const invNo = (wk, rid) => 'SPD-' + new Date(wk + TZ).toISOString().slice(0, 10).replace(/-/g, '') + '-' + String(rid).replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase();
// jour du règlement : le lundi qui suit la fin de la semaine facturée (facture émise ce jour-là, réglée après validation)
export const nextSettle = now => weekStart(now) + 7 * DAY;
export const STATUSES = ['pending', 'validated', 'due', 'paid', 'dispute'];
// passages d'un statut à l'autre autorisés (les mêmes sont vérifiés par les règles Firebase)
export const NEXT = { pending: ['validated', 'dispute'], validated: ['due', 'pending', 'dispute'], due: ['paid', 'dispute'], dispute: ['pending'], paid: [] };
export const rateOf = (rid, resto, tarifs) => {
  const r = resto && resto.comm;
  if (r != null && r !== '' && !isNaN(+r)) return Math.min(50, Math.max(0, +r));
  const t = tarifs || {}; return t.rcomm != null && !isNaN(+t.rcomm) ? +t.rcomm : t.comm != null && !isNaN(+t.comm) ? +t.comm : 15;
};

// orders : commandes du restaurant (les autres sont ignorées) ; rate : commission en % ; adj : ajustements [{ amtC, why }]
export function computeInvoice({ rid, wk, orders, rate, adj = [], resto = {} }) {
  const end = wk + 7 * DAY;
  const done = (orders || []).filter(o => o && o.rid === rid && o.status === 3 && (o.doneAt || 0) >= wk && (o.doneAt || 0) < end)
    .sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0));
  const lines = done.map(o => {
    const subC = C(o.sub), direct = o.src === 'store', wal = o.paid === 'wallet';
    const base = direct ? 0 : subC, commC = Math.round(base * rate / 100);
    return { oid: o.id, no: String(o.no || ''), at: o.doneAt, subC, commC, pay: wal ? 'wallet' : 'cash', direct };
  });
  const S = f => lines.reduce((a, l) => a + f(l), 0);
  const salesC = S(l => l.direct ? 0 : l.subC), commC = S(l => l.commC), directC = S(l => l.direct ? l.subC : 0);
  const cashC = S(l => l.pay === 'cash' ? l.subC : 0), elecC = S(l => l.pay === 'wallet' ? l.subC : 0);
  const walC = S(l => l.pay === 'wallet' ? l.subC - l.commC : 0), cashCommC = S(l => l.pay === 'cash' ? l.commC : 0);
  const A = (adj || []).filter(a => a && Number.isInteger(a.amtC) && a.amtC !== 0), adjC = A.reduce((a, x) => a + x.amtC, 0);
  return { rid, wk, wkEnd: end, no: invNo(wk, rid), rname: resto.name || '', rate, n: lines.length, nDirect: lines.filter(l => l.direct).length,
    salesC, commC, directC, cashC, elecC, walC, cashCommC, adj: A, adjC, netC: walC - cashCommC + adjC, lines };
}
// contrôle : les montants enregistrés correspondent-ils au recalcul ? (liste des écarts, vide si tout est juste)
export function verify(inv, fresh) {
  const K = ['n', 'salesC', 'commC', 'cashC', 'elecC', 'walC', 'cashCommC', 'adjC', 'netC'];
  const d = K.filter(k => (inv[k] || 0) !== (fresh[k] || 0)).map(k => ({ k, saved: inv[k] || 0, now: fresh[k] || 0 }));
  if ((inv.walC || 0) - (inv.cashCommC || 0) + (inv.adjC || 0) !== (inv.netC || 0)) d.push({ k: 'formule', saved: inv.netC, now: (inv.walC || 0) - (inv.cashCommC || 0) + (inv.adjC || 0) });
  return d;
}
