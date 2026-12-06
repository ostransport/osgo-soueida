// OS Go — application principale (client, chauffeur/prestataire, administration)
import { PLD } from './places.js';
import { T } from './i18n.js';
import { TARIFS, COMMISSION, GPS_EVERY_S, GPS_MIN_M, ADMIN_ROUTE } from './config.js';
import { createStore } from './store.js';
import { makeMap, draw, route, haversine } from './maps.js';
import { TXT, regForm, readForm, requiredPhotos, MOTOR, PHOTO_FACING } from './account.js';
import { takePhoto } from './camera.js';
import { HOME } from './home-i18n.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
let lang = ls.get('osgo-lang') || 'fr';

// Textes ajoutés pour la version publiée
Object.assign(T.fr, { myPos: 'Ma position', myPosNear: p => `Ma position (près de ${p})`, gpsDenied: 'Position indisponible : autorisez la localisation.', track: 'Suivi du chauffeur', eta: (k, m) => `${k} km · ~${m} min`, gpsOn: 'GPS actif', gpsOff: 'GPS inactif : position de votre zone', recenter: 'Recentrer', yourUid: 'Votre identifiant (à ajouter dans « admins » pour gérer)', notAdmin: "Accès réservé à l'administrateur.", syncFb: 'En ligne' });
Object.assign(T.ar, { myPos: 'موقعي', myPosNear: p => `موقعي (قرب ${p})`, gpsDenied: 'تعذّر تحديد الموقع: اسمح بالوصول إلى الموقع.', track: 'تتبّع السائق', eta: (k, m) => `${k} كم · ~${m} دقيقة`, gpsOn: 'GPS مفعّل', gpsOff: 'GPS غير مفعّل: موقع منطقتك', recenter: 'توسيط', yourUid: 'معرّفك (أضفه في « admins » للإدارة)', notAdmin: 'الدخول مخصص للمشرف.', syncFb: 'متصل' });
Object.assign(T.fr, TXT.fr, HOME.fr); Object.assign(T.ar, TXT.ar, HOME.ar);
Object.assign(T.fr, { aLogin: 'Administration', aPw: 'Mot de passe', aSignIn: 'Se connecter', aSignOut: 'Se déconnecter', aBad: 'E-mail ou mot de passe incorrect.', aNotAdmin: "Ce compte n'a pas les droits d'administration.", aWho: e => `Connecté : ${e}`, homeNote: 'Chaque appli a son propre lien : #client, #pro et #resto.' });
Object.assign(T.ar, { aLogin: 'الإدارة', aPw: 'كلمة المرور', aSignIn: 'تسجيل الدخول', aSignOut: 'تسجيل الخروج', aBad: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', aNotAdmin: 'هذا الحساب لا يملك صلاحيات الإدارة.', aWho: e => `متصل: ${e}`, homeNote: 'لكل تطبيق رابطه الخاص: ‎#client و ‎#pro و ‎#resto.' });
const t = (k, ...a) => { const v = T[lang][k] ?? T.fr[k]; return typeof v === 'function' ? v(...a) : String(v).replace('{c}', sym()); };
// Monnaie : tous les montants sont enregistrés en dollars, et affichés en livres syriennes (nouvelle livre) au taux choisi par l'admin
const R = () => cfg.cur === 'SYP' ? (+cfg.rate || 1) : 1;
const sym = () => cfg.cur === 'SYP' ? (lang === 'ar' ? 'ل.س' : 'SYP') : '$';
const eur = n => cfg.cur === 'SYP' ? Math.round((+n || 0) * R()).toLocaleString('fr-FR') + ' ' + sym() : (Math.round((+n || 0) * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' $';
const dispV = n => +((+n || 0) * R()).toFixed(cfg.cur === 'SYP' ? 0 : 2);
const fd = d => { const x = new Date(d + 'T12:00'); return isNaN(x) ? d : x.toLocaleDateString(lang === 'ar' ? 'ar-SY' : 'fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); };
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const kmf = d => (+d).toFixed(1).replace('.', ',');

// ---------- lieux ----------
const PL = PLD.map(([id, n, a, lat, lon, g]) => ({ id, n, a, lat, lon, g }));
const P = Object.fromEntries(PL.map(p => [p.id, p]));
const nm = id => P[id] ? (lang === 'ar' ? P[id].a : P[id].n) : '';
const nearest = (lat, lon) => PL.reduce((b, p) => { const d = haversine({ lat, lon }, p); return d < b.d ? { p, d } : b; }, { p: PL[0], d: 1e9 }).p;
// Point d'une commande : position GPS exacte si fournie, sinon le centre du lieu choisi
const pt = (o, w) => { const g = o[w + 'Pos'], id = o[w]; if (g) return { lat: g.lat, lon: g.lon, label: t('myPosNear', nm(id)) }; return P[id] ? { lat: P[id].lat, lon: P[id].lon, label: nm(id) } : null; };
const placeLabel = (o, w) => o[w + 'Pos'] ? t('myPosNear', nm(o[w])) : nm(o[w]);
const gmap = p => p ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}` : '#';

const ICO = { taxi: '<path d="M5 16h14l-2-6H7zM9 10V7h6v3"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>', food: '<path d="M4 11h16a8 8 0 0 1-16 0zM8 4v4M12 3v5M16 4v4"/>', parcel: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>', move: '<path d="M2 16h12V6H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>', handy: '<path d="M14 6l4 4-9 9H5v-4zM13 7l4 4"/>', clean: '<path d="M12 3v8M7 21l2-10h6l2 10zM9 15h6"/>', garden: '<path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>', other: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>' };
const SV = { taxi: { k: 'now', s: ['taxi'] }, food: { k: 'now', s: ['food'] }, parcel: { k: 'now', s: ['parcel', 'move'] }, move: { k: 'job', s: ['move'] }, handy: { k: 'job', s: ['handy'] }, clean: { k: 'job', s: ['clean'] }, garden: { k: 'job', s: ['garden'] }, other: { k: 'job', s: ['handy', 'clean', 'garden', 'move'] } };
const SKS = ['taxi', 'food', 'parcel', 'move', 'handy', 'clean', 'garden'];
// Restaurants d'exemple : affichés seulement tant qu'aucun vrai restaurant ne s'est inscrit dans l'appli Restaurant
const SAMPLES = [
  { id: 'r1', n: ['Shawarma du centre', 'شاورما المركز'], at: 'soueida-centre', m: [[['Sandwich shawarma', 'سندويشة شاورما'], 2], [['Assiette shawarma', 'صحن شاورما'], 4.5], [['Jus frais', 'عصير طازج'], 1]] },
  { id: 'r2', n: ['Falafel Atil', 'فلافل عتيل'], at: 'atil', m: [[['Sandwich falafel', 'سندويشة فلافل'], 1], [['Assiette houmous', 'صحن حمص'], 2], [['Fattouch', 'فتوش'], 1.5]] },
  { id: 'r3', n: ['Grillades Shahba', 'مشاوي شهبا'], at: 'shahba', m: [[['Kebab (assiette)', 'صحن كباب'], 5], [['Chich taouk', 'شيش طاووق'], 4], [['Mezzé mixte', 'مازة مشكّلة'], 3.5]] },
  { id: 'r4', n: ['Mansaf maison', 'منسف بيتي'], at: 'soueida-hay-al-mashfa', m: [[['Mansaf (1 pers.)', 'منسف (شخص واحد)'], 6], [['Kebbé', 'كبة'], 3], [['Knafeh', 'كنافة'], 2]] }];
const L_ = a => a[lang === 'ar' ? 1 : 0];
let restos = [];
let acct = null, proSt = null, restoSt = null, pendP = [], pendR = [], openFile = null;
const isReg = role => !!(acct && acct[role]);
let rme = JSON.parse(ls.get('osgo-resto') || 'null') || { name: '', phone: '', at: 'soueida-centre', open: false, menu: [] };
function restoList() {
  const okR = restos.filter(r => r.status === 'approved');
  if (okR.length) return okR.filter(r => r.open && P[r.at] && (r.menu || []).some(m => m.av !== false)).map(r => ({ id: r.id, name: r.name, at: r.at, sample: false, menu: (r.menu || []).filter(m => m.av !== false) }));
  return SAMPLES.map(r => ({ id: r.id, name: L_(r.n), at: r.at, sample: true, menu: r.m.map(([n, p], i) => ({ id: 'm' + i, n: L_(n), p })) }));
}
const curResto = () => { const l = restoList(); return l.find(r => r.id === $('#resto').value) || l[0] || null; };
const short = id => nm(id).replace(/^(Soueïda|السويداء) – /, '');
function fillRestoSel() { const rv = $('#resto').value, l = restoList(); $('#resto').innerHTML = l.map(r => `<option value="${esc(r.id)}">${esc(r.name)} · ${esc(short(r.at))}${r.sample ? ' (' + esc(t('exampleTag')) + ')' : ''}</option>`).join(''); if (rv && l.some(r => r.id === rv)) $('#resto').value = rv; }

// ---------- état ----------
let store, UID, svc = 'taxi', cart = {}, sel = null, myPos = null, gpsWatch = null, lastSent = null, live = null;
const W = { mine: [], open: [], pro: [], all: [], resto: [] }; let orders = [], offers = [], offA = [], offB = [], pros = [];
let comm = +(ls.get('osgo-comm') || COMMISSION);
let cfg = { ...TARIFS };
let me = JSON.parse(ls.get('osgo-pro') || 'null') || { name: '', phone: '', skills: [], at: 'soueida-centre', rad: 10, veh: 0, online: false };
if (!P[me.at]) me.at = 'soueida-centre';
const maps = {};
const getMap = id => maps[id] || (maps[id] = makeMap(document.getElementById(id)));
const proPos = () => live || { lat: P[me.at].lat, lon: P[me.at].lon };
const prosPos = p => p.lat != null ? { lat: p.lat, lon: p.lon } : P[p.at] ? { lat: P[p.at].lat, lon: P[p.at].lon } : null;

function mergeOrders() {
  const m = new Map();[...W.all, ...W.open, ...W.mine, ...W.pro, ...W.resto].forEach(o => { if (P[o.from]) m.set(o.id, o); });
  orders = [...m.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const f = new Map();[...offA, ...offB].forEach(o => f.set(o.id, o)); offers = [...f.values()];
  render();
}

// ---------- langue ----------
function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i]').forEach(e => e.textContent = t(e.dataset.i)); $$('[data-ip]').forEach(e => e.placeholder = t(e.dataset.ip)); $$('[data-lang]').forEach(b => b.textContent = t('langBtn'));
  const opts = Object.entries(T[lang].grp).map(([g, l]) => `<optgroup label="${esc(l)}">${PL.filter(p => p.g === g).sort((a, b) => nm(a.id).localeCompare(nm(b.id), lang)).map(p => `<option value="${p.id}">${esc(nm(p.id))}</option>`).join('')}</optgroup>`).join('');
  ['#from', '#to', '#pat'].forEach(s => { const v = $(s).value; $(s).innerHTML = opts; if (v) $(s).value = v; });
  fillRestoSel(); $('#rat').innerHTML = opts; $('#rat').value = rme.at;
  $('#pskills').innerHTML = SKS.map(k => `<label><input type="checkbox" value="${k}" ${me.skills.includes(k) ? 'checked' : ''}>${esc(T[lang].sk[k])}</label>`).join('');
  $('#pveh').innerHTML = T[lang].vehs.map((v, i) => `<option value="${i}">${esc(v)}</option>`).join(''); $('#pveh').value = String(me.veh);
  $('#cgrid').innerHTML = Object.keys(SV).map(k => `<button data-s="${k}" aria-pressed="${k === svc}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>${esc(T[lang].svc[k])}</button>`).join('');
  // page d'accueil : services, villages, captures dans la bonne langue
  $('#hsvc').innerHTML = Object.keys(SV).map(k => `<div><svg viewBox="0 0 24 24">${ICO[k]}</svg><b>${esc(T[lang].svc[k])}</b><span>${esc(t('sv_' + k))}</span></div>`).join('');
  $('#htowns').innerHTML = MAJ_TOWNS.map(id => `<span>${esc(nm(id))}</span>`).join('') + `<span>+ 160</span>`;
  $$('img[data-shot]').forEach(i => { i.src = `img/shot-${i.dataset.shot}-${lang === 'ar' ? 'ar' : 'fr'}.webp`; i.alt = t('appClient'); });
  syncTxt(); renderMenu(); render();
}
const MAJ_TOWNS = ['soueida-centre', 'shahba', 'salkhad', 'qanawat', 'al-kafr', 'al-qurayya', 'shaqqa', 'ariqah', 'al-mazraa', 'thaala', 'ira', 'ar-raha', 'atil', 'urman', 'dhibin', 'al-ghariyah'];
document.addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) { const el = document.getElementById(g.dataset.goto); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });

// ---------- client ----------
function quote() {
  const S = SV[svc], r = curResto();
  const f = svc === 'food' ? (r ? r.at : 'soueida-centre') : $('#from').value, to = S.k === 'job' && svc !== 'move' ? f : $('#to').value;
  const a = svc !== 'food' && myPos ? myPos : P[f], b = P[to];
  const rt = (svc === 'move' || S.k === 'now') && f !== to ? route(a, b, renderClientForm) : { km: 0, min: 0, line: null };
  let sub = 0, fee = 0, det = '';
  if (svc === 'taxi') { fee = cfg.tb + cfg.tk * rt.km; det = t('detTaxi', eur(cfg.tb), eur(cfg.tk)); }
  if (svc === 'parcel') { fee = cfg.pb + cfg.pk * rt.km; det = t('detParcel', eur(cfg.pb), eur(cfg.pk)); }
  if (svc === 'food') { if (r) r.menu.forEach(m => sub += (cart[r.id + ':' + m.id] || 0) * m.p); fee = cfg.fb + cfg.fk * rt.km; det = t('detFood', eur(sub), eur(fee)); }
  if (S.k === 'job') { sub = (+$('#jbud').value || 0) / R(); det = t('detJob'); }
  return { from: f, to, a, b, rt, sub, total: sub + fee, det };
}
const nearPros = (at, skills) => pros.filter(p => p.online && p.status === 'approved' && p.skills && p.skills.some(s => skills.includes(s)) && prosPos(p) && haversine(prosPos(p), at) <= (+p.rad || 5));
function renderMenu() { const r = curResto(); $('#menu').innerHTML = !r ? `<div class="empty">${esc(t('noResto'))}</div>` : r.menu.map(m => { const k = r.id + ':' + m.id; return `<div class="item"><span>${esc(m.n)} <span class="note">${eur(m.p)}</span></span><span class="qty"><button data-q="${esc(k)}" data-d="-1" aria-label="−">−</button><b>${cart[k] || 0}</b><button data-q="${esc(k)}" data-d="1" aria-label="+">+</button></span></div>`; }).join(''); $('#cfood .note').hidden = !(r && r.sample); }
function renderClientForm() {
  if (view() !== 'client') return;
  const S = SV[svc], q = quote(), job = S.k === 'job';
  $$('#cgrid button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === svc));
  $('#cfood').hidden = svc !== 'food'; $('#cjob').hidden = !job; $('#lfrom').hidden = svc === 'food'; $('#lto').hidden = job && svc !== 'move';
  $('#lfromt').textContent = (job && svc !== 'move' ? t('place') : t('from')) + (myPos && svc !== 'food' ? ' · ' + t('myPos') : '');
  $('#jhint').textContent = T[lang].hint[svc] || '';
  const np = nearPros(q.a, S.s), n = np.length;
  $('#cnear').innerHTML = `<span class="dot ${n ? 'on' : ''}"></span><span>${esc(n ? t('nearN', n, nm(q.from)) : t('nearNone'))}</span>`;
  $('#pdist').textContent = q.rt.km ? `${nm(q.from)} → ${nm(q.to)} · ${t('eta', kmf(q.rt.km), q.rt.min)}` : nm(q.from);
  $('#pdet').textContent = q.det; $('#ptot').textContent = job && !q.sub ? t('quote') : eur(q.total);
  $('#csend').textContent = job ? t('publish') : t('send');
  $('#csend').disabled = (svc === 'food' && !q.sub) || (!job && q.from === q.to && !myPos) || (job && !$('#jtitle').value.trim());
  const lab = (p, id, gps) => ({ lat: p.lat, lon: p.lon, label: gps ? t('myPos') : nm(id) });
  draw(getMap('cmap'), { from: lab(q.a, q.from, myPos && svc !== 'food'), to: q.to !== q.from ? lab(q.b, q.to) : null, route: q.rt.line, dots: np.map(prosPos), fitPad: [50, 30, 30, 30] }, [svc, q.from, q.to, myPos && myPos.lat, q.rt.real].join('|'));
}
function stHtml(o) { const k = SV[o.service]?.k || 'now'; return o.status === -1 ? `<span class="st s9">${esc(t('cancelled'))}</span>` : `<span class="st s${o.status}">${esc((k === 'job' ? T[lang].stJob : T[lang].stNow)[o.status] || '')}</span>`; }
const steps = o => o.status >= 0 ? `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= o.status ? 'on' : ''}"></i>`).join('')}</div>` : '';
const where = o => o.to && (o.to !== o.from || o.toPos) ? `${esc(placeLabel(o, 'from'))} → ${esc(placeLabel(o, 'to'))}` : esc(placeLabel(o, 'from'));
function items(o) { if (!o.items || !o.items.length) return ''; return `<div class="note">${o.rname ? '<b>' + esc(o.rname) + '</b> · ' : ''}${o.items.map(i => { if (i.n != null) return esc(i.q + '× ' + i.n); const r = SAMPLES.find(r => r.id === i.r); if (!r) return ''; return i.m == null ? esc(L_(r.n)) : esc(i.q + '× ' + L_(r.m[i.m][0])); }).join(', ')}</div>`; }
const rstLine = o => o.service === 'food' && o.rstatus && o.status >= 0 && o.status < 2 ? `<div class="note"><b>${esc(T[lang].rst[o.rstatus] || '')}</b>${o.rstatus === 'accepted' && o.prep ? ' · ' + esc(t('prepIn', o.prep)) : ''}</div>` : '';
const sname = o => T[lang].svc[o.service] || '';
function renderClient() {
  fillRestoSel(); renderMenu(); renderClientForm();
  const mine = orders.filter(o => o.cid === UID);
  $('#cmine').innerHTML = mine.length ? mine.map(o => {
    const S = SV[o.service] || {}, offs = offers.filter(f => f.oid === o.id); let x = '';
    if (S.k === 'job' && o.status === 0) x = offs.length ? `<div style="font-weight:700">${esc(t('offersN', offs.length))}</div>` + offs.map(f => `<div class="card" style="background:var(--bg)"><div class="oh"><span>${esc(f.pname)}</span><span>${eur(f.price)}</span></div>${f.msg ? `<div class="note">${esc(f.msg)}</div>` : ''}<div class="note">${f.plat != null ? esc(t('away', kmf(haversine({ lat: f.plat, lon: f.plon }, pt(o, 'from'))))) + ' · ' : ''}${esc(f.prate || t('newPro'))}</div><button class="pri" data-a="choose" data-id="${esc(o.id)}" data-f="${esc(f.id)}">${esc(t('choose', eur(f.price)))}</button></div>`).join('') : `<div class="note">${esc(t('waitingOffers'))}</div>`;
    const pro = o.pname ? `<div class="note">${esc(t('provider'))} : <b>${esc(o.pname)}</b>${o.pphone ? ' · ' + esc(o.pphone) : ''}${o.pveh !== '' && o.pveh != null ? ' · ' + esc(T[lang].vehs[+o.pveh] ?? '') : ''}</div>` : '';
    const rate = o.status === 3 ? `<div class="stars" aria-label="${esc(t('rate'))}">${[1, 2, 3, 4, 5].map(i => `<button data-a="rate" data-id="${esc(o.id)}" data-r="${i}" class="${i <= (o.rating || 0) ? 'on' : ''}" aria-label="${i}">★</button>`).join('')}</div>` : '';
    const can = o.status === 0 || (o.status === 1 && S.k === 'job') ? `<div class="acts"><button data-a="cancel" data-id="${esc(o.id)}">${esc(t('cancel'))}</button></div>` : '';
    return `<div class="card"><div class="oh"><span>${esc(sname(o))}${o.title ? ' · ' + esc(o.title) : ''}</span>${stHtml(o)}</div><div>${where(o)} · <b>${o.total ? eur(o.total) : esc(t('quote'))}</b>${o.date ? ' · ' + esc(fd(o.date)) : ''}</div>${items(o)}${rstLine(o)}${pro}${steps(o)}${x}${rate}${can}</div>`;
  }).join('') : `<div class="empty">${esc(t('noReq'))}</div>`;
  // Suivi en direct du chauffeur sur la commande active
  const act = mine.find(o => (o.status === 1 || o.status === 2) && o.pid);
  $('#ctrackw').hidden = !act;
  if (act && $('#c-list').classList.contains('on')) {
    const dp = pros.find(p => p.id === act.pid), car = dp && dp.lat != null ? { lat: dp.lat, lon: dp.lon } : null;
    const target = act.status === 1 ? pt(act, 'from') : pt(act, 'to') || pt(act, 'from');
    const rt = car ? route(car, target, renderClient) : null;
    $('#ctrackinfo').textContent = rt ? t('eta', kmf(rt.km), rt.min) : '';
    draw(getMap('ctrack'), { from: pt(act, 'from'), to: act.to !== act.from || act.toPos ? pt(act, 'to') : null, car, route: rt && rt.line, fitPad: [40, 30, 30, 30] }, act.id + act.status + (car ? 'c' : ''));
  }
}

// ---------- chauffeur / prestataire ----------
function proRate() { const r = orders.filter(o => o.pid === UID && o.rating); return r.length ? (r.reduce((s, o) => s + o.rating, 0) / r.length).toFixed(1).replace('.', ',') + ' ★ (' + r.length + ')' : ''; }
const net = o => (o.service === 'food' && o.fee != null ? +o.fee : (+o.total || 0)) * (1 - comm / 100);
function renderPro() {
  const locked = isReg('pro'); $('#pskills').parentElement.hidden = locked; $('#pveh').closest('label').hidden = locked; let pl = $('#plock'); if (!pl) { pl = document.createElement('p'); pl.id = 'plock'; pl.className = 'note'; $('#pveh').closest('label').after(pl); } pl.hidden = !locked; pl.textContent = locked ? `${(me.skills || []).map(k => T[lang].sk[k]).join(', ')} · ${T[lang].vehs[me.veh] ?? ''}. ${t('vehLocked')}` : '';
  if (!$('#pname').value) $('#pname').value = me.name; if (!$('#pphone').value) $('#pphone').value = me.phone; $('#pat').value = me.at; $('#prad').value = String(me.rad);
  const ready = me.name && me.skills.length, here = proPos();
  const cur = orders.filter(o => o.pid === UID && (o.status === 1 || o.status === 2));
  const av = orders.filter(o => o.status === 0 && o.cid !== UID && (o.service !== 'food' || !o.rstatus || ['accepted', 'ready'].includes(o.rstatus)) && (SV[o.service]?.s || []).some(s => me.skills.includes(s))).map(o => ({ o, d: haversine(here, pt(o, 'from')) })).filter(x => x.d <= me.rad).sort((a, b) => a.d - b.d);
  const done = orders.filter(o => o.pid === UID && o.status === 3);
  const today = new Date().toDateString(), dayE = done.filter(o => new Date(o.doneAt || 0).toDateString() === today).reduce((s, o) => s + net(o), 0);
  $('#ponl').textContent = me.online ? t('online') : t('offline');
  $('#pzone').innerHTML = esc(ready ? `${live ? t('gpsOn') : nm(me.at)} · ${t('radius', me.rad)}` : t('completeProfile'));
  $('#pday').textContent = t('today', eur(dayE));
  const okP = proSt === 'approved'; if (proSt && !okP && me.online) { me.online = false; gps(false); } // seulement si le statut est connu
  $('#ptog').textContent = t('go'); $('#ptog').hidden = !!cur.length || me.online || !okP; $('#pstop').textContent = t('stop'); $('#pstop').hidden = !me.online || !!cur.length;
  let h = '<div class="grab"></div>';
  const sheetH = () => $('#psheet').offsetHeight;
  if (cur.length) {
    const o = cur[0], S = SV[o.service], A = pt(o, 'from'), B = o.to !== o.from || o.toPos ? pt(o, 'to') : null;
    const target = o.status === 1 ? A : (B || A), rt = route(here, target, renderPro);
    const nx = o.status === 1 ? (S.k === 'now' ? (o.service === 'taxi' ? t('onboard') : t('picked')) : t('start')) : t('finish');
    h += `<div class="oh"><span>${esc(t('current'))}</span>${stHtml(o)}</div>
    <div class="card"><div class="oh"><span>${esc(sname(o))}${o.title ? ' · ' + esc(o.title) : ''}</span><span class="big">${eur(net(o))}</span></div>
    <div>${where(o)}</div><div class="note">${esc(t('eta', kmf(rt.km), rt.min))}</div>${o.desc ? `<div class="note">${esc(o.desc)}</div>` : ''}${items(o)}
    <div class="note">${esc(t('client'))} : <b>${esc(o.cname)}</b>${o.cphone ? ` · <a href="tel:${esc(o.cphone)}">${esc(o.cphone)}</a>` : ''}</div>${steps(o)}
    <div class="row"><a class="lnk ${o.status === 1 ? 'pri' : ''}" href="${gmap(A)}" target="_blank" rel="noopener">${esc(t('navFrom'))}</a>${B ? `<a class="lnk ${o.status === 2 ? 'pri' : ''}" href="${gmap(B)}" target="_blank" rel="noopener">${esc(t('navTo'))}</a>` : ''}</div>
    ${o.service === 'food' && o.sub != null ? `<div class="note"><b>${esc(t('payResto', eur(o.sub), eur(o.total)))}</b></div>` : ''}${rstLine(o)}
    ${o.service === 'food' && o.status === 1 && o.rstatus && o.rstatus !== 'ready' ? `<button disabled style="min-height:54px">${esc(t('waitReady'))}</button>` : `<button class="pri" style="min-height:54px;font-size:18px" data-a="next" data-id="${esc(o.id)}">${esc(nx)}</button>`}</div>`;
    $('#psheet').innerHTML = h;
    draw(getMap('pmap'), { me: here, from: A, to: B, route: rt.line, fitPad: [90, 30, sheetH() + 20, 30] }, 'cur' + o.id + o.status + rt.real);
  } else {
    if (!okP) h += stBanner(proSt);
    else if (!ready) h += `<div class="empty">${esc(t('goProfile'))}</div>`;
    else if (!me.online) h += `<div class="empty">${esc(t('offlineMsg'))}</div>`;
    else if (!av.length) h += `<h3>${esc(t('missionsNear', 0))}</h3><div class="empty">${esc(t('noMissions'))}</div>`;
    else {
      if (!av.some(x => x.o.id === sel)) sel = av[0].o.id;
      h += `<h3>${esc(t('missionsNear', av.length))}</h3>` + av.map(({ o, d }) => {
        const S = SV[o.service], mine = offers.find(f => f.oid === o.id && f.pid === UID), isSel = o.id === sel; let act = '';
        if (isSel) {
          if (S.k === 'now') act = `<button class="pri" style="min-height:54px;font-size:17px" data-a="take" data-id="${esc(o.id)}">${esc(t('accept', eur(net(o))))}</button>`;
          else act = mine ? `<div class="note">${esc(t('yourOffer', eur(mine.price)))}</div><button data-a="unoffer" data-f="${esc(mine.id)}">${esc(t('withdraw'))}</button>` : `<div class="row"><label>${esc(t('yourPrice'))}<input type="number" min="1" id="op-${esc(o.id)}" value="${o.total ? dispV(o.total) : ''}" inputmode="decimal"></label><label>${esc(t('msg'))}<input id="om-${esc(o.id)}" placeholder="${esc(t('msgPh'))}"></label></div><button class="pri" data-a="offer" data-id="${esc(o.id)}">${esc(t('sendOffer'))}</button>`;
        }
        return `<div class="card mc ${isSel ? 'sel' : ''}" data-sel="${esc(o.id)}"><div class="oh"><span>${esc(sname(o))}${o.title ? ' · ' + esc(o.title) : ''}</span><span>${o.total ? eur(o.total) : esc(t('quote'))}</span></div><div class="note">${where(o)} · ${esc(t('away', kmf(d)))}${o.date ? ' · ' + esc(fd(o.date)) : ''}</div>${isSel && o.desc ? `<div class="note">${esc(o.desc)}</div>` : ''}${isSel ? items(o) : ''}${act}</div>`;
      }).join('');
    }
    $('#psheet').innerHTML = h;
    const so = av.find(x => x.o.id === sel)?.o, A = so && pt(so, 'from'), B = so && (so.to !== so.from || so.toPos) ? pt(so, 'to') : null;
    const rt = A && B ? route(A, B, renderPro) : null;
    draw(getMap('pmap'), {
      me: here, from: A, to: B, route: rt && rt.line,
      pins: me.online ? av.filter(x => x.o.id !== sel).map(({ o }) => ({ id: o.id, ...pt(o, 'from'), label: o.total ? eur(o.total) : t('quote') })) : [],
      onPin: id => { sel = id; renderPro(); }, fitPad: [90, 30, sheetH() + 20, 30], zoom: 12
    }, 'sel' + (sel || '') + (me.online ? 1 : 0) + (rt && rt.real));
  }
  $('.drive').style.setProperty('--sheet', sheetH() + 'px');
  $('#pearn').textContent = eur(done.reduce((s, o) => s + net(o), 0)); $('#pcount').textContent = t('doneN', done.length);
  $('#prate').textContent = proRate() || t('noRate');
  $('#phist').innerHTML = done.slice(0, 20).map(o => `<div class="card price"><span>${esc(sname(o))} · ${where(o)}</span><b>${eur(net(o))}</b></div>`).join('');
}

// GPS du chauffeur : actif seulement quand il est en ligne
function gps(on) {
  if (on && !gpsWatch && navigator.geolocation) {
    gpsWatch = navigator.geolocation.watchPosition(p => {
      live = { lat: p.coords.latitude, lon: p.coords.longitude };
      const now = Date.now();
      if (!lastSent || now - lastSent.t > GPS_EVERY_S * 1000 || haversine(lastSent, live) * 1000 > GPS_MIN_M) {
        lastSent = { ...live, t: now };
        store.put('pros', UID, { lat: live.lat, lon: live.lon, gpsAt: now }, true).catch(() => saveMe());
      }
      if (view() === 'pro') renderPro();
    }, () => { live = null; renderPro(); }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  }
  if (!on && gpsWatch != null) { navigator.geolocation.clearWatch(gpsWatch); gpsWatch = null; live = null; }
}

// ---------- administration ----------
function renderAdmin() {
  const okA = !!(store && store.isAdmin); $('#alog').hidden = okA || !store; $('#adminbody').hidden = !okA;
  if (okA) $('#awho').textContent = t('aWho', store.email || '');
  if (!okA) return;
  renderValid();
  const ok = orders.filter(o => o.status !== -1), ca = ok.filter(o => o.status === 3).reduce((s, o) => s + (+o.total || 0), 0);
  $('#k1').textContent = ok.length; $('#k2').textContent = eur(ca); $('#k3').textContent = eur(ca * comm / 100); $('#k3l').textContent = t('kComm', comm); $('#k4').textContent = pros.filter(p => p.online).length;
  $('#tb').innerHTML = orders.length ? orders.map(o => `<tr><td>${esc(sname(o))}</td><td>${esc(o.cname)}</td><td>${esc(o.pname || '—')}</td><td>${o.status === -1 ? esc(t('cancelled')) : esc(((SV[o.service]?.k === 'job') ? T[lang].stJob : T[lang].stNow)[o.status])}</td><td class="n">${o.total ? eur(o.total) : '—'}</td><td><button data-a="del" data-id="${esc(o.id)}" aria-label="${esc(t('del'))}">×</button></td></tr>`).join('') : `<tr><td colspan="6" class="empty">${esc(t('noDem'))}</td></tr>`;
}
// ---------- restaurant ----------
function renderResto() {
  if (!$('#rnm').value) $('#rnm').value = rme.name; if (!$('#rph').value) $('#rph').value = rme.phone; $('#rat').value = rme.at;
  const ready = rme.name && rme.menu.length;
  const okRs = restoSt === 'approved'; if (restoSt && !okRs) rme.open = false; // seulement si le statut est connu
  $('#rstate').textContent = okRs ? (rme.open ? t('rOpen') : t('rClosed')) : t('restoNotOk'); $('#rname2').textContent = rme.name ? `${rme.name} · ${nm(rme.at)}` : '';
  $('#ropen').hidden = !okRs; $('#ropen').textContent = rme.open ? t('rCloseBtn') : t('rOpenBtn'); $('#ropen').className = rme.open ? '' : 'pri'; $('#rneed').hidden = !!ready;
  const mine = orders.filter(o => o.rid === UID), today = new Date().toDateString(), isToday = o => new Date(o.createdAt || 0).toDateString() === today;
  const card = (o, act) => `<div class="card"><div class="oh"><span>${esc(o.cname)}</span><span>${eur(o.sub ?? o.total)}</span></div><div class="note">${o.items.map(i => esc((i.q || 1) + '× ' + (i.n || ''))).join('<br>')}</div><div class="note">→ ${esc(placeLabel(o, 'to'))}</div>${o.status >= 1 && o.pname ? `<div class="note">${esc(t('driverIs', o.pname))}${o.pphone ? ' · ' + esc(o.pphone) : ''}</div>` : o.status === 0 && o.rstatus !== 'new' ? `<div class="note">${esc(t('noDriver'))}</div>` : ''}${act || ''}</div>`;
  const empty = `<div class="empty">${esc(t('rNone'))}</div>`;
  const nw = mine.filter(o => o.rstatus === 'new' && o.status === 0);
  $('#rnew').innerHTML = nw.length ? nw.map(o => card(o, `<div class="note">${esc(t('acceptQ'))}</div><div class="prep">${[10, 20, 30].map(m => `<button class="pri" data-a="racc" data-id="${esc(o.id)}" data-m="${m}">${esc(t('acceptPrep', m))}</button>`).join('')}</div><button data-a="rrej" data-id="${esc(o.id)}">${esc(t('reject'))}</button>`)).join('') : empty;
  const cu = mine.filter(o => o.rstatus === 'accepted' && o.status >= 0 && o.status < 2);
  $('#rcur').innerHTML = cu.length ? cu.map(o => card(o, `<div class="note">${esc(t('prepIn', o.prep || 15))}</div><button class="pri" style="min-height:52px" data-a="rready" data-id="${esc(o.id)}">${esc(t('readyBtn'))}</button>`)).join('') : empty;
  const wt = mine.filter(o => o.rstatus === 'ready' && o.status >= 0 && o.status < 2);
  $('#rwait').innerHTML = wt.length ? wt.map(o => card(o)).join('') : empty;
  const dn = mine.filter(o => o.status >= 2 && isToday(o));
  $('#rdone').innerHTML = dn.length ? dn.map(o => card(o)).join('') : empty;
  $('#rsales').textContent = eur(mine.filter(o => isToday(o) && o.status >= 0 && ['accepted', 'ready'].includes(o.rstatus)).reduce((s, o) => s + (+o.sub || 0), 0));
  $('#rbadge').innerHTML = nw.length ? `<span class="tag">${nw.length}</span>` : '';
  if (nw.length > lastNew) { try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} } lastNew = nw.length;
  $('#rmenu').innerHTML = rme.menu.length ? rme.menu.map(m => `<div class="card mi ${m.av === false ? 'off' : ''}"><span>${esc(m.n)} · <b>${eur(m.p)}</b></span><button data-a="mav" data-id="${esc(m.id)}">${esc(m.av === false ? t('soldOut') : t('avail'))}</button><button data-a="mdel" data-id="${esc(m.id)}" aria-label="${esc(t('remove'))}">×</button></div>`).join('') : `<div class="empty">${esc(t('menuEmpty'))}</div>`;
}
let lastNew = 0;
function saveResto(create) { ls.set('osgo-resto', JSON.stringify(rme)); if (rme.name && store && isReg('resto')) put('restos', UID, { ...(create ? { status: 'pending' } : {}), owner: acct.resto.fn + ' ' + acct.resto.ln, name: rme.name, phone: rme.phone, at: rme.at, ...(restoSt === 'approved' ? { open: rme.open } : create || restoSt ? { open: false } : {}), menu: rme.menu, updatedAt: Date.now() }, !create); }
// L'administration n'a pas de lien : seulement l'adresse secrète ADMIN_ROUTE (voir config.js)
const view = () => { const h = location.hash.slice(1); if (h === ADMIN_ROUTE) return 'admin'; return ['client', 'pro', 'resto'].includes(h) ? h : 'home'; };
// ---------- inscriptions ----------
const placeOptsHtml = () => Object.entries(T[lang].grp).map(([g, l]) => `<optgroup label="${esc(l)}">${PL.filter(p => p.g === g).sort((a, b) => nm(a.id).localeCompare(nm(b.id), lang)).map(p => `<option value="${p.id}">${esc(nm(p.id))}</option>`).join('')}</optgroup>`).join('');
let clientRegOpen = false;
const regPhotos = {}; // photos prises en direct pendant l'inscription chauffeur
function renderSlots(box) {
  const skills = [...box.querySelectorAll('[data-r="sk"]:checked')].map(i => i.value), veh = +box.querySelector('[data-r="veh"]').value;
  box.querySelector('[data-r="platew"]').hidden = !MOTOR.includes(veh);
  box.querySelector('[data-r="slots"]').innerHTML = requiredPhotos(skills, veh).map(k => `<div class="slot ${regPhotos[k] ? 'ok' : ''}">
    ${regPhotos[k] ? `<img src="${regPhotos[k]}" alt="">` : '<i></i>'}<div><b>${esc(t('ph_' + k))}</b><div class="note">${regPhotos[k] ? '✓ ' + esc(t('photoOk')) : esc(t('hint_' + k))}</div></div>
    <button type="button" data-shot="${k}" class="${regPhotos[k] ? '' : 'pri'}">${esc(regPhotos[k] ? t('retake') : t('takePhoto'))}</button></div>`).join('');
}
document.addEventListener('change', e => { const b = e.target.closest('#reg-pro [data-r="sk"],#reg-pro [data-r="veh"]'); if (b) renderSlots(b.closest('.reg')); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-shot]'); if (!b) return;
  const k = b.dataset.shot;
  const img = await takePhoto({ title: t('ph_' + k), hint: t('hint_' + k), facing: PHOTO_FACING[k] || 'environment', txt: { shot: t('takePhoto'), retake: t('retake'), use: t('usePhoto'), close: t('closeCam'), camErr: t('camErr') } });
  if (img) { regPhotos[k] = img; renderSlots($('#reg-pro')); }
});
function renderReg(role) {
  const app = $('#v-' + role), box = $('#reg-' + role);
  const ready = !!store && acct !== null;
  // Client : formulaire seulement quand il veut commander. Chauffeur : bloqué tant que l'admin n'a pas activé le compte.
  const need = ready && (role === 'client' ? clientRegOpen && !isReg('client') : role === 'pro' ? (!isReg('pro') || (proSt !== null && proSt !== 'approved')) : !isReg('resto'));
  app.classList.toggle('needreg', need); box.hidden = !need;
  if (!need) { box.innerHTML = ''; box.dataset.k = ''; return false; }
  const mode = role === 'pro' && isReg('pro') ? 'lock' : 'form', k = mode + lang + (proSt || '');
  if (box.dataset.k !== k) {
    if (mode === 'lock') {
      const pv = acct.pro, rej = proSt === 'rejected';
      box.innerHTML = `<div class="card" style="gap:14px;margin-top:20px"><h2 style="font-size:24px">${esc(t('lockTitle'))}</h2>
        <div class="banner ${rej ? 'no' : ''}">${esc(t(rej ? 'lockRejected' : 'pending'))}</div>
        ${rej ? '' : `<p class="note">${esc(t('lockInfo'))}</p>`}
        <div class="note">${esc(pv.fn + ' ' + pv.ln)} · ${esc(pv.ph)} · ${esc(pv.em)}</div></div>`;
    } else {
      const vals = {}; box.querySelectorAll('[data-r]').forEach(e => { if (e.type !== 'file' && e.type !== 'checkbox' && e.value) vals[e.dataset.r] = e.value; });
      const keep = role === 'pro' ? { sk: [...box.querySelectorAll('[data-r="sk"]:checked')].map(i => i.value), veh: (box.querySelector('[data-r="veh"]') || {}).value } : null;
      box.innerHTML = (role === 'client' ? `<div class="banner">${esc(t('regNeeded'))}</div>` : '') + regForm(role, { t, esc, placeOpts: placeOptsHtml(), values: vals, skills: SKS.map(k => [k, T[lang].sk[k]]), vehs: T[lang].vehs })
        + (role === 'client' ? `<button data-r="cancel">${esc(t('cancel'))}</button>` : '');
      if (keep) { keep.sk.forEach(k => { const i = box.querySelector(`[data-r="sk"][value="${k}"]`); if (i) i.checked = true; }); if (keep.veh != null) box.querySelector('[data-r="veh"]').value = keep.veh; renderSlots(box); }
      const sel = box.querySelector('[data-r="vil"],[data-r="ra"]'); if (sel) sel.value = vals.vil || vals.ra || (role === 'client' ? $('#from').value : 'soueida-centre') || 'soueida-centre';
    }
    box.dataset.k = k;
  }
  return true;
}
async function submitReg(role, box, btn) {
  const r = readForm(box, role, t, regPhotos), err = box.querySelector('[data-r="err"]');
  if (!r.ok) { err.textContent = r.err; return; }
  err.textContent = ''; btn.disabled = true; btn.textContent = t('sending');
  const d = r.data, now = Date.now();
  try {
    if (role === 'pro') { for (const k of d.need) await store.put('ids/' + UID + '/photos', k, { img: regPhotos[k], at: now }); }
    const priv = { ...(acct || {}) }; delete priv.id;
    priv[role] = { fn: d.fn, ln: d.ln, em: d.em, ph: d.ph, ...(role === 'pro' ? { plate: d.plate || '' } : {}), ...(d.vil ? { vil: d.vil } : {}), ...(d.rn ? { rn: d.rn, ra: d.ra } : {}), at: now };
    await store.put('private', UID, priv);
    acct = priv;
    if (role === 'client') { $('#cname').value = d.fn; $('#cphone').value = d.ph; ls.set('osgo-cn', d.fn); ls.set('osgo-cp', d.ph); if (!clientRegOpen) $('#from').value = d.vil; }
    if (role === 'pro') { me = { ...me, name: d.fn + ' ' + d.ln, phone: d.ph, skills: d.skills, veh: d.veh, docs: d.need }; proSt = 'pending'; saveMe(true); $$('#pskills input').forEach(i => i.checked = d.skills.includes(i.value)); $('#pveh').value = String(d.veh); $('#pname').value = me.name; $('#pphone').value = me.phone; }
    if (role === 'resto') { rme = { ...rme, name: d.rn, phone: d.ph, at: d.ra, open: false }; restoSt = 'pending'; saveResto(true); $('#rnm').value = rme.name; $('#rph').value = rme.phone; }
    const resume = role === 'client' && clientRegOpen; clientRegOpen = false;
    render();
    if (resume) setTimeout(() => $('#csend').click(), 0); // la commande commencée part automatiquement
  } catch (e) { console.warn(e); err.textContent = t('refused'); }
  finally { btn.disabled = false; btn.textContent = t('register'); }
}
document.addEventListener('click', e => { if (e.target.closest('[data-r="cancel"]')) { clientRegOpen = false; render(); return; } const b = e.target.closest('[data-r="go"]'); if (b) { const box = b.closest('.reg'); submitReg(box.id.slice(4), box, b); } });
const stBanner = st => st === 'approved' ? '' : `<div class="banner ${st === 'rejected' ? 'no' : ''}">${esc(t(st === 'rejected' ? 'rejected' : 'pending'))}</div>`;
// Validation par l'admin
function renderValid() {
  $('#avt').textContent = t('toValidate');
  const items = [...pendP.map(p => ({ ...p, role: 'pros' })), ...pendR.map(r => ({ ...r, role: 'restos' }))];
  $('#avalid').innerHTML = items.length ? items.map(x => {
    const open = openFile && openFile.id === x.id ? openFile : null, pv = open && open.priv ? open.priv[x.role === 'pros' ? 'pro' : 'resto'] : null;
    return `<div class="card" style="background:var(--bg)"><div class="oh"><span>${esc(x.name || '')}</span><span class="st s0">${esc(t(x.role === 'pros' ? 'roleP' : 'roleR'))}</span></div>
    <div class="note">${esc(x.phone || '')}${x.at && P[x.at] ? ' · ' + esc(nm(x.at)) : ''}${x.owner ? ' · ' + esc(x.owner) : ''}</div>
    ${open ? `${pv ? `<div class="note">${esc(pv.fn + ' ' + pv.ln)} · ${esc(pv.em)} · ${esc(pv.ph)}</div>` : ''}${x.role === 'pros' ? `<div class="note">${esc((x.skills || []).map(k => T[lang].sk[k]).join(', '))} · ${esc(T[lang].vehs[x.veh] ?? '')}${pv && pv.plate ? ' · ' + esc(pv.plate) : ''}</div><div class="gal">${open.photos.map(([k, im]) => `<figure>${im && im.startsWith('data:image/') ? `<img src="${im}" alt="">` : `<div class="empty">${esc(t('noId'))}</div>`}<figcaption>${esc(t('ph_' + k))}</figcaption></figure>`).join('')}</div>` : ''}` : `<button data-v="file" data-id="${esc(x.id)}" data-vc="${x.role}">${esc(t('seeFile'))}</button>`}
    <div class="row"><button class="pri" data-v="ok" data-id="${esc(x.id)}" data-vc="${x.role}">${esc(t('approve'))}</button><button data-v="no" data-id="${esc(x.id)}" data-vc="${x.role}">${esc(t('refuse'))}</button></div></div>`;
  }).join('') : `<div class="empty">${esc(t('noPending'))}</div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  const id = b.dataset.id, c = b.dataset.vc;
  if (b.dataset.v === 'file') { const x = (c === 'pros' ? pendP : pendR).find(y => y.id === id) || {}; const kinds = c === 'pros' ? (x.docs && x.docs.length ? x.docs : ['id']) : []; const [priv, ...ph] = await Promise.all([store.get('private', id).catch(() => null), ...kinds.map(k => store.get('ids/' + id + '/photos', k).catch(() => null))]); openFile = { id, priv, photos: kinds.map((k, i) => [k, ph[i] && ph[i].img]) }; renderValid(); }
  if (b.dataset.v === 'ok') put(c, id, { status: 'approved' }, true);
  if (b.dataset.v === 'no') put(c, id, { status: 'rejected', online: false, open: false }, true);
});
function render() { const v = view(); if (['client', 'pro', 'resto'].includes(v) && renderReg(v)) return; if (v === 'client') renderClient(); if (v === 'resto') renderResto(); if (v === 'pro') renderPro(); if (v === 'admin') renderAdmin(); }
function route_() { const v = view(); $$('body>[id^=v-]').forEach(e => e.hidden = e.id !== 'v-' + v); window.scrollTo(0, 0); render(); }
window.addEventListener('hashchange', route_);
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { Object.values(maps).forEach(m => m.m.invalidateSize()); render(); }, 150); });

// ---------- données ----------
let syncState = 'connecting', syncOn = false;
const sync = (on, k) => { syncOn = on; syncState = k; syncTxt(); };
function syncTxt() { $$('.top .dot').forEach(d => d.classList.toggle('on', syncOn)); $$('.stx').forEach(s => s.textContent = t(syncState)); }
async function put(c, id, data, merge) { try { await store.put(c, id, data, merge); return true; } catch (e) { console.warn(e); sync(false, 'refused'); setTimeout(() => sync(true, store.mode === 'demo' ? 'demo' : 'syncFb'), 3000); return false; } }
function saveMe(create) { ls.set('osgo-pro', JSON.stringify(me)); if (me.name && store && isReg('pro')) put('pros', UID, { ...(create ? { status: 'pending', docs: me.docs || [] } : {}), name: me.name, phone: me.phone, skills: me.skills, at: me.at, rad: me.rad, online: me.online, veh: me.veh, updatedAt: Date.now(), ...(live ? { lat: live.lat, lon: live.lon, gpsAt: Date.now() } : {}) }, !create); }

// ---------- événements ----------
document.addEventListener('click', async e => {
  const card = e.target.closest('[data-sel]'); if (card && !e.target.closest('button,input,a,label')) { sel = card.dataset.sel; renderPro(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if ('lang' in b.dataset) { lang = lang === 'ar' ? 'fr' : 'ar'; ls.set('osgo-lang', lang); applyLang(); return; }
  if ('back' in b.dataset) { const app = b.closest('.app'), first = app.querySelector('.tabs button'); if (first && first.getAttribute('aria-selected') !== 'true') first.click(); else location.hash = 'accueil'; return; }
  if (b.dataset.t) { const nav = b.closest('.tabs'); nav.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b)); nav.parentElement.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === b.dataset.t)); window.scrollTo(0, 0); render(); return; }
  if (b.dataset.s) { svc = b.dataset.s; renderClientForm(); return; }
  if (b.dataset.q) { cart[b.dataset.q] = Math.max(0, (cart[b.dataset.q] || 0) + +b.dataset.d); renderMenu(); renderClientForm(); return; }
  const a = b.dataset.a, id = b.dataset.id; if (!a) return;
  if (a === 'cancel') put('orders', id, { status: -1 }, true);
  if (a === 'racc') put('orders', id, { rstatus: 'accepted', prep: +b.dataset.m }, true);
  if (a === 'rrej') put('orders', id, { rstatus: 'rejected', status: -1 }, true);
  if (a === 'rready') put('orders', id, { rstatus: 'ready' }, true);
  if (a === 'mav') { const m = rme.menu.find(x => x.id === id); if (m) { m.av = m.av === false; saveResto(); renderResto(); } }
  if (a === 'mdel') { rme.menu = rme.menu.filter(x => x.id !== id); saveResto(); renderResto(); }
  if (a === 'rate') put('orders', id, { rating: +b.dataset.r }, true);
  if (a === 'del') { try { await store.del('orders', id); } catch (e) {} }
  if (a === 'choose') { const f = offers.find(x => x.id === b.dataset.f); if (f) put('orders', id, { status: 1, pid: f.pid, pname: f.pname, pphone: f.pphone || '', pveh: f.pveh ?? '', total: f.price }, true); }
  if (a === 'take') { b.disabled = true; let ok = false; try { ok = await store.take(id, { status: 1, pid: UID, pname: me.name, pphone: me.phone, pveh: me.veh }); } catch (e) {} if (!ok) b.textContent = t('taken'); }
  if (a === 'next') { const o = orders.find(x => x.id === id); if (o) put('orders', id, o.status === 1 ? { status: 2 } : { status: 3, doneAt: Date.now() }, true); }
  if (a === 'offer') { const p = (+$('#op-' + id).value) / R(); if (!(p > 0)) { $('#op-' + id).focus(); return; } const o = orders.find(x => x.id === id); const here = proPos(); put('offers', newId('f'), { oid: id, cid: o ? o.cid : '', pid: UID, pname: me.name, pphone: me.phone, pveh: me.veh, plat: here.lat, plon: here.lon, prate: proRate(), price: +p.toFixed(4), msg: $('#om-' + id).value.trim().slice(0, 140), createdAt: Date.now() }); }
  if (a === 'unoffer') { try { await store.del('offers', b.dataset.f); } catch (e) {} }
});
$('#mypos').addEventListener('click', () => {
  if (!navigator.geolocation) return alertNote();
  navigator.geolocation.getCurrentPosition(p => {
    myPos = { lat: p.coords.latitude, lon: p.coords.longitude };
    $('#from').value = nearest(myPos.lat, myPos.lon).id; renderClientForm();
  }, alertNote, { enableHighAccuracy: true, timeout: 15000 });
});
function alertNote() { $('#cnear').textContent = t('gpsDenied'); }
$('#precenter').addEventListener('click', () => { const m = maps.pmap; if (m) { m.key = ''; renderPro(); } });
$('#iadd').addEventListener('click', () => { const n = $('#inm').value.trim(), p = (+$('#ipr').value) / R(); if (!n) { $('#inm').focus(); return; } if (!(p > 0)) { $('#ipr').focus(); return; } rme.menu.push({ id: newId('m'), n: n.slice(0, 60), p: +p.toFixed(4), av: true }); $('#inm').value = ''; $('#ipr').value = ''; saveResto(); renderResto(); });
$('#rsave').addEventListener('click', () => { rme = { ...rme, name: $('#rnm').value.trim().slice(0, 60), phone: $('#rph').value.trim().slice(0, 30), at: $('#rat').value }; $('#rsaved').textContent = rme.name ? t('saved') : t('needName'); saveResto(); renderResto(); });
$('#ropen').addEventListener('click', () => { if (restoSt !== 'approved') return; if (!rme.name || !rme.menu.length) { $$('#v-resto .tabs button')[rme.name ? 1 : 2].click(); return; } rme.open = !rme.open; saveResto(); renderResto(); });
$('#alog').addEventListener('submit', async e => {
  e.preventDefault(); if (!store) return;
  const b = $('#ago'); b.disabled = true; $('#aerr').textContent = '';
  try { await store.signIn($('#aem').value.trim(), $('#apw').value); location.reload(); }
  catch (x) { $('#aerr').textContent = x && x.message === 'not-admin' ? t('aNotAdmin') : t('aBad'); $('#apw').value = ''; }
  finally { b.disabled = false; }
});
$('#aout').addEventListener('click', async () => { await store.signOut(); location.hash = ''; location.reload(); });
$('#csend').addEventListener('click', () => {
  if (!store) return;
  if (!isReg('client')) { clientRegOpen = true; render(); window.scrollTo(0, 0); return; } // inscription obligatoire avant de commander
  const n = $('#cname').value.trim() || acct.client.fn;
  if (!$('#cphone').value.trim()) $('#cphone').value = acct.client.ph;
  const S = SV[svc], q = quote(), r = curResto(); if (svc === 'food' && !r) return;
  const its = svc === 'food' ? r.menu.filter(m => cart[r.id + ':' + m.id]).map(m => ({ n: m.n, p: m.p, q: cart[r.id + ':' + m.id] })) : [];
  const o = { service: svc, cid: UID, cname: n, cphone: $('#cphone').value.trim(), from: q.from, to: q.to, km: +(+q.rt.km || 0).toFixed(1), total: +q.total.toFixed(4), items: its, status: 0, createdAt: Date.now() };
  if (svc === 'food') { o.rid = r.id; o.rname = r.name; o.sub = +q.sub.toFixed(4); o.fee = +(q.total - q.sub).toFixed(4); o.rstatus = r.sample ? 'ready' : 'new'; }
  if (myPos && svc !== 'food') o.fromPos = { lat: +myPos.lat.toFixed(6), lon: +myPos.lon.toFixed(6) };
  if (S.k === 'job') { o.title = $('#jtitle').value.trim().slice(0, 90); o.desc = $('#jdesc').value.trim().slice(0, 600); o.date = $('#jdate').value; $('#jtitle').value = ''; $('#jdesc').value = ''; $('#jbud').value = ''; }
  put('orders', newId('o'), o); cart = {}; renderMenu();
  $$('#v-client .tabs button')[1].click();
});
['#to', '#resto', '#jbud', '#jtitle'].forEach(s => $(s).addEventListener('input', () => { if (s === '#resto') renderMenu(); renderClientForm(); }));
$('#from').addEventListener('input', () => { myPos = null; renderClientForm(); });
$('#cname').addEventListener('input', () => ls.set('osgo-cn', $('#cname').value.trim()));
$('#cphone').addEventListener('input', () => ls.set('osgo-cp', $('#cphone').value.trim()));
$('#psave').addEventListener('click', () => {
  me = { ...me, name: $('#pname').value.trim().slice(0, 60), phone: $('#pphone').value.trim().slice(0, 30), at: $('#pat').value, rad: +$('#prad').value, veh: +$('#pveh').value, skills: $$('#pskills input:checked').map(i => i.value) };
  $('#psaved').textContent = me.name && me.skills.length ? t('saved') : t('needName'); saveMe(); renderPro();
});
$('#pstop').addEventListener('click', () => { me.online = false; gps(false); saveMe(); renderPro(); });
$('#ptog').addEventListener('click', () => { if (proSt !== 'approved') return; if (!me.name || !me.skills.length) { $$('#v-pro .tabs button')[2].click(); return; } me.online = true; gps(true); saveMe(); renderPro(); });
function fillCfg() { $$('[data-c]').forEach(i => { if (document.activeElement !== i) i.value = dispV(cfg[i.dataset.c]); }); $('#cur').value = cfg.cur; if (document.activeElement !== $('#rate')) $('#rate').value = cfg.rate; $('#rate').closest('label').hidden = cfg.cur !== 'SYP'; }
$$('[data-c]').forEach(i => i.addEventListener('input', () => { const v = +i.value; if (v >= 0) { cfg[i.dataset.c] = v / R(); put('config', 'tarifs', { ...cfg, comm }); render(); } }));
$('#cur').addEventListener('change', () => { cfg.cur = $('#cur').value; put('config', 'tarifs', { ...cfg, comm }); fillCfg(); applyLang(); });
$('#rate').addEventListener('input', () => { const v = +$('#rate').value; if (v > 0) { cfg.rate = v; put('config', 'tarifs', { ...cfg, comm }); fillCfg(); render(); } });
$('#comm').addEventListener('input', () => { comm = Math.min(50, Math.max(0, +$('#comm').value || 0)); ls.set('osgo-comm', comm); put('config', 'tarifs', { ...cfg, comm }); render(); });

// ---------- démarrage ----------
$('#cname').value = ls.get('osgo-cn') || ''; $('#cphone').value = ls.get('osgo-cp') || '';
$('#jdate').value = new Date(Date.now() + 864e5).toLocaleDateString('sv');
applyLang(); $('#from').value = 'soueida-centre'; $('#to').value = 'shahba';
fillCfg(); $('#comm').value = comm;
route_();
(async () => {
  store = await createStore(); UID = store.uid;
  store.watchDoc('private', UID, d => { acct = d || {}; render(); });
  store.watchDoc('pros', UID, d => { proSt = d ? d.status || 'pending' : null; render(); });
  store.watchDoc('restos', UID, d => { restoSt = d ? d.status || 'pending' : null; render(); });
  if (store.isAdmin) { store.watch('pros', [['status', '==', 'pending']], d => { pendP = d; render(); }); store.watch('restos', [['status', '==', 'pending']], d => { pendR = d; render(); }); }
  sync(true, store.mode === 'demo' ? 'demo' : 'syncFb');
  store.watch('orders', [['cid', '==', UID]], d => { W.mine = d; mergeOrders(); });
  store.watch('orders', [['status', '==', 0]], d => { W.open = d; mergeOrders(); });
  store.watch('orders', [['pid', '==', UID]], d => { W.pro = d; mergeOrders(); });
  if (store.isAdmin) store.watch('orders', [], d => { W.all = d; mergeOrders(); });
  store.watch('offers', [['cid', '==', UID]], d => { offA = d; mergeOrders(); });
  store.watch('offers', [['pid', '==', UID]], d => { offB = d; mergeOrders(); });
  store.watch('pros', [['online', '==', true]], d => { pros = d.filter(p => P[p.at]); render(); });
  store.watch('orders', [['rid', '==', UID]], d => { W.resto = d; mergeOrders(); });
  store.watch('restos', [], d => { restos = d; render(); });
  if (rme.name && view() === 'resto') saveResto();
  store.watch('config', [], d => { const c = d.find(x => x.id === 'tarifs'); if (c) { cfg = { ...TARIFS, ...c }; if (c.comm != null) comm = c.comm; fillCfg(); if (document.activeElement !== $('#comm')) $('#comm').value = comm; applyLang(); } });
  if (me.name && view() === 'pro') { saveMe(); if (me.online) gps(true); }
  render();
})();

// Installation sur téléphone (application web)
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
