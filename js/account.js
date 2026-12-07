// Inscriptions : client, chauffeur/prestataire (avec pièce d'identité), restaurant (validé par l'admin)
// Données :
//   private/{uid}  { client:{fn,ln,em,ph,vil}, pro:{fn,ln,em,ph}, resto:{fn,ln,em,ph,rn,ra} }  -> visible par la personne et l'admin
//   ids/{uid}      { img: photo JPEG compressée (data URL), at }                              -> visible par la personne et l'admin
//   pros/{uid}.status et restos/{uid}.status : 'pending' | 'approved' | 'rejected'  (seul l'admin peut changer)

export const TXT = {
  fr: {
    regC: 'Créer mon compte client', regP: 'Inscription chauffeur / prestataire', regR: 'Inscription restaurant',
    introC: 'Ces informations servent au prestataire pour vous contacter.',
    introP: "Vos photos et documents sont vérifiés par Speed avant votre première mission. Seul l'administrateur peut les voir.",
    introR: "L'administrateur de Speed valide votre restaurant avant qu'il apparaisse aux clients.",
    fn: 'Prénom', ln: 'Nom', em: 'E-mail', ph: 'Téléphone', vil: 'Village / ville où vous habitez',
    idcard: "Photo de la carte d'identité", idHelp: 'Photo nette du recto, carte entière, sans reflet.',
    consent: "J'accepte que mes photos et documents soient conservés et vérifiés par Speed.",
    rn: 'Nom du restaurant', ra: 'Adresse (quartier ou village)', owner: 'Responsable',
    register: "S'inscrire", errReq: 'Remplissez tous les champs.', errEm: 'Adresse e-mail invalide.', errPh: 'Numéro de téléphone invalide.',
    errId: "Ajoutez la photo de votre carte d'identité.", errConsent: "Cochez la case d'accord.", errImg: 'Photo illisible, essayez une autre image.', sending: 'Envoi…',
    pending: "Compte en cours de vérification. Vous aurez l'accès dès que Speed l'aura validé.", rejected: 'Inscription refusée. Contactez Speed.',
    toValidate: 'Inscriptions à valider', noPending: 'Aucune inscription en attente.', seeFile: 'Voir le dossier', approve: 'Valider', refuse: 'Refuser',
    regNeeded: 'Pour commander ou publier une demande, créez votre compte (une seule fois).', lockTitle: 'Votre compte chauffeur', lockInfo: "L'administrateur de Speed vérifie votre pièce d'identité. Cette page s'ouvrira automatiquement dès que votre compte sera activé.", lockRejected: "Votre inscription a été refusée. Contactez Speed pour en savoir plus.",
    actQ: 'Que voulez-vous faire ? (plusieurs choix possibles)', vehQ: 'Votre véhicule', plate: 'Numéro de plaque', infl: 'Je fais partie d’une flotte (Speed Fleet)', fcode: 'Code de flotte', fcodeH: 'Facultatif. Votre propriétaire de flotte vous donne ce code à 6 caractères (Speed Fleet).', errFcode: 'Code de flotte invalide : vérifiez-le auprès de votre propriétaire de flotte, ou laissez vide.',
    photosT: 'Photos obligatoires, prises en direct avec la caméra', takePhoto: 'Prendre la photo', retake: 'Reprendre', usePhoto: 'Utiliser cette photo', closeCam: 'Fermer', photoOk: 'Photo prise',
    camErr: "Caméra indisponible. Autorisez l'accès à la caméra dans les réglages du navigateur, puis réessayez.",
    errSk: 'Choisissez au moins une activité.', errVehNeeded: 'Ces activités demandent un véhicule.', errTaxiVeh: 'Pour le taxi, il faut une voiture ou une moto.', errPlate: 'Indiquez le numéro de plaque.',
    errPhoto: p => `Photo manquante : ${p}`, vehLocked: "Pour changer d'activité ou de véhicule, contactez Speed : une nouvelle vérification est nécessaire.", dossier: 'Dossier',
    ph_id: "Carte d'identité (recto)", ph_selfie: 'Selfie : votre visage', ph_car_out: 'Véhicule : extérieur, plaque visible', ph_car_in: 'Véhicule : intérieur', ph_reg: 'Carte grise du véhicule', ph_lic: 'Permis de conduire',
    hint_id: 'Posez la carte à plat, bien éclairée, entière dans le cadre.', hint_selfie: 'Regardez la caméra, visage bien éclairé, sans lunettes de soleil ni casquette.',
    hint_car_out: "Prenez le véhicule en entier, avec la plaque lisible.", hint_car_in: 'Montrez les sièges et le tableau de bord.', hint_reg: 'Document entier et lisible.', hint_lic: 'Permis entier et lisible, côté photo.',
    roleP: 'Chauffeur / prestataire', roleR: 'Restaurant', noId: "Pas de pièce d'identité trouvée.", restoNotOk: 'Restaurant en attente de validation par Speed.'
  },
  ar: {
    regC: 'إنشاء حساب زبون', regP: 'تسجيل سائق / مقدّم خدمة', regR: 'تسجيل مطعم',
    introC: 'تُستخدم هذه المعلومات ليتواصل معك مقدّم الخدمة.',
    introP: 'تتحقق Speed من صورك ووثائقك قبل أول مهمة. لا يراها إلا المشرف.',
    introR: 'يتحقق مشرف Speed من مطعمك قبل أن يظهر للزبائن.',
    fn: 'الاسم', ln: 'الكنية', em: 'البريد الإلكتروني', ph: 'الهاتف', vil: 'القرية / المدينة التي تسكن فيها',
    idcard: 'صورة الهوية الشخصية', idHelp: 'صورة واضحة للوجه الأمامي، البطاقة كاملة وبدون انعكاس.',
    consent: 'أوافق على حفظ صوري ووثائقي والتحقق منها من قبل Speed.',
    rn: 'اسم المطعم', ra: 'العنوان (الحي أو القرية)', owner: 'المسؤول',
    register: 'تسجيل', errReq: 'املأ جميع الحقول.', errEm: 'البريد الإلكتروني غير صحيح.', errPh: 'رقم الهاتف غير صحيح.',
    errId: 'أضف صورة هويتك.', errConsent: 'ضع إشارة على الموافقة.', errImg: 'الصورة غير صالحة، جرّب صورة أخرى.', sending: 'جارٍ الإرسال…',
    pending: 'حسابك قيد التحقق. ستحصل على الوصول بعد موافقة Speed.', rejected: 'تم رفض التسجيل. تواصل مع Speed.',
    toValidate: 'تسجيلات بانتظار التوثيق', noPending: 'لا توجد تسجيلات معلّقة.', seeFile: 'عرض الملف', approve: 'توثيق', refuse: 'رفض',
    regNeeded: 'لتطلب أو تنشر طلبًا، أنشئ حسابك (مرة واحدة فقط).', lockTitle: 'حساب السائق', lockInfo: 'يتحقق مشرف Speed من هويتك. ستُفتح هذه الصفحة تلقائيًا فور تفعيل حسابك.', lockRejected: 'تم رفض تسجيلك. تواصل مع Speed لمعرفة المزيد.',
    actQ: 'ماذا تريد أن تعمل؟ (يمكن اختيار أكثر من خيار)', vehQ: 'مركبتك', plate: 'رقم اللوحة', infl: 'أنا أعمل ضمن أسطول (Speed Fleet)', fcode: 'رمز الأسطول', fcodeH: 'اختياري. يعطيك صاحب الأسطول هذا الرمز المكوّن من 6 أحرف (Speed Fleet).', errFcode: 'رمز الأسطول غير صحيح: تحقق منه مع صاحب الأسطول أو اتركه فارغاً.',
    photosT: 'صور إلزامية تُلتقط مباشرة بالكاميرا', takePhoto: 'التقط الصورة', retake: 'أعد الالتقاط', usePhoto: 'استخدم هذه الصورة', closeCam: 'إغلاق', photoOk: 'تم التقاط الصورة',
    camErr: 'الكاميرا غير متاحة. اسمح بالوصول إلى الكاميرا من إعدادات المتصفح ثم أعد المحاولة.',
    errSk: 'اختر نشاطًا واحدًا على الأقل.', errVehNeeded: 'هذه النشاطات تحتاج إلى مركبة.', errTaxiVeh: 'للتكسي يلزم سيارة أو دراجة نارية.', errPlate: 'أدخل رقم اللوحة.',
    errPhoto: p => `صورة ناقصة: ${p}`, vehLocked: 'لتغيير النشاط أو المركبة تواصل مع Speed: يلزم تحقق جديد.', dossier: 'الملف',
    ph_id: 'الهوية الشخصية (الوجه الأمامي)', ph_selfie: 'صورة سيلفي لوجهك', ph_car_out: 'المركبة من الخارج واللوحة ظاهرة', ph_car_in: 'المركبة من الداخل', ph_reg: 'ميكانيك المركبة (رخصة السير)', ph_lic: 'شهادة السواقة',
    hint_id: 'ضع البطاقة على سطح مستوٍ بإضاءة جيدة وكاملة داخل الإطار.', hint_selfie: 'انظر إلى الكاميرا، وجه واضح بإضاءة جيدة، بدون نظارات شمسية أو قبعة.',
    hint_car_out: 'صوّر المركبة كاملة مع لوحة واضحة.', hint_car_in: 'أظهر المقاعد ولوحة القيادة.', hint_reg: 'الوثيقة كاملة وواضحة.', hint_lic: 'الشهادة كاملة وواضحة من جهة الصورة.',
    roleP: 'سائق / مقدّم خدمة', roleR: 'مطعم', noId: 'لم يتم العثور على صورة الهوية.', restoNotOk: 'المطعم بانتظار توثيق Speed.'
  }
};

// Véhicules (même ordre que T.vehs) : 0 voiture, 1 moto, 2 vélo, 3 camionnette, 4 camion, 5 aucun
export const MOTOR = [0, 1, 3, 4];
export const NEEDS_VEH = ['taxi', 'food', 'parcel', 'move'];
/** Photos exigées selon les activités et le véhicule */
export function requiredPhotos(skills, veh) {
  const p = ['id', 'selfie'];
  if (MOTOR.includes(veh)) { p.push('car_out'); if (skills.includes('taxi') && veh !== 1) p.push('car_in'); p.push('reg', 'lic'); }
  return p;
}
export const PHOTO_FACING = { selfie: 'user' };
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
export function regForm(role, { t, esc, placeOpts, values = {}, skills = [], vehs = [] }) {
  const v = k => esc(values[k] || '');
  const f = (k, type = 'text', extra = '') => `<label><span>${esc(t(k))}</span><input data-r="${k}" type="${type}" value="${v(k)}" ${extra}></label>`;
  const title = { client: 'regC', pro: 'regP', resto: 'regR' }[role], intro = { client: 'introC', pro: 'introP', resto: 'introR' }[role];
  const W = role === 'pro'; // chauffeur : inscription par étapes (comme Uber Driver)
  let h = `<h2 style="font-size:26px">${esc(t(title))}</h2><p class="note">${esc(t(intro))}</p>`;
  if (W) h += `<div class="wz"><div class="wzbar"><i data-wzbar></i></div><b data-wzt></b><span class="note" data-wzn></span></div><section data-step="1">`;
  if (role === 'resto') h += f('rn', 'text', 'maxlength="60" autocomplete="organization"') + `<label><span>${esc(t('ra'))}</span><select data-r="ra">${placeOpts}</select></label><div class="note" style="font-weight:700">${esc(t('owner'))}</div>`;
  h += `<div class="row">${f('fn', 'text', 'maxlength="40" autocomplete="given-name"')}${f('ln', 'text', 'maxlength="40" autocomplete="family-name"')}</div>`;
  h += f('em', 'email', 'maxlength="80" autocomplete="email" inputmode="email"') + f('ph', 'tel', 'maxlength="25" autocomplete="tel" placeholder="09xx xxx xxx"');
  if (role === 'client') h += `<label><span>${esc(t('vil'))}</span><select data-r="vil">${placeOpts}</select></label>`;
  if (role === 'pro') h += `<div class="flbox"><label class="chk"><input type="checkbox" data-r="infl" ${values.fcode ? 'checked' : ''}><span>🚖 ${esc(t('infl'))}</span></label><div data-r="fcw" ${values.fcode ? '' : 'hidden'}><label><span>${esc(t('fcode'))}</span><input data-r="fcode" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="K7P2QX" value="${v('fcode')}" style="text-transform:uppercase;letter-spacing:.12em"></label><p class="note" style="margin:4px 0 0">${esc(t('fcodeH'))}</p></div></div>`;
  if (role === 'pro') {
    h += `</section><section data-step="2" hidden>`;
    h += `<div><div style="font-weight:600;font-size:14px;margin-bottom:6px">${esc(t('actQ'))}</div><div class="chips">${skills.map(([k, l]) => `<label><input type="checkbox" data-r="sk" value="${k}">${esc(l)}</label>`).join('')}</div></div>`;
    h += `<div class="row"><label><span>${esc(t('vehQ'))}</span><select data-r="veh">${vehs.map((l, i) => `<option value="${i}">${esc(l)}</option>`).join('')}</select></label><label data-r="platew"><span>${esc(t('plate'))}</span><input data-r="plate" maxlength="20" value="${v('plate')}"></label></div>`;
    h += `</section><section data-step="3" hidden><div style="font-weight:700">${esc(t('photosT'))}</div><div class="slots" data-r="slots"></div></section>`;
    h += `<section data-step="4" hidden><div class="wzsum" data-wzsum></div><label class="chk"><input data-r="ok" type="checkbox"><span>${esc(t('consent'))}</span></label></section>`;
  }
  h += `<p class="err" data-r="err" role="alert"></p>`;
  h += W ? `<div class="wznav"><button type="button" data-wz="-1">${esc(t('wzPrev'))}</button><button type="button" class="pri" data-wz="1">${esc(t('wzNext'))}</button><button class="pri" data-r="go" style="min-height:52px">${esc(t('register'))}</button></div>`
    : `<button class="pri" data-r="go" style="min-height:52px">${esc(t('register'))}</button>`;
  return h;
}

/** Lit et vérifie le formulaire. Retourne {ok, data, err} */
export function readForm(box, role, t, photos = {}) {
  const g = k => { const e = box.querySelector(`[data-r="${k}"]`); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
  const d = { fn: g('fn'), ln: g('ln'), em: g('em'), ph: g('ph') };
  if (role === 'client') d.vil = g('vil');
  if (role === 'resto') { d.rn = g('rn'); d.ra = g('ra'); }
  if (Object.values(d).some(x => !x)) return { err: t('errReq') };
  if (!validEmail(d.em)) return { err: t('errEm') };
  if (!validPhone(d.ph)) return { err: t('errPh') };
  if (role === 'pro') {
    d.skills = [...box.querySelectorAll('[data-r="sk"]:checked')].map(i => i.value);
    d.veh = +g('veh'); d.plate = g('plate');
    d.fcode = g('infl') ? String(g('fcode') || '').toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
    if (g('infl') && d.fcode.length !== 6) return { err: t('errFcode') };
    if (!d.skills.length) return { err: t('errSk') };
    if (d.skills.some(s => NEEDS_VEH.includes(s)) && d.veh === 5) return { err: t('errVehNeeded') };
    if (d.skills.includes('taxi') && ![0, 1].includes(d.veh)) return { err: t('errTaxiVeh') };
    if (MOTOR.includes(d.veh) && !d.plate) return { err: t('errPlate') };
    d.need = requiredPhotos(d.skills, d.veh);
    const miss = d.need.find(k => !photos[k]);
    if (miss) return { err: t('errPhoto', t('ph_' + miss)) };
    if (!g('ok')) return { err: t('errConsent') };
  }
  return { ok: true, data: d };
}

TXT.en = {
  regC: 'Create my client account', regP: 'Driver / provider sign-up', regR: 'Restaurant sign-up',
  introC: 'This information lets the provider contact you.', introP: 'Your photos and documents are checked by Speed before your first job. Only the administrator can see them.', introR: 'The Speed administrator approves your restaurant before it appears to clients.',
  fn: 'First name', ln: 'Last name', em: 'E-mail', ph: 'Phone', vil: 'Village / town where you live', idcard: 'ID card photo', idHelp: 'Sharp photo of the front, whole card, no glare.',
  consent: 'I agree that my photos and documents are stored and checked by Speed.', rn: 'Restaurant name', ra: 'Address (district or village)', owner: 'Manager', register: 'Sign up',
  errReq: 'Fill in all the fields.', errEm: 'Invalid e-mail address.', errPh: 'Invalid phone number.', errId: 'Add the photo of your ID card.', errConsent: 'Tick the consent box.', errImg: 'Unreadable photo, try another image.', sending: 'Sending…',
  pending: 'Account being checked. You will get access as soon as Speed approves it.', rejected: 'Sign-up refused. Contact Speed.', toValidate: 'Sign-ups to approve', noPending: 'No pending sign-ups.', seeFile: 'See the file', approve: 'Approve', refuse: 'Decline',
  regNeeded: 'To order or post a request, create your account (only once).', lockTitle: 'Your driver account', lockInfo: 'The Speed administrator is checking your ID. This page will open automatically as soon as your account is activated.', lockRejected: 'Your sign-up was refused. Contact Speed to find out more.',
  actQ: 'What do you want to do? (several choices possible)', vehQ: 'Your vehicle', plate: 'Plate number', infl: 'I am part of a fleet (Speed Fleet)', fcode: 'Fleet code', fcodeH: 'Optional. Your fleet owner gives you this 6-character code (Speed Fleet).', errFcode: 'Invalid fleet code: check it with your fleet owner, or leave it empty.',
  photosT: 'Required photos, taken live with the camera', takePhoto: 'Take the photo', retake: 'Retake', usePhoto: 'Use this photo', closeCam: 'Close', photoOk: 'Photo taken',
  camErr: 'Camera unavailable. Allow camera access in the browser settings, then try again.', errSk: 'Choose at least one activity.', errVehNeeded: 'These activities need a vehicle.', errTaxiVeh: 'Taxi needs a car or a motorbike.', errPlate: 'Enter the plate number.',
  errPhoto: p => `Missing photo: ${p}`, vehLocked: 'To change activity or vehicle, contact Speed: a new check is needed.', dossier: 'File',
  ph_id: 'ID card (front)', ph_selfie: 'Selfie: your face', ph_car_out: 'Vehicle: outside, plate visible', ph_car_in: 'Vehicle: inside', ph_reg: 'Vehicle registration card', ph_lic: 'Driving licence',
  hint_id: 'Lay the card flat, well lit, whole card in the frame.', hint_selfie: 'Look at the camera, face well lit, no sunglasses or cap.', hint_car_out: 'Show the whole vehicle with a readable plate.', hint_car_in: 'Show the seats and the dashboard.', hint_reg: 'Whole, readable document.', hint_lic: 'Whole, readable licence, photo side.',
  roleP: 'Driver / provider', roleR: 'Restaurant', noId: 'No ID document found.', restoNotOk: 'Restaurant waiting for approval by Speed.'
};
