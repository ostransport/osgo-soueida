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
    D.wait_for_timeout(1500)
    pg_set=D.evaluate("document.querySelector('#pset').closest('.pane').id"); pg_st=D.evaluate("document.querySelector('#pstats').closest('.pane').id"); print('panes', pg_set, pg_st)
    D.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db')); d.config=d.config||{}; d.config.tarifs={...(d.config.tarifs||{}), bonTiers:[{n:2,a:7},{n:5,a:10}], bonP:'week'}; d.orders=d.orders||{}; for(let i=0;i<3;i++) d.orders['b'+i]={service:'taxi',cid:'c',pid:'drvX',status:3,total:3,doneAt:Date.now()-i*60000,from:'soueida-centre',to:'shahba'}; localStorage.setItem('osgo-demo-db',JSON.stringify(d))})()"); D.reload(); D.wait_for_timeout(2500)
    print('mini', D.inner_text('.bonmini') if D.query_selector('.bonmini') else None)
    D.click('.bonmini'); D.wait_for_timeout(800); print('card', D.inner_text('.bonu').replace(chr(10),' | ')[:300]); D.screenshot(path='/tmp/bonu.png')
    print('veh icon', D.query_selector('#pmap .mk.veh .vt svg') is not None, 'rst', D.query_selector('#pmap .mk.rst') is not None)
    print(errs[:3]); b.close()
