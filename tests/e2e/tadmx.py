from playwright.sync_api import sync_playwright
import json, time
now=int(time.time()*1000)
O={}
for i in range(6):
    O[f'd{i}']={'service':'taxi','cid':'c1','cname':'Lina','pid':'p1','pname':'Kamal','from':'soueida-centre','to':'shahba','status':3,'total':10,'km':20,'createdAt':now-(i+1)*864e5,'doneAt':now-(i+1)*864e5+3600e3,'no':f'00{i}','pay':'cash'}
O['w1']={'service':'taxi','cid':'c1','cname':'Lina','pid':'p1','pname':'Kamal','from':'soueida-centre','to':'shahba','status':3,'total':5,'km':8,'createdAt':now-3600e3,'doneAt':now-1800e3,'no':'010','pay':'wallet','paid':'wallet'}
O['l1']={'service':'taxi','cid':'c1','cname':'Lina','pid':'p1','pname':'Kamal','from':'soueida-centre','to':'shahba','status':1,'total':5,'km':8,'createdAt':now-900e3,'no':'011','ts':{'s1':now-800e3}}
db={'orders':O,'pros':{'p1':{'name':'Kamal','status':'approved','online':True,'skills':['taxi'],'seen':now,'at':'soueida-centre'}},'private':{'c1':{'client':{'fn':'Lina','ln':'L','ph':'0933'}}},'wallets':{'c1':{'bal':100}},'restos':{},'fleets':{'f1':{'name':'Wissam','status':'approved'}}}
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1200,'height':1000}, service_workers='block'); pg=cx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.on('dialog', lambda d: d.accept('Client absent' if 'Motif' in d.message or 'سبب' in d.message or 'Reason' in d.message else ('4' if 'rembourser' in d.message.lower() or 'refund' in d.message.lower() or 'المسترد' in d.message else ('12' if 'prix' in d.message.lower() or 'price' in d.message.lower() or 'السعر' in d.message else ''))))
    pg.add_init_script("sessionStorage.setItem('osgo-demo-admin','1'); if(!localStorage.getItem('osgo-demo-db')) localStorage.setItem('osgo-demo-db', %s);" % json.dumps(json.dumps(db)))
    pg.goto('http://localhost:8766/#gestion-be34863c'); pg.wait_for_timeout(2500)
    t=pg.inner_text('#as-dash'); print('DASH', t[:420].replace('\n',' | '))
    print('chart bars', len(pg.query_selector_all('.dchart rect')))
    pg.select_option('[data-df="per"]','7'); pg.wait_for_timeout(300); pg.click('[data-aa="d-gran"][data-id="2"]'); pg.wait_for_timeout(300); print('months bars', len(pg.query_selector_all('.dchart rect')))
    pg.screenshot(path='/tmp/adash.png', full_page=True)
    pg.click('[data-asec="cash"]'); pg.wait_for_timeout(500); print('CASH', pg.inner_text('#as-cash')[:300].replace('\n',' | '))
    pg.fill('#cglim','5'); pg.click('[data-aa="c-glim"]'); pg.wait_for_timeout(500)
    pg.click('[data-aa="c-open"]'); pg.wait_for_timeout(300); pg.fill('#camt','5'); pg.fill('#cref','reçu 12'); pg.click('[data-aa="c-save"]'); pg.wait_for_timeout(600)
    d=json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')")); print('cashset', list(d.get('cashset',{}).values())[:1], 'config cash', d.get('config',{}).get('cash'))
    print('CASH2', pg.inner_text('#as-cash')[:260].replace('\n',' | '))
    pg.screenshot(path='/tmp/acash.png', full_page=True)
    pg.click('[data-asec="orders"]'); pg.wait_for_timeout(500); pg.click('[data-af="orders"][data-v="all"]') if pg.query_selector('[data-af="orders"][data-v="all"]') else None; pg.wait_for_timeout(400)
    pg.click('[data-aa="o-det"][data-id="l1"]'); pg.wait_for_timeout(300); print('DET', pg.inner_text('.odet')[:200].replace('\n',' | '))
    pg.click('[data-aa="o-edit"][data-id="l1"]'); pg.wait_for_timeout(500); pg.click('[data-aa="o-cancel"][data-id="l1"]'); pg.wait_for_timeout(500)
    pg.click('[data-aa="o-ref"][data-id="w1"]'); pg.wait_for_timeout(700)
    d=json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')")); l1=d['orders']['l1']; print('l1', l1['status'], l1['total'], [ (h['act'],h['why']) for h in l1.get('hist',[])]); print('refund', d['orders']['w1'].get('refund'), 'wallet', d['wallets']['c1'], 'ledger', list(d.get('ledger',{}).keys()))
    pg.click('[data-asec="team"]'); pg.wait_for_timeout(400); pg.select_option('[data-role="new"]','finance'); pg.wait_for_timeout(200); print('role perms', [c.get_attribute('data-perm') for c in pg.query_selector_all('[data-perm][data-pid="new"]') if c.is_checked()])
    print('errs', errs); b.close()
