// Speed — messagerie interne client ↔ prestataire (une discussion par commande et par prestataire)
// Les numéros de téléphone et e-mails sont masqués tant que la demande n'est pas acceptée par ce prestataire.
// Firestore : chats/{commande_prestataire} { oid, cid, pid, at, last, by, rc, rp } et chats/{id}/msgs/{id} { from, txt, at }

export const maskContacts = s => String(s || '')
  .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '•••')
  .replace(/(?:\+|00)?[\d٠-٩][\d٠-٩\s().\-]{5,}[\d٠-٩]/g, '•••');

export function initChat(ctx) {
  // ctx : { store(), uid(), t, esc, avImg, order(id), onChange() }
  const chats = {}; let cur = null, stop = null, msgs = [], box = null;
  // discussion client ↔ prestataire : « commande_prestataire » ; restaurant ↔ livreur : « commande_prestataire_r »
  const key = (oid, pid, r) => oid + '_' + pid + (r ? '_r' : '');
  const accepted = (o, pid) => !!o && o.pid === pid && o.status >= 1;

  function watch() {
    const st = ctx.store(), u = ctx.uid();
    const set = d => { d.forEach(c => { chats[c.id] = c; }); ctx.onChange(); if (cur) markRead(); };
    st.watch('chats', [['cid', '==', u]], set);
    st.watch('chats', [['pid', '==', u]], set);
  }
  function unread(oid, pid, r) {
    const c = chats[key(oid, pid, r)], u = ctx.uid(); if (!c || !c.by || c.by === u) return false;
    return (c.at || 0) > (c[u === c.cid ? 'rc' : 'rp'] || 0);
  }
  const anyUnread = () => Object.values(chats).some(c => unread(c.oid, c.pid, c.id.endsWith('_r')));

  function markRead() {
    if (!cur) return; const c = chats[cur.k]; if (!c || !unread(c.oid, c.pid, cur.r)) return;
    const f = ctx.uid() === c.cid ? 'rc' : 'rp'; c[f] = Date.now();
    ctx.store().put('chats', cur.k, { [f]: c[f] }, true).catch(() => {});
  }
  function draw() {
    if (!box) return;
    const { t, esc } = ctx, u = ctx.uid(), o = ctx.order(cur.o.id) || cur.o, ok = accepted(o, cur.pid);
    box.querySelector('.chatnote').hidden = ok;
    const l = box.querySelector('.chatl');
    l.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.from === u ? 'me' : ''}">${esc(ok ? m.txt : maskContacts(m.txt))}<small>${new Date(m.at || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')
      : `<div class="empty">${esc(t('chatEmpty'))}</div>`;
    l.scrollTop = l.scrollHeight;
  }
  async function send() {
    const inp = box.querySelector('input'); let txt = inp.value.trim().slice(0, 500); if (!txt) return;
    const o = ctx.order(cur.o.id) || cur.o; if (!accepted(o, cur.pid)) txt = maskContacts(txt);
    inp.value = ''; const st = ctx.store(), now = Date.now(), u = ctx.uid();
    try {
      await st.put('chats/' + cur.k + '/msgs', 'm' + now.toString(36) + Math.random().toString(36).slice(2, 6), { from: u, txt, at: now });
      await st.put('chats', cur.k, { at: now, last: txt.slice(0, 80), by: u, [u === cur.cid ? 'rc' : 'rp']: now }, true);
    } catch (e) { console.warn(e); inp.value = txt; }
  }
  function close() { if (stop) stop(); stop = null; if (box) box.remove(); box = null; cur = null; msgs = []; ctx.onChange(); }

  async function open({ o, pid, name, av, r }) {
    close();
    const st = ctx.store(), { t, esc } = ctx, k = key(o.id, pid, r), cid = r ? o.rid : o.cid;
    cur = { o, pid, k, r: !!r, cid };
    box = document.createElement('div'); box.className = 'chatm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = `<div class="chatin"><div class="chath">${ctx.avImg(av, name)}<b>${esc(name || '')}</b><button type="button" class="chatx" aria-label="${esc(t('closeCam'))}">✕</button></div>
      <div class="note chatnote">${esc(t('chatNote'))}</div><div class="chatl" aria-live="polite"></div>
      <form class="chatf"><input maxlength="500" placeholder="${esc(t('chatPh'))}" aria-label="${esc(t('chatPh'))}" autocomplete="off"><button class="pri">${esc(t('chatSend'))}</button></form></div>`;
    document.body.append(box);
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.chatx')) close(); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(); });
    draw();
    if (!chats[k]) {
      const d = { oid: o.id, cid, pid, at: 0, last: '', by: '' };
      try { await st.put('chats', k, d); chats[k] = { id: k, ...d }; } catch (e) { console.warn(e); }
    }
    if (!cur || cur.k !== k) return;
    stop = st.watch('chats/' + k + '/msgs', [], d => { msgs = d.sort((a, b) => (a.at || 0) - (b.at || 0)); draw(); markRead(); });
    markRead();
    box.querySelector('input').focus();
  }
  return { watch, open, unread, anyUnread, refresh: () => cur && draw() };
}
