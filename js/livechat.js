// Speed Support — messagerie instantanée interne (Live Chat), côté utilisateur : Speed Go, Driver, Store, Fleet et Pro.
// Temps réel (Firestore) : messages, photos, documents, messages vocaux, « lu », « en train d'écrire », historique, notifications.
// L'assistant automatique répond d'abord aux questions simples ; « التحدث مع موظف الدعم » transmet toute la conversation
// et les informations de la commande à un employé. Hors connexion : les messages partent automatiquement au retour du réseau.
// Données : sup/{id} (conversation), sup/{id}/m (messages), sup/{id}/f (pièces jointes) — chacun ne voit que ses conversations.
const UI = {
  ar: { title: 'دعم Speed', bot: 'المساعد الآلي', wait: 'بانتظار موظف الدعم…', agent: n => `${n} من فريق الدعم`, human: 'التحدث مع موظف الدعم', ph: 'اكتب رسالتك…', send: 'إرسال', hist: 'محادثاتي', newC: 'محادثة جديدة', typing: 'موظف الدعم عم يكتب…', read: 'مقروءة', sent: 'أُرسلت', ord: n => `طلب رقم ${n}`, hello: 'أهلين! أنا مساعد Speed 🤖 كيف فيني ساعدك؟ إذا بدك تحكي مع موظف، اضغط «التحدث مع موظف الدعم».', helloO: n => `أهلين! وصلتنا رسالتك عن الطلب رقم ${n}. اكتب شو المشكلة، وموظف من Speed رح يرد عليك هون.`, toHuman: 'تمام، حوّلنا المحادثة لموظف من فريق الدعم مع كل التفاصيل. رح يرد عليك هون بأسرع وقت 🙏', dunno: 'ما قدرت افهم عليك منيح 🙏 عم حوّلك لموظف من فريق الدعم.', closed: 'انتهت المحادثة. اكتب رسالة لتفتحها من جديد.', photo: '📷 صورة', doc: '📄 ملف', voice: '🎤 رسالة صوتية', rec: 'جارٍ التسجيل… اضغط للإرسال', big: 'الملف كبير جداً (الحد 650 كيلوبايت).', micNo: 'ما في إذن للميكروفون.', none: 'ما في محادثات بعد.', newMsg: 'رسالة جديدة من دعم Speed', back: 'رجوع', offline: 'غير متصل: رح تنبعت رسالتك لما يرجع الانترنت.', att: 'إرفاق', you: 'أنت', team: 'فريق Speed' },
  en: { title: 'Speed Support', bot: 'Automatic assistant', wait: 'Waiting for a support agent…', agent: n => `${n} from the support team`, human: 'Talk to a support agent', ph: 'Type your message…', send: 'Send', hist: 'My conversations', newC: 'New conversation', typing: 'The support agent is typing…', read: 'Read', sent: 'Sent', ord: n => `Order #${n}`, hello: 'Hi! I am the Speed assistant 🤖 How can I help? To talk to a person, tap “Talk to a support agent”.', helloO: n => `Hi! We received your message about order #${n}. Tell us the problem and a Speed agent will answer here.`, toHuman: 'OK, the conversation and all details were passed to a support agent. They will answer here very soon 🙏', dunno: 'Sorry, I did not understand 🙏 I am passing you to a support agent.', closed: 'This conversation is closed. Write a message to reopen it.', photo: '📷 Photo', doc: '📄 File', voice: '🎤 Voice message', rec: 'Recording… tap to send', big: 'File too large (650 KB max).', micNo: 'No microphone permission.', none: 'No conversation yet.', newMsg: 'New message from Speed Support', back: 'Back', offline: 'Offline: your message will be sent when the connection is back.', att: 'Attach', you: 'You', team: 'Speed team' },
  fr: { title: 'Speed Support', bot: 'Assistant automatique', wait: 'En attente d’un employé…', agent: n => `${n}, équipe d’assistance`, human: 'Parler à un employé du support', ph: 'Écrivez votre message…', send: 'Envoyer', hist: 'Mes conversations', newC: 'Nouvelle conversation', typing: 'L’employé écrit…', read: 'Lu', sent: 'Envoyé', ord: n => `Commande n° ${n}`, hello: 'Bonjour ! Je suis l’assistant Speed 🤖 Comment puis-je vous aider ? Pour parler à une personne, touchez « Parler à un employé du support ».', helloO: n => `Bonjour ! Nous avons reçu votre message sur la commande n° ${n}. Décrivez le problème, un employé Speed vous répond ici.`, toHuman: 'C’est noté : la conversation et tous les détails ont été transmis à un employé. Il vous répond ici très vite 🙏', dunno: 'Je n’ai pas bien compris 🙏 Je vous passe un employé du support.', closed: 'Conversation terminée. Écrivez un message pour la rouvrir.', photo: '📷 Photo', doc: '📄 Fichier', voice: '🎤 Message vocal', rec: 'Enregistrement… touchez pour envoyer', big: 'Fichier trop lourd (650 Ko au maximum).', micNo: 'Micro non autorisé.', none: 'Aucune conversation.', newMsg: 'Nouveau message de Speed Support', back: 'Retour', offline: 'Hors connexion : le message partira au retour du réseau.', att: 'Joindre', you: 'Vous', team: 'Équipe Speed' } };
const esc0 = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const MAXF = 650 * 1024;

// photo : réduite à 1280 px, JPEG ; garantit moins de 650 Ko
export async function shrinkImage(file, max = 1280) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    let w = img.naturalWidth, h = img.naturalHeight, q = .72; const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    let d = c.toDataURL('image/jpeg', q); while (d.length * .75 > MAXF && q > .35) { q -= .12; d = c.toDataURL('image/jpeg', q); }
    return d;
  } finally { URL.revokeObjectURL(url); }
}
const readData = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });

export function initLiveChat(ctx) {
  // ctx : { store(), uid(), lang(), role(), name(), app(), answer(q) → { txt, human } | null, onUnread(n), toast(msg) }
  const L = () => (UI[ctx.lang()] ? ctx.lang() : 'ar'), U = k => UI[L()][k], esc = esc0;
  let convs = [], stopC = null, cur = null, msgs = [], stopM = null, view = 'chat', files = {}, rec = null, lastTyping = 0, unread = 0, seenCA = {};
  const st = () => ctx.store();
  const conv = () => cur && convs.find(c => c.id === cur.id) || (cur && cur.doc) || null;

  // ----- conversations de l'utilisateur (une seule écoute, légère : pas les messages) -----
  function watch() {
    if (stopC || !st() || !ctx.uid()) return;
    stopC = st().watch('sup', [['uid', '==', ctx.uid()]], d => {
      convs = (d || []).sort((a, b) => (b.upd || b.at || 0) - (a.upd || a.at || 0));
      // nouveaux messages de l'équipe : notification si la conversation n'est pas ouverte à l'écran
      let n = 0; convs.forEach(c => { const u = Math.max(0, (c.cA || 0) - (c.rU || 0)); n += u; const was = seenCA[c.id]; seenCA[c.id] = c.cA || 0;
        if (was != null && (c.cA || 0) > was && !(isOpen() && cur && cur.id === c.id && !document.hidden)) alertNew(c); });
      unread = n; ctx.onUnread && ctx.onUnread(n);
      if (isOpen()) { if (cur && cur.id) markRead(); draw(); }
    });
  }
  function alertNew(c) {
    const t = (c.last && c.last.txt) || U('newMsg');
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
    ctx.toast && ctx.toast('💬 ' + U('title') + ' : ' + t.slice(0, 80));
    try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(U('newMsg'), { body: t.slice(0, 120), tag: 'sup' + c.id, icon: 'icons/icon-192.png' })).catch(() => {}); else new Notification(U('newMsg'), { body: t.slice(0, 120), tag: 'sup' + c.id }); } } catch (e) {}
    if (ctx.nativeAlert) ctx.nativeAlert(U('newMsg'), t.slice(0, 120));
  }
  const isOpen = () => !!document.getElementById('lchat');

  // ----- ouvrir : depuis une commande (numéro et infos joints automatiquement), le bouton d'aide ou l'historique -----
  async function open(o = {}) {
    watch();
    const ex = o.id ? convs.find(c => c.id === o.id) : o.oid ? convs.find(c => c.oid === o.oid && c.st !== 'closed') : convs.find(c => !c.oid && c.st !== 'closed');
    cur = ex ? { id: ex.id } : { id: null, oid: o.oid || '', ono: o.ono || '', human: !!o.human || !!o.oid, transcript: o.transcript || [] };
    view = 'chat'; listen(); draw();
    if (!ex && (o.human || o.oid)) await create(o.human ? 'wait' : 'wait');
    if (o.human && ex && ex.st === 'bot') await toHuman();
    if (o.text) await send(o.text);
    setTimeout(() => { const i = document.getElementById('lcin'); if (i) i.focus(); }, 50);
  }
  async function create(stt) {
    const tr = (cur && cur.transcript) || [], now = Date.now(), id = nid('s'), c = { uid: ctx.uid(), role: ctx.role(), name: ctx.name() || '', oid: cur.oid || '', ono: cur.ono || '', st: stt, at: now, upd: now, last: { txt: '', by: 'bot', at: now }, cU: 0, cA: 0, rU: 0, rA: 0, tU: 0, pri: cur.oid ? 'h' : 'n', app: ctx.app() };
    await st().put('sup', id, c); cur = { id, doc: { id, ...c } };
    // l'assistant accueille ; si on vient de l'aide, l'échange avec l'assistant est joint pour l'employé
    const greet = cur.doc.oid ? U('helloO')(cur.doc.ono || '') : U('hello');
    await addMsg({ by: 'bot', txt: greet });
    for (const m of tr.slice(-8)) await addMsg({ by: m.me ? 'u' : 'bot', txt: String(m.t || '').slice(0, 2000), q: 1 });
    if (stt === 'wait') await addMsg({ by: 'sys', txt: U('toHuman') });
    listen(); draw();
  }
  function listen() {
    if (stopM) { stopM(); stopM = null; } msgs = [];
    if (!cur || !cur.id) return;
    const id = cur.id;
    stopM = st().watch('sup/' + id + '/m', [], d => { if (!cur || cur.id !== id) return; msgs = (d || []).sort((a, b) => (a.at || 0) - (b.at || 0)); markRead(); draw(); }, 500);
  }
  async function addMsg(m) { const now = Date.now(); m = { at: now, txt: '', ...m }; msgs.push({ id: 'tmp', ...m }); draw(); await st().put('sup/' + cur.id + '/m', nid('m'), m).catch(e => console.warn(e)); return m; }
  async function bumpConv(extra) { const c = conv() || {}; await st().put('sup', cur.id, { upd: Date.now(), ...extra }, true).catch(e => console.warn(e)); return c; }
  function markRead() { const c = conv(); if (!c || !isOpen()) return; if ((c.rU || 0) < (c.cA || 0) || !c.rUt || (c.last && c.last.by === 'a' && c.last.at > (c.rUt || 0))) st().put('sup', c.id, { rU: c.cA || 0, rUt: Date.now() }, true).catch(() => {}); }

  // ----- envoyer -----
  async function send(txt, att) {
    txt = String(txt || '').trim().slice(0, 2000); if (!txt && !att) return;
    if (!cur.id) await create('bot');
    let c = conv() || {};
    if (c.st === 'closed') { await bumpConv({ st: 'wait' }); c = { ...c, st: 'wait' }; }
    const m = await addMsg({ by: 'u', txt, ...(att ? { att } : {}) });
    await bumpConv({ last: { txt: txt || (att ? U(att.kind === 'img' ? 'photo' : att.kind === 'voice' ? 'voice' : 'doc') : ''), by: 'u', at: m.at }, cU: (c.cU || 0) + 1, tU: 0 });
    if ((c.st || 'bot') !== 'bot' && ctx.push) ctx.push(cur.id);
    // l'assistant automatique répond tant qu'aucun employé n'a été demandé
    if ((c.st || 'bot') === 'bot' && txt) {
      const r = ctx.answer ? ctx.answer(txt) : null;
      if (r && r.human) await toHuman();
      else if (r) await addMsg({ by: 'bot', txt: r.txt });
      // pas compris : transfert automatique à un employé (avec toute la conversation)
      else { await addMsg({ by: 'bot', txt: U('dunno') }); await toHuman(); }
    }
  }
  async function toHuman() {
    if (!cur.id) { cur.human = true; await create('wait'); return; }
    await bumpConv({ st: 'wait', last: { txt: U('toHuman'), by: 'u', at: Date.now() } }); await addMsg({ by: 'sys', txt: U('toHuman') }); if (ctx.push) ctx.push(cur.id);
  }
  async function attach(file, kind) {
    if (!file) return;
    try {
      let data, mime = file.type || 'application/octet-stream';
      if (kind === 'img' && /^image\//.test(mime)) { data = await shrinkImage(file); mime = 'image/jpeg'; }
      else { if (file.size > MAXF) { ctx.toast && ctx.toast(U('big')); return; } data = await readData(file); }
      if (!cur.id) await create('bot');
      const fid = nid('f'), now = Date.now();
      await st().put('sup/' + cur.id + '/f', fid, { data, mime, name: String(file.name || kind).slice(0, 80), size: Math.round(data.length * .75), by: 'u', at: now });
      files[fid] = data;
      await send('', { fid, kind: kind === 'img' ? 'img' : kind === 'voice' ? 'voice' : 'doc', name: String(file.name || '').slice(0, 80), size: file.size || 0, dur: file.dur || 0 });
    } catch (e) { console.warn(e); ctx.toast && ctx.toast(String(e.message || e)); }
  }
  // message vocal (60 s au plus) : un appui pour commencer, un appui pour envoyer
  async function voice() {
    if (rec) { rec.stop(); return; }
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { ctx.toast && ctx.toast(U('micNo')); return; }
    const mt = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(x => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    const r = new MediaRecorder(s, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : {}), parts = [], t0 = Date.now();
    r.ondataavailable = e => e.data && parts.push(e.data);
    r.onstop = async () => { s.getTracks().forEach(x => x.stop()); rec = null; draw(); const b = new Blob(parts, { type: r.mimeType || 'audio/webm' }); b.name = 'voice.' + ((r.mimeType || '').includes('mp4') ? 'm4a' : 'webm'); b.dur = Math.round((Date.now() - t0) / 1000); if (b.size > 300) await attach(b, 'voice'); };
    rec = r; r.start(); setTimeout(() => { if (rec === r) r.stop(); }, 60000); draw();
  }
  function typing() { const now = Date.now(); if (cur && cur.id && now - lastTyping > 3000) { lastTyping = now; st().put('sup', cur.id, { tU: now }, true).catch(() => {}); } }

  // ----- affichage -----
  const fmt = t => new Date(t).toLocaleTimeString(L() === 'ar' ? 'ar-SY' : L(), { hour: '2-digit', minute: '2-digit' });
  function attHtml(m) {
    const a = m.att; if (!a) return ''; const d = files[a.fid];
    if (!d && a.fid && !files['_' + a.fid]) { files['_' + a.fid] = 1; st().get('sup/' + cur.id + '/f', a.fid).then(x => { if (x) { files[a.fid] = x.data; draw(); } }).catch(() => {}); }
    if (a.kind === 'img') return d ? `<img class="lcimg" src="${esc(d)}" alt="${esc(U('photo'))}" loading="lazy">` : `<div class="lcload">${esc(U('photo'))}…</div>`;
    if (a.kind === 'voice') return d ? `<audio controls preload="none" src="${esc(d)}"></audio>` : `<div class="lcload">${esc(U('voice'))}…</div>`;
    return d ? `<a class="lcdoc" href="${esc(d)}" download="${esc(a.name || 'speed')}">📄 ${esc(a.name || U('doc'))}</a>` : `<div class="lcload">${esc(U('doc'))}…</div>`;
  }
  function draw() {
    if (!cur && view !== 'list') return;
    let o = document.getElementById('lchat');
    if (!o) { o = document.createElement('div'); o.id = 'lchat'; o.className = 'lchat'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); }
    o.dir = L() === 'ar' ? 'rtl' : 'ltr';
    if (view === 'list') {
      o.innerHTML = `<div class="lchead"><button type="button" class="lcx" data-lc="close" aria-label="${esc(U('back'))}">←</button><b>${esc(U('hist'))}</b><button type="button" class="lcnew" data-lc="new">＋ ${esc(U('newC'))}</button></div>
        <div class="lclist">${convs.length ? convs.map(c => { const n = Math.max(0, (c.cA || 0) - (c.rU || 0)); return `<button type="button" class="lcitem" data-lc="pick" data-id="${esc(c.id)}"><b>${c.ono ? esc(U('ord')(c.ono)) : esc(U('title'))}</b><span class="note">${esc(((c.last || {}).txt || '').slice(0, 70))}</span><small>${esc(new Date(c.upd || c.at).toLocaleString())}</small>${n ? `<i class="lcbadge">${n}</i>` : ''}</button>`; }).join('') : `<p class="note">${esc(U('none'))}</p>`}</div>`;
      return;
    }
    const c = conv() || { st: cur.human ? 'wait' : 'bot', oid: cur.oid, ono: cur.ono }, ag = c.aname || '', now = Date.now();
    const status = c.st === 'open' && ag ? U('agent')(ag) : c.st === 'wait' || c.st === 'open' ? U('wait') : c.st === 'closed' ? '' : U('bot');
    const greet = !cur.id ? [{ by: 'bot', txt: cur.oid ? U('helloO')(cur.ono || '') : U('hello'), at: now }] : [];
    const list = [...greet, ...msgs], rAt = c.rAt || 0;
    const keep = (document.getElementById('lcin') || {}).value || '';
    o.innerHTML = `<div class="lchead"><button type="button" class="lcx" data-lc="close" aria-label="${esc(U('back'))}">←</button>
      <div class="lcti"><b>${esc(U('title'))}</b><small>${esc(status)}${c.ono ? ' · ' + esc(U('ord')(c.ono)) : ''}</small></div>
      <button type="button" class="lch" data-lc="hist" aria-label="${esc(U('hist'))}">☰</button></div>
      ${c.st === 'bot' ? `<button type="button" class="lchuman" data-lc="human">🙋 ${esc(U('human'))}</button>` : ''}
      <div class="lcmsgs" id="lcmsgs">${list.map(m => m.by === 'sys' ? `<div class="lcsys">${esc(m.txt)}</div>` : `<div class="lcm ${m.by === 'u' ? 'me' : m.by}">${m.by === 'a' ? `<small class="lcwho">${esc(m.aname || U('team'))}</small>` : m.by === 'bot' ? `<small class="lcwho">🤖 ${esc(U('bot'))}</small>` : ''}${attHtml(m)}${m.txt ? `<p>${esc(m.txt)}</p>` : ''}<small class="lct">${esc(fmt(m.at))}${m.by === 'u' && m.id !== 'tmp' ? ` <span class="lcrd ${rAt >= m.at ? 'on' : ''}" title="${esc(rAt >= m.at ? U('read') : U('sent'))}">${rAt >= m.at ? '✓✓' : '✓'}</span>` : ''}</small></div>`).join('')}
      ${c.tA && now - c.tA < 6000 ? `<div class="lctyping">${esc(U('typing'))}</div>` : ''}${c.st === 'closed' ? `<div class="lcsys">${esc(U('closed'))}</div>` : ''}</div>
      ${navigator.onLine === false ? `<div class="lcoff">${esc(U('offline'))}</div>` : ''}
      <div class="lcfoot"><label class="lcbtn" aria-label="${esc(U('photo'))}">📷<input type="file" accept="image/*" data-lcf="img" hidden></label><label class="lcbtn" aria-label="${esc(U('doc'))}">📎<input type="file" accept="application/pdf,image/*,.doc,.docx,.txt" data-lcf="doc" hidden></label>
      <button type="button" class="lcbtn ${rec ? 'rec' : ''}" data-lc="mic" aria-label="${esc(U('voice'))}">${rec ? '⏺' : '🎤'}</button>
      <textarea id="lcin" rows="1" maxlength="2000" placeholder="${esc(rec ? U('rec') : U('ph'))}">${esc(keep)}</textarea><button type="button" class="pri lcsend" data-lc="send" aria-label="${esc(U('send'))}">➤</button></div>`;
    const box = document.getElementById('lcmsgs'); if (box) box.scrollTop = box.scrollHeight;
    const f = document.activeElement; if (keep) { const i = document.getElementById('lcin'); if (i && (!f || f === document.body)) i.focus(); }
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('#lchat [data-lc]'); if (!b) return; const k = b.dataset.lc;
    if (k === 'close') { const o = document.getElementById('lchat'); if (o) o.remove(); if (stopM) { stopM(); stopM = null; } cur = null; return; }
    if (k === 'hist') { view = 'list'; draw(); return; }
    if (k === 'new') { cur = { id: null, oid: '', ono: '' }; msgs = []; view = 'chat'; if (stopM) { stopM(); stopM = null; } draw(); return; }
    if (k === 'pick') { cur = { id: b.dataset.id }; view = 'chat'; listen(); draw(); return; }
    if (k === 'human') { b.disabled = true; await toHuman(); draw(); return; }
    if (k === 'mic') { voice(); return; }
    if (k === 'send') { const i = document.getElementById('lcin'), v = i ? i.value : ''; if (i) i.value = ''; await send(v); return; }
  });
  document.addEventListener('keydown', e => { if (e.target.id === 'lcin' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = e.target.value; e.target.value = ''; send(v); } });
  document.addEventListener('input', e => { if (e.target.id === 'lcin') typing(); });
  document.addEventListener('change', e => { const f = e.target.closest('#lchat [data-lcf]'); if (f && f.files && f.files[0]) { attach(f.files[0], f.dataset.lcf); f.value = ''; } });
  window.addEventListener('online', () => { if (isOpen()) draw(); }); window.addEventListener('offline', () => { if (isOpen()) draw(); });
  setInterval(() => { if (isOpen() && cur && cur.id) { const c = conv(); if (c && c.tA && Date.now() - c.tA < 7000) draw(); } }, 2500);
  return { open, watch, unread: () => unread, convs: () => convs };
}
