// Speed Support — poste de travail des employés (support.speedsweida.com) : Live Chat avec les clients, chauffeurs,
// restaurants et flottes. Conversations nouvelles / en cours / non lues / urgentes, employés disponibles, attribution,
// fiche complète de la commande (client, chauffeur, restaurant, paiement, historique, suivi GPS en direct), notes internes.
import { makeMap, carIcon, placeIcon } from './maps.js?v=__V__';
import { shrinkImage } from './livechat.js?v=__V__';
import { PLD } from './places.js?v=__V__';
/* global L */
const PL = Object.fromEntries(PLD.map(([id, fr, ar, lat, lon]) => [id, { fr, ar, lat, lon }]));
const TX = {
  ar: { f_new: 'جديدة', f_open: 'جارية', f_me: 'محادثاتي', f_urg: 'عاجلة', f_bot: 'مع المساعد', f_done: 'منتهية', avail: 'متاح', unavail: 'غير متاح', agents: 'الموظفون المتاحون', none: 'لا توجد محادثات.', pick: 'اختر محادثة من القائمة.', take: 'استلام', assign: 'تحويل إلى…', urgent: 'عاجلة', close: 'إنهاء المحادثة', closed: 'انتهت المحادثة. شكراً لتواصلك مع Speed.', reply: 'اكتب ردّك…', send: 'إرسال', typing: 'يكتب الآن…', read: 'قرأها', notes: 'ملاحظات داخلية (لا يراها الزبون)', noteAdd: 'إضافة ملاحظة', order: 'الطلب', client: 'الزبون', driver: 'السائق', resto: 'المطعم', pay: 'الدفع', cash: 'نقداً', wallet: 'رصيد Speed', hist: 'سجل الأحداث', gps: 'الموقع المباشر', gpsNo: 'لا يوجد موقع مشارك حالياً', ago: s => `قبل ${s}`, user: 'المستخدم', app: 'التطبيق', role: { client: 'زبون', pro: 'سائق', resto: 'مطعم', fleet: 'أسطول' }, st: { bot: 'مع المساعد', wait: 'بانتظار موظف', open: 'جارية', closed: 'منتهية' }, took: n => `${n} استلم المحادثة.`, quick: ['أهلاً، معك فريق Speed. كيف فينا نساعدك؟', 'عم نتحقق من طلبك، لحظة من فضلك 🙏', 'تواصلنا مع السائق وهو بالطريق.', 'تم حل المشكلة. شكراً لصبرك!'], disp: 'التوزيع الذكي', out: 'خروج', login: 'دخول موظفي Speed Support', em: 'البريد الإلكتروني', pw: 'كلمة المرور', go: 'دخول', bad: 'دخول غير مسموح: هذا الحساب ليس موظف دعم.', newMsg: 'رسالة جديدة', items: 'المحتوى', photo: 'صورة', doc: 'ملف', voice: 'رسالة صوتية', team: 'فريق Speed' },
  fr: { f_new: 'Nouvelles', f_open: 'En cours', f_me: 'Les miennes', f_urg: 'Urgentes', f_bot: 'Avec l’assistant', f_done: 'Terminées', avail: 'Disponible', unavail: 'Indisponible', agents: 'Employés disponibles', none: 'Aucune conversation.', pick: 'Choisissez une conversation.', take: 'Prendre', assign: 'Attribuer à…', urgent: 'Urgente', close: 'Terminer', closed: 'Conversation terminée. Merci d’avoir contacté Speed.', reply: 'Votre réponse…', send: 'Envoyer', typing: 'écrit…', read: 'Lu', notes: 'Notes internes (jamais visibles par le client)', noteAdd: 'Ajouter', order: 'Commande', client: 'Client', driver: 'Chauffeur', resto: 'Restaurant', pay: 'Paiement', cash: 'espèces', wallet: 'crédit Speed', hist: 'Historique des événements', gps: 'Suivi GPS en direct', gpsNo: 'Aucune position partagée pour l’instant', ago: s => `il y a ${s}`, user: 'Utilisateur', app: 'Application', role: { client: 'client', pro: 'chauffeur', resto: 'restaurant', fleet: 'flotte' }, st: { bot: 'avec l’assistant', wait: 'attend un employé', open: 'en cours', closed: 'terminée' }, took: n => `${n} a pris la conversation.`, quick: ['Bonjour, ici l’équipe Speed. Comment pouvons-nous vous aider ?', 'Nous vérifions votre commande, un instant s’il vous plaît 🙏', 'Nous avons contacté le chauffeur, il est en route.', 'Le problème est réglé. Merci pour votre patience !'], disp: 'Smart Dispatch', out: 'Se déconnecter', login: 'Connexion des employés Speed Support', em: 'E-mail', pw: 'Mot de passe', go: 'Se connecter', bad: 'Accès refusé : ce compte n’est pas un employé du support.', newMsg: 'Nouveau message', items: 'Contenu', photo: 'Photo', doc: 'Fichier', voice: 'Message vocal', team: 'Équipe Speed' },
  en: { f_new: 'New', f_open: 'Ongoing', f_me: 'Mine', f_urg: 'Urgent', f_bot: 'With assistant', f_done: 'Closed', avail: 'Available', unavail: 'Unavailable', agents: 'Available agents', none: 'No conversation.', pick: 'Choose a conversation.', take: 'Take', assign: 'Assign to…', urgent: 'Urgent', close: 'Close', closed: 'Conversation closed. Thank you for contacting Speed.', reply: 'Your reply…', send: 'Send', typing: 'typing…', read: 'Read', notes: 'Internal notes (never shown to the client)', noteAdd: 'Add', order: 'Order', client: 'Client', driver: 'Driver', resto: 'Restaurant', pay: 'Payment', cash: 'cash', wallet: 'Speed credit', hist: 'Event history', gps: 'Live GPS', gpsNo: 'No shared position right now', ago: s => `${s} ago`, user: 'User', app: 'App', role: { client: 'client', pro: 'driver', resto: 'restaurant', fleet: 'fleet' }, st: { bot: 'with assistant', wait: 'waiting for an agent', open: 'ongoing', closed: 'closed' }, took: n => `${n} took the conversation.`, quick: ['Hello, this is the Speed team. How can we help?', 'We are checking your order, one moment please 🙏', 'We contacted the driver, they are on the way.', 'Solved. Thank you for your patience!'], disp: 'Smart Dispatch', out: 'Sign out', login: 'Speed Support staff sign-in', em: 'E-mail', pw: 'Password', go: 'Sign in', bad: 'Access denied: this account is not a support agent.', newMsg: 'New message', items: 'Items', photo: 'Photo', doc: 'File', voice: 'Voice message', team: 'Speed team' } };
export const DESK_TX = TX;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ago = ms => { const s = Math.max(0, Math.round((Date.now() - ms) / 1000)); return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : s < 86400 ? Math.round(s / 3600) + ' h' : Math.round(s / 86400) + ' j'; };

export function initDesk(root, ctx) {
  // ctx : { store(), uid(), me() (fiche employé), lang(), setLang(l) }
  const T = k => (TX[ctx.lang()] || TX.ar)[k], st = () => ctx.store();
  const S = { f: 'new', convs: [], sel: null, msgs: [], notes: [], agents: [], order: null, pos: null, user: null, dsim: null, files: {}, stops: [] };
  let selStops = [], map = null, carM = null, lastTyping = 0, known = {};
  const pn = id => { const p = PL[id]; return p ? (ctx.lang() === 'ar' ? p.ar : p.fr) : (id || ''); };
  const conv = () => S.convs.find(c => c.id === S.sel) || null;
  const meName = () => (ctx.me() || {}).name || (ctx.me() || {}).email || 'Speed';
  const unread = c => Math.max(0, (c.cU || 0) - (c.rA || 0));
  const match = c => S.f === 'new' ? c.st === 'wait' && !c.asg : S.f === 'open' ? c.st === 'open' || (c.st === 'wait' && c.asg) : S.f === 'me' ? c.asg === ctx.uid() && c.st !== 'closed' : S.f === 'urg' ? c.pri === 'h' && c.st !== 'closed' && c.st !== 'bot' : S.f === 'bot' ? c.st === 'bot' : c.st === 'closed';

  // ----- écoutes -----
  st().watch('sup', [['upd', '>=', Date.now() - 30 * 864e5]], d => {
    const prev = known; known = {}; (d || []).forEach(c => { known[c.id] = c.cU || 0; if (prev[c.id] != null && (c.cU || 0) > prev[c.id] && (c.id !== S.sel || document.hidden)) ding(c); if (prev[c.id] == null && Object.keys(prev).length && c.st === 'wait') ding(c); });
    S.convs = (d || []).sort((a, b) => (+(b.pri === 'h') - +(a.pri === 'h')) || (b.upd || 0) - (a.upd || 0)); draw();
    if (S.sel) markRead();
  }, 500);
  st().watch('agents', [], d => { S.agents = d || []; draw(); });
  function ding(c) {
    try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.value = .08; o.start(); o.stop(a.currentTime + .18); } catch (e) {}
    try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('Speed Support · ' + T('newMsg'), { body: ((c.last || {}).txt || '').slice(0, 120), tag: 'sup' + c.id }); } catch (e) {}
  }
  function select(id) {
    selStops.forEach(f => { try { f(); } catch (e) {} }); selStops = []; S.sel = id; S.msgs = []; S.notes = []; S.order = null; S.pos = null; S.user = null; S.dsim = null; map = null; carM = null;
    const c = conv(); if (!c) return draw();
    selStops.push(st().watch('sup/' + id + '/m', [], d => { S.msgs = (d || []).sort((a, b) => a.at - b.at); draw(); }, 500));
    selStops.push(st().watch('sup/' + id + '/notes', [], d => { S.notes = (d || []).sort((a, b) => a.at - b.at); draw(); }));
    st().get('private', c.uid).then(p => { S.user = p; draw(); }).catch(() => {});
    if (c.oid) {
      selStops.push(st().watchDoc('orders', c.oid, o => { S.order = o; if (o && o.pid && !S.posW) { S.posW = 1; selStops.push(st().watchDoc('pos', o.pid, p => { S.pos = p; drawGps(); }, () => {})); } draw(); }));
      st().get('dsim', c.oid).then(x => { S.dsim = x; draw(); }).catch(() => {});
    }
    S.posW = 0; markRead(); draw();
  }
  function markRead() { const c = conv(); if (c && (unread(c) || (c.last && c.last.by === 'u' && (c.rAt || 0) < c.last.at))) st().put('sup', c.id, { rA: c.cU || 0, rAt: Date.now() }, true).catch(() => {}); }

  // ----- actions -----
  async function send(txt, att) {
    const c = conv(); txt = String(txt || '').trim().slice(0, 2000); if (!c || (!txt && !att)) return;
    const now = Date.now(), m = { by: 'a', txt, at: now, aname: meName(), aid: ctx.uid(), ...(att ? { att } : {}) };
    S.msgs.push({ id: 'tmp', ...m }); draw();
    await st().put('sup/' + c.id + '/m', nid('m'), m);
    await st().put('sup', c.id, { last: { txt: txt || '📎', by: 'a', at: now }, upd: now, cA: (c.cA || 0) + 1, st: 'open', asg: c.asg || ctx.uid(), aname: c.asg && c.asg !== ctx.uid() ? (c.aname || meName()) : meName(), tA: 0, rA: c.cU || 0, rAt: now }, true);
    if (ctx.push) ctx.push('sup', c.id); // notification au client, même appli fermée
  }
  async function take(uid, name) {
    const c = conv(); if (!c) return; const now = Date.now();
    await st().put('sup', c.id, { asg: uid, aname: name, st: c.st === 'closed' ? 'open' : c.st === 'bot' ? 'open' : c.st === 'wait' ? 'open' : c.st, upd: now }, true);
    await st().put('sup/' + c.id + '/m', nid('m'), { by: 'sys', txt: T('took')(name), at: now });
  }
  async function attach(file) {
    const c = conv(); if (!c || !file) return;
    const img = /^image\//.test(file.type), data = img ? await shrinkImage(file) : await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(file); });
    if (data.length * .75 > 650 * 1024) { alert('650 Ko max'); return; }
    const fid = nid('f'); await st().put('sup/' + c.id + '/f', fid, { data, mime: img ? 'image/jpeg' : file.type || 'application/octet-stream', name: String(file.name || '').slice(0, 80), size: Math.round(data.length * .75), by: 'a', at: Date.now() });
    S.files[fid] = data; await send('', { fid, kind: img ? 'img' : 'doc', name: String(file.name || '').slice(0, 80), size: file.size || 0 });
  }

  // ----- affichage -----
  function attHtml(c, m) {
    const a = m.att; if (!a) return ''; const d = S.files[a.fid];
    if (!d && !S.files['_' + a.fid]) { S.files['_' + a.fid] = 1; st().get('sup/' + c.id + '/f', a.fid).then(x => { if (x) { S.files[a.fid] = x.data; draw(); } }).catch(() => {}); }
    if (!d) return `<div class="note">${esc(T(a.kind === 'img' ? 'photo' : a.kind === 'voice' ? 'voice' : 'doc'))}…</div>`;
    return a.kind === 'img' ? `<a href="${esc(d)}" target="_blank" rel="noopener"><img class="dkimg" src="${esc(d)}" alt=""></a>` : a.kind === 'voice' ? `<audio controls src="${esc(d)}"></audio>` : `<a class="dkdoc" href="${esc(d)}" download="${esc(a.name || 'speed')}">📄 ${esc(a.name || T('doc'))}</a>`;
  }
  function orderHtml() {
    const o = S.order, c = conv(); if (!c) return '';
    const u = S.user || {}, cl = u.client || u.pro || u.resto || {}, who = [cl.fn, cl.ln].filter(Boolean).join(' ') || cl.rn || c.name || '';
    let h = `<section class="dkcard"><h4>👤 ${esc(T('user'))}</h4><b>${esc(who)}</b><span class="note">${esc((T('role') || {})[c.role] || c.role || '')} · ${esc(T('app'))} : ${esc(c.app || '')}</span>${cl.ph ? `<a href="tel:${esc(cl.ph)}">${esc(cl.ph)}</a>` : ''}${cl.em ? `<span class="note" dir="ltr">${esc(cl.em)}</span>` : ''}</section>`;
    if (!o) return h;
    const hist = (o.hist || []).slice(-20).reverse(), d = S.dsim;
    h += `<section class="dkcard"><h4>🧾 ${esc(T('order'))} n° ${esc(o.no || '')}</h4><span>${esc(o.service)} · ${esc(pn(o.from))} → ${esc(pn(o.to))}</span>${o.note ? `<span class="note">📍 ${esc(o.note)}</span>` : ''}
      <span class="note">${esc(T('pay'))} : <b>${esc((+o.total || 0).toFixed(2))} $</b> · ${esc(o.paid === 'wallet' || o.pay === 'wallet' ? T('wallet') : T('cash'))}</span>
      ${(o.items || []).length ? `<span class="note">${esc(T('items'))} : ${esc((o.items || []).map(i => (i.q || 1) + '× ' + i.n).join(', '))}</span>` : ''}
      <div class="dkppl"><div><small>${esc(T('client'))}</small><b>${esc(o.cname || '')}</b></div><div><small>${esc(T('driver'))}</small><b>${esc(o.pname || '—')}</b></div>${o.rid ? `<div><small>${esc(T('resto'))}</small><b>${esc(o.rname || '')}</b><span class="note">${esc(o.rstatus || '')}</span></div>` : ''}</div>
      ${d ? `<span class="note">🧠 ${esc(T('disp'))} : ${esc(d.action || '')}${(d.reasons || []).length ? ' · ' + esc(d.reasons.join(' · ')) : ''}</span>` : ''}</section>
      <section class="dkcard"><h4>📍 ${esc(T('gps'))}</h4><div id="dkmap" class="dkmap"></div><span class="note" id="dkgps"></span></section>
      ${hist.length ? `<section class="dkcard"><h4>🕘 ${esc(T('hist'))}</h4><ul class="dkhist">${hist.map(x => `<li><small>${esc(new Date(x.at).toLocaleString())}</small> ${esc(x.act || '')}${x.why ? ' · ' + esc(x.why) : ''}</li>`).join('')}</ul></section>` : ''}`;
    return h;
  }
  function drawGps() {
    const el = document.getElementById('dkmap'), o = S.order; if (!el || !o) return;
    const g = document.getElementById('dkgps'), p = S.pos, live = p && p.lat != null && p.on !== false;
    if (g) g.textContent = live ? T('ago')(ago(p.at || 0)) : T('gpsNo');
    if (!window.L) return;
    if (!map || map.el !== el) { map = { el, ...makeMap(el) }; carM = null; const A = PL[o.from], B = o.toPos || PL[o.to]; if (A) L.marker([A.lat, A.lon], { icon: placeIcon(o.rname || pn(o.from), 'a') }).addTo(map.layer); if (B) L.marker([B.lat, B.lon], { icon: placeIcon(pn(o.to), 'b') }).addTo(map.layer); if (A && B) map.m.fitBounds(L.latLngBounds([[A.lat, A.lon], [B.lat, B.lon]]), { padding: [30, 30], maxZoom: 15 }); else if (A) map.m.setView([A.lat, A.lon], 14); }
    if (live) { if (!carM) carM = L.marker([p.lat, p.lon], { icon: carIcon(p.veh || 0, p.hd || 0), zIndexOffset: 900 }).addTo(map.m); else carM.setLatLng([p.lat, p.lon]); }
    setTimeout(() => map && map.m.invalidateSize(), 0);
  }
  function draw() {
    const c = conv(), me = (S.agents || []).find(a => a.id === ctx.uid()) || {}, keep = (root.querySelector('#dkin') || {}).value || '', nkeep = (root.querySelector('#dknote') || {}).value || '', foc = document.activeElement && document.activeElement.id;
    const cnt = f => S.convs.filter(x => { const o = S.f; S.f = f; const r = match(x); S.f = o; return r; }).length;
    const L1 = S.convs.filter(match), on = S.agents.filter(a => a.on && Date.now() - (a.seen || 0) < 3 * 60e3);
    root.dir = ctx.lang() === 'ar' ? 'rtl' : 'ltr';
    const keepMap = root.querySelector('#dkmap');
    root.innerHTML = `<aside class="dklist"><div class="dkme"><label class="chk"><input type="checkbox" data-dk="avail" ${me.on ? 'checked' : ''}> ${esc(me.on ? T('avail') : T('unavail'))}</label></div>
      <div class="dkf">${['new', 'open', 'me', 'urg', 'bot', 'done'].map(f => `<button data-dkf="${f}" class="${S.f === f ? 'on' : ''}">${esc(T('f_' + f))} <i>${cnt(f)}</i></button>`).join('')}</div>
      <div class="dkconvs">${L1.length ? L1.map(x => `<button class="dkc ${x.id === S.sel ? 'sel' : ''} ${x.pri === 'h' ? 'urg' : ''}" data-dkc="${esc(x.id)}"><b>${x.pri === 'h' ? '🔴 ' : ''}${esc(x.name || x.uid.slice(0, 6))}</b>${x.ono ? `<span class="dkno">n° ${esc(x.ono)}</span>` : ''}<span class="note">${esc(((x.last || {}).by === 'a' ? '↩ ' : '') + ((x.last || {}).txt || '').slice(0, 60))}</span><small>${esc((T('st') || {})[x.st] || x.st)} · ${esc(ago(x.upd || x.at))}${x.aname ? ' · ' + esc(x.aname) : ''}</small>${unread(x) ? `<i class="dkbadge">${unread(x)}</i>` : ''}</button>`).join('') : `<p class="note">${esc(T('none'))}</p>`}</div>
      <div class="dkagents"><b>👥 ${esc(T('agents'))}</b>${on.map(a => `<span>🟢 ${esc(a.name || a.id.slice(0, 6))} · ${S.convs.filter(x => x.asg === a.id && x.st !== 'closed').length}</span>`).join('') || '<span class="note">—</span>'}</div></aside>
      <main class="dkchat">${!c ? `<p class="note dkempty">${esc(T('pick'))}</p>` : `<header class="dkhead"><div><b>${esc(c.name || '')}</b> <span class="note">${esc((T('role') || {})[c.role] || '')}${c.ono ? ' · n° ' + esc(c.ono) : ''} · ${esc((T('st') || {})[c.st] || c.st)}</span></div>
        <div class="dkacts">${c.asg !== ctx.uid() ? `<button class="pri" data-dk="take">${esc(T('take'))}</button>` : ''}<select data-dk="assign"><option value="">${esc(T('assign'))}</option>${on.filter(a => a.id !== c.asg).map(a => `<option value="${esc(a.id)}">${esc(a.name || a.id)}</option>`).join('')}</select>
        <label class="chk"><input type="checkbox" data-dk="urg" ${c.pri === 'h' ? 'checked' : ''}> ${esc(T('urgent'))}</label>${c.st !== 'closed' ? `<button data-dk="close">${esc(T('close'))}</button>` : ''}</div></header>
        <div class="dkmsgs" id="dkmsgs">${S.msgs.map(m => m.by === 'sys' ? `<div class="dksys">${esc(m.txt)}</div>` : `<div class="dkm ${m.by}"><small>${esc(m.by === 'a' ? m.aname || T('team') : m.by === 'bot' ? '🤖' : c.name || '')} · ${esc(new Date(m.at).toLocaleTimeString())}${m.by === 'a' && (c.rUt || 0) >= m.at ? ' · ✓✓ ' + esc(T('read')) : ''}</small>${attHtml(c, m)}${m.txt ? `<p>${esc(m.txt)}</p>` : ''}</div>`).join('')}
        ${c.tU && Date.now() - c.tU < 6000 ? `<div class="dktyping">${esc(c.name || '')} ${esc(T('typing'))}</div>` : ''}</div>
        <div class="dkquick">${T('quick').map((q, i) => `<button data-dkq="${i}">${esc(q.slice(0, 34))}…</button>`).join('')}</div>
        <div class="dkfoot"><label class="dkbtn">📎<input type="file" data-dk="file" hidden accept="image/*,application/pdf"></label><textarea id="dkin" rows="2" maxlength="2000" placeholder="${esc(T('reply'))}">${esc(keep)}</textarea><button class="pri" data-dk="send">${esc(T('send'))}</button></div>`}</main>
      <aside class="dkside">${c ? orderHtml() + `<section class="dkcard"><h4>🔒 ${esc(T('notes'))}</h4>${S.notes.map(n => `<p class="dknote"><small>${esc(n.bn || '')} · ${esc(new Date(n.at).toLocaleString())}</small>${esc(n.txt)}</p>`).join('')}<textarea id="dknote" rows="2" maxlength="1000">${esc(nkeep)}</textarea><button data-dk="note">${esc(T('noteAdd'))}</button></section>` : ''}</aside>`;
    // la carte du suivi GPS est gardée telle quelle d'un affichage à l'autre (pas de rechargement à chaque message)
    { const ph = root.querySelector('#dkmap'); if (keepMap && ph && map && map.el === keepMap) ph.replaceWith(keepMap); }
    const b = root.querySelector('#dkmsgs'); if (b) b.scrollTop = b.scrollHeight;
    if (foc) { const x = root.querySelector('#' + foc); if (x) { x.focus(); try { x.setSelectionRange(x.value.length, x.value.length); } catch (e) {} } }
    if (S.order) drawGps();
  }

  root.addEventListener('click', async e => {
    const f = e.target.closest('[data-dkf]'); if (f) { S.f = f.dataset.dkf; draw(); return; }
    const cv = e.target.closest('[data-dkc]'); if (cv) { select(cv.dataset.dkc); return; }
    const q = e.target.closest('[data-dkq]'); if (q) { const i = root.querySelector('#dkin'); if (i) { i.value = T('quick')[+q.dataset.dkq]; i.focus(); } return; }
    const b = e.target.closest('[data-dk]'); if (!b) return; const k = b.dataset.dk, c = conv();
    if (k === 'send') { const i = root.querySelector('#dkin'), v = i.value; i.value = ''; await send(v); }
    else if (k === 'take') await take(ctx.uid(), meName());
    else if (k === 'close' && c) { const now = Date.now(); await st().put('sup', c.id, { st: 'closed', upd: now }, true); await st().put('sup/' + c.id + '/m', nid('m'), { by: 'sys', txt: T('closed'), at: now }); }
    else if (k === 'note' && c) { const i = root.querySelector('#dknote'), v = (i.value || '').trim(); if (!v) return; i.value = ''; await st().put('sup/' + c.id + '/notes', nid('n'), { by: ctx.uid(), bn: meName(), txt: v.slice(0, 1000), at: Date.now() }); }
  });
  root.addEventListener('change', async e => {
    const b = e.target.closest('[data-dk]'); if (!b) return; const k = b.dataset.dk, c = conv();
    if (k === 'avail') await st().put('agents', ctx.uid(), { name: meName(), on: b.checked, seen: Date.now() }, 'set');
    else if (k === 'urg' && c) await st().put('sup', c.id, { pri: b.checked ? 'h' : 'n', upd: Date.now() }, true);
    else if (k === 'assign' && c && b.value) { const a = S.agents.find(x => x.id === b.value); await take(b.value, (a && a.name) || ''); }
    else if (k === 'file' && b.files && b.files[0]) { await attach(b.files[0]); b.value = ''; }
  });
  root.addEventListener('keydown', e => { if (e.target.id === 'dkin' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = e.target.value; e.target.value = ''; send(v); } });
  root.addEventListener('input', e => { if (e.target.id === 'dkin') { const c = conv(), now = Date.now(); if (c && now - lastTyping > 3000) { lastTyping = now; st().put('sup', c.id, { tA: now }, true).catch(() => {}); } } });
  // présence de l'employé (toutes les minutes) et rafraîchissement des indicateurs « écrit… »
  setInterval(() => { const me = (S.agents || []).find(a => a.id === ctx.uid()); if (me && me.on && !document.hidden) st().put('agents', ctx.uid(), { seen: Date.now() }, 'set').catch(() => {}); }, 60000);
  setInterval(() => { const c = conv(); if (c && c.tU && Date.now() - c.tU < 8000) draw(); }, 3000);
  try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch (e) {}
  draw();
  return { draw, select, state: S };
}
