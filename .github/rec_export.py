"""Copies Ustaadh Ishaaq's new Arabic recordings (database: rec/<name>) to learn/audio/<name>.mp3,
and notes each one's time in learn/audio/rec.json. Run by .github/workflows/recordings.yml."""
import base64, json, os, subprocess, tempfile, urllib.request, urllib.error
URL = 'https://firestore.googleapis.com/v1/projects/quraan-school/databases/(default)/documents:runQuery'
IDX = 'learn/audio/rec.json'
rec = json.load(open(IDX)) if os.path.exists(IDX) else {}
since, made = max(rec.values(), default=0), 0
while True:
    q = {'structuredQuery': {'from': [{'collectionId': 'rec'}], 'where': {'fieldFilter': {'field': {'fieldPath': 't'}, 'op': 'GREATER_THAN', 'value': {'integerValue': str(since)}}},
                             'orderBy': [{'field': {'fieldPath': 't'}, 'direction': 'ASCENDING'}], 'limit': 40}}
    try: r = urllib.request.urlopen(urllib.request.Request(URL, json.dumps(q).encode(), {'Content-Type': 'application/json'}), timeout=120)
    except urllib.error.HTTPError as e:
        if e.code == 403: print('The database rules do not allow reading recordings yet (publish firestore.rules).'); break
        raise
    docs = [x['document'] for x in json.load(r) if 'document' in x]
    if not docs: break
    for d in docs:
        h, f = d['name'].rsplit('/', 1)[1], d['fields']
        t = int(f['t']['integerValue'])
        if len(h) == 12 and all(c in '0123456789abcdef' for c in h):
            with tempfile.NamedTemporaryFile(suffix='.wav') as w:
                w.write(base64.b64decode(f['a']['stringValue'])); w.flush()
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '96k', f'learn/audio/{h}.mp3'], check=True)
            rec[h] = t; made += 1
        since = max(since, t)
json.dump(rec, open(IDX, 'w'), separators=(',', ':'), sort_keys=True)
print('new recordings:', made)
with open(os.environ.get('GITHUB_OUTPUT', '/dev/null'), 'a') as o: o.write(f'changed={"true" if made else "false"}\n')
