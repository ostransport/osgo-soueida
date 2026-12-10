# Sécurité des comptes (mode démonstration, aucun e-mail réel) : confirmation de l'e-mail à l'inscription (code à 6 chiffres,
# erreur, renvoi après 60 s), comptes existants non bloqués, « mot de passe oublié » (même réponse pour une adresse inconnue,
# compte téléphone, nouveau mot de passe), section Speed Admin « Sécurité des comptes », arabe.
from playwright.sync_api import sync_playwright
import re
U='http://localhost:8766/'
def new(b, lang='fr', sec=True):
    c=b.new_context(viewport={'width':400,'height':860}, service_workers='block'); pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.route('**/www.gstatic.com/**', lambda r: r.abort()); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.add_init_script(f"localStorage.setItem('osgo-lang','{lang}');" + ("localStorage.setItem('osgo-demo-sec','1');" if sec else ''))
    return c, pg, errs
democode = lambda pg: re.search(r'(\d{6})', pg.inner_text('#secov [data-sec="demo"]')).group(1)
with sync_playwright() as p:
    b=p.chromium.launch()
    # ---- 1) inscription par e-mail → code obligatoire ----
    c, pg, errs = new(b)
    pg.goto(U+'?app=fleet'); pg.wait_for_timeout(2500)
    pg.fill('#reg-fleet [data-au="id"]','lina@exemple.com'); pg.fill('#reg-fleet [data-au="pw"]','ancien12'); pg.fill('#reg-fleet [data-au="pw2"]','ancien12')
    pg.click('#reg-fleet [data-au="go"]'); pg.wait_for_timeout(2000)
    ov = pg.inner_text('#secov'); print(ov[:200])
    assert 'Confirmez votre adresse e-mail' in ov and 'lina@exemple.com' in ov and '5 minutes' in ov, 'écran de confirmation'
    code = democode(pg); rb = pg.query_selector('#secov [data-sec="resend"]')
    assert rb.is_disabled() and '(' in rb.inner_text(), 'renvoi bloqué 60 s avec compte à rebours'
    pg.fill('#secov [data-sec="code"]', '000000' if code != '000000' else '111111'); pg.click('#secov [data-sec="vgo"]'); pg.wait_for_timeout(500)
    assert 'incorrect' in pg.inner_text('#secov [data-sec="err"]'), 'code erroné refusé'
    pg.fill('#secov [data-sec="code"]', 'ab12 3'); assert pg.input_value('#secov [data-sec="code"]') == '123', 'chiffres seulement'
    pg.reload(); pg.wait_for_timeout(2500)
    assert pg.query_selector('#secov'), 'toujours bloqué après rechargement tant que non confirmé'
    assert democode(pg) if pg.query_selector('#secov [data-sec="demo"]') else True
    pg.fill('#secov [data-sec="code"]', code); pg.click('#secov [data-sec="vgo"]'); pg.wait_for_timeout(3000)
    assert not pg.query_selector('#secov'), 'compte activé après le bon code'
    assert 'lina@exemple.com' in pg.evaluate("localStorage.getItem('osgo-demo-ev')"), 'adresse marquée confirmée'
    pg.screenshot(path='/tmp/sec-1.png'); assert not errs, errs; c.close()
    # ---- 2) compte existant (créé avant) : aucune confirmation demandée ----
    c, pg, errs = new(b)
    pg.goto(U+'legal.html'); pg.evaluate("""async()=>{const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ancien12')))].map(x=>x.toString(16).padStart(2,'0')).join('');
      localStorage.setItem('osgo-demo-acc',JSON.stringify({'ancien@exemple.com':{h,uid:'old1'}}));localStorage.setItem('osgo-known','1')}""")
    pg.goto(U+'?app=fleet'); pg.wait_for_timeout(2500)
    pg.click('#reg-fleet [data-am="in"]'); pg.wait_for_timeout(300); pg.fill('#reg-fleet [data-au="id"]','ancien@exemple.com'); pg.fill('#reg-fleet [data-au="pw"]','ancien12'); pg.click('#reg-fleet [data-au="go"]'); pg.wait_for_timeout(3000)
    assert not pg.query_selector('#secov') and not pg.query_selector('#reg-fleet [data-au="pw"]'), 'compte existant connecté, non bloqué'
    assert not errs, errs; c.close()
    # ---- 3) mot de passe oublié ----
    c, pg, errs = new(b)
    pg.goto(U+'legal.html'); pg.evaluate("""async()=>{const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ancien12')))].map(x=>x.toString(16).padStart(2,'0')).join('');
      localStorage.setItem('osgo-demo-acc',JSON.stringify({'lina@exemple.com':{h,uid:'u1'}}));localStorage.setItem('osgo-known','1')}""")
    pg.goto(U+'?app=fleet'); pg.wait_for_timeout(2500)
    pg.click('#reg-fleet [data-am="in"]'); pg.wait_for_timeout(300); fb = pg.query_selector('#reg-fleet [data-au="forgot"]'); assert fb and fb.inner_text().strip() == 'Mot de passe oublié ?', 'lien sous le mot de passe'
    pg.fill('#reg-fleet [data-au="id"]','0991234567'); fb.click(); pg.wait_for_timeout(400)
    assert 'numéro de téléphone' in pg.inner_text('#secov [data-sec="err"]'), 'compte téléphone : message clair'
    pg.click('#secov [data-sec="back"]'); pg.fill('#reg-fleet [data-au="id"]','inconnu@exemple.com'); pg.click('#reg-fleet [data-au="forgot"]'); pg.wait_for_timeout(300)
    assert pg.input_value('#secov [data-sec="em"]') == 'inconnu@exemple.com', 'adresse reprise'
    pg.click('#secov [data-sec="fgo"]'); pg.wait_for_timeout(600); unk = pg.inner_text('#secov')
    assert 'Si un compte existe' in unk and not pg.query_selector('#secov [data-sec="demo"]'), 'adresse inconnue : même réponse, aucun code'
    pg.click('#secov [data-sec="back"]'); pg.fill('#reg-fleet [data-au="id"]','Lina@Exemple.com'); pg.click('#reg-fleet [data-au="forgot"]'); pg.click('#secov [data-sec="fgo"]'); pg.wait_for_timeout(600)
    kn = pg.inner_text('#secov'); assert 'Si un compte existe' in kn, 'même texte pour un vrai compte'
    code = democode(pg)
    pg.fill('#secov [data-sec="code"]', code); pg.fill('#secov [data-sec="pw"]','nouveau12'); pg.fill('#secov [data-sec="pw2"]','autre123'); pg.click('#secov [data-sec="f2go"]'); pg.wait_for_timeout(300)
    assert 'différents' in pg.inner_text('#secov [data-sec="err"]'), 'confirmation différente refusée'
    pg.fill('#secov [data-sec="pw2"]','nouveau12'); pg.click('#secov [data-sec="f2go"]'); pg.wait_for_timeout(800)
    assert 'Mot de passe modifié' in pg.inner_text('#secov'), 'mot de passe changé'
    pg.click('#secov [data-sec="login"]'); pg.wait_for_timeout(300)
    assert pg.input_value('#reg-fleet [data-au="id"]') == 'lina@exemple.com'
    pg.fill('#reg-fleet [data-au="pw"]','ancien12'); pg.click('#reg-fleet [data-au="go"]'); pg.wait_for_timeout(1200)
    assert pg.inner_text('#reg-fleet [data-au="err"]'), 'ancien mot de passe refusé'
    pg.fill('#reg-fleet [data-au="pw"]','nouveau12'); pg.click('#reg-fleet [data-au="go"]'); pg.wait_for_timeout(3000)
    assert not pg.query_selector('#reg-fleet [data-au="pw"]'), 'connexion avec le nouveau mot de passe'
    pg.screenshot(path='/tmp/sec-3.png'); assert not errs, errs; c.close()
    # ---- 4) arabe : « نسيت كلمة المرور؟ » sur toutes les pages de connexion ----
    for app in ['go','driver','store','fleet','pro']:
        c, pg, errs = new(b, 'ar')
        pg.goto(U+'legal.html'); pg.evaluate("localStorage.setItem('osgo-known','1')")
        pg.goto(U+'?app='+app); pg.wait_for_timeout(2500)
        if app == 'go': pg.click('[data-t="c-me"]'); pg.wait_for_timeout(300); pg.click('[data-a="login"]'); pg.wait_for_timeout(800)
        a = pg.query_selector('button[data-am="in"]:visible')
        if a: a.click(); pg.wait_for_timeout(300)
        f = pg.query_selector('[data-au="forgot"]:visible')
        print(app, bool(f)); assert f, 'lien absent : ' + app
        if f: assert f.inner_text().strip() == 'نسيت كلمة المرور؟'; f.click(); pg.wait_for_timeout(300); assert pg.query_selector('#secov[dir="rtl"]') and 'نسيت كلمة المرور؟' in pg.inner_text('#secov'), app
        if f: pg.screenshot(path=f'/tmp/sec-ar-{app}.png')
        assert not errs, errs; c.close()
    # ---- 5) Speed Admin : section « Sécurité des comptes » ----
    c, pg, errs = new(b)
    pg.add_init_script("sessionStorage.setItem('osgo-demo-admin','1')")
    pg.goto(U+'legal.html'); pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db')||'{}');const n=Date.now();
      d.secacct={a:{em:'lina@exemple.com',ev:true,at:n,vAt:n},b:{em:'karim@exemple.com',ev:false,at:n}};
      d.seclog={s1:{op:'v_send',em:'lina@exemple.com',at:n-5000},s2:{op:'v_ok',em:'lina@exemple.com',at:n-4000},s3:{op:'send_fail',em:'karim@exemple.com',at:n-3000,err:'535'},s4:{op:'suspect',why:'ip_r',em:'x@y.com',at:n-2000},s5:{op:'r_ok',em:'lina@exemple.com',at:n-1000}};
      localStorage.setItem('osgo-demo-db',JSON.stringify(d))}""")
    pg.set_viewport_size({'width':1280,'height':900}); pg.goto(U+'#gestion-be34863c'); pg.wait_for_timeout(2500)
    pg.click('[data-asec="secu"]'); pg.wait_for_timeout(600); tx = pg.inner_text('#as-secu'); print(tx[:400])
    print(tx)
    for w in ['Adresses confirmées','Non confirmées','karim@exemple.com','Échec d’envoi','Tentative suspecte bloquée','Mot de passe changé','trop de demandes']: assert w in tx, w
    assert not re.search(r'\b\d{6}\b', tx), 'aucun code affiché'
    pg.click('[data-af="secu"][data-v="wait"]'); pg.wait_for_timeout(300); t2 = pg.inner_text('#as-secu')
    assert 'karim@exemple.com' in t2.split('Historique')[0] and 'lina@exemple.com' not in t2.split('Historique')[0], 'filtre non confirmés'
    pg.screenshot(path='/tmp/sec-admin.png', full_page=True); assert not errs, errs; c.close()
    b.close(); print('OK tsec')
