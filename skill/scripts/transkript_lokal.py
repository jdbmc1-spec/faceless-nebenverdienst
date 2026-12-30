# Wortzeiten ohne ElevenLabs-Guthaben: erkennt stimme/voice.mp3 lokal und schreibt stimme/transkript.json im Scribe-Format.
# Danach `node skill/scripts/transkript.mjs <ordner>` (nimmt die vorhandene Datei, kein API-Aufruf).
# Vorbereitung: pip install sherpa-onnx numpy; Modell sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2 aus den
# GitHub-Releases von k2-fsa/sherpa-onnx (Tag asr-models) entpacken.
# Aufruf: python3 transkript_lokal.py videos/<ordner> <modell-ordner>
import json, re, subprocess, sys
import numpy as np, sherpa_onnx
ordner, m = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/')
pcm = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f'{ordner}/stimme/voice.mp3', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-']), dtype=np.float32)
r = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer', num_threads=4)
s = r.create_stream(); s.accept_waveform(16000, pcm); r.decode_stream(s)
e, woerter = s.result, []
for tok, t in zip(e.tokens, e.timestamps):
    if tok[0] in ' ▁' or not woerter: woerter.append({'type': 'word', 'text': tok.strip(' ▁'), 'start': t, 'letzt': t})
    else: woerter[-1]['text'] += tok; woerter[-1]['letzt'] = t if any(c.isalnum() for c in tok) else woerter[-1]['letzt']
ende = len(pcm) / 16000
for w, n in zip(woerter, woerter[1:] + [{'start': ende}]): w['end'] = round(min(n['start'], w.pop('letzt') + 0.24), 3); w['start'] = round(w['start'], 3)
# Die Erkennung setzt Wörter nach einer Pause zu früh an: Anfang auf das Ende der Stille schieben
aus = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{ordner}/stimme/voice.mp3', '-af', 'silencedetect=n=-38dB:d=0.1', '-f', 'null', '-'], capture_output=True, text=True).stderr
for a, b in zip(*([float(v) for v in re.findall(rf'silence_{n}: (-?[\d.]+)', aus)] for n in ('start', 'end'))):
    for w in woerter:
        if a - 0.05 <= w['start'] < b < w['end']: w['start'] = round(b - 0.02, 3)
json.dump({'text': e.text, 'words': woerter}, open(f'{ordner}/stimme/transkript.json', 'w'), ensure_ascii=False, indent=1)
print(len(woerter), 'Wörter erkannt')
