// Folge 3: Winterdienst für Nachbarn (Stil-Stufe 2). Skript, Hooks und Rechnung: skript.md
// Bauen: node <skill>/scripts/build.mjs <dieser Ordner>
export default (Z) => {
  const { K, AKZENT } = Z;
  const text = (x, y, t, { gross = 64, farbe = K, anker = 'start', gewicht = 900, id, versteckt } = {}) =>
    `<text ${id ? `id="${id}"` : ''} ${versteckt ? 'style="visibility:hidden"' : ''} x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;

  // Straße vor Beckers Haus. winter: Schnee auf Rasen und Gehweg; nacht: dunkel mit Laterne
  const strasse = ({ winter = false, nacht = false, gehwegFrei = true, flocken = 0 } = {}) => `${Z.himmelD(560, { nacht })}
${nacht ? Z.mondD(150, 120) : `${Z.sonneD(930, 120, winter ? 48 : 62)}${Z.wolkeD(200, 110, 0.8)}${Z.wolkeD(650, 70, 0.55)}`}
${winter ? Z.schneeDecke(540) : Z.rasen(520, 1000, { dicht: 24, r: Z.zufall(5) })}
${Z.hausD(540, 650, { breite: 560, hoehe: 260, nacht, farbe: '#e9dcc8', schatten: '#d4c3aa', dach: '#7a5236', dachS: '#5e3e28' })}
${winter ? `<path d="M226 400 L540 246 L854 400 L854 380 L540 226 L226 380 Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` : ''}
${nacht ? Z.laterne(940, 1000, 1.1) : ''}
${Z.zaunD(990, winter ? { farbe: '#fff', schatten: '#d6e2ec' } : {})}
${winter ? '<path d="M0 896 Q540 884 1080 896 L1080 906 L0 906 Z" fill="#fff"/>' : ''}
${Z.strasseD(1000)}
${winter && !gehwegFrei ? `<path d="M0 1000 Q270 976 540 994 T1080 990 L1080 1160 L0 1160 Z" fill="#f6f9fc" stroke="${K}" stroke-width="4"/>` : ''}
${winter ? '<path d="M0 1186 Q540 1176 1080 1186 L1080 1200 L0 1200 Z" fill="#fff"/>' : ''}
${nacht ? '<rect width="1080" height="1450" fill="#1a2350" opacity=".28"/>' : ''}
${flocken ? Z.schneeD(flocken, { y1: 1150 }) : ''}`;

  // Szene 1 und Rückbezug im Urteil: trockener Gehweg, Becker gibt den Schein
  const scheinSzene = ({ beckerMund = 'lachen', kimMund = 'skeptisch', schein = true } = {}) => `${strasse()}
${Z.figurD('becker', { x: 300, y: 1150, s: 0.86, pose: 'zeigt', blick: 1, mund: beckerMund, brauen: 'hoch' })}
${schein ? Z.geldscheinD(612, 704, '15 €', { rot: -10, s: 0.62 }) : ''}
${Z.schneeschieberD(900, 1150, 0.95, 4)}
${Z.figurD('macherin', { x: 790, y: 1150, s: 0.86, pose: 'halten', blick: -1, mund: kimMund, brauen: 'hoch' })}`;

  const kartenPunkte = () => {
    let s = '';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) s += `<rect x="${600 + c * 42}" y="${136 + r * 74}" width="26" height="26" rx="5" fill="#7b4fd6" stroke="${K}" stroke-width="2.5"/>`;
    return s;
  };

  return {
    tempo: 1.08,
    titelbild: {
      zeile1: 'Schnee schippen',
      zeile2: '3.000 € im Monat?',
      strich: '3.000 €',
      gross1: 104, gross2: 104,
      bild: () => `${Z.himmelD(300)}${Z.sonneD(930, 110, 50)}${Z.schneeDecke(300, { y1: 1320 })}
${Z.hausD(560, 430, { breite: 520, hoehe: 230, farbe: '#e9dcc8', schatten: '#d4c3aa', dach: '#7a5236', dachS: '#5e3e28' })}
${Z.schneeHaufen(860, 760, 360, 170)}
${Z.schneeschieberD(700, 1020, 1.25, 18)}
${Z.figurD('macherin', { x: 300, y: 1600, s: 1.45, pose: [[10, 8], [128, 0]], blick: 0, mund: 'lachen', brauen: 'hoch', nurOben: true })}
${Z.schneeD(30, { y1: 900 })}
<g transform="translate(0 -130)">${Z.hecke2(1090)}</g>
${Z.deutschlandband(590, 1010, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
    },
    szenen: [
      {
        kapitel: 'DER SCHEIN', preis: '15 €', hook: true,
        text: 'Du kassierst *15 Euro*, obwohl es die ganze Nacht nicht *geschneit* hat.',
        zoomPunkt: [540, 800], zoom: 1.06,
        bild: () => `${scheinSzene()}
${Z.zeiger(540, 900, 'KEIN SCHNEE', 470, 1080, { id: 'z1', versteckt: true, farbe: '#e23d4d' })}`,
        toene: [{ name: 'kasse', bei: 'kassierst' }],
        anim: [{ id: 'z1', typ: 'pop', bei: 'geschneit', ton: 'fehler' }],
      },
      {
        kapitel: 'DAS GRINSEN',
        text: 'Herr Becker von nebenan drückt dir den *Schein* in die Hand. Und *grinst*.',
        zoomPunkt: [540, 700], zoom: 1.08,
        bild: () => `${Z.himmelD(620)}${Z.sonneD(540, 150, 70)}${Z.rasen(600, 1450, { dicht: 20 })}
${Z.figurD('becker', { x: 270, y: 1760, s: 1.4, pose: [[10, 8], [100, -10]], blick: 1, mund: 'laecheln', brauen: 'normal', nurOben: true, id: 'bk2' })}
${Z.figurD('macherin', { x: 830, y: 1760, s: 1.4, pose: [[100, -10], [10, 8]], blick: -1, mund: 'skeptisch', brauen: 'hoch', nurOben: true })}
${Z.geldscheinD(550, 960, '15 €', { rot: -8, s: 0.9, id: 'g2', versteckt: true })}
${z('grins', `${Z.figurD('becker', { x: 270, y: 1760, s: 1.4, pose: [[10, 8], [100, -10]], blick: 1, mund: 'lachen', brauen: 'hoch', nurOben: true })}`)}
${Z.etikett(860, 250, '?', { gross: 120, id: 'fr2', versteckt: true, farbe: '#ffc83d' })}
${Z.hecke2(1250)}`,
        anim: [
          { id: 'g2', typ: 'pop', bei: 'Schein' },
          { id: 'grins', typ: 'zeige', bei: 'grinst', ton: false },
          { id: 'fr2', typ: 'pop', bei: 'grinst' },
        ],
      },
      {
        kapitel: 'ERSTER SCHNEE', preis: '–',
        text: 'Drei Wochen vorher. Erster *Schnee*. Herr Becker, *78*, steht um *6 Uhr* mit Schneeschieber und kaputtem *Rücken* vor seinem Gehweg.',
        zoomPunkt: [420, 800], zoom: 1.1,
        bild: () => `${strasse({ winter: true, nacht: true, gehwegFrei: false, flocken: 45 })}
${Z.schneeHaufen(760, 1150, 360, 140)}
${Z.schneeschieberD(640, 1150, 0.95, -8, { schnee: true })}
${Z.figurD('becker', { x: 420, y: 1150, s: 0.9, pose: 'hueften', blick: 1, mund: 'oh', brauen: 'besorgt', schweiss: true })}
${Z.knall(540, 200, '3 WOCHEN VORHER', { w: 600, h: 160, gross: 44, rot: -4, id: 'kn3', versteckt: true })}
${Z.zeiger(150, 420, '78 JAHRE', 380, 500, { id: 'z3a', versteckt: true })}
${Z.etikett(800, 330, '6:00', { gross: 80, id: 'z3b', versteckt: true, farbe: '#ffc83d' })}
${Z.zeiger(170, 840, 'RÜCKEN', 360, 760, { id: 'z3c', versteckt: true, farbe: '#e23d4d' })}`,
        anim: [
          { id: 'kn3', typ: 'pop', bei: 'Drei' },
          { id: 'z3a', typ: 'pop', bei: '78' },
          { id: 'z3b', typ: 'pop', bei: 'Uhr' },
          { id: 'z3c', typ: 'pop', bei: 'Rücken' },
        ],
      },
      {
        kapitel: 'DER DEAL', preis: '15 €', preisBei: '15',
        text: '„Machst du das? *15 Euro*.“ *Zehn Minuten* später ist alles frei.',
        bild: () => `${strasse({ winter: true, gehwegFrei: false })}
<g id="frei" style="visibility:hidden"><rect x="0" y="1000" width="1080" height="160" fill="#d9d4cc"/>${[90, 180, 270, 360, 450, 540, 630, 720, 810, 900, 990].map((x) => `<line x1="${x}" y1="1000" x2="${x}" y2="1160" stroke="#bfb8ad" stroke-width="3"/>`).join('')}<line x1="0" y1="1080" x2="1080" y2="1080" stroke="#bfb8ad" stroke-width="3"/>${Z.schneeHaufen(990, 1010, 200, 90)}</g>
${Z.figurD('becker', { x: 250, y: 1150, s: 0.86, pose: 'zeigt', blick: 1, mund: 'laecheln', brauen: 'hoch' })}
${Z.blase(330, 250, '15 €?', { gross: 64, id: 'b4', versteckt: true })}
${Z.schneeschieberD(880, 1150, 0.95, 6)}
${Z.figurD('macherin', { x: 760, y: 1150, s: 0.86, pose: 'halten', blick: -1, mund: 'lachen', brauen: 'hoch' })}
${Z.stoppuhr(830, 230, '10 MIN', { id: 'u4', versteckt: true, s: 0.9 })}`,
        anim: [
          { id: 'b4', typ: 'pop', bei: 'Machst' },
          { id: 'u4', typ: 'pop', bei: 'Zehn' },
          { id: 'frei', typ: 'blende', bei: 'frei', dauer: 0.3, ton: 'glitzer' },
        ],
      },
      {
        kapitel: 'DIE GRUPPE',
        text: 'Abends postet er dich in die *WhatsApp-Gruppe* der Straße. *Elf* Nachrichten. Alle wollen dich.',
        bild: () => `<rect width="1080" height="1450" fill="#2f3a66"/>${Z.schneeD(40, { y1: 1450 })}
${Z.handyD(540, 640, `<rect x="-186" y="-374" width="372" height="110" fill="#1f9d55"/><text x="0" y="-300" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#fff">LINDENSTRASSE</text><rect x="-186" y="-264" width="372" height="650" fill="#efe6d8"/>
${z('m1', `<rect x="-170" y="-240" width="300" height="96" rx="18" fill="#fff" stroke="${K}" stroke-width="2"/>${text(-150, -205, 'Becker:', { gross: 22, farbe: '#1f9d55' })}${text(-150, -168, 'Kim schippt top!', { gross: 28 })}`)}
${z('m2', `<rect x="-110" y="-124" width="280" height="70" rx="18" fill="#d9fdd3" stroke="${K}" stroke-width="2"/>${text(-90, -78, 'Ich auch! 🙋', { gross: 28 })}`)}
${z('m3', `<rect x="-170" y="-36" width="290" height="70" rx="18" fill="#fff" stroke="${K}" stroke-width="2"/>${text(-150, 10, 'Haus Nr. 12 auch!', { gross: 28 })}`)}
${z('m4', `<rect x="-90" y="52" width="260" height="70" rx="18" fill="#d9fdd3" stroke="${K}" stroke-width="2"/>${text(-70, 98, 'Wir auch!!', { gross: 28 })}`)}
${z('m5', `<rect x="-170" y="140" width="320" height="70" rx="18" fill="#fff" stroke="${K}" stroke-width="2"/>${text(-150, 186, 'Was kostet Nr. 7?', { gross: 28 })}`)}
${z('m6', `<rect x="-120" y="228" width="290" height="70" rx="18" fill="#d9fdd3" stroke="${K}" stroke-width="2"/>${text(-100, 274, 'Bitte auch uns!', { gross: 28 })}`)}`, { s: 1.15 })}
<g id="n5" style="visibility:hidden"><circle cx="790" cy="190" r="70" fill="#e23d4d" stroke="#fff" stroke-width="8"/>${text(790, 214, '11', { gross: 68, anker: 'middle', farbe: '#fff' })}</g>
${Z.figurD('macherin', { x: 170, y: 1760, s: 1.1, pose: 'unten', blick: 1, mund: 'oh', brauen: 'hoch', nurOben: true })}`,
        anim: [
          { id: 'm1', typ: 'pop', bei: 'postet', ton: 'handy' },
          { id: 'm2', typ: 'pop', bei: 'Straße', ton: 'handy' },
          { id: 'n5', typ: 'pop', bei: 'Elf' },
          { id: 'm3', typ: 'pop', bei: 'Nachrichten', ton: 'handy' },
          { id: 'm4', typ: 'pop', bei: 'Alle', ton: 'handy' },
          { id: 'm5', typ: 'pop', bei: 'wollen', ton: 'handy' },
          { id: 'm6', typ: 'pop', bei: 'dich#2', ton: 'handy' },
        ],
      },
      {
        kapitel: '5 UHR',
        text: 'Problem: Um *7 Uhr* muss der Gehweg frei sein. Dein *Wecker* klingelt um *5*.',
        zoomPunkt: [540, 620], zoom: 1.1,
        bild: () => `<rect width="1080" height="1450" fill="#232c55"/>
<rect x="640" y="120" width="340" height="300" rx="10" fill="#1a2148" stroke="${K}" stroke-width="6"/>${Z.mondD(760, 220, 44)}<path d="M810 120 V420 M640 270 H980" stroke="${K}" stroke-width="6"/>
${Z.etikett(330, 230, 'RÄUMPFLICHT AB 7 UHR', { gross: 40, id: 'e6', versteckt: true, farbe: '#ffc83d' })}
${Z.weckerD(540, 720, 1.25, { text: '5:00', id: 'w6' })}
${Z.knall(820, 560, 'RRRING!', { w: 360, h: 170, gross: 54, id: 'r6', versteckt: true })}
<rect x="0" y="1150" width="1080" height="300" fill="#efe6f8" stroke="${K}" stroke-width="5"/>
${Z.figurD('macherin', { x: 230, y: 1880, s: 1.2, pose: 'unten', blick: 1, mund: 'flach', brauen: 'besorgt', nurOben: true })}
<path d="M0 1240 Q300 1200 600 1240 T1080 1230 V1450 H0 Z" fill="#b48cff" stroke="${K}" stroke-width="5"/>`,
        anim: [
          { id: 'e6', typ: 'pop', bei: '7' },
          { id: 'w6', typ: 'wackel', bei: 'Wecker', dauer: 1.6, grad: 6 },
          { id: 'r6', typ: 'pop', bei: 'klingelt', ton: 'klingel' },
        ],
      },
      {
        kapitel: 'DAS VERBOT',
        text: 'Du streust *Salz*. Dann klingelt das *Ordnungsamt*: Streusalz ist hier *verboten*. Ab jetzt streust du *Splitt*.',
        bild: () => `${strasse({ winter: true, gehwegFrei: true })}
${z('krist', [...Array(26)].map((_, i) => `<rect x="${380 + (i * 37) % 360}" y="${1020 + (i * 53) % 120}" width="10" height="10" fill="#dff3ff" stroke="#7fa8c9" stroke-width="2" transform="rotate(45 ${385 + (i * 37) % 360} ${1025 + (i * 53) % 120})"/>`).join(''))}
${z('splitt', [...Array(30)].map((_, i) => `<circle cx="${380 + (i * 41) % 380}" cy="${1020 + (i * 29) % 130}" r="6" fill="#9a8a72" stroke="${K}" stroke-width="1.5"/>`).join(''))}
${Z.figurD('macherin', { x: 230, y: 1150, s: 0.86, pose: 'halten', blick: 1, mund: 'laecheln', brauen: 'normal' })}
${Z.sackD(330, 830, 0.7, 'SALZ', { rot: 12, id: 'sk1' })}
${Z.sackD(330, 830, 0.7, 'SPLITT', { rot: 12, schrift: '#7a5236', id: 'sk2', versteckt: true })}
<g id="amt" style="visibility:hidden">${Z.figurD('beamter', { x: 830, y: 1150, s: 0.86, pose: 'halten', blick: -1, mund: 'skeptisch', brauen: 'boese', extraR: Z.klemmbrettD(0.8, 0) })}</g>
${Z.stempel(540, 300, 'VERBOTEN', { id: 'st7', versteckt: true, gross: 100 })}`,
        anim: [
          { id: 'krist', typ: 'blende', bei: 'Salz', dauer: 0.3, ton: 'kritzel' },
          { id: 'amt', typ: 'pop', bei: 'Ordnungsamt', ton: 'klingel' },
          { id: 'st7', typ: 'pop', bei: 'verboten', ton: 'stempel' },
          { id: 'st7', typ: 'weg', bei: 'Splitt' },
          { id: 'krist', typ: 'weg', bei: 'Splitt' },
          { id: 'sk1', typ: 'weg', bei: 'Splitt' },
          { id: 'sk2', typ: 'pop', bei: 'Splitt' },
          { id: 'splitt', typ: 'blende', bei: 'Splitt', dauer: 0.3 },
        ],
      },
      {
        kapitel: 'KEIN SCHNEE', preis: '0 €', preisBei: 'Geld',
        text: 'Dann zwei Wochen *Sonne*. Kein Schnee, kein *Geld*.',
        zoomPunkt: [540, 700], zoom: 1.1,
        bild: () => `${Z.himmelD(560)}${Z.sonneD(540, 200, 110)}${Z.rasen(520, 1450, { dicht: 26, r: Z.zufall(12) })}
${Z.zaunD(880)}
${Z.schneeschieberD(860, 900, 0.95, -14, { spinnen: true })}
${Z.figurD('macherin', { x: 420, y: 1250, s: 0.95, pose: 'ratlos', blick: 0, mund: 'flach', brauen: 'besorgt' })}
${Z.etikett(200, 470, '2 WOCHEN', { gross: 48, id: 'e8', versteckt: true, farbe: '#ffc83d' })}
${Z.knall(800, 520, '0 €', { w: 300, h: 190, gross: 90, id: 'kn8', versteckt: true, farbe: '#e23d4d', schrift: '#fff' })}`,
        anim: [
          { id: 'e8', typ: 'pop', bei: 'zwei' },
          { id: 'kn8', typ: 'pop', bei: 'Geld', ton: 'fehler' },
        ],
      },
      {
        kapitel: 'DIE PAUSCHALE', preis: '60 €/MONAT', preisBei: '60',
        text: 'Also verkaufst du eine *Winterpauschale*: *60 Euro* im Monat. Schnee oder nicht. Und keiner *kündigt*. Komisch, oder?',
        bild: () => `<rect width="1080" height="1450" fill="#f3ead9"/>${Z.schneeD(30, { y1: 1450 })}
${Z.vertragD(330, 520, 0.95, { titel: 'WINTERPAUSCHALE', zeilen: ['60 € / MONAT', 'SCHNEE ODER NICHT', 'NOV · DEZ · JAN · FEB'], id: 'v9', versteckt: true, rot: -3 })}
${['NOV', 'DEZ', 'JAN', 'FEB'].map((m, i) => Z.kalenderD(800, 220 + i * 210, { titel: m, stempel: '60 €', s: 0.66, rot: (i % 2 ? 4 : -4), id: `kal${i}`, versteckt: true })).join('')}
${Z.knall(400, 1080, 'KEINER KÜNDIGT?', { w: 640, h: 200, gross: 52, id: 'kn9', versteckt: true })}`,
        anim: [
          { id: 'v9', typ: 'pop', bei: 'Winterpauschale' },
          { id: 'kal0', typ: 'pop', bei: '60' },
          { id: 'kal1', typ: 'pop', bei: 'Monat' },
          { id: 'kal2', typ: 'pop', bei: 'Schnee' },
          { id: 'kal3', typ: 'pop', bei: 'nicht' },
          { id: 'kn9', typ: 'pop', bei: 'Komisch' },
        ],
      },
      {
        kapitel: 'DIE FRÄSE',
        text: 'Bei *50 Häusern* reicht die Schaufel nicht mehr. Du kaufst eine *Schneefräse* und fährst eine feste *Route*.',
        bild: () => `${strasse({ winter: true, gehwegFrei: false, flocken: 20 })}
<rect x="560" y="70" width="480" height="440" rx="20" fill="#fffdf7" stroke="${K}" stroke-width="6"/>
<path d="M580 122 H1020 M580 196 H1020 M580 270 H1020 M580 344 H1020 M580 418 H1020" stroke="#d6cfc3" stroke-width="10"/>
${kartenPunkte()}
<path id="rt" style="visibility:hidden" d="M590 150 H1010 V224 H590 V298 H1010 V372 H590 V446 H1010" fill="none" stroke="#e0531a" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>
${Z.etikett(800, 570, '50 HÄUSER', { gross: 40, id: 'e10', versteckt: true, farbe: '#ffc83d' })}
${Z.schneeschieberD(160, 1150, 0.8, -20)}
<g id="kreuz" style="visibility:hidden"><path d="M60 720 L260 1120 M260 720 L60 1120" stroke="#e23d4d" stroke-width="22" stroke-linecap="round"/></g>
${Z.schneefraeseD(520, 1150, 0.95, { id: 'fr10', versteckt: true })}
${Z.figurD('macherin', { x: 240, y: 1150, s: 0.82, pose: [[60, -40], [60, -40]], blick: 1, mund: 'lachen', brauen: 'hoch', id: 'kim10' })}`,
        anim: [
          { id: 'e10', typ: 'pop', bei: '50' },
          { id: 'kreuz', typ: 'pop', bei: 'Schaufel' },
          { id: 'fr10', typ: 'pop', bei: 'Schneefräse', ton: 'lkw' },
          { id: 'rt', typ: 'blende', bei: 'Route', dauer: 0.5 },
        ],
      },
      {
        kapitel: 'GLÜCKWUNSCH',
        text: '*50 Häuser*, je *60 Euro*. *Glückwunsch*: *3.000 Euro* im Monat.',
        bild: () => `<rect width="1080" height="1450" fill="#f3ead9"/>${Z.wimpelkette(60)}
${Z.blockD(110, 180, 860, 860, { zeilen: 9 })}
${z('q1', text(250, 360, '50 Häuser', { gross: 74 }))}
${z('q2', text(250, 480, '× 60 €', { gross: 74 }))}
${z('q3', `<line x1="240" y1="540" x2="930" y2="540" stroke="${K}" stroke-width="8"/><text x="560" y="740" text-anchor="middle" font-family="Inter" font-weight="900" font-size="180" fill="#1f9d55" stroke="${K}" stroke-width="10" paint-order="stroke">3.000 €</text>${text(560, 840, 'IM MONAT', { gross: 54, anker: 'middle', farbe: '#5b544c' })}`)}
${Z.figurD('macherin', { x: 880, y: 1440, s: 0.72, pose: 'hoch', blick: -1, mund: 'lachen', brauen: 'hoch' })}`,
        anim: [
          { id: 'q1', typ: 'pop', bei: '50' },
          { id: 'q2', typ: 'pop', bei: '60' },
          { id: 'q3', typ: 'pop', bei: '3.000', ton: 'kasse' },
        ],
        toene: [{ name: 'jubel', bei: 'Glückwunsch' }],
      },
      {
        kapitel: 'DEUTSCHLAND-CHECK',
        text: 'Moment. *Deutschland-Check*. Schnee gibt\'s nur *vier Monate*. Dann *Splitt*, *Fräse*, *Haftpflicht* und *Steuern*. Übers Jahr bleiben grob *600 Euro* im Monat.',
        bild: () => `<rect width="1080" height="1450" fill="#f3ead9"/>
${Z.blockD(90, 230, 900, 1060, { zeilen: 12, abstand: 80, oben: 120 })}
${text(220, 330, '3.000 € im Monat', { gross: 52, farbe: '#9a938a' })}<line id="durch" style="visibility:hidden" x1="210" y1="314" x2="660" y2="314" stroke="#e23d4d" stroke-width="8"/>
${z('c1', `${text(220, 420, '4 Mon. × 3.000 = 12.000 €', { gross: 50 })}${Z.etikett(800, 480, 'NUR NOV–FEB', { gross: 26, farbe: '#9fd3f0' })}`)}
${z('c2', `${text(220, 580, '− 1.500 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 562, 'SPLITT + FRÄSE', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c3', `${text(220, 660, '− 300 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 642, 'HAFTPFLICHT', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c4', `${text(220, 740, '− 3.000 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 722, 'STEUERN', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c5', `<line x1="210" y1="790" x2="960" y2="790" stroke="${K}" stroke-width="8"/>${text(220, 870, '= 7.200 € im Jahr', { gross: 50 })}<text x="560" y="1050" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">≈ 600 €</text>${text(560, 1120, 'IM MONAT, ÜBERS JAHR', { gross: 40, anker: 'middle', farbe: '#5b544c' })}${text(560, 1190, 'GROB GESCHÄTZT · KEINE STEUERBERATUNG', { gross: 26, anker: 'middle', farbe: '#9a938a', gewicht: 800 })}`)}
${Z.deutschlandband(540, 120, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
        anim: [
          { id: 'durch', typ: 'zeige', bei: 'Deutschland-Check', ton: 'scratch' },
          { id: 'c1', typ: 'pop', ton: 'kritzel', bei: 'vier' },
          { id: 'c2', typ: 'pop', ton: 'kritzel', bei: 'Splitt' },
          { id: 'c3', typ: 'pop', ton: 'kritzel', bei: 'Haftpflicht' },
          { id: 'c4', typ: 'pop', ton: 'kritzel', bei: 'Steuern' },
          { id: 'c5', typ: 'pop', bei: 'grob', ton: 'fehler' },
        ],
      },
      {
        kapitel: 'DAS URTEIL',
        text: 'Mein Urteil: *Geht so*. Und warum zahlt Herr Becker ohne Schnee? *Rutscht* vor seinem Haus jemand aus, *haftest* jetzt *du*. Er zahlt nicht fürs Schippen. Er zahlt, damit *du* *schuld* bist.',
        zoomPunkt: [540, 800], zoom: 1.05,
        bild: () => `${scheinSzene({ beckerMund: 'lachen', kimMund: 'oh', schein: false })}
${Z.stempel(540, 210, 'GEHT SO', { id: 'st13', versteckt: true, gross: 110, farbe: '#e0a21a' })}
<g id="rut" style="visibility:hidden">${Z.eisD(545, 1110, 0.9)}<g transform="rotate(-8 545 1100)">${Z.figurD('kundin', { x: 545, y: 1100, s: 0.5, pose: 'hoch', blick: 0, mund: 'oh', brauen: 'besorgt' })}</g>${Z.knall(560, 560, 'RUTSCH!', { w: 300, h: 150, gross: 46, rot: 8 })}</g>
<g id="pfeil" style="visibility:hidden"><path d="M330 470 Q545 330 760 470" fill="none" stroke="#e23d4d" stroke-width="14" stroke-linecap="round"/><path d="M736 430 L770 478 L712 486" fill="none" stroke="#e23d4d" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>${Z.etikett(545, 380, 'HAFTUNG', { gross: 40, farbe: '#e23d4d', schrift: '#fff' })}</g>
${Z.zeiger(860, 330, 'SCHULD: DU', 800, 470, { id: 'z13', versteckt: true, farbe: '#e23d4d', gross: 40 })}`,
        anim: [
          { id: 'st13', typ: 'pop', bei: 'Geht', ton: 'stempel' },
          { id: 'rut', typ: 'pop', bei: 'Rutscht', ton: 'quietsch' },
          { id: 'pfeil', typ: 'pop', bei: 'haftest' },
          { id: 'z13', typ: 'pop', bei: 'schuld' },
        ],
      },
    ],
  };
};
