// Speed Pro — سبيد برو : l'application des prestataires professionnels (ménage, mécanique, plomberie, électricité, jardinage, déménagement…)
// Même compte et mêmes règles que les prestataires Speed (collection « pros », rôle « pro ») : les demandes des clients de Speed Go,
// les devis (offres), les rendez-vous, la messagerie, les avis, le solde et les relevés sont partagés avec Speed Go et Speed Admin.
export const TRADES = ['clean', 'mech', 'handy', 'plumb', 'elec', 'paint', 'ac', 'garden', 'move'];
const TX = {
  fr: {
    kick: 'Speed Pro · Professionnels', h1: 'Recevez des clients près de chez vous', lead: 'Ménage, mécanique, plomberie, électricité, jardinage, déménagement… Les clients de Speed Go publient leurs demandes : envoyez vos devis, fixez les rendez-vous et soyez payé.',
    p: [['📥', 'Demandes', 'Les demandes de votre métier, dans votre zone.'], ['💬', 'Devis et messages', 'Votre prix, votre date, et discutez avec le client.'], ['📅', 'Rendez-vous', 'Votre agenda, du devis accepté au travail terminé.'], ['💳', 'Revenus', 'Gains, commission Speed et relevés.']],
    tabs: ['Tableau de bord', 'Demandes', 'Rendez-vous', 'Messages', 'Avis', 'Revenus', 'Profil'],
    regT: 'Inscription professionnelle', regS: 'Speed vérifie chaque professionnel avant d’ouvrir son compte.', fn: 'Prénom', ln: 'Nom', ph: 'Téléphone', vil: 'Ville / village', trades: 'Vos métiers', exp: 'Années d’expérience', bio: 'Présentez votre travail (clients, spécialités…)', rad: 'Distance maximale (km)',
    docs: 'Documents (privés : vus seulement par vous et l’équipe Speed)', d_id: 'Carte d’identité', d_selfie: 'Photo de vous', d_cert: 'Diplôme ou certificat (si vous en avez)', d_tools: 'Photo d’un travail réalisé', shot: 'Prendre la photo', reshot: 'Reprendre', go: 'Envoyer mon inscription', req: 'Remplissez le nom, le téléphone, au moins un métier, la carte d’identité et la photo de vous.',
    pendT: 'Inscription envoyée', pendS: 'Speed vérifie vos documents. Votre espace s’ouvre dès la validation.', rejT: 'Compte non validé', rejS: 'Contactez le support Speed.', susT: 'Compte suspendu',
    kOpen: 'Demandes pour vous', kQ: 'Devis envoyés', kAppt: 'Rendez-vous à venir', kMonth: 'Revenus nets du mois', kRate: 'Note', next: 'Prochains rendez-vous', none: 'Rien pour le moment.',
    budget: 'Budget du client', wanted: 'Date souhaitée', qT: 'Votre devis', qP: 'Prix', qW: 'Date et heure proposées', qM: 'Message au client (matériel, durée…)', qSend: 'Envoyer le devis', qSent: 'Devis envoyé', qWd: 'Retirer', qWait: 'En attente de la réponse du client',
    cnt: p => `Le client propose ${p}`, cntOk: 'Accepter ce prix', cntNo: 'Refuser', appt: 'Rendez-vous', apptNone: 'à convenir', start: 'Commencer le travail', finish: 'Travail terminé', st: { 1: 'Confirmé', 2: 'En cours', 3: 'Terminé' }, move: 'Changer la date', moved: 'Date changée',
    client: 'Client', msgs: 'Conversations avec vos clients', chat: 'Ouvrir', rv: 'Avis des clients', avg: (a, n) => `${a} ★ · ${n} avis`, noRv: 'Pas encore d’avis.',
    gross: 'Montant des travaux', comm: 'Commission Speed', net: 'Revenu net', cash: 'Encaissé en espèces', due: 'Commission due à Speed (espèces)', per: ['Ce mois', '30 jours', 'Cette année', 'Tout'], csv: 'Exporter (Excel)', jobs: 'travaux', byMonth: 'Par mois',
    prof: 'Mon profil', save: 'Enregistrer', saved: 'Enregistré', locked: 'Nom et téléphone verrouillés : demandez une modification à l’équipe Speed.', out: 'Se déconnecter', trustT: 'Badge Speed Pro', trustS: 'Votre profil vérifié apparaît chez les clients avec le badge « Speed Pro ✓ ».'
  },
  ar: {
    kick: 'Speed Pro · المهنيون', h1: 'زبائن قريبون منك', lead: 'تنظيف، ميكانيك، سباكة، كهرباء، حدائق، نقل أثاث… ينشر زبائن Speed Go طلباتهم: أرسل عروض أسعارك وحدد المواعيد واحصل على أجرك.',
    p: [['📥', 'الطلبات', 'طلبات مهنتك في منطقتك.'], ['💬', 'عروض ورسائل', 'سعرك وموعدك، وتحدث مع الزبون.'], ['📅', 'المواعيد', 'جدولك من قبول العرض حتى إنهاء العمل.'], ['💳', 'الأرباح', 'الأرباح وعمولة Speed والكشوف.']],
    tabs: ['لوحة التحكم', 'الطلبات', 'المواعيد', 'الرسائل', 'التقييمات', 'الأرباح', 'الملف'],
    regT: 'تسجيل مهني', regS: 'تتحقق Speed من كل مهني قبل فتح حسابه.', fn: 'الاسم', ln: 'الكنية', ph: 'الهاتف', vil: 'المدينة / القرية', trades: 'مهنك', exp: 'سنوات الخبرة', bio: 'عرّف بعملك (زبائن، اختصاصات…)', rad: 'أقصى مسافة (كم)',
    docs: 'الوثائق (خاصة: لا يراها إلا أنت وفريق Speed)', d_id: 'الهوية الشخصية', d_selfie: 'صورتك', d_cert: 'شهادة أو إفادة (إن وجدت)', d_tools: 'صورة عمل أنجزته', shot: 'التقاط الصورة', reshot: 'إعادة', go: 'إرسال التسجيل', req: 'املأ الاسم والهاتف ومهنة واحدة على الأقل وصورة الهوية وصورتك.',
    pendT: 'تم إرسال التسجيل', pendS: 'تتحقق Speed من وثائقك. يُفتح حسابك بعد الموافقة.', rejT: 'لم تتم الموافقة', rejS: 'تواصل مع دعم Speed.', susT: 'الحساب موقوف',
    kOpen: 'طلبات لك', kQ: 'عروض مرسلة', kAppt: 'مواعيد قادمة', kMonth: 'صافي أرباح الشهر', kRate: 'التقييم', next: 'المواعيد القادمة', none: 'لا شيء حالياً.',
    budget: 'ميزانية الزبون', wanted: 'التاريخ المطلوب', qT: 'عرض السعر', qP: 'السعر', qW: 'التاريخ والساعة المقترحان', qM: 'رسالة للزبون (مواد، مدة…)', qSend: 'إرسال العرض', qSent: 'تم إرسال العرض', qWd: 'سحب', qWait: 'بانتظار رد الزبون',
    cnt: p => `يقترح الزبون ${p}`, cntOk: 'قبول هذا السعر', cntNo: 'رفض', appt: 'الموعد', apptNone: 'يُتفق عليه', start: 'بدء العمل', finish: 'انتهى العمل', st: { 1: 'مؤكد', 2: 'جارٍ', 3: 'منجز' }, move: 'تغيير الموعد', moved: 'تم تغيير الموعد',
    client: 'الزبون', msgs: 'محادثاتك مع الزبائن', chat: 'فتح', rv: 'تقييمات الزبائن', avg: (a, n) => `${a} ★ · ${n} تقييم`, noRv: 'لا توجد تقييمات بعد.',
    gross: 'قيمة الأعمال', comm: 'عمولة Speed', net: 'صافي الدخل', cash: 'المحصّل نقداً', due: 'عمولة مستحقة لـ Speed (نقداً)', per: ['هذا الشهر', '30 يوماً', 'هذه السنة', 'الكل'], csv: 'تصدير (Excel)', jobs: 'عمل', byMonth: 'حسب الشهر',
    prof: 'ملفي', save: 'حفظ', saved: 'تم الحفظ', locked: 'الاسم والهاتف مقفلان: اطلب التعديل من فريق Speed.', out: 'تسجيل الخروج', trustT: 'شارة Speed Pro', trustS: 'يظهر ملفك الموثّق للزبائن مع شارة «Speed Pro ✓».'
  },
  en: {
    kick: 'Speed Pro · Professionals', h1: 'Get customers near you', lead: 'Cleaning, mechanics, plumbing, electricity, gardening, moving… Speed Go customers post their requests: send your quotes, set appointments and get paid.',
    p: [['📥', 'Requests', 'Requests for your trade, in your area.'], ['💬', 'Quotes & messages', 'Your price, your date, and chat with the customer.'], ['📅', 'Appointments', 'Your agenda, from accepted quote to finished job.'], ['💳', 'Earnings', 'Earnings, Speed commission and statements.']],
    tabs: ['Dashboard', 'Requests', 'Appointments', 'Messages', 'Reviews', 'Earnings', 'Profile'],
    regT: 'Professional sign-up', regS: 'Speed checks every professional before opening the account.', fn: 'First name', ln: 'Last name', ph: 'Phone', vil: 'City / village', trades: 'Your trades', exp: 'Years of experience', bio: 'Describe your work (customers, specialities…)', rad: 'Maximum distance (km)',
    docs: 'Documents (private: seen only by you and the Speed team)', d_id: 'ID card', d_selfie: 'Photo of you', d_cert: 'Diploma or certificate (if any)', d_tools: 'Photo of a finished job', shot: 'Take the photo', reshot: 'Retake', go: 'Send my sign-up', req: 'Fill in name, phone, at least one trade, ID card and photo of you.',
    pendT: 'Sign-up sent', pendS: 'Speed is checking your documents. Your space opens once approved.', rejT: 'Account not approved', rejS: 'Contact Speed support.', susT: 'Account suspended',
    kOpen: 'Requests for you', kQ: 'Quotes sent', kAppt: 'Upcoming appointments', kMonth: 'Net earnings this month', kRate: 'Rating', next: 'Next appointments', none: 'Nothing for now.',
    budget: 'Customer budget', wanted: 'Wanted date', qT: 'Your quote', qP: 'Price', qW: 'Proposed date and time', qM: 'Message to the customer (materials, duration…)', qSend: 'Send quote', qSent: 'Quote sent', qWd: 'Withdraw', qWait: 'Waiting for the customer',
    cnt: p => `The customer proposes ${p}`, cntOk: 'Accept this price', cntNo: 'Decline', appt: 'Appointment', apptNone: 'to be agreed', start: 'Start the job', finish: 'Job finished', st: { 1: 'Confirmed', 2: 'In progress', 3: 'Done' }, move: 'Change the date', moved: 'Date changed',
    client: 'Customer', msgs: 'Conversations with your customers', chat: 'Open', rv: 'Customer reviews', avg: (a, n) => `${a} ★ · ${n} reviews`, noRv: 'No reviews yet.',
    gross: 'Jobs amount', comm: 'Speed commission', net: 'Net income', cash: 'Collected in cash', due: 'Commission due to Speed (cash)', per: ['This month', '30 days', 'This year', 'All'], csv: 'Export (Excel)', jobs: 'jobs', byMonth: 'By month',
    prof: 'My profile', save: 'Save', saved: 'Saved', locked: 'Name and phone are locked: ask the Speed team to change them.', out: 'Sign out', trustT: 'Speed Pro badge', trustS: 'Your verified profile shows to customers with the “Speed Pro ✓” badge.'
  }
};
const IC = { 0: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>', 1: '<path d="M4 4h16v12H5l-1 4z"/><path d="M8 9h8M8 12h5"/>',
  2: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', 3: '<path d="M4 5h16v11H8l-4 4z"/>', 4: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  5: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>', 6: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', out: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>' };
const ico = (k, s) => `<svg class="fico" viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`;

export function initSpro(c) {
  const { $, esc } = c, x = (k, ...a) => { const v = (TX[c.lang()] || TX.fr)[k] ?? TX.fr[k]; return typeof v === 'function' ? v(...a) : v; };
  let tab = 0, per = 0; const photos = {}; let msg = '';
  const me = () => c.me(), UID = () => c.uid(), O = () => c.orders(), F = () => c.offers();
  const mine = () => O().filter(o => o.pid === UID() && c.isJob(o));
  const myTrades = () => (me().skills || []).filter(k => TRADES.includes(k));
  const fits = o => o.status === 0 && c.isJob(o) && o.cid !== UID() && (c.svcSkills(o.service) || []).some(s => myTrades().includes(s)) && c.dist(o) <= (+me().rad || 25);
  const myOffer = o => F().find(f => f.oid === o.id && f.pid === UID());
  const fdt = ms => ms ? new Date(ms).toLocaleString(c.loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : x('apptNone');
  const dtIn = ms => { if (!ms) return ''; const d = new Date(ms - new Date(ms).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  const tile = (l, v, hi) => `<div class="ftile ${hi ? 'hi' : ''}"><span>${esc(l)}</span><strong>${esc(String(v))}</strong></div>`;
  const revs = () => mine().filter(o => o.status === 3 && o.rating);
  const rate = () => { const r = revs(); return r.length ? (r.reduce((a, o) => a + o.rating, 0) / r.length).toFixed(1) : '—'; };
  const perFrom = () => { const d = new Date(); return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), Date.now() - 30 * 864e5, new Date(d.getFullYear(), 0, 1).getTime(), 0][per]; };
  const money = n => c.money(n);
  function earn(from) {
    const L = mine().filter(o => o.status === 3 && (o.doneAt || 0) >= from), g = L.reduce((a, o) => a + (+o.total || 0), 0), n = L.reduce((a, o) => a + c.net(o), 0);
    const cashL = L.filter(o => o.paid !== 'wallet'); return { L, g, n, cm: L.reduce((a, o) => a + c.commOf(o), 0), cash: cashL.reduce((a, o) => a + (+o.total || 0), 0), due: cashL.reduce((a, o) => a + c.commOf(o), 0) };
  }
  // ---------- écrans ----------
  const pitch = () => `<section class="fhero"><span class="fkick"><img src="icons/spro.svg" alt="" width="22" height="22"> ${esc(x('kick'))}</span><h1>${esc(x('h1'))}</h1><p class="flead">${esc(x('lead'))}</p></section>
    <section class="fsect"><div class="ffeat">${x('p').map(([e, a, b]) => `<div class="ffc"><span class="ffi">${e}</span><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></section>`;
  function regForm() {
    const slot = k => `<div class="slot ${photos[k] ? 'ok' : ''}">${photos[k] ? `<img src="${photos[k]}" alt="">` : '<i></i>'}<div><b>${esc(x('d_' + k))}</b></div><button type="button" data-spshot="${k}" class="${photos[k] ? '' : 'pri'}">${esc(photos[k] ? x('reshot') : x('shot'))}</button></div>`;
    return `<section class="fpanel spreg"><h2>${esc(x('regT'))}</h2><p class="note">${esc(x('regS'))}</p>
      <div class="row"><label><span>${esc(x('fn'))}</span><input data-sp="fn" maxlength="40" autocomplete="given-name"></label><label><span>${esc(x('ln'))}</span><input data-sp="ln" maxlength="40" autocomplete="family-name"></label></div>
      <div class="row"><label><span>${esc(x('ph'))}</span><input data-sp="ph" type="tel" maxlength="30" placeholder="09xx xxx xxx" autocomplete="tel"></label><label><span>${esc(x('vil'))}</span><select data-sp="at">${c.placeOpts()}</select></label></div>
      <b>${esc(x('trades'))}</b><div class="fperms sptr">${TRADES.map(k => `<label class="chk"><input type="checkbox" data-spt="${k}"> ${c.emo(k)} ${esc(c.skName(k))}</label>`).join('')}</div>
      <div class="row"><label><span>${esc(x('exp'))}</span><input data-sp="exp" type="number" min="0" max="60" inputmode="numeric"></label><label><span>${esc(x('rad'))}</span><input data-sp="rad" type="number" min="1" max="100" value="25" inputmode="numeric"></label></div>
      <label><span>${esc(x('bio'))}</span><textarea data-sp="bio" maxlength="400" rows="3"></textarea></label>
      <b>${esc(x('docs'))}</b><div class="slots">${['id', 'selfie', 'cert', 'tools'].map(slot).join('')}</div>
      <button class="pri fbig" data-spa="reg">${esc(x('go'))}</button><p class="err" id="sperr" role="alert">${esc(msg)}</p></section>`;
  }
  const pend = (a, b) => `<section class="fpanel fpend"><div class="fpi">⏳</div><h2>${esc(a)}</h2><p class="note">${esc(b)}</p><button class="fghost" data-acc-out>${esc(x('out'))}</button></section>`;
  function dash() {
    const open = O().filter(fits), q = F().filter(f => f.pid === UID() && O().some(o => o.id === f.oid && o.status === 0)), up = mine().filter(o => [1, 2].includes(o.status)).sort((a, b) => (a.appt || 9e15) - (b.appt || 9e15));
    return `<div class="ftiles">${tile(x('kOpen'), open.length)}${tile(x('kQ'), q.length)}${tile(x('kAppt'), up.length)}${tile(x('kMonth'), money(earn(new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()).n), 1)}${tile(x('kRate'), rate())}</div>
      <section class="fpanel"><b>📅 ${esc(x('next'))}</b>${up.length ? up.slice(0, 5).map(apptCard).join('') : `<p class="note">${esc(x('none'))}</p>`}</section>
      ${open.length ? `<section class="fpanel"><b>📥 ${esc(x('kOpen'))}</b>${open.slice(0, 3).map(reqCard).join('')}</section>` : ''}
      <section class="fpanel"><b>✅ ${esc(x('trustT'))}</b><p class="note">${esc(x('trustS'))}</p></section>`;
  }
  function reqCard(o) {
    const f = myOffer(o), R = c.rate();
    return `<div class="spcard"><div class="sph"><span class="spe">${c.emo(o.service)}</span><div><b>${esc(o.title || c.svcName(o.service))}</b><span class="note">${esc(c.svcName(o.service))} · ${esc(c.where(o))} · ${esc(c.km(c.dist(o)))}</span></div>${o.total ? `<span class="spb">${esc(x('budget'))}<b>${esc(money(o.total))}</b></span>` : ''}</div>
      ${o.desc ? `<p class="spd">${esc(o.desc)}</p>` : ''}${o.date ? `<p class="note">🗓️ ${esc(x('wanted'))} : ${esc(o.date)}</p>` : ''}
      ${f ? `<div class="spq"><b>✓ ${esc(x('qSent'))} : ${esc(money(f.price))}</b><span class="note">${f.when ? '📅 ' + esc(fdt(f.when)) + ' · ' : ''}${esc(x('qWait'))}</span>
          ${f.counter ? `<div class="sprow"><b>${esc(x('cnt', money(f.counter)))}</b><button class="pri" data-a="nego-ok" data-f="${esc(f.id)}">${esc(x('cntOk'))}</button><button data-a="nego-no" data-f="${esc(f.id)}">${esc(x('cntNo'))}</button></div>` : ''}
          <div class="sprow">${c.chatBtn(o.id, UID())}<button class="fghost" data-a="unoffer" data-f="${esc(f.id)}">${esc(x('qWd'))}</button></div></div>`
        : `<details class="spqf"><summary class="pri">${esc(x('qT'))}</summary><div class="row"><label><span>${esc(x('qP'))} (${esc(c.sym())})</span><input type="number" min="1" step="any" inputmode="decimal" id="spp-${esc(o.id)}" value="${o.total ? Math.round(o.total * R) : ''}"></label><label><span>${esc(x('qW'))}</span><input type="datetime-local" id="spw-${esc(o.id)}"></label></div>
          <label><span>${esc(x('qM'))}</span><input id="spm-${esc(o.id)}" maxlength="140"></label><div class="sprow"><button class="pri" data-spa="quote" data-id="${esc(o.id)}">${esc(x('qSend'))}</button>${c.chatBtn(o.id, UID())}</div></details>`}</div>`;
  }
  function apptCard(o) {
    return `<div class="spcard ${o.status === 2 ? 'live' : ''}"><div class="sph"><span class="spe">${c.emo(o.service)}</span><div><b>${esc(o.title || c.svcName(o.service))}</b><span class="note">${esc(x('client'))} : ${esc(o.cname || '')} · ${esc(c.where(o))}</span></div><span class="spb">${esc(x('st')[o.status] || '')}<b>${esc(money(o.total))}</b></span></div>
      <p class="spap">📅 ${esc(x('appt'))} : <b>${esc(fdt(o.appt))}</b></p>${o.desc ? `<p class="spd">${esc(o.desc)}</p>` : ''}${c.contact(o)}
      <div class="sprow">${o.status === 1 ? `<button class="pri" data-a="next" data-id="${esc(o.id)}">${esc(x('start'))}</button>` : o.status === 2 ? `<button class="pri" data-a="next" data-id="${esc(o.id)}">${esc(x('finish'))}</button>` : ''}${c.chatBtn(o.id, UID())}
      ${o.status === 1 ? `<details class="spmv"><summary>${esc(x('move'))}</summary><div class="row"><input type="datetime-local" id="spa-${esc(o.id)}" value="${esc(dtIn(o.appt))}"><button data-spa="appt" data-id="${esc(o.id)}">${esc(x('save'))}</button></div></details>` : ''}</div></div>`;
  }
  const reqs = () => { const L = O().filter(fits); return L.length ? L.map(reqCard).join('') : `<div class="fempty">📭<p>${esc(x('none'))}</p></div>`; };
  const appts = () => { const L = mine().filter(o => [1, 2].includes(o.status)).sort((a, b) => (a.appt || 9e15) - (b.appt || 9e15)), D = mine().filter(o => o.status === 3).slice(0, 10);
    return (L.length ? L.map(apptCard).join('') : `<div class="fempty">📅<p>${esc(x('none'))}</p></div>`) + (D.length ? `<section class="fpanel"><b>${esc(x('st')[3])}</b>${D.map(o => `<div class="frow2"><span class="fnm">${c.emo(o.service)} ${esc(o.title || c.svcName(o.service))} <span class="note">${esc(o.cname || '')} · ${esc(new Date(o.doneAt || o.createdAt).toLocaleDateString(c.loc()))}</span></span><b>${esc(money(o.total))}</b></div>`).join('')}</section>` : ''); };
  function msgs() {
    const L = [...mine().filter(o => o.status >= 1 && o.status < 3), ...O().filter(o => o.status === 0 && myOffer(o))];
    return `<section class="fpanel"><b>💬 ${esc(x('msgs'))}</b>${L.length ? `<div class="frows">${L.map(o => `<div class="frow2"><span class="fnm"><b>${esc(o.cname || '')}</b> <span class="note">${esc(o.title || c.svcName(o.service))}</span></span>${c.chatBtn(o.id, UID(), x('chat'))}</div>`).join('')}</div>` : `<p class="note">${esc(x('none'))}</p>`}</section>`;
  }
  function reviews() {
    const L = revs().sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    return `<section class="fpanel"><b>⭐ ${esc(x('rv'))}</b><p class="note">${L.length ? esc(x('avg', rate(), L.length)) : esc(x('noRv'))}</p>${L.map(o => `<div class="rv"><b>${'★'.repeat(o.rating)}${'☆'.repeat(5 - o.rating)}</b> <span class="note">${esc(o.cname || '')} · ${esc(o.title || c.svcName(o.service))}</span>${o.rev ? `<p>${esc(o.rev)}</p>` : ''}</div>`).join('')}</section>`;
  }
  function earnings() {
    const E = earn(perFrom()), M = new Map(); E.L.forEach(o => { const d = new Date(o.doneAt), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); const v = M.get(k) || { n: 0, g: 0, c: 0, net: 0 }; v.n++; v.g += +o.total || 0; v.c += c.commOf(o); v.net += c.net(o); M.set(k, v); });
    return `<section class="fpanel"><div class="fchips">${x('per').map((l, i) => `<button data-spper="${i}" class="${i === per ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
      <div class="ftiles">${tile(x('gross'), money(E.g))}${tile(x('comm'), money(E.cm))}${tile(x('net'), money(E.n), 1)}${tile(x('cash'), money(E.cash))}${tile(x('due'), money(E.due))}</div>
      <button data-spa="csv">⬇️ ${esc(x('csv'))}</button></section>
      <section class="fpanel"><b>${esc(x('byMonth'))}</b>${M.size ? `<div class="ftw"><table class="ftab"><thead><tr><th></th><th>${esc(x('jobs'))}</th><th>${esc(x('gross'))}</th><th>${esc(x('comm'))}</th><th>${esc(x('net'))}</th></tr></thead><tbody>${[...M.entries()].sort().reverse().map(([k, v]) => `<tr><td><b>${k}</b></td><td>${v.n}</td><td>${esc(money(v.g))}</td><td>${esc(money(v.c))}</td><td><b>${esc(money(v.net))}</b></td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${esc(x('none'))}</p>`}</section>
      <div id="spwal"></div><div id="spstm"></div>`;
  }
  function profile() {
    const m = me();
    return `<section class="fpanel"><b>${esc(x('prof'))}</b><p class="note">🔒 ${esc(m.name || '')} · ${esc(x('locked'))}</p>
      <b>${esc(x('trades'))}</b><div class="fperms sptr">${TRADES.map(k => `<label class="chk"><input type="checkbox" data-spt="${k}" ${(m.skills || []).includes(k) ? 'checked' : ''}> ${c.emo(k)} ${esc(c.skName(k))}</label>`).join('')}</div>
      <div class="row"><label><span>${esc(x('vil'))}</span><select id="spat">${c.placeOpts(m.at)}</select></label><label><span>${esc(x('rad'))}</span><input id="sprad" type="number" min="1" max="100" value="${+m.rad || 25}"></label></div>
      <label><span>${esc(x('bio'))}</span><textarea id="spbio" maxlength="400" rows="3">${esc(m.bio || '')}</textarea></label><button class="pri" data-spa="prof">${esc(x('save'))}</button><p class="note" id="spmsg"></p></section>
      <div class="card supcard"><b>${esc(c.t('supT'))}</b><div class="supbox" data-sup></div></div><div class="card tkcard" data-tk></div>
      <button class="fghost" data-acc-out>${ico('out', 18)} ${esc(x('out'))}</button>`;
  }
  function render() {
    const box = $('#sprobody'); if (!box) return;
    const S = c.state();
    if (S === 'auth' || S === 'wrong') { const am = (($('#reg-spro') || {}).dataset || {}).amode || 'up', k = S + c.lang() + am; if (box.dataset.k !== k) { box.innerHTML = pitch() + `<section class="fpanel fauth"><div class="reg" id="reg-spro" data-amode="${am}">${S === 'auth' ? c.authHtml(am) : c.wrongHtml()}</div></section>`; box.dataset.k = k; } return; }
    if (S === 'form') { const k = 'form' + c.lang() + Object.keys(photos).join() + msg; if (box.dataset.k !== k) { const keep = {}; box.querySelectorAll('[data-sp]').forEach(e => keep[e.dataset.sp] = e.value); const tr = [...box.querySelectorAll('[data-spt]:checked')].map(e => e.dataset.spt);
      box.innerHTML = pitch() + regForm(); box.dataset.k = k; Object.entries(keep).forEach(([a, v]) => { const e = box.querySelector(`[data-sp="${a}"]`); if (e && v) e.value = v; }); tr.forEach(a => { const e = box.querySelector(`[data-spt="${a}"]`); if (e) e.checked = true; }); } return; }
    if (S !== 'ok') { const k = 'st' + S + c.lang(); if (box.dataset.k !== k) { box.innerHTML = S === 'pending' ? pend(x('pendT'), x('pendS')) : pend(S === 'suspended' ? x('susT') : x('rejT'), x('rejS')); box.dataset.k = k; } return; }
    if (box.dataset.k !== 'dash' + c.lang()) {
      box.innerHTML = `<div class="fcon"><aside class="fside"><div class="fsn"><img src="icons/spro.svg" alt="" width="30" height="30"><b>Speed <i>Pro</i></b><span>${esc(me().name || '')}</span></div><nav class="ftabs">${x('tabs').map((l, i) => `<button data-spt-tab="${i}">${ico(i, 18)}<span>${esc(l)}</span><em id="spbd${i}"></em></button>`).join('')}</nav><button class="fghost fout" data-acc-out>${ico('out', 18)} <span>${esc(x('out'))}</span></button></aside>
        <main class="fmain"><header class="fdash"><div><span class="fpt">Speed Pro · ${esc(me().name || '')}</span><h1 id="spttl"></h1></div></header><div id="sppane" class="fpane"></div></main></div>`;
      box.dataset.k = 'dash' + c.lang();
    }
    box.querySelectorAll('[data-spt-tab]').forEach(b => b.classList.toggle('on', +b.dataset.sptTab === tab));
    const nOpen = O().filter(fits).filter(o => !myOffer(o)).length, b1 = $('#spbd1'); if (b1) b1.textContent = nOpen || '';
    $('#spttl').textContent = x('tabs')[tab];
    const pane = $('#sppane'); if (pane.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (pane.querySelector('details[open]') && pane.dataset.tab === String(tab) && Date.now() - (pane._t || 0) < 60e3) return; // devis en cours de saisie
    pane.innerHTML = [dash, reqs, appts, msgs, reviews, earnings, profile][tab](); pane.dataset.tab = String(tab); pane._t = Date.now();
    if (tab === 5) c.afterEarn(); if (tab === 6) c.afterProfile();
  }
  async function register(b) {
    const g = k => ((document.querySelector(`[data-sp="${k}"]`) || {}).value || '').trim(), tr = [...document.querySelectorAll('[data-spt]:checked')].map(e => e.dataset.spt);
    const d = { fn: g('fn'), ln: g('ln'), ph: g('ph'), at: g('at'), exp: Math.max(0, Math.min(60, +g('exp') || 0)), rad: Math.max(1, Math.min(100, +g('rad') || 25)), bio: g('bio').slice(0, 400) };
    if (!d.fn || !d.ph || !tr.length || !photos.id || !photos.selfie) { msg = x('req'); render(); return; }
    b.disabled = true; msg = '';
    try { await c.register(d, tr, photos); } catch (e) { console.warn(e); msg = c.t('refused'); }
    b.disabled = false; render();
  }
  document.addEventListener('click', async e => {
    const tb = e.target.closest('[data-spt-tab]'); if (tb) { tab = +tb.dataset.sptTab; $('#sppane').dataset.tab = ''; render(); window.scrollTo(0, 0); return; }
    const pp = e.target.closest('[data-spper]'); if (pp) { per = +pp.dataset.spper; render(); return; }
    const sh = e.target.closest('[data-spshot]'); if (sh) { const k = sh.dataset.spshot; const img = await c.photo(x('d_' + k), k === 'selfie' ? 'user' : 'environment'); if (img) { photos[k] = img; render(); } return; }
    const b = e.target.closest('[data-spa]'); if (!b) return; const a = b.dataset.spa, id = b.dataset.id;
    if (a === 'reg') register(b);
    if (a === 'quote') { const p = (+$('#spp-' + id).value) / c.rate(), w = $('#spw-' + id).value, when = w ? new Date(w).getTime() : 0; if (!(p > 0)) { $('#spp-' + id).focus(); return; }
      const o = O().find(z => z.id === id); b.disabled = true; await c.quote(o, +p.toFixed(4), ($('#spm-' + id).value || '').trim().slice(0, 140), when > Date.now() ? when : 0); $('#sppane').dataset.tab = ''; render(); }
    if (a === 'appt') { const w = $('#spa-' + id).value, when = w ? new Date(w).getTime() : 0; if (when > Date.now()) { await c.put('orders', id, { appt: when, apptBy: 'p' }, true); b.textContent = '✓ ' + x('moved'); } }
    if (a === 'prof') { const tr = [...document.querySelectorAll('#sppane [data-spt]:checked')].map(z => z.dataset.spt); if (!tr.length) return; await c.saveProf({ skills: tr, at: $('#spat').value, rad: Math.max(1, Math.min(100, +$('#sprad').value || 25)), bio: $('#spbio').value.trim().slice(0, 400) }); $('#spmsg').textContent = '✓ ' + x('saved'); }
    if (a === 'csv') { const E = earn(perFrom()), r2 = n => (+n || 0).toFixed(2), rows = [['date', 'service', 'travail', 'client', 'montant_usd', 'commission_usd', 'net_usd', 'paiement']].concat(E.L.map(o => [new Date(o.doneAt).toISOString().slice(0, 10), o.service, o.title || '', o.cname || '', r2(o.total), r2(c.commOf(o)), r2(c.net(o)), o.paid === 'wallet' ? 'solde' : 'especes']));
      const csv = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n'), l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); l.download = `speed-pro-revenus-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(l); l.click(); l.remove(); }
  });
  return { render };
}
