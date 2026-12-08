// Textes du portail administrateur — français et arabe
export const ADM = {
  fr: {
    s_dash: 'Tableau de bord', s_orders: 'Commandes', s_drivers: 'Chauffeurs', s_fleets: 'Flottes', fl_none: 'Aucune flotte inscrite pour le moment.', fl_drv: 'Chauffeurs rattachés', fl_trips: (n, v) => `${n} courses terminées · ${v}`, fl_nodrv: 'Aucun chauffeur rattaché.', fl_code: 'Code d’invitation', s_restos: 'Restaurants', s_clients: 'Clients', s_finance: 'Comptabilité', s_settings: 'Tarifs et paramètres', s_team: 'Équipe et accès',
    noAccess: "Vous n'avez accès à aucune section. Demandez au propriétaire de vous donner des droits.",
    k_today: "Commandes aujourd'hui", k_live: 'En cours', k_done: 'Terminées (total)', k_vol: 'Volume terminé', k_comm: 'Commission plateforme', k_online: 'Chauffeurs en ligne', k_open: 'Restaurants ouverts', k_pend: 'Inscriptions à valider',
    recent: 'Dernières commandes', seeAll: 'Tout voir',
    all: 'Tous', f_pending: 'En attente', f_approved: 'Validés', f_suspended: 'Suspendus', f_rejected: 'Refusés', f_live: 'En cours', f_done: 'Terminées', f_cancel: 'Annulées', f_open: 'Ouverts',
    search: 'Rechercher (nom, téléphone…)', none: 'Rien à afficher.',
    st_pending: 'En attente', st_approved: 'Validé', st_suspended: 'Suspendu', st_rejected: 'Refusé',
    ed_btn: 'Modifier', ed_save: 'Enregistrer les infos', ed_ok: 'Infos modifiées', ed_err: 'Nom et téléphone obligatoires', ed_fn: 'Prénom', ed_ln: 'Nom', ed_ph: 'Téléphone', ed_em: 'E-mail', ed_plate: 'Plaque', ed_rn: 'Nom du restaurant / commerce', rq_title: n => `Demandes de modification (${n})`, rq_done: 'Traité', al_title: n => `Alertes zones fermées (${n})`, al_order: 'Tentative de commande', al_reg: 'Inscription', al_seen: 'Vu', al_r_client: 'client', al_r_pro: 'chauffeur', al_r_resto: 'restaurant', al_r_fleet: 'flotte', w_title: 'Portefeuille Speed : cartes en dollars', w_how: "Quand un client vous a payé par Sham Cash, créez une carte du même montant et envoyez-lui le code. Il le tape dans l'appli et le montant s'ajoute à son solde.", w_amt: 'Montant en $', w_new: 'Créer la carte', w_bad: 'Montant entre 0,50 $ et 10 000 $.', w_made: a => `Carte de ${a} créée : envoyez ce code au client`, w_copy: 'Copier', w_msg: (a, c) => `Votre carte Speed de ${a} : ${c}\nOuvrez Speed › Solde › Recharger et tapez ce code.`, w_sold: 'Cartes utilisées', w_out: 'Soldes en cours', w_pend: 'Retraits à verser', w_wds: 'Retraits demandés', w_paid: 'Versé ✓', w_rej: 'Refuser et rembourser', w_list: 'Cartes créées', w_used: (n, d) => `utilisée par ${n} · ${d}`, w_free: 'libre', b_title: n => `Achats de solde à vérifier (${n})`, b_how: "Ouvrez Sham Cash, retrouvez le paiement avec cette référence et ce montant, puis validez : le solde du client est crédité aussitôt.", b_ref: 'Référence', b_dup: 'Cette référence a déjà été envoyée dans une autre demande : vérifiez bien.', b_ok: a => `Paiement reçu : créditer ${a}`, fl_title: 'Flottes (Speed Fleet)', fl_n: (v, d) => `${v} véhicules annoncés · ${d} chauffeurs rattachés`, a_dossier: 'Dossier', a_hide: 'Masquer', a_ok: 'Valider', a_refuse: 'Refuser', a_suspend: 'Suspendre', a_reactivate: 'Réactiver', a_delete: 'Supprimer', a_confirm: 'Confirmer la suppression ?', a_cancelOrder: 'Annuler la commande', a_close: 'Fermer le restaurant',
    online: 'En ligne', offline: 'Hors ligne', missions: n => `${n} mission${n > 1 ? 's' : ''}`, menuN: n => `${n} plat${n > 1 ? 's' : ''}`, salesToday: 'Ventes du jour', ordersN: n => `${n} commande${n > 1 ? 's' : ''}`, lastOrder: 'Dernière commande',
    th_date: 'Date', th_route: 'Trajet', th_act: '',
    per_today: "Aujourd'hui", per_7: '7 jours', per_30: '30 jours', per_all: 'Tout',
    fin_vol: 'Volume des commandes terminées', fin_comm: 'Commission plateforme', fin_drv: 'Gains des chauffeurs', fin_rest: 'Ventes des restaurants', fin_count: 'Commandes terminées',
    fin_bySvc: 'Par service', fin_byDrv: 'Par chauffeur / prestataire', fin_byRest: 'Par restaurant', fin_csv: 'Télécharger en CSV (Excel)',
    fin_note: 'La commission est calculée avec le taux actuel. Pour un repas, elle porte sur la livraison seulement.',
    team_add: 'Ajouter un membre', team_name: 'Nom', team_job: 'Poste', team_pw: 'Mot de passe provisoire', team_gen: 'Générer', team_perms: 'Accès autorisés', team_create: 'Créer le compte',
    team_created: (e, p) => `Compte créé. Envoyez à la personne : l'adresse secrète de l'administration, l'e-mail ${e} et le mot de passe ${p}. Elle pourra le changer dans « Mon compte ».`,
    team_owner: 'Propriétaire', team_active: 'Actif', team_inactive: 'Désactivé', team_save: 'Enregistrer', team_deact: 'Désactiver', team_act: 'Activer', team_remove: "Retirer l'accès", team_saved: 'Enregistré.',
    team_note: "Les designers et développeurs ont besoin de l'accès au code sur GitHub (Settings → Collaborators du dépôt), pas forcément aux données. Donnez-leur ici seulement les sections utiles.",
    team_errName: 'Entrez le nom de la personne.', team_errProvider: 'Activez « E-mail/Mot de passe » dans Firebase → Authentication → Sign-in method.', team_errRules: 'Refusé par les règles : republiez les règles Firestore.', team_errPw: 'Mot de passe de 10 caractères minimum.', team_errEmail: 'E-mail invalide.', team_errExists: 'Cet e-mail a déjà un compte. Ajoutez-le depuis la console Firebase.',
    jobs: ['Gérant', 'Comptable', 'Support client', 'Designer', 'Développeur', 'Autre'],
    myAcc: 'Mon compte', newPw: 'Nouveau mot de passe', changePw: 'Changer le mot de passe', pwChanged: 'Mot de passe changé.', pwRelogin: 'Pour changer le mot de passe, déconnectez-vous puis reconnectez-vous, puis réessayez.',
    lockSuspended: 'Votre compte est suspendu. Contactez Speed.', restoSuspended: 'Restaurant suspendu par Speed.'
  },
  ar: {
    s_dash: 'لوحة التحكم', s_orders: 'الطلبات', s_drivers: 'السائقون', s_fleets: 'الأساطيل', fl_none: 'لا توجد أساطيل مسجلة حالياً.', fl_drv: 'السائقون المرتبطون', fl_trips: (n, v) => `${n} رحلات منجزة · ${v}`, fl_nodrv: 'لا يوجد سائقون مرتبطون.', fl_code: 'رمز الدعوة', s_restos: 'المطاعم', s_clients: 'الزبائن', s_finance: 'المحاسبة', s_settings: 'الأسعار والإعدادات', s_team: 'الفريق والصلاحيات',
    noAccess: 'ليس لديك صلاحية لأي قسم. اطلب من المالك منحك الصلاحيات.',
    k_today: 'طلبات اليوم', k_live: 'قيد التنفيذ', k_done: 'المكتملة (الكل)', k_vol: 'قيمة المنجز', k_comm: 'عمولة المنصة', k_online: 'سائقون متصلون', k_open: 'مطاعم مفتوحة', k_pend: 'تسجيلات بانتظار التوثيق',
    recent: 'آخر الطلبات', seeAll: 'عرض الكل',
    all: 'الكل', f_pending: 'بالانتظار', f_approved: 'موثَّقون', f_suspended: 'موقوفون', f_rejected: 'مرفوضون', f_live: 'قيد التنفيذ', f_done: 'مكتملة', f_cancel: 'ملغاة', f_open: 'مفتوحة',
    search: 'بحث (اسم، هاتف…)', none: 'لا يوجد شيء للعرض.',
    st_pending: 'بالانتظار', st_approved: 'موثَّق', st_suspended: 'موقوف', st_rejected: 'مرفوض',
    ed_btn: 'تعديل', ed_save: 'حفظ المعلومات', ed_ok: 'تم تعديل المعلومات', ed_err: 'الاسم والهاتف إلزاميان', ed_fn: 'الاسم', ed_ln: 'الكنية', ed_ph: 'الهاتف', ed_em: 'البريد', ed_plate: 'رقم اللوحة', ed_rn: 'اسم المطعم / المتجر', rq_title: n => `طلبات تعديل (${n})`, rq_done: 'تمت المعالجة', al_title: n => `تنبيهات القرى المغلقة (${n})`, al_order: 'محاولة طلب', al_reg: 'تسجيل', al_seen: 'تم الاطلاع', al_r_client: 'زبون', al_r_pro: 'سائق', al_r_resto: 'مطعم', al_r_fleet: 'أسطول', w_title: 'محفظة Speed: بطاقات بالدولار', w_how: 'عندما يدفع لك الزبون عبر شام كاش، أنشئ بطاقة بنفس المبلغ وأرسل له الرمز. يكتبه في التطبيق فيُضاف المبلغ إلى رصيده.', w_amt: 'المبلغ بالدولار', w_new: 'إنشاء البطاقة', w_bad: 'المبلغ بين 0.50 و 10000 دولار.', w_made: a => `تم إنشاء بطاقة بقيمة ${a}: أرسل هذا الرمز للزبون`, w_copy: 'نسخ', w_msg: (a, c) => `بطاقة Speed بقيمة ${a}: ${c}\nافتح Speed › الرصيد › شحن واكتب الرمز.`, w_sold: 'بطاقات مستخدمة', w_out: 'الأرصدة الحالية', w_pend: 'سحوبات للتحويل', w_wds: 'طلبات السحب', w_paid: 'تم التحويل ✓', w_rej: 'رفض وإعادة المبلغ', w_list: 'البطاقات المنشأة', w_used: (n, d) => `استخدمها ${n} · ${d}`, w_free: 'غير مستخدمة', b_title: n => `عمليات شراء رصيد للتحقق (${n})`, b_how: 'افتح شام كاش، ابحث عن الدفعة بهذا الرقم وهذا المبلغ، ثم أكّد: يُضاف الرصيد للزبون فوراً.', b_ref: 'رقم العملية', b_dup: 'هذا الرقم أُرسل في طلب آخر: تحقق جيداً.', b_ok: a => `تم الاستلام: أضف ${a}`, fl_title: 'الأساطيل (Speed Fleet)', fl_n: (v, d) => `${v} مركبات معلنة · ${d} سائقين مرتبطين`, a_dossier: 'الملف', a_hide: 'إخفاء', a_ok: 'توثيق', a_refuse: 'رفض', a_suspend: 'إيقاف', a_reactivate: 'إعادة تفعيل', a_delete: 'حذف', a_confirm: 'تأكيد الحذف؟', a_cancelOrder: 'إلغاء الطلب', a_close: 'إغلاق المطعم',
    online: 'متصل', offline: 'غير متصل', missions: n => `${n} مهمة`, menuN: n => `${n} طبق`, salesToday: 'مبيعات اليوم', ordersN: n => `${n} طلب`, lastOrder: 'آخر طلب',
    th_date: 'التاريخ', th_route: 'المسار', th_act: '',
    per_today: 'اليوم', per_7: '7 أيام', per_30: '30 يومًا', per_all: 'الكل',
    fin_vol: 'قيمة الطلبات المكتملة', fin_comm: 'عمولة المنصة', fin_drv: 'أرباح السائقين', fin_rest: 'مبيعات المطاعم', fin_count: 'طلبات مكتملة',
    fin_bySvc: 'حسب الخدمة', fin_byDrv: 'حسب السائق / مقدّم الخدمة', fin_byRest: 'حسب المطعم', fin_csv: 'تنزيل CSV (إكسل)',
    fin_note: 'تُحسب العمولة بالنسبة الحالية. للطعام تُحسب على التوصيل فقط.',
    team_add: 'إضافة عضو', team_name: 'الاسم', team_job: 'الوظيفة', team_pw: 'كلمة مرور مؤقتة', team_gen: 'توليد', team_perms: 'الصلاحيات', team_create: 'إنشاء الحساب',
    team_created: (e, p) => `تم إنشاء الحساب. أرسل للشخص: رابط الإدارة السري، البريد ${e} وكلمة المرور ${p}. يمكنه تغييرها من «حسابي».`,
    team_owner: 'المالك', team_active: 'فعّال', team_inactive: 'معطّل', team_save: 'حفظ', team_deact: 'تعطيل', team_act: 'تفعيل', team_remove: 'سحب الصلاحية', team_saved: 'تم الحفظ.',
    team_note: 'المصممون والمطورون يحتاجون صلاحية الكود على GitHub (Settings ← Collaborators)، وليس بالضرورة البيانات. امنحهم هنا الأقسام اللازمة فقط.',
    team_errName: 'أدخل اسم الشخص.', team_errProvider: 'فعّل « البريد الإلكتروني/كلمة المرور » في Firebase ← Authentication ← Sign-in method.', team_errRules: 'رفضته القواعد: أعد نشر قواعد Firestore.', team_errPw: 'كلمة مرور من 10 أحرف على الأقل.', team_errEmail: 'بريد إلكتروني غير صحيح.', team_errExists: 'لهذا البريد حساب مسبقًا. أضفه من لوحة Firebase.',
    jobs: ['مدير', 'محاسب', 'خدمة الزبائن', 'مصمم', 'مطوّر', 'أخرى'],
    myAcc: 'حسابي', newPw: 'كلمة مرور جديدة', changePw: 'تغيير كلمة المرور', pwChanged: 'تم تغيير كلمة المرور.', pwRelogin: 'لتغيير كلمة المرور سجّل الخروج ثم الدخول من جديد وأعد المحاولة.',
    lockSuspended: 'حسابك موقوف. تواصل مع Speed.', restoSuspended: 'المطعم موقوف من Speed.'
  }
};
// Sections et droits (l'équipe est réservée au propriétaire)
export const SECTIONS = ['dash', 'map', 'orders', 'drivers', 'fleets', 'restos', 'clients', 'finance', 'settings', 'team'];
export const PERMS = ['orders', 'drivers', 'restos', 'clients', 'finance', 'settings'];

ADM.en = {
  s_dash: 'Dashboard', s_orders: 'Orders', s_drivers: 'Drivers', s_fleets: 'Fleets', fl_none: 'No fleet registered yet.', fl_drv: 'Linked drivers', fl_trips: (n, v) => `${n} completed trips · ${v}`, fl_nodrv: 'No linked driver.', fl_code: 'Invitation code', s_restos: 'Restaurants', s_clients: 'Clients', s_finance: 'Accounting', s_settings: 'Rates and settings', s_team: 'Team and access',
  noAccess: 'You have no access to any section. Ask the owner to give you rights.',
  k_today: 'Orders today', k_live: 'In progress', k_done: 'Completed (total)', k_vol: 'Completed volume', k_comm: 'Platform commission', k_online: 'Drivers online', k_open: 'Restaurants open', k_pend: 'Sign-ups to approve',
  recent: 'Latest orders', seeAll: 'See all', all: 'All', f_pending: 'Pending', f_approved: 'Approved', f_suspended: 'Suspended', f_rejected: 'Refused', f_live: 'In progress', f_done: 'Completed', f_cancel: 'Cancelled', f_open: 'Open',
  search: 'Search (name, phone…)', none: 'Nothing to show.',
  st_pending: 'Pending', st_approved: 'Approved', st_suspended: 'Suspended', st_rejected: 'Refused',
  ed_btn: 'Edit', ed_save: 'Save details', ed_ok: 'Details updated', ed_err: 'Name and phone are required', ed_fn: 'First name', ed_ln: 'Last name', ed_ph: 'Phone', ed_em: 'E-mail', ed_plate: 'Plate', ed_rn: 'Restaurant / shop name', rq_title: n => `Change requests (${n})`, rq_done: 'Done', al_title: n => `Closed-zone alerts (${n})`, al_order: 'Order attempt', al_reg: 'Sign-up', al_seen: 'Seen', al_r_client: 'client', al_r_pro: 'driver', al_r_resto: 'restaurant', al_r_fleet: 'fleet', w_title: 'Speed wallet: dollar cards', w_how: 'When a client has paid you via Sham Cash, create a card for the same amount and send them the code. They type it in the app and the amount is added to their balance.', w_amt: 'Amount in $', w_new: 'Create card', w_bad: 'Amount between $0.50 and $10,000.', w_made: a => `${a} card created: send this code to the client`, w_copy: 'Copy', w_msg: (a, c) => `Your ${a} Speed card: ${c}\nOpen Speed › Balance › Top up and type this code.`, w_sold: 'Cards used', w_out: 'Current balances', w_pend: 'Withdrawals to pay', w_wds: 'Withdrawal requests', w_paid: 'Paid ✓', w_rej: 'Refuse and refund', w_list: 'Cards created', w_used: (n, d) => `used by ${n} · ${d}`, w_free: 'unused', b_title: n => `Balance purchases to check (${n})`, b_how: 'Open Sham Cash, find the payment with this reference and amount, then approve: the client balance is credited at once.', b_ref: 'Reference', b_dup: 'This reference was already sent in another request: check carefully.', b_ok: a => `Payment received: credit ${a}`, fl_title: 'Fleets (Speed Fleet)', fl_n: (v, d) => `${v} vehicles declared · ${d} drivers linked`, a_dossier: 'File', a_hide: 'Hide', a_ok: 'Approve', a_refuse: 'Refuse', a_suspend: 'Suspend', a_reactivate: 'Reactivate', a_delete: 'Delete', a_confirm: 'Confirm deletion?', a_cancelOrder: 'Cancel the order', a_close: 'Close the restaurant',
  online: 'Online', offline: 'Offline', missions: n => `${n} job${n > 1 ? 's' : ''}`, menuN: n => `${n} dish${n > 1 ? 'es' : ''}`, salesToday: "Today's sales", ordersN: n => `${n} order${n > 1 ? 's' : ''}`, lastOrder: 'Last order',
  th_date: 'Date', th_route: 'Route', th_act: '',
  per_today: 'Today', per_7: '7 days', per_30: '30 days', per_all: 'All',
  fin_vol: 'Volume of completed orders', fin_comm: 'Platform commission', fin_drv: 'Driver earnings', fin_rest: 'Restaurant sales', fin_count: 'Completed orders', fin_bySvc: 'By service', fin_byDrv: 'By driver / provider', fin_byRest: 'By restaurant', fin_csv: 'Download as CSV (Excel)', fin_note: 'The commission is calculated with the current rate. For food, it applies to the delivery only.',
  team_add: 'Add a member', team_name: 'Name', team_job: 'Role', team_pw: 'Temporary password', team_gen: 'Generate', team_perms: 'Allowed access', team_create: 'Create the account',
  team_created: (e, p) => `Account created. Send the person: the secret admin address, the e-mail ${e} and the password ${p}. They can change it in "My account".`,
  team_owner: 'Owner', team_active: 'Active', team_inactive: 'Deactivated', team_save: 'Save', team_deact: 'Deactivate', team_act: 'Activate', team_remove: 'Remove access', team_saved: 'Saved.',
  team_note: 'Designers and developers need access to the code on GitHub (Settings → Collaborators of the repository), not necessarily to the data. Give them only the useful sections here.',
  team_errName: 'Enter the person\'s name.', team_errProvider: 'Enable "Email/Password" in Firebase → Authentication → Sign-in method.', team_errRules: 'Refused by the rules: republish the Firestore rules.', team_errPw: 'Password of at least 10 characters.', team_errEmail: 'Invalid e-mail.', team_errExists: 'This e-mail already has an account. Add it from the Firebase console.',
  jobs: ['Manager', 'Accountant', 'Customer support', 'Designer', 'Developer', 'Other'],
  myAcc: 'My account', newPw: 'New password', changePw: 'Change the password', pwChanged: 'Password changed.', pwRelogin: 'To change the password, sign out, sign in again, then retry.',
  lockSuspended: 'Your account is suspended. Contact Speed.', restoSuspended: 'Restaurant suspended by Speed.'
};

// Portail admin : en-têtes de section, liste « À traiter », indicateurs
Object.assign(ADM.fr, {
  sd_dash: 'Ce qui demande votre attention et l’activité du jour.', sd_orders: 'Toutes les commandes, filtrées par état et par service.', sd_drivers: 'Dossiers des chauffeurs et prestataires : validation, documents, suspension.', sd_fleets: 'Propriétaires de flotte, leurs véhicules et leurs chauffeurs.', sd_restos: 'Restaurants et commerces : validation, menus, ouverture.', sd_clients: 'Comptes clients et historique de commandes.', sd_finance: 'Chiffre d’affaires, commissions, solde Speed et relevés.', sd_settings: 'Tarifs, commissions, paiement et zones desservies.', sd_team: 'Membres de l’équipe et leurs accès.',
  todo: 'À traiter', todoNone: 'Tout est à jour : rien n’attend votre action.', td_drv: 'Chauffeurs à valider', td_rest: 'Restaurants à valider', td_fleet: 'Flottes à valider', td_req: 'Demandes de modification', td_buy: 'Achats de solde à vérifier', td_wd: 'Retraits à verser', td_al: 'Alertes zones fermées',
  kToday: 'Aujourd’hui', kNow: 'En ce moment', k_ordT: 'Commandes', k_revT: 'Montant terminé', k_comT: 'Commission', k_liveN: 'En cours', k_waitN: 'En attente', allSvc: 'Tous les services', acct: 'Compte', st_open: 'Ouvert', st_closed: 'Fermé'
});
Object.assign(ADM.ar, {
  sd_dash: 'ما يحتاج متابعتك ونشاط اليوم.', sd_orders: 'كل الطلبات، حسب الحالة والخدمة.', sd_drivers: 'ملفات السائقين ومقدمي الخدمات: التوثيق، الوثائق، الإيقاف.', sd_fleets: 'أصحاب الأساطيل ومركباتهم وسائقوهم.', sd_restos: 'المطاعم والمتاجر: التوثيق، القوائم، الفتح.', sd_clients: 'حسابات الزبائن وسجل طلباتهم.', sd_finance: 'المبيعات، العمولات، رصيد Speed والكشوف.', sd_settings: 'الأسعار، العمولات، الدفع والمناطق المخدومة.', sd_team: 'أعضاء الفريق وصلاحياتهم.',
  todo: 'بانتظار إجراء', todoNone: 'كل شيء محدّث: لا شيء ينتظر إجراءك.', td_drv: 'سائقون بانتظار التوثيق', td_rest: 'مطاعم بانتظار التوثيق', td_fleet: 'أساطيل بانتظار التوثيق', td_req: 'طلبات تعديل', td_buy: 'شراء رصيد للتحقق', td_wd: 'سحوبات للتحويل', td_al: 'تنبيهات القرى المغلقة',
  kToday: 'اليوم', kNow: 'الآن', k_ordT: 'الطلبات', k_revT: 'قيمة المنجز', k_comT: 'العمولة', k_liveN: 'قيد التنفيذ', k_waitN: 'بالانتظار', allSvc: 'كل الخدمات', acct: 'الحساب', st_open: 'مفتوح', st_closed: 'مغلق'
});
Object.assign(ADM.en, {
  sd_dash: 'What needs your attention and today’s activity.', sd_orders: 'All orders, filtered by status and service.', sd_drivers: 'Driver and provider files: approval, documents, suspension.', sd_fleets: 'Fleet owners, their vehicles and drivers.', sd_restos: 'Restaurants and shops: approval, menus, opening.', sd_clients: 'Client accounts and order history.', sd_finance: 'Revenue, commissions, Speed balance and statements.', sd_settings: 'Rates, commissions, payment and served areas.', sd_team: 'Team members and their access.',
  todo: 'To do', todoNone: 'All up to date: nothing is waiting for you.', td_drv: 'Drivers to approve', td_rest: 'Restaurants to approve', td_fleet: 'Fleets to approve', td_req: 'Change requests', td_buy: 'Balance purchases to check', td_wd: 'Withdrawals to pay', td_al: 'Closed-zone alerts',
  kToday: 'Today', kNow: 'Right now', k_ordT: 'Orders', k_revT: 'Completed value', k_comT: 'Commission', k_liveN: 'In progress', k_waitN: 'Waiting', allSvc: 'All services', acct: 'Account', st_open: 'Open', st_closed: 'Closed'
});
Object.assign(ADM.fr, { setCommT: 'Commissions Speed', setBlkT: 'Zones desservies' });
Object.assign(ADM.ar, { setCommT: 'عمولات Speed', setBlkT: 'المناطق المخدومة' });
Object.assign(ADM.en, { setCommT: 'Speed commissions', setBlkT: 'Served areas' });

Object.assign(ADM.fr, { asg_busy: 'en course', asg_seen: m => `dernier signal il y a ${m} min`, asg_btn: 'Proposer', asg_none: 'Aucun chauffeur en ligne pour le moment.', asg_resto: 'En attente de l’acceptation du restaurant.', asg_wait: n => `Proposée à ${n} : en attente de sa réponse (2 min).`, asg_other: 'autre service' });
Object.assign(ADM.ar, { asg_busy: 'في رحلة', asg_seen: m => `آخر إشارة قبل ${m} د`, asg_btn: 'اقتراح', asg_none: 'لا يوجد سائق متصل ومتاح حالياً.', asg_resto: 'بانتظار قبول المطعم.', asg_wait: n => `مقترح على ${n}: بانتظار رده (دقيقتان).`, asg_other: 'خدمة أخرى' });
Object.assign(ADM.en, { asg_busy: 'on a trip', asg_seen: m => `last signal ${m} min ago`, asg_btn: 'Offer', asg_none: 'No online, free driver right now.', asg_resto: 'Waiting for the restaurant to accept.', asg_wait: n => `Offered to ${n}: waiting for an answer (2 min).`, asg_other: 'other service' });

Object.assign(ADM.fr, { s_map: 'Carte en direct', sd_map: 'Les chauffeurs en ligne en ce moment, mis à jour en direct.', map_n: n => `${n} chauffeur(s) en ligne`, map_none: 'Aucun chauffeur en ligne avec une position pour le moment.', map_busy: 'en course', map_free: 'libre', map_seen: m => `vu il y a ${m} min` });
Object.assign(ADM.ar, { s_map: 'الخريطة المباشرة', sd_map: 'السائقون المتصلون الآن، تُحدّث مباشرة.', map_n: n => `${n} سائق متصل`, map_none: 'لا يوجد سائق متصل مع موقع حالياً.', map_busy: 'في رحلة', map_free: 'متاح', map_seen: m => `آخر ظهور قبل ${m} د` });
Object.assign(ADM.en, { s_map: 'Live map', sd_map: 'Drivers online right now, updated live.', map_n: n => `${n} driver(s) online`, map_none: 'No online driver with a position right now.', map_busy: 'on a trip', map_free: 'free', map_seen: m => `seen ${m} min ago` });

Object.assign(ADM.fr, { rv_title: (n, a) => `${n} avis clients · ${a} ★` });
Object.assign(ADM.ar, { rv_title: (n, a) => `${n} تقييمات الزبائن · ${a} ★` });
Object.assign(ADM.en, { rv_title: (n, a) => `${n} client reviews · ${a} ★` });
Object.assign(ADM.fr, { map_stale: 'pas de signal GPS récent (appli en arrière-plan ?)', map_live: 'mise à jour en direct', map_none: 'Aucun chauffeur en ligne pour le moment.' });
Object.assign(ADM.ar, { map_stale: 'لا توجد إشارة GPS حديثة (التطبيق في الخلفية؟)', map_live: 'تحديث مباشر', map_none: 'لا يوجد سائق متصل حالياً.' });
Object.assign(ADM.en, { map_stale: 'no recent GPS signal (app in background?)', map_live: 'live updates', map_none: 'No driver online right now.' });
Object.assign(ADM.fr, { asg_off: 'hors ligne : recevra une notification', asg_gOn: 'En ligne', asg_gOff: 'Hors ligne (notification)', asg_waitOff: n => `Proposée à ${n} (hors ligne) : notification envoyée, il a 20 min pour se connecter et accepter.`, asg_undo: 'Annuler la proposition', asg_wait: n => `Proposée à ${n} : en attente de sa réponse.` });
Object.assign(ADM.ar, { asg_off: 'غير متصل: سيصله إشعار', asg_gOn: 'متصل', asg_gOff: 'غير متصل (إشعار)', asg_waitOff: n => `مقترح على ${n} (غير متصل): أُرسل إشعار، أمامه 20 دقيقة للاتصال والقبول.`, asg_undo: 'إلغاء الاقتراح', asg_wait: n => `مقترح على ${n}: بانتظار رده.` });
Object.assign(ADM.en, { asg_off: 'offline: will get a notification', asg_gOn: 'Online', asg_gOff: 'Offline (notification)', asg_waitOff: n => `Offered to ${n} (offline): notification sent, 20 min to go online and accept.`, asg_undo: 'Cancel offer', asg_wait: n => `Offered to ${n}: waiting for an answer.` });
Object.assign(ADM.fr, { al_t: "Journal d'audit", al_s: "Chaque modification faite depuis l'administration (qui, quoi, quand). Personne ne peut le modifier ni l'effacer.", al_none: 'Aucune action enregistrée pour le moment.' });
Object.assign(ADM.ar, { al_t: 'سجل التدقيق', al_s: 'كل تعديل يتم من لوحة الإدارة (من، ماذا، متى). لا يمكن لأحد تعديله أو حذفه.', al_none: 'لا توجد عمليات مسجلة حتى الآن.' });
Object.assign(ADM.en, { al_t: 'Audit log', al_s: 'Every change made from the admin panel (who, what, when). Nobody can edit or delete it.', al_none: 'No actions recorded yet.' });
Object.assign(ADM.fr, { pf_t: 'Démarrages lents (diagnostic)', pf_s: "Quand une appli met plus de 8 s à s'ouvrir, elle envoie ses étapes (temps en ms) et le type d'appareil, sans donnée personnelle.", pf_none: 'Aucun démarrage lent signalé.' });
Object.assign(ADM.ar, { pf_t: 'حالات الفتح البطيء (تشخيص)', pf_s: 'عندما يحتاج التطبيق أكثر من 8 ثوانٍ ليفتح، يرسل مراحل التشغيل (بالميلي ثانية) ونوع الجهاز، بدون أي معلومات شخصية.', pf_none: 'لا توجد حالات فتح بطيء حتى الآن.' });
Object.assign(ADM.en, { pf_t: 'Slow starts (diagnostics)', pf_s: 'When an app takes more than 8 s to open, it sends its steps (ms) and device type, no personal data.', pf_none: 'No slow start reported yet.' });
Object.assign(ADM.fr, { sos_t: n => `Alertes SOS à traiter (${n})`, sos_map: 'Position', sos_done: 'Traité', del_t: n => `Demandes de suppression de compte (${n})`, del_s: 'À traiter sous 30 jours. « Supprimer les données » efface le profil et les pièces d’identité ; les commandes passées restent pour la comptabilité.', del_do: 'Supprimer les données' });
Object.assign(ADM.ar, { sos_t: n => `تنبيهات طوارئ بحاجة لمعالجة (${n})`, sos_map: 'الموقع', sos_done: 'تمت المعالجة', del_t: n => `طلبات حذف الحساب (${n})`, del_s: 'تُعالج خلال 30 يوماً. «حذف البيانات» يمسح الملف الشخصي وصور الهوية؛ الطلبات السابقة تبقى للمحاسبة.', del_do: 'حذف البيانات' });
Object.assign(ADM.en, { sos_t: n => `SOS alerts to handle (${n})`, sos_map: 'Location', sos_done: 'Handled', del_t: n => `Account deletion requests (${n})`, del_s: 'Handle within 30 days. “Delete data” erases the profile and ID photos; past orders stay for accounting.', del_do: 'Delete data' });
Object.assign(ADM.fr, { a_delAcc: 'Supprimer le compte', a_confirmAcc: 'Confirmer : supprimer définitivement' });
Object.assign(ADM.ar, { a_delAcc: 'حذف الحساب', a_confirmAcc: 'تأكيد: حذف نهائي' });
Object.assign(ADM.en, { a_delAcc: 'Delete account', a_confirmAcc: 'Confirm: delete permanently' });
Object.assign(ADM.fr, { ex_lic: 'Permis', ex_ins: 'Assurance', ex_reg: 'Carte grise', ex_warn: 'Documents expirés ou bientôt :', bon_won: k => `Prime de la semaine gagnée (${k} courses) : à verser` });
Object.assign(ADM.ar, { ex_lic: 'الرخصة', ex_ins: 'التأمين', ex_reg: 'الميكانيك', ex_warn: 'وثائق منتهية أو قريبة الانتهاء:', bon_won: k => `ربح مكافأة الأسبوع (${k} مهمة): يجب دفعها` });
Object.assign(ADM.en, { ex_lic: 'Licence', ex_ins: 'Insurance', ex_reg: 'Registration', ex_warn: 'Documents expired or expiring:', bon_won: k => `Weekly bonus earned (${k} jobs): to pay` });
Object.assign(ADM.fr, { rep_t: n => `Signalements des chauffeurs (${n})` });
Object.assign(ADM.ar, { rep_t: n => `بلاغات السائقين (${n})` });
Object.assign(ADM.en, { rep_t: n => `Driver reports (${n})` });
Object.assign(ADM.fr, { tk_t: n => `Réclamations à traiter (${n})`, tk_c_order: 'Commande', tk_c_pay: 'Paiement / remboursement', tk_c_driver: 'Chauffeur / client', tk_c_app: 'Application', tk_c_other: 'Autre', tk_new: 'nouveau message', tk_ans: 'répondu', tk_reply: 'Réponse de l’équipe…', tk_send: 'Répondre', tk_close: 'Clôturer' });
Object.assign(ADM.ar, { tk_t: n => `شكاوى بحاجة لمعالجة (${n})`, tk_c_order: 'طلب', tk_c_pay: 'دفع / استرداد', tk_c_driver: 'سائق / زبون', tk_c_app: 'التطبيق', tk_c_other: 'أخرى', tk_new: 'رسالة جديدة', tk_ans: 'تم الرد', tk_reply: 'ردّ الفريق…', tk_send: 'ردّ', tk_close: 'إغلاق' });
Object.assign(ADM.en, { tk_t: n => `Complaints to handle (${n})`, tk_c_order: 'Order', tk_c_pay: 'Payment / refund', tk_c_driver: 'Driver / customer', tk_c_app: 'App', tk_c_other: 'Other', tk_new: 'new message', tk_ans: 'answered', tk_reply: 'Team answer…', tk_send: 'Reply', tk_close: 'Close' });
Object.assign(ADM.fr, { rc_l: c => `Commission de ce restaurant (%) — vide = ${c} %`, late_t: n => `Commandes en retard (${n})`, cs_t: 'Clients', cs_all: 'Inscrits', cs_new: 'Nouveaux (7 j)', cs_act: 'Actifs (30 j)' });
Object.assign(ADM.ar, { rc_l: c => `عمولة هذا المطعم (%) — فارغ = ${c} %`, late_t: n => `طلبات متأخرة (${n})`, cs_t: 'الزبائن', cs_all: 'المسجلون', cs_new: 'جدد (7 أيام)', cs_act: 'نشطون (30 يوماً)' });
Object.assign(ADM.en, { rc_l: c => `This restaurant's commission (%) — empty = ${c} %`, late_t: n => `Late orders (${n})`, cs_t: 'Customers', cs_all: 'Registered', cs_new: 'New (7 d)', cs_act: 'Active (30 d)' });
Object.assign(ADM.fr, { br_l: n => `${n} branche${n > 1 ? 's' : ''}` });
Object.assign(ADM.ar, { br_l: n => `${n} فرع` });
Object.assign(ADM.en, { br_l: n => `${n} branch${n > 1 ? 'es' : ''}` });
