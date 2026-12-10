// Speed Admin › Contenus d'aide : guide de première ouverture, conseils de première commande, messages d'état
// et questions fréquentes (aussi utilisées par l'assistant automatique), en arabe, anglais et français, sans toucher au code.
import { HELP_DEFAULT } from './guide.js?v=__V__';
const clone = o => JSON.parse(JSON.stringify(o));
const TX = {
  fr: { how: 'Les textes sont visibles tout de suite dans Speed Go après « Enregistrer ». Écrivez court et simple : une idée par phrase.', tour: 'Guide de première ouverture', tips: 'Conseils pendant la première commande', st: 'Messages d’état de la commande', faq: 'Questions fréquentes (et assistant automatique)', ic: 'Icône', q: 'Question', a: 'Réponse', k: 'Mots que les clients peuvent écrire (séparés par des espaces)', add: '+ Ajouter', del: 'Supprimer', up: '↑', save: 'Enregistrer', reset: 'Rétablir les textes d’origine', resetQ: 'Remplacer tous les textes par ceux d’origine ?', saved: '✓ Enregistré : visible dans Speed Go', ro: 'Lecture seule : vous n’avez pas le droit de modifier ces contenus.', unsaved: 'Modifications non enregistrées', slide: n => `Écran ${n}`,
    tipN: { svc: '1. Choisir le service', resto: '2. Choisir un restaurant', menu: '3. Ajouter des plats', cart: '4. Ouvrir le panier', confirm: '5. Confirmer (adresse, prix, paiement)', addr: 'Taxi / livraison : adresse et confirmation', wait: 'Après l’envoi' },
    stN: { search: 'Recherche d’un chauffeur', rnew: 'Envoyée au restaurant', prep: 'En préparation', ready: 'Prête au restaurant', acc: 'Chauffeur trouvé', way: 'En route vers le client', done: 'Livrée', cancel: 'Annulée', rejected: 'Refusée par le restaurant' } },
  ar: { how: 'تظهر النصوص فوراً في Speed Go بعد «حفظ». اكتب باختصار وببساطة: فكرة واحدة في كل جملة.', tour: 'دليل أول فتح', tips: 'نصائح أثناء الطلب الأول', st: 'رسائل حالة الطلب', faq: 'الأسئلة المتكررة (والمساعد الآلي)', ic: 'الأيقونة', q: 'السؤال', a: 'الجواب', k: 'كلمات قد يكتبها الزبائن (مفصولة بمسافات)', add: '+ إضافة', del: 'حذف', up: '↑', save: 'حفظ', reset: 'استعادة النصوص الأصلية', resetQ: 'استبدال كل النصوص بالنصوص الأصلية؟', saved: '✓ تم الحفظ: ظاهر في Speed Go', ro: 'قراءة فقط: لا تملك صلاحية تعديل هذه المحتويات.', unsaved: 'تعديلات غير محفوظة', slide: n => `الشاشة ${n}`,
    tipN: { svc: '1. اختيار الخدمة', resto: '2. اختيار مطعم', menu: '3. إضافة الأطباق', cart: '4. فتح السلة', confirm: '5. التأكيد (العنوان، السعر، الدفع)', addr: 'تكسي / توصيل: العنوان والتأكيد', wait: 'بعد الإرسال' },
    stN: { search: 'البحث عن سائق', rnew: 'أُرسل إلى المطعم', prep: 'قيد التحضير', ready: 'جاهز في المطعم', acc: 'تم إيجاد سائق', way: 'في الطريق إلى الزبون', done: 'تم التوصيل', cancel: 'أُلغي', rejected: 'رفضه المطعم' } },
  en: { how: 'Texts appear in Speed Go right after “Save”. Keep it short and simple: one idea per sentence.', tour: 'First-launch guide', tips: 'Tips during the first order', st: 'Order status messages', faq: 'FAQ (also used by the assistant)', ic: 'Icon', q: 'Question', a: 'Answer', k: 'Words customers may type (space separated)', add: '+ Add', del: 'Delete', up: '↑', save: 'Save', reset: 'Restore original texts', resetQ: 'Replace all texts with the original ones?', saved: '✓ Saved: visible in Speed Go', ro: 'Read only: you cannot edit these contents.', unsaved: 'Unsaved changes', slide: n => `Screen ${n}`,
    tipN: { svc: '1. Choose the service', resto: '2. Choose a restaurant', menu: '3. Add dishes', cart: '4. Open the cart', confirm: '5. Confirm (address, price, payment)', addr: 'Taxi / delivery: address and confirm', wait: 'After sending' },
    stN: { search: 'Looking for a driver', rnew: 'Sent to the restaurant', prep: 'Being prepared', ready: 'Ready at the restaurant', acc: 'Driver found', way: 'On the way to the client', done: 'Delivered', cancel: 'Cancelled', rejected: 'Refused by the restaurant' } } };
const LG = [['ar', 'العربية'], ['en', 'English'], ['fr', 'Français']];

export function initHelpAdmin(ctx) {
  // ctx : { esc, lang(), conf() (documents config), canEdit(), put(c, id, data, merge), rerender() }
  const esc = ctx.esc, T = k => (TX[ctx.lang()] || TX.fr)[k];
  let D = null, dirty = false, msg = '';
  const base = () => { const h = (ctx.conf() || {}).help; return clone({ tour: h && h.tour && h.tour.length ? h.tour : HELP_DEFAULT.tour, tips: { ...HELP_DEFAULT.tips, ...((h && h.tips) || {}) }, st: { ...HELP_DEFAULT.st, ...((h && h.st) || {}) }, faq: h && h.faq && h.faq.length ? h.faq : HELP_DEFAULT.faq }); };
  const get = (o, p) => p.split('.').reduce((x, k) => x == null ? x : x[k], o);
  const set = (o, p, v) => { const k = p.split('.'); const last = k.pop(); const t = k.reduce((x, y) => (x[y] = x[y] ?? {}), o); t[last] = v; };
  const ro = () => !ctx.canEdit();
  const area = (p, rows = 2) => LG.map(([l, n]) => `<label class="hpl"><span>${n}</span><textarea data-hp="${p}.${l}" rows="${rows}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" maxlength="600" ${ro() ? 'readonly' : ''}>${esc(get(D, p + '.' + l) || '')}</textarea></label>`).join('');
  const icon = p => `<label class="hpi"><span>${esc(T('ic'))}</span><input data-hp="${p}.ic" maxlength="4" value="${esc(get(D, p + '.ic') || '')}" ${ro() ? 'readonly' : ''}></label>`;
  function html() {
    if (!D || !dirty) D = base();
    const del = (k, i) => ro() ? '' : `<button type="button" class="danger" data-hpa="del" data-k="${k}" data-i="${i}">${esc(T('del'))}</button>`;
    return `<p class="note">${esc(T('how'))}</p>${ro() ? `<p class="note err">${esc(T('ro'))}</p>` : ''}
      <div class="acts hpbar">${ro() ? '' : `<button class="pri" data-hpa="save">${esc(T('save'))}</button><button data-hpa="reset">${esc(T('reset'))}</button>`}<span class="note" id="hpmsg">${esc(dirty ? T('unsaved') : msg)}</span></div>
      <details class="apanel" open><summary><h3>📱 ${esc(T('tour'))} (${D.tour.length})</h3></summary>${D.tour.map((s, i) => `<div class="card hpc"><b>${esc(T('slide')(i + 1))}</b>${icon('tour.' + i)}${area('tour.' + i, 3)}<div class="acts">${del('tour', i)}</div></div>`).join('')}${ro() ? '' : `<button data-hpa="add" data-k="tour">${esc(T('add'))}</button>`}</details>
      <details class="apanel"><summary><h3>🧭 ${esc(T('tips'))}</h3></summary>${Object.keys(HELP_DEFAULT.tips).map(k => `<div class="card hpc"><b>${esc(T('tipN')[k] || k)}</b>${area('tips.' + k)}</div>`).join('')}</details>
      <details class="apanel"><summary><h3>🔔 ${esc(T('st'))}</h3></summary>${Object.keys(HELP_DEFAULT.st).map(k => `<div class="card hpc"><b>${esc(T('stN')[k] || k)}</b>${icon('st.' + k)}${area('st.' + k)}</div>`).join('')}</details>
      <details class="apanel"><summary><h3>❓ ${esc(T('faq'))} (${D.faq.length})</h3></summary>${D.faq.map((f, i) => `<div class="card hpc"><b>${esc(T('q'))} ${i + 1}</b>${area('faq.' + i + '.q', 1)}<b>${esc(T('a'))}</b>${area('faq.' + i + '.a', 3)}<label class="hpl"><span>${esc(T('k'))}</span><input data-hp="faq.${i}.k" maxlength="300" value="${esc(f.k || '')}" ${ro() ? 'readonly' : ''}></label><div class="acts">${del('faq', i)}</div></div>`).join('')}${ro() ? '' : `<button data-hpa="add" data-k="faq">${esc(T('add'))}</button>`}</details>`;
  }
  document.addEventListener('input', e => { const x = e.target.closest('#as-help [data-hp]'); if (!x || ro()) return; set(D, x.dataset.hp, x.value); if (!dirty) { dirty = true; const m = document.getElementById('hpmsg'); if (m) m.textContent = T('unsaved'); } });
  document.addEventListener('click', async e => {
    const b = e.target.closest('#as-help [data-hpa]'); if (!b || ro()) return; const a = b.dataset.hpa;
    if (a === 'add') { const k = b.dataset.k; if (k === 'tour') D.tour.push({ ic: '💡', ar: '', en: '', fr: '' }); else D.faq.push({ id: 'f' + Date.now().toString(36), k: '', q: { ar: '', en: '', fr: '' }, a: { ar: '', en: '', fr: '' } }); dirty = true; ctx.rerender(); }
    else if (a === 'del') { D[b.dataset.k].splice(+b.dataset.i, 1); dirty = true; ctx.rerender(); }
    else if (a === 'reset') { if (!confirm(T('resetQ'))) return; D = clone(HELP_DEFAULT); dirty = true; ctx.rerender(); }
    else if (a === 'save') {
      // nettoyage : écrans et questions vides retirés, identifiants des questions gardés (liens « en savoir plus »)
      const out = { tour: D.tour.filter(s => (s.ar || s.en || s.fr || '').trim()), tips: D.tips, st: D.st, faq: D.faq.filter(f => ((f.q || {}).ar || (f.q || {}).en || '').trim()).map((f, i) => ({ ...f, id: f.id || 'f' + i })), upd: Date.now() };
      b.disabled = true;
      try { await ctx.put('config', 'help', out, false); dirty = false; msg = T('saved'); } catch (x) { msg = String(x.message || x); }
      b.disabled = false; ctx.rerender();
    }
  });
  return { html };
}
