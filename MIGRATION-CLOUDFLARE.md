# نقل استضافة Speed إلى Cloudflare Pages

الكود يبقى على GitHub. كل تعديل على الفرع `main` يمرّ أولاً باختبارات قواعد Firebase، وإذا نجحت يُنشر تلقائياً على Cloudflare Pages (`.github/workflows/cloudflare.yml`).
GitHub Pages يبقى يعمل كما هو حتى ننقل النطاق. قاعدة بيانات Firebase والحسابات والطلبات لا تتغير إطلاقاً (الموقع فقط هو الذي ينتقل).

خطة Cloudflare المجانية تكفي: عرض نطاق غير محدود، و500 عملية نشر في الشهر. لا يُفعَّل أي شيء مدفوع.

## الخطوة 1: حساب Cloudflare ومفتاح النشر (مرة واحدة)
1. أنشئ حساباً مجانياً على https://dash.cloudflare.com/sign-up
2. انسخ **Account ID**: يظهر في الصفحة الرئيسية لحسابك، يمين الشاشة.
3. أنشئ مفتاحاً: My Profile ← API Tokens ← Create Token ← Create Custom Token.
   - الاسم: `speed-deploy`
   - الصلاحية: Account ← **Cloudflare Pages** ← **Edit**
   - ثم Continue ← Create Token، وانسخ المفتاح (يظهر مرة واحدة فقط).
4. في GitHub: https://github.com/speedsweida/speed/settings/secrets/actions ← New repository secret:
   - `CLOUDFLARE_API_TOKEN` = المفتاح
   - `CLOUDFLARE_ACCOUNT_ID` = Account ID
5. شغّل النشر الأول: https://github.com/speedsweida/speed/actions/workflows/cloudflare.yml ← Run workflow.

النتيجة: نسخة تجريبية على **https://speedsweida.pages.dev**، والموقع الرسمي speedsweida.com لم يتغير.

## الخطوة 2: السماح لـ Firebase بالنسخة التجريبية
Firebase Console ← Authentication ← Settings ← Authorized domains ← Add domain ← `speedsweida.pages.dev`

## الخطوة 3: الاختبار قبل النقل
- Speed Go: https://speedsweida.pages.dev
- Speed Driver: https://speedsweida.pages.dev/?app=driver
- Speed Store: https://speedsweida.pages.dev/?app=store
- فحص السرعة من سوريا: **https://speedsweida.pages.dev/diag.html**، ونقارنه بـ https://speedsweida.com/diag.html

## الخطوة 4: نقل النطاق speedsweida.com (فقط بعد نجاح الاختبار)
1. Cloudflare ← Add a domain ← `speedsweida.com` ← الخطة **Free**.
2. Cloudflare يعطيك عنوانَي Nameservers. ضعهما عند الشركة التي اشتريت منها النطاق، مكان الحاليين.
   تأكد قبلها أن Cloudflare نسخ كل سجلات DNS الحالية (البريد إن وُجد).
3. Workers & Pages ← speedsweida ← Custom domains ← أضف `speedsweida.com` و`www.speedsweida.com`.
4. انتظر حتى تصبح الحالة Active (من دقائق إلى 24 ساعة). خلال هذه المدة يبقى GitHub Pages يخدم الزوار، فلا يتوقف شيء.
5. بعد التأكد: احذف ملف `CNAME` من GitHub Pages (Settings ← Pages)، أو اترك GitHub Pages كنسخة احتياطية.

التطبيقات (APK) تفتح `https://speedsweida.com`، فهي تنتقل تلقائياً بدون أي تحديث للتطبيق.
