# Suivi GPS en direct (mode démonstration, positions de TEST injectées par le scénario — jamais en production) :
# voiture animée et orientée, itinéraire sur les routes (faux serveur d'itinéraire en L : jamais une ligne droite),
# ligne restante qui raccourcit, recalcul si le chauffeur quitte la route, distance et arrivée, signal perdu,
# passage restaurant → client, fin du partage après la livraison (côté chauffeur : le client n'est plus autorisé).
from playwright.sync_api import sync_playwright
import json, time, math, re
from urllib.parse import urlsplit as urlparse
calls=[]
def osrm(r):
    u=urlparse(r.request.url); seg=u.path.split('/driving/')[1]; pts=[tuple(map(float,p.split(','))) for p in seg.split(';')]
    (lo1,la1),(lo2,la2)=pts[0],pts[-1]; calls.append(((la1,lo1),(la2,lo2)))
    # route en L : d'abord vers le nord/sud, puis vers l'est/ouest (comme une vraie rue), 40 points
    line=[[lo1,la1+(la2-la1)*i/20] for i in range(21)]+[[lo1+(lo2-lo1)*i/20,la2] for i in range(1,21)]
    d=sum(math.dist((a[1],a[0]),(b[1],b[0]))*111000 for a,b in zip(line,line[1:]))
    r.fulfill(content_type='application/json', body=json.dumps({'code':'Ok','routes':[{'distance':d,'duration':d/8.33,'geometry':{'type':'LineString','coordinates':line}}],'waypoints':[{'distance':5},{'distance':5}]}))
def route(pg):
    pg.route('**/www.gstatic.com/**', lambda r: r.abort()); pg.route('**/vendor/firebase/**', lambda r: r.abort())
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.js', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.js', content_type='application/javascript'))
    pg.route('**/unpkg.com/leaflet@1.9.4/dist/leaflet.css', lambda r: r.fulfill(path='/tmp/lf/node_modules/leaflet/dist/leaflet.css', content_type='text/css'))
    pg.route('**/server.arcgisonline.com/**', lambda r: r.abort()); pg.route('**/tile.openstreetmap.org/**', lambda r: r.abort())
    pg.route('**/router.project-osrm.org/**', osrm); pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort()); pg.route('**/nominatim**', lambda r: r.abort())
now=int(time.time()*1000)
R=(32.7175,36.5786); C=(32.7278,36.5761); D0=(32.6903,36.5692)
seed={'private':{'cliX':{'role':'client','client':{'fn':'Lina','ln':'L','ph':'0990000002','vil':'soueida-hay-al-maqasim'}},'drvX':{'role':'pro','pro':{'fn':'Kamal','ln':'K','ph':'0990000001'}}},
  'pros':{'drvX':{'name':'Kamal K','status':'approved','skills':['taxi','food'],'online':True,'veh':0,'at':'soueida-centre'}},
  'restos':{'r1':{'name':'Shawarma Nour','status':'approved','open':True,'menu':[]}},
  'orders':{'o1':{'service':'food','cid':'cliX','cname':'Lina','pid':'drvX','pname':'Kamal K','pveh':0,'rid':'r1','rname':'Shawarma Nour','rstatus':'ready','status':1,'from':'soueida-hay-al-nahda','to':'soueida-hay-al-maqasim','total':6,'sub':5,'fee':1,'km':2,'createdAt':now-600000,'no':'007','items':[]}},
  'pos':{'drvX':{'lat':D0[0],'lon':D0[1],'hd':0,'at':now,'on':True,'veh':0,'vis':['cliX']}}}
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}, service_workers='block'); errs=[]
    W=ctx.new_page(); route(W); W.goto('http://localhost:8766/legal.html'); W.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','fr')}", json.dumps(seed))
    def setpos(lat, lon, at=None, **kw):
        W.evaluate("([lat,lon,at,kw])=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db'));d.pos.drvX={...d.pos.drvX,lat,lon,at:at||Date.now(),...kw};localStorage.setItem('osgo-demo-db',JSON.stringify(d))}", [lat,lon,at,kw])
    def setord(**kw): W.evaluate("(kw)=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db'));Object.assign(d.orders.o1,kw);localStorage.setItem('osgo-demo-db',JSON.stringify(d))}", kw)
    P=ctx.new_page(); P.on('pageerror',lambda e:errs.append(str(e)[:200])); route(P)
    P.add_init_script("sessionStorage.setItem('osgo-demo-uid','cliX');sessionStorage.setItem('osgo-demo-user','0990000002@tel.speed-sy.app')")
    P.goto('http://localhost:8766/?app=go'); P.wait_for_timeout(2500); P.click('[data-t="c-list"]'); P.wait_for_timeout(2500)
    info=lambda: P.inner_text('#ctrackinfo')
    plen=lambda: P.evaluate("Math.max(0,...[...document.querySelectorAll('#ctrack path.leaflet-interactive')].filter(x=>x.getAttribute('stroke')==='#00c2ff'&&!x.getAttribute('stroke-dasharray')).map(x=>x.getTotalLength()))")
    nseg=lambda: P.evaluate("Math.max(0,...[...document.querySelectorAll('#ctrack path')].filter(x=>x.getAttribute('stroke')==='#00c2ff'&&!x.getAttribute('stroke-dasharray')).map(x=>(x.getAttribute('d')||'').split('L').length))")
    print('info', info())
    st=lambda: P.evaluate("window.__speedTrk.state()")
    assert P.query_selector('#ctrack .mk.veh'), 'voiture du chauffeur affichée'
    assert nseg() >= 3, 'itinéraire sur les routes avec virage (pas une ligne droite) : %s points' % nseg()
    assert P.query_selector('#ctrack path[stroke-dasharray]'), 'trajet restaurant → client en pointillé avant le retrait'
    t=info(); assert 'restaurant' in t and 'km restants' in t and 'min' in t, t
    assert len(P.query_selector_all('#ctrack .mk.pl')) >= 2, 'restaurant et adresse de livraison'
    L0=st()['pts']; n0=len(calls)
    # le chauffeur avance sur la route (positions toutes les 4 s)
    for i in range(1,5):
        setpos(D0[0]+(R[0]-D0[0])*i/10, D0[1], hd=0); P.wait_for_timeout(1200)
    tr=P.evaluate("document.querySelector('#ctrack .mk.veh').style.transform"); S1=st(); print('L', L0, S1, 'calls', len(calls)-n0)
    assert S1['pts'] < L0 and abs(S1['first'][0]-S1['car']['lat']) < 1e-6, 'la ligne restante raccourcit et part de la voiture'
    assert len(calls)-n0 == 0, 'pas de nouvel appel d’itinéraire tant que le chauffeur suit la route'
    # animation : la voiture est entre deux positions pendant le déplacement
    setpos(D0[0]+(R[0]-D0[0])*.5, D0[1], hd=0); P.wait_for_timeout(250); a=P.evaluate("document.querySelector('#ctrack .mk.veh').style.transform"); P.wait_for_timeout(1500); b2=P.evaluate("document.querySelector('#ctrack .mk.veh').style.transform")
    assert a != b2, 'déplacement fluide (animé)'
    # virage : la voiture tourne (cap 90° = est)
    setpos(D0[0]+(R[0]-D0[0])*.55, D0[1]+0.0003, hd=90); P.wait_for_timeout(900)
    assert 'rotate(90deg)' in P.evaluate("document.querySelector('#ctrack .mk.veh .vt').style.transform"), 'voiture orientée dans le sens de la route'
    # le chauffeur prend une autre rue (≈ 600 m à l'ouest) : itinéraire recalculé
    P.wait_for_timeout(9000); n1=len(calls); setpos(32.70, 36.5630, hd=270); P.wait_for_timeout(900); setpos(32.7005, 36.5628, hd=0); P.wait_for_timeout(1500)
    assert len(calls) > n1 and abs(calls[-1][0][1]-36.5628) < 1e-3, 'itinéraire recalculé depuis la vraie position'
    # perte du signal : dernière position gardée, message clair
    setpos(32.7005, 36.5628, at=int(time.time()*1000)-150000); P.wait_for_timeout(1200)
    assert 'signal perdu' in info() and P.query_selector('#ctrack .mk.veh'), info()
    # retrait effectué : trajet vers le client, plus de pointillé
    setord(status=2, rstatus='picked'); setpos(R[0], R[1], hd=0); P.wait_for_timeout(2500)
    t=info(); print('drop', t); assert 'En route vers vous' in t and 'km restants' in t, t
    assert st()['next'] == 0, 'pointillé retiré après le retrait'
    assert abs(calls[-1][1][0]-C[0]) < 1e-3, 'itinéraire vers l’adresse de livraison'
    P.screenshot(path='/tmp/track-drop.png')
    # arabe
    P.evaluate("localStorage.setItem('osgo-lang','ar')"); P.reload(); P.wait_for_timeout(2500); P.click('[data-t="c-list"]'); P.wait_for_timeout(2000)
    t=info(); print('ar', t); assert 'في الطريق إليك' in t and 'كم' in t, t
    P.screenshot(path='/tmp/track-ar.png')
    # livraison terminée : suivi fermé
    setord(status=3, doneAt=int(time.time()*1000)); P.wait_for_timeout(1500)
    assert P.is_hidden('#ctrackw'), 'suivi fermé après la livraison'
    assert not errs, errs; P.close()

    # ---- côté chauffeur : envoi toutes les 4 s en course, fin du partage à la livraison ----
    seed['orders']['o1'].update(status=2); seed['pos']={}
    W.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','fr');localStorage.setItem('osgo-pro',JSON.stringify({name:'Kamal K',phone:'',skills:['food'],at:'soueida-centre',rad:10,veh:0,online:false}))}", json.dumps(seed))
    Dp=ctx.new_page(); Dp.on('pageerror',lambda e:errs.append('D '+str(e)[:200])); route(Dp)
    Dp.add_init_script("sessionStorage.setItem('osgo-demo-uid','drvX');sessionStorage.setItem('osgo-demo-user','0990000001@tel.speed-sy.app')")
    Dp.goto('http://localhost:8766/?app=driver'); Dp.wait_for_timeout(3000)
    Dp.evaluate("document.querySelector('#ptog').click()"); Dp.wait_for_timeout(1500)
    pos=lambda: W.evaluate("(JSON.parse(localStorage.getItem('osgo-demo-db')).pos||{}).drvX||null")
    Dp.evaluate("window.__speedPos(32.7175,36.5786)"); Dp.wait_for_timeout(500); p1=pos(); print('pos1', p1)
    assert p1 and 'cliX' in p1['vis'], 'client autorisé pendant la course'
    Dp.wait_for_timeout(4200); Dp.evaluate("window.__speedPos(32.7180,36.5786)"); Dp.wait_for_timeout(500); p2=pos()
    assert p2['at'] > p1['at'] and abs(p2['lat']-32.718) < 1e-6, 'nouvelle position après 4 s'
    Dp.evaluate("window.__speedPos(32.71801,36.5786)"); Dp.wait_for_timeout(300); assert pos()['at'] == p2['at'], 'pas d’envoi inutile à l’arrêt'
    setord(status=3, doneAt=int(time.time()*1000)); Dp.wait_for_timeout(2500); p3=pos(); print('pos3', p3)
    assert 'cliX' not in p3['vis'], 'le client ne voit plus la position après la livraison'
    assert not errs, errs; b.close(); print('OK ttrack')
