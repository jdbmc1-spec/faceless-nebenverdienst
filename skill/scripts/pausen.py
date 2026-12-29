# Kürzt alle Pausen einer Aufnahme auf KURZ Sekunden und setzt vor der Auflösung eine längere Stille, Tempo bleibt (oder wird erhöht).
# Aufruf: python3 pausen.py <original.mp3> <aus.mp3> <Sekunde im Original, an der die Auflösung beginnt> [KURZ=0.17] [STILLE=0.45] [Tempo=1]
import re, subprocess, sys
import numpy as np
q, z, payoff = sys.argv[1], sys.argv[2], float(sys.argv[3])
KURZ, STILLE, tempo = [float(v) for v in sys.argv[4:]] + [0.17, 0.45, 1.0][len(sys.argv) - 4:]
R, RAND, f = 44100, 0.055, 352  # RAND: Aus- und Einklang der Wörter bleiben erhalten
x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', q, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-']), np.float32)
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', q, '-af', 'silencedetect=n=-38dB:d=0.13', '-f', 'null', '-'], capture_output=True, text=True).stderr
a, b = ([float(v) for v in re.findall(rf'silence_{n}: (-?[\d.]+)', o)] for n in ('start', 'end'))
def stueck(s, e):
    y = x[int(max(0, s) * R):int(e * R)].copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
teile, t, treffer = [], 0.0, 0
for s, e in zip(a, b):
    ist = abs(e - payoff) < 0.15; treffer += ist
    if (e - s < KURZ and not ist) or e > len(x) / R - 0.05: continue
    teile += [stueck(t, s + RAND), np.zeros(int(max(0, (STILLE if ist else KURZ) * tempo - 2 * RAND) * R), np.float32)]; t = e - RAND
assert treffer == 1, f'Pause vor der Auflösung nicht eindeutig gefunden ({treffer} Treffer bei {payoff} s)'
y = np.concatenate(teile + [stueck(t, len(x) / R)])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', f'atempo={tempo},loudnorm=I=-17.5:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '192k', z], input=y.tobytes(), check=True)
print(f'{len(x) / R:.2f} s -> {len(y) / R / tempo:.2f} s')
