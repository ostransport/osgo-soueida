# Règle du propriétaire : aucune correction publiée sans son autorisation (sensible ou non), et jamais si un test échoue.
# Simule le robot sur des pull requests factices (aucun appel réseau).
import os, sys, json, importlib.util
os.environ.update({'GH_TOKEN': 'x', 'GITHUB_REPOSITORY': 'o/r', 'SPEED_BOT_EMAIL': 'e', 'SPEED_BOT_PASSWORD': 'p'})
spec = importlib.util.spec_from_file_location('r', os.path.join(os.path.dirname(__file__), '..', 'scripts', 'robot_sync.py')); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
fail = 0
def t(name, got, want):
    global fail; ok = got == want; fail += not ok; print(('✓' if ok else '✗'), name, got)
t('verte, non sensible, non approuvée → pas publiée', R.may_merge(True, False, None), False)
t('verte, sensible, non approuvée → pas publiée', R.may_merge(True, True, False), False)
t('tests en échec, approuvée → pas publiée', R.may_merge(False, False, True), False)
t('verte et approuvée par le propriétaire → publiée', R.may_merge(True, False, True), True)
t('verte, sensible et approuvée → publiée', R.may_merge(True, True, True), True)
# exécution complète simulée : 2 corrections vertes, aucune approuvée → aucune fusion demandée
calls = []
bugs = {'aaa': {'m': 'x', 'status': 'new', 'issueN': 1}, 'bbb': {'m': 'y', 'status': 'new', 'issueN': 2}}
def fake(method, url, body=None, token=None, gh=False):
    calls.append((method, url))
    if 'signInWithPassword' in url: return {'idToken': 'tok'}
    if url.endswith(':runQuery'): return []
    if '/bugs?pageSize' in url: return {'documents': [{'name': f'p/bugs/{k}', 'fields': {kk: R.enc(vv) for kk, vv in v.items()}} for k, v in bugs.items()]}
    if '/pulls?state=all' in url: return [{'number': 10, 'state': 'open', 'draft': False, 'head': {'ref': 'robot/aaa', 'sha': 's1'}, 'labels': [], 'title': 'Correction A', 'html_url': 'u', 'merged_at': None},
                                         {'number': 11, 'state': 'open', 'draft': False, 'head': {'ref': 'robot/bbb', 'sha': 's2'}, 'labels': [], 'title': 'Correction B', 'html_url': 'u', 'merged_at': None}]
    if '/files' in url: return [{'filename': 'js/app.js', 'patch': '+ const a = 1'}]
    if '/check-runs' in url: return {'check_runs': [{'status': 'completed', 'conclusion': 'success'}]}
    if '/issues/' in url: return {'state': 'open'}
    return {}
R.http = fake
R.main()
merges = [c for c in calls if c[0] == 'PUT' and c[1].endswith('/merge')]
t('robot complet : aucune fusion sans approbation', len(merges), 0)
bugs['aaa']['approve'] = True; calls.clear(); R.main()
merges = [c for c in calls if c[0] == 'PUT' and c[1].endswith('/merge')]
t('robot complet : seule la correction approuvée est publiée', [m[1].split('/pulls/')[1] for m in merges], ['10/merge'])
print(f'\n{5 + 2 - fail} OK, {fail} FAIL'); sys.exit(1 if fail else 0)
