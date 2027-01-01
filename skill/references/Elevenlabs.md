# Elevenlabs.md: Stimme und Emotions-Tags für „Goldgrube oder Flop“

Stand: 23.12.2026, erste Fassung nach Folge 19. Stil laut Nutzer: **schnell und frech**. Die Tag-Zuordnung ist ein Vorschlag aus Folge 19; was gut oder schlecht klang, bestätigt der Nutzer noch (siehe unten).

## Einstellungen
- **Modell:** Eleven v4. **Stimme:** Stefan Rank – Voice Agent Special. **Stability:** 50, **Similarity:** 75.
- „Enhance“ aus. Ganzen Text auf einmal erzeugen, 2–3 Versionen, zuerst den Hook anhören.
- Der Nutzer erzeugt die Stimme selbst und lädt sie hoch. Claude liefert den fertigen Text mit Tags.

## Welcher Tag an welche Stelle
| Stelle | Tags | Beispiel |
|---|---|---|
| Hook | `[fast-paced, excited]` | Achtzig Leute fahren SCHWARZ. Angezeigt wird … dein Kumpel! |
| Haken am Hook | `[mischievously]` | Dabei hat nur ER ein Ticket. |
| Erzählen, Deal | `[fast-paced, confident]`, `[energetic]` | Fünf Euro im Monat, und er zahlt JEDE Strafe. |
| Offene Frage | `[curious]` → `[amazed]` | Hundert Euro müssten noch drin sein. → Drin sind … dreiunddreißig?! |
| Ausrede des Kumpels | `[sarcastic]` | „Komisch“, sagt dein Kumpel. |
| Streit | `[angry]`, einzelne Rufe `[shouts]` | „Du hast UNTERSCHRIEBEN!“ / „DIEB!“ |
| Brief, Behörde | `[serious]` | Dann kommt der Brief. |
| Strafe, Schock | `[alarmed]` | Für seine Kasse vielleicht FÜNF! |
| Deutschland-Check | `[confident, fast-paced]` | Deutschland-Check: Das kann schon eine Versicherung sein. |
| Urteil | `[triumphant]` | Ohne Erlaubnis: FLOP! |
| Pointe | `[mischievously]` → `[alarmed]` → `[sarcastic]` | Er hat ja ein Ticket. Piep. → GESPERRT! → Und KEINER zahlt. |
| Letzter Satz, Markieren | `[amazed, fast-paced]` → `[excited]` | Jetzt fahren EINUNDACHTZIG schwarz! → Markier deinen Kassenwart! |

## Regeln
- Tags auf Englisch, direkt vor die Stelle, an der sich der Ton ändert. Nicht vor jeden Satz.
- Höchstens zwei Wörter in einer Klammer, und nur solche, die in dieselbe Richtung gehen.
- Keine Geräusch-Tags (`[laughs]`, `[sighs]`, `[gasps]` …), keine leisen Tags (`[whispers]`, `[tense]`).
- Höchstens ein Wort pro Satz in GROSSBUCHSTABEN.
- Wörter mit ß nie in Großbuchstaben: Aus „Fußbilder“ wird sonst „FUSSBILDER“, das kann falsch (kurzes u) gesprochen werden.
- „…“ höchstens dreimal pro Video, nur vor einer Pointe: Jede Pause kostet Zeit. Hook in rund 3 Sekunden.
- Zahlen ausschreiben. Die Wörter müssen genau dem Skript entsprechen, sonst passen die Untertitel nicht.
- Länge: rund 1.400 Zeichen mit Tags ergaben 60 Sekunden, ohne Nachbeschleunigung.

## Was funktioniert hat
| Stimme | Folge | Ergebnis |
|---|---|---|
| Stefan Rank (v4, 50/75) | 19 | Kein Tag mitgesprochen, Tempo passt ohne Beschleunigen (gemessen). Klang: **Urteil des Nutzers offen** |
| Stefan Rank (v4, 50/75) | 25 | Alle 118 Wörter richtig, kein Tag mitgesprochen, auch `[cheerfully]` nicht. 47,2 s; Pausen auf 0,17 s gekürzt (`skill/scripts/pausen.py`) ergaben 44,1 s ohne schnelleres Tempo. Klang: **Urteil des Nutzers offen** |
| Stefan Rank (v4, 50/75) | 26 | Alle 121 Wörter richtig, kein Tag mitgesprochen. 46,4 s; Pausen auf 0,13 s gekürzt ergaben 44,6 s ohne schnelleres Tempo, mit 0,7 s Stille vor „Abmahnung“ und 1,2 s vor „Markier“. Klang: **Urteil des Nutzers offen** |
| Stefan Rank (v4, 50/75) | 27 | Alle 123 Wörter richtig, kein Tag mitgesprochen. 47,8 s; Pausen auf 0,11 s gekürzt ergaben 44,9 s ohne schnelleres Tempo, mit 0,4 s Stille vor dem letzten „Gefunden“ und 0,65 s vor „Markier“. Klang: **Urteil des Nutzers offen** |
| Stefan Rank (v4, 50/75) | Eine Schachtel Nichts | Alle 185 Wörter richtig, kein Tag mitgesprochen. 58,4 s; Pausen auf 0,13 s gekürzt ergaben 57,6 s ohne schnelleres Tempo, mit 0,35 s Stille vor „Du wolltest ja nichts“ und 0,8 s vor „Markier“. Zwischen den Sätzen hört man den Atem (ca. 0,25 s). Klang: **Urteil des Nutzers offen** |
| Ben (vidIQ, mit Tags) | 24 | Ersatz, wenn der Nutzer nicht am PC ist (14 Credits für 1.000 Zeichen). Alle Wörter richtig, kein Tag mitgesprochen. Zu langsam (51,8 s): Pausen auf 0,11 s gekürzt und Tempo 1,1 ergaben 44 s. Klang: **Urteil des Nutzers offen** |
| Ben (vidIQ, mit Tags) | nur Test | Kein Tag mitgesprochen (aus den Längen geschlossen). Klang: nicht bewertet |

Vollständiges Beispiel: `videos/schwarzfahren/stimme/elevenlabs-v4.txt`.
