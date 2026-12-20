# Baut stimme/voice.mp3 + woerter.json aus den vidIQ-Zeilen: Pausen kürzen, beschleunigen, Wortzeiten aus Sprechpausen.
# shortcut: Wortzeiten geschätzt (Silben-Gewicht je Satzstück), keine echte Transkription; bei ElevenLabs-Guthaben transkript.mjs nutzen.
import json, re, subprocess, sys
vq, ziel, tempo = sys.argv[1], sys.argv[2], float(sys.argv[3])
zeilen = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import * as Z from './skill/lib/zeichnung.mjs'; const v=(await import('./' + process.argv[1] + '/video.mjs')).default(Z); console.log(JSON.stringify(v.szenen.map(s=>s.text.replace(/\\*/g,''))))", ziel.rsplit('/stimme', 1)[0]]))
PAUSE_IN, PAUSE_ZW = 0.2, 0.16
def dauer(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
def sprechen(f):
    d = dauer(f); out = subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-40dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    iv, t = [], 0.0
    for a, b in zip(st, en + [d] * (len(st) - len(en))):
        if a - t > 0.1: iv.append([t, a])
        t = b
    if d - t > 0.1: iv.append([t, d])
    return iv
gewicht = lambda w: 4 * len(re.sub(r'\D', '', w)) if re.search(r'\d', w) else max(1, len(re.sub(r'[^\wäöüß]', '', w)))
stuecke, woerter, uhr = [], [], 0.0
for i, text in enumerate(zeilen):
    f = f'{vq}/z{i:02d}.mp3'; iv = sprechen(f)
    ws = text.split()
    seg, cur = [], []
    for w in ws:
        cur.append(w)
        if re.search(r'[.:!?]["“”]?$', w): seg.append(cur); cur = []
    if cur: seg.append(cur)
    # neue Zeitachse: Sprechstücke hintereinander, Pausen gekürzt
    neu = []
    for k, (a, b) in enumerate(iv):
        if k: uhr += min(PAUSE_IN, a - iv[k - 1][1])
        neu.append((uhr, uhr + b - a)); stuecke.append((f, a, b)); uhr += b - a
    gruppen = list(zip(seg, neu)) if len(seg) == len(neu) else [(ws, None)]
    for g, span in gruppen:
        if span is None:  # Rückfall: über alle Sprechstücke der Zeile verteilen
            spans = neu
        else: spans = [span]
        total = sum(e - s for s, e in spans); gsum = sum(gewicht(w) for w in g); pos = 0.0
        def at(x):
            for s, e in spans:
                if x <= e - s: return s + x
                x -= e - s
            return spans[-1][1]
        for w in g:
            d = gewicht(w) / gsum * total
            woerter.append({'text': w, 'szene': i + 1, 't0': round(at(pos) / tempo, 3), 't1': round(at(pos + d) / tempo, 3)}); pos += d
    uhr += PAUSE_ZW
    stuecke.append(None)
# Audio zusammensetzen
eing, filt, n = [], [], 0
for s in stuecke:
    if s is None: filt.append(f'anullsrc=r=44100:cl=mono,atrim=0:{PAUSE_ZW}[p{n}]'); n += 1; continue
    f, a, b = s
    if not eing or eing[-1] != f: eing.append(f)
    filt.append(f'[{len(eing)-1}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=mono[p{n}]'); n += 1
# Pausen innerhalb einer Zeile einfügen
teile, letzt = [], None
k = 0; idx = 0
for s in stuecke:
    if s is not None and letzt is not None and letzt[0] == s[0]:
        filt.append(f'anullsrc=r=44100:cl=mono,atrim=0:{min(PAUSE_IN, s[1]-letzt[2]):.3f}[q{k}]'); teile.append(f'[q{k}]'); k += 1
    teile.append(f'[p{idx}]'); idx += 1; letzt = s
filt.append(''.join(teile) + f'concat=n={len(teile)}:v=0:a=1,atempo={tempo}[out]')
cmd = ['ffmpeg','-y','-loglevel','error']
for f in eing: cmd += ['-i', f]
cmd += ['-filter_complex', ';'.join(filt), '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '160k', f'{ziel}/voice.mp3']
subprocess.run(cmd, check=True)
json.dump(woerter, open(f'{ziel}/woerter.json', 'w'), ensure_ascii=False, indent=1)
print('Länge', dauer(f'{ziel}/voice.mp3'), 'letztes Wort', woerter[-1])
