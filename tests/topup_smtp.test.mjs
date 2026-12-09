// Envoi SMTP + message arabe, contre un faux serveur (aucun e-mail réel)
import { sendMail } from '../workers/topup/smtp.js'; import { mime, topupHtml } from '../workers/topup/mail.js';
import { fakeSmtp, nodeConnect, htmlOf } from './smtp_fake.mjs';
let fail = 0; const t = (n, ok, x = '') => { if (!ok) fail++; console.log(ok ? '✓' : '✗', n, ok ? '' : x); };
const S = await fakeSmtp();
const html = topupHtml({ name: 'لينا', amt: 1500, rate: 134.5, code: 'SPD-ABCD-EFGH-JKLM', ref: 'SC-77', date: 'اليوم' });
const r = await sendMail({ connect: nodeConnect, host: '127.0.0.1', port: S.port, user: 'topup@speedsweida.com', pass: 'bon-mot-de-passe', from: 'topup@speedsweida.com', to: 'lina@exemple.com', data: mime({ from: 'topup@speedsweida.com', fromName: 'Speed Top-Up', to: 'lina@exemple.com', subject: 'رمز شحن رصيدك في Speed', html }) });
t('e-mail accepted by the server', r.ok && S.mails.length === 1);
const m = S.mails[0] || {}, h = htmlOf(m.data || '');
t('sent from topup@ to the client', m.from === 'topup@speedsweida.com' && m.to === 'lina@exemple.com');
t('Arabic subject encoded', /Subject: =\?UTF-8\?B\?/.test(m.data));
t('sender name « Speed Top-Up »', m.data.includes('From: =?UTF-8?B?' + Buffer.from('Speed Top-Up').toString('base64') + '?= <topup@speedsweida.com>'));
t('HTML in Arabic, right to left, with the code', h.includes('dir="rtl"') && h.includes('SPD-ABCD-EFGH-JKLM') && h.includes('مرحباً لينا'));
t('amount in dollars and old Syrian pounds', h.includes('$15.00') && h.includes('201,750 ل.س'), h.match(/قيمة الرصيد[^<]*<\/b>[^\n]*/)?.[0]);
t('official logo embedded (no remote image)', /Content-ID: <speedlogo>/.test(m.data) && h.includes('cid:speedlogo'));
let err = ''; try { await sendMail({ connect: nodeConnect, host: '127.0.0.1', port: S.port, user: 'topup@speedsweida.com', pass: 'faux', from: 'topup@speedsweida.com', to: 'x@y.z', data: 'x' }); } catch (e) { err = e.message; }
t('wrong password refused, nothing sent', /535/.test(err) && S.mails.length === 1, err);
S.close(); console.log(`\n${8 - fail} OK, ${fail} FAIL`); process.exit(fail ? 1 : 0);
