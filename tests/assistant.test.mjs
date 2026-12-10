// Assistant automatique Speed : différentes formulations en arabe syrien, fautes d'orthographe, langage naturel.
// Ce qu'il ne comprend pas renvoie null → la conversation est transférée à un employé.
import { answer, HELP_DEFAULT } from '../js/guide.js';
let pass = 0, fail = 0; const t = (n, ok, x = '') => { ok ? pass++ : fail++; console.log(ok ? '✓' : '✗', n, ok ? '' : JSON.stringify(x)); };
const F = HELP_DEFAULT.faq, id = q => (answer(F, q, 'ar') || {}).id || null;
const cases = {
  pay: ['كيف بدفع؟', 'شلون بدي ادفع', 'بدي ادفع كاش', 'فيني ادفع بالرصيد؟', 'الدفغ كيف', 'كيف بدفع حق الطلبيه', 'شو طرق الدفع', 'how do I pay'],
  price: ['قديش السعر', 'قديش حق التوصيل', 'كم السعر', 'غالي التوصيل؟', 'اديش التكلفه'],
  where: ['وين طلبي', 'وين طلبيتي', 'الطلب تأخر كتير', 'لسا ما اجا الاوردر', 'ايمتى بيوصل طلبي', 'وينو الاوردر تبعي', 'where is my order'],
  human: ['بدي احكي مع حدا', 'بدي موظف', 'بدي احكي مع شخص من سبيد', 'وصلني لموظف', 'بدي مسؤول', 'talk to a human'],
  cancel: ['كيف بلغي الطلب', 'بدي الغي الاوردر', 'كنسل الطلبيه'],
  addr: ['وين بحط عنواني', 'كيف بكتب العنوان', 'عنوانى غلط', 'كيف حدد موقعي عالخريطه'],
  account: ['نسيت كلمة السر', 'نسيت الباسورد', 'لازم سجل حساب؟'],
  how: ['كيف اطلب اكل', 'كيف بطلب', 'كيف اطلپ', 'طريقه الطلب']
};
for (const [k, L] of Object.entries(cases)) L.forEach(q => t(`« ${q} » → ${k}`, id(q) === k, id(q)));
['قرنبيط فضائي', 'ازرق بنفسجي طائر', 'xyz'].forEach(q => t(`not understood « ${q} » → transfer to an agent`, id(q) === null, id(q)));
const pro = HELP_DEFAULT.faqPro, pid = q => (answer(pro, q, 'ar') || {}).id || null;
t('driver: « الجي بي اس ما عم يشتغل » → GPS help', pid('الجي بي اس ما عم يشتغل') === 'p-gps', pid('الجي بي اس ما عم يشتغل'));
t('driver: « كيف باخد مصاريي » → earnings', pid('كيف باخد مصاريي') === 'p-pay', pid('كيف باخد مصاريي'));
console.log(`\n${pass} OK, ${fail} FAIL`); process.exit(fail ? 1 : 0);
