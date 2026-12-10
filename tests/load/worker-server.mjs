// Le service speed-security (Cloudflare Worker) servi en local pour le test de charge : même code, branché sur les émulateurs.
// Notifications simulées (FAKE_PUSH : rien n'est envoyé à de vrais téléphones), TURN simulé (aucun appel à Cloudflare).
import http from 'node:http';
import { handle } from '../../workers/security/core.js';
const P = process.env.PROJECT || 'speed-test';
const ENV = { EMU: '1', PROJECT: P, IDT_BASE: 'http://127.0.0.1:9099/identitytoolkit.googleapis.com', FS_BASE: `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`,
  API_KEY: 'fake-key', FAKE_PUSH: '1', FAKE_TURN: '1', TURN_KEY_ID: 'k', TURN_KEY_API_TOKEN: 't' };
let n = 0, pushes = 0;
const deps = { sent: { push: () => { pushes++; } } };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await handle(new Request('https://speed-security.local' + req.url, { method: req.method, headers: { ...req.headers, origin: 'https://speedsweida.com' }, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined }), ENV, deps);
  n++; res.writeHead(r.status, { 'Content-Type': 'application/json' }); res.end(await r.text());
}).listen(8787, () => console.log('speed-security local :8787'));
setInterval(() => { if (n) console.log(`worker : ${n} requêtes, ${pushes} notifications simulées`); }, 60000).unref();
