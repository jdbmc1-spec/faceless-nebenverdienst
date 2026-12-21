# Eigene Sprachaufnahme (eine Datei) -> <ordner>/stimme/voice.mp3 + woerter.json.
# Satzstücke werden den Sprechabschnitten (zwischen Pausen) zugeordnet, Wörter darin nach Silben-Gewicht verteilt.
# shortcut: Wortzeiten geschätzt, keine Transkription; bei ElevenLabs-Guthaben transkript.mjs nutzen.
# Aufruf: python3 skill/scripts/aufnahme_stimme.py <aufnahme.wav> videos/<ordner>
import bisect, json, re, subprocess, sys
wav, ordner = sys.argv[1], sys.argv[2].rstrip('/')
zeilen = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import * as Z from './skill/lib/zeichnung.mjs'; const v=(await import('./' + process.argv[1] + '/video.mjs')).default(Z); console.log(JSON.stringify(v.szenen.map(s=>s.text.replace(/\\*/g,''))))", ordner]))
d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]))
out = subprocess.run(['ffmpeg', '-i', wav, '-af', 'silencedetect=n=-40dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
iv, t = [], 0.0
for a, b in zip(st, en + [d] * (len(st) - len(en))):
    if a - t > 0.08: iv.append((t, a))
    t = b
if d - t > 0.08: iv.append((t, d))
ZAHL = {'5.800': 'fünftausendachthundert', '60.000': 'sechzigtausend', '58.000': 'achtundfünfzigtausend', '29.000': 'neunundzwanzigtausend', '55': 'fünfundfünfzig', '1.650': 'tausendsechshundertfünfzig', '25': 'fünfundzwanzig'}
def gewicht(w):  # Silben (Vokalgruppen) + kleiner Wortabstand
    k = re.sub(r'[^\w.äöüß]', '', w).strip('.').lower(); k = ZAHL.get(k, k)
    return len(re.findall(r'[aeiouyäöü]+', k)) + 0.4
# Satzstücke: (Szene, Wörter); enden auf . : ! ? (auch mit Anführungszeichen)
stuecke = []
for i, z in enumerate(zeilen):
    cur = []
    for w in z.split():
        cur.append(w)
        if re.search(r'[.:!?]["“”]?$', w): stuecke.append((i, cur)); cur = []
    if cur: stuecke.append((i, cur))
# Zuordnung per DP: ein Stück über mehrere Abschnitte ODER mehrere Stücke in einem Abschnitt
G = [sum(gewicht(w) for w in s[1]) for s in stuecke]
rate = sum(b - a for a, b in iv) / sum(G)
INF = float('inf'); nS, nI = len(stuecke), len(iv)
best = [[INF] * (nI + 1) for _ in range(nS + 1)]; von = [[None] * (nI + 1) for _ in range(nS + 1)]; best[0][0] = 0
for k in range(nS + 1):
    for j in range(nI + 1):
        if best[k][j] == INF: continue
        for a in range(1, 5):
            for b in range(1, 5):
                if (a > 1 and b > 1) or k + a > nS or j + b > nI: continue
                dauer = iv[j + b - 1][1] - iv[j][0] if b > 1 else iv[j][1] - iv[j][0]
                erw = sum(G[k:k + a]) * rate
                c = best[k][j] + (dauer - erw) ** 2 / erw + (0.3 if a > 1 else 0)
                if c < best[k + a][j + b]: best[k + a][j + b] = c; von[k + a][j + b] = (k, j)
# zurückverfolgen: Gruppen (Stücke k0..k1, Abschnitte j0..j1)
gruppen, k, j = [], nS, nI
while k: k0, j0 = von[k][j]; gruppen.append((k0, k, j0, j)); k, j = k0, j0
gruppen.reverse()
spanne = {}
for k0, k1, j0, j1 in gruppen:
    if k1 - k0 == 1: spanne[k0] = iv[j0:j1]
    else:  # mehrere Stücke teilen sich einen Abschnitt, nach Gewicht aufteilen
        a, b = iv[j0]; gs = sum(G[k0:k1]); t = a
        for k in range(k0, k1): dk = (b - a) * G[k] / gs; spanne[k] = [(t, t + dk)]; t += dk
woerter = []
for k, (szene, ws) in enumerate(stuecke):
    spans = spanne[k]
    total = sum(b - a for a, b in spans); gsum = sum(gewicht(w) for w in ws); pos = 0.0
    def at(x):
        for a, b in spans:
            if x <= b - a + 1e-9: return a + x
            x -= b - a
        return spans[-1][1]
    for w in ws:
        dd = gewicht(w) / gsum * total
        woerter.append({'text': w, 'szene': szene + 1, 't0': round(at(pos), 3), 't1': round(at(pos + dd), 3)}); pos += dd
    print(f'{" ".join(ws)[:50]:50s} {spans[0][0]:6.2f}-{spans[-1][1]:6.2f} ({len(spans)} Abschn.)')
subprocess.run(['mkdir', '-p', f'{ordner}/stimme'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '160k', f'{ordner}/stimme/voice.mp3'], check=True)
json.dump(woerter, open(f'{ordner}/stimme/woerter.json', 'w'), ensure_ascii=False, indent=1)
print('Stücke', len(stuecke), 'Abschnitte', len(iv), 'Länge', round(d, 2))
