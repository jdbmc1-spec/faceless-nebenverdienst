"""Messteil der orangekappe-Engine (eigenständig, nutzt nichts aus skill/). Regeln: FORMAT.md.
Aufruf: python3 engine-orangekappe/pruefen.py videos/<video>/skript.md    -> misst das Skript
        python3 engine-orangekappe/pruefen.py                             -> misst nur die Vorbilder
Skript: ein Satz pro Zeile unter '## Sprechtext', Bildwörter **fett**. Misst das Handwerk, sagt keine Aufrufe voraus."""
import re, sys
from pathlib import Path
from statistics import median

TEMPO = 3.1  # Wörter pro Sekunde, Median der Vorbilder
ZAHLWORT = r'(?:ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|hundert|tausend|[a-zäöü]*zig|[a-zäöü]*hundert|[a-zäöü]*tausend)'
GELD = re.compile(r'€|\beuro\b|\bcent\b|\d+,\d\d\b', re.I)
ZAHL = re.compile(rf'\d|\b{ZAHLWORT}\b', re.I)
WENDE = re.compile(r'^\W*(aber|doch|nur|falsch|denn|genau|trotzdem|und genau|noch|niemand|keiner|was|wie|warum)\b', re.I)
FUELL = re.compile(r'\b(ganz einfach|sehr einfach|hör gut zu|kurz gesagt|ganz entspannt|rate mal|wie das geht|easy|eigentlich|quasi|übrigens|natürlich|wirklich|buchstäblich)\b', re.I)
AUFRUF = re.compile(r'\b(markier\w*|tagg?e? dein\w*|tagge|schick|speicher\w*|abonnier\w*)\b', re.I)
woerter = lambda t: re.findall(r'[\wäöüß€%]+(?:[-.,]\w+)*', t.lower())


def vorbilder():
    for b in (Path(__file__).parent / 'transkripte.txt').read_text('utf-8').split('\n### ')[1:]:
        kopf, *z = b.strip().split('\n')
        name, dauer = kopf.split(' | ')[:2]
        yield name, float(dauer.split()[0]), [(float(t), s) for t, s in re.findall(r'^\s*([\d.]+)s (.+)$', '\n'.join(z), re.M)]


def skript(pfad):
    teil = Path(pfad).read_text('utf-8').split('## Sprechtext', 1)
    assert len(teil) == 2, 'Abschnitt „## Sprechtext“ fehlt'
    zeilen = [z.strip() for z in teil[1].split('\n## ')[0].split('\n')[1:] if z.strip()]
    t, aus = 0.0, []
    for z in zeilen:
        aus.append((t, z.replace('**', ''))); t += len(woerter(z)) / TEMPO
    return zeilen, t, aus


def werte(dauer, s):
    w = [len(woerter(x)) for _, x in s]
    geld = [t for t, x in s if GELD.search(x)]
    return dict(Dauer=dauer, Wörter=sum(w), Sätze=len(s), WörterProSekunde=sum(w) / dauer, WörterProSatz=median(w), längsterSatz=max(w), ersterSatz=w[0],
                erstesGeld=geld[0] if geld else 99, Geldsätze=len(geld), Füllwörter=sum(len(FUELL.findall(x)) for _, x in s))


def kopiert(s, n=5):
    """Folgen von n Wörtern, die genau so in einem Vorbild stehen."""
    fund, ref = [], {}
    for name, _, v in vorbilder():
        a = woerter(' '.join(x for _, x in v))
        ref.update({tuple(a[i:i + n]): name for i in range(len(a) - n + 1)})
    a = woerter(' '.join(x for _, x in s))
    return [(ref[k], ' '.join(k)) for i in range(len(a) - n + 1) if (k := tuple(a[i:i + n])) in ref]


def pruefe(zeilen, dauer, s):
    m, fett = werte(dauer, s), [len(re.findall(r'\*\*[^*]+\*\*', z)) for z in zeilen]
    ohne = [i for i in range(len(s)) if i and not (WENDE.search(s[i][1]) or ZAHL.search(s[i][1]) or '?' in s[i][1])]
    lauf = max((sum(1 for _ in g) for g in _laeufe(ohne)), default=0)
    ruf = [t for t, x in s if AUFRUF.search(x)]
    kopie = kopiert(s)
    return m, [
        ('50–68 s (wie die Vorbilder unter 70 s)', 50 <= dauer <= 68, f'{dauer:.0f} s'),
        ('erster Satz höchstens 11 Wörter', m['ersterSatz'] <= 11, m['ersterSatz']),
        ('Geld im ersten Satz', m['erstesGeld'] == 0, f"{m['erstesGeld']:.0f} s"),
        ('mindestens 4 Sätze mit Geld', m['Geldsätze'] >= 4, m['Geldsätze']),
        ('Median höchstens 9 Wörter pro Satz, keiner über 18', m['WörterProSatz'] <= 9 and m['längsterSatz'] <= 18, f"{m['WörterProSatz']} / {m['längsterSatz']}"),
        ('keine Füllwörter', m['Füllwörter'] == 0, m['Füllwörter']),
        ('jede Zeile hat 1–3 fette Bildwörter', all(1 <= f <= 3 for f in fett), [i + 1 for i, f in enumerate(fett) if not 1 <= f <= 3] or 'ok'),
        ('ein Satz pro Zeile', not any(re.search(r'[.?!]\s+[A-ZÄÖÜ]', x) for _, x in s), [i + 1 for i, (_, x) in enumerate(s) if re.search(r'[.?!]\s+[A-ZÄÖÜ]', x)] or 'ok'),
        ('nie mehr als 4 Sätze ohne Zahl, Frage oder Wende', lauf <= 4, lauf),
        ('genau ein Aufruf, ganz am Ende', len(ruf) == 1 and ruf[0] == s[-1][0], [f'{t:.0f} s' for t in ruf]),
        ('keine 5 Wörter am Stück aus einem Vorbild', not kopie, kopie[:3] or 'ok'),
    ]


def _laeufe(z):
    g = []
    for x in z:
        if g and x != g[-1] + 1: yield g; g = []
        g.append(x)
    if g: yield g


if __name__ == '__main__':
    ref = {n: werte(d, s) for n, d, s in vorbilder()}
    assert len(ref) == 7 and kopiert(next(vorbilder())[2]), 'Selbsttest: Vorbilder unvollständig oder Kopierprüfung blind'
    if len(sys.argv) < 2:
        for n, m in ref.items(): print(f'{n:18}', '  '.join(f'{k} {v:.4g}' for k, v in m.items()))
        print(f"{'Median':18}", '  '.join(f'{k} {median(m[k] for m in ref.values()):.4g}' for k in next(iter(ref.values()))))
    for pfad in sys.argv[1:]:
        m, regeln = pruefe(*skript(pfad))
        print(f'\n{pfad}\n' + '  '.join(f'{k} {v:.4g}' for k, v in m.items()))
        for name, ok, wert in regeln: print('ok    ' if ok else 'FEHLT ', name, '→', wert)
        print(f'{sum(ok for _, ok, _ in regeln)}/{len(regeln)}')
