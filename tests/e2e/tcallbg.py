# Speed Connect, appli en arrière-plan (logique de la page, Android simulé) :
# 1) appel reçu pendant que la page est cachée → écran d'appel natif demandé (nom public, rôle, n° de commande, expiration), plus de sonnerie de la page ;
# 2) répondu depuis l'écran natif → la page prend l'appel (/c/answer) dès son retour, sans nouvel appui ;
# 3) appel annulé par l'appelant → la sonnerie native est arrêtée ;
# 4) retour dans l'appli pendant la sonnerie (sans réponse native) → la page sonne de nouveau et l'écran natif s'efface.
from playwright.sync_api import sync_playwright
import json
H = r'''
<!doctype html><meta charset="utf-8"><body><script type="module">
import { initConnect } from '/js/connect.js';
let hidden = false; Object.defineProperty(document, 'hidden', { get: () => hidden }); Object.defineProperty(document, 'visibilityState', { get: () => hidden ? 'hidden' : 'visible' });
const subs = []; let calls = [];
const store = { watch: (c, f, cb) => { subs.push(cb); return () => {}; }, watchDoc: (c, id, cb) => { return () => {}; }, get: async () => null, put: async () => {} };
const L = window.L = { native: [], stop: [], api: [], pend: '' };
const cx = initConnect({ store: () => store, uid: () => 'me', lang: () => 'ar', demo: false, toast: () => {},
  api: async (p, b) => { L.api.push([p, b]); return p === '/c/answer' ? { ok: true, startAt: Date.now(), max: 120 } : { ok: true }; },
  nativeCall: o => { L.native.push(o); }, nativeStop: (id, over) => { L.stop.push([id, over]); },
  pending: async () => { const x = L.pend; L.pend = ''; return x; } });
cx.watch();
window.T = {
  hide: v => { hidden = v; document.dispatchEvent(new Event('visibilitychange')); },
  ring: (id, st = 'ring') => subs.forEach(cb => cb([{ id, st, at: Date.now(), tos: ['me'], from: 'x', fr: 'c', nm: 'Maher', label: 'n° 063', max: 120 }])),
  state: () => cx.state(), acc: id => cx.acceptId(id) };
window.ready = true;
</script>'''
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(permissions=['microphone']); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/tcallbg.html', lambda r: r.fulfill(status=200, content_type='text/html', body=H))
    pg.goto('http://localhost:8766/tcallbg.html'); pg.wait_for_function('window.ready')
    L = lambda: pg.evaluate('window.L')
    # 1) appel reçu, page cachée
    pg.evaluate("T.hide(true)"); pg.evaluate("T.ring('vabc1')"); pg.wait_for_timeout(300)
    n = L()['native']; print(n)
    assert n and n[0]['id'] == 'vabc1' and n[0]['nm'] == 'Maher' and n[0]['fr'] == 'c' and n[0]['no'] == 'n° 063' and n[0]['exp'] > 0, 'écran d’appel natif demandé'
    assert not any(ch.isdigit() and len(ch) > 6 for ch in json.dumps(n)), 'aucun numéro'
    # 2) répondu depuis l'écran natif, puis retour dans l'appli
    pg.evaluate("window.L.pend='vabc1'"); pg.evaluate("T.hide(false)"); pg.wait_for_timeout(1200)
    print(L()['api'])
    assert any(a[0] == '/c/answer' and a[1]['id'] == 'vabc1' for a in L()['api']), 'appel pris par la page après réponse native'
    assert any(s[0] == 'vabc1' for s in L()['stop']), 'sonnerie native arrêtée'
    pg.evaluate("T.ring('vabc1','ended')"); pg.wait_for_timeout(3000)
    # 3) appel annulé par l'appelant pendant la sonnerie native
    pg.evaluate("window.L.stop=[]; window.L.native=[]"); pg.evaluate("T.hide(true)"); pg.evaluate("T.ring('vabc2')"); pg.wait_for_timeout(300)
    assert L()['native'] and L()['native'][0]['id'] == 'vabc2'
    pg.evaluate("T.ring('vabc2','cancelled')"); pg.wait_for_timeout(400)
    assert any(s[0] == 'vabc2' for s in L()['stop']), 'appel annulé : sonnerie native arrêtée'
    pg.wait_for_timeout(3000)
    # 4) retour dans l'appli sans réponse native : la page reprend la sonnerie
    pg.evaluate("window.L.stop=[]"); pg.evaluate("T.ring('vabc3')"); pg.wait_for_timeout(300)
    pg.evaluate("T.hide(false)"); pg.wait_for_timeout(500)
    st = pg.evaluate("T.state()"); print(st and st.get('st'))
    assert st and st['st'] == 'ring' and any(s[0] == 'vabc3' and s[1] is False for s in L()['stop']), 'retour dans l’appli : la page sonne, l’écran natif s’efface'
    assert not errs, errs; b.close(); print('OK tcallbg')
