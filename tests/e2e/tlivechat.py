# Speed Support — messagerie instantanée (mode démonstration) : validation demandée par le propriétaire.
# 1) le client écrit depuis une commande dans Speed Go ; 2) l'employé reçoit tout de suite dans support.html ;
# 3) il voit la fiche de la commande ; 4) il répond ; 5) le client reçoit la réponse dans Speed Go ;
# 6) la conversation est toujours là après fermeture / réouverture ; + assistant, photo, « lu », « écrit… », non lus.
from playwright.sync_api import sync_playwright
import json, time, os, zlib, struct
def png(w,h):
    raw=b''.join(b'\x00'+b'\xff\x00\x00'*w for _ in range(h))
    def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
open('/tmp/photo.png','wb').write(png(40,30))
def route(pg):
    pg.route('**/www.gstatic.com/**', lambda r: r.abort()); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.route('**/server.arcgisonline.com/**', lambda r: r.abort()); pg.route('**/tile.openstreetmap.org/**', lambda r: r.abort())
    pg.route('**/router.project-osrm.org/**', lambda r: r.abort()); pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
now=int(time.time()*1000)
seed={'private':{'cliX':{'role':'client','client':{'fn':'Lina','ln':'Haddad','ph':'0991234567','vil':'shahba'}}},
  'orders':{'o1':{'service':'food','cid':'cliX','cname':'Lina','pid':'dX','pname':'Kamal','rid':'r1','rname':'Shawarma Nour','rstatus':'ready','status':2,'from':'soueida-centre','to':'shahba','total':6,'createdAt':now-900000,'no':'041','items':[{'n':'Shawarma','q':2}],'hist':[{'at':now-900000,'act':'created'},{'at':now-600000,'act':'accepted'}]}},
  'pos':{'dX':{'lat':32.75,'lon':36.6,'hd':10,'at':now,'on':True,'veh':0,'vis':['cliX']}}}
db=lambda pg: json.loads(pg.evaluate("localStorage.getItem('osgo-demo-db')"))
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}, service_workers='block'); errs=[]
    W=ctx.new_page(); route(W); W.goto('http://localhost:8766/legal.html'); W.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','ar');localStorage.setItem('osgo-sdlang','fr')}", json.dumps(seed))
    C=ctx.new_page(); C.on('pageerror',lambda e:errs.append('C '+str(e)[:200])); route(C)
    C.add_init_script("sessionStorage.setItem('osgo-demo-uid','cliX');sessionStorage.setItem('osgo-demo-user','0991234567@tel.speed-sy.app')")
    C.goto('http://localhost:8766/?app=go'); C.wait_for_timeout(2500); C.click('[data-t="c-list"]'); C.wait_for_timeout(800)
    # 1) depuis la commande : « التواصل مع الدعم »
    bt=C.query_selector('#cmine [data-a="supo"]'); assert bt and 'التواصل مع الدعم' in bt.inner_text(), 'bouton dans la commande'
    bt.click(); C.wait_for_timeout(1200)
    h=C.inner_text('#lchat'); print(h[:200]); assert 'طلب رقم 041' in h and 'دعم Speed' in h, 'conversation interne liée à la commande (sans saisir le numéro)'
    C.fill('#lcin','الأكل وصل بارد'); C.click('#lchat [data-lc="send"]'); C.wait_for_timeout(800)
    d=db(C); cv=list(d['sup'].items()); print('conv', cv)
    assert len(cv)==1 and cv[0][1]['oid']=='o1' and cv[0][1]['ono']=='041' and cv[0][1]['st']=='wait' and cv[0][1]['uid']=='cliX', 'conversation avec commande et identité'
    sid=cv[0][0]; assert any(m['txt']=='الأكل وصل بارد' and m['by']=='u' for m in d['sup/'+sid+'/m'].values())
    # photo
    C.set_input_files('#lchat [data-lcf="img"]', '/tmp/photo.png'); C.wait_for_timeout(1500)
    d=db(C); assert any(m.get('att',{}).get('kind')=='img' for m in d['sup/'+sid+'/m'].values()) and d.get('sup/'+sid+'/f'), 'photo envoyée'
    C.screenshot(path='/tmp/lc-client1.png')
    # 2) l'employé reçoit dans Speed Support
    A=b.new_context(viewport={'width':1400,'height':900}, service_workers='block').new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)[:200])); route(A)
    A.goto('http://localhost:8766/legal.html'); A.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-sdlang','fr')}", json.dumps(db(C)))
    A.add_init_script("sessionStorage.setItem('osgo-demo-admin','1')"); A.goto('http://localhost:8766/support.html'); A.wait_for_timeout(2500)
    t=A.inner_text('#desk'); print(t[:300]); assert 'Lina' in t and 'n° 041' in t, 'nouvelle conversation reçue'
    assert A.query_selector('.dkc .dkbadge'), 'messages non lus signalés'
    A.click('.dkc'); A.wait_for_timeout(1200)
    t=A.inner_text('#desk'); assert 'الأكل وصل بارد' in t and 'Shawarma Nour' in t and 'Kamal' in t and '2× Shawarma' in t and '0991234567' in t, 'fiche de commande complète'
    assert A.query_selector('#dkmap .leaflet-marker-icon.veh, #dkmap .mk.veh'), 'suivi GPS en direct du chauffeur'
    assert A.query_selector('.dkimg'), 'photo du client visible'
    A.fill('#dknote','client à rappeler'); A.click('[data-dk="note"]'); A.wait_for_timeout(400)
    A.click('[data-dk="take"]'); A.wait_for_timeout(400)
    A.fill('#dkin','نعتذر منك، رح نبعتلك طلب جديد فوراً'); A.click('[data-dk="send"]'); A.wait_for_timeout(800)
    A.screenshot(path='/tmp/lc-desk.png')
    # synchroniser les deux « téléphones » (deux navigateurs séparés en mode démo)
    C.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);window.dispatchEvent(new StorageEvent('storage',{key:'osgo-demo-db',newValue:d}))}", A.evaluate("localStorage.getItem('osgo-demo-db')"))
    C.wait_for_timeout(1200)
    # 5) le client reçoit la réponse directement dans Speed Go
    h=C.inner_text('#lchat'); print(h[-300:]); assert 'نعتذر منك، رح نبعتلك طلب جديد فوراً' in h, 'réponse reçue dans Speed Go'
    assert 'client à rappeler' not in h, 'notes internes invisibles pour le client'
    # 6) fermeture / réouverture
    C.click('#lchat [data-lc="close"]'); C.reload(); C.wait_for_timeout(2500); C.click('[data-t="c-list"]'); C.wait_for_timeout(500)
    C.click('#cmine [data-a="supo"]'); C.wait_for_timeout(1200); h=C.inner_text('#lchat')
    assert 'الأكل وصل بارد' in h and 'نعتذر منك' in h, 'conversation conservée'
    C.click('#lchat [data-lc="hist"]'); C.wait_for_timeout(300); assert 'طلب رقم 041' in C.inner_text('#lchat'), 'historique des conversations'
    C.screenshot(path='/tmp/lc-client2.png')
    # assistant automatique puis employé (depuis le bouton d'aide)
    C.click('#lchat [data-lc="new"]'); C.wait_for_timeout(300); C.fill('#lcin','كيف بدفع؟'); C.click('#lchat [data-lc="send"]'); C.wait_for_timeout(800)
    assert 'كاش' in C.inner_text('#lchat'), 'l’assistant répond aux questions simples'
    # question incomprise : transfert automatique à un employé
    C.fill('#lcin','قرنبيط فضائي'); C.click('#lchat [data-lc="send"]'); C.wait_for_timeout(900)
    d=db(C); new=[c for k,c in d['sup'].items() if k!=sid]; assert new and new[0]['st']=='wait', 'transfert à un employé'
    msgs=d['sup/'+[k for k in d['sup'] if k!=sid][0]+'/m'].values(); assert any(m['by']=='bot' for m in msgs) and any(m['txt']=='كيف بدفع؟' for m in msgs), 'conversation complète transmise'
    assert not errs, errs; b.close(); print('OK tlivechat')
