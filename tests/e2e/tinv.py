# Facturation hebdomadaire et centre de notifications de Speed Store (données fictives, mode démonstration) :
# calcul (espèces, solde Speed, commission, commande directe sans commission, annulée exclue), pas de double facture,
# ajustement (remboursement), validation, attente de paiement, règlement confirmé (solde et commission en espèces cohérents),
# historique, mention PAYÉE dans le PDF (ar / fr / en), plus de retrait depuis Speed Store, notifications sans contradiction,
# suppression / tout lu sans jamais toucher aux commandes.
exec(open('/tmp/tbon.py').read().split('with sync_playwright')[0])
import sys, os
SH = os.environ.get('SHOTS')
DAY = 864e5; TZ = 3 * 36e5
def week_start(ts):
    d = time.gmtime((ts + TZ) / 1000); wd = d.tm_wday
    return int((int((ts + TZ) // DAY) * DAY) - wd * DAY - TZ)
now = int(time.time() * 1000); W0 = week_start(now); WK = int(W0 - 7 * DAY)   # semaine dernière (facturée)
def od(i, **x):
    o = {'service': 'food', 'cid': 'c' + i, 'cname': 'Client ' + i, 'rid': 'resX', 'rname': 'Chez Sami', 'from': 'soueida-centre', 'to': 'shahba', 'fee': 1, 'no': i, 'items': [{'n': 'شاورما', 'p': 2, 'q': 1}], 'pid': 'd1', 'pname': 'Karim', 'rstatus': 'picked'}
    o.update(x); o['total'] = o.get('sub', 0) + 1; return o
t = WK + 2 * DAY
orders = {
  'o1': od('201', sub=10, status=3, createdAt=t, doneAt=t + 1800e3, pay='cash'),                                  # espèces : commission 1,00 due
  'o2': od('202', sub=20, status=3, createdAt=t, doneAt=t + 2000e3, paid='wallet'),                              # solde Speed : part 18,00 déjà créditée
  'o3': od('203', sub=50, status=-1, createdAt=t, ts={'cx': t + 600e3}, rstatus='accepted'),                     # annulée : exclue
  'o4': od('204', sub=8, status=3, createdAt=t, doneAt=t + 2500e3, src='store', pay='cash'),                     # envoyée par le restaurant : sans commission
  'o5': od('205', sub=5, status=3, createdAt=max(W0, now - 3600e3), doneAt=max(W0 + 60e3, now - 1800e3), paid='wallet'),   # semaine en cours
  'o6': od('206', sub=7, status=-1, createdAt=now - 3600e3, ts={'arr': now - 3000e3, 'pk': now - 2800e3, 'cx': now - 2000e3}),  # annulée APRÈS remise au livreur
  'o7': od('207', sub=4, status=-1, createdAt=now - 1500e3, rstatus='rejected', ts={'cx': now - 1400e3}),        # refusée par le restaurant
  'o8': od('208', sub=6, status=3, createdAt=now - 900e3, doneAt=now - 300e3, ts={'arr': now - 800e3, 'pk': now - 700e3}, paid='wallet'),
}
seed = {'private': {'resX': {'role': 'resto', 'resto': {'fn': 'Sami', 'ln': 'Abou', 'ph': '0933000111', 'rn': 'Chez Sami'}}},
        'restos': {'resX': {'name': 'Chez Sami', 'status': 'approved', 'open': True, 'at': 'soueida-centre', 'cui': 'shawarma', 'owner': 'Sami A', 'comm': 10, 'menu': [{'id': 'm1', 'n': 'شاورما', 'p': 2, 'av': True}]}},
        'orders': orders, 'wallets': {'resX': {'bal': 2500, 'op': 'claim', 'ref': 'o2', 'at': now}},
        'wd': {'wOld': {'uid': 'resX', 'amt': 300, 'to': '0933', 'status': 'done', 'at': now - 40 * DAY}}}
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
    ctx.add_init_script("window.__pdfStub = true")
    s0 = ctx.new_page(); route(s0); s0.goto('http://localhost:8766/legal.html'); s0.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','fr')}", json.dumps(seed)); s0.close()
    A = ctx.new_page(); A.on('pageerror', lambda e: errs.append('admin ' + str(e)[:200])); route(A)
    A.add_init_script("sessionStorage.setItem('osgo-demo-admin','1')"); A.goto('http://localhost:8766/#gestion-be34863c'); A.wait_for_timeout(2500)
    A.click('[data-asec="billing"]'); A.wait_for_timeout(600)
    assert 'Facturation hebdomadaire' in A.inner_text('#ahead h2'), A.inner_text('#ahead h2')
    F = '#as-billing '
    A.click(F + '[data-iv="gen"]'); A.wait_for_timeout(1200)
    D = db(A); I = D.get('inv', {}); assert len(I) == 1, I.keys()
    iid, inv = list(I.items())[0]; print('facture', iid, inv['no'])
    assert iid == f'i_{WK}_resX' and inv['status'] == 'pending' and inv['pub'] is False and inv['rev'] == 1, inv
    exp = {'n': 3, 'nDirect': 1, 'salesC': 3000, 'commC': 300, 'directC': 800, 'cashC': 1800, 'elecC': 2000, 'walC': 1800, 'cashCommC': 100, 'adjC': 0, 'netC': 1700, 'rate': 10}
    for k, v in exp.items(): assert inv[k] == v, (k, inv[k], v)
    assert [l['no'] for l in inv['lines']] == ['201', '202', '204'], 'annulée exclue'
    assert inv['buyer']['name'] == 'Chez Sami' and inv['buyer']['ph'] == '0933000111' and inv['seller']['name'] == 'Speed'
    assert D['invlog'][iid + '_1']['act'] == 'gen'
    # pas de double facture
    A.click(F + '[data-iv="gen"]'); A.wait_for_timeout(1000)
    assert len(db(A)['inv']) == 1 and 'déjà existante' in A.inner_text(F), A.inner_text(F)[:300]
    # détails + vérification des calculs
    A.click(F + f'[data-iv="open"][data-id="{iid}"]'); A.wait_for_timeout(400)
    assert 'Les montants correspondent' in A.inner_text(F), A.inner_text(F)[:600]
    # ajustement : remboursement d'un client pris en charge par le restaurant (−2,00)
    A.click(F + '[data-iv="adjf"]'); A.wait_for_timeout(300)
    A.fill(F + '[data-ivf="adjAmt"]', '-2'); A.fill(F + '[data-ivf="adjWhy"]', 'Remboursement client n° 201 (plat oublié)')
    A.click(F + '[data-iv="adj"]'); A.wait_for_timeout(800)
    inv = db(A)['inv'][iid]; assert inv['adjC'] == -200 and inv['netC'] == 1500 and inv['rev'] == 2, inv
    assert 'Les montants correspondent' in A.inner_text(F), 'vérification après ajustement'
    # validation → attente de paiement
    A.click(F + '[data-iv="validated"]'); A.wait_for_timeout(800)
    inv = db(A)['inv'][iid]; assert inv['status'] == 'validated' and inv['pub'] is True and inv['pubAt'] and inv['valBy'], inv
    A.click(F + '[data-iv="due"]'); A.wait_for_timeout(800)
    inv = db(A)['inv'][iid]; assert inv['status'] == 'due' and inv['dueAt'], inv['status']
    # règlement réellement effectué (confirmé)
    A.click(F + '[data-iv="payf"]'); A.wait_for_timeout(300)
    if SH: A.screenshot(path='/tmp/inv-admin-pay.png', full_page=True)
    A.select_option(F + '[data-ivf="payMode"]', 'sham'); A.fill(F + '[data-ivf="payRef"]', 'SC-778899')
    A.once('dialog', lambda d: d.accept()); A.click(F + '[data-iv="paid"]'); A.wait_for_timeout(1200)
    D = db(A); inv = D['inv'][iid]
    assert inv['status'] == 'paid' and inv['paidC'] == 1500 and inv['payMode'] == 'sham' and inv['payRef'] == 'SC-778899', inv
    assert D['wallets']['resX']['bal'] == 700 and D['wallets']['resX']['op'] == 'inv' and D['wallets']['resX']['ref'] == iid, D['wallets']['resX']
    cs = D['cashset']['inv_' + iid]; assert cs['who'] == 'resX' and cs['kind'] == 'r' and abs(cs['amt'] - 1.0) < 1e-9, cs
    L = sorted(v['act'] for k, v in D['invlog'].items() if k.startswith(iid)); print('historique', L)
    assert L == sorted(['gen', 'adj', 'validated', 'due', 'paid']), L
    assert all(v['by'] for v in D['invlog'].values())
    txt = A.inner_text(F); assert 'Payée le' in txt and not A.query_selector(F + '[data-iv="payf"]') and not A.query_selector(F + '[data-iv="adjf"]'), 'facture payée figée'
    for lg, mark in [('fr', 'PAYÉE'), ('ar', 'مدفوعة'), ('en', 'PAID')]:
        A.evaluate(f"localStorage.setItem('osgo-lang','{lg}')"); A.reload(); A.wait_for_timeout(2200); A.click('[data-asec="billing"]'); A.wait_for_timeout(500)
        A.click(F + f'[data-iv="open"][data-id="{iid}"]'); A.wait_for_timeout(300); A.click(F + f'[data-iv="pdf"][data-id="{iid}"]'); A.wait_for_timeout(500)
        P = A.evaluate("window.__lastInvPdf"); assert P and mark in P['text'] and inv['no'] in P['text'] and 'Chez Sami' in P['text'], (lg, P and P['text'][:300])
        print('PDF', lg, P['name'])
        if SH: A.evaluate("(h)=>{const d=document.createElement('div');d.id='pv';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#888;overflow:auto';d.innerHTML=h;document.body.appendChild(d)}", A.evaluate("()=>window.__lastInvHtml")); A.screenshot(path=f'/tmp/inv-pdf-{lg}.png', full_page=False); A.evaluate("document.getElementById('pv').remove()")
    A.evaluate("localStorage.setItem('osgo-lang','fr')")
    A.close()
    # ---------- Speed Store ----------
    R = ctx.new_page(); R.on('pageerror', lambda e: errs.append('store ' + str(e)[:200])); route(R)
    R.add_init_script("sessionStorage.setItem('osgo-demo-uid','resX');sessionStorage.setItem('osgo-demo-user','r@r.r')")
    R.goto('http://localhost:8766/?app=store'); R.wait_for_timeout(2500)
    O0 = json.dumps(db(R)['orders'], sort_keys=True)
    R.click('[data-t="r-fin"]'); R.wait_for_timeout(700)
    if SH: R.screenshot(path='/tmp/inv-store-fin.png', full_page=True)
    f = R.inner_text('#r-fin'); print(f[:500].replace('\n', ' | '))
    assert not R.query_selector('#wdamt') and 'Retirer vers Sham Cash' not in f, 'retrait supprimé'
    assert inv['no'] in f and 'Payée' in f, 'facture visible'
    for k in ['Solde actuel', 'Chiffre d’affaires', 'Commissions Speed', 'Encaissé en espèces', 'Encaissé électroniquement', 'Montant net', 'Prochain règlement', 'Mes factures', 'Demandes de retrait précédentes']: assert k in f, k
    R.click(f'#r-fin [data-iv="pdf"][data-id="{iid}"]'); R.wait_for_timeout(400); P = R.evaluate("window.__lastInvPdf"); assert 'PAYÉE' in P['text'] and 'SC-778899' in P['text'], P['text'][:300]
    # centre de notifications
    R.click('#rbell'); R.wait_for_timeout(400); n = R.inner_text('#rnotif'); print(n.replace('\n', ' | ')[:900])
    assert 'Commande n° 206 annulée après remise au livreur' in n and 'Commande n° 206 remise au livreur' not in n, 'contradiction 206'
    assert 'Commande n° 207 refusée par le restaurant' in n and 'Commande n° 207 annulée' not in n, 'refus 207'
    assert 'Commande n° 208 remise au livreur' in n and n.count('Commande n° 208 remise au livreur') == 1, 'doublon 208'
    assert f'Facture {inv["no"]} réglée' in n and f'Nouvelle facture {inv["no"]} disponible' in n, 'notifications facture'
    ids = R.eval_on_selector_all('#rnotif li', 'l => l.map(x => x.dataset.nid)'); assert len(ids) == len(set(ids)), 'doublons'
    if SH: R.screenshot(path='/tmp/inv-store-notif.png')
    c0 = R.inner_text('#rnotif .sh-nc'); assert 'non lue' in c0, c0
    # suppression individuelle
    first = ids[0]; R.click(f'#rnotif [data-sh="ndel"][data-nid="{first}"]'); R.wait_for_timeout(300)
    assert first not in R.eval_on_selector_all('#rnotif li', 'l => l.map(x => x.dataset.nid)')
    # tout marquer comme lu
    R.click('#rnotif [data-sh="nall"]'); R.wait_for_timeout(300)
    assert R.inner_text('#rnotif .sh-nc').strip() == 'Tout est lu' and not R.query_selector('#rbell em'), 'tout lu'
    # tout supprimer (avec confirmation)
    R.once('dialog', lambda d: d.dismiss()); R.click('#rnotif [data-sh="ndelall"]'); R.wait_for_timeout(300); assert R.query_selector('#rnotif li'), 'annulation de la confirmation'
    R.once('dialog', lambda d: d.accept()); R.click('#rnotif [data-sh="ndelall"]'); R.wait_for_timeout(300); assert not R.query_selector('#rnotif li'), 'tout supprimé'
    R.reload(); R.wait_for_timeout(2200); R.click('#rbell'); R.wait_for_timeout(300); assert not R.query_selector('#rnotif li'), 'suppression conservée'
    assert json.dumps(db(R)['orders'], sort_keys=True) == O0 and len(db(R)['orders']) == 8, 'les commandes ne sont jamais touchées'
    R.close(); b.close()
print('errs', errs) if errs else print('OK tinv')
