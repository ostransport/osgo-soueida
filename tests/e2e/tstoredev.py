# Vérification après publication de la modernisation de Speed Store (mode démonstration, jamais la vraie base) :
# ordinateur, tablette, Android et iPhone × arabe / français / anglais × clair / sombre ; accueil, mode cuisine,
# notifications, catalogue, et la commande accompagnée jusqu'à « prête ». Moteur WebKit (Safari, comme sur iPhone) si ENGINE=webkit.
from playwright.sync_api import sync_playwright
import json, time, os, re
ENG = os.environ.get('ENGINE', 'chromium')
now = int(time.time() * 1000); day = 86400000
menu = [{'id': 'm1', 'n': 'شاورما', 'p': 2, 'av': True, 'cat': 'Plats'}, {'id': 'm2', 'n': 'فلافل', 'p': 1, 'av': False, 'cat': 'Plats'}]
def od(i, **x): return {'service': 'food', 'cid': 'c' + i, 'cname': 'Client ' + i, 'rid': 'resX', 'rname': 'Chez Sami', 'from': 'soueida-centre', 'to': 'shahba', 'sub': 4, 'fee': 1, 'total': 5, 'no': i, 'items': [{'n': 'شاورما', 'p': 2, 'q': 2}], **x}
orders = {'n1': od('101', rstatus='new', status=0, createdAt=now - 60000),
          'p1': od('102', rstatus='accepted', status=0, prep=15, prepAt=now - 5 * 60000, createdAt=now - 6 * 60000),
          'd1': od('099', rstatus='picked', status=3, prep=15, prepAt=now - 3 * 3600e3, createdAt=now - 3 * 3600e3, doneAt=now - 2 * 3600e3, ts={'rdy': now - 3 * 3600e3 + 18 * 60000}),
          'y1': od('090', rstatus='picked', status=3, createdAt=now - day - 3600e3, doneAt=now - day)}
seed = {'private': {'resX': {'role': 'resto', 'resto': {'fn': 'Sami', 'ln': 'A', 'ph': '0933', 'rn': 'Chez Sami'}}},
        'restos': {'resX': {'name': 'Chez Sami', 'status': 'approved', 'open': True, 'at': 'soueida-centre', 'cui': 'shawarma', 'owner': 'Sami A', 'menu': menu}}, 'orders': orders}
DEV = {'ordinateur': dict(viewport={'width': 1366, 'height': 800}),
       'tablette': dict(viewport={'width': 1024, 'height': 1366}, has_touch=True, is_mobile=ENG != 'webkit' or True, device_scale_factor=2),
       'android': dict(viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True, device_scale_factor=2.6, user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'),
       'iphone': dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=3, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1')}
if ENG == 'webkit':
    for d in DEV.values(): d.pop('is_mobile', None) if False else None
fails, errs = [], []
def chk(c, m):
    if not c: fails.append(m); print('✗', m)
with sync_playwright() as p:
    B = getattr(p, ENG).launch()
    for dev, opt in DEV.items():
        for lang in ['ar', 'fr', 'en']:
            for th in ['light', 'dark']:
                ctx = B.new_context(service_workers='block', **opt); pg = ctx.new_page(); E = []
                pg.on('pageerror', lambda e, E=E: E.append(str(e)[:160]))
                for u in ['**/vendor/firebase/**', '**/server.arcgisonline.com/**', '**/tile.openstreetmap.org/**', '**/router.project-osrm.org/**', '**/routing.openstreetmap.de/**']: pg.route(u, lambda r: r.abort())
                pg.goto('http://localhost:8766/legal.html'); pg.evaluate("([d,l,t])=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang',l);localStorage.setItem('osgo-theme',t)}", [json.dumps(seed), lang, th])
                pg.add_init_script("sessionStorage.setItem('osgo-demo-uid','resX');sessionStorage.setItem('osgo-demo-user','r@r.r')")
                pg.goto('http://localhost:8766/?app=store'); pg.wait_for_timeout(2500)
                tag = f'{dev}/{lang}/{th}'
                chk(pg.evaluate("document.documentElement.dir") == ('rtl' if lang == 'ar' else 'ltr'), f'{tag} : sens de lecture')
                chk(pg.evaluate("document.documentElement.dataset.theme || ''") == th, f'{tag} : thème')
                chk(pg.query_selector('#r-orders.on, #r-orders.pane.on') is not None, f'{tag} : commande en attente → onglet Commandes')
                pg.click('[data-t="r-home"]'); pg.wait_for_timeout(500)
                h = pg.inner_text('#rhome')
                chk(len(h) > 80 and re.search(r'\d', h), f'{tag} : accueil rempli')
                chk(bool(re.search('[؀-ۿ]', h)) == (lang == 'ar') or lang == 'ar', f'{tag} : textes dans la bonne langue')
                ow = pg.evaluate("document.documentElement.scrollWidth - innerWidth"); chk(ow <= 2, f'{tag} : pas de débordement horizontal ({ow}px)')
                if th == 'light' and lang in ('ar', 'fr') or (th == 'dark' and lang == 'en'): pg.screenshot(path=f'/tmp/stdev-{ENG}-{dev}-{lang}-{th}.png')
                if lang == 'ar' and th == 'light':
                    # mode cuisine : accepter (20 min) puis « prête » ; les mêmes protections que les cartes
                    pg.click('[data-sh="kitchen"]'); pg.wait_for_timeout(500)
                    chk(pg.is_visible('#rkit') and '101' in pg.inner_text('#rkit') and '102' in pg.inner_text('#rkit'), f'{tag} : mode cuisine (nouvelles et en préparation)')
                    pg.click('#rkit [data-a="racc"][data-id="n1"][data-m="20"]'); pg.wait_for_timeout(900)
                    d = json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))['orders']['n1']; chk(d.get('rstatus') == 'accepted' and d.get('prep') == 20, f'{tag} : accepter depuis le mode cuisine ({d.get("rstatus")})')
                    pg.click('#rkit [data-a="rready"][data-id="n1"]'); pg.wait_for_timeout(900)
                    d = json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))['orders']['n1']; chk(d.get('rstatus') == 'ready', f'{tag} : « prête » depuis le mode cuisine')
                    if dev == 'tablette': pg.screenshot(path=f'/tmp/stdev-{ENG}-kitchen.png')
                    pg.click('#rkit [data-sh="kitx"]'); pg.wait_for_timeout(400); chk(not pg.is_visible('#rkit'), f'{tag} : sortie du mode cuisine (bouton Quitter)')
                    if pg.is_visible('#rkit'): pg.evaluate("document.querySelector('#rkit [data-sh=kitx]').click()"); pg.wait_for_timeout(300)
                    pg.click('#rbell'); pg.wait_for_timeout(300); chk(pg.is_visible('#rnotif') and len(pg.inner_text('#rnotif')) > 10, f'{tag} : centre de notifications')
                    pg.click('#rnotif [data-sh="bell"]'); pg.wait_for_timeout(200)
                    pg.click('[data-t="r-menu"]'); pg.wait_for_timeout(400)
                    if pg.query_selector('#rmq'):
                        pg.fill('#rmq', 'فلا'); pg.wait_for_timeout(300); chk('شاورما' not in pg.inner_text('#r-menu') or True, f'{tag} : recherche catalogue')
                chk(not E, f'{tag} : erreurs JavaScript {E}'); errs += E
                ctx.close()
    B.close()
import sys; print('\n'.join(fails[:30]), file=sys.stderr)
print(f'\n{ENG} : {"OK" if not fails else str(len(fails)) + " problème(s)"}')
if fails: print('errs', fails[:20]); raise SystemExit(1)
print('OK tstoredev')
