// Messages « Speed Security » (arabe, de droite à gauche, logo Speed intégré, lisibles sur téléphone)
import { frame, esc } from '../topup/mail.js';
const codeBox = c => `<div style="background:#0b0b0b;color:#00c2ff;font-size:34px;font-weight:bold;letter-spacing:10px;text-align:center;padding:18px 10px;border-radius:12px;direction:ltr;font-family:Consolas,monospace">${esc(c)}</div>`;
const warn = `<p style="margin:16px 0 0;background:#fff7ed;border-right:4px solid #d97706;padding:10px 12px;border-radius:6px;font-size:13px">لا تشارك هذا الرمز مع أي شخص، حتى لو قال إنه من فريق Speed. إذا لم تطلب هذا الرمز، تجاهل هذه الرسالة.</p>`;

export const verifyHtml = ({ code }) => frame('تأكيد البريد الإلكتروني', `<p style="margin:0 0 12px"><b>مرحباً بك في Speed 👋</b></p>
<p style="margin:0 0 16px">لإكمال إنشاء حسابك، أدخل رمز التأكيد التالي في التطبيق:</p>${codeBox(code)}
<p style="margin:14px 0 0;color:#444">الرمز صالح لمدة <b>5 دقائق</b> ولمرة واحدة فقط.</p>${warn}`);

export const resetHtml = ({ code }) => frame('إعادة تعيين كلمة المرور', `<p style="margin:0 0 12px"><b>إعادة تعيين كلمة المرور</b></p>
<p style="margin:0 0 16px">تلقّينا طلباً لإعادة تعيين كلمة المرور لحسابك في Speed. أدخل هذا الرمز في التطبيق ثم اختر كلمة مرور جديدة:</p>${codeBox(code)}
<p style="margin:14px 0 0;color:#444">الرمز صالح لمدة <b>5 دقائق</b> ولمرة واحدة فقط.</p>${warn}`);

export const changedHtml = ({ date }) => frame('تم تغيير كلمة المرور', `<p style="margin:0 0 12px"><b>تم تغيير كلمة المرور ✅</b></p>
<p style="margin:0 0 12px">تمّ تغيير كلمة المرور لحسابك في Speed بنجاح${date ? ` بتاريخ <span style="direction:rtl">${esc(date)}</span>` : ''}. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.</p>
<p style="margin:0;background:#fdecec;border-right:4px solid #c0392b;padding:10px 12px;border-radius:6px;font-size:13px">إذا لم تقم بهذا التغيير، استخدم فوراً «نسيت كلمة المرور؟» في التطبيق لاستعادة حسابك، وتواصل مع فريق Speed.</p>`);
