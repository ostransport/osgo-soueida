// Textes du portail administrateur — français et arabe
export const ADM = {
  fr: {
    s_dash: 'Tableau de bord', s_orders: 'Commandes', s_drivers: 'Chauffeurs', s_restos: 'Restaurants', s_clients: 'Clients', s_finance: 'Comptabilité', s_settings: 'Tarifs et paramètres', s_team: 'Équipe et accès',
    noAccess: "Vous n'avez accès à aucune section. Demandez au propriétaire de vous donner des droits.",
    k_today: "Commandes aujourd'hui", k_live: 'En cours', k_done: 'Terminées (total)', k_vol: 'Volume terminé', k_comm: 'Commission plateforme', k_online: 'Chauffeurs en ligne', k_open: 'Restaurants ouverts', k_pend: 'Inscriptions à valider',
    recent: 'Dernières commandes', seeAll: 'Tout voir',
    all: 'Tous', f_pending: 'En attente', f_approved: 'Validés', f_suspended: 'Suspendus', f_rejected: 'Refusés', f_live: 'En cours', f_done: 'Terminées', f_cancel: 'Annulées', f_open: 'Ouverts',
    search: 'Rechercher (nom, téléphone…)', none: 'Rien à afficher.',
    st_pending: 'En attente', st_approved: 'Validé', st_suspended: 'Suspendu', st_rejected: 'Refusé',
    a_dossier: 'Dossier', a_hide: 'Masquer', a_ok: 'Valider', a_refuse: 'Refuser', a_suspend: 'Suspendre', a_reactivate: 'Réactiver', a_delete: 'Supprimer', a_confirm: 'Confirmer la suppression ?', a_cancelOrder: 'Annuler la commande', a_close: 'Fermer le restaurant',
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
    team_errPw: 'Mot de passe de 10 caractères minimum.', team_errEmail: 'E-mail invalide.', team_errExists: 'Cet e-mail a déjà un compte. Ajoutez-le depuis la console Firebase.',
    jobs: ['Gérant', 'Comptable', 'Support client', 'Designer', 'Développeur', 'Autre'],
    myAcc: 'Mon compte', newPw: 'Nouveau mot de passe', changePw: 'Changer le mot de passe', pwChanged: 'Mot de passe changé.', pwRelogin: 'Pour changer le mot de passe, déconnectez-vous puis reconnectez-vous, puis réessayez.',
    lockSuspended: 'Votre compte est suspendu. Contactez OS Go.', restoSuspended: 'Restaurant suspendu par OS Go.'
  },
  ar: {
    s_dash: 'لوحة التحكم', s_orders: 'الطلبات', s_drivers: 'السائقون', s_restos: 'المطاعم', s_clients: 'الزبائن', s_finance: 'المحاسبة', s_settings: 'الأسعار والإعدادات', s_team: 'الفريق والصلاحيات',
    noAccess: 'ليس لديك صلاحية لأي قسم. اطلب من المالك منحك الصلاحيات.',
    k_today: 'طلبات اليوم', k_live: 'قيد التنفيذ', k_done: 'المكتملة (الكل)', k_vol: 'قيمة المنجز', k_comm: 'عمولة المنصة', k_online: 'سائقون متصلون', k_open: 'مطاعم مفتوحة', k_pend: 'تسجيلات بانتظار التوثيق',
    recent: 'آخر الطلبات', seeAll: 'عرض الكل',
    all: 'الكل', f_pending: 'بالانتظار', f_approved: 'موثَّقون', f_suspended: 'موقوفون', f_rejected: 'مرفوضون', f_live: 'قيد التنفيذ', f_done: 'مكتملة', f_cancel: 'ملغاة', f_open: 'مفتوحة',
    search: 'بحث (اسم، هاتف…)', none: 'لا يوجد شيء للعرض.',
    st_pending: 'بالانتظار', st_approved: 'موثَّق', st_suspended: 'موقوف', st_rejected: 'مرفوض',
    a_dossier: 'الملف', a_hide: 'إخفاء', a_ok: 'توثيق', a_refuse: 'رفض', a_suspend: 'إيقاف', a_reactivate: 'إعادة تفعيل', a_delete: 'حذف', a_confirm: 'تأكيد الحذف؟', a_cancelOrder: 'إلغاء الطلب', a_close: 'إغلاق المطعم',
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
    team_errPw: 'كلمة مرور من 10 أحرف على الأقل.', team_errEmail: 'بريد إلكتروني غير صحيح.', team_errExists: 'لهذا البريد حساب مسبقًا. أضفه من لوحة Firebase.',
    jobs: ['مدير', 'محاسب', 'خدمة الزبائن', 'مصمم', 'مطوّر', 'أخرى'],
    myAcc: 'حسابي', newPw: 'كلمة مرور جديدة', changePw: 'تغيير كلمة المرور', pwChanged: 'تم تغيير كلمة المرور.', pwRelogin: 'لتغيير كلمة المرور سجّل الخروج ثم الدخول من جديد وأعد المحاولة.',
    lockSuspended: 'حسابك موقوف. تواصل مع OS Go.', restoSuspended: 'المطعم موقوف من OS Go.'
  }
};
// Sections et droits (l'équipe est réservée au propriétaire)
export const SECTIONS = ['dash', 'orders', 'drivers', 'restos', 'clients', 'finance', 'settings', 'team'];
export const PERMS = ['orders', 'drivers', 'restos', 'clients', 'finance', 'settings'];
