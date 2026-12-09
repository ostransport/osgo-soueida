// Faux serveur SMTP (TLS implicite, comme ssl0.ovh.net:465) pour tester l'envoi sans rien envoyer pour de vrai.
import tls from 'node:tls'; import { execSync } from 'node:child_process'; import { mkdtempSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { Readable, Writable } from 'node:stream';
export function fakeSmtp({ user = 'topup@speedsweida.com', pass = 'bon-mot-de-passe' } = {}) {
  const d = mkdtempSync(join(tmpdir(), 'smtp'));
  execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${d}/k.pem -out ${d}/c.pem -days 1 -subj /CN=localhost 2>/dev/null`);
  const mails = [];
  const srv = tls.createServer({ key: readFileSync(d + '/k.pem'), cert: readFileSync(d + '/c.pem') }, s => {
    let buf = '', st = 'cmd', u = '', data = '', m = {};
    s.write('220 faux-smtp prêt\r\n');
    s.on('data', ch => { buf += ch.toString('latin1');
      for (;;) {
        if (st === 'data') { const i = buf.indexOf('\r\n.\r\n'); if (i < 0) return; data = buf.slice(0, i); buf = buf.slice(i + 5); st = 'cmd'; mails.push({ ...m, data: data.replace(/^\.\./gm, '.') }); m = {}; s.write('250 2.0.0 Ok: queued as T' + mails.length + '\r\n'); continue; }
        const i = buf.indexOf('\r\n'); if (i < 0) return; const l = buf.slice(0, i); buf = buf.slice(i + 2);
        if (st === 'user') { u = Buffer.from(l, 'base64').toString(); st = 'pass'; s.write('334 UGFzc3dvcmQ6\r\n'); continue; }
        if (st === 'pass') { st = 'cmd'; const p = Buffer.from(l, 'base64').toString('utf8'); s.write(u === user && p === pass ? '235 ok\r\n' : '535 5.7.8 Authentication failed\r\n'); continue; }
        if (/^EHLO/i.test(l)) s.write('250-faux\r\n250-AUTH LOGIN PLAIN\r\n250 8BITMIME\r\n');
        else if (/^AUTH LOGIN/i.test(l)) { st = 'user'; s.write('334 VXNlcm5hbWU6\r\n'); }
        else if (/^MAIL FROM:/i.test(l)) { m.from = l.slice(10).replace(/[<>]/g, ''); s.write('250 ok\r\n'); }
        else if (/^RCPT TO:/i.test(l)) { m.to = l.slice(8).replace(/[<>]/g, ''); s.write('250 ok\r\n'); }
        else if (/^DATA/i.test(l)) { st = 'data'; s.write('354 go\r\n'); }
        else if (/^QUIT/i.test(l)) { s.end('221 bye\r\n'); }
        else s.write('502 ?\r\n');
      } });
    s.on('error', () => {});
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res({ port: srv.address().port, mails, close: () => srv.close() })));
}
// équivalent Node de cloudflare:sockets.connect (TLS)
export const nodeConnect = ({ hostname, port }) => { const s = tls.connect({ host: hostname, port, rejectUnauthorized: false }); return { readable: Readable.toWeb(s), writable: Writable.toWeb(s), close: () => s.destroy() }; };
// lit le HTML (base64) d'un message MIME capturé
export const htmlOf = raw => { const m = raw.match(/Content-Type: text\/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n([\s\S]*?)\r\n\r\n--/); return m ? Buffer.from(m[1].replace(/\s/g, ''), 'base64').toString('utf8') : ''; };
