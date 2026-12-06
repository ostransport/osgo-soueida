// Inscriptions : client, chauffeur/prestataire (avec pièce d'identité), restaurant (validé par l'admin)
// Données :
//   private/{uid}  { client:{fn,ln,em,ph,vil}, pro:{fn,ln,em,ph}, resto:{fn,ln,em,ph,rn,ra} }  -> visible par la personne et l'admin
//   ids/{uid}      { img: photo JPEG compressée (data URL), at }                              -> visible par la personne et l'admin
//   pros/{uid}.status et restos/{uid}.status : 'pending' | 'approved' | 'rejected'  (seul l'admin peut changer)

export const TXT = {
  fr: {
    regC: 'Créer mon compte client', regP: 'Inscription chauffeur / prestataire', regR: 'Inscription restaurant',
    introC: 'Ces informations servent au prestataire pour vous contacter.',
    introP: "Votre pièce d'identité est vérifiée par OS Go avant votre première mission. Seul l'administrateur peut la voir.",
    introR: "L'administrateur d'OS Go valide votre restaurant avant qu'il apparaisse aux clients.",
    fn: 'Prénom', ln: 'Nom', em: 'E-mail', ph: 'Téléphone', vil: 'Village / ville où vous habitez',
    idcard: "Photo de la carte d'identité", idHelp: 'Photo nette du recto, carte entière, sans reflet.',
    consent: "J'accepte que ma pièce d'identité soit conservée et vérifiée par OS Go.",
    rn: 'Nom du restaurant', ra: 'Adresse (quartier ou village)', owner: 'Responsable',
    register: "S'inscrire", errReq: 'Remplissez tous les champs.', errEm: 'Adresse e-mail invalide.', errPh: 'Numéro de téléphone invalide.',
    errId: "Ajoutez la photo de votre carte d'identité.", errConsent: "Cochez la case d'accord.", errImg: 'Photo illisible, essayez une autre image.', sending: 'Envoi…',
    pending: "Compte en cours de vérification. Vous aurez l'accès dès que OS Go l'aura validé.", rejected: 'Inscription refusée. Contactez OS Go.',
    toValidate: 'Inscriptions à valider', noPending: 'Aucune inscription en attente.', seeFile: 'Voir le dossier', approve: 'Valider', refuse: 'Refuser',
    regNeeded: 'Pour commander ou publier une demande, créez votre compte (une seule fois).', lockTitle: 'Compte en attente d’activation', lockInfo: "L'administrateur d'OS Go vérifie votre pièce d'identité. Cette page s'ouvrira automatiquement dès que votre compte sera activé.", lockRejected: "Votre inscription a été refusée. Contactez OS Go pour en savoir plus.",
    roleP: 'Chauffeur / prestataire', roleR: 'Restaurant', noId: "Pas de pièce d'identité trouvée.", restoNotOk: 'Restaurant en attente de validation par OS Go.'
  },
  ar: {
    regC: 'إنشاء حساب زبون', regP: 'تسجيل سائق / مقدّم خدمة', regR: 'تسجيل مطعم',
    introC: 'تُستخدم هذه المعلومات ليتواصل معك مقدّم الخدمة.',
    introP: 'تتحقق OS Go من هويتك قبل أول مهمة. لا يراها إلا المشرف.',
    introR: 'يتحقق مشرف OS Go من مطعمك قبل أن يظهر للزبائن.',
    fn: 'الاسم', ln: 'الكنية', em: 'البريد الإلكتروني', ph: 'الهاتف', vil: 'القرية / المدينة التي تسكن فيها',
    idcard: 'صورة الهوية الشخصية', idHelp: 'صورة واضحة للوجه الأمامي، البطاقة كاملة وبدون انعكاس.',
    consent: 'أوافق على حفظ هويتي والتحقق منها من قبل OS Go.',
    rn: 'اسم المطعم', ra: 'العنوان (الحي أو القرية)', owner: 'المسؤول',
    register: 'تسجيل', errReq: 'املأ جميع الحقول.', errEm: 'البريد الإلكتروني غير صحيح.', errPh: 'رقم الهاتف غير صحيح.',
    errId: 'أضف صورة هويتك.', errConsent: 'ضع إشارة على الموافقة.', errImg: 'الصورة غير صالحة، جرّب صورة أخرى.', sending: 'جارٍ الإرسال…',
    pending: 'حسابك قيد التحقق. ستحصل على الوصول بعد موافقة OS Go.', rejected: 'تم رفض التسجيل. تواصل مع OS Go.',
    toValidate: 'تسجيلات بانتظار التوثيق', noPending: 'لا توجد تسجيلات معلّقة.', seeFile: 'عرض الملف', approve: 'توثيق', refuse: 'رفض',
    regNeeded: 'لتطلب أو تنشر طلبًا، أنشئ حسابك (مرة واحدة فقط).', lockTitle: 'الحساب بانتظار التفعيل', lockInfo: 'يتحقق مشرف OS Go من هويتك. ستُفتح هذه الصفحة تلقائيًا فور تفعيل حسابك.', lockRejected: 'تم رفض تسجيلك. تواصل مع OS Go لمعرفة المزيد.',
    roleP: 'سائق / مقدّم خدمة', roleR: 'مطعم', noId: 'لم يتم العثور على صورة الهوية.', restoNotOk: 'المطعم بانتظار توثيق OS Go.'
  }
};

export const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const validPhone = s => (s.replace(/[^\d]/g, '').length >= 8) && /^[+\d\s().-]+$/.test(s);

// Réduit la photo pour qu'elle tienne dans la base gratuite (< 700 Ko)
export async function compressImg(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let max = 1280, q = 0.72, out = '';
    for (let k = 0; k < 6; k++) {
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', q);
      if (out.length < 700000) break;
      max *= 0.8; q = Math.max(0.4, q - 0.08);
    }
    return out;
  } finally { URL.revokeObjectURL(url); }
}

/** Formulaire d'inscription pour un rôle ('client' | 'pro' | 'resto'). opts = { t, esc, placeOpts, values } */
export function regForm(role, { t, esc, placeOpts, values = {} }) {
  const v = k => esc(values[k] || '');
  const f = (k, type = 'text', extra = '') => `<label><span>${esc(t(k))}</span><input data-r="${k}" type="${type}" value="${v(k)}" ${extra}></label>`;
  const title = { client: 'regC', pro: 'regP', resto: 'regR' }[role], intro = { client: 'introC', pro: 'introP', resto: 'introR' }[role];
  let h = `<h2 style="font-size:26px">${esc(t(title))}</h2><p class="note">${esc(t(intro))}</p>`;
  if (role === 'resto') h += f('rn', 'text', 'maxlength="60" autocomplete="organization"') + `<label><span>${esc(t('ra'))}</span><select data-r="ra">${placeOpts}</select></label><div class="note" style="font-weight:700">${esc(t('owner'))}</div>`;
  h += `<div class="row">${f('fn', 'text', 'maxlength="40" autocomplete="given-name"')}${f('ln', 'text', 'maxlength="40" autocomplete="family-name"')}</div>`;
  h += f('em', 'email', 'maxlength="80" autocomplete="email" inputmode="email"') + f('ph', 'tel', 'maxlength="25" autocomplete="tel" placeholder="09xx xxx xxx"');
  if (role === 'client') h += `<label><span>${esc(t('vil'))}</span><select data-r="vil">${placeOpts}</select></label>`;
  if (role === 'pro') h += `<label><span>${esc(t('idcard'))}</span><input data-r="id" type="file" accept="image/*" capture="environment"></label><p class="note">${esc(t('idHelp'))}</p><img class="idprev" data-r="prev" alt="" hidden>
    <label class="chk"><input data-r="ok" type="checkbox"><span>${esc(t('consent'))}</span></label>`;
  h += `<p class="err" data-r="err" role="alert"></p><button class="pri" data-r="go" style="min-height:52px">${esc(t('register'))}</button>`;
  return h;
}

/** Lit et vérifie le formulaire. Retourne {ok, data, err} */
export function readForm(box, role, t) {
  const g = k => { const e = box.querySelector(`[data-r="${k}"]`); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
  const d = { fn: g('fn'), ln: g('ln'), em: g('em'), ph: g('ph') };
  if (role === 'client') d.vil = g('vil');
  if (role === 'resto') { d.rn = g('rn'); d.ra = g('ra'); }
  if (Object.values(d).some(x => !x)) return { err: t('errReq') };
  if (!validEmail(d.em)) return { err: t('errEm') };
  if (!validPhone(d.ph)) return { err: t('errPh') };
  if (role === 'pro') {
    const f = box.querySelector('[data-r="id"]').files[0];
    if (!f) return { err: t('errId') };
    if (!g('ok')) return { err: t('errConsent') };
    d.file = f;
  }
  return { ok: true, data: d };
}
