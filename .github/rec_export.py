"""Copies Ustaadh Ishaaq's Arabic recordings (database: rec/<name>) to learn/audio/<name>.mp3 — a whole topic at a time,
as soon as every word and sentence of that topic has been recorded, so a lesson is never half his voice and half the computer's.
learn/audio/rec.json: recordings already on the website (name → time).
learn/audio/rec-wait.json: recorded but waiting for the rest of their topic, and the time of the newest one seen.
Run by .github/workflows/recordings.yml every few minutes."""
import base64, hashlib, json, os, re, subprocess, tempfile, urllib.error, urllib.request

DB = 'https://firestore.googleapis.com/v1/projects/quraan-school/databases/(default)/documents'
LIVE, WAIT = 'learn/audio/rec.json', 'learn/audio/rec-wait.json'
live = json.load(open(LIVE)) if os.path.exists(LIVE) else {}
wait = json.load(open(WAIT)) if os.path.exists(WAIT) else {'since': max(live.values(), default=0), 'rec': {}}
AR, LAT = re.compile('[\u0600-\u06FF]'), re.compile('[A-Za-z]')

def post(url, body):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=120))

# the texts of each topic, named the same way as the lessons and the recording studio name them
def names_of(L):
    out = set()
    def add(t):
        if isinstance(t, str) and AR.search(t) and not LAT.search(t):
            c = re.sub(r'[….]+', ' ', t).strip()
            if c: out.add(hashlib.sha1(c.encode()).hexdigest()[:12])
    def walk(x):
        if isinstance(x, str): add(x)
        elif isinstance(x, list): [walk(i) for i in x]
        elif isinstance(x, dict): [walk(v) for v in x.values()]
    for w in L.get('words') or []: add(w[0])
    for s in L.get('sent') or []: add(s[0])
    add(L.get('ar'))
    for k, v in L.items():
        if k not in ('id', 'year', 'n', 'unit', 'title', 'can', 'words', 'sent', 'ar'): walk(v)
    return out
TOPICS = {L['id']: names_of(L) for L in json.load(open('learn/arabic.json'))}

# 1. what he has recorded since last time (names and times only, not the sound)
try:
    while True:
        q = {'structuredQuery': {'select': {'fields': [{'fieldPath': 't'}]}, 'from': [{'collectionId': 'rec'}],
             'where': {'fieldFilter': {'field': {'fieldPath': 't'}, 'op': 'GREATER_THAN', 'value': {'integerValue': str(wait['since'])}}},
             'orderBy': [{'field': {'fieldPath': 't'}, 'direction': 'ASCENDING'}], 'limit': 300}}
        docs = [x['document'] for x in post(DB + ':runQuery', q) if 'document' in x]
        if not docs: break
        for d in docs:
            h, t = d['name'].rsplit('/', 1)[1], int(d['fields']['t']['integerValue'])
            if re.fullmatch('[0-9a-f]{12}', h) and live.get(h) != t: wait['rec'][h] = t
            wait['since'] = max(wait['since'], t)
except urllib.error.HTTPError as e:
    if e.code != 403: raise
    print('The database rules do not allow reading recordings yet (publish firestore.rules).')

# 2. topics that are now complete: copy their waiting recordings to the website
have = set(live) | set(wait['rec'])
ready = sorted({h for tid, names in TOPICS.items() if names and names <= have for h in names if h in wait['rec']})
made = 0
for h in ready:
    d = json.load(urllib.request.urlopen(f'{DB}/rec/{h}', timeout=120))
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        w.write(base64.b64decode(d['fields']['a']['stringValue'])); w.flush()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '96k', f'learn/audio/{h}.mp3'], check=True)
    live[h] = int(d['fields']['t']['integerValue']); wait['rec'].pop(h, None); made += 1

done = [f"Year {tid}" for tid, names in TOPICS.items() if names and names <= set(live)]
json.dump(live, open(LIVE, 'w'), separators=(',', ':'), sort_keys=True)
json.dump(wait, open(WAIT, 'w'), separators=(',', ':'), sort_keys=True)
print(f'copied {made} recordings; waiting for the rest of their topic: {len(wait["rec"])}; complete topics: {len(done)}')
with open(os.environ.get('GITHUB_OUTPUT', '/dev/null'), 'a') as o:
    o.write(f'changed={"true" if made else "false"}\n')
