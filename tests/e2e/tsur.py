from playwright.sync_api import sync_playwright
import json, time
now=int(time.time()*1000)
db={'restos':{'r1':{'name':'Chez Sami','status':'approved','open':True,'at':'soueida-centre','phone':'0933','owner':'Sami'}},
 'private':{'c1':{'client':{'fn':'Lina','ln':'L','at':now-864e5}},'c2':{'client':{'fn':'Old','ln':'O','at':now-40*864e5}}},
 'orders':{'o1':{'service':'taxi','cid':'c1','cname':'Lina','from':'soueida-centre','to':'shahba','status':0,'createdAt':now-15*60e3,'total':5,'no':7},
           'o2':{'service':'taxi','cid':'c2','cname':'Old','from':'soueida-centre','to':'shahba','status':0,'createdAt':now-2*60e3,'total':5,'no':8}}}
def rt(pg):
    pg.route('**/www.gstatic.com/**', lambda r: r.abort()); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.route('**/tile.openstreetmap.org/**', lambda r: r.abort()); pg.route('**/router.project-osrm.org/**', lambda r: r.abort()); pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':390,'height':900}); pg=cx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); rt(pg)
    pg.add_init_script("sessionStorage.setItem('osgo-demo-admin','1'); if(!localStorage.getItem('osgo-demo-db')) localStorage.setItem('osgo-demo-db', %s);" % json.dumps(json.dumps(db)))
    pg.goto('http://localhost:8766/#gestion-be34863c'); pg.wait_for_timeout(2500)
    print('late', pg.inner_text('.latep').replace('\n',' | ')[:160] if pg.query_selector('.latep') else None)
    print('cs', [e.inner_text().replace('\n',' ') for e in pg.query_selector_all('.apanel') if 'الزبائن' in e.inner_text() or 'Clients' in e.inner_text() or 'Customers' in e.inner_text()][:1])
    pg.click('[data-asec="restos"]'); pg.wait_for_timeout(700); pg.click('[data-af="restos"][data-v="approved"]'); pg.wait_for_timeout(500)
    i=pg.query_selector('[data-rcm="r1"]'); print('rcm input', i is not None)
    if i: i.fill('7'); i.dispatch_event('change'); pg.wait_for_timeout(600); print('comm saved', json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))['restos']['r1'].get('comm'))
    sec=pg.evaluate("(()=>{const e=document.querySelector('#snp');let p=e;while(p&&!(p.id&&p.id.startsWith('as-'))&&!p.dataset?.sec)p=p.parentElement;return p?p.id||p.dataset.sec:null})()"); print('sec', sec)
    pg.evaluate("document.querySelector('#snp').closest('.card').scrollIntoView()")
    vis=pg.is_visible('#snp'); print('visible', vis)
    if not vis:
        for s in ['settings','tarifs','config','prices']:
            if pg.query_selector(f'[data-asec="{s}"]'): pg.click(f'[data-asec="{s}"]'); pg.wait_for_timeout(500); break
    pg.fill('#snp','50'); pg.fill('#snf','0'); pg.fill('#snt','0'); pg.fill('#szn','شهبا: 20\nNowhere: 5'); pg.click('#ssave'); pg.wait_for_timeout(500)
    print('msg', pg.inner_text('#smsg')); t=json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))['config']['tarifs']; print('night', t.get('night'), 'zones', t.get('zones'))
    G=cx.new_page(); rt(G); G.on('pageerror',lambda e:errs.append('G '+str(e)))
    G.add_init_script("sessionStorage.setItem('osgo-demo-uid','cx');sessionStorage.setItem('osgo-demo-user','0990000009@t');const K='osgo-demo-db';const d=JSON.parse(localStorage.getItem(K)||'{}');d.private=d.private||{};d.private.cx={role:'client',client:{fn:'A',ln:'B',ph:'0990000009',em:'a@a.a',vil:'soueida-centre'}};localStorage.setItem(K,JSON.stringify(d));")
    G.goto('http://localhost:8766/?app=go'); G.wait_for_timeout(2300); G.click('[data-s="taxi"]'); G.wait_for_timeout(500)
    G.evaluate("(()=>{const s=document.querySelector('#to'); s.value='shahba'; s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true}));})()"); G.wait_for_timeout(700)
    a=G.inner_text('#ptot').split('\n')[0]
    G.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db')); delete d.config.tarifs.night; d.config.tarifs.zones={}; localStorage.setItem('osgo-demo-db',JSON.stringify(d));})()"); G.reload(); G.wait_for_timeout(2300); G.click('[data-s="taxi"]'); G.wait_for_timeout(500)
    G.evaluate("(()=>{const s=document.querySelector('#to'); s.value='shahba'; s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true}));})()"); G.wait_for_timeout(700)
    print('with surcharge', a, '| normal', G.inner_text('#ptot').split('\n')[0])
    print(errs[:4]); b.close()
