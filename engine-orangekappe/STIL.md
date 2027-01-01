# Bildstil zur orangekappe-Engine

Ergänzt `FORMAT.md` um das Aussehen. Ersetzt nichts am 3D-Stil im Skill. Erste Folge damit: `videos/nichts/`.

**Stand 01.01.2027:** Der Nutzer will unseren 3D-Stil behalten. Aus dieser Datei gelten deshalb nur noch die Gags (Poster, Laptop mit Inserat, versteckte Figur, Zählfrage), nicht der gezeichnete Look. Umsetzung: `videos/nichts/drei.mjs`. Die gezeichnete Fassung liegt in der Git-Geschichte (`videos/nichts/szenen.js`).

## Was die Vorlage macht (8 Videos angeschaut, nur Standbilder ausgewertet)

- Die starken Videos sind komplett gezeichnet: dicke dunkelbraune Kontur, fast alles in Bernstein, großer runder Kopf, ein Ding groß im Vordergrund.
- Die Bilder stehen still und zoomen nur langsam. Harter Schnitt etwa alle 2 Sekunden, immer auf dem Satz.
- Etwa jedes dritte Bild hat weißen Grund mit derselben Figur in wenigen Posen.
- Untertitel: ein einzelnes weißes Wort bei etwa 62 % der Höhe.
- Im Hintergrund: in fast jedem Zimmer dasselbe Poster, eine unmögliche Uhrzeit, „+999 Verkäufe“, vergessene 1-€-Aufkleber, Zahlen, die der Stimme widersprechen.

## Was wirklich kommentiert wird (141 Top-Kommentare aus 3 Videos)

| Anlass | Likes der stärksten Kommentare |
|---|---|
| „Ab morgen verkauft das jeder“ | 5.000 |
| Finanzamt und Gewerbe | 3.900 |
| Absurder Preis | 3.000 / 2.700 / 1.400 |
| „Ist das legal?“ | 2.900 |
| Gewinn nachrechnen | 331 (57 Antworten) |
| Das Poster | 0 bis 2, nur etwa 3 Kommentare |

Folgerung: Poster allein bringen kaum Kommentare. Der Bildgag muss an Finanzamt, Preis, Legalität oder Rechnung hängen. Ob unsere Gags ziehen, ist noch nicht gemessen.

## Was wir übernehmen und besser machen

1. Dicke Kontur, Bernstein-Welt. **Nur das Ding der Folge leuchtet** (hier Türkis) und der lila Ärmel.
2. Jeder Ort hat seine Farbe: Wohnzimmer Bernstein, Papa rostrot, Amerika violett, Erklärbild Papier.
3. Alles bewegt sich: Arme, Blicke, Gegenstände, Tiefe beim Zoom. Kein Bild steht.
4. Untertitel: Hook ganz ab dem ersten Bild, danach kurze Wortgruppen, das gesprochene Wort gelb.
5. Unser Kumpel im weißen Shirt und „du“ als lila Ärmel bleiben. Keine Kappe, kein Ballkopf der Vorlage.
6. Nicht übernehmen: das Poster mit einer echten Person, Anzüglichkeiten, echte Marken.

## Laufgags

- **Der Mann vom Finanzamt** versteckt sich und wird immer frecher. Am Ende fragt ein Poster: „Wie oft war er da?“ Die richtige Zahl steht im Skriptordner, damit man antworten kann.
- **Poster, die mit dem Zuschauer reden**, in jeder Folge neue Texte.
- Immer gleich: Uhr „25:61“, Kalender „31. Feb“.
- Ein vergessener Preis, der den Gewinn verrät (1-€-Aufkleber in der Schachtel).

## Bauen

`videos/nichts/tusche.js` ist der Zeichen-Baukasten (Figuren, Hände, Schachtel, Poster, Räume), `szenen.js` enthält ein Bild je Satz, `video.mjs` Töne und Untertitel. Für eine neue Folge `tusche.js` und `schrift/` kopieren und `szenen.js` neu schreiben. Die Bilder hängen an den gesprochenen Wörtern, mit echter Stimme verschieben sie sich also von selbst.
