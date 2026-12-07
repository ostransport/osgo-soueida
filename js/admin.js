// Portail d'administration : sections, droits par membre de l'équipe, gestion complète
import { SECTIONS, PERMS } from './admin-i18n.js?v=__V__';
import { newCode, hashCode, cents } from './wallet.js?v=__V__';

export function initAdmin(ctx) {
  const { $, $$, esc, t, eur, nm, T, SV, SKS } = ctx;
  const S = { edit: {}, sec: 'dash', allPros: [], privs: [], admins: [], reqs: [], vch: [], wds: [], wals: [], buys: [], fleets: [], alerts: [], card: null, open: null, confirm: null, f: { orders: 'all', drivers: 'pending', restos: 'pending', svc: 'all', per: '7' }, q: {}, msg: '' };
  const lang = () => ctx.lang();
  const store = () => ctx.store();
  const adm = () => (store() && store().admin) || null;
  const isOwner = () => { const a = adm(); return !!a && (a.role === 'owner' || !a.role); };
  const can = p => { const a = adm(); if (!a) return false; if (isOwner()) return true; return p === 'dash' || !!(a.perms && a.perms[p]); };
  const secs = () => SECTIONS.filter(s => s === 'team' ? isOwner() : s === 'dash' ? true : s === 'fleets' ? can('drivers') : can(s));
  const comm = () => ctx.comm();
  const base = o => o.service === 'food' && o.fee != null ? +o.fee : (+o.total || 0);
  const dcomm = o => base(o) * comm() / 100, rcomOf = o => o.service === 'food' ? (+o.sub || 0) * ctx.rcomm() / 100 : 0;
  const commOf = o => dcomm(o) + rcomOf(o);
  const day = o => new Date(o.doneAt || o.createdAt || 0);
  const today = () => new Date().toDateString();
  const stLabel = s => t('st_' + (s || 'pending'));
  const stCls = s => ({ approved: 's3', suspended: 's9', rejected: 's9' }[s] || 's0');
  const ordSt = o => o.status === -1 ? t('cancelled') : ((SV[o.service]?.k === 'job') ? T[lang()].stJob : T[lang()].stNow)[o.status] || '';
  const fdt = ms => ms ? new Date(ms).toLocaleString({ fr: 'fr-FR', ar: 'ar-SY', en: 'en-GB' }[lang()] || 'fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const priv = id => S.privs.find(p => p.id === id) || {};
  // téléphone du client : plus dans la commande (protégé), on le prend dans ses coordonnées privées
  const cph = o => o.cphone || (priv(o.cid).client && priv(o.cid).client.ph) || '';
  const qmatch = (k, ...vals) => { const q = (S.q[k] || '').trim().toLowerCase(); return !q || vals.some(v => String(v || '').toLowerCase().includes(q)); };
  const chips = (k, opts) => `<div class="fchips">${opts.map(([v, l]) => `<button data-af="${k}" data-v="${v}" class="${S.f[k] === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
  const searchBox = k => `<input class="asearch" data-aq="${k}" value="${esc(S.q[k] || '')}" placeholder="${esc(t('search'))}">`;
  const del2 = (kind, id) => S.confirm === kind + id ? `<button class="danger" data-aa="${kind}-del" data-id="${esc(id)}">${esc(t('a_confirm'))}</button>` : `<button data-aa="ask" data-k="${kind}" data-id="${esc(id)}">${esc(t('a_delete'))}</button>`;

  // ---------- sections ----------
  function dash() {
    const o = ctx.orders(), pros = S.allPros.length ? S.allPros : ctx.pros(), rs = ctx.restos();
    const done = o.filter(x => x.status === 3);
    const pend = pros.filter(p => (p.status || 'pending') === 'pending').length + rs.filter(r => (r.status || 'pending') === 'pending').length;
    const k = (l, v, go) => `<div class="card kpi" ${go ? `data-ago="${go}"` : ''}><span class="note">${esc(t(l))}</span><strong>${esc(v)}</strong></div>`;
    const al = S.alerts.filter(x => !x.seen).sort((a, b) => b.at - a.at);
    const alH = al.length ? `<div class="card reqs alerts"><b>🚨 ${esc(t('al_title', al.length))}</b>${al.map(x => `<div class="rq"><div><b>${esc(x.kind === 'reg' ? t('al_reg') : t('al_order'))} · ${esc(x.vname || x.vil || '')}</b><div class="note">${esc(x.name || '')}${x.ph ? ' · ' + esc(x.ph) : ''}${x.role ? ' · ' + esc(t('al_r_' + x.role)) : ''}${x.service ? ' · ' + esc((T[ctx.lang()] && T[ctx.lang()].svc && T[ctx.lang()].svc[x.service]) || x.service) : ''} · ${esc(fdt(x.at))}</div></div><div class="acts"><button data-aa="al-seen" data-id="${esc(x.id)}">${esc(t('al_seen'))}</button></div></div>`).join('')}</div>` : '';
    let h = alH + `<div class="kpis4">
      ${can('orders') || can('finance') ? k('k_today', o.filter(x => new Date(x.createdAt || 0).toDateString() === today()).length, 'orders') + k('k_live', o.filter(x => x.status === 1 || x.status === 2).length, 'orders') + k('k_done', done.length, 'orders') + k('k_vol', eur(done.reduce((s, x) => s + (+x.total || 0), 0)), 'finance') + k('k_comm', eur(done.reduce((s, x) => s + commOf(x), 0)), 'finance') : ''}
      ${k('k_online', ctx.pros().filter(p => p.online && p.status === 'approved').length, can('drivers') ? 'drivers' : '')}
      ${k('k_open', rs.filter(r => r.open && r.status === 'approved').length, can('restos') ? 'restos' : '')}
      ${can('drivers') || can('restos') ? k('k_pend', pend, can('drivers') ? 'drivers' : 'restos') : ''}</div>`;
    if (can('orders')) h += `<div class="oh"><h3>${esc(t('recent'))}</h3><button data-ago="orders">${esc(t('seeAll'))}</button></div>` + orderTable(o.slice(0, 6), false);
    return h;
  }
  function orderTable(list, actions) {
    if (!list.length) return `<div class="empty">${esc(t('none'))}</div>`;
    return `<div class="scroll"><table class="stack"><thead><tr><th>${esc(t('th_date'))}</th><th>${esc(t('thS'))}</th><th>${esc(t('client'))}</th><th>${esc(t('provider'))}</th><th>${esc(t('th_route'))}</th><th>${esc(t('thSt'))}</th><th>${esc(t('thT'))}</th>${actions ? '<th></th>' : ''}</tr></thead><tbody>${list.map(o => `<tr>
      <td data-l="${esc(t('th_date'))}">${esc(fdt(o.createdAt))}${o.no ? '<br><b>n° ' + esc(o.no) + '</b>' : ''}</td><td data-l="${esc(t('thS'))}">${esc(T[lang()].svc[o.service] || '')}${o.rname ? ' · ' + esc(o.rname) : ''}${o.biz && o.biz.n ? ' · ' + esc(o.biz.n) : ''}</td>
      <td data-l="${esc(t('client'))}">${esc(o.cname)}${cph(o) ? '<br><span class="note">' + esc(cph(o)) + '</span>' : ''}</td><td data-l="${esc(t('provider'))}">${esc(o.pname || '—')}</td>
      <td data-l="${esc(t('th_route'))}">${esc(nm(o.from))}${o.to && o.to !== o.from ? ' → ' + esc(nm(o.to)) : ''}</td><td data-l="${esc(t('thSt'))}">${esc(ordSt(o))}</td><td class="n" data-l="${esc(t('thT'))}">${o.total ? eur(o.total) : '—'}</td>
      ${actions ? `<td>${o.status >= 0 && o.status < 3 ? `<button data-aa="o-cancel" data-id="${esc(o.id)}">${esc(t('a_cancelOrder'))}</button> ` : ''}${del2('o', o.id)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  }
  function orders() {
    const f = S.f.orders, sv = S.f.svc;
    const list = ctx.orders().filter(o => (f === 'all' || (f === 'pending' && o.status === 0) || (f === 'live' && (o.status === 1 || o.status === 2)) || (f === 'done' && o.status === 3) || (f === 'cancel' && o.status === -1))
      && (sv === 'all' || o.service === sv) && qmatch('orders', o.no, o.cname, cph(o), o.pname, o.rname, o.biz && o.biz.n));
    return chips('orders', [['all', t('all')], ['pending', t('f_pending')], ['live', t('f_live')], ['done', t('f_done')], ['cancel', t('f_cancel')]])
      + chips('svc', [['all', t('all')], ...Object.keys(SV).map(k => [k, T[lang()].svc[k]])]) + searchBox('orders') + orderTable(list, true);
  }
  function dossier(kind, x) {
    const o = S.open && S.open.id === x.id ? S.open : null;
    if (!o) return '';
    const p = o.priv ? o.priv[kind === 'd' ? 'pro' : 'resto'] : null;
    const F = kind === 'd' ? ['fn', 'ln', 'ph', 'em', 'plate'] : ['rn', 'fn', 'ln', 'ph', 'em'];
    let h = p ? (o.ed ? `<div class="edbox">${F.map(f => `<label><span>${esc(t('ed_' + f))}</span><input data-ed="${f}" value="${esc(p[f] || '')}" maxlength="60"></label>`).join('')}<div class="acts"><button class="pri" data-aa="x-save" data-k="${kind}" data-id="${esc(x.id)}">${esc(t('ed_save'))}</button><button data-aa="x-edit" data-id="${esc(x.id)}">${esc(t('cancel'))}</button></div><p class="note" id="ederr"></p></div>`
      : `<div class="note">${p.rn ? esc(p.rn) + ' · ' : ''}${esc(p.fn + ' ' + p.ln)} · ${esc(p.em)} · ${esc(p.ph)}${p.plate ? ' · ' + esc(p.plate) : ''} <button data-aa="x-edit" data-id="${esc(x.id)}">✏️ ${esc(t('ed_btn'))}</button></div>`) : '';
    if (kind === 'd') h += `<div class="gal">${o.photos.map(([k, im]) => `<figure>${im && im.startsWith('data:image/') ? `<img src="${im}" alt="">` : `<div class="empty">${esc(t('noId'))}</div>`}<figcaption>${esc(t('ph_' + k))}${k === 'check' && o.chkAt ? '<br>' + esc(new Date(o.chkAt).toLocaleString()) : ''}</figcaption></figure>`).join('')}</div>`;
    if (kind === 'r') h += `<div class="note">${(x.menu || []).map(m => esc(m.n) + ' · ' + eur(m.p)).join('<br>')}</div>`;
    return h;
  }
  const stButtons = (c, x) => {
    const st = x.status || 'pending', id = esc(x.id); let b = '';
    if (st !== 'approved') b += `<button class="pri" data-aa="${c}-st" data-s="approved" data-id="${id}">${esc(t(st === 'pending' ? 'a_ok' : 'a_reactivate'))}</button>`;
    if (st === 'pending') b += `<button data-aa="${c}-st" data-s="rejected" data-id="${id}">${esc(t('a_refuse'))}</button>`;
    if (st === 'approved') b += `<button data-aa="${c}-st" data-s="suspended" data-id="${id}">${esc(t('a_suspend'))}</button>`;
    return b;
  };
  // demandes de modification des infos verrouillées (envoyées depuis l'appli chauffeur ou restaurant)
  const reqList = (role, act) => { const l = S.reqs.filter(r => r.role === role && !r.done).sort((a, b) => b.at - a.at); return l.length ? `<div class="card reqs"><b>✏️ ${esc(t('rq_title', l.length))}</b>${l.map(r => `<div class="rq"><div><b>${esc(r.name || '')}</b> · <span class="note">${esc(r.phone || '')} · ${esc(fdt(r.at))}</span><div>${esc(r.msg || '')}</div></div><div class="acts"><button data-aa="${act}" data-rq="${esc(r.name || '')}" data-id="${esc(r.uid || r.id)}">${esc(t('a_dossier'))}</button><button data-aa="q-done" data-id="${esc(r.id)}">${esc(t('rq_done'))}</button></div></div>`).join('')}</div>` : ''; };
  // Speed Fleet : propriétaires de flotte à valider
  function fleets() {
    if (!S.fleets.length) return `<div class="empty">${esc(t('fl_none'))}</div>`;
    const done = ctx.orders().filter(o => o.status === 3);
    return S.fleets.slice().sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1)).map(x => {
      const dr = S.allPros.filter(p => p.fleet === x.id), ord = done.filter(o => o.fleet === x.id);
      return `<div class="card fleetadm"><div class="rq"><div><b>🚖 ${esc(x.name || '')}</b> · ${esc(stLabel(x.status))}<div class="note">${esc(x.owner || '')} · ${esc(x.phone || '')}${x.em ? ' · ' + esc(x.em) : ''}</div><div class="note">${esc(t('fl_n', x.nv || 0, dr.length))} · ${esc(t('fl_trips', ord.length, eur(ord.reduce((s, o) => s + (+o.total || 0), 0))))}</div></div>
        <div class="acts">${x.status !== 'approved' ? `<button class="pri" data-aa="f-ok" data-id="${esc(x.id)}">${esc(t('a_ok'))}</button>` : ''}${x.status !== 'suspended' ? `<button data-aa="f-no" data-id="${esc(x.id)}">${esc(t('a_suspend'))}</button>` : ''}</div></div>
        <details><summary>${esc(t('fl_drv'))} (${dr.length})</summary>${dr.length ? `<ul class="fldrv">${dr.map(p => `<li>${esc(p.name || '')} · <span class="note">${esc(stLabel(p.status || 'pending'))}${p.online ? ' · 🟢' : ''}</span></li>`).join('')}</ul>` : `<p class="note">${esc(t('fl_nodrv'))}</p>`}</details></div>`;
    }).join('');
  }
  function fleetList() {
    if (!S.fleets.length) return '';
    const n = id => S.allPros.filter(p => p.fleet === id).length;
    return `<div class="card reqs"><b>🚖 ${esc(t('fl_title'))} (${S.fleets.length})</b>${S.fleets.slice().sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1)).map(x => `<div class="rq"><div><b>${esc(x.name || '')}</b> · ${esc(x.owner || '')} · ${esc(x.phone || '')}<div class="note">${esc(t('fl_n', x.nv || 0, n(x.id)))} · ${esc(stLabel(x.status))}</div></div>
      <div class="acts">${x.status !== 'approved' ? `<button class="pri" data-aa="f-ok" data-id="${esc(x.id)}">${esc(t('a_ok'))}</button>` : ''}${x.status !== 'suspended' ? `<button data-aa="f-no" data-id="${esc(x.id)}">${esc(t('a_suspend'))}</button>` : ''}</div></div>`).join('')}</div>`;
  }
  function drivers() {
    const f = S.f.drivers, o = ctx.orders();
    const list = S.allPros.filter(p => (f === 'all' || (p.status || 'pending') === f) && qmatch('drivers', p.name, p.phone, priv(p.id).pro && priv(p.id).pro.em, priv(p.id).pro && priv(p.id).pro.ph));
    return reqList('pro', 'd-file') + chips('drivers', [['pending', t('f_pending')], ['approved', t('f_approved')], ['suspended', t('f_suspended')], ['rejected', t('f_rejected')], ['all', t('all')]]) + searchBox('drivers')
      + (list.length ? `<div class="alist">${list.map(p => {
        const done = o.filter(x => x.pid === p.id && x.status === 3), rated = done.filter(x => x.rating), avg = rated.length ? (rated.reduce((s, x) => s + x.rating, 0) / rated.length).toFixed(1) + ' ★' : '';
        return `<div class="card"><div class="oh"><span>${esc(p.name || '')}</span><span class="st ${stCls(p.status)}">${esc(stLabel(p.status))}</span></div>
        <div class="note">${esc(p.phone || (priv(p.id).pro && priv(p.id).pro.ph) || '')} · <span class="dot ${p.online ? 'on' : ''}" style="display:inline-block"></span> ${esc(p.online ? t('online') : t('offline'))} · ${esc(nm(p.at))}</div>
        <div class="note">${esc((p.skills || []).map(k => T[lang()].sk[k]).join(', '))} · ${esc(T[lang()].vehs[p.veh] ?? '')} · ${esc(t('missions', done.length))} ${esc(avg)}</div>
        ${dossier('d', p)}
        <div class="acts"><button data-aa="d-file" data-id="${esc(p.id)}">${esc(S.open && S.open.id === p.id ? t('a_hide') : t('a_dossier'))}</button>${stButtons('d', p)}${del2('d', p.id)}</div></div>`;
      }).join('')}</div>` : `<div class="empty">${esc(t('none'))}</div>`);
  }
  function restos() {
    const f = S.f.restos, o = ctx.orders();
    const list = ctx.restos().filter(r => (f === 'all' || (f === 'open' ? r.open && r.status === 'approved' : (r.status || 'pending') === f)) && qmatch('restos', r.name, r.owner, r.phone));
    return reqList('resto', 'r-file') + chips('restos', [['pending', t('f_pending')], ['approved', t('f_approved')], ['open', t('f_open')], ['suspended', t('f_suspended')], ['rejected', t('f_rejected')], ['all', t('all')]]) + searchBox('restos')
      + (list.length ? `<div class="alist">${list.map(r => {
        const sales = o.filter(x => x.rid === r.id && x.status >= 0 && ['accepted', 'ready'].includes(x.rstatus) && new Date(x.createdAt || 0).toDateString() === today()).reduce((s, x) => s + (+x.sub || 0), 0);
        return `<div class="card"><div class="oh"><span>${esc(r.name || '')}</span><span class="st ${stCls(r.status)}">${esc(stLabel(r.status))}</span></div>
        <div class="note">${esc(r.owner || '')} · ${esc(r.phone || '')} · ${esc(nm(r.at))}</div>
        <div class="note">${esc(r.open ? t('rOpen') : t('rClosed'))} · ${esc(t('menuN', (r.menu || []).length))} · ${esc(t('salesToday'))} ${eur(sales)}</div>
        ${dossier('r', r)}
        <div class="acts"><button data-aa="r-file" data-id="${esc(r.id)}">${esc(S.open && S.open.id === r.id ? t('a_hide') : t('a_dossier'))}</button>${stButtons('r', r)}${r.open ? `<button data-aa="r-close" data-id="${esc(r.id)}">${esc(t('a_close'))}</button>` : ''}${del2('r', r.id)}</div></div>`;
      }).join('')}</div>` : `<div class="empty">${esc(t('none'))}</div>`);
  }
  function clients() {
    const o = ctx.orders();
    const list = S.privs.filter(p => p.client && qmatch('clients', p.client.fn, p.client.ln, p.client.em, p.client.ph));
    return searchBox('clients') + (list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${esc(t('team_name'))}</th><th>${esc(t('em'))}</th><th>${esc(t('ph'))}</th><th>${esc(t('vil'))}</th><th>${esc(t('s_orders'))}</th><th>${esc(t('lastOrder'))}</th></tr></thead><tbody>${list.map(p => {
      const c = p.client, mine = o.filter(x => x.cid === p.id);
      return `<tr><td data-l="${esc(t('team_name'))}">${esc(c.fn + ' ' + c.ln)}</td><td data-l="${esc(t('em'))}">${esc(c.em)}</td><td data-l="${esc(t('ph'))}">${esc(c.ph)}</td><td data-l="${esc(t('vil'))}">${esc(nm(c.vil))}</td><td class="n" data-l="${esc(t('s_orders'))}">${mine.length}</td><td data-l="${esc(t('lastOrder'))}">${esc(fdt(mine[0] && mine[0].createdAt))}</td></tr>`;
    }).join('')}</tbody></table></div>` : `<div class="empty">${esc(t('none'))}</div>`);
  }
  function periodOrders() {
    const per = S.f.per, now = Date.now(), lim = per === 'today' ? null : per === 'all' ? 0 : now - (+per) * 864e5;
    return ctx.orders().filter(o => o.status === 3 && (per === 'today' ? day(o).toDateString() === today() : day(o).getTime() >= lim));
  }
  // ---------- portefeuille Speed : cartes en dollars, retraits ----------
  const usd = c => '$' + ((+c || 0) / 100).toFixed(2);
  const who = id => { const p = priv(id); const x = p.pro || p.resto || p.client || {}; return x.rn || ((x.fn || '') + ' ' + (x.ln || '')).trim() || id.slice(0, 8); };
  function walletAdmin() {
    const sold = S.vch.filter(v => v.used).reduce((a, v) => a + v.amt, 0), out = S.wals.reduce((a, x) => a + (+x.bal || 0), 0), pend = S.wds.filter(x => x.status === 'pending');
    const c = S.card, bp = S.buys.filter(x => x.status === 'pending');
    const dup = x => S.buys.some(y => y.id !== x.id && y.status !== 'rejected' && String(y.ref).trim().toLowerCase() === String(x.ref).trim().toLowerCase());
    return `<div class="card wadm">${bp.length ? `<h3>🛒 ${esc(t('b_title', bp.length))}</h3><p class="note">${esc(t('b_how'))}</p>${bp.map(x => `<div class="card rq"><div><b>${esc(x.name || who(x.uid))}</b> · <b>${usd(x.amt)}</b>${x.phone ? ' · ' + esc(x.phone) : ''}<div>${esc(t('b_ref'))} : <b>${esc(x.ref)}</b> · <span class="note">${esc(fdt(x.at))}</span></div>${dup(x) ? `<div class="err">⚠️ ${esc(t('b_dup'))}</div>` : ''}</div><div class="acts"><button class="pri" data-aa="b-ok" data-id="${esc(x.id)}">${esc(t('b_ok', usd(x.amt)))}</button><button data-aa="b-no" data-id="${esc(x.id)}">${esc(t('a_refuse'))}</button></div></div>`).join('')}` : ''}
      <h3>💳 ${esc(t('w_title'))}</h3><p class="note">${esc(t('w_how'))}</p>
      <div class="fchips">${[1, 5, 10, 20, 50, 100].map(v => `<button data-aa="v-pre" data-v="${v}">$${v}</button>`).join('')}</div>
      <div class="row"><input id="vamt" type="number" min="0.5" step="0.5" inputmode="decimal" placeholder="${esc(t('w_amt'))}"><button class="pri" data-aa="v-new">${esc(t('w_new'))}</button></div><p class="err" id="verr"></p>
      ${c ? `<div class="vcode"><span class="note">${esc(t('w_made', usd(c.amt)))}</span><b>${esc(c.code)}</b><div class="acts"><button data-aa="v-copy">${esc(t('w_copy'))}</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t('w_msg', usd(c.amt), c.code))}">💬 WhatsApp</a></div></div>` : ''}
      <div class="kpis4"><div class="card kpi"><span class="note">${esc(t('w_sold'))}</span><strong>${usd(sold)}</strong></div><div class="card kpi"><span class="note">${esc(t('w_out'))}</span><strong>${usd(out)}</strong></div><div class="card kpi gold"><span class="note">${esc(t('w_pend'))}</span><strong>${pend.length}</strong></div></div>
      ${pend.length ? `<h3>${esc(t('w_wds'))}</h3>${pend.map(x => `<div class="card rq"><div><b>${esc(x.name || who(x.uid))}</b> · ${usd(x.amt)}<div class="note">Sham Cash : <b>${esc(x.to)}</b> · ${esc(fdt(x.at))}</div></div><div class="acts"><button class="pri" data-aa="wd-done" data-id="${esc(x.id)}">${esc(t('w_paid'))}</button><button data-aa="wd-rej" data-id="${esc(x.id)}">${esc(t('w_rej'))}</button></div></div>`).join('')}` : ''}
      <details><summary>${esc(t('w_list'))} (${S.vch.length})</summary>${S.vch.length ? `<div class="scroll"><table class="stack"><tbody>${S.vch.slice().sort((a, b) => b.at - a.at).slice(0, 80).map(v => `<tr><td>${esc(v.code || '')}</td><td class="n">${usd(v.amt)}</td><td>${esc(fdt(v.at))}</td><td>${v.used ? esc(t('w_used', who(v.usedBy), fdt(v.usedAt))) : esc(t('w_free')) + ` <button data-aa="v-del" data-id="${esc(v.id)}">✕</button>`}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${esc(t('none'))}</div>`}</details></div>`;
  }
  function finance() {
    const list = periodOrders();
    const sum = f => list.reduce((s, o) => s + f(o), 0);
    const vol = sum(o => +o.total || 0), cm = sum(commOf), drv = sum(o => base(o) - dcomm(o)), rest = sum(o => o.service === 'food' ? (+o.sub || 0) - rcomOf(o) : 0);
    const group = (key, label) => { const m = new Map(); list.forEach(o => { const k = key(o); if (!k) return; const g = m.get(k) || { l: label(o), n: 0, v: 0, c: 0, d: 0, r: 0 }; g.n++; g.v += +o.total || 0; g.c += commOf(o); g.d += base(o) - dcomm(o); g.r += o.service === 'food' ? (+o.sub || 0) - rcomOf(o) : 0; m.set(k, g); }); return [...m.values()].sort((a, b) => b.v - a.v); };
    const tbl = (rows, cols) => rows.length ? `<div class="scroll"><table class="stack"><thead><tr>${cols.map(c => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td class="${c[2] ? 'n' : ''}" data-l="${esc(c[0])}">${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="empty">${esc(t('none'))}</div>`;
    const ppl = people(); const sm = ctx.stm && ctx.stm(); if (sm) setTimeout(() => sm.freeze(ppl), 0);
    return (sm ? sm.adminHtml(ppl) : '') + walletAdmin() + chips('per', [['today', t('per_today')], ['7', t('per_7')], ['30', t('per_30')], ['all', t('per_all')]])
      + `<div class="kpis4"><div class="card kpi"><span class="note">${esc(t('fin_count'))}</span><strong>${list.length}</strong></div><div class="card kpi"><span class="note">${esc(t('fin_vol'))}</span><strong>${eur(vol)}</strong></div><div class="card kpi gold"><span class="note">${esc(t('fin_comm'))} (${comm()} %)</span><strong>${eur(cm)}</strong></div><div class="card kpi"><span class="note">${esc(t('fin_drv'))}</span><strong>${eur(drv)}</strong></div><div class="card kpi"><span class="note">${esc(t('fin_rest'))}</span><strong>${eur(rest)}</strong></div></div>`
      + `<p class="note">${esc(t('fin_note'))}</p>`
      + `<h3>${esc(t('fin_bySvc'))}</h3>` + tbl(group(o => o.service, o => T[lang()].svc[o.service]), [[t('thS'), r => esc(r.l)], [t('fin_count'), r => r.n, 1], [t('fin_vol'), r => eur(r.v), 1], [t('fin_comm'), r => eur(r.c), 1]])
      + `<h3>${esc(t('fin_byDrv'))}</h3>` + tbl(group(o => o.pid, o => o.pname), [[t('provider'), r => esc(r.l)], [t('fin_count'), r => r.n, 1], [t('fin_drv'), r => eur(r.d), 1], [t('fin_comm'), r => eur(r.c), 1]])
      + `<h3>${esc(t('fin_byRest'))}</h3>` + tbl(group(o => o.rid, o => o.rname), [[t('resto'), r => esc(r.l)], [t('fin_count'), r => r.n, 1], [t('fin_rest'), r => eur(r.r), 1]])
      + `<button class="pri" data-aa="csv">${esc(t('fin_csv'))}</button>`;
  }
  function team() {
    const permBoxes = (perms, idp) => `<div class="chips">${PERMS.map(p => { const e = S.edit[idp] && p in S.edit[idp] ? S.edit[idp][p] : perms && perms[p]; return `<label><input type="checkbox" data-perm="${p}" data-pid="${esc(idp)}" ${e ? 'checked' : ''}>${esc(t('s_' + p))}</label>`; }).join('')}</div>`;
    const list = S.admins.map(a => {
      const owner = a.role === 'owner' || !a.role;
      return `<div class="card"><div class="oh"><span>${esc(a.name || a.nom || '')}${a.email ? ' · <span class="note">' + esc(a.email) + '</span>' : ''}</span><span class="st ${owner ? 's3' : a.active === false ? 's9' : 's1'}">${esc(owner ? t('team_owner') : (a.job || '') + ' · ' + (a.active === false ? t('team_inactive') : t('team_active')))}</span></div>
      ${owner ? '' : permBoxes(a.perms, a.id) + `<div class="acts"><button class="pri" data-aa="t-save" data-id="${esc(a.id)}">${esc(t('team_save'))}</button><button data-aa="t-act" data-id="${esc(a.id)}">${esc(a.active === false ? t('team_act') : t('team_deact'))}</button>${S.confirm === 't' + a.id ? `<button class="danger" data-aa="t-del" data-id="${esc(a.id)}">${esc(t('a_confirm'))}</button>` : `<button data-aa="ask" data-k="t" data-id="${esc(a.id)}">${esc(t('team_remove'))}</button>`}</div>`}</div>`;
    }).join('');
    if (S.listOnly) return list;
    return `<p class="note">${esc(t('team_note'))}</p><div id="tlist" class="alist">${list}</div>
      <div class="card" id="tnew"><b>${esc(t('team_add'))}</b>
      <div class="row"><label><span>${esc(t('team_name'))}</span><input id="tnm" maxlength="60"></label><label><span>${esc(t('team_job'))}</span><select id="tjob">${T[lang()].jobs.map(j => `<option>${esc(j)}</option>`).join('')}</select></label></div>
      <div class="row"><label><span>${esc(t('em'))}</span><input id="tem" type="email" autocomplete="off"></label><label><span>${esc(t('team_pw'))}</span><input id="tpw" autocomplete="off"></label></div>
      <button data-aa="t-gen">${esc(t('team_gen'))}</button>
      <div style="font-weight:600;font-size:14px">${esc(t('team_perms'))}</div>${permBoxes({}, 'new')}
      <p class="err" id="terr" role="alert"></p><p class="note" id="tmsg" aria-live="polite">${esc(S.msg)}</p>
      <button class="pri" data-aa="t-new">${esc(t('team_create'))}</button></div>`;
  }

  // ---------- rendu ----------
  function render() {
    const ss = secs(); if (!ss.includes(S.sec)) S.sec = ss[0] || 'dash';
    const pendD = S.allPros.filter(p => (p.status || 'pending') === 'pending').length, pendR = ctx.restos().filter(r => (r.status || 'pending') === 'pending').length, pendF = S.fleets.filter(x => (x.status || 'pending') === 'pending').length;
    $('#anav').innerHTML = ss.map(s => `<button data-asec="${s}" class="${s === S.sec ? 'on' : ''}">${esc(t('s_' + s))}${s === 'drivers' && pendD ? ` <i>${pendD}</i>` : ''}${s === 'restos' && pendR ? ` <i>${pendR}</i>` : ''}${s === 'fleets' && pendF ? ` <i>${pendF}</i>` : ''}</button>`).join('');
    $$('.asec').forEach(e => e.hidden = e.id !== 'as-' + S.sec);
    $('#anoacc').hidden = ss.length > 1 || can('orders');
    const el = $('#as-' + S.sec), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.aq : null;
    const fn = { dash, orders, drivers, fleets, restos, clients, finance, team }[S.sec];
    if (S.sec === 'team' && el.querySelector('#tnew') && el.dataset.lang === lang()) { S.listOnly = true; $('#tlist').innerHTML = team(); S.listOnly = false; $('#tmsg').textContent = S.msg; }
    else if (fn) { el.innerHTML = fn(); el.dataset.lang = lang(); }
    const bk = $('#v-admin .back'); if (bk) bk.hidden = S.sec === 'dash';
    if (focus) { const i = el.querySelector(`[data-aq="${focus}"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }

  // ---------- actions ----------
  document.addEventListener('change', e => { const c = e.target.closest('#v-admin [data-perm]'); if (c) { (S.edit[c.dataset.pid] = S.edit[c.dataset.pid] || {})[c.dataset.perm] = c.checked; } });
  document.addEventListener('input', e => { const q = e.target.closest('[data-aq]'); if (q) { S.q[q.dataset.aq] = q.value; render(); } });
  document.addEventListener('click', async e => {
    const b = e.target.closest('#v-admin button, #v-admin [data-ago]'); if (!b) return;
    if (b.dataset.asec || b.dataset.ago) { S.sec = b.dataset.asec || b.dataset.ago; S.open = null; S.confirm = null; render(); window.scrollTo(0, 0); return; }
    if (b.dataset.af) { S.f[b.dataset.af] = b.dataset.v; render(); return; }
    const a = b.dataset.aa, id = b.dataset.id; if (!a) return;
    const st = store();
    if (a === 'ask') { S.confirm = b.dataset.k + id; render(); return; }
    if (a === 'o-cancel') ctx.put('orders', id, { status: -1 }, true);
    if (a === 'o-del') { S.confirm = null; await st.del('orders', id).catch(() => {}); }
    if (a === 'd-st' || a === 'r-st') ctx.put(a === 'd-st' ? 'pros' : 'restos', id, { status: b.dataset.s, ...(b.dataset.s !== 'approved' ? (a === 'd-st' ? { online: false } : { open: false }) : {}) }, true);
    if (a === 'r-close') ctx.put('restos', id, { open: false }, true);
    if (a === 'v-pre') { $('#vamt').value = b.dataset.v; return; }
    if (a === 'v-copy') { try { await navigator.clipboard.writeText(S.card.code); b.textContent = '✓'; } catch (x) {} return; }
    if (a === 'v-new') {
      const amt = cents($('#vamt').value); if (!(amt >= 50) || amt > 1000000) { $('#verr').textContent = t('w_bad'); return; }
      b.disabled = true; const code = newCode();
      try { await st.put('vouchers', await hashCode(code), { code, amt, at: Date.now(), by: st.uid, used: false }); S.card = { code, amt }; $('#vamt').value = ''; }
      catch (x) { console.warn(x); $('#verr').textContent = t('refused') + (x && x.code ? ' (' + x.code + ')' : ''); b.disabled = false; return; }
    }
    if (a === 'b-ok') {
      const x = S.buys.find(y => y.id === id); if (!x || x.status !== 'pending') return;
      b.disabled = true; const wl = await st.get('wallets', x.uid).catch(() => null);
      try { await st.batch([['buyreq', id, { status: 'done', doneAt: Date.now(), by: st.uid }], ['wallets', x.uid, { bal: ((wl && +wl.bal) || 0) + x.amt, op: 'adm', ref: id, at: Date.now() }]]); }
      catch (e) { console.warn(e); b.disabled = false; b.textContent = t('refused'); return; }
    }
    if (a === 'b-no') await ctx.put('buyreq', id, { status: 'rejected', doneAt: Date.now() }, true);
    if (a === 'v-del') await st.del('vouchers', id).catch(() => {});
    if (a === 'wd-done') await ctx.put('wd', id, { status: 'done', doneAt: Date.now() }, true);
    if (a === 'wd-rej') {
      const x = S.wds.find(y => y.id === id); if (!x || x.status !== 'pending') return;
      b.disabled = true; const wl = await st.get('wallets', x.uid).catch(() => null);
      await st.batch([['wd', id, { status: 'rejected', doneAt: Date.now() }], ['wallets', x.uid, { bal: ((wl && +wl.bal) || 0) + x.amt, op: 'adm', ref: id, at: Date.now() }]]).catch(e => console.warn(e));
    }
    if (a === 'f-ok') await ctx.put('fleets', id, { status: 'approved', okAt: Date.now() }, true);
    if (a === 'f-no') await ctx.put('fleets', id, { status: 'suspended' }, true);
    if (a === 'al-seen') await ctx.put('alerts', id, { seen: true, seenAt: Date.now() }, true);
    if (a === 'q-done') await ctx.put('chreq', id, { done: true, doneAt: Date.now() }, true);
    if (a === 'x-edit') { if (S.open && S.open.id === id) { S.open.ed = !S.open.ed; render(); } return; }
    if (a === 'x-save') {
      const role = b.dataset.k === 'd' ? 'pro' : 'resto', box = b.closest('.edbox'), v = {}; box.querySelectorAll('[data-ed]').forEach(i => v[i.dataset.ed] = i.value.trim());
      if (!v.fn || !v.ph || (role === 'resto' && !v.rn)) { $('#ederr').textContent = t('ed_err'); return; }
      const cur = (S.open.priv && S.open.priv[role]) || {}, nv = { ...cur, ...v, editedAt: Date.now() };
      b.disabled = true;
      try {
        await st.put('private', id, { [role]: nv }, true);
        if (role === 'pro') await st.put('pros', id, { name: (v.fn + ' ' + v.ln).trim(), updatedAt: Date.now() }, true);
        else await st.put('restos', id, { name: v.rn, phone: v.ph, owner: (v.fn + ' ' + v.ln).trim(), updatedAt: Date.now() }, true);
        if (S.reqs.some(r => r.id === id && !r.done)) await st.put('chreq', id, { done: true, doneAt: Date.now() }, true);
        S.open.priv = { ...(S.open.priv || {}), [role]: nv }; S.open.ed = false; S.msg = t('ed_ok');
      } catch (x) { console.warn(x); b.disabled = false; $('#ederr').textContent = t('refused') + (x && x.code ? ' (' + x.code + ')' : ''); return; }
    }
    if (a === 'd-file' || a === 'r-file') {
      if (S.open && S.open.id === id) { S.open = null; render(); return; }
      if (b.dataset.rq != null) { const k = a === 'd-file' ? 'drivers' : 'restos'; S.f[k] = 'all'; S.q[k] = b.dataset.rq; }
      const x = (a === 'd-file' ? S.allPros : ctx.restos()).find(y => y.id === id) || {};
      const kinds = a === 'd-file' ? [...(x.docs && x.docs.length ? x.docs : ['id']), ...(x.chkAt ? ['check'] : [])] : [];
      const [pv, ...ph] = await Promise.all([st.get('private', id).catch(() => null), ...kinds.map(k => st.get('ids/' + id + '/photos', k).catch(() => null))]);
      S.open = { id, priv: pv, chkAt: x.chkAt, photos: kinds.map((k, i) => [k, ph[i] && ph[i].img]) }; render(); return;
    }
    if (a === 'd-del') { S.confirm = null; const x = S.allPros.find(y => y.id === id) || {}; await Promise.all([st.del('pros', id), ...(x.docs || ['id']).map(k => st.del('ids/' + id + '/photos', k))]).catch(() => {}); }
    if (a === 'r-del') { S.confirm = null; await st.del('restos', id).catch(() => {}); }
    if (a === 'csv') {
      const rows = [['date', 'service', 'client', 'telephone_client', 'prestataire', 'restaurant', 'depart', 'arrivee', 'total_usd', 'repas_usd', 'livraison_usd', 'commission_usd', 'note']]
        .concat(periodOrders().map(o => [new Date(o.doneAt || o.createdAt).toISOString(), o.service, o.cname, cph(o), o.pname, o.rname || '', nm(o.from), nm(o.to), (+o.total || 0).toFixed(2), (+o.sub || 0).toFixed(2), (+o.fee || 0).toFixed(2), commOf(o).toFixed(2), o.rating || '']));
      const csv = '﻿' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
      const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), l = document.createElement('a');
      l.href = u; l.download = `speed-comptabilite-${S.f.per}.csv`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); return;
    }
    // équipe (propriétaire seulement)
    if (a.startsWith('t-') && !isOwner()) return;
    if (a === 't-gen') { const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#%'; const r = crypto.getRandomValues(new Uint32Array(14)); $('#tpw').value = [...r].map(x => c[x % c.length]).join(''); return; }
    const perms = pid => Object.fromEntries(PERMS.map(p => [p, !!(document.querySelector(`[data-perm="${p}"][data-pid="${pid}"]`) || {}).checked]));
    if (a === 't-save') { if (await ctx.put('admins', id, { perms: perms(id) }, true)) { delete S.edit[id]; S.msg = t('team_saved'); } }
    if (a === 't-act') { const x = S.admins.find(y => y.id === id); await ctx.put('admins', id, { active: x && x.active === false }, true); }
    if (a === 't-del') { S.confirm = null; await st.del('admins', id).catch(() => {}); }
    if (a === 't-new') {
      const name = $('#tnm').value.trim(), email = $('#tem').value.trim().toLowerCase(), pw = $('#tpw').value, job = $('#tjob').value, err = $('#terr');
      if (!name) { err.textContent = t('team_errName'); $('#tnm').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = t('team_errEmail'); return; }
      if (pw.length < 10) { err.textContent = t('team_errPw'); return; }
      b.disabled = true; err.textContent = '';
      try {
        const uid = await st.createUser(email, pw);
        await st.put('admins', uid, { role: 'staff', name, email, job, perms: perms('new'), active: true, createdAt: Date.now() });
        S.msg = t('team_created', email, pw); delete S.edit.new; ['tnm', 'tem', 'tpw'].forEach(i => $('#' + i).value = ''); $$('[data-pid="new"]').forEach(c => c.checked = false);
      } catch (x) {
        console.warn(x); const c = (x && x.code) || '';
        err.textContent = c === 'auth/email-already-in-use' ? t('team_errExists') : c === 'auth/weak-password' ? t('team_errPw') : c === 'auth/invalid-email' ? t('team_errEmail')
          : c === 'auth/operation-not-allowed' ? t('team_errProvider') : c === 'permission-denied' ? t('team_errRules') : t('refused') + (c ? ' (' + c + ')' : '');
      }
      finally { b.disabled = false; }
    }
    render();
  });

  // ---------- données ----------
  function watch(st) {
    if (!st.isAdmin) return;
    if (can('drivers')) st.watch('pros', [], d => { S.allPros = d.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); ctx.rerender(); });
    if (can('clients') || can('drivers') || can('restos')) st.watch('private', [], d => { S.privs = d; ctx.rerender(); });
    if (can('finance')) { st.watch('vouchers', [], d => { S.vch = d; ctx.rerender(); }); st.watch('wd', [], d => { S.wds = d.sort((a, b) => b.at - a.at); ctx.rerender(); }); st.watch('wallets', [], d => { S.wals = d; ctx.rerender(); }); st.watch('buyreq', [], d => { S.buys = d.sort((a, b) => b.at - a.at); ctx.rerender(); }); }
    if (can('drivers')) st.watch('fleets', [], d => { S.fleets = d; ctx.rerender(); });
    st.watch('alerts', [], d => { S.alerts = d; ctx.rerender(); });
    if (can('drivers') || can('restos')) st.watch('chreq', [], d => { S.reqs = d; ctx.rerender(); });
    if (isOwner()) st.watch('admins', [], d => { S.admins = d; ctx.rerender(); });
  }
  // chauffeurs et restaurants (pour les relevés hebdomadaires)
  function people() {
    const pr = (S.allPros.length ? S.allPros : ctx.pros()).map(p => { const x = priv(p.id).pro || {}; return { id: p.id, role: 'pro', name: p.name || ((x.fn || '') + ' ' + (x.ln || '')).trim(), phone: x.ph || '' }; });
    const rs = ctx.restos().filter(r => !String(r.id).startsWith('sample')).map(r => ({ id: r.id, role: 'resto', name: r.name || '', phone: r.phone || (priv(r.id).resto || {}).ph || '' }));
    return [...pr, ...rs];
  }
  return { render, watch, can, isOwner, people };
}
