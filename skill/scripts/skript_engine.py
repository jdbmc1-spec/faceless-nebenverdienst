"""Skript-Engine, Messteil: vergleicht unser Skript mit den 10 Vorbild-Skripten und unseren gelaufenen Folgen.
Aufruf: python3 skill/scripts/skript_engine.py videos/<video>/skript.md [weitere …]
        python3 skill/scripts/skript_engine.py            -> nur die Vorbilder
Die Bauanleitung dazu steht in skill/references/skript-engine.md. Misst das Handwerk, sagt keine Aufrufe voraus."""
import re, sys
from pathlib import Path
from statistics import median

REF = Path(__file__).resolve().parent.parent / 'references/engine-skripte.txt'
GELD = re.compile(r'€|\b(euro|dollar|cent)\b', re.I)
DU = re.compile(r'\b(du|ihr)\b', re.I)
BETROFFEN = re.compile(r'\b(du|dich|dir|ihr|euch|dein\w*|eur(e|em|en|er|es))\b', re.I)
KETTE = re.compile(r'^\W*(und|aber|also|dann|jetzt|trotzdem|doch|nur|da|seitdem|davon|deshalb)\b', re.I)
FUELL = set('aber alle allem alles also auch auf dann das dein deine deinem deinen deiner dem den der des dich die dir doch du durch ein eine einem einen einer eins er es etwas euch euer eure für hat hast haben ihr ihm ihn im immer in ist jede jeder jeden jetzt kein keine keinen mit nach nicht noch nur ohne sein seine sie sind über um und uns von vor war was wenn wer wie wieder wird zu zum zur dort hier euro dollar kumpel'.split())


def lies_ref():
    """Vorbilder: '### Name | 73 s | …', danach Zeilen '  2.2s Satz'."""
    for block in REF.read_text('utf-8').split('\n### ')[1:]:
        kopf, *z = block.strip().split('\n')
        name, dauer = kopf.split(' | ')[:2]
        yield name, float(dauer.split()[0]), [(float(t), s) for t, s in re.findall(r'^\s*([\d.]+)s (.+)$', '\n'.join(z), re.M)]


def lies_skript(pfad):
    """Unser Skript: Tabelle mit Zeit und Sprechtext; Sätze einer Zeile nach Wortzahl auf die Zeit verteilt."""
    aus, ende = [], 0.0
    for a, b, text in re.findall(r'^\|\s*([\d,.]+)\s*[-–]\s*([\d,.]+)\s*\|\s*([^|]+)\|', Path(pfad).read_text('utf-8'), re.M):
        a, b = (float(x.replace(',', '.')) for x in (a, b))
        text = re.sub(r'\[[^\]]*\]\s*', '', text).strip()
        n, vorher = len(text.split()), 0
        for s in re.findall(r'[^.?!]+[.?!]+[“"]?', text) or [text]:
            aus.append((a + (b - a) * vorher / n, s.strip())); vorher += len(s.split())
        ende = max(ende, b)
    if not aus: sys.exit(f'{pfad}: keine Tabelle „| Zeit | Sprechtext |“ mit Zeilen wie „0-2,9“ gefunden')
    return Path(pfad).resolve().parent.name, ende, aus


def erste(sa, muster):
    return next((t for t, s in sa if muster.search(s)), None)


def ohne_dich(sa, dauer):
    """Längste Strecke, in der weder du vorkommst noch jemand spricht. „Dein Kumpel“ zählt nicht als du."""
    treffer = [t for t, s in sa if BETROFFEN.search(re.sub(r'\bdein\w* kumpel\w*', '', s, flags=re.I)) or '„' in s]
    grenzen = [0.0, *treffer, dauer]
    return max(b - a for a, b in zip(grenzen, grenzen[1:]))


def ring(sa, dauer):
    """Wörter aus dem ersten Fünftel, die im letzten Fünftel wiederkommen."""
    w = lambda von, bis: {x.lower() for t, s in sa if von * dauer <= t < bis * dauer for x in re.findall(r'[A-Za-zÄÖÜäöüß]{4,}', s)} - FUELL
    return sorted(w(0, .2) & w(.8, 1.01))


def messe(name, dauer, sa):
    w = [len(s.split()) for _, s in sa]
    return dict(name=name, dauer=dauer, tempo=sum(w) / dauer, satz=sum(w) / len(w), hook=w[0], geld=erste(sa, GELD), du=erste(sa, DU),
                luecke=ohne_dich(sa, dauer), kette=100 * sum(bool(KETTE.search(s)) for _, s in sa) / len(sa), ring=ring(sa, dauer), check=erste(sa, re.compile('deutschland-check', re.I)))


def urteil(m):
    """(Punkt, erfüllt, Hinweis). Grenzen: Vorbilder plus unsere eigenen Kurven, siehe skript-engine.md."""
    s = lambda x: 'nie' if x is None else f'{x:.1f} s'.replace('.', ',')
    yield 'Hook-Satz höchstens 8 Wörter', m['hook'] <= 8, f"{m['hook']} Wörter"
    yield 'Geld in den ersten 5 s', m['geld'] is not None and m['geld'] <= 5, s(m['geld'])
    yield '„Du“ handelst in den ersten 3 s', m['du'] is not None and m['du'] <= 3, s(m['du'])
    yield 'Tempo mindestens 2,6 Wörter pro Sekunde', m['tempo'] >= 2.6, f"{m['tempo']:.2f}".replace('.', ',')
    yield 'Schluss greift ein Wort vom Anfang auf', bool(m['ring']), ', '.join(m['ring']) or 'keins'
    yield 'Deutschland-Check nach zwei Dritteln', m['check'] is None or m['check'] >= m['dauer'] * 2 / 3 - 1, s(m['check'])


def zeile(m):
    z = lambda x: '  nie' if x is None else f'{x:5.1f}'
    return f"{m['name'][:16]:16} {m['dauer']:4.0f} {m['tempo']:5.2f} {m['satz']:5.1f} {m['hook']:4d} {z(m['geld'])} {z(m['du'])} {m['luecke']:5.1f} {m['kette']:4.0f}  {', '.join(m['ring'])}"


def test():
    sa = [(0, 'Dein Kumpel verkauft Fußbilder.'), (1.5, 'Fünf Euro.'), (4, 'Du knipst.'), (9, 'Flop: Fußbilder.')]
    m = messe('test', 10, sa)
    assert (m['geld'], m['du'], m['luecke'], m['ring']) == (1.5, 4, 6, ['fußbilder']), m  # „Euro“ und „Dein Kumpel“ sind kein „du“


if __name__ == '__main__':
    test()
    refs = [messe(*r) for r in lies_ref()]
    unsere = [messe(*lies_skript(p)) for p in sys.argv[1:]]
    print('Name             Dauer W/s  W/Satz Hook  Geld   Du  Lücke Kette%  Ring')
    for m in refs + unsere: print(zeile(m))
    print('Median Vorbilder:', *(f"{k} {median(m[k] for m in refs if m[k] is not None):.1f}" for k in ('tempo', 'satz', 'hook', 'geld', 'du', 'luecke', 'kette')))
    for m in unsere:
        print(f"\n{m['name']}")
        for punkt, ok, wert in urteil(m): print(f"  {'ok  ' if ok else 'OFFEN'} {punkt}: {wert}")
