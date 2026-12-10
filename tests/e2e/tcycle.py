# Cycle complet d'une commande repas, avec vérifications strictes : réception par le restaurant, acceptation,
# préparation, proposition au livreur, acceptation, remise contre code QR, récupération, livraison avec le code du client.
from playwright.sync_api import sync_playwright
import json, time
def route(pg):
    pg.route('**/www.gstatic.com/**', lambda r: r.abort())
    pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.js', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.js', content_type='application/javascript'))
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.css', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.css', content_type='text/css'))
    pg.route('**/tile.openstreetmap.org/**', lambda r: r.abort())
    pg.route('**/router.project-osrm.org/**', lambda r: r.abort()); pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
def db(pg): return json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))

def slide(pg, sel):
    k=pg.query_selector(sel+' .slk'); box=k.bounding_box(); w=pg.query_selector(sel).bounding_box()
    x,y=box['x']+box['width']/2, box['y']+box['height']/2
    pg.mouse.move(x,y); pg.mouse.down(); 
    for i in range(1,11): pg.mouse.move(x+(w['width']-box['width'])*i/10, y)
    pg.mouse.up(); pg.wait_for_timeout(900)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}, geolocation={'latitude':32.7089,'longitude':36.5694}, permissions=['geolocation'])
    errs=[]
    def page(uid, email, seed, url):
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(uid+' '+str(e))); route(pg)
        pg.add_init_script("if(!sessionStorage.getItem('osgo-demo-uid')){sessionStorage.setItem('osgo-demo-uid','%s');sessionStorage.setItem('osgo-demo-user','%s');const K='osgo-demo-db';const d=JSON.parse(localStorage.getItem(K)||'{}');%s;localStorage.setItem(K,JSON.stringify(d));}" % (uid,email,seed))
        pg.goto(url); pg.wait_for_timeout(2300); return pg
    rlog=[]
    R=page('resX','0990000003@t',"d.private=d.private||{};d.private.resX={role:'resto',resto:{fn:'Sami',ln:'A',ph:'0990000003',em:'s@s.s',rn:'Chez Sami',ra:'soueida-centre'}};d.restos=d.restos||{};d.restos.resX={name:'Chez Sami',phone:'0990000003',owner:'Sami A',status:'approved',open:true,at:'soueida-centre',cui:'grill',menu:[{id:'m1',n:'Shawarma',p:2,av:true},{id:'m2',n:'Falafel',p:1,av:true}]}","http://localhost:8766/?app=store"); R.on('console', lambda m: rlog.append(m.text))
    D=page('drvX','0990000001@t',"d.private=d.private||{};d.private.drvX={role:'pro',pro:{fn:'Kamal',ln:'K',ph:'0990000001',em:'k@k.k'}};d.pros=d.pros||{};d.pros.drvX={name:'Kamal K',status:'approved',skills:['food','taxi'],veh:1,at:'soueida-centre',rad:10}","http://localhost:8766/?app=driver")
    D.evaluate("localStorage.setItem('osgo-pro',JSON.stringify({name:'Kamal K',phone:'',skills:['food','taxi'],at:'soueida-centre',rad:10,veh:1,online:false}))"); D.reload(); D.wait_for_timeout(2000)
    D.evaluate("document.querySelector('#ptog').click()"); D.wait_for_timeout(800)
    C=page('cliX','0990000002@t',"d.private=d.private||{};d.private.cliX={role:'client',client:{fn:'Lina',ln:'L',ph:'0990000002',em:'l@l.l',vil:'soueida-centre'}}","http://localhost:8766/?app=go")
    C.click('[data-s="food"]'); C.wait_for_timeout(800)
    C.click('[data-fr="resX"]'); C.wait_for_timeout(600)
    C.click('[data-q="resX:m1"][data-d="1"]'); C.wait_for_timeout(300); C.click('[data-q="resX:m1"][data-d="1"]'); C.wait_for_timeout(300)
    C.click('[data-fc]'); C.wait_for_timeout(800)
    C.screenshot(path='/tmp/f1.png', full_page=True)
    print('disabled?', C.is_disabled('#csend'), C.evaluate('document.documentElement.scrollWidth')); C.click('#csend', force=True); C.wait_for_timeout(1500)
    o=list(db(C)['orders'].values()); print('created', [(x['status'],x.get('rstatus'),x.get('sub'),x['total']) for x in o]); assert len(o)==1 and o[0]['status']==0 and o[0].get('rstatus')=='new', 'commande non reçue'
    R.wait_for_timeout(1500); R.screenshot(path='/tmp/f2.png', full_page=True)
    a=R.query_selector('[data-a="racc"]'); print('resto sees new', a is not None)
    if a: R.click('[data-a="racc"]'); R.wait_for_timeout(1000)
    rd=R.query_selector('[data-a="rready"]'); print('ready btn', rd is not None)
    if rd: R.click('[data-a="rready"]'); R.wait_for_timeout(1000)
    print('resto states', [(x['status'],x.get('rstatus')) for x in db(R)['orders'].values()]); assert [x.get('rstatus') for x in db(R)['orders'].values()]==['ready'], 'restaurant : acceptation/préparation échouée'
    D.wait_for_timeout(4000); t=D.query_selector('.ofacc'); print('driver offered', t is not None); assert t is not None, 'aucune proposition au livreur'
    if t:
        D.evaluate("window.__n=0; new MutationObserver(m=>{ if(m.some(x=>[...x.removedNodes].some(n=>n.classList&&n.classList.contains('sheetoff')))) window.__n++ }).observe(document.body,{subtree:true,childList:true})")
        D.wait_for_timeout(5000); print('sheet rebuilt', D.evaluate('window.__n'), 'cd', D.inner_text('#cdn')); D.click('.ofacc')
        D.wait_for_timeout(2500); D.screenshot(path='/tmp/dmap.png'); print('drv map labels', [e.inner_text() for e in D.query_selector_all('#pmap .mk b')][:4], 'veh', D.query_selector('#pmap .mk.veh') is not None)
        C.bring_to_front(); C.click('[data-t="c-list"]'); C.wait_for_timeout(2500); print('client track', C.inner_text('#ctrackinfo'), 'veh', C.query_selector('#ctrack .mk.veh') is not None); C.screenshot(path='/tmp/ctrk.png'); D.bring_to_front()
    D.wait_for_timeout(1500); R.bring_to_front(); R.wait_for_timeout(2500)
    hq=R.query_selector('.hqr .qrbox svg'); code=R.evaluate("(document.querySelector('.hqc')||{}).textContent"); print('resto QR', hq is not None, code, R.evaluate("JSON.parse(localStorage.getItem('osgo-demo-db')).hcodes")); R.screenshot(path='/tmp/fqr.png', full_page=True); print('R logs', [l for l in rlog if 'HCDBG' in l or 'rror' in l][:6]); print('R keys', R.evaluate("Object.keys(JSON.parse(localStorage.getItem('osgo-demo-db')))"))
    D.bring_to_front(); D.wait_for_timeout(800); sq=D.query_selector('[data-a="scanqr"]'); print('scan btn', sq is not None)
    if sq:
        sq.click(); D.wait_for_timeout(800); D.screenshot(path='/tmp/fscan.png'); D.fill('.qrman input','000000'); D.click('.qrman [data-k="ok"]'); D.wait_for_timeout(600); print('wrong ->', D.evaluate("(document.querySelector('.qrerr')||{}).textContent"))
        D.fill('.qrman input', code or ''); D.click('.qrman [data-k="ok"]'); D.wait_for_timeout(1500); print('after ok', D.query_selector('.qrscan') is not None, D.evaluate("(document.querySelector('.qrerr')||{}).textContent"), [(x['status'],x.get('rstatus'),x.get('hc')) for x in db(D)['orders'].values()], db(D).get('hcodes'))
    oid=list(db(D)['orders'].keys())[0]; st=lambda: (db(D)['orders'][oid]['status'], db(D)['orders'][oid].get('rstatus'))
    assert st()==(1,'picked'), 'remise au livreur (QR) échouée %s' % (st(),)
    D.evaluate("document.querySelector('.slide.tmain:not(.acc) button[hidden]').click()"); D.wait_for_timeout(1200)
    assert st()[0]==2, 'récupération non enregistrée %s' % (st(),)
    code=(db(D).get('dcodes',{}).get(oid) or {}).get('c'); assert code and len(str(code))==4, 'pas de code de livraison'
    C.bring_to_front(); C.wait_for_timeout(1500); print('client code shown', C.query_selector('.dcode') is not None)
    # un mauvais code est refusé par les règles Firebase (vérifié dans tests/rules.test.mjs : « driver cannot deliver with a wrong code »)
    D.bring_to_front(); D.fill('#dc-'+oid, '12'); D.click('[data-a="deliver"]'); D.wait_for_timeout(600)
    assert st()[0]==2, 'code incomplet accepté'
    D.fill('#dc-'+oid, str(code)); D.click('[data-a="deliver"]'); D.wait_for_timeout(1500)
    print('final', st()); assert st()[0]==3, 'livraison non enregistrée'
    assert not errs, errs
    print('errors', errs[:5]); b.close()
