# Robot Speed (GitHub Actions, gratuit) : relie les erreurs réelles des téléphones, GitHub et le Centre technique.
#  1. lit les erreurs des dernières 26 h (collection errlog) avec le compte d'équipe « Robot » (droit « tech » + « audit »)
#  2. nouveau bug → fiche bugs/{sig} (gravité, appareils, versions) + ticket GitHub « bug-auto » pour l'analyse par Claude
#  3. suit les corrections proposées (pull requests « robot/<sig> ») : état, résumé, sensible ou non
#  4. publie une correction SEULEMENT après « Approuver et publier » du propriétaire dans le Centre technique,
#     et seulement si tous les tests sont verts (rien n'est publié automatiquement)
#  Aucune clé secrète dans le code : SPEED_BOT_EMAIL / SPEED_BOT_PASSWORD dans les secrets GitHub.
import json, os, re, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = re.search(r'apiKey:\s*"([^"]+)"', open(f'{ROOT}/js/config.js').read()).group(1)
PROJECT = re.search(r'projectId:\s*"([^"]+)"', open(f'{ROOT}/js/config.js').read()).group(1)
EMAIL, PW, GH, REPO = os.environ.get('SPEED_BOT_EMAIL'), os.environ.get('SPEED_BOT_PASSWORD'), os.environ.get('GH_TOKEN'), os.environ.get('GITHUB_REPOSITORY')
FS = f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents'
SENSITIVE = re.compile(r'firestore\.rules|js/security\.js|workers/|js/wallet\.js|js/statements\.js|functions/|cashset|ledger|refund|wallet|treso|\.github/|scripts/', re.I)
# argent : toute ligne modifiée qui parle de solde, prix, commission, paiement… → correction sensible (jamais publiée sans le propriétaire)
FIN = re.compile(r'\b(bal|wallets?|ledger|cashset|refunds?|commissions?|comm|fees?|prices?|prix|tarifs?|total|sub|amt|amtc|amount|pay|paid|payout|withdraw|wd|tx|vouchers?|coupons?|cpn|tips?|bonus|cash|treso\w*|apports?|d[ée]penses?|usd|eur|syp|rate)\b', re.I)
def may_merge(green, sensitive, approve):
    # règle du propriétaire : aucune correction publiée sans son autorisation (sensible ou non)
    return bool(green) and approve is True
def finTouch(f): return any(FIN.search(l) for l in (f.get('patch') or '').splitlines() if l[:1] in '+-' and l[:3] not in ('+++', '---'))

def http(method, url, body=None, token=None, gh=False):
    h = {'Content-Type': 'application/json'}
    if token: h['Authorization'] = 'Bearer ' + token
    if gh: h.update({'Authorization': 'Bearer ' + GH, 'Accept': 'application/vnd.github+json'})
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r: t = r.read().decode(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        print('HTTP', e.code, url.split('?')[0], e.read().decode()[:300]); return None

def val(v):  # Firestore REST → Python
    if 'stringValue' in v: return v['stringValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return v['doubleValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'arrayValue' in v: return [val(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: val(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
def enc(x):  # Python → Firestore REST
    if isinstance(x, bool): return {'booleanValue': x}
    if isinstance(x, int): return {'integerValue': str(x)}
    if isinstance(x, float): return {'doubleValue': x}
    if isinstance(x, list): return {'arrayValue': {'values': [enc(i) for i in x]}}
    if isinstance(x, dict): return {'mapValue': {'fields': {k: enc(v) for k, v in x.items()}}}
    if x is None: return {'nullValue': None}
    return {'stringValue': str(x)}

def main():
    if not (EMAIL and PW):
        print('::warning::Robot non configuré : ajoutez les secrets SPEED_BOT_EMAIL et SPEED_BOT_PASSWORD (compte d’équipe « Robot », droits tech + audit).'); return
    auth = http('POST', f'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={KEY}', {'email': EMAIL, 'password': PW, 'returnSecureToken': True})
    if not auth: sys.exit('connexion du robot impossible')
    tok, now = auth['idToken'], int(time.time() * 1000)
    q = {'structuredQuery': {'from': [{'collectionId': 'errlog'}], 'where': {'fieldFilter': {'field': {'fieldPath': 'at'}, 'op': 'GREATER_THAN_OR_EQUAL', 'value': {'integerValue': str(now - 26 * 3600 * 1000)}}}, 'limit': 3000}}
    rows = [{k: val(v) for k, v in r['document']['fields'].items()} for r in (http('POST', FS + ':runQuery', q, tok) or []) if 'document' in r]
    bugs = {d['name'].split('/')[-1]: {k: val(v) for k, v in d.get('fields', {}).items()} for d in (http('GET', FS + '/bugs?pageSize=500', None, tok) or {}).get('documents', [])}
    G = {}
    for e in rows:
        g = G.setdefault(e['sig'], {'m': e.get('m', ''), 'src': e.get('src', ''), 'apps': set(), 'devs': set(), 'vs': set(), 'n': 0, 'first': e['at'], 'last': e['at']})
        g['n'] += 1; g['apps'].add(e.get('app', '')); g['devs'].add(f"{e.get('dev', '?')} · {e.get('os', '')}"); g['vs'].add(e.get('v', '')); g['first'] = min(g['first'], e['at']); g['last'] = max(g['last'], e['at'])
    made = 0
    for sig, g in G.items():
        b = bugs.get(sig, {})
        sev = 'h' if g['n'] >= 10 or re.search(r'write-refused|permission|Cannot read|is not a function|undefined|TypeError', g['m']) else 'm' if g['n'] >= 3 else 'l'
        doc = {'m': g['m'], 'src': g['src'], 'apps': sorted(g['apps']), 'devs': sorted(g['devs'])[:12], 'vs': sorted(g['vs'])[-4:], 'n': max(int(b.get('n') or 0), g['n']), 'first': min(int(b.get('first') or g['first']), g['first']), 'last': g['last'], 'sev': b.get('sev') or sev}
        if not b:
            doc['status'] = 'new'
            if GH and REPO:
                body = (f"Erreur réelle remontée par les téléphones (signature `{sig}`).\n\n- Message : `{g['m']}`\n- Où : `{g['src']}`\n- Applis : {', '.join(sorted(g['apps']))}\n"
                        f"- Appareils : {'; '.join(sorted(g['devs'])[:8])}\n- Versions : {', '.join(sorted(g['vs']))}\n- Nombre (26 h) : {g['n']}\n- Gravité estimée : {sev}\n\n"
                        f"Le robot Claude doit : reproduire, trouver la cause, corriger sur la branche `robot/{sig}`, ajouter un test, lancer les tests, ouvrir une pull request « Fixes #… ».")
                iss = http('POST', f'https://api.github.com/repos/{REPO}/issues', {'title': f"[auto] {', '.join(sorted(g['apps']))} : {g['m'][:70]}", 'body': body, 'labels': ['bug-auto', 'sev-' + sev]}, gh=True)
                if iss: doc['issue'] = iss['html_url']; doc['issueN'] = iss['number']
            made += 1
        http('PATCH', FS + f'/bugs/{sig}?' + '&'.join('updateMask.fieldPaths=' + k for k in doc), {'fields': {k: enc(v) for k, v in doc.items()}}, tok)
        bugs[sig] = {**b, **doc}
    # corrections proposées : pull requests « robot/<sig> »
    merged = 0
    if GH and REPO:
        prs = http('GET', f'https://api.github.com/repos/{REPO}/pulls?state=all&per_page=100', gh=True) or []
        for pr in prs:
            m = re.match(r'robot/([a-z0-9]+)', pr['head']['ref'])
            if not m or m.group(1) not in bugs: continue
            sig, b = m.group(1), bugs[m.group(1)]
            files = http('GET', f"https://api.github.com/repos/{REPO}/pulls/{pr['number']}/files?per_page=100", gh=True) or []
            sens = any(SENSITIVE.search(f['filename']) or finTouch(f) or not f.get('patch') for f in files) or any(l['name'] == 'sensible' for l in pr.get('labels', []))
            st = 'merged' if pr.get('merged_at') else 'proposed' if pr['state'] == 'open' else b.get('status', 'new')
            upd = {'pr': pr['html_url'], 'prn': pr['number'], 'fix': pr['title'][:200], 'sensitive': sens, 'status': st}
            # publication : JAMAIS automatique. Toute correction attend « Approuver et publier » du propriétaire dans le Centre technique,
            # puis tous les tests doivent être verts.
            if pr['state'] == 'open' and not pr.get('draft'):
                runs = (http('GET', f"https://api.github.com/repos/{REPO}/commits/{pr['head']['sha']}/check-runs?per_page=100", gh=True) or {}).get('check_runs', [])
                green = runs and all(r['status'] == 'completed' and r['conclusion'] in ('success', 'skipped', 'neutral') for r in runs)
                if may_merge(green, sens, b.get('approve')):
                    if http('PUT', f"https://api.github.com/repos/{REPO}/pulls/{pr['number']}/merge", {'merge_method': 'squash'}, gh=True) is not None:
                        upd['status'] = 'merged'; merged += 1
                        http('POST', f'https://api.github.com/repos/{REPO}/actions/workflows/rules.yml/dispatches', {'ref': 'main'}, gh=True)  # tests + publication
            http('PATCH', FS + f'/bugs/{sig}?' + '&'.join('updateMask.fieldPaths=' + k for k in upd), {'fields': {k: enc(v) for k, v in upd.items()}}, tok)
        # ticket fermé sans pull request (corrigé autrement) → « corrigé »
        for sig, b in bugs.items():
            if b.get('issueN') and b.get('status') in ('new', 'analysing'):
                i = http('GET', f"https://api.github.com/repos/{REPO}/issues/{b['issueN']}", gh=True)
                if i and i.get('state') == 'closed': http('PATCH', FS + f'/bugs/{sig}?updateMask.fieldPaths=status', {'fields': {'status': enc('fixed')}}, tok)
    msg = f"{len(rows)} erreurs (26 h), {len(G)} bugs, {made} nouveaux, {merged} corrections publiées."
    http('PATCH', FS + '/bugs/_robot', {'fields': {'at': enc(now), 'msg': enc(msg)}}, tok); print(msg)

if __name__ == '__main__': main()
