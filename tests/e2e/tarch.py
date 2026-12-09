from playwright.sync_api import sync_playwright
import json, time
now=int(time.time()*1000)
O={f'a{i}':{'service':'taxi','cid':'c1','cname':f'C{i}','pid':'p1','pname':'K','from':'soueida-centre','to':'shahba','status':3,'total':3,'createdAt':now-(200+i)*864e5,'no':f'{i:03d}'} for i in range(120)}
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1200,'height':900}, service_workers='block'); pg=cx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.add_init_script("sessionStorage.setItem('osgo-demo-admin','1'); if(!localStorage.getItem('osgo-demo-db')) localStorage.setItem('osgo-demo-db', %s);" % json.dumps(json.dumps({'orders':O})))
    pg.goto('http://localhost:8766/#gestion-be34863c'); pg.wait_for_timeout(2500); pg.click('[data-asec="orders"]'); pg.wait_for_timeout(500)
    print('recent window rows', len(pg.query_selector_all('#as-orders .olist:not(.arch .olist) .orow')))
    pg.click('.arch summary'); pg.fill('#arf', '2025-01-01'); pg.click('[data-aa="ar-go"]'); pg.wait_for_timeout(700); print(pg.inner_text('.arch .note'))
    pg.click('[data-aa="ar-more"]'); pg.wait_for_timeout(700); print(pg.inner_text('.arch p.note'))
    pg.click('[data-aa="ar-more"]'); pg.wait_for_timeout(700); print(pg.inner_text('.arch p.note'), 'more btn', pg.query_selector('[data-aa="ar-more"]') is not None)
    print('reads', pg.evaluate("window.__fsm.by.orders"), errs); b.close()
