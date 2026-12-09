from playwright.sync_api import sync_playwright
import json, time
now=int(time.time()*1000)
db={'pros':{'p1':{'name':'Kamal','status':'approved','online':True,'skills':['taxi'],'seen':now,'lat':32.71,'lon':36.57},'p3':{'name':'Samer','status':'approved','online':True,'busy':True,'skills':['taxi'],'seen':now,'lat':32.85,'lon':36.62},'p2':{'name':'Rami','status':'approved','online':False,'at':'shahba','skills':['food']}},'orders':{'o1':{'service':'taxi','cid':'c1','cname':'Lina','from':'soueida-centre','to':'shahba','total':5,'status':0,'createdAt':now,'no':'007'},'o2':{'service':'food','rid':'r1','rname':'Resto','rstatus':'new','cid':'c1','cname':'Lina','from':'soueida-centre','to':'shahba','total':5,'status':0,'createdAt':now,'no':'008'}}}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.route('**/www.gstatic.com/**', lambda r: r.abort())
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.css', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.css', content_type='text/css'))
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.js', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.js', content_type='application/javascript'))
    pg.add_init_script("sessionStorage.setItem('osgo-demo-admin','1'); if(!localStorage.getItem('osgo-demo-db')) localStorage.setItem('osgo-demo-db', %s);" % json.dumps(json.dumps(db)))
    pg.goto('http://localhost:8766/#gestion-be34863c'); pg.wait_for_timeout(2500)
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.js', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.js', content_type='application/javascript'))
    pg.click('[data-asec="map"]'); pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/amap.png', full_page=True)
    pg.click('[data-asec="orders"]'); pg.wait_for_timeout(600)
    print(pg.inner_text('#amapl') if pg.query_selector('#amapl') else ''); print('asg', [e.inner_text() for e in pg.query_selector_all('.asg')]); print(pg.inner_text('.asg').replace('\n',' | ')); pg.screenshot(path='/tmp/asg.png', full_page=True)
    pg.click('[data-asec="drivers"]'); pg.wait_for_timeout(800); pg.click('[data-af="drivers"][data-v="all"]'); pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/adrv.png', full_page=True); print('sec', pg.inner_text('#amain')[:300] if pg.query_selector('#amain') else ''); btn=pg.query_selector('[data-aa="ask"][data-k="d"]'); print('del btn', btn is not None)
    if btn:
        btn.click(); pg.wait_for_timeout(300); pg.click('[data-aa="d-del"]'); pg.wait_for_timeout(1000)
        d=json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')")); print('deleted', list((d.get('deleted') or {}).keys()), 'pros left', list((d.get('pros') or {}).keys()))
    print(errs[:3]); b.close()
