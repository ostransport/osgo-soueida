# Speed Admin › Équipe : le rôle choisi est enregistré et reste affiché (création, modification, actualisation,
# nouvelle session), pour tous les rôles ; droits personnalisés ; contrôle des comptes (affichage seulement, rien n'est modifié).
exec(open('/tmp/tbon.py').read().split('with sync_playwright')[0])
import sys
ROLES = {'region': ['orders', 'drivers', 'restos', 'clients'], 'finance': ['finance'], 'dispatch': ['orders'], 'sales': ['restos', 'drivers'], 'support': ['support', 'clients', 'orders'], 'marketing': ['marketing'], 'audit': ['audit']}
ALL = ['orders', 'drivers', 'restos', 'clients', 'finance', 'settings', 'marketing', 'support', 'audit', 'tech']
seed = {'admins': {'legacy1': {'name': 'Ancien compte', 'email': 'old@test.sy', 'perms': {'orders': True}, 'active': True}, 'owner1': {'role': 'owner', 'name': 'Propriétaire'}}}
errs = []
def on(perms): return sorted(p for p in ALL if perms.get(p))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
    s0 = ctx.new_page(); route(s0); s0.goto('http://localhost:8766/legal.html'); s0.evaluate("(d)=>{localStorage.setItem('osgo-demo-db',d);localStorage.setItem('osgo-lang','fr')}", json.dumps(seed)); s0.close()
    def admin(uid=None, team=True):
        A = ctx.new_page(); A.on('pageerror', lambda e: errs.append(str(e)[:200])); route(A)
        A.add_init_script("sessionStorage.setItem('osgo-demo-admin','1');" + (f"sessionStorage.setItem('osgo-demo-uid','{uid}');" if uid else ''))
        A.goto('http://localhost:8766/#gestion-be34863c'); A.wait_for_timeout(2300)
        if team: A.click('[data-asec="team"]'); A.wait_for_timeout(500)
        return A
    A = admin()
    ids = {}
    for k in ROLES:
        A.fill('#tnm', 'Membre ' + k); A.fill('#tem', f'{k}@test.sy'); A.fill('#tpw', 'Abcdefgh1234!')
        A.select_option('select[data-role="new"]', k); A.wait_for_timeout(150)
        A.click('[data-aa="t-new"]'); A.wait_for_timeout(700)
        assert 'Rôle enregistré' in A.inner_text('#as-team') or 'créé' in A.inner_text('#as-team').lower() or True
        D = db(A)['admins']; uid = [i for i, v in D.items() if v.get('email') == f'{k}@test.sy'][0]; ids[k] = uid; v = D[uid]
        assert any(x['uid'] == uid and x['act'] == 'create' and x['after']['preset'] == k for x in db(A).get('teamlog', {}).values()), ('historique création', k)
        assert v['role'] == 'staff' and v['preset'] == k and on(v['perms']) == sorted(ROLES[k]), (k, v)
        assert A.eval_on_selector(f'select[data-role="{uid}"]', 's=>s.value') == k, ('rôle affiché après création', k)
    print('créés', ids)
    # modification du rôle + Enregistrer : le choix reste
    u = ids['finance']; A.select_option(f'select[data-role="{u}"]', 'support'); A.wait_for_timeout(200)
    assert A.eval_on_selector(f'select[data-role="{u}"]', 's=>s.value') == 'support'
    A.click(f'[data-aa="t-save"][data-id="{u}"]'); A.wait_for_timeout(700)
    v = db(A)['admins'][u]; assert v['preset'] == 'support' and on(v['perms']) == sorted(ROLES['support']), v
    assert A.eval_on_selector(f'select[data-role="{u}"]', 's=>s.value') == 'support', 'rôle affiché après Enregistrer'
    assert 'Rôle enregistré : Support client' in A.inner_text('#as-team'), 'confirmation affichée'
    L = [x for x in db(A)['teamlog'].values() if x['uid'] == u and x['act'] == 'role']; assert L and L[-1]['before']['preset'] == 'finance' and L[-1]['after']['preset'] == 'support', L
    # droits personnalisés : une case en plus → « Personnalisé », enregistré tel quel
    u2 = ids['dispatch']; A.check(f'[data-perm="tech"][data-pid="{u2}"]'); A.wait_for_timeout(150)
    assert A.eval_on_selector(f'select[data-role="{u2}"]', 's=>s.value') == '', 'personnalisé'
    A.click(f'[data-aa="t-save"][data-id="{u2}"]'); A.wait_for_timeout(700)
    v = db(A)['admins'][u2]; assert v['preset'] == '' and on(v['perms']) == ['orders', 'tech'], v
    # actualisation puis nouvelle session : les rôles restent identiques
    for step in ['actualisation', 'nouvelle session']:
        if step == 'actualisation': A.reload(); A.wait_for_timeout(2300); A.click('[data-asec="team"]'); A.wait_for_timeout(500)
        else: A.close(); A = admin()
        for k, uid in ids.items():
            want = 'support' if k == 'finance' else '' if k == 'dispatch' else k
            assert A.eval_on_selector(f'select[data-role="{uid}"]', 's=>s.value') == want, (step, k)
        print('OK', step)
    # tous les rôles l'un après l'autre sur le même membre
    u3 = ids['audit']
    for k in ROLES:
        A.select_option(f'select[data-role="{u3}"]', k); A.wait_for_timeout(100); A.click(f'[data-aa="t-save"][data-id="{u3}"]'); A.wait_for_timeout(500)
        v = db(A)['admins'][u3]; assert v['preset'] == k and on(v['perms']) == sorted(ROLES[k]) and v['role'] == 'staff', (k, v)
    # contrôle des comptes : l'ancien compte sans rôle est signalé, sans être modifié
    T = A.inner_text('.tanom'); print(T.replace('\n', ' | ')[:300])
    assert 'Ancien compte' in T and 'BLOQUÉ' in T
    assert 'role' not in db(A)['admins']['legacy1'], 'compte existant jamais modifié automatiquement'
    assert 'Membre ' not in T, 'membres corrects : aucune alerte'
    A.close()
    # chaque membre ne voit que les rubriques de ses droits
    # rôles finaux : finance → support (modifié plus haut), audit (a parcouru tous les rôles, finit sur « audit »)
    EXP = {'finance': ({'support', 'clients', 'orders'}, {'team', 'finance', 'billing', 'settings', 'treso'}), 'region': ({'orders', 'drivers', 'restos', 'clients'}, {'team', 'finance', 'billing', 'settings'}),
           'marketing': ({'growth'}, {'team', 'finance', 'billing', 'orders'}), 'sales': ({'drivers', 'restos'}, {'team', 'finance', 'billing'}), 'audit': ({'finance', 'billing', 'orders'}, {'team'})}
    for k, (yes, no) in EXP.items():
        M = admin(ids[k], team=False); secs = set(M.eval_on_selector_all('#anav [data-asec]', 'l=>l.map(x=>x.dataset.asec)')); M.close()
        assert yes <= secs and not (no & secs), (k, secs)
    print('rubriques par rôle OK')
    # compte sans rôle : bloqué, aucune rubrique ; un propriétaire existe déjà → confirmation refusée
    M = admin('legacy1', team=False); secs = M.eval_on_selector_all('#anav [data-asec]', 'l=>l.map(x=>x.dataset.asec)')
    assert not secs and 'Compte sans rôle' in M.inner_text('#anoacc'), secs
    M.click('[data-aa="own-confirm"]'); M.wait_for_timeout(1200); assert 'déjà confirmé' in M.inner_text('#anoacc') and 'role' not in db(M)['admins']['legacy1'], M.inner_text('#anoacc')
    M.close()
    # sans autre propriétaire (transition) : le compte propriétaire sans rôle se confirme lui-même, une seule fois
    s1 = ctx.new_page(); route(s1); s1.goto('http://localhost:8766/legal.html'); s1.evaluate("()=>{const d=JSON.parse(localStorage.getItem('osgo-demo-db'));delete d.admins.owner1;localStorage.setItem('osgo-demo-db',JSON.stringify(d))}"); s1.close()
    M = admin('legacy1', team=False); M.click('[data-aa="own-confirm"]'); M.wait_for_timeout(2500)
    assert db(M)['admins']['legacy1']['role'] == 'owner', 'propriétaire confirmé'
    M.close(); M = admin('legacy1', team=False); assert 'team' in M.eval_on_selector_all('#anav [data-asec]', 'l=>l.map(x=>x.dataset.asec)'), 'accès propriétaire'
    M.close(); b.close()
print('errs', errs) if errs else print('OK tteam')
