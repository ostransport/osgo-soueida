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
    #D=page('drvX','0990000001@t',"d.private=d.private||{};d.private.drvX={role:'pro',pro:{fn:'Kamal',ln:'K',ph:'0990000001',em:'k@k.k'}};d.pros=d.pros||{};d.pros.drvX={name:'Kamal K',status:'approved',skills:['food','taxi'],veh:1,at:'soueida-centre',rad:10}","http://localhost:8766/?app=driver")
    #D.evaluate("localStorage.setItem('osgo-pro',JSON.stringify({name:'Kamal K',phone:'',skills:['food','taxi'],at:'soueida-centre',rad:10,veh:1,online:false}))"); D.reload(); D.wait_for_timeout(2000)
    #D.evaluate("document.querySelector('#ptog').click()"); D.wait_for_timeout(800)
    C=page('cliX','0990000002@t',"d.private=d.private||{};d.private.cliX={role:'client',client:{fn:'Lina',ln:'L',ph:'0990000002',em:'l@l.l',vil:'soueida-centre'}}","http://localhost:8766/?app=go")
    R.bring_to_front(); R.evaluate("localStorage.removeItem('osgo-resto')"); R.reload(); R.wait_for_timeout(2500); R.click('[data-t="r-me"]'); R.wait_for_timeout(500)
    R.fill('#rsmin','2000'); R.fill('#rspct','10'); R.fill('#rspmin','1000'); R.click('[data-a="rs-save"]'); R.wait_for_timeout(500)
    R.click('[data-t="r-orders"]'); R.wait_for_timeout(300); R.click('[data-a="rs-busy"][data-m="20"]'); R.wait_for_timeout(800)
    print('resto db', {k:v for k,v in db(R)['restos']['resX'].items() if k in ('open','status','hours','minOrd','busy','menu')})
    C.bring_to_front(); C.reload(); C.wait_for_timeout(2500); C.click('[data-s="food"]'); C.wait_for_timeout(800)
    print('list', C.inner_text('.rlist').replace(chr(10),' | ')[:220])
    C.click('[data-fr="resX"] >> visible=true'); C.wait_for_timeout(500); C.click('[data-q="resX:m1"][data-d="1"]'); C.wait_for_timeout(300); C.click('[data-fc]'); C.wait_for_timeout(800)
    print('cart min', C.inner_text('.minord') if C.query_selector('.minord') else None)
    for i in range(9): C.click('#fui [data-q="resX:m1"][data-d="1"]'); C.wait_for_timeout(200)
    C.wait_for_timeout(500); print('promo', C.inner_text('.sumrow.promo') if C.query_selector('.sumrow.promo') else None, 'min', C.query_selector('.minord') is not None)
    C.click('#csend'); C.wait_for_timeout(1500); o=[o for o in db(C)['orders'].values() if o.get('cid')=='cliX']; print('order', o and (o[0].get('sub'), o[0].get('disc')))
    # hours: close today
    R.bring_to_front(); R.click('[data-t="r-me"]'); R.wait_for_timeout(300); R.check('#rshon'); import datetime; d=(datetime.datetime.now().weekday()+1)%7; R.uncheck('[data-hd="%d"]'%d); R.click('[data-a="rs-save"]'); R.wait_for_timeout(500)
    C.bring_to_front(); C.reload(); C.wait_for_timeout(2500); C.click('[data-s="food"]'); C.wait_for_timeout(800); print('closed today', C.inner_text('.rlist').replace(chr(10),' | ')[:120])
    print(errs[:4]); b.close()
