// Speed Fleet : les propriétaires de flotte gèrent leurs chauffeurs et véhicules (comme Uber Fleet).
import { baseLayers, carIcon } from './maps.js?v=__V__';
// - inscription (compte « fleet »), validation par l'admin
// - code d'invitation : le chauffeur le tape dans Speed Driver pour rejoindre la flotte
// - tableau de bord : chauffeurs (en ligne, position, course en cours), gains, véhicules, relevés hebdomadaires PDF
const TX = {
  fr: {
    kick: 'Speed Fleet · Propriétaires de flotte', h1: 'Gérez votre flotte avec Speed', lead: 'Vous avez plusieurs véhicules ? Inscrivez votre flotte, invitez vos chauffeurs et suivez leurs courses, leurs gains et leurs véhicules en direct.',
    p1: ['👥', 'Vos chauffeurs', 'Invitez-les avec votre code : ils rejoignent votre flotte depuis Speed Driver.'], p2: ['📍', 'En direct', 'Qui est en ligne, où, et quelle course est en cours.'], p3: ['🚗', 'Vos véhicules', 'Ajoutez vos véhicules et attribuez-les à vos chauffeurs.'], p4: ['📄', 'Relevés', 'Chaque semaine, les gains de chaque chauffeur et de toute la flotte, en PDF.'],
    regT: 'Inscrire ma flotte', fn: 'Prénom', ln: 'Nom', co: 'Nom de la flotte / entreprise', ph: 'Téléphone', nv: 'Nombre de véhicules', go: 'Envoyer ma demande', req: 'Remplissez tous les champs.', errAcc: 'ce compte est peut-être déjà utilisé sur une autre plateforme Speed : déconnectez-vous et créez un compte avec un autre e-mail ou numéro.',
    pendT: 'Demande envoyée', pendS: 'Speed vérifie votre flotte. Votre tableau de bord s’ouvre dès la validation.', rejT: 'Flotte non validée', rejS: 'Contactez le support Speed.',
    tabs: ['Aperçu', 'Chauffeurs', 'Carte', 'Véhicules', 'Relevés', 'Comptes'],
    kOn: 'En ligne', kDr: 'Chauffeurs', kTd: 'Courses aujourd’hui', kTdE: 'Gains aujourd’hui', kWk: 'Gains cette semaine',
    code: 'Code d’invitation', codeS: 'Donnez ce code à vos chauffeurs : dans Speed Driver › Profil › Flotte, ils le tapent pour rejoindre votre flotte.', codeNew: 'Créer un code', codeRe: 'Nouveau code', copy: 'Copier', copied: 'Copié', revT: (n, a) => `${n} avis clients · ${a} ★`,
    none: 'Aucun chauffeur pour le moment. Partagez votre code d’invitation.', on: 'en ligne', off: 'hors ligne', busy: 'en course', st: { pending: 'en attente de validation', approved: 'validé', suspended: 'suspendu', rejected: 'refusé' },
    veh: 'Véhicule', noVeh: '— aucun —', rm: 'Retirer de la flotte', rmQ: 'Retirer ce chauffeur de votre flotte ?', cur: 'Course en cours', today: 'aujourd’hui', week: 'semaine',
    vAdd: 'Ajouter le véhicule', vPlate: 'Plaque', vModel: 'Marque / modèle', vType: 'Type', vTypes: ['Voiture', 'Moto', 'Camionnette', 'Camion', 'Vélo'], vNone: 'Aucun véhicule.', vDel: 'Supprimer', vWho: 'Chauffeur',
    mapNone: 'Aucun chauffeur en ligne avec une position.', out: 'Se déconnecter', dl: 'Télécharger Speed Fleet', dlN: 'Android, Huawei compris · ou utilisez cette page directement'
  },
  ar: {
    kick: 'Speed Fleet · أصحاب الأساطيل', h1: 'أدر أسطولك مع Speed', lead: 'لديك عدة مركبات؟ سجّل أسطولك، ادعُ سائقيك وتابع رحلاتهم وأرباحهم ومركباتهم مباشرة.',
    p1: ['👥', 'سائقوك', 'ادعُهم برمزك: ينضمون إلى أسطولك من تطبيق Speed Driver.'], p2: ['📍', 'مباشرة', 'من المتصل، أين، وما الرحلة الجارية.'], p3: ['🚗', 'مركباتك', 'أضف مركباتك ووزّعها على سائقيك.'], p4: ['📄', 'كشوف', 'كل أسبوع أرباح كل سائق وكل الأسطول في PDF.'],
    regT: 'تسجيل أسطولي', fn: 'الاسم', ln: 'الكنية', co: 'اسم الأسطول / الشركة', ph: 'الهاتف', nv: 'عدد المركبات', go: 'إرسال الطلب', req: 'املأ كل الحقول.', errAcc: 'ربما هذا الحساب مستخدم في منصة Speed أخرى: سجّل الخروج وأنشئ حساباً ببريد أو رقم آخر.',
    pendT: 'تم إرسال الطلب', pendS: 'تتحقق Speed من أسطولك. تُفتح لوحة التحكم بعد الموافقة.', rejT: 'لم تتم الموافقة على الأسطول', rejS: 'تواصل مع دعم Speed.',
    tabs: ['نظرة عامة', 'السائقون', 'الخريطة', 'المركبات', 'الكشوف', 'الحسابات'],
    kOn: 'متصل', kDr: 'السائقون', kTd: 'رحلات اليوم', kTdE: 'أرباح اليوم', kWk: 'أرباح هذا الأسبوع',
    code: 'رمز الدعوة', codeS: 'أعطِ هذا الرمز لسائقيك: في Speed Driver › الملف › الأسطول يكتبونه للانضمام.', codeNew: 'إنشاء رمز', codeRe: 'رمز جديد', copy: 'نسخ', copied: 'تم النسخ', revT: (n, a) => `${n} تقييمات · ${a} ★`,
    none: 'لا يوجد سائقون بعد. شارك رمز الدعوة.', on: 'متصل', off: 'غير متصل', busy: 'في رحلة', st: { pending: 'بانتظار الموافقة', approved: 'موافق عليه', suspended: 'موقوف', rejected: 'مرفوض' },
    veh: 'المركبة', noVeh: '— لا شيء —', rm: 'إزالة من الأسطول', rmQ: 'إزالة هذا السائق من أسطولك؟', cur: 'رحلة جارية', today: 'اليوم', week: 'الأسبوع',
    vAdd: 'إضافة المركبة', vPlate: 'اللوحة', vModel: 'الماركة / الطراز', vType: 'النوع', vTypes: ['سيارة', 'دراجة نارية', 'فان', 'شاحنة', 'دراجة'], vNone: 'لا توجد مركبات.', vDel: 'حذف', vWho: 'السائق',
    mapNone: 'لا يوجد سائق متصل مع موقع.', out: 'تسجيل الخروج', dl: 'تحميل Speed Fleet', dlN: 'أندرويد، يعمل على هواوي · أو استخدم هذه الصفحة مباشرة'
  },
  en: {
    kick: 'Speed Fleet · Fleet owners', h1: 'Manage your fleet with Speed', lead: 'Several vehicles? Register your fleet, invite your drivers and follow their trips, earnings and vehicles live.',
    p1: ['👥', 'Your drivers', 'Invite them with your code: they join your fleet from Speed Driver.'], p2: ['📍', 'Live', 'Who is online, where, and which trip is in progress.'], p3: ['🚗', 'Your vehicles', 'Add your vehicles and assign them to your drivers.'], p4: ['📄', 'Statements', 'Every week, earnings per driver and for the whole fleet, as PDF.'],
    regT: 'Register my fleet', fn: 'First name', ln: 'Last name', co: 'Fleet / company name', ph: 'Phone', nv: 'Number of vehicles', go: 'Send my request', req: 'Fill in all fields.', errAcc: 'this account may already be used on another Speed platform: sign out and create an account with another e-mail or number.',
    pendT: 'Request sent', pendS: 'Speed is checking your fleet. Your dashboard opens once approved.', rejT: 'Fleet not approved', rejS: 'Contact Speed support.',
    tabs: ['Overview', 'Drivers', 'Map', 'Vehicles', 'Statements', 'Accounts'],
    kOn: 'Online', kDr: 'Drivers', kTd: 'Trips today', kTdE: 'Earnings today', kWk: 'Earnings this week',
    code: 'Invitation code', codeS: 'Give this code to your drivers: in Speed Driver › Profile › Fleet they type it to join your fleet.', codeNew: 'Create a code', codeRe: 'New code', copy: 'Copy', copied: 'Copied', revT: (n, a) => `${n} client reviews · ${a} ★`,
    none: 'No drivers yet. Share your invitation code.', on: 'online', off: 'offline', busy: 'on a trip', st: { pending: 'awaiting approval', approved: 'approved', suspended: 'suspended', rejected: 'refused' },
    veh: 'Vehicle', noVeh: '— none —', rm: 'Remove from fleet', rmQ: 'Remove this driver from your fleet?', cur: 'Trip in progress', today: 'today', week: 'week',
    vAdd: 'Add vehicle', vPlate: 'Plate', vModel: 'Make / model', vType: 'Type', vTypes: ['Car', 'Motorbike', 'Van', 'Truck', 'Bicycle'], vNone: 'No vehicles.', vDel: 'Delete', vWho: 'Driver',
    mapNone: 'No online driver with a position.', out: 'Sign out', dl: 'Download Speed Fleet', dlN: 'Android, Huawei included · or use this page directly'
  }
};
Object.assign(TX.fr, { cta: 'Inscrire ma flotte', how: 'Comment ça marche', steps: [['Inscrivez votre flotte', 'Créez votre compte et décrivez votre flotte en 2 minutes.'], ['Speed valide', 'Notre équipe vérifie votre demande, en général sous 24 h.'], ['Invitez vos chauffeurs', 'Partagez votre code : ils rejoignent la flotte depuis Speed Driver.']], feat: 'Tout pour gérer votre flotte',
  regS: 'Étape 2 sur 3 : les informations de votre flotte.', authS: 'Étape 1 sur 3 : créez votre compte ou connectez-vous.', pSteps: ['Demande envoyée', 'Vérification par Speed', 'Accès au tableau de bord'], sum: 'Votre demande', share: 'Partager sur WhatsApp', shareMsg: (n, c) => `Rejoignez ma flotte ${n} sur Speed : ouvrez Speed Driver › Profil › Flotte et tapez le code ${c}`,
  topT: 'Activité des chauffeurs aujourd’hui', noTrip: 'Aucune course terminée aujourd’hui.', trips: n => `${n} course${n > 1 ? 's' : ''}`, kVeh: 'Véhicules', vList: 'Vos véhicules', vNew: 'Nouveau véhicule', menu: 'Menu' });
Object.assign(TX.ar, { cta: 'سجّل أسطولك', how: 'كيف يعمل', steps: [['سجّل أسطولك', 'أنشئ حسابك وصِف أسطولك في دقيقتين.'], ['توثيق Speed', 'يتحقق فريقنا من طلبك، عادة خلال 24 ساعة.'], ['ادعُ سائقيك', 'شارك رمزك: ينضمون إلى الأسطول من Speed Driver.']], feat: 'كل ما تحتاجه لإدارة أسطولك',
  regS: 'الخطوة 2 من 3: معلومات أسطولك.', authS: 'الخطوة 1 من 3: أنشئ حسابك أو سجّل الدخول.', pSteps: ['تم إرسال الطلب', 'تحقق Speed', 'الدخول إلى لوحة التحكم'], sum: 'طلبك', share: 'مشاركة عبر واتساب', shareMsg: (n, c) => `انضم إلى أسطولي ${n} على Speed: افتح Speed Driver › الملف › الأسطول واكتب الرمز ${c}`,
  topT: 'نشاط السائقين اليوم', noTrip: 'لا توجد رحلات منجزة اليوم.', trips: n => `${n} رحلة`, kVeh: 'المركبات', vList: 'مركباتك', vNew: 'مركبة جديدة', menu: 'القائمة' });
Object.assign(TX.en, { cta: 'Register my fleet', how: 'How it works', steps: [['Register your fleet', 'Create your account and describe your fleet in 2 minutes.'], ['Speed approves', 'Our team checks your request, usually within 24 h.'], ['Invite your drivers', 'Share your code: they join the fleet from Speed Driver.']], feat: 'Everything to run your fleet',
  regS: 'Step 2 of 3: your fleet details.', authS: 'Step 1 of 3: create your account or sign in.', pSteps: ['Request sent', 'Checked by Speed', 'Dashboard access'], sum: 'Your request', share: 'Share on WhatsApp', shareMsg: (n, c) => `Join my fleet ${n} on Speed: open Speed Driver › Profile › Fleet and type the code ${c}`,
  topT: 'Driver activity today', noTrip: 'No completed trip today.', trips: n => `${n} trip${n > 1 ? 's' : ''}`, kVeh: 'Vehicles', vList: 'Your vehicles', vNew: 'New vehicle', menu: 'Menu' });
// icônes au trait
const FI = { users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.6.8 2.6 2.6 3 5.5"/>', pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  car: '<path d="M5 17h14M6 17l1.5-6h9L18 17"/><circle cx="8" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/><path d="M9 11l1-3h4l1 3"/>', doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>', grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>' };
const fi = (k, s) => `<svg class="fico" viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FI[k] || ''}</svg>`;
const CODEA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const fleetCode = () => [...crypto.getRandomValues(new Uint32Array(6))].map(x => CODEA[x % CODEA.length]).join('');

// copie fiable aussi dans l'appli Android (l'API presse-papiers n'y est pas toujours disponible)
function copyTxt(txt) {
  try { const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); const ok = document.execCommand('copy'); ta.remove(); if (ok) return true; } catch (e) {}
  try { navigator.clipboard.writeText(txt); return true; } catch (e) { return false; }
}
export function initFleet(ctx) {
  const { $, esc } = ctx;
  const f = (k, ...x) => { const v = (TX[ctx.lang()] || TX.fr)[k] ?? TX.fr[k]; return typeof v === 'function' ? v(...x) : v; };
  let F = null, drivers = [], revs = [], tab = 0, map = null, marks = {}, uid = null;
  const st = () => ctx.store();
  function start(id) {
    uid = id;
    st().watchDoc('fleets', uid, d => { F = d; ctx.rerender(); });
    let raw = [], POS = {}; const mix = () => { drivers = raw.map(d => { const q = POS[d.id]; return q && q.on !== false && q.lat != null ? { ...d, lat: q.lat, lon: q.lon, hd: q.hd, gpsAt: q.at } : d; }); ctx.rerender(); };
    st().watch('pros', [['fleet', '==', uid]], d => { raw = d; mix(); });
    st().watch('pos', [['fleet', '==', uid]], d => { POS = Object.fromEntries((d || []).map(x => [x.id, x])); mix(); });
    st().watch('reviews', [['fleet', '==', uid]], d => { revs = d.sort((a, b) => b.at - a.at); ctx.rerender(); });
  }
  const net = o => ctx.net(o);
  const DAY = 864e5;
  const myOrders = () => ctx.orders().filter(o => o.fleet === uid);

  // ---------- pages ----------
  const pitch = () => `<section class="fhero"><span class="fkick"><img src="icons/fleet.svg" alt="" width="22" height="22"> ${esc(f('kick'))}</span><h1>${esc(f('h1'))}</h1><p class="flead">${esc(f('lead'))}</p>
    <div class="fcta"><a class="btn fpri" href="#freg" data-fl="goreg">${esc(f('cta'))}</a>${ctx.native ? '' : `<a class="btn fsec" href="apk/SpeedFleet.apk" download="SpeedFleet.apk" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg> ${esc(f('dl'))}</a>`}</div></section>
    <section class="fsect"><h2>${esc(f('how'))}</h2><ol class="fsteps">${f('steps').map(([a, b], i) => `<li><span class="fn">${i + 1}</span><div><b>${esc(a)}</b><p>${esc(b)}</p></div></li>`).join('')}</ol></section>
    <section class="fsect"><h2>${esc(f('feat'))}</h2><div class="ffeat">${[['p1', 'users'], ['p2', 'pin'], ['p3', 'car'], ['p4', 'doc']].map(([k, ic]) => { const [, a, b] = f(k); return `<div class="ffc"><span class="ffi">${fi(ic)}</span><b>${esc(a)}</b><p>${esc(b)}</p></div>`; }).join('')}</div></section>`;
  const stepper = n => `<ol class="fstep3">${[f('pSteps')[0], f('pSteps')[1], f('pSteps')[2]].map((x, i) => `<li class="${i < n ? 'done' : i === n ? 'cur' : ''}"><span>${i < n ? fi('check', 14) : i + 1}</span></li>`).join('')}</ol>`;
  const regForm = () => `<section class="fpanel fleetreg" id="freg"><h2>${esc(f('regT'))}</h2><p class="note">${esc(f('regS'))}</p>
    <div class="row"><label><span>${esc(f('fn'))}</span><input data-fr="fn" maxlength="40" autocomplete="given-name"></label><label><span>${esc(f('ln'))}</span><input data-fr="ln" maxlength="40" autocomplete="family-name"></label></div>
    <label><span>${esc(f('co'))}</span><input data-fr="co" maxlength="60" autocomplete="organization"></label>
    <div class="row"><label><span>${esc(f('ph'))}</span><input data-fr="ph" type="tel" maxlength="30" placeholder="09xx xxx xxx" autocomplete="tel"></label><label><span>${esc(f('nv'))}</span><input data-fr="nv" type="number" min="1" max="500" value="2" inputmode="numeric"></label></div>
    <button class="pri fbig" data-fl="reg">${esc(f('go'))}</button><p class="err" id="frerr" role="alert"></p></section>`;
  const pend = (t1, t2, rej) => `<section class="fpanel fpend"><div class="fpi ${rej ? 'no' : ''}">${fi(rej ? 'out' : 'clock', 30)}</div><h2>${esc(t1)}</h2><p class="note">${esc(t2)}</p>
    ${rej ? '' : `<ol class="ftl">${f('pSteps').map((x, i) => `<li class="${i === 0 ? 'done' : i === 1 ? 'cur' : ''}"><span>${i === 0 ? fi('check', 14) : i + 1}</span>${esc(x)}</li>`).join('')}</ol>`}
    ${F ? `<div class="fsum"><b>${esc(f('sum'))}</b><dl><dt>${esc(f('co'))}</dt><dd>${esc(F.name || '')}</dd><dt>${esc(f('fn'))}</dt><dd>${esc(F.owner || '')}</dd><dt>${esc(f('ph'))}</dt><dd>${esc(F.phone || '')}</dd><dt>${esc(f('nv'))}</dt><dd>${esc(F.nv || '')}</dd></dl></div>` : ''}
    <button class="fghost" data-acc-out>${fi('out', 18)} ${esc(f('out'))}</button></section>`;
  function kpis() {
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const done = myOrders().filter(o => o.status === 3);
    const td = done.filter(o => (o.doneAt || 0) >= +d0), wk = done.filter(o => (o.doneAt || 0) >= ctx.weekStart(now));
    const sum = l => l.reduce((a, o) => a + net(o), 0);
    const on = drivers.filter(d => d.online && now - (d.seen || 0) < 4 * 60e3).length;
    const tile = (l, v, cls) => `<div class="ftile ${cls || ''}"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`;
    const per = drivers.map(d => { const l = td.filter(o => o.pid === d.id); return { d, n: l.length, e: sum(l) }; }).filter(x => x.n).sort((a, b) => b.e - a.e);
    const msg = F.code ? f('shareMsg', F.name || '', F.code) : '';
    return `<div class="ftiles">${tile(f('kOn'), on + ' / ' + drivers.length)}${tile(f('kTd'), td.length)}${tile(f('kTdE'), ctx.money(sum(td)))}${tile(f('kWk'), ctx.money(sum(wk)), 'hi')}</div>
      <section class="fpanel fcodep"><div class="fph">${fi('key')}<div><b>${esc(f('code'))}</b><p class="note">${esc(f('codeS'))}</p></div></div>
      ${F.code ? `<div class="fcode">${esc(F.code)}</div><div class="fbtns"><button data-fl="copy">${esc(f('copy'))}</button><button data-fl="share">${esc(f('share'))}</button><button class="fghost" data-fl="code">${esc(f('codeRe'))}</button></div><p class="err" id="fcmsg"></p>` : `<button class="pri" data-fl="code">${esc(f('codeNew'))}</button>`}</section>
      <section class="fpanel"><b>${esc(f('topT'))}</b>${per.length ? `<div class="frows">${per.map(x => `<div class="frow2"><span class="fav">${esc((x.d.name || '?').trim().charAt(0).toUpperCase())}</span><span class="fnm">${esc(x.d.name || '')}</span><span class="note">${esc(f('trips', x.n))}</span><b>${esc(ctx.money(x.e))}</b></div>`).join('')}</div>` : `<p class="note">${esc(f('noTrip'))}</p>`}</section>`;
  }
  function driverList() {
    if (!drivers.length) return `<div class="fempty">${fi('users', 34)}<p>${esc(f('none'))}</p></div>`;
    const now = Date.now(), vs = F.vehicles || [], d0 = new Date(); d0.setHours(0, 0, 0, 0);
    return `<div class="fcards">${drivers.map(d => {
      const live = d.online && now - (d.seen || 0) < 4 * 60e3, cur = myOrders().find(o => o.pid === d.id && [1, 2].includes(o.status));
      const done = myOrders().filter(o => o.pid === d.id && o.status === 3), td = done.filter(o => (o.doneAt || 0) >= +d0), wk = done.filter(o => (o.doneAt || 0) >= ctx.weekStart(now));
      const stt = cur ? 'busy' : live ? 'on' : 'off';
      return `<div class="fpanel fdrv"><div class="fdh"><span class="fav">${esc((d.name || '?').trim().charAt(0).toUpperCase())}<i class="sd ${stt}"></i></span><div class="fdn"><b>${esc(d.name || '')}</b><span class="note">${esc(f(stt))} · ${esc(f('st')[d.status] || d.status || '')}</span></div></div>
        <div class="fdst"><div><span class="note">${esc(f('today'))}</span><b>${esc(ctx.money(td.reduce((a, o) => a + net(o), 0)))}</b><span class="note">${esc(f('trips', td.length))}</span></div><div><span class="note">${esc(f('week'))}</span><b>${esc(ctx.money(wk.reduce((a, o) => a + net(o), 0)))}</b><span class="note">${esc(f('trips', wk.length))}</span></div></div>
        ${cur ? `<div class="fcur">${fi('pin', 16)} ${esc(f('cur'))} : ${esc(ctx.where(cur))}</div>` : ''}
        ${(() => { const l = revs.filter(r => r.pid === d.id); return l.length ? `<details class="revs"><summary>💬 ${esc(f('revT', l.length, (l.reduce((a, r) => a + (+r.stars || 0), 0) / l.length).toFixed(1)))}</summary>${l.slice(0, 10).map(r => `<div class="rv"><b>${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</b><p>${esc(r.txt || '')}</p></div>`).join('')}</details>` : ''; })()}
        <label><span>${esc(f('veh'))}</span><select data-fv="${esc(d.id)}"><option value="">${esc(f('noVeh'))}</option>${vs.map(v => `<option value="${esc(v.id)}" ${d.fleetVeh === v.id ? 'selected' : ''}>${esc(v.plate + ' · ' + v.model)}</option>`).join('')}</select></label>
        <button class="fghost fdanger" data-fl="rm" data-id="${esc(d.id)}">${esc(f('rm'))}</button></div>`;
    }).join('')}</div>`;
  }
  function vehicles() {
    const vs = F.vehicles || [], who = id => (drivers.find(d => d.fleetVeh === id) || {}).name || '—';
    return `<section class="fpanel"><b>${esc(f('vNew'))}</b><div class="row"><label><span>${esc(f('vPlate'))}</span><input id="fvp" maxlength="20"></label><label><span>${esc(f('vModel'))}</span><input id="fvm" maxlength="40"></label></div>
      <div class="row"><label><span>${esc(f('vType'))}</span><select id="fvt">${f('vTypes').map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('')}</select></label><button class="pri" data-fl="vadd">${esc(f('vAdd'))}</button></div></section>
      <section class="fpanel"><b>${esc(f('vList'))} (${vs.length})</b>${vs.length ? `<div class="frows">${vs.map(v => `<div class="frow2"><span class="fav sq">${fi('car', 18)}</span><span class="fnm"><b>${esc(v.plate)}</b> <span class="note">${esc(v.model)} · ${esc(f('vTypes')[v.type] || '')}</span></span><span class="note">${esc(who(v.id))}</span><button class="fghost" data-fl="vdel" data-id="${esc(v.id)}">${esc(f('vDel'))}</button></div>`).join('')}</div>` : `<p class="note">${esc(f('vNone'))}</p>`}</section>`;
  }
  // ---------- comptes : part du propriétaire, dépenses (carburant, entretien), bénéfice par chauffeur et par véhicule, export Excel ----------
  // ---- heures de travail (temps « en ligne » envoyé par Speed Driver, par jour) ----
  const dk = t0 => new Date(t0).toLocaleDateString('en-CA');
  const hrs = m => { m = Math.round(+m || 0); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
  function wkMin(d, from, to) { const W = d.wk || {}; let m = 0; for (let x = from; x < to; x += DAY) m += +W[dk(x)] || 0; return m; }
  function hoursPanel() {
    const now = Date.now(), t0 = new Date(); t0.setHours(0, 0, 0, 0); const today = t0.getTime(), wk0 = ctx.weekStart(now), hmax = +(F.hmax || 0);
    const L = drivers.map(d => ({ d, td: wkMin(d, today, today + DAY), w: wkMin(d, wk0, wk0 + 7 * DAY), pw: wkMin(d, wk0 - 7 * DAY, wk0), avg: wkMin(d, today - 29 * DAY, today + DAY) / 30 }));
    return `<section class="fpanel"><b>⏱ ${esc(h('hT'))}</b><p class="note">${esc(h('hS'))}</p>
      <div class="frows"><div class="frow2 fhead"><span class="fnm"></span><span>${esc(h('hToday'))}</span><span>${esc(h('hWeek'))}</span><span>${esc(h('hPrev'))}</span></div>${L.map(x => `<div class="frow2"><span class="fnm"><b>${esc(x.d.name || '')}</b>${hmax && x.td > hmax * 60 ? ` <b class="err">⚠️ ${esc(h('hOver', hmax))}</b>` : ''}<span class="note"> · ${esc(h('hAvg', hrs(x.avg)))}</span></span><span>${hrs(x.td)}</span><span><b>${hrs(x.w)}</b></span><span>${hrs(x.pw)}</span></div>`).join('')}</div>
      <div class="row"><label><span>${esc(h('hMax'))}</span><input id="fhmax" type="number" min="0" max="24" step="1" value="${hmax || ''}" placeholder="0"></label><button class="pri" data-fac="hmax">${esc(g('save'))}</button></div>
      <button data-fac="hcsv">⬇️ ${esc(h('hCsv'))}</button></section>`;
  }
  function hoursCsv() {
    const t0 = new Date(); t0.setHours(0, 0, 0, 0); const days = Array.from({ length: 30 }, (_, i) => t0.getTime() - (29 - i) * DAY);
    const rows = [['chauffeur', ...days.map(dk), 'total_heures']].concat(drivers.map(d => { const v = days.map(x => +((d.wk || {})[dk(x)] || 0)); return [d.name || '', ...v.map(m => (m / 60).toFixed(2)), (v.reduce((a, b) => a + b, 0) / 60).toFixed(2)]; }));
    const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `speed-fleet-heures-${dk(Date.now())}.csv`; document.body.appendChild(a); a.click(); a.remove();
  }
  const HX = { fr: { hT: 'Heures de travail', hS: 'Temps en ligne dans Speed Driver, par jour.', hToday: "Aujourd'hui", hWeek: 'Cette semaine', hPrev: 'Semaine passée', hAvg: a => `moyenne ${a}/jour`, hMax: 'Limite par jour (heures, 0 = sans limite)', hOver: n => `plus de ${n} h aujourd'hui`, hCsv: 'Exporter les heures (30 jours)' },
    ar: { hT: 'ساعات العمل', hS: 'وقت الاتصال في Speed Driver، لكل يوم.', hToday: 'اليوم', hWeek: 'هذا الأسبوع', hPrev: 'الأسبوع الماضي', hAvg: a => `المعدل ${a} يومياً`, hMax: 'الحد اليومي (ساعات، 0 = بلا حد)', hOver: n => `أكثر من ${n} ساعة اليوم`, hCsv: 'تصدير الساعات (30 يوماً)' },
    en: { hT: 'Working hours', hS: 'Time online in Speed Driver, per day.', hToday: 'Today', hWeek: 'This week', hPrev: 'Last week', hAvg: a => `average ${a}/day`, hMax: 'Daily limit (hours, 0 = none)', hOver: n => `over ${n} h today`, hCsv: 'Export hours (30 days)' } };
  const h = (k, ...x) => { const v = (HX[ctx.lang()] || HX.fr)[k]; return typeof v === 'function' ? v(...x) : v; };
  const FX = {
    fr: { aT: 'Comptes de la flotte', per: ['Cette semaine', 'Ce mois', '30 jours', 'Tout'], share: 'Part du propriétaire (%) sur les gains nets des chauffeurs', shareD: 'Part spécifique (%)', save: 'Enregistrer', saved: 'Enregistré', rev: 'Gains nets chauffeurs', own: 'Part propriétaire', exp: 'Dépenses', prof: 'Bénéfice propriétaire', byDrv: 'Par chauffeur', byVeh: 'Par véhicule', trips: 'courses', km: 'km', eNew: 'Ajouter une dépense', eKind: ['Carburant', 'Entretien', 'Autre'], eAmt: 'Montant', eVeh: 'Véhicule', eNote: 'Note', eAdd: 'Ajouter', eList: 'Dépenses de la période', csv: 'Exporter (Excel)', none: 'Aucune donnée pour cette période.', docs: 'Documents des véhicules', ins: 'Assurance jusqu’au', reg: 'Contrôle / carte grise jusqu’au', expd: 'expiré', soon: d => `dans ${d} j` },
    ar: { aT: 'حسابات الأسطول', per: ['هذا الأسبوع', 'هذا الشهر', '30 يوماً', 'الكل'], share: 'حصة المالك (%) من صافي أرباح السائقين', shareD: 'حصة خاصة (%)', save: 'حفظ', saved: 'تم الحفظ', rev: 'صافي أرباح السائقين', own: 'حصة المالك', exp: 'المصاريف', prof: 'ربح المالك', byDrv: 'حسب السائق', byVeh: 'حسب المركبة', trips: 'مهمة', km: 'كم', eNew: 'إضافة مصروف', eKind: ['وقود', 'صيانة', 'أخرى'], eAmt: 'المبلغ', eVeh: 'المركبة', eNote: 'ملاحظة', eAdd: 'إضافة', eList: 'مصاريف الفترة', csv: 'تصدير (Excel)', none: 'لا توجد بيانات لهذه الفترة.', docs: 'وثائق المركبات', ins: 'التأمين حتى', reg: 'الميكانيك حتى', expd: 'منتهية', soon: d => `خلال ${d} يوماً` },
    en: { aT: 'Fleet accounts', per: ['This week', 'This month', '30 days', 'All'], share: 'Owner share (%) of drivers’ net earnings', shareD: 'Specific share (%)', save: 'Save', saved: 'Saved', rev: 'Drivers’ net earnings', own: 'Owner share', exp: 'Expenses', prof: 'Owner profit', byDrv: 'By driver', byVeh: 'By vehicle', trips: 'jobs', km: 'km', eNew: 'Add an expense', eKind: ['Fuel', 'Maintenance', 'Other'], eAmt: 'Amount', eVeh: 'Vehicle', eNote: 'Note', eAdd: 'Add', eList: 'Expenses in the period', csv: 'Export (Excel)', none: 'No data for this period.', docs: 'Vehicle documents', ins: 'Insurance until', reg: 'Inspection / registration until', expd: 'expired', soon: d => `in ${d} d` }
  };
  const g = (k, ...x) => { const v = (FX[ctx.lang()] || FX.fr)[k]; return typeof v === 'function' ? v(...x) : v; };
  let aper = 0;
  const perFrom = () => { const now = Date.now(); return [ctx.weekStart(now), new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), now - 30 * DAY, 0][aper]; };
  const shareOf = id => { const sp = (F.shares || {})[id]; return sp != null && sp !== '' ? +sp : +(F.share || 0); };
  function accData() {
    const from = perFrom(), done = myOrders().filter(o => o.status === 3 && (o.doneAt || 0) >= from), ex = (F.exp || []).filter(x => (x.at || 0) >= from);
    const drv = drivers.map(d => { const l = done.filter(o => o.pid === d.id), rev = l.reduce((a, o) => a + net(o), 0), own = rev * shareOf(d.id) / 100, km = l.reduce((a, o) => a + (+o.km || 0), 0); return { d, n: l.length, rev, own, km, veh: d.fleetVeh || '' }; });
    const veh = (F.vehicles || []).map(v => { const ds = drv.filter(x => x.veh === v.id), own = ds.reduce((a, x) => a + x.own, 0), e = ex.filter(x => x.vid === v.id).reduce((a, x) => a + (+x.amt || 0), 0); return { v, n: ds.reduce((a, x) => a + x.n, 0), km: ds.reduce((a, x) => a + x.km, 0), own, e, prof: own - e }; });
    const rev = drv.reduce((a, x) => a + x.rev, 0), own = drv.reduce((a, x) => a + x.own, 0), e = ex.reduce((a, x) => a + (+x.amt || 0), 0);
    return { drv, veh, ex, rev, own, e, prof: own - e };
  }
  function accounts() {
    const D = accData(), m = ctx.money, vs = F.vehicles || [], R = ctx.rate ? ctx.rate() : 1;
    const dd = v => { if (!v) return ''; const n = Math.ceil((new Date(v) - Date.now()) / DAY); return n < 0 ? ` <b class="err">${esc(g('expd'))}</b>` : n <= 30 ? ` <b class="warnl">${esc(g('soon', n))}</b>` : ''; };
    return `<section class="fpanel"><b>${esc(g('aT'))}</b><div class="fchips">${g('per').map((x, i) => `<button data-fac="per" data-v="${i}" class="${i === aper ? 'on' : ''}">${esc(x)}</button>`).join('')}</div>
      <div class="ftiles">${[[g('rev'), m(D.rev)], [g('own'), m(D.own)], [g('exp'), m(D.e)], [g('prof'), m(D.prof)]].map(([l, v], i) => `<div class="ftile ${i === 3 ? 'hi' : ''}"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>
      <div class="row"><label><span>${esc(g('share'))}</span><input id="fshare" type="number" min="0" max="100" step="1" value="${+(F.share || 0)}"></label><button class="pri" data-fac="share">${esc(g('save'))}</button></div><p class="note" id="famsg"></p>
      <button data-fac="csv">⬇️ ${esc(g('csv'))}</button></section>
      <section class="fpanel"><b>${esc(g('byDrv'))}</b>${D.drv.length ? `<div class="frows">${D.drv.map(x => `<div class="frow2"><span class="fnm"><b>${esc(x.d.name || '')}</b> <span class="note">${x.n} ${esc(g('trips'))} · ${x.km.toFixed(0)} ${esc(g('km'))}</span></span><span>${esc(m(x.rev))} → <b>${esc(m(x.own))}</b></span><label class="fsh"><span class="note">${esc(g('shareD'))}</span><input type="number" min="0" max="100" step="1" data-fsh="${esc(x.d.id)}" value="${(F.shares || {})[x.d.id] ?? ''}" placeholder="${+(F.share || 0)}"></label></div>`).join('')}</div>` : `<p class="note">${esc(g('none'))}</p>`}</section>
      ${hoursPanel()}
      <section class="fpanel"><b>${esc(g('byVeh'))}</b>${D.veh.length ? `<div class="frows">${D.veh.map(x => `<div class="frow2"><span class="fnm"><b>${esc(x.v.plate)}</b> <span class="note">${esc(x.v.model || '')} · ${x.n} ${esc(g('trips'))} · ${x.km.toFixed(0)} ${esc(g('km'))}</span></span><span>${esc(m(x.own))} − ${esc(m(x.e))} = <b>${esc(m(x.prof))}</b></span></div>`).join('')}</div>` : `<p class="note">${esc(g('none'))}</p>`}</section>
      <section class="fpanel"><b>${esc(g('eNew'))}</b><div class="row"><label><span>${esc(g('eVeh'))}</span><select id="fev"><option value="">—</option>${vs.map(v => `<option value="${esc(v.id)}">${esc(v.plate)}</option>`).join('')}</select></label><label><span>${esc(g('eKind')[0])} / …</span><select id="fek">${g('eKind').map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('')}</select></label></div>
      <div class="row"><label><span>${esc(g('eAmt'))}</span><input id="fea" type="number" min="0" step="any" inputmode="decimal"></label><label><span>${esc(g('eNote'))}</span><input id="fen" maxlength="60"></label></div><button class="pri" data-fac="eadd">${esc(g('eAdd'))}</button>
      <b style="display:block;margin-top:10px">${esc(g('eList'))}</b>${D.ex.length ? `<div class="frows">${D.ex.slice().sort((a, b) => b.at - a.at).map(x => `<div class="frow2"><span class="fnm">${esc(g('eKind')[+x.k] || '')} · ${esc((vs.find(v => v.id === x.vid) || {}).plate || '—')} <span class="note">${esc(new Date(x.at).toLocaleDateString())}${x.n ? ' · ' + esc(x.n) : ''}</span></span><b>${esc(m(x.amt))}</b><button class="fghost" data-fac="edel" data-id="${esc(x.id)}">✕</button></div>`).join('')}</div>` : `<p class="note">${esc(g('none'))}</p>`}</section>
      <section class="fpanel"><b>${esc(g('docs'))}</b>${vs.length ? `<div class="frows">${vs.map(v => `<div class="frow2 fdoc"><span class="fnm"><b>${esc(v.plate)}</b></span><label><span class="note">${esc(g('ins'))}${dd(v.ins)}</span><input type="date" data-fvd="ins" data-id="${esc(v.id)}" value="${esc(v.ins || '')}"></label><label><span class="note">${esc(g('reg'))}${dd(v.reg)}</span><input type="date" data-fvd="reg" data-id="${esc(v.id)}" value="${esc(v.reg || '')}"></label></div>`).join('')}</div>` : `<p class="note">${esc(g('none'))}</p>`}</section>`;
  }
  function accCsv() {
    const D = accData(), r2 = n => (+n || 0).toFixed(2), rows = [['type', 'nom', 'courses', 'km', 'gains_nets_usd', 'part_proprietaire_usd', 'depenses_usd', 'benefice_usd']];
    D.drv.forEach(x => rows.push(['chauffeur', x.d.name || '', x.n, x.km.toFixed(1), r2(x.rev), r2(x.own), '', '']));
    D.veh.forEach(x => rows.push(['vehicule', x.v.plate, x.n, x.km.toFixed(1), '', r2(x.own), r2(x.e), r2(x.prof)]));
    D.ex.forEach(x => rows.push(['depense', ['carburant', 'entretien', 'autre'][+x.k] || '', '', '', '', '', r2(x.amt), new Date(x.at).toISOString().slice(0, 10) + ' ' + (x.n || '')]));
    rows.push(['total', '', '', '', r2(D.rev), r2(D.own), r2(D.e), r2(D.prof)]);
    const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `speed-fleet-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); a.remove();
  }
  function drawMap() {
    const el = $('#fmap'); if (!el || !window.L) return;
    if (!map || map.getContainer() !== el) { map = L.map(el, { zoomControl: true }).setView([32.709, 36.566], 10); baseLayers(map); marks = {}; }
    setTimeout(() => map.invalidateSize(), 50);
    const now = Date.now(), pts = [];
    Object.values(marks).forEach(m => m.remove()); marks = {};
    drivers.filter(d => d.online && now - (d.seen || 0) < 4 * 60e3 && d.lat != null).forEach(d => {
      marks[d.id] = L.marker([d.lat, d.lon], { icon: carIcon(d.veh, d.hd) }).addTo(map).bindTooltip(esc(d.name || ''), { permanent: true, direction: 'top' }); pts.push([d.lat, d.lon]);
    });
    if (pts.length) map.fitBounds(pts, { maxZoom: 14, padding: [30, 30] });
    $('#fmapn').textContent = pts.length ? '' : f('mapNone');
  }
  function render() {
    const box = $('#fleetbody'); if (!box) return;
    const S = ctx.state(); // 'auth' | 'wrong' | 'ok'
    let html, key;
    if (S === 'auth' || S === 'wrong') {
      const am = (($('#reg-fleet') || {}).dataset || {}).amode || 'up'; key = S + ctx.lang() + am;
      if (box.dataset.k !== key) { box.innerHTML = pitch() + `<section class="fpanel fauth" id="freg">${S === 'auth' ? `<p class="note fstp">${esc(f('authS'))}</p>` : ''}<div class="reg" id="reg-fleet" data-amode="${am}">${S === 'auth' ? ctx.authHtml(am) : ctx.wrongHtml()}</div></section>`; box.dataset.k = key; }
      return;
    }
    if (!F || !ctx.reg()) { key = 'form' + ctx.lang() + (F ? F.status : ''); if (box.dataset.k !== key) { box.innerHTML = F ? pend(f('pendT'), f('pendS')) : regForm(); box.dataset.k = key; } return; }
    if (F.status !== 'approved') { key = 'st' + F.status + ctx.lang(); if (box.dataset.k !== key) { box.innerHTML = F.status === 'pending' ? pend(f('pendT'), f('pendS')) : pend(f('rejT'), f('rejS'), true); box.dataset.k = key; } return; }
    // tableau de bord (redessiné sauf la carte et les champs en cours de saisie)
    if (box.dataset.k !== 'dash' + ctx.lang()) {
      const TI = ['grid', 'users', 'map', 'car', 'doc', 'key'];
      box.innerHTML = `<header class="fdash"><div><span class="note">Speed Fleet</span><h1>${esc(F.name || '')}</h1></div><button class="fghost" data-acc-out title="${esc(f('out'))}">${fi('out', 18)}<span>${esc(f('out'))}</span></button></header>
        <nav class="ftabs">${f('tabs').map((x, i) => `<button data-ft="${i}" class="${i === tab ? 'on' : ''}">${fi(TI[i], 18)}<span>${esc(x)}</span></button>`).join('')}</nav><div id="fpane" class="fpane"></div><div id="fmapw" class="fpanel" hidden><div id="fmap"></div><p class="note" id="fmapn"></p></div>`;
      box.dataset.k = 'dash' + ctx.lang();
    }
    box.querySelectorAll('[data-ft]').forEach(b => b.classList.toggle('on', +b.dataset.ft === tab));
    $('#fmapw').hidden = tab !== 2;
    const pane = $('#fpane'), typing = pane.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName);
    if (tab === 2) { pane.innerHTML = ''; drawMap(); return; }
    if (typing) return;
    pane.innerHTML = tab === 0 ? kpis() : tab === 1 ? driverList() : tab === 3 ? vehicles() : tab === 5 ? accounts() : ctx.stmHtml(drivers.map(d => ({ id: d.id, role: 'pro', name: d.name || '', phone: '' })), myOrders());
  }

  async function register(b) {
    const g = k => (document.querySelector(`[data-fr="${k}"]`) || {}).value?.trim() || '';
    const d = { fn: g('fn'), ln: g('ln'), co: g('co'), ph: g('ph'), nv: Math.max(1, Math.min(500, +g('nv') || 1)) };
    if (!d.fn || !d.co || !d.ph) { $('#frerr').textContent = f('req'); return; }
    b.disabled = true; $('#frerr').textContent = '';
    const me = st().uid || uid; if (me !== uid) start(me); // identifiant du compte actuel (après une inscription)
    let step = 1;
    try {
      await st().put('private', me, { role: 'fleet', fleet: d }, 'set');
      step = 2;
      await st().put('fleets', me, { name: d.co, owner: (d.fn + ' ' + d.ln).trim(), phone: d.ph, nv: d.nv, status: 'pending', vehicles: [], at: Date.now() });
    } catch (e) {
      console.warn(e); const c = (e && e.code) || '';
      $('#frerr').textContent = ctx.t('refused') + ` (${step}${c ? ' · ' + c : ''})` + (c === 'permission-denied' && step === 1 ? ' — ' + f('errAcc') : '');
      b.disabled = false;
    }
  }
  async function newCode() {
    const c = fleetCode();
    if (F.code) await st().del('fleetcodes', F.code).catch(() => {});
    await st().put('fleetcodes', c, { fleet: uid, name: F.name, at: Date.now() });
    await st().put('fleets', uid, { code: c }, true);
  }
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-ft]'); if (t) { tab = +t.dataset.ft; render(); return; }
    const b = e.target.closest('[data-fl]'); if (!b) return;
    const a = b.dataset.fl;
    if (a === 'goreg') { e.preventDefault(); const r = document.getElementById('freg'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (a === 'reg') register(b);
    if (a === 'code') { b.disabled = true; const m = document.getElementById('fcmsg'); try { await newCode(); if (m) m.textContent = ''; } catch (x) { console.warn(x); if (m) m.textContent = ctx.t('refused') + (x && x.code ? ' (' + x.code + ')' : ''); } b.disabled = false; }
    if (a === 'copy') { b.textContent = copyTxt(F.code) ? '✓ ' + f('copied') : f('copy'); setTimeout(() => { b.textContent = f('copy'); }, 2000); }
    if (a === 'share') { const u = 'https://wa.me/?text=' + encodeURIComponent(f('shareMsg', F.name || '', F.code || '')); if (ctx.native) location.href = u; else window.open(u, '_blank', 'noopener'); }
    if (a === 'rm' && confirm(f('rmQ'))) await st().put('pros', b.dataset.id, { fleet: '', fleetName: '', fleetCode: '', fleetVeh: '' }, true).catch(x => console.warn(x));
    if (a === 'vadd') {
      const plate = $('#fvp').value.trim().slice(0, 20), model = $('#fvm').value.trim().slice(0, 40); if (!plate) { $('#fvp').focus(); return; }
      const v = { id: 'v' + Date.now().toString(36), plate, model, type: +$('#fvt').value };
      await st().put('fleets', uid, { vehicles: [...(F.vehicles || []), v] }, true).catch(x => console.warn(x)); $('#fvp').value = ''; $('#fvm').value = ''; document.activeElement.blur && document.activeElement.blur(); render();
    }
    if (a === 'vdel') await st().put('fleets', uid, { vehicles: (F.vehicles || []).filter(v => v.id !== b.dataset.id) }, true).catch(x => console.warn(x));
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fac]'); if (!b || !F) return; const a = b.dataset.fac, R = ctx.rate ? ctx.rate() : 1;
    if (a === 'per') { aper = +b.dataset.v; render(); }
    if (a === 'hcsv') { hoursCsv(); return; }
    if (a === 'hmax') { const v = Math.min(24, Math.max(0, Math.round(+$('#fhmax').value || 0))); await st().put('fleets', uid, { hmax: v }, true).catch(x => console.warn(x)); return; }
    if (a === 'share') { const v = Math.min(100, Math.max(0, Math.round(+$('#fshare').value || 0))); await st().put('fleets', uid, { share: v }, true).catch(x => console.warn(x)); const m = $('#famsg'); if (m) m.textContent = '✓ ' + g('saved'); }
    if (a === 'csv') accCsv();
    if (a === 'eadd') { const amt = (+$('#fea').value || 0) / R; if (!(amt > 0)) { $('#fea').focus(); return; }
      const x = { id: 'e' + Date.now().toString(36), vid: $('#fev').value, k: +$('#fek').value, amt: +amt.toFixed(4), n: $('#fen').value.trim().slice(0, 60), at: Date.now() };
      await st().put('fleets', uid, { exp: [...(F.exp || []), x].slice(-500) }, true).catch(x => console.warn(x)); }
    if (a === 'edel') await st().put('fleets', uid, { exp: (F.exp || []).filter(x => x.id !== b.dataset.id) }, true).catch(x => console.warn(x));
  });
  document.addEventListener('change', async e => {
    const sh = e.target.closest('[data-fsh]'); if (sh && F) { const v = sh.value === '' ? null : Math.min(100, Math.max(0, Math.round(+sh.value))); const S2 = { ...(F.shares || {}) }; if (v == null) delete S2[sh.dataset.fsh]; else S2[sh.dataset.fsh] = v; await st().put('fleets', uid, { shares: S2 }, true).catch(x => console.warn(x)); return; }
    const vd = e.target.closest('[data-fvd]'); if (vd && F) { await st().put('fleets', uid, { vehicles: (F.vehicles || []).map(v => v.id === vd.dataset.id ? { ...v, [vd.dataset.fvd]: vd.value } : v) }, true).catch(x => console.warn(x)); return; }
  });
  document.addEventListener('change', e => {
    const s = e.target.closest('[data-fv]'); if (!s) return;
    st().put('pros', s.dataset.fv, { fleetVeh: s.value }, true).then(() => { s.blur(); }).catch(x => console.warn(x));
  });
  return { start, render, fleet: () => F };
}

// ---------- côté chauffeur (Speed Driver › Profil) : rejoindre ou quitter une flotte ----------
const DTX = {
  fr: { t: 'Flotte', s: 'Vous travaillez pour un propriétaire de flotte ? Tapez son code d’invitation.', ph: 'Code (6 caractères)', join: 'Rejoindre', in: n => `Vous faites partie de la flotte « ${n} ».`, leave: 'Quitter la flotte', bad: 'Code inconnu.' },
  ar: { t: 'الأسطول', s: 'تعمل لدى صاحب أسطول؟ اكتب رمز الدعوة.', ph: 'الرمز (6 أحرف)', join: 'انضمام', in: n => `أنت ضمن أسطول «${n}».`, leave: 'مغادرة الأسطول', bad: 'رمز غير معروف.' },
  en: { t: 'Fleet', s: 'Do you work for a fleet owner? Type their invitation code.', ph: 'Code (6 characters)', join: 'Join', in: n => `You are part of the “${n}” fleet.`, leave: 'Leave fleet', bad: 'Unknown code.' }
};
export function driverFleetHtml(lang, esc, me) {
  const d = DTX[lang] || DTX.fr;
  return `<div class="card"><b>🚖 ${esc(d.t)}</b>${me.fleet ? `<p class="note">${esc(d.in(me.fleetName || ''))}</p><button data-dfl="leave">${esc(d.leave)}</button>` : `<p class="note">${esc(d.s)}</p><div class="row"><input id="dflc" maxlength="6" autocapitalize="characters" placeholder="${esc(d.ph)}"><button class="pri" data-dfl="join">${esc(d.join)}</button></div><p class="err" id="dflerr"></p>`}</div>`;
}
export async function driverFleetAction(a, store, uid, me, lang) {
  if (a === 'leave') { await store.put('pros', uid, { fleet: '', fleetName: '', fleetCode: '', fleetVeh: '' }, true); return { fleet: '', fleetName: '' }; }
  const c = String(document.getElementById('dflc').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const x = c.length === 6 ? await store.get('fleetcodes', c).catch(() => null) : null;
  if (!x) { document.getElementById('dflerr').textContent = (DTX[lang] || DTX.fr).bad; return null; }
  await store.put('pros', uid, { fleet: x.fleet, fleetName: x.name || '', fleetCode: c }, true);
  return { fleet: x.fleet, fleetName: x.name || '' };
}
