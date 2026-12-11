// Facturation hebdomadaire des restaurants (Speed Admin › Finance › Facturation hebdomadaire, et Speed Store › Finances).
// • Calcul : js/invcalc.js (le même code que le service planifié Cloudflare qui crée les factures chaque lundi).
// • Statuts : en attente de validation → validée (visible par le restaurant) → en attente de paiement → payée ; litige à tout moment avant « payée ».
// • AUCUN paiement n'est déclenché automatiquement : l'administrateur enregistre un règlement réellement effectué.
// • Chaque changement est inscrit dans « invlog » (jamais modifié ni effacé) ; une facture payée ne se modifie plus (règles Firebase).
// • PDF généré dans le navigateur à partir de la facture figée (aucun stockage payant) : identique à chaque téléchargement.
import { computeInvoice, verify, weekStart, nextSettle, invId, invNo, rateOf, NEXT, DAY, TZ } from './invcalc.js?v=__V__';
const TX = {
  fr: { sec: 'Facturation hebdomadaire', inv: 'Facture', no: 'N° de facture', per: 'Période', from: (a, b) => `du ${a} au ${b}`, rst: 'Restaurant', seller: 'Émetteur', buyer: 'Client (restaurant)',
    st: { pending: 'En attente de validation', validated: 'Validée', due: 'En attente de paiement', paid: 'Payée', dispute: 'Litige' }, all: 'Toutes',
    n: 'Commandes terminées', sales: 'Chiffre d’affaires', comm: 'Commissions Speed', cash: 'Encaissé en espèces', elec: 'Encaissé électroniquement (solde Speed)', direct: 'Commandes envoyées par le restaurant (sans commission)',
    wal: 'Part du restaurant déjà sur son solde Speed', cashComm: 'Commission due sur les ventes en espèces', adj: 'Remboursements et ajustements', net: 'Montant net',
    toR: 'À verser au restaurant', toS: 'À payer à Speed par le restaurant', zero: 'Rien à régler', rate: r => `Commission : ${r} %`,
    lines: 'Détail des commandes', date: 'Date', ord: 'Commande', amt: 'Montant', mode: 'Paiement', mCash: 'Espèces', mWal: 'Solde Speed', dir: 'direct',
    gen: 'Créer les factures de la semaine dernière', genWk: wk => `Créer les factures de la semaine ${wk}`, genOk: (n, s) => `${n} facture(s) créée(s), ${s} déjà existante(s).`, genNone: 'Aucune commande terminée cette semaine.',
    auto: 'Les factures sont créées automatiquement chaque lundi à 00:15 (heure de Syrie) pour la semaine écoulée. Le bouton ci-dessous sert seulement de secours : il ne crée jamais une facture déjà existante.',
    open: 'Détails', close: 'Fermer', check: 'Vérification des calculs', checkOk: '✓ Les montants correspondent au recalcul sur les commandes', checkKo: 'Écart avec le recalcul :', checkNa: 'Commandes de cette semaine non chargées : vérification impossible ici.',
    recalc: 'Recalculer (avant validation)', validate: 'Valider la facture', unvalidate: 'Revenir en attente', toDue: 'Passer en attente de paiement', pay: 'Enregistrer le règlement', disp: 'Signaler un litige', undisp: 'Réexaminer (retour en attente)',
    payT: 'Règlement réellement effectué', payMode: 'Mode de règlement', payRef: 'Référence (reçu, n° de transaction…)', payDate: 'Date du règlement', payGo: 'Confirmer : le règlement a été effectué',
    pm: { cash: 'Espèces', sham: 'Sham Cash', bank: 'Virement bancaire', other: 'Autre' }, payDone: (d, m) => `Payée le ${d} · ${m}`,
    payAsk: n => `Confirmez-vous que le règlement de la facture ${n} a réellement été effectué ? Cette action est définitive.`, payLow: 'Le solde Speed du restaurant est inférieur à sa part électronique de la semaine : vérifiez les paiements non encore crédités avant de régler.',
    adjAdd: 'Ajouter un ajustement', adjAmt: 'Montant (+ en faveur du restaurant, − en faveur de Speed)', adjWhy: 'Motif (remboursement, correction…)', adjGo: 'Ajouter', adjBad: 'Montant et motif obligatoires.',
    why: 'Motif du litige :', hist: 'Historique des validations', act: { gen: 'Facture créée', recalc: 'Recalculée', adj: 'Ajustement', validated: 'Validée', pending: 'Remise en attente', due: 'En attente de paiement', paid: 'Règlement enregistré', dispute: 'Litige' },
    none: 'Aucune facture.', pdf: 'PDF', wait: 'Préparation…', fail: 'PDF impossible pour le moment. Réessayez.', paidMark: 'PAYÉE', doc: 'Facture hebdomadaire', settle: 'Règlement', at: 'le',
    foot: 'Montants calculés automatiquement par Speed à partir des commandes terminées de la période. Les commandes annulées ou refusées ne sont pas facturées.',
    fin: 'Finances', bal: 'Solde actuel (solde Speed)', balS: 'Argent des commandes payées avec le solde Speed, conservé par Speed jusqu’au règlement hebdomadaire.', cur: 'Semaine en cours', curS: 'Montants provisoires, arrêtés lundi.',
    nextS: 'Prochain règlement', nextT: d => `Facture émise le lundi ${d}, réglée après validation par Speed`, history: 'Mes factures', noInv: 'Vos factures hebdomadaires apparaîtront ici.',
    noWd: 'Les retraits se font désormais uniquement par le règlement hebdomadaire de Speed (plus de demande de retrait depuis Speed Store).', oldWd: 'Demandes de retrait précédentes',
    nInv: n => `Nouvelle facture ${n} disponible`, nPaid: n => `Facture ${n} réglée`, nDue: n => `Facture ${n} en attente de paiement`,
    cSpeed: 'Coordonnées de Speed sur les factures', cName: 'Nom', cAddr: 'Adresse', cPh: 'Téléphone', cMail: 'E-mail', cId: 'Identifiant fiscal / registre (facultatif)', cSave: 'Enregistrer', cSaved: '✓ Enregistré (utilisé pour les prochaines factures)',
    err: 'Opération refusée. Réessayez.', fWk: 'Semaine', owner: 'Responsable', phone: 'Téléphone', zone: 'Zone', total: 'Total', count: n => `${n} facture(s)` },
  ar: { sec: 'الفوترة الأسبوعية', inv: 'فاتورة', no: 'رقم الفاتورة', per: 'الفترة', from: (a, b) => `من ${a} إلى ${b}`, rst: 'المطعم', seller: 'المُصدِر', buyer: 'العميل (المطعم)',
    st: { pending: 'بانتظار التحقق', validated: 'مُعتمدة', due: 'بانتظار الدفع', paid: 'مدفوعة', dispute: 'نزاع' }, all: 'الكل',
    n: 'الطلبات المنجزة', sales: 'رقم المبيعات', comm: 'عمولات Speed', cash: 'المحصّل نقداً', elec: 'المحصّل إلكترونياً (رصيد Speed)', direct: 'طلبات أرسلها المطعم (بلا عمولة)',
    wal: 'حصة المطعم الموجودة في رصيده بـ Speed', cashComm: 'العمولة المستحقة على المبيعات النقدية', adj: 'المبالغ المستردة والتعديلات', net: 'المبلغ الصافي',
    toR: 'يُدفع للمطعم', toS: 'يدفعه المطعم لـ Speed', zero: 'لا شيء للتسوية', rate: r => `العمولة: ${r} %`,
    lines: 'تفاصيل الطلبات', date: 'التاريخ', ord: 'الطلب', amt: 'المبلغ', mode: 'الدفع', mCash: 'نقداً', mWal: 'رصيد Speed', dir: 'مباشر',
    gen: 'إنشاء فواتير الأسبوع الماضي', genWk: wk => `إنشاء فواتير أسبوع ${wk}`, genOk: (n, s) => `أُنشئت ${n} فاتورة، و${s} موجودة مسبقاً.`, genNone: 'لا توجد طلبات منجزة هذا الأسبوع.',
    auto: 'تُنشأ الفواتير تلقائياً كل يوم اثنين الساعة 00:15 (بتوقيت سوريا) عن الأسبوع الماضي. الزر أدناه احتياطي فقط ولا ينشئ فاتورة موجودة مسبقاً.',
    open: 'التفاصيل', close: 'إغلاق', check: 'التحقق من الحسابات', checkOk: '✓ المبالغ مطابقة لإعادة الحساب من الطلبات', checkKo: 'فرق مع إعادة الحساب:', checkNa: 'طلبات هذا الأسبوع غير محمّلة: لا يمكن التحقق هنا.',
    recalc: 'إعادة الحساب (قبل الاعتماد)', validate: 'اعتماد الفاتورة', unvalidate: 'إرجاع إلى الانتظار', toDue: 'تحويل إلى بانتظار الدفع', pay: 'تسجيل الدفع', disp: 'الإبلاغ عن نزاع', undisp: 'إعادة الفحص (إرجاع إلى الانتظار)',
    payT: 'دفعة تمت فعلاً', payMode: 'طريقة الدفع', payRef: 'المرجع (إيصال، رقم العملية…)', payDate: 'تاريخ الدفع', payGo: 'تأكيد: تمّ الدفع فعلاً',
    pm: { cash: 'نقداً', sham: 'شام كاش', bank: 'تحويل بنكي', other: 'أخرى' }, payDone: (d, m) => `دُفعت بتاريخ ${d} · ${m}`,
    payAsk: n => `هل تؤكد أن دفع الفاتورة ${n} تمّ فعلاً؟ هذا الإجراء نهائي.`, payLow: 'رصيد المطعم في Speed أقل من حصته الإلكترونية لهذا الأسبوع: تحقّق من المبالغ غير المضافة بعد قبل الدفع.',
    adjAdd: 'إضافة تعديل', adjAmt: 'المبلغ (+ لصالح المطعم، − لصالح Speed)', adjWhy: 'السبب (استرداد، تصحيح…)', adjGo: 'إضافة', adjBad: 'المبلغ والسبب إلزاميان.',
    why: 'سبب النزاع:', hist: 'سجل الاعتمادات', act: { gen: 'أُنشئت الفاتورة', recalc: 'أُعيد الحساب', adj: 'تعديل', validated: 'اعتُمدت', pending: 'أُرجعت للانتظار', due: 'بانتظار الدفع', paid: 'سُجّل الدفع', dispute: 'نزاع' },
    none: 'لا توجد فواتير.', pdf: 'PDF', wait: 'جارٍ التحضير…', fail: 'تعذّر إنشاء PDF حالياً. أعد المحاولة.', paidMark: 'مدفوعة', doc: 'فاتورة أسبوعية', settle: 'التسوية', at: 'بتاريخ',
    foot: 'مبالغ محسوبة تلقائياً من Speed اعتماداً على الطلبات المنجزة خلال الفترة. الطلبات الملغاة أو المرفوضة لا تُفوتر.',
    fin: 'المالية', bal: 'الرصيد الحالي (رصيد Speed)', balS: 'أموال الطلبات المدفوعة من رصيد Speed، تحفظها Speed حتى التسوية الأسبوعية.', cur: 'الأسبوع الحالي', curS: 'مبالغ مؤقتة، تُقفل يوم الاثنين.',
    nextS: 'التسوية القادمة', nextT: d => `تصدر الفاتورة يوم الاثنين ${d} وتُدفع بعد اعتمادها من Speed`, history: 'فواتيري', noInv: 'ستظهر فواتيرك الأسبوعية هنا.',
    noWd: 'أصبحت السحوبات تتم فقط عبر التسوية الأسبوعية من Speed (لا طلب سحب من Speed Store بعد الآن).', oldWd: 'طلبات السحب السابقة',
    nInv: n => `فاتورة جديدة ${n} متاحة`, nPaid: n => `تمّ دفع الفاتورة ${n}`, nDue: n => `الفاتورة ${n} بانتظار الدفع`,
    cSpeed: 'بيانات Speed على الفواتير', cName: 'الاسم', cAddr: 'العنوان', cPh: 'الهاتف', cMail: 'البريد الإلكتروني', cId: 'الرقم الضريبي / السجل (اختياري)', cSave: 'حفظ', cSaved: '✓ حُفظ (يُستعمل في الفواتير القادمة)',
    err: 'رُفضت العملية. أعد المحاولة.', fWk: 'الأسبوع', owner: 'المسؤول', phone: 'الهاتف', zone: 'المنطقة', total: 'المجموع', count: n => `${n} فاتورة` },
  en: { sec: 'Weekly invoicing', inv: 'Invoice', no: 'Invoice no.', per: 'Period', from: (a, b) => `${a} to ${b}`, rst: 'Restaurant', seller: 'Issuer', buyer: 'Customer (restaurant)',
    st: { pending: 'Awaiting validation', validated: 'Validated', due: 'Awaiting payment', paid: 'Paid', dispute: 'Dispute' }, all: 'All',
    n: 'Completed orders', sales: 'Sales', comm: 'Speed commissions', cash: 'Collected in cash', elec: 'Collected electronically (Speed balance)', direct: 'Orders sent by the restaurant (no commission)',
    wal: 'Restaurant share already on its Speed balance', cashComm: 'Commission due on cash sales', adj: 'Refunds and adjustments', net: 'Net amount',
    toR: 'To be paid to the restaurant', toS: 'To be paid to Speed by the restaurant', zero: 'Nothing to settle', rate: r => `Commission: ${r} %`,
    lines: 'Order details', date: 'Date', ord: 'Order', amt: 'Amount', mode: 'Payment', mCash: 'Cash', mWal: 'Speed balance', dir: 'direct',
    gen: 'Create last week’s invoices', genWk: wk => `Create invoices for week ${wk}`, genOk: (n, s) => `${n} invoice(s) created, ${s} already existed.`, genNone: 'No completed order that week.',
    auto: 'Invoices are created automatically every Monday at 00:15 (Syria time) for the past week. The button below is only a fallback: it never creates an invoice that already exists.',
    open: 'Details', close: 'Close', check: 'Calculation check', checkOk: '✓ Amounts match a fresh calculation from the orders', checkKo: 'Difference with a fresh calculation:', checkNa: 'This week’s orders are not loaded: cannot check here.',
    recalc: 'Recalculate (before validation)', validate: 'Validate invoice', unvalidate: 'Back to pending', toDue: 'Mark as awaiting payment', pay: 'Record payment', disp: 'Report a dispute', undisp: 'Re-examine (back to pending)',
    payT: 'Payment actually made', payMode: 'Payment method', payRef: 'Reference (receipt, transaction no.…)', payDate: 'Payment date', payGo: 'Confirm: the payment was made',
    pm: { cash: 'Cash', sham: 'Sham Cash', bank: 'Bank transfer', other: 'Other' }, payDone: (d, m) => `Paid on ${d} · ${m}`,
    payAsk: n => `Do you confirm the payment of invoice ${n} was actually made? This is final.`, payLow: 'The restaurant’s Speed balance is lower than its electronic share for the week: check credits not yet received before paying.',
    adjAdd: 'Add an adjustment', adjAmt: 'Amount (+ for the restaurant, − for Speed)', adjWhy: 'Reason (refund, correction…)', adjGo: 'Add', adjBad: 'Amount and reason are required.',
    why: 'Reason for the dispute:', hist: 'Validation history', act: { gen: 'Invoice created', recalc: 'Recalculated', adj: 'Adjustment', validated: 'Validated', pending: 'Back to pending', due: 'Awaiting payment', paid: 'Payment recorded', dispute: 'Dispute' },
    none: 'No invoices.', pdf: 'PDF', wait: 'Preparing…', fail: 'PDF not available right now. Try again.', paidMark: 'PAID', doc: 'Weekly invoice', settle: 'Settlement', at: 'on',
    foot: 'Amounts calculated automatically by Speed from the orders completed during the period. Cancelled or refused orders are not invoiced.',
    fin: 'Finances', bal: 'Current balance (Speed balance)', balS: 'Money from orders paid with the Speed balance, held by Speed until the weekly settlement.', cur: 'Current week', curS: 'Provisional amounts, closed on Monday.',
    nextS: 'Next settlement', nextT: d => `Invoice issued on Monday ${d}, paid after Speed’s validation`, history: 'My invoices', noInv: 'Your weekly invoices will appear here.',
    noWd: 'Withdrawals now happen only through Speed’s weekly settlement (no more withdrawal requests from Speed Store).', oldWd: 'Previous withdrawal requests',
    nInv: n => `New invoice ${n} available`, nPaid: n => `Invoice ${n} paid`, nDue: n => `Invoice ${n} awaiting payment`,
    cSpeed: 'Speed details on invoices', cName: 'Name', cAddr: 'Address', cPh: 'Phone', cMail: 'E-mail', cId: 'Tax / registry ID (optional)', cSave: 'Save', cSaved: '✓ Saved (used for the next invoices)',
    err: 'Operation refused. Try again.', fWk: 'Week', owner: 'Manager', phone: 'Phone', zone: 'Area', total: 'Total', count: n => `${n} invoice(s)` } };
export const SELLER0 = { name: 'Speed', addr: 'Soueïda, Syrie', ph: '', em: 'support@speedsweida.com', web: 'speedsweida.com', tid: '' };
const MODES = ['cash', 'sham', 'bank', 'other'];

export function initInvoices(ctx) {
  const esc = ctx.esc, L = () => TX[ctx.lang()] || TX.fr, s = (k, ...a) => { const v = L()[k] ?? TX.fr[k]; return typeof v === 'function' ? v(...a) : v; };
  const loc = () => ({ fr: 'fr-FR', ar: 'ar-SY', en: 'en-GB' }[ctx.lang()] || 'fr-FR');
  const dfmt = ts => new Date(ts + TZ).toLocaleDateString(loc(), { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
  const m = c => ((+c || 0) < 0 ? '− ' : '') + ctx.money(Math.abs(+c || 0) / 100), span = inv => s('from', dfmt(inv.wk), dfmt(inv.wk + 6 * DAY));
  const netTxt = c => c > 0 ? s('toR') : c < 0 ? s('toS') : s('zero');
  const chip = st => `<span class="ivst ivs-${esc(st)}">${esc(L().st[st] || st)}</span>`;
  let F = {}, INV = [], LOG = {}, open = null, flt = 'all', msg = '', busy = false, stopW = null, stopL = null, payF = null, adjF = null;

  // ---------- données ----------
  function watchStore(rid) { if (stopW || !ctx.store()) return; stopW = ctx.store().watch('inv', [['rid', '==', rid], ['pub', '==', true]], d => { INV = (d || []).sort((a, b) => b.wk - a.wk); ctx.rerender(); }); }
  function watchAdmin() { if (stopW || !ctx.store()) return; const st = ctx.store();
    stopW = st.watch('inv', [['wk', '>=', weekStart(Date.now()) - 16 * 7 * DAY]], d => { INV = (d || []).sort((a, b) => b.wk - a.wk || (a.rname || '').localeCompare(b.rname || '')); ctx.rerender(); });
    stopL = st.watch('invlog', [['at', '>=', Date.now() - 120 * DAY]], d => { LOG = {}; (d || []).forEach(x => (LOG[x.inv] = LOG[x.inv] || []).push(x)); Object.values(LOG).forEach(a => a.sort((x, y) => x.rev - y.rev)); ctx.rerender(); }); }
  const list = () => INV;

  // ---------- document (HTML → PDF) ----------
  function docHtml(inv) {
    const lg = ctx.lang(), sel = { ...SELLER0, ...(inv.seller || {}) }, b = inv.buyer || {}, paid = inv.status === 'paid';
    const rows = (inv.lines || []).map(l => `<tr><td>${esc(dfmt(l.at))}</td><td>${esc(l.no)}</td><td class="n">${esc(m(l.subC))}</td><td class="n">${esc(m(l.commC))}</td><td>${esc(l.pay === 'wallet' ? s('mWal') : s('mCash'))}${l.direct ? ' · ' + esc(s('dir')) : ''}</td></tr>`).join('');
    const r = (k, v, c = '') => `<div class="${c}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`;
    return `<div class="stdoc ivdoc" dir="${lg === 'ar' ? 'rtl' : 'ltr'}" lang="${lg}">${paid ? `<div class="ivpaid">${esc(s('paidMark'))}</div>` : ''}
      <div class="sth"><div class="ivlogo"><img src="icons/icon-192.png" alt="" width="52" height="52"><div><div class="stlogo">Speed</div><div class="stsub">${esc(sel.web || '')}</div></div></div>
        <div class="stt"><b>${esc(s('doc'))}</b><span>${esc(s('no'))} : ${esc(inv.no)}</span><span>${esc(s('per'))} : ${esc(span(inv))}</span></div></div>
      <div class="ivparties"><div><span>${esc(s('seller'))}</span><b>${esc(sel.name)}</b>${[sel.addr, sel.ph, sel.em, sel.tid].filter(Boolean).map(x => `<div>${esc(x)}</div>`).join('')}</div>
        <div><span>${esc(s('buyer'))}</span><b>${esc(b.name || inv.rname || '—')}</b>${[b.owner, b.zone, b.ph].filter(Boolean).map(x => `<div>${esc(x)}</div>`).join('')}</div></div>
      <div class="sttot ivtot">${r(s('n'), String(inv.n))}${r(s('sales'), m(inv.salesC))}${r(s('comm') + ' (' + inv.rate + ' %)', '− ' + m(inv.commC))}${r(s('cash'), m(inv.cashC))}${r(s('elec'), m(inv.elecC))}
        ${inv.nDirect ? r(s('direct'), inv.nDirect + ' · ' + m(inv.directC)) : ''}${r(s('wal'), m(inv.walC))}${r(s('cashComm'), '− ' + m(inv.cashCommC))}
        ${(inv.adj || []).map(a => r(s('adj') + ' : ' + a.why, (a.amtC > 0 ? '+ ' : '− ') + m(Math.abs(a.amtC)))).join('')}
        ${r(s('net') + ' — ' + netTxt(inv.netC), m(Math.abs(inv.netC)), 'big')}
        ${paid ? r(s('settle'), s('payDone', dfmt(inv.payAt), L().pm[inv.payMode] || inv.payMode) + (inv.payRef ? ' · ' + inv.payRef : ''), 'due') : ''}</div>
      ${rows ? `<h4>${esc(s('lines'))}</h4><table><thead><tr><th>${esc(s('date'))}</th><th>${esc(s('ord'))}</th><th>${esc(s('amt'))}</th><th>${esc(s('comm'))}</th><th>${esc(s('mode'))}</th></tr></thead><tbody>${rows}</tbody></table>` : ''}
      <p class="stfoot">${esc(s('foot'))}<br>${esc(s('rate', inv.rate))}</p></div>`;
  }
  const load = src => new Promise((ok, ko) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = ko; document.head.appendChild(e); });
  async function pdf(inv, btn) {
    const old = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = s('wait'); }
    const host = document.createElement('div'); host.className = 'sthost'; host.innerHTML = docHtml(inv); document.body.appendChild(host);
    const name = `Speed-facture-${inv.no}.pdf`;
    try {
      if (ctx.pdfStub) { window.__lastInvPdf = { name, text: host.innerText }; window.__lastInvHtml = host.innerHTML; return; }   // tests : contenu vérifié sans télécharger les bibliothèques
      await load('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      await load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      await (document.fonts ? document.fonts.ready : Promise.resolve());
      await Promise.all([...host.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const cv = await window.html2canvas(host.firstElementChild, { scale: 2, backgroundColor: '#ffffff' });
      const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' }), W = 210, H = 297, ph = cv.width * H / W;
      for (let y = 0, i = 0; y < cv.height; y += ph, i++) {
        const part = document.createElement('canvas'); part.width = cv.width; part.height = Math.min(ph, cv.height - y);
        part.getContext('2d').drawImage(cv, 0, y, cv.width, part.height, 0, 0, cv.width, part.height);
        if (i) doc.addPage(); doc.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, part.height * W / cv.width);
      }
      doc.setProperties({ title: `${s('doc')} ${inv.no}`, author: 'Speed' });
      if (ctx.native && ctx.native()) await ctx.native()({ name, data: doc.output('datauristring').split(',')[1] }); else doc.save(name);
    } catch (e) { console.warn(e); alert(s('fail')); }
    finally { host.remove(); if (btn) { btn.disabled = false; btn.textContent = old; } }
  }

  // ---------- Speed Store : finances du restaurant ----------
  function storeHtml(rid) {
    watchStore(rid);
    const now = Date.now(), wk = weekStart(now), rate = ctx.rate(), cur = computeInvoice({ rid, wk, orders: ctx.orders(), rate });
    const k = (lbl, v, c = '') => `<div class="${c}"><span>${esc(lbl)}</span><b>${esc(v)}</b></div>`;
    const hist = INV.map(i => `<div class="ivrow"><div><b>${esc(i.no)}</b> ${chip(i.status)}<div class="note">${esc(span(i))} · ${esc(s('n'))} ${i.n}</div><div class="ivamt ${i.netC >= 0 ? 'pos' : 'neg'}">${esc(netTxt(i.netC))} : <b>${esc(m(Math.abs(i.netC)))}</b>${i.status === 'paid' ? ` · ${esc(s('payDone', dfmt(i.payAt), L().pm[i.payMode] || i.payMode))}` : ''}</div></div>
      <button data-iv="pdf" data-id="${esc(i.id)}">⬇️ ${esc(s('pdf'))}</button></div>`).join('');
    return `<div class="card ivstore"><div class="ivbal"><span>💳 ${esc(s('bal'))}</span><b>${esc(m(ctx.balC()))}</b><p class="note">${esc(s('balS'))}</p></div>
      <h3>${esc(s('cur'))} <span class="note">${esc(span({ wk }))}</span></h3><p class="note">${esc(s('curS'))}</p>
      <div class="ivk">${k(s('sales'), m(cur.salesC))}${k(s('comm') + ' (' + rate + ' %)', m(cur.commC))}${k(s('cash'), m(cur.cashC))}${k(s('elec'), m(cur.elecC))}
        ${k(s('net') + ' — ' + netTxt(cur.netC), m(Math.abs(cur.netC)), 'big ' + (cur.netC >= 0 ? 'pos' : 'neg'))}${k(s('nextS'), dfmt(nextSettle(now)))}</div>
      <p class="note">📅 ${esc(s('nextT', dfmt(nextSettle(now))))}</p>
      <h3>🧾 ${esc(s('history'))}</h3>${hist || `<p class="note">${esc(s('noInv'))}</p>`}
      <p class="note ivnowd">ℹ️ ${esc(s('noWd'))}</p></div>`;
  }
  // notifications du centre de Speed Store (aucune lecture en plus : factures déjà suivies)
  function events() {
    const E = []; INV.forEach(i => {
      if (i.pubAt) E.push({ id: i.id + ':pub', at: i.pubAt, k: 'inv', txt: s('nInv', i.no) });
      if (i.dueAt && i.status !== 'paid') E.push({ id: i.id + ':due', at: i.dueAt, k: 'inv', txt: s('nDue', i.no) });
      if (i.status === 'paid' && i.payRec) E.push({ id: i.id + ':paid', at: i.payRec, k: 'invp', txt: s('nPaid', i.no) }); });
    return E;
  }

  // ---------- Speed Admin : rubrique « Facturation hebdomadaire » ----------
  function buyerOf(rid) { const r = ctx.restos().find(x => x.id === rid) || {}, p = ctx.priv(rid) || {}; const x = p.resto || {};
    return { name: r.name || x.rn || '', owner: [x.fn, x.ln].filter(Boolean).join(' ') || r.owner || '', zone: ctx.place(r.at) || '', ph: x.ph || r.phone || '' }; }
  function fresh(inv) { const r = ctx.restos().find(x => x.id === inv.rid) || {};
    return computeInvoice({ rid: inv.rid, wk: inv.wk, orders: ctx.orders(), rate: rateOf(inv.rid, r, ctx.tarifs()), adj: inv.adj || [], resto: r }); }
  const loaded = wk => ctx.ordersFrom() <= wk;
  async function logged(inv, upd, act, extra = {}) {
    const { ops = [], ...ex } = extra, st = ctx.store(), rev = (inv.rev || 1) + 1, to = upd.status || inv.status, now = Date.now();
    const log = { inv: inv.id, no: inv.no, rid: inv.rid, rev, act, from: inv.status, to, by: ctx.uid(), byName: ctx.name(), at: now, netC: upd.netC ?? inv.netC, ...ex };
    await st.batch([['inv', inv.id, { ...upd, rev, upd: now }], ['invlog', inv.id + '_' + rev, log], ...ops]);
    if (['validated', 'due', 'paid'].includes(to) && to !== inv.status && ctx.push) ctx.push('inv', inv.id);
  }
  // création (secours manuel ; le service planifié fait la même chose chaque lundi) : jamais deux fois la même facture
  async function generate(wk) {
    const st = ctx.store(), seller = { ...SELLER0, ...(ctx.billing() || {}) }; let made = 0, skip = 0;
    const rids = [...new Set(ctx.orders().filter(o => o.rid && !String(o.rid).startsWith('sample') && o.status === 3 && (o.doneAt || 0) >= wk && (o.doneAt || 0) < wk + 7 * DAY).map(o => o.rid))];
    for (const rid of rids) {
      const id = invId(wk, rid); if (INV.some(x => x.id === id)) { skip++; continue; }
      if (st.get) { try { if (await st.get('inv', id)) { skip++; continue; } } catch (e) {} }
      const r = ctx.restos().find(x => x.id === rid) || {}, c = computeInvoice({ rid, wk, orders: ctx.orders(), rate: rateOf(rid, r, ctx.tarifs()), resto: r });
      if (!c.n) continue; const now = Date.now();
      const inv = { ...c, id, seller, buyer: buyerOf(rid), status: 'pending', pub: false, rev: 1, at: now, upd: now, gen: 'admin' };
      try { await st.batch([['inv', id, inv], ['invlog', id + '_1', { inv: id, no: c.no, rid, rev: 1, act: 'gen', from: '', to: 'pending', by: ctx.uid(), byName: ctx.name(), at: now, netC: c.netC }]]); made++; }
      catch (e) { console.warn('inv', e); skip++; }
    }
    return { made, skip, any: rids.length };
  }
  function adminHtml() {
    watchAdmin();
    const ro = !ctx.can('finance'), w0 = weekStart(Date.now()), last = w0 - 7 * DAY;
    const L0 = INV.filter(i => flt === 'all' || i.status === flt), cnt = st => INV.filter(i => i.status === st).length;
    const card = i => { const isO = open === i.id, f = isO && loaded(i.wk) ? fresh(i) : null, d = f ? verify(i, f) : null, nx = NEXT[i.status] || [];
      const bal = ctx.walC(i.rid), lowBal = i.walC > 0 && bal < i.walC;
      return `<div class="card ivcard ${isO ? 'on' : ''}"><div class="ivhead" data-iv="open" data-id="${esc(i.id)}"><div><b>${esc(i.rname || buyerOf(i.rid).name || i.rid)}</b> ${chip(i.status)}<div class="note">${esc(i.no)} · ${esc(span(i))} · ${esc(s('n'))} ${i.n}</div></div>
        <div class="ivamt ${i.netC >= 0 ? 'pos' : 'neg'}"><small>${esc(netTxt(i.netC))}</small><b>${esc(m(Math.abs(i.netC)))}</b></div></div>
        ${isO ? `<div class="ivbody">
          <div class="ivk">${[['sales', i.salesC], ['comm', i.commC], ['cash', i.cashC], ['elec', i.elecC], ['wal', i.walC], ['cashComm', i.cashCommC], ['adj', i.adjC]].map(([k, v]) => `<div><span>${esc(s(k))}</span><b>${esc(m(v))}</b></div>`).join('')}</div>
          <p class="note"><b>${esc(s('check'))} :</b> ${d == null ? esc(s('checkNa')) : d.length ? `<span class="err">${esc(s('checkKo'))} ${d.map(x => esc(x.k + ' ' + m(x.saved) + ' → ' + m(x.now))).join(' · ')}</span>` : esc(s('checkOk'))}</p>
          ${(i.adj || []).length ? `<div class="note">${(i.adj || []).map(a => `• ${esc(a.why)} : ${esc((a.amtC > 0 ? '+' : '−') + m(Math.abs(a.amtC)))} <small>(${esc(a.byName || '')})</small>`).join('<br>')}</div>` : ''}
          ${i.status === 'paid' ? `<p class="ivpaidl">✓ ${esc(s('payDone', dfmt(i.payAt), L().pm[i.payMode] || i.payMode))}${i.payRef ? ' · ' + esc(i.payRef) : ''} · ${esc(i.payByName || '')}</p>` : ''}
          ${i.dispute && i.status === 'dispute' ? `<p class="err">⚠️ ${esc(i.dispute)}</p>` : ''}
          ${ro ? '' : `<div class="acts">
            ${i.status === 'pending' && d && d.length ? `<button data-iv="recalc" data-id="${esc(i.id)}">${esc(s('recalc'))}</button>` : ''}
            ${nx.includes('validated') ? `<button class="pri" data-iv="validated" data-id="${esc(i.id)}" ${d && d.length ? 'disabled' : ''}>✓ ${esc(s('validate'))}</button>` : ''}
            ${nx.includes('due') ? `<button class="pri" data-iv="due" data-id="${esc(i.id)}">${esc(s('toDue'))}</button>` : ''}
            ${nx.includes('paid') ? `<button class="pri" data-iv="payf" data-id="${esc(i.id)}">💵 ${esc(s('pay'))}</button>` : ''}
            ${nx.includes('pending') ? `<button data-iv="pending" data-id="${esc(i.id)}">${esc(i.status === 'dispute' ? s('undisp') : s('unvalidate'))}</button>` : ''}
            ${nx.includes('dispute') ? `<button class="txtb" data-iv="dispute" data-id="${esc(i.id)}">⚠️ ${esc(s('disp'))}</button>` : ''}
            ${i.status === 'pending' ? `<button data-iv="adjf" data-id="${esc(i.id)}">± ${esc(s('adjAdd'))}</button>` : ''}
            <button data-iv="pdf" data-id="${esc(i.id)}">⬇️ ${esc(s('pdf'))}</button></div>`}
          ${adjF === i.id ? `<div class="ivform"><label><span>${esc(s('adjAmt'))}</span><input type="number" step="any" data-ivf="adjAmt" value="${esc(F.adjAmt || '')}"></label><label><span>${esc(s('adjWhy'))}</span><input maxlength="120" data-ivf="adjWhy" value="${esc(F.adjWhy || '')}"></label><button class="pri" data-iv="adj" data-id="${esc(i.id)}">${esc(s('adjGo'))}</button></div>` : ''}
          ${payF === i.id ? `<div class="ivform"><b>${esc(s('payT'))}</b>${lowBal ? `<p class="err">${esc(s('payLow'))}</p>` : ''}
            <label><span>${esc(s('payMode'))}</span><select data-ivf="payMode">${MODES.map(k => `<option value="${k}" ${(F.payMode || 'cash') === k ? 'selected' : ''}>${esc(L().pm[k])}</option>`).join('')}</select></label>
            <label><span>${esc(s('payRef'))}</span><input maxlength="80" data-ivf="payRef" value="${esc(F.payRef || '')}"></label><label><span>${esc(s('payDate'))}</span><input type="date" data-ivf="payDate" value="${esc(F.payDate || new Date().toISOString().slice(0, 10))}"></label>
            <button class="pri" data-iv="paid" data-id="${esc(i.id)}" ${lowBal ? 'disabled' : ''}>${esc(s('payGo'))}</button></div>` : ''}
          <details class="ivlines"><summary>${esc(s('lines'))} (${(i.lines || []).length})</summary><table class="stack"><tbody>${(i.lines || []).map(l => `<tr><td>${esc(dfmt(l.at))}</td><td>${esc(l.no)}</td><td class="n">${esc(m(l.subC))}</td><td class="n">${esc(m(l.commC))}</td><td>${esc(l.pay === 'wallet' ? s('mWal') : s('mCash'))}${l.direct ? ' · ' + esc(s('dir')) : ''}</td></tr>`).join('')}</tbody></table></details>
          <details class="ivlog" open><summary>${esc(s('hist'))}</summary>${(LOG[i.id] || []).map(x => `<div class="note">${esc(new Date(x.at).toLocaleString(loc()))} · <b>${esc(L().act[x.act] || x.act)}</b> · ${esc(x.byName || x.by || '')}${x.why ? ' · ' + esc(x.why) : ''}</div>`).join('') || '<div class="note">—</div>'}</details>
        </div>` : ''}</div>`; };
    const B = ctx.billing() || {}, sel = { ...SELLER0, ...B };
    return `<section class="apanel ivadm"><p class="note">${esc(s('auto'))}</p>
      ${ro ? '' : `<div class="acts"><button class="pri" data-iv="gen" data-wk="${last}" ${busy ? 'disabled' : ''}>${esc(s('genWk', s('from', dfmt(last), dfmt(last + 6 * DAY))))}</button></div>`}
      ${msg ? `<p class="note" aria-live="polite">${esc(msg)}</p>` : ''}
      <div class="fchips">${['all', 'pending', 'validated', 'due', 'paid', 'dispute'].map(k => `<button data-iv="flt" data-k="${k}" class="${flt === k ? 'on' : ''}">${esc(k === 'all' ? s('all') : L().st[k])}${k === 'all' ? '' : ' · ' + cnt(k)}</button>`).join('')}</div>
      ${L0.length ? L0.map(card).join('') : `<div class="empty">${esc(s('none'))}</div>`}
      ${ro ? '' : `<details class="card"><summary>🏢 ${esc(s('cSpeed'))}</summary>${[['name', 'cName'], ['addr', 'cAddr'], ['ph', 'cPh'], ['em', 'cMail'], ['tid', 'cId']].map(([k, l]) => `<label><span>${esc(s(l))}</span><input maxlength="120" data-ivc="${k}" value="${esc(sel[k] || '')}"></label>`).join('')}<button class="pri" data-iv="csave">${esc(s('cSave'))}</button></details>`}</section>`;
  }
  const val = k => { const e = document.querySelector(`[data-ivf="${k}"]`); return String(e ? e.value : F[k] || '').trim(); };
  const keepF = e => { const i = e.target.closest && e.target.closest('[data-ivf]'); if (i) F[i.dataset.ivf] = i.value; };
  document.addEventListener('input', keepF); document.addEventListener('change', keepF);
  async function act(a, b) {
    const id = b.dataset.id, inv = INV.find(x => x.id === id);
    if (a === 'pdf') { if (inv) pdf(inv, b); return; }
    if (a === 'open') { open = open === id ? null : id; payF = adjF = null; return ctx.rerender(); }
    if (a === 'flt') { flt = b.dataset.k; return ctx.rerender(); }
    if (!ctx.can('finance')) return;
    try {
      if (a === 'gen') { busy = true; ctx.rerender(); const r = await generate(+b.dataset.wk); msg = r.any ? s('genOk', r.made, r.skip) : s('genNone'); busy = false; return ctx.rerender(); }
      if (a === 'csave') { const d = {}; document.querySelectorAll('[data-ivc]').forEach(i => d[i.dataset.ivc] = i.value.trim().slice(0, 120)); await ctx.store().put('config', 'billing', { ...d, at: Date.now(), by: ctx.uid() }, 'set'); msg = s('cSaved'); return ctx.rerender(); }
      if (!inv) return;
      if (a === 'payf') { payF = payF === id ? null : id; adjF = null; F = {}; return ctx.rerender(); }
      if (a === 'adjf') { adjF = adjF === id ? null : id; payF = null; F = {}; return ctx.rerender(); }
      if (a === 'recalc' && inv.status === 'pending') { const f = fresh(inv); await logged(inv, { n: f.n, salesC: f.salesC, commC: f.commC, directC: f.directC, nDirect: f.nDirect, cashC: f.cashC, elecC: f.elecC, walC: f.walC, cashCommC: f.cashCommC, adj: f.adj, adjC: f.adjC, netC: f.netC, lines: f.lines, rate: f.rate }, 'recalc'); return; }
      if (a === 'adj' && inv.status === 'pending') {
        const amtC = Math.round(+String(val('adjAmt')).replace(',', '.') * 100) || 0, why = val('adjWhy').slice(0, 120);
        if (!amtC || why.length < 3) { alert(s('adjBad')); return; }
        const adj = [...(inv.adj || []), { amtC, why, by: ctx.uid(), byName: ctx.name(), at: Date.now() }], adjC = adj.reduce((x, y) => x + y.amtC, 0);
        await logged(inv, { adj, adjC, netC: inv.walC - inv.cashCommC + adjC }, 'adj', { why, amtC }); adjF = null; F = {}; return;
      }
      if (['validated', 'due', 'pending'].includes(a) && (NEXT[inv.status] || []).includes(a)) {
        const now = Date.now(), up = { status: a, pub: !!inv.pub || a === 'validated' || a === 'due' };
        if (a === 'validated') { up.valAt = now; up.valBy = ctx.uid(); up.valByName = ctx.name(); if (!inv.pubAt) up.pubAt = now; }
        if (a === 'due') up.dueAt = now;
        await logged(inv, up, a); return;
      }
      if (a === 'dispute' && (NEXT[inv.status] || []).includes('dispute')) { const w = (prompt(s('why')) || '').trim().slice(0, 200); if (w.length < 3) return; await logged(inv, { status: 'dispute', dispute: w }, 'dispute', { why: w }); return; }
      if (a === 'paid' && inv.status === 'due') {
        const mode = val('payMode'), ref = val('payRef').slice(0, 80), dt = val('payDate'); if (!MODES.includes(mode) || !dt) return;
        if (!confirm(s('payAsk', inv.no))) return;
        const now = Date.now(), payAt = new Date(dt + 'T12:00:00Z').getTime() - TZ, ops = [];
        if (inv.walC > 0) { const bal = await ctx.walFresh(inv.rid); if (bal < inv.walC) { alert(s('payLow')); return; } ops.push(['wallets', inv.rid, { bal: bal - inv.walC, op: 'inv', ref: inv.id, at: now }]); }
        if (inv.cashCommC > 0) ops.push(['cashset', 'inv_' + inv.id, { who: inv.rid, kind: 'r', name: inv.rname || '', amt: inv.cashCommC / 100, exp: inv.cashCommC / 100, gap: false, ref: inv.no, st: 'recorded', inv: inv.id, by: ctx.uid(), byName: ctx.name(), at: now }]);
        b.disabled = true;
        await logged(inv, { status: 'paid', paidC: inv.netC, payAt, payRec: now, payMode: mode, payRef: ref, payBy: ctx.uid(), payByName: ctx.name() }, 'paid', { mode, ref, ops });
        payF = null; F = {}; return;
      }
    } catch (e) { console.warn('inv', e); busy = false; alert(s('err')); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-iv]'); if (!b) return; act(b.dataset.iv, b); });
  return { startAdmin: watchAdmin, t: s, storeHtml, adminHtml, events, list, pdf, docHtml, generate, key: () => INV.map(i => i.id + i.rev + i.status).join() + (LOG && Object.keys(LOG).length) + flt + open + payF + adjF + msg + busy };
}
