// Test de fumée d'un site publié (Cloudflare ou GitHub Pages) : chaque appli s'ouvre, sans erreur JavaScript,
// se connecte à Firebase (pas en mode démo) et affiche son écran. Mesure aussi le temps d'ouverture.
// Usage : node smoke.mjs https://speedsweida.pages.dev
import { chromium } from 'playwright';
const base = (process.argv[2] || 'https://speedsweida.pages.dev').replace(/\/$/, '');
const pages = [
  ['Speed Go', '/?app=go', '#v-client, #v-home'],
  ['Speed Driver', '/?app=driver', '#v-pro, #v-preg, .drive'],
  ['Speed Store', '/?app=store', '#v-resto, #v-rreg'],
  ['Speed Fleet', '/?app=fleet', '#v-fleet, .fleet'],
  ['Legal', '/legal.html', 'section.lg.on'],
  ['Diag', '/diag.html', '#go'],
  ['Rules', '/rules.html', '#cp'],
  ['Share', '/share.html#test', '#t'],
];
const b = await chromium.launch();
let fail = 0;
for (const [name, path, sel] of pages) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage();
  const errs = [], logs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error' || /Firebase indisponible/.test(m.text())) logs.push(m.text()); });
  const t0 = Date.now();
  let ok = true, why = '';
  try {
    const r = await pg.goto(base + path, { waitUntil: 'load', timeout: 60000 });
    if (!r || r.status() >= 400) { ok = false; why = 'HTTP ' + (r && r.status()); }
    await pg.waitForSelector(sel, { state: 'attached', timeout: 30000 });
    await pg.waitForTimeout(4000);
  } catch (e) { ok = false; why = String(e).slice(0, 160); }
  const ms = Date.now() - t0;
  const demo = logs.some(l => /Firebase indisponible/.test(l));
  if (errs.length) { ok = false; why += ' JS: ' + errs[0].slice(0, 160); }
  if (demo && path.includes('app=')) { ok = false; why += ' Firebase non connecté (mode démo)'; }
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(13)} ${String(ms).padStart(6)} ms ${why}`);
  if (!ok) fail++;
  await ctx.close();
}
await b.close();
process.exit(fail ? 1 : 0);
