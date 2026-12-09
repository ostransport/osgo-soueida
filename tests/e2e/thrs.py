from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':400,'height':900})
    logs=[]; pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.on('console',lambda m: logs.append(m.text) if m.type in ('warning','error') else None)
    pg.route('**/www.gstatic.com/**', lambda r: r.abort())
    pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.goto('http://localhost:8766/?app=fleet'); pg.wait_for_timeout(2500)
    pg.fill('#reg-fleet [data-au="id"]','0991234567'); pg.fill('#reg-fleet [data-au="pw"]','secret12'); pg.fill('#reg-fleet [data-au="pw2"]','secret12')
    pg.click('#reg-fleet [data-au="go"]'); pg.wait_for_timeout(2000)
    for k,v in [('fn','Mounes'),('ln','Wahbi'),('co','Wissam Delivery'),('ph','0998159914'),('nv','9')]: pg.fill(f'[data-fr="{k}"]', v)
    pg.click('[data-fl="reg"]'); pg.wait_for_timeout(1500)
    # approve fleet + add a driver + an order
    pg.evaluate("""(()=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db')); const uid=Object.keys(d.fleets)[0]; d.fleets[uid].status='approved'; d.fleets[uid].vehicles=[{id:'v1',plate:'123 SW',model:'Kia',type:0}];
      d.pros=d.pros||{}; d.pros.dA={name:'Ali',status:'approved',fleet:uid,fleetVeh:'v1',online:true,seen:Date.now(),wk:{[new Date().toLocaleDateString('en-CA')]:615,[new Date(Date.now()-864e5).toLocaleDateString('en-CA')]:300},veh:1,lat:32.7,lon:36.57,at:'soueida-centre'};
      d.orders=d.orders||{}; d.orders.f1={service:'taxi',cid:'c',cname:'X',pid:'dA',pname:'Ali',fleet:uid,status:3,total:10,km:12,from:'soueida-centre',to:'shahba',doneAt:Date.now()-3600e3,createdAt:Date.now()-4000e3,no:'001'};
      localStorage.setItem('osgo-demo-db',JSON.stringify(d));})()"""); pg.reload(); pg.wait_for_timeout(2500)
    pg.click('[data-ft="5"]'); pg.wait_for_timeout(600)
    pg.fill('#fshare','20'); pg.click('[data-fac="share"]'); pg.wait_for_timeout(600)
    pg.select_option('#fev','v1'); pg.fill('#fea','500'); pg.fill('#fen','benzine'); pg.click('[data-fac="eadd"]'); pg.wait_for_timeout(800)
    pg.fill('[data-fvd="ins"]','2026-12-15'); pg.dispatch_event('[data-fvd="ins"]','change'); pg.wait_for_timeout(800)
    pg.fill('#fhmax','8'); pg.click('[data-fac="hmax"]'); pg.wait_for_timeout(800)
    t=pg.inner_text('#fpane'); i=t.find('ساعات'); i=i if i>=0 else t.find('Heures'); print('HOURS', t[i:i+260].replace('\n',' | '))
    with pg.expect_download() as dl2: pg.click('[data-fac="hcsv"]')
    print('hcsv', open(dl2.value.path(), encoding='utf-8-sig').read()[-120:])
    with pg.expect_download() as dl: pg.click('[data-fac="csv"]')
    print('csv', open(dl.value.path(), encoding='utf-8-sig').read()[:300])
    pg.screenshot(path='/tmp/facc.png', full_page=True)
    print([l for l in logs if 'gstatic' not in l and 'Failed to load' not in l and 'Firebase indisponible' not in l and 'Access to fetch' not in l and 'ERR_FAILED' not in l][:5])
    b.close()
