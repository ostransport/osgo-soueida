from playwright.sync_api import sync_playwright
import json, time
def route(pg):
    pg.route('**/www.gstatic.com/**', lambda r: r.abort())
    pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.js', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.js', content_type='application/javascript'))
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.css', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.css', content_type='text/css'))
    pg.route('**/tile.openstreetmap.org/**', lambda r: r.abort())
    pg.route('**/router.project-osrm.org/**', lambda r: r.abort()); pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
    pg.route('**/nominatim**', lambda r: r.abort())
now=int(time.time()*1000)

def slide(pg, sel):
    k=pg.query_selector(sel+' .slk'); box=k.bounding_box(); w=pg.query_selector(sel).bounding_box()
    x,y=box['x']+box['width']/2, box['y']+box['height']/2
    sg=-1 if pg.evaluate("document.documentElement.dir")=='rtl' else 1
    pg.mouse.move(x,y); pg.mouse.down(); 
    for i in range(1,11): pg.mouse.move(x+sg*(w['width']-box['width'])*i/10, y)
    pg.mouse.up(); pg.wait_for_timeout(900)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844}, geolocation={'latitude':32.7089,'longitude':36.5694}, permissions=['geolocation'], has_touch=True, is_mobile=True)
    # driver session
    D=ctx.new_page(); errs=[]; D.on('pageerror',lambda e:errs.append('D '+str(e))); route(D)
    D.add_init_script("""if(!sessionStorage.getItem('osgo-demo-uid')){sessionStorage.setItem('osgo-demo-uid','drvX');sessionStorage.setItem('osgo-demo-user','0990000001@t');
      const K='osgo-demo-db';const d=JSON.parse(localStorage.getItem(K)||'{}');d.private=d.private||{};d.private.drvX={role:'pro',pro:{fn:'Kamal',ln:'K',ph:'0990000001',em:'k@k.k'}};d.pros=d.pros||{};d.pros.drvX={name:'Kamal K',status:'approved',skills:['taxi'],veh:0,at:'soueida-centre',rad:10};localStorage.setItem(K,JSON.stringify(d));
      localStorage.setItem('osgo-pro',JSON.stringify({name:'Kamal K',phone:'',skills:['taxi'],at:'soueida-centre',rad:10,veh:0,online:false}));}""")
    D.goto('http://localhost:8766/?app=driver'); D.wait_for_timeout(2500)
    D.evaluate("document.querySelector('#ptog').click()"); D.wait_for_timeout(1200)
    print('driver online:', D.evaluate("JSON.parse(localStorage.getItem('osgo-demo-db')).pros.drvX.online"))
    # client session in a new page (own sessionStorage)
    C=ctx.new_page(); C.on('pageerror',lambda e:errs.append('C '+str(e))); route(C)
    C.add_init_script("""if(!sessionStorage.getItem('osgo-demo-uid')){sessionStorage.setItem('osgo-demo-uid','cliX');sessionStorage.setItem('osgo-demo-user','0990000002@t');
      const K='osgo-demo-db';const d=JSON.parse(localStorage.getItem(K)||'{}');d.private=d.private||{};d.private.cliX={role:'client',client:{fn:'Lina',ln:'L',ph:'0990000002',em:'l@l.l',vil:'soueida-centre'}};localStorage.setItem(K,JSON.stringify(d));}""")
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2500)
    el=C.query_selector('[data-s="taxi"]'); el.click(); C.wait_for_timeout(800)
    C.evaluate("document.querySelector('#to').value='shahba'; document.querySelector('#to').dispatchEvent(new Event('input'))"); C.wait_for_timeout(600)
    p0=C.inner_text('#ptot').split('\n')[0]; print('add btn', C.query_selector('#ctstops .tadd') is not None)
    C.click('#ctstops .tadd'); C.wait_for_timeout(600); print('picker title', C.inner_text('#mpt'))
    C.evaluate("(()=>{})()"); 
    # move picker map to a village between: use leaflet map via mp global not accessible; just confirm at center (destination)
    C.click('#mpok'); C.wait_for_timeout(800)
    print('stops rows', C.inner_text('#ctstops').replace('\n',' | '))
    print('price', p0, '->', C.inner_text('#ptot').split('\n')[0], '|', C.inner_text('#pdet'))
    C.screenshot(path='/tmp/ms1.png')
    C.click('#csend', force=True); C.wait_for_timeout(1500)
    o=[v for v in json.loads(C.evaluate("localStorage.getItem('osgo-demo-db')"))['orders'].values() if v.get('cid')=='cliX'][0]; print('order stops', o.get('stops'), o['total'])
    D.wait_for_timeout(4000)
    if D.query_selector('.ofacc'): D.click('.ofacc'); D.wait_for_timeout(800)
    print('arr btn', D.query_selector('[data-a="pickArr"]') is not None)
    D.click('[data-a="pickArr"]'); D.wait_for_timeout(700); print('waitbox', D.inner_text('.waitbox').replace('\n',' ') if D.query_selector('.waitbox') else None)
    slide(D, '.slide.tmain'); D.wait_for_timeout(800)
    print('title', D.inner_text('.tstep h3'), '| stl', D.inner_text('.stl').replace('\n',' | ') if D.query_selector('.stl') else None, '| slide', D.inner_text('.slide.tmain'))
    D.screenshot(path='/tmp/ms2.png')
    slide(D, '.slide.tmain'); D.wait_for_timeout(700); print('slide2', D.inner_text('.slide.tmain'))
    slide(D, '.slide.tmain'); D.wait_for_timeout(700); print('slide3', D.inner_text('.slide.tmain'))
    o=[v for v in json.loads(D.evaluate("localStorage.getItem('osgo-demo-db')"))['orders'].values() if v.get('cid')=='cliX'][0]; print('si', o.get('si'), 'wl', o.get('wl'), 'status', o['status'])
    # client changes destination
    C.click('[data-t="c-list"]') if C.query_selector('[data-t="c-list"]') else None; C.wait_for_timeout(800)
    d=C.query_selector('[data-a="dchg"]'); print('dchg btn', d is not None)
    if d:
        d.click(); C.wait_for_timeout(700); print('picker', C.inner_text('#mpt')); C.click('#mpok'); C.wait_for_timeout(900)
        print('box', C.inner_text('#dchgbox').replace('\n',' | ')); C.screenshot(path='/tmp/ms3.png'); C.click('[data-a="dchgOk"]'); C.wait_for_timeout(900)
        o=[v for v in json.loads(C.evaluate("localStorage.getItem('osgo-demo-db')"))['orders'].values() if v.get('cid')=='cliX'][0]; print('after dchg', o.get('to'), o.get('total'), o.get('dchg'))
        D.wait_for_timeout(1200); print('drv notice', D.inner_text('.dchgn') if D.query_selector('.dchgn') else None)
    slide(D, '.slide.tmain'); D.wait_for_timeout(900)
    o=[v for v in json.loads(D.evaluate("localStorage.getItem('osgo-demo-db')"))['orders'].values() if v.get('cid')=='cliX'][0]; print('final', o['status'], o.get('wfee'), o.get('total'))
    print('errors', errs); b.close()
