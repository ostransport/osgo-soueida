// Speed Fleet : les propriétaires de flotte gèrent leurs chauffeurs et véhicules (comme Uber Fleet).
// - inscription (compte « fleet »), validation par l'admin
// - code d'invitation : le chauffeur le tape dans Speed Driver pour rejoindre la flotte
// - tableau de bord : chauffeurs (en ligne, position, course en cours), gains, véhicules, relevés hebdomadaires PDF
const TX = {
  fr: {
    kick: 'Speed Fleet · Propriétaires de flotte', h1: 'Gérez votre flotte avec Speed', lead: 'Vous avez plusieurs véhicules ? Inscrivez votre flotte, invitez vos chauffeurs et suivez leurs courses, leurs gains et leurs véhicules en direct.',
    p1: ['👥', 'Vos chauffeurs', 'Invitez-les avec votre code : ils rejoignent votre flotte depuis Speed Driver.'], p2: ['📍', 'En direct', 'Qui est en ligne, où, et quelle course est en cours.'], p3: ['🚗', 'Vos véhicules', 'Ajoutez vos véhicules et attribuez-les à vos chauffeurs.'], p4: ['📄', 'Relevés', 'Chaque semaine, les gains de chaque chauffeur et de toute la flotte, en PDF.'],
    regT: 'Inscrire ma flotte', fn: 'Prénom', ln: 'Nom', co: 'Nom de la flotte / entreprise', ph: 'Téléphone', nv: 'Nombre de véhicules', go: 'Envoyer ma demande', req: 'Remplissez tous les champs.', errAcc: 'ce compte est peut-être déjà utilisé sur une autre plateforme Speed : déconnectez-vous et créez un compte avec un autre e-mail ou numéro.',
    pendT: 'Demande envoyée', pendS: 'Speed vérifie votre flotte. Votre tableau de bord s’ouvre dès la validation.', rejT: 'Flotte non validée', rejS: 'Contactez le support Speed.',
    tabs: ['Aperçu', 'Chauffeurs', 'Carte', 'Véhicules', 'Relevés'],
    kOn: 'En ligne', kDr: 'Chauffeurs', kTd: 'Courses aujourd’hui', kTdE: 'Gains aujourd’hui', kWk: 'Gains cette semaine',
    code: 'Code d’invitation', codeS: 'Donnez ce code à vos chauffeurs : dans Speed Driver › Profil › Flotte, ils le tapent pour rejoindre votre flotte.', codeNew: 'Créer un code', codeRe: 'Nouveau code', copy: 'Copier',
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
    tabs: ['نظرة عامة', 'السائقون', 'الخريطة', 'المركبات', 'الكشوف'],
    kOn: 'متصل', kDr: 'السائقون', kTd: 'رحلات اليوم', kTdE: 'أرباح اليوم', kWk: 'أرباح هذا الأسبوع',
    code: 'رمز الدعوة', codeS: 'أعطِ هذا الرمز لسائقيك: في Speed Driver › الملف › الأسطول يكتبونه للانضمام.', codeNew: 'إنشاء رمز', codeRe: 'رمز جديد', copy: 'نسخ',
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
    tabs: ['Overview', 'Drivers', 'Map', 'Vehicles', 'Statements'],
    kOn: 'Online', kDr: 'Drivers', kTd: 'Trips today', kTdE: 'Earnings today', kWk: 'Earnings this week',
    code: 'Invitation code', codeS: 'Give this code to your drivers: in Speed Driver › Profile › Fleet they type it to join your fleet.', codeNew: 'Create a code', codeRe: 'New code', copy: 'Copy',
    none: 'No drivers yet. Share your invitation code.', on: 'online', off: 'offline', busy: 'on a trip', st: { pending: 'awaiting approval', approved: 'approved', suspended: 'suspended', rejected: 'refused' },
    veh: 'Vehicle', noVeh: '— none —', rm: 'Remove from fleet', rmQ: 'Remove this driver from your fleet?', cur: 'Trip in progress', today: 'today', week: 'week',
    vAdd: 'Add vehicle', vPlate: 'Plate', vModel: 'Make / model', vType: 'Type', vTypes: ['Car', 'Motorbike', 'Van', 'Truck', 'Bicycle'], vNone: 'No vehicles.', vDel: 'Delete', vWho: 'Driver',
    mapNone: 'No online driver with a position.', out: 'Sign out', dl: 'Download Speed Fleet', dlN: 'Android, Huawei included · or use this page directly'
  }
};
const CODEA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const fleetCode = () => [...crypto.getRandomValues(new Uint32Array(6))].map(x => CODEA[x % CODEA.length]).join('');

export function initFleet(ctx) {
  const { $, esc } = ctx;
  const f = (k, ...x) => { const v = (TX[ctx.lang()] || TX.fr)[k] ?? TX.fr[k]; return typeof v === 'function' ? v(...x) : v; };
  let F = null, drivers = [], tab = 0, map = null, marks = {}, uid = null;
  const st = () => ctx.store();
  function start(id) {
    uid = id;
    st().watchDoc('fleets', uid, d => { F = d; ctx.rerender(); });
    st().watch('pros', [['fleet', '==', uid]], d => { drivers = d; ctx.rerender(); });
  }
  const net = o => ctx.net(o);
  const DAY = 864e5;
  const myOrders = () => ctx.orders().filter(o => o.fleet === uid);

  // ---------- pages ----------
  const pitch = () => `<div class="fleethero"><span class="kick"><img src="icons/fleet.svg" alt="" width="28" height="28"> ${esc(f('kick'))}</span><h1>${esc(f('h1'))}</h1><p class="lead">${esc(f('lead'))}</p>
    ${ctx.native ? '' : `<a class="dlapp3 big" href="apk/SpeedFleet.apk" download="SpeedFleet.apk" rel="noopener"><img src="icons/fleet.svg" alt="" width="48" height="48"><span><b>${esc(f('dl'))}</b><small>${esc(f('dlN'))}</small></span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></a>`}
    <div class="ptnw">${['p1', 'p2', 'p3', 'p4'].map(k => { const [e, a, b] = f(k); return `<div class="ptncard"><span class="pe">${e}</span><b>${esc(a)}</b><p>${esc(b)}</p></div>`; }).join('')}</div></div>`;
  const regForm = () => `<div class="card fleetreg"><h2>${esc(f('regT'))}</h2>
    <div class="row"><label><span>${esc(f('fn'))}</span><input data-fr="fn" maxlength="40"></label><label><span>${esc(f('ln'))}</span><input data-fr="ln" maxlength="40"></label></div>
    <label><span>${esc(f('co'))}</span><input data-fr="co" maxlength="60"></label>
    <div class="row"><label><span>${esc(f('ph'))}</span><input data-fr="ph" type="tel" maxlength="30" placeholder="09xx xxx xxx"></label><label><span>${esc(f('nv'))}</span><input data-fr="nv" type="number" min="1" max="500" value="2"></label></div>
    <button class="pri" data-fl="reg">${esc(f('go'))}</button><p class="err" id="frerr"></p></div>`;
  const pend = (t1, t2) => `<div class="pend"><div class="pendico">⏳</div><h2>${esc(t1)}</h2><p class="note">${esc(t2)}</p><button data-acc-out>${esc(f('out'))}</button></div>`;

  function kpis() {
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const done = myOrders().filter(o => o.status === 3);
    const td = done.filter(o => (o.doneAt || 0) >= +d0), wk = done.filter(o => (o.doneAt || 0) >= ctx.weekStart(now));
    const sum = l => l.reduce((a, o) => a + net(o), 0);
    const on = drivers.filter(d => d.online && now - (d.seen || 0) < 4 * 60e3).length;
    return `<div class="kpis4"><div class="card kpi"><span class="note">${esc(f('kOn'))}</span><strong>${on} / ${drivers.length}</strong></div><div class="card kpi"><span class="note">${esc(f('kTd'))}</span><strong>${td.length}</strong></div>
      <div class="card kpi"><span class="note">${esc(f('kTdE'))}</span><strong>${esc(ctx.money(sum(td)))}</strong></div><div class="card kpi gold"><span class="note">${esc(f('kWk'))}</span><strong>${esc(ctx.money(sum(wk)))}</strong></div></div>
      <div class="card"><b>🔑 ${esc(f('code'))}</b><p class="note">${esc(f('codeS'))}</p>${F.code ? `<div class="fcode">${esc(F.code)}</div><div class="row"><button data-fl="copy">${esc(f('copy'))}</button><button data-fl="code">${esc(f('codeRe'))}</button></div>` : `<button class="pri" data-fl="code">${esc(f('codeNew'))}</button>`}</div>`;
  }
  function driverList() {
    if (!drivers.length) return `<div class="empty">${esc(f('none'))}</div>`;
    const now = Date.now(), vs = F.vehicles || [], d0 = new Date(); d0.setHours(0, 0, 0, 0);
    return drivers.map(d => {
      const live = d.online && now - (d.seen || 0) < 4 * 60e3, cur = myOrders().find(o => o.pid === d.id && [1, 2].includes(o.status));
      const done = myOrders().filter(o => o.pid === d.id && o.status === 3), td = done.filter(o => (o.doneAt || 0) >= +d0), wk = done.filter(o => (o.doneAt || 0) >= ctx.weekStart(now));
      return `<div class="card fdrv"><div class="fdh"><span class="sdot ${live ? 'on' : ''}"></span><b>${esc(d.name || '')}</b><span class="note">${esc(cur ? f('busy') : live ? f('on') : f('off'))} · ${esc(f('st')[d.status] || d.status || '')}</span></div>
        <div class="note">${td.length} · ${esc(ctx.money(td.reduce((a, o) => a + net(o), 0)))} ${esc(f('today'))} — ${wk.length} · ${esc(ctx.money(wk.reduce((a, o) => a + net(o), 0)))} ${esc(f('week'))}</div>
        ${cur ? `<div class="note">🚕 ${esc(f('cur'))} : ${esc(ctx.where(cur))}</div>` : ''}
        <div class="row"><label><span>${esc(f('veh'))}</span><select data-fv="${esc(d.id)}"><option value="">${esc(f('noVeh'))}</option>${vs.map(v => `<option value="${esc(v.id)}" ${d.fleetVeh === v.id ? 'selected' : ''}>${esc(v.plate + ' · ' + v.model)}</option>`).join('')}</select></label>
        <button data-fl="rm" data-id="${esc(d.id)}">${esc(f('rm'))}</button></div></div>`;
    }).join('');
  }
  function vehicles() {
    const vs = F.vehicles || [], who = id => (drivers.find(d => d.fleetVeh === id) || {}).name || '—';
    return `<div class="card"><div class="row"><label><span>${esc(f('vPlate'))}</span><input id="fvp" maxlength="20"></label><label><span>${esc(f('vModel'))}</span><input id="fvm" maxlength="40"></label></div>
      <label><span>${esc(f('vType'))}</span><select id="fvt">${f('vTypes').map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('')}</select></label><button class="pri" data-fl="vadd">${esc(f('vAdd'))}</button></div>
      ${vs.length ? vs.map(v => `<div class="card fveh"><div><b>${esc(v.plate)}</b> · ${esc(v.model)} · <span class="note">${esc(f('vTypes')[v.type] || '')}</span><div class="note">${esc(f('vWho'))} : ${esc(who(v.id))}</div></div><button data-fl="vdel" data-id="${esc(v.id)}">${esc(f('vDel'))}</button></div>`).join('') : `<div class="empty">${esc(f('vNone'))}</div>`}`;
  }
  function drawMap() {
    const el = $('#fmap'); if (!el || !window.L) return;
    if (!map || map.getContainer() !== el) { map = L.map(el, { zoomControl: true }).setView([32.709, 36.566], 10); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map); marks = {}; }
    setTimeout(() => map.invalidateSize(), 50);
    const now = Date.now(), pts = [];
    Object.values(marks).forEach(m => m.remove()); marks = {};
    drivers.filter(d => d.online && now - (d.seen || 0) < 4 * 60e3 && d.lat != null).forEach(d => {
      marks[d.id] = L.marker([d.lat, d.lon]).addTo(map).bindTooltip(d.name || '', { permanent: true, direction: 'top' }); pts.push([d.lat, d.lon]);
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
      if (box.dataset.k !== key) { box.innerHTML = pitch() + `<div class="reg" id="reg-fleet" data-amode="${am}">${S === 'auth' ? ctx.authHtml(am) : ctx.wrongHtml()}</div>`; box.dataset.k = key; }
      return;
    }
    if (!F || !ctx.reg()) { key = 'form' + ctx.lang() + (F ? F.status : ''); if (box.dataset.k !== key) { box.innerHTML = F ? pend(f('pendT'), f('pendS')) : pitch() + regForm(); box.dataset.k = key; } return; }
    if (F.status !== 'approved') { key = 'st' + F.status + ctx.lang(); if (box.dataset.k !== key) { box.innerHTML = F.status === 'pending' ? pend(f('pendT'), f('pendS')) : pend(f('rejT'), f('rejS')); box.dataset.k = key; } return; }
    // tableau de bord (redessiné sauf la carte et les champs en cours de saisie)
    if (box.dataset.k !== 'dash' + ctx.lang()) {
      box.innerHTML = `<div class="ftabs">${f('tabs').map((x, i) => `<button data-ft="${i}" class="${i === tab ? 'on' : ''}">${esc(x)}</button>`).join('')}</div><div id="fpane"></div><div id="fmapw" hidden><div id="fmap"></div><p class="note" id="fmapn"></p></div>`;
      box.dataset.k = 'dash' + ctx.lang();
    }
    box.querySelectorAll('[data-ft]').forEach(b => b.classList.toggle('on', +b.dataset.ft === tab));
    $('#fmapw').hidden = tab !== 2;
    const pane = $('#fpane'), typing = pane.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName);
    if (tab === 2) { pane.innerHTML = ''; drawMap(); return; }
    if (typing) return;
    pane.innerHTML = tab === 0 ? kpis() : tab === 1 ? driverList() : tab === 3 ? vehicles() : ctx.stmHtml(drivers.map(d => ({ id: d.id, role: 'pro', name: d.name || '', phone: '' })), myOrders());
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
    if (a === 'reg') register(b);
    if (a === 'code') { b.disabled = true; await newCode().catch(x => console.warn(x)); b.disabled = false; }
    if (a === 'copy') { try { await navigator.clipboard.writeText(F.code); b.textContent = '✓'; } catch (x) {} }
    if (a === 'rm' && confirm(f('rmQ'))) await st().put('pros', b.dataset.id, { fleet: '', fleetName: '', fleetCode: '', fleetVeh: '' }, true).catch(x => console.warn(x));
    if (a === 'vadd') {
      const plate = $('#fvp').value.trim().slice(0, 20), model = $('#fvm').value.trim().slice(0, 40); if (!plate) { $('#fvp').focus(); return; }
      const v = { id: 'v' + Date.now().toString(36), plate, model, type: +$('#fvt').value };
      await st().put('fleets', uid, { vehicles: [...(F.vehicles || []), v] }, true).catch(x => console.warn(x)); $('#fvp').value = ''; $('#fvm').value = ''; document.activeElement.blur && document.activeElement.blur(); render();
    }
    if (a === 'vdel') await st().put('fleets', uid, { vehicles: (F.vehicles || []).filter(v => v.id !== b.dataset.id) }, true).catch(x => console.warn(x));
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
