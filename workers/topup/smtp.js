// Client SMTP minimal (TLS implicite, port 465) pour Cloudflare Workers.
// `connect` est fourni par l'appelant (cloudflare:sockets en production, tls de Node dans les tests).
// Les identifiants ne sortent jamais du serveur : ils viennent des secrets du Worker.
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64 = s => { let b = ''; for (const x of enc.encode(s)) b += String.fromCharCode(x); return btoa(b); };
export async function sendMail({ connect, host, port = 465, user, pass, from, to, data, helo = 'speedsweida.com', timeoutMs = 20000 }) {
  const sock = connect({ hostname: host, port }, { secureTransport: 'on', allowHalfOpen: false });
  const w = sock.writable.getWriter(), r = sock.readable.getReader();
  let buf = '', log = [];
  const deadline = Date.now() + timeoutMs;
  async function reply() {
    // lit une réponse complète (éventuellement sur plusieurs lignes « 250-… » puis « 250 … »)
    for (;;) {
      const lines = buf.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) if (/^\d{3} /.test(lines[i])) {
        const all = lines.slice(0, i + 1); buf = lines.slice(i + 1).join('\r\n');
        const code = +lines[i].slice(0, 3); log.push(lines[i].slice(0, 80)); return { code, text: all.join('\n') };
      }
      if (Date.now() > deadline) throw new Error('SMTP : délai dépassé');
      const { value, done } = await r.read(); if (done) throw new Error('SMTP : connexion fermée');
      buf += dec.decode(value, { stream: true });
    }
  }
  const send = async s => w.write(enc.encode(s + '\r\n'));
  async function cmd(s, ok, hide) { if (s != null) { await send(s); log.push('> ' + (hide ? '***' : s.slice(0, 60))); } const x = await reply(); if (!ok.includes(x.code)) throw new Error(`SMTP ${x.code} : ${x.text.slice(0, 160)}`); return x; }
  try {
    await cmd(null, [220]);
    await cmd('EHLO ' + helo, [250]);
    await cmd('AUTH LOGIN', [334]);
    await cmd(b64(user), [334], true);
    await cmd(b64(pass), [235], true);
    await cmd(`MAIL FROM:<${from}>`, [250]);
    await cmd(`RCPT TO:<${to}>`, [250, 251]);
    await cmd('DATA', [354]);
    // « dot-stuffing » : une ligne qui commence par un point est doublée
    await w.write(enc.encode(data.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..') + '\r\n.\r\n'));
    const fin = await cmd(null, [250]);
    try { await send('QUIT'); } catch (e) {}
    return { ok: true, id: (fin.text.match(/queued as\s+(\S+)/i) || fin.text.match(/<([^>]+)>/) || [])[1] || '', log };
  } finally { try { await w.close(); } catch (e) {} try { sock.close && await sock.close(); } catch (e) {} }
}
