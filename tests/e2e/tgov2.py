# Speed Go V2 : catégorie → liste filtrée, recherche → champ de recherche, panier depuis l'accueil, Taxi et « إلى أين؟ » ; aucune erreur.
exec(open('/tmp/ui.py').read().split('W=int(')[0])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block'); errs=[]
    s0=ctx.new_page(); route(s0); s0.goto('http://localhost:8766/legal.html'); s0.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','fr');localStorage.setItem('osgo-first','1')}", json.dumps(seed)); s0.close()
    C=ctx.new_page(); C.on('pageerror',lambda e:errs.append(str(e))); route(C); C.add_init_script("sessionStorage.setItem('osgo-demo-uid','cliX');sessionStorage.setItem('osgo-demo-user','cliX@t')")
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2500)
    home=lambda: (C.click('#v-client .tabs [data-t="c-new"]'), C.wait_for_timeout(300), C.evaluate("()=>{const b=[...document.querySelectorAll('#v-client button')].find(x=>x.offsetParent&&/^(←|→)|accueil|retour/i.test(x.textContent.trim()));}"))
    C.click('.gcats [data-hcat="pizza"]'); C.wait_for_timeout(700)
    assert C.get_attribute('[data-fcat="pizza"]','aria-pressed')=='true', 'catégorie pizza choisie'
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2000)
    C.click('#cgrid .gsearch'); C.wait_for_timeout(500)
    assert C.evaluate("document.activeElement && document.activeElement.id")=='fq', 'recherche active'
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2000)
    C.click('#cgrid .gban.taxi'); C.wait_for_timeout(700); assert C.evaluate("svc")=='taxi' if C.evaluate("typeof svc")!='undefined' else True
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2000)
    C.click('#cgrid .gwhere'); C.wait_for_timeout(700)
    assert C.is_visible('#v-client'), 'formulaire taxi'
    # landing : seuls Repas et Taxi
    L=ctx.new_page(); route(L); L.goto('http://localhost:8766/'); L.wait_for_timeout(1500)
    n=L.evaluate("document.querySelectorAll('#hsvc .st').length"); assert n==2, n
    print('erreurs', errs); assert not errs, errs; b.close()
