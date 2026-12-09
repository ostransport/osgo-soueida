// Speed Admin › Finance › Trésorerie et dépenses (propriétaire et équipe finance).
// Apports personnels (capital ou avance remboursable), dépenses, remboursements d'avances : collection « treso »,
// totalement séparée des soldes des chauffeurs, restaurants et clients (« wallets »). Les apports ne sont jamais du
// chiffre d'affaires : les recettes réelles viennent des commissions Speed sur les commandes livrées.
// Aucune modification ni suppression : une erreur se corrige par une contre-passation (opération « annulation » motivée).
// Montants enregistrés dans leur devise (EUR, USD, SYP) + équivalent en dollars au taux du jour (monnaie comptable de Speed).
export const KINDS = ['cap', 'adv', 'exp', 'rep'];
export const CURS = ['EUR', 'USD', 'SYP'];
export const PAYS = ['cash', 'bank', 'card', 'sham', 'mobile', 'other'];
export const CATS = { cap: ['capital'], adv: ['advance'], rep: ['repay'], exp: ['mkt', 'staff', 'it', 'phone', 'fuel', 'rent', 'equip', 'legal', 'bank', 'bonus', 'other'] };
const TX = {
  fr: { title: 'Trésorerie et dépenses', sub: 'Vos apports personnels et toutes les dépenses de Speed. Les apports ne sont pas du chiffre d’affaires ; cette trésorerie est séparée des soldes des chauffeurs, restaurants et clients.',
    k: { cap: 'Apport en capital', adv: 'Avance remboursable', exp: 'Dépense', rep: 'Remboursement d’avance', void: 'Annulation' },
    kh: { cap: 'Argent que vous investissez définitivement dans Speed (non remboursable).', adv: 'Argent prêté à Speed : il vous sera remboursé.', exp: 'Déduite automatiquement du solde disponible.', rep: 'Speed vous rend une partie de vos avances.' },
    cat: { capital: 'Capital', advance: 'Avance personnelle', repay: 'Remboursement', mkt: 'Publicité / marketing', staff: 'Salaires / personnel', it: 'Informatique / serveurs', phone: 'Téléphone / internet', fuel: 'Transport / carburant', rent: 'Loyer / bureau', equip: 'Matériel', legal: 'Juridique / administratif', bank: 'Frais bancaires', bonus: 'Primes chauffeurs / partenaires', other: 'Autre' },
    pay: { cash: 'Espèces', bank: 'Virement bancaire', card: 'Carte bancaire', sham: 'Sham Cash', mobile: 'Paiement mobile', other: 'Autre' },
    add: 'Nouvelle opération', kind: 'Type', date: 'Date', amt: 'Montant', cur: 'Devise', rate: 'Taux', rateEUR: '1 EUR = ? USD', rateSYP: '1 USD = ? SYP', catL: 'Catégorie', desc: 'Description', payM: 'Moyen de paiement', proof: 'Justificatif (photo ou PDF)', save: 'Enregistrer',
    tCap: 'Apports en capital', tAdv: 'Avances remboursables', tApp: 'Total des apports', tExp: 'Total des dépenses', tAvail: 'Solde disponible', tRev: 'Recettes réelles de Speed', tRes: 'Bénéfice / perte', tOwe: 'Apports restant à rembourser', tRep: 'Déjà remboursé',
    perT: 'Sur la période', allT: 'Depuis le début', availN: 'Solde disponible = apports − dépenses − remboursements.', revN: 'Recettes réelles = commissions Speed sur les commandes livrées (chargées), moins les promotions. Les apports n’y sont jamais comptés.', resN: 'Bénéfice ou perte = recettes réelles − dépenses de la période.',
    per: { m: 'Ce mois', pm: 'Mois dernier', y: 'Cette année', all: 'Tout', cust: 'Personnalisé' }, from: 'Du', to: 'au', fKind: 'Tous les types', fCur: 'Toutes les devises', hist: 'Historique complet', none: 'Aucune opération.',
    cols: ['Date', 'Type', 'Catégorie', 'Description', 'Montant', 'Devise', 'Taux', 'Équivalent USD', 'Moyen de paiement', 'Justificatif', 'Saisi par', 'Saisi le', 'Statut', 'Annulation', 'Motif'],
    voided: 'Annulée', active: 'Valide', seeP: 'Voir', noP: '—', yes: 'oui', no: 'non', voidB: 'Annuler', voidQ: 'Motif de l’annulation (obligatoire) :', voidOf: 'Annule l’opération du', xls: 'Excel', pdf: 'PDF',
    eAmt: 'Montant invalide.', eRate: 'Indiquez le taux de change.', eDate: 'Date invalide.', eRep: m => `Le remboursement dépasse les avances restant à rembourser (${m}).`, eProof: 'Justificatif trop lourd (max. 600 Ko pour un PDF).', ok: 'Opération enregistrée.', perm: 'Seul le propriétaire enregistre des apports, avances et remboursements.',
    lock: '🔒 Aucune opération ne peut être modifiée ni supprimée : en cas d’erreur, utilisez « Annuler » (l’opération reste visible, barrée, avec le motif).', byCur: 'Par devise', rep: 'Rapport de trésorerie', gen: 'Généré le', sum: 'Synthèse', ops: 'Opérations' },
  ar: { title: 'الخزينة والمصاريف', sub: 'مساهماتك الشخصية وكل مصاريف Speed. المساهمات ليست رقم أعمال؛ هذه الخزينة منفصلة عن أرصدة السائقين والمطاعم والزبائن.',
    k: { cap: 'مساهمة في رأس المال', adv: 'سلفة قابلة للاسترداد', exp: 'مصروف', rep: 'استرداد سلفة', void: 'إلغاء' },
    kh: { cap: 'مال تستثمره نهائياً في Speed (غير قابل للاسترداد).', adv: 'مال تقرضه لـ Speed وسيُردّ إليك.', exp: 'يُخصم تلقائياً من الرصيد المتاح.', rep: 'تردّ Speed جزءاً من سلفك.' },
    cat: { capital: 'رأس المال', advance: 'سلفة شخصية', repay: 'استرداد', mkt: 'إعلانات / تسويق', staff: 'رواتب / موظفون', it: 'معلوماتية / خوادم', phone: 'هاتف / إنترنت', fuel: 'نقل / وقود', rent: 'إيجار / مكتب', equip: 'معدات', legal: 'قانوني / إداري', bank: 'رسوم مصرفية', bonus: 'مكافآت السائقين / الشركاء', other: 'أخرى' },
    pay: { cash: 'نقداً', bank: 'تحويل مصرفي', card: 'بطاقة مصرفية', sham: 'شام كاش', mobile: 'دفع عبر الهاتف', other: 'أخرى' },
    add: 'عملية جديدة', kind: 'النوع', date: 'التاريخ', amt: 'المبلغ', cur: 'العملة', rate: 'سعر الصرف', rateEUR: '1 يورو = ? دولار', rateSYP: '1 دولار = ? ل.س', catL: 'الفئة', desc: 'الوصف', payM: 'وسيلة الدفع', proof: 'إثبات (صورة أو PDF)', save: 'حفظ',
    tCap: 'مساهمات رأس المال', tAdv: 'سلف قابلة للاسترداد', tApp: 'مجموع المساهمات', tExp: 'مجموع المصاريف', tAvail: 'الرصيد المتاح', tRev: 'الإيرادات الفعلية لـ Speed', tRes: 'الربح / الخسارة', tOwe: 'المساهمات المتبقية للاسترداد', tRep: 'تم استرداده',
    perT: 'خلال الفترة', allT: 'منذ البداية', availN: 'الرصيد المتاح = المساهمات − المصاريف − المبالغ المستردّة.', revN: 'الإيرادات الفعلية = عمولات Speed على الطلبات المسلّمة (المحمّلة) ناقص العروض. لا تُحسب المساهمات فيها أبداً.', resN: 'الربح أو الخسارة = الإيرادات الفعلية − مصاريف الفترة.',
    per: { m: 'هذا الشهر', pm: 'الشهر الماضي', y: 'هذه السنة', all: 'الكل', cust: 'مخصّص' }, from: 'من', to: 'إلى', fKind: 'كل الأنواع', fCur: 'كل العملات', hist: 'السجل الكامل', none: 'لا توجد عمليات.',
    cols: ['التاريخ', 'النوع', 'الفئة', 'الوصف', 'المبلغ', 'العملة', 'السعر', 'المعادل بالدولار', 'وسيلة الدفع', 'إثبات', 'أدخلها', 'أُدخلت في', 'الحالة', 'إلغاء', 'السبب'],
    voided: 'ملغاة', active: 'صالحة', seeP: 'عرض', noP: '—', yes: 'نعم', no: 'لا', voidB: 'إلغاء', voidQ: 'سبب الإلغاء (إلزامي):', voidOf: 'تلغي عملية', xls: 'Excel', pdf: 'PDF',
    eAmt: 'مبلغ غير صالح.', eRate: 'أدخل سعر الصرف.', eDate: 'تاريخ غير صالح.', eRep: m => `الاسترداد يتجاوز السلف المتبقية (${m}).`, eProof: 'الإثبات كبير جداً (الحد 600 ك.ب لملف PDF).', ok: 'تم حفظ العملية.', perm: 'المالك وحده يسجّل المساهمات والسلف والاستردادات.',
    lock: '🔒 لا يمكن تعديل أي عملية أو حذفها: عند الخطأ استخدم «إلغاء» (تبقى العملية ظاهرة مشطوبة مع السبب).', byCur: 'حسب العملة', rep: 'تقرير الخزينة', gen: 'أُنشئ في', sum: 'ملخص', ops: 'العمليات' },
  en: { title: 'Treasury and expenses', sub: 'Your personal contributions and all Speed expenses. Contributions are never revenue; this treasury is separate from driver, restaurant and customer balances.',
    k: { cap: 'Capital contribution', adv: 'Repayable advance', exp: 'Expense', rep: 'Advance repayment', void: 'Reversal' },
    kh: { cap: 'Money you invest permanently in Speed (not repayable).', adv: 'Money lent to Speed: it will be repaid to you.', exp: 'Automatically deducted from the available balance.', rep: 'Speed repays part of your advances.' },
    cat: { capital: 'Capital', advance: 'Personal advance', repay: 'Repayment', mkt: 'Advertising / marketing', staff: 'Salaries / staff', it: 'IT / servers', phone: 'Phone / internet', fuel: 'Transport / fuel', rent: 'Rent / office', equip: 'Equipment', legal: 'Legal / admin', bank: 'Bank fees', bonus: 'Driver / partner bonuses', other: 'Other' },
    pay: { cash: 'Cash', bank: 'Bank transfer', card: 'Bank card', sham: 'Sham Cash', mobile: 'Mobile payment', other: 'Other' },
    add: 'New operation', kind: 'Type', date: 'Date', amt: 'Amount', cur: 'Currency', rate: 'Rate', rateEUR: '1 EUR = ? USD', rateSYP: '1 USD = ? SYP', catL: 'Category', desc: 'Description', payM: 'Payment method', proof: 'Receipt (photo or PDF)', save: 'Save',
    tCap: 'Capital contributions', tAdv: 'Repayable advances', tApp: 'Total contributions', tExp: 'Total expenses', tAvail: 'Available balance', tRev: 'Speed real revenue', tRes: 'Profit / loss', tOwe: 'Contributions left to repay', tRep: 'Already repaid',
    perT: 'For the period', allT: 'Since the start', availN: 'Available balance = contributions − expenses − repayments.', revN: 'Real revenue = Speed commissions on delivered (loaded) orders, minus promotions. Contributions are never counted.', resN: 'Profit or loss = real revenue − expenses of the period.',
    per: { m: 'This month', pm: 'Last month', y: 'This year', all: 'All', cust: 'Custom' }, from: 'From', to: 'to', fKind: 'All types', fCur: 'All currencies', hist: 'Full history', none: 'No operations.',
    cols: ['Date', 'Type', 'Category', 'Description', 'Amount', 'Currency', 'Rate', 'USD equivalent', 'Payment method', 'Receipt', 'Entered by', 'Entered on', 'Status', 'Reversal', 'Reason'],
    voided: 'Reversed', active: 'Valid', seeP: 'View', noP: '—', yes: 'yes', no: 'no', voidB: 'Reverse', voidQ: 'Reason for the reversal (required):', voidOf: 'Reverses the operation of', xls: 'Excel', pdf: 'PDF',
    eAmt: 'Invalid amount.', eRate: 'Enter the exchange rate.', eDate: 'Invalid date.', eRep: m => `The repayment exceeds the advances left to repay (${m}).`, eProof: 'Receipt too large (max 600 KB for a PDF).', ok: 'Operation saved.', perm: 'Only the owner records contributions, advances and repayments.',
    lock: '🔒 No operation can be edited or deleted: if there is a mistake, use “Reverse” (the operation stays visible, struck through, with the reason).', byCur: 'By currency', rep: 'Treasury report', gen: 'Generated on', sum: 'Summary', ops: 'Operations' } };

const iso = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const r2 = n => Math.round((+n || 0) * 100) / 100;

// ---------- calculs (purs, testés) ----------
export function tresoCalc(ops, from, to, revenue) {
  const voids = new Set(ops.filter(o => o.kind === 'void').map(o => o.ref));
  const live = ops.filter(o => o.kind !== 'void' && !voids.has(o.id));
  const inP = o => (!from || o.date >= from) && (!to || o.date <= to);
  const sum = (L, k, f = x => +x.usd || 0) => L.filter(o => o.kind === k).reduce((a, o) => a + f(o), 0);
  const byCur = L => Object.fromEntries(CURS.map(c => { const C = L.filter(o => o.cur === c), s = k => sum(C, k, o => +o.amt || 0); return [c, { cap: s('cap'), adv: s('adv'), exp: s('exp'), rep: s('rep'), avail: s('cap') + s('adv') - s('exp') - s('rep'), owe: s('adv') - s('rep') }]; }));
  const all = { cap: sum(live, 'cap'), adv: sum(live, 'adv'), exp: sum(live, 'exp'), rep: sum(live, 'rep') };
  all.app = all.cap + all.adv; all.avail = all.app - all.exp - all.rep; all.owe = Math.max(0, all.adv - all.rep);
  const P = live.filter(inP), per = { cap: sum(P, 'cap'), adv: sum(P, 'adv'), exp: sum(P, 'exp'), rep: sum(P, 'rep') };
  per.app = per.cap + per.adv; per.rev = revenue ? +revenue(from, to) || 0 : 0; per.res = per.rev - per.exp;
  Object.keys(all).forEach(k => all[k] = r2(all[k])); Object.keys(per).forEach(k => per[k] = r2(per[k]));
  return { all, per, cur: byCur(live), voids };
}

// ---------- export Excel (.xlsx sans bibliothèque : zip « stocké ») ----------
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const u16 = n => [n & 255, (n >>> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  for (const [name, text] of files) {
    const nb = enc.encode(name), db = enc.encode(text), c = crc32(db);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0)];
    parts.push(new Uint8Array(head), nb, db);
    cen.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += head.length + nb.length + db.length;
  }
  const csize = cen.reduce((a, x) => a + x.length, 0);
  return new Blob([...parts, ...cen, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(csize), ...u32(off), ...u16(0)])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
export function xlsx(sheets, rtl) {
  const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
  const sheet = rows => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ''}/></sheetViews><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => typeof v === 'number' && isFinite(v) ? `<c r="${col(j)}${i + 1}"${i === 0 ? ' s="1"' : ''}><v>${v}</v></c>` : `<c r="${col(j)}${i + 1}" t="inlineStr"${i === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${x(v == null ? '' : v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const names = sheets.map(s => x(s[0]).slice(0, 31));
  return zip([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s[1])])]);
}

// ---------- module d'interface ----------
export function initTreso(ctx) {
  const { $, esc } = ctx;
  const L = () => TX[ctx.lang()] || TX.fr, k = (a, b) => b ? (L()[a] || TX.fr[a] || {})[b] || b : L()[a] ?? TX.fr[a];
  const S = { ops: [], per: 'm', from: '', to: '', fk: '', fc: '', kind: 'exp', f: { cur: 'USD' }, file: null, msg: '', err: '', w: false, busy: false };
  const ls = { get: x => { try { return localStorage.getItem(x); } catch (e) { return null; } }, set: (x, v) => { try { localStorage.setItem(x, v); } catch (e) {} } };
  const money = (n, c = 'USD') => c === 'SYP' ? Math.round(n).toLocaleString('fr-FR') + ' SYP' : (r2(n)).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (c === 'EUR' ? ' €' : ' $');
  const range = () => { const n = new Date(), y = n.getFullYear(), m = n.getMonth();
    if (S.per === 'm') return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
    if (S.per === 'pm') return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
    if (S.per === 'y') return [y + '-01-01', y + '-12-31'];
    if (S.per === 'cust') return [S.from || '', S.to || ''];
    return ['', '']; };
  const owner = () => ctx.isOwner(), canW = () => ctx.can('finance') && (owner() || !ctx.isTech());
  const kinds = () => owner() ? KINDS : ['exp'];
  function watch() { if (S.w || !ctx.store()) return; S.w = true; ctx.store().watch('treso', [], d => { S.ops = [...new Map((d || []).map(o => [o.id, o])).values()].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.at || 0) - (a.at || 0)); ctx.rerender(); }, 3000); }
  const rateFor = c => c === 'USD' ? '1' : c === 'SYP' ? (ls.get('osgo-tr-syp') || String(ctx.sypRate() || '')) : (ls.get('osgo-tr-eur') || '');
  function view() {
    const [from, to] = range();
    if (!S.kind || !kinds().includes(S.kind)) S.kind = 'exp';
    const C = tresoCalc(S.ops, from, to, ctx.revenue), A = C.all, P = C.per, ro = !canW();
    const tile = (l, v, cls = '', note = '') => `<div class="tile ${cls}"><span>${esc(l)}</span><strong>${esc(v)}</strong>${note ? `<small class="note">${esc(note)}</small>` : ''}</div>`;
    const H = S.ops.filter(o => (!from || o.date >= from) && (!to || o.date <= to) && (!S.fk || o.kind === S.fk || (o.kind === 'void' && S.fk === 'void')) && (!S.fc || o.cur === S.fc));
    const byId = Object.fromEntries(S.ops.map(o => [o.id, o]));
    const cats = CATS[S.kind] || CATS.exp, F = S.f, cur = F.cur || 'USD', sel = (n, x) => F[n] === x ? 'selected' : '';
    const curLine = Object.entries(C.cur).filter(([, v]) => v.cap || v.adv || v.exp || v.rep).map(([c, v]) => `<tr><td><b>${c}</b></td><td>${esc(money(v.cap + v.adv, c))}</td><td>${esc(money(v.exp, c))}</td><td>${esc(money(v.rep, c))}</td><td><b>${esc(money(v.avail, c))}</b></td><td>${esc(money(v.owe, c))}</td></tr>`).join('');
    return `<section class="apanel"><div class="aph"><h3>💼 ${esc(k('title'))}</h3><div><button data-tr="xls">⬇️ ${esc(k('xls'))}</button> <button data-tr="pdf">🖨️ ${esc(k('pdf'))}</button></div></div><p class="note">${esc(k('sub'))}</p>
      <h4>${esc(k('allT'))}</h4><div class="tiles">${tile(k('tApp'), money(A.app), 'hi', `${k('tCap')} ${money(A.cap)} · ${k('tAdv')} ${money(A.adv)}`)}${tile(k('tExp'), money(A.exp))}${tile(k('tAvail'), money(A.avail), A.avail < 0 ? 'bad' : 'hi')}${tile(k('tOwe'), money(A.owe), '', `${k('tRep')} ${money(A.rep)}`)}</div>
      <p class="note">${esc(k('availN'))}</p>
      ${curLine ? `<div class="scroll"><table class="trcur"><thead><tr><th>${esc(k('byCur'))}</th><th>${esc(k('tApp'))}</th><th>${esc(k('tExp'))}</th><th>${esc(k('tRep'))}</th><th>${esc(k('tAvail'))}</th><th>${esc(k('tOwe'))}</th></tr></thead><tbody>${curLine}</tbody></table></div>` : ''}
      <div class="fchips" style="margin-top:14px">${Object.entries(k('per')).map(([v, l]) => `<button data-trp="${v}" class="${S.per === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
      ${S.per === 'cust' ? `<div class="trrow"><label>${esc(k('from'))} <input type="date" data-trf="from" value="${esc(S.from)}"></label><label>${esc(k('to'))} <input type="date" data-trf="to" value="${esc(S.to)}"></label></div>` : ''}
      <h4>${esc(k('perT'))}${from || to ? ` · ${esc(from || '…')} → ${esc(to || '…')}` : ''}</h4><div class="tiles">${tile(k('tApp'), money(P.app))}${tile(k('tExp'), money(P.exp))}${tile(k('tRev'), money(P.rev), 'hi')}${tile(k('tRes'), (P.res >= 0 ? '+' : '') + money(P.res), P.res < 0 ? 'bad' : 'hi')}</div>
      <p class="note">${esc(k('revN'))} ${esc(k('resN'))}</p></section>
    ${ro ? '' : `<section class="apanel" id="trform"><h3>➕ ${esc(k('add'))}</h3>
      <div class="fchips">${kinds().map(x => `<button data-trk="${x}" class="${S.kind === x ? 'on' : ''}">${esc(k('k', x))}</button>`).join('')}</div><p class="note">${esc(k('kh', S.kind))}</p>
      <div class="trgrid">
        <label>${esc(k('date'))}<input type="date" data-tv="date" value="${esc(F.date || iso(Date.now()))}" max="${esc(iso(Date.now() + 864e5))}"></label>
        <label>${esc(k('amt'))}<input type="number" inputmode="decimal" min="0" step="any" data-tv="amt" placeholder="0" value="${esc(F.amt || '')}"></label>
        <label>${esc(k('cur'))}<select data-tv="cur">${CURS.map(c => `<option ${cur === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <label ${cur === 'USD' ? 'hidden' : ''}>${esc(cur === 'EUR' ? k('rateEUR') : k('rateSYP'))}<input type="number" inputmode="decimal" min="0" step="any" data-tv="rate" value="${esc(F.rate ?? rateFor(cur))}"></label>
        <label>${esc(k('catL'))}<select data-tv="cat">${cats.map(c => `<option value="${c}" ${sel('cat', c)}>${esc(k('cat', c))}</option>`).join('')}</select></label>
        <label>${esc(k('payM'))}<select data-tv="pay">${PAYS.map(p => `<option value="${p}" ${sel('pay', p)}>${esc(k('pay', p))}</option>`).join('')}</select></label>
        <label class="wide">${esc(k('desc'))}<input data-tv="desc" maxlength="300" value="${esc(F.desc || '')}"></label>
        <label class="wide">${esc(k('proof'))}<input type="file" data-tv="proof" accept="image/*,application/pdf">${S.file ? `<small class="note">📎 ${esc(S.file.name)}</small>` : ''}</label>
      </div>
      <p class="err" role="alert">${esc(S.err)}</p><p class="note ok">${esc(S.msg)}</p>
      <button class="pri" data-tr="save" ${S.busy ? 'disabled' : ''}>${esc(k('save'))}</button><p class="note">${esc(k('lock'))}</p></section>`}
    <section class="apanel"><h3>📒 ${esc(k('hist'))} (${H.length})</h3>
      <div class="trrow"><select data-trx="fk"><option value="">${esc(k('fKind'))}</option>${[...KINDS, 'void'].map(x => `<option value="${x}" ${S.fk === x ? 'selected' : ''}>${esc(k('k', x))}</option>`).join('')}</select>
        <select data-trx="fc"><option value="">${esc(k('fCur'))}</option>${CURS.map(c => `<option ${S.fc === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      ${H.length ? `<div class="scroll"><table class="trh"><thead><tr>${[0, 1, 2, 3, 4, 7, 8, 9, 10, 12].map(i => `<th>${esc(k('cols')[i])}</th>`).join('')}<th></th></tr></thead><tbody>${H.map(o => { const v = C.voids.has(o.id), isV = o.kind === 'void', R = isV ? byId[o.ref] : null;
        return `<tr class="${v ? 'trvoid' : ''}${isV ? ' trrev' : ''}" data-trid="${esc(o.id)}"><td>${esc(o.date || '')}</td><td><span class="st ${o.kind === 'exp' ? 's9' : o.kind === 'rep' ? 's0' : isV ? 's0' : 's3'}">${esc(k('k', o.kind))}</span></td><td>${esc(isV ? '' : k('cat', o.cat))}</td><td>${esc(isV ? `${k('voidOf')} ${R ? R.date + ' · ' + k('k', R.kind) + ' · ' + money(R.amt, R.cur) : o.ref} — ${o.why || ''}` : o.desc || '')}</td><td class="n">${esc(isV ? '' : money(o.amt, o.cur))}</td><td class="n">${esc(isV ? '' : money(o.usd))}</td><td>${esc(isV ? '' : k('pay', o.pay))}</td><td>${o.proof ? `<button data-tr="proof" data-id="${esc(o.id)}">📎 ${esc(k('seeP'))}</button>` : esc(k('noP'))}</td><td>${esc(o.byName || '')}</td><td>${esc(v ? k('voided') : isV ? '' : k('active'))}</td>
          <td>${!ro && !v && !isV && (owner() || o.kind === 'exp') ? `<button data-tr="void" data-id="${esc(o.id)}">↩️ ${esc(k('voidB'))}</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="note">${esc(k('none'))}</p>`}</section>`;
  }
  const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
  const shrink = src => new Promise(res => { const i = new Image(); i.onload = () => { const m = Math.min(1, 1400 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * m); c.height = Math.round(i.height * m); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72)); }; i.onerror = () => res(''); i.src = src; });
  const newId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const v = n => n === 'cur' ? S.f.cur || 'USD' : n === 'rate' ? (S.f.rate ?? rateFor(S.f.cur || 'USD')) : n === 'date' ? S.f.date || iso(Date.now()) : n === 'pay' ? S.f.pay || 'cash' : S.f[n] ?? '';
  async function save() {
    S.err = S.msg = ''; const amt = +String(v('amt')).replace(',', '.'), cur = v('cur'), date = v('date'), rate = cur === 'USD' ? 1 : +String(v('rate')).replace(',', '.');
    if (!(amt > 0 && amt < 1e12)) { S.err = k('eAmt'); return ctx.rerender(); }
    if (!(rate > 0)) { S.err = k('eRate'); return ctx.rerender(); }
    if (!/^20\d\d-[01]\d-[0-3]\d$/.test(date)) { S.err = k('eDate'); return ctx.rerender(); }
    if (S.kind !== 'exp' && !owner()) { S.err = k('perm'); return ctx.rerender(); }
    const usd = r2(cur === 'USD' ? amt : cur === 'SYP' ? amt / rate : amt * rate);
    if (S.kind === 'rep') { const c = tresoCalc(S.ops, '', '', null), owe = c.cur[cur].owe; if (amt > owe + 1e-9) { S.err = k('eRep')(money(owe, cur)); return ctx.rerender(); } }
    if (cur === 'EUR') ls.set('osgo-tr-eur', String(rate)); if (cur === 'SYP') ls.set('osgo-tr-syp', String(rate));
    const f = S.file;
    let proof = null;
    if (f) { const raw = await readFile(f); proof = /^image\//.test(f.type) ? await shrink(raw) : raw; if (!proof || proof.length > 880000) { S.err = k('eProof'); return ctx.rerender(); } }
    const id = newId(), now = Date.now(), cat = v('cat') || (CATS[S.kind] || ['other'])[0];
    const op = { kind: S.kind, date, amt, cur, rate, usd, cat: String(cat).slice(0, 40), desc: String(v('desc')).trim().slice(0, 300), pay: PAYS.includes(v('pay')) ? v('pay') : 'other', proof: !!proof, by: ctx.uid(), byName: String(ctx.name() || '').slice(0, 60), at: now };
    S.busy = true; ctx.rerender();
    try {
      await ctx.store().batch([...(proof ? [['tresoproof', id, { d: proof, n: String(f.name).slice(0, 80), ty: /pdf/.test(f.type) ? 'pdf' : 'img', by: ctx.uid(), at: now }]] : []), ['treso', id, op]]);
      S.msg = k('ok'); S.ops = [{ id, ...op }, ...S.ops.filter(o => o.id !== id)]; S.f = { cur, date }; S.file = null;
    } catch (e) { S.err = String(e && e.message || e); }
    S.busy = false; ctx.rerender();
  }
  async function voidOp(id) {
    const o = S.ops.find(x => x.id === id); if (!o) return;
    const why = (prompt(k('voidQ')) || '').trim(); if (why.length < 3) return;
    const now = Date.now(), d = { kind: 'void', ref: id, why: why.slice(0, 200), date: iso(now), amt: o.amt, cur: o.cur, rate: o.rate, usd: o.usd, cat: o.cat, desc: '', pay: o.pay, proof: false, by: ctx.uid(), byName: String(ctx.name() || '').slice(0, 60), at: now };
    try { await ctx.store().batch([['treso', 'void_' + id, d]]); S.ops = [{ id: 'void_' + id, ...d }, ...S.ops.filter(x => x.id !== 'void_' + id)]; S.msg = k('ok'); } catch (e) { S.err = String(e && e.message || e); }
    ctx.rerender();
  }
  async function showProof(id) {
    const p = await ctx.store().get('tresoproof', id).catch(() => null); if (!p || !p.d) return;
    const w = window.open('', '_blank');
    if (p.ty === 'pdf') { const b = await (await fetch(p.d)).blob(), u = URL.createObjectURL(b); if (w) w.location = u; else location.href = u; return; }
    if (w) { w.document.write(`<title>${esc(p.n || 'justificatif')}</title><img src="${p.d}" style="max-width:100%">`); w.document.close(); }
  }
  function rows() {
    const [from, to] = range(), byId = Object.fromEntries(S.ops.map(o => [o.id, o])), C = tresoCalc(S.ops, from, to, null);
    const H = S.ops.filter(o => (!from || o.date >= from) && (!to || o.date <= to) && (!S.fk || o.kind === S.fk) && (!S.fc || o.cur === S.fc));
    return [k('cols'), ...H.map(o => [o.date, k('k', o.kind), o.kind === 'void' ? '' : k('cat', o.cat), o.kind === 'void' ? (byId[o.ref] ? `${k('voidOf')} ${byId[o.ref].date}` : o.ref) : o.desc || '', o.kind === 'void' ? -(+o.amt || 0) : +o.amt || 0, o.cur, +o.rate || 1, o.kind === 'void' ? -(+o.usd || 0) : +o.usd || 0, k('pay', o.pay), o.proof ? k('yes') : k('no'), o.byName || '', new Date(o.at || 0).toLocaleString(), C.voids.has(o.id) ? k('voided') : o.kind === 'void' ? '' : k('active'), o.kind === 'void' ? o.ref : C.voids.has(o.id) ? 'void_' + o.id : '', o.why || ''])];
  }
  function summary() {
    const [from, to] = range(), C = tresoCalc(S.ops, from, to, ctx.revenue), A = C.all, P = C.per;
    return [[k('sum'), 'USD'], [k('tCap'), A.cap], [k('tAdv'), A.adv], [k('tApp'), A.app], [k('tExp'), A.exp], [k('tRep'), A.rep], [k('tAvail'), A.avail], [k('tOwe'), A.owe], ['', ''],
      [`${k('perT')} ${from || '…'} → ${to || '…'}`, ''], [k('tApp'), P.app], [k('tExp'), P.exp], [k('tRev'), P.rev], [k('tRes'), P.res], ['', ''],
      [k('byCur'), k('tApp'), k('tExp'), k('tRep'), k('tAvail'), k('tOwe')], ...CURS.map(c => { const x = C.cur[c]; return [c, x.cap + x.adv, x.exp, x.rep, x.avail, x.owe]; }), ['', ''], [k('availN')], [k('revN')], [k('resN')]];
  }
  const fname = ext => `speed-tresorerie-${iso(Date.now())}.${ext}`;
  function exportXls() { const b = xlsx([[k('sum'), summary()], [k('ops'), rows()]], ctx.lang() === 'ar'), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname('xlsx'); document.body.appendChild(a); a.click(); a.remove(); }
  function exportPdf() {
    const rtl = ctx.lang() === 'ar', R = rows(), Sm = summary(), e2 = x => esc(String(x ?? '')), num = x => typeof x === 'number' ? x.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) : x;
    const html = `<!doctype html><html lang="${ctx.lang()}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${e2(k('rep'))}</title><style>body{font-family:system-ui,Arial,sans-serif;margin:22px;color:#111}h1{font-size:19px;margin:0}h2{font-size:14px;margin:16px 0 6px}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #ccc;padding:3px 5px;text-align:start}th{background:#f2f2f2}.n{color:#555;font-size:11px}@page{size:A4 landscape;margin:12mm}</style></head><body>
      <h1>Speed · ${e2(k('rep'))}</h1><p class="n">${e2(k('gen'))} ${e2(new Date().toLocaleString())}</p>
      <h2>${e2(k('sum'))}</h2><table>${Sm.map((r, i) => `<tr>${r.map(c => `<${i === 0 || i === 15 ? 'th' : 'td'}>${e2(num(c))}</${i === 0 || i === 15 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>
      <h2>${e2(k('ops'))} (${R.length - 1})</h2><table><thead><tr>${R[0].map(c => `<th>${e2(c)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map(r => `<tr>${r.map(c => `<td>${e2(num(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`;
    const fr = document.createElement('iframe'); fr.className = 'trprint'; fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr);
    fr.contentDocument.open(); fr.contentDocument.write(html); fr.contentDocument.close();
    setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (x) { console.warn(x); } setTimeout(() => fr.remove(), 60000); }, 300);
  }
  // événements (limités à la section)
  document.addEventListener('click', e => {
    const b = e.target.closest('#as-treso [data-tr], #as-treso [data-trp], #as-treso [data-trk]'); if (!b) return;
    if (b.dataset.trp) { S.per = b.dataset.trp; return ctx.rerender(); }
    if (b.dataset.trk) { S.kind = b.dataset.trk; delete S.f.cat; S.err = S.msg = ''; return ctx.rerender(); }
    const a = b.dataset.tr;
    if (a === 'save') save(); else if (a === 'void') voidOp(b.dataset.id); else if (a === 'proof') showProof(b.dataset.id); else if (a === 'xls') exportXls(); else if (a === 'pdf') exportPdf();
  });
  document.addEventListener('change', e => {
    const f = e.target.closest('#as-treso [data-trf]'); if (f) { S[f.dataset.trf] = f.value; return ctx.rerender(); }
    const x = e.target.closest('#as-treso [data-trx]'); if (x) { S[x.dataset.trx] = x.value; return ctx.rerender(); }
    const p = e.target.closest('#as-treso [data-tv="proof"]'); if (p) { S.file = p.files && p.files[0] || null; return ctx.rerender(); }
    const c = e.target.closest('#as-treso [data-tv="cur"]'); if (c) { S.f.cur = c.value; delete S.f.rate; return ctx.rerender(); }
    const t2 = e.target.closest('#as-treso [data-tv]'); if (t2) S.f[t2.dataset.tv] = t2.value;
  });
  // les champs saisis survivent aux rafraîchissements de l'écran (nouvelles commandes, etc.)
  document.addEventListener('input', e => { const t2 = e.target.closest('#as-treso [data-tv]'); if (t2 && t2.type !== 'file') S.f[t2.dataset.tv] = t2.value; });
  return { html: () => { watch(); return view(); }, state: S };
}
