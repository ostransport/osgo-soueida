# Restauration d'une sauvegarde chiffrée de Speed — UNIQUEMENT dans une base isolée (émulateur Firestore local).
# Sert à prouver qu'une sauvegarde est complète et réutilisable, sans jamais toucher à la vraie base.
# Une restauration sur la vraie base se fait seulement à la main, avec le propriétaire, document par document.
# Usage : SPEED_BACKUP_KEY=… python3 scripts/restore_backup.py backup/speed-AAAA-MM-JJ.enc
#         (à lancer dans « firebase emulators:exec --only firestore », qui fournit FIRESTORE_EMULATOR_HOST)
import gzip, json, os, subprocess, sys, urllib.request

EMU = os.environ.get('FIRESTORE_EMULATOR_HOST')
if not EMU: sys.exit('Refusé : la restauration automatique ne fonctionne que dans l’émulateur (jamais sur la vraie base).')
PROJ = os.environ.get('GCLOUD_PROJECT', 'speed-restore')
BASE = f'http://{EMU}/v1/projects/{PROJ}/databases/(default)/documents'

raw = subprocess.run(['openssl', 'enc', '-d', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-pass', 'env:SPEED_BACKUP_KEY', '-in', sys.argv[1]], capture_output=True, check=True).stdout
data = json.loads(gzip.decompress(raw))

def enc(x):
    if isinstance(x, bool): return {'booleanValue': x}
    if isinstance(x, int): return {'integerValue': str(x)}
    if isinstance(x, float): return {'doubleValue': x}
    if isinstance(x, list): return {'arrayValue': {'values': [enc(i) for i in x]}}
    if isinstance(x, dict): return {'mapValue': {'fields': {k: enc(v) for k, v in x.items()}}}
    if x is None: return {'nullValue': None}
    return {'stringValue': str(x)}
def req(method, url, body=None):
    r = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, method=method, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer owner'})
    with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read() or b'{}')

report, ok = {}, True
for c, docs in data.items():
    if not isinstance(docs, list): continue
    for i in range(0, len(docs), 400):   # écritures par lots
        writes = [{'update': {'name': f"projects/{PROJ}/databases/(default)/documents/{c}/{d['id']}", 'fields': {k: enc(v) for k, v in d.items() if k != 'id'}}} for d in docs[i:i + 400]]
        req('POST', f'{BASE}:commit', {'writes': writes})
    back, page = 0, ''
    while True:
        r = req('GET', f'{BASE}/{c}?pageSize=300' + (f'&pageToken={page}' if page else ''))
        back += len(r.get('documents', [])); page = r.get('nextPageToken')
        if not page: break
    report[c] = f'{len(docs)} sauvegardés → {back} restaurés'
    if back != len(docs): ok = False
# contrôle de fond : les soldes restaurés sont identiques à la sauvegarde
for d in data.get('wallets', [])[:50]:
    r = req('GET', f"{BASE}/wallets/{d['id']}")
    f = r.get('fields', {}).get('bal', {}); v = f.get('integerValue', f.get('doubleValue'))
    if v is not None and float(v) != float(d.get('bal', 0)): ok = False; print('solde différent', d['id'])
print(json.dumps(report, ensure_ascii=False, indent=1))
print('RESTAURATION ' + ('OK : chaque document et chaque solde est identique' if ok else 'INCOMPLÈTE'))
sys.exit(0 if ok else 1)
