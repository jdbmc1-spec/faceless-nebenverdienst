// Folge 2: Mülltonnen putzen (Stil-Stufe 2, mit Stimme und Soundeffekten).
// Bauen: node <skill>/scripts/build.mjs <dieser Ordner>
export default (Z) => {
  const { K, AKZENT } = Z;
  const text = (x, y, t, { gross = 64, farbe = K, anker = 'start', gewicht = 900, id, versteckt } = {}) =>
    `<text ${id ? `id="${id}"` : ''} ${versteckt ? 'style="visibility:hidden"' : ''} x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const blumen = (n, y0, y1, seed = 21) => {
    const r = Z.zufall(seed); let s = '';
    for (let i = 0; i < n; i++) s += Z.loewenzahn(Math.round(40 + r() * 1000), Math.round(y0 + r() * (y1 - y0)), 0.8);
    return s;
  };
  const garten = ({ horizont = 460, seed = 4, abend = false } = {}) =>
    `${Z.himmelD(horizont + 10)}${abend ? `<rect width="1080" height="${horizont + 10}" fill="#ff9a5c" opacity=".35"/>` : ''}${Z.sonneD(940, abend ? horizont - 40 : 120, 58)}${Z.wolkeD(170, 110, 0.8)}
${Z.rasen(horizont, 1450, { r: Z.zufall(seed), dicht: 24 })}
${Z.hausD(560, horizont + 30, { breite: 520, hoehe: 250 })}`;
  // Straßenzug: kleine Häuser, Hecke, Gehweg, Fahrbahn
  const strasse = (y = 1000) => `${Z.himmelD(560)}${Z.wolkeD(800, 100, 0.7)}${Z.sonneD(110, 110, 50)}
${Z.rasen(520, y, { dicht: 10, r: Z.zufall(3) })}
${Z.hausD(200, 640, { breite: 330, hoehe: 200, garage: false, dach: '#c8553d' })}${Z.hausD(560, 640, { breite: 330, hoehe: 200, farbe: '#cfe6e2', schatten: '#a9cbc6', dach: '#5a6b8c', dachS: '#465573' })}${Z.hausD(920, 640, { breite: 330, hoehe: 200, garage: false, farbe: '#f8e3e8', schatten: '#e4c3cb', dach: '#7a5236', dachS: '#5e3e28' })}
${Z.zaunD(y - 10)}${Z.strasseD(y)}`;

  return {
    // Vorschaubild: node <skill>/scripts/titelbild.mjs <dieser Ordner>
    titelbild: {
      zeile1: 'Maden-Tonnen putzen',
      zeile2: '6.000 € im Monat?',
      strich: '6.000 €',
      gross1: 88, gross2: 108,
      bild: () => `${garten({ horizont: 300, seed: 9 })}
${Z.tonneD(790, 960, 1.15, { art: 'bio', offen: true, dreckig: true, gesicht: 'eklig', etikett: 'BIO' })}
${[[690, 590, 20], [760, 578, -30], [850, 590, 60], [910, 600, 10], [700, 680, 80], [880, 730, -60], [720, 800, 100]].map(([x, y, w]) => Z.madeD(x, y, w, 1.6)).join('')}
${Z.stinkD(790, 330, 1.2)}${Z.fliegeD(600, 330, 1.3)}${Z.fliegeD(960, 300, 1.1, false)}${Z.fliegeD(560, 480, 1, false)}
${Z.figurD('macherin', { x: 280, y: 1600, s: 1.45, pose: [[10, 8], [128, 0]], blick: 0, mund: 'lachen', brauen: 'hoch', nurOben: true })}
<g transform="translate(0 -130)">${Z.hecke2(1090)}</g>
${Z.deutschlandband(590, 1010, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
    },
    tempo: 1.08,
    szenen: [
      {
        kapitel: 'DIE MADEN', preis: '–',
        text: '*Du* hebst den Deckel deiner *Biotonne*. Drinnen bewegt sich was. *Maden*. Hunderte. Es riecht nach totem *Fisch*.',
        zoomPunkt: [540, 720], zoom: 1.08,
        bild: () => `${Z.rasen(0, 1450, { dicht: 30, r: Z.zufall(8) })}
<path d="M60 250 L1020 250 L960 60 Q540 20 120 60 Z" fill="#5e3e28" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${[220, 380, 540, 700, 860].map((x) => `<path d="M${x} 240 L${x + (x - 540) * 0.06} 70" stroke="#7a5236" stroke-width="12"/>`).join('')}
${Z.tonneInnenD(110, 330, 860, 760, { madenId: 'm1' })}
${Z.handProp(250, 258, undefined, { rot: 180, s: 1.3 })}${Z.handProp(830, 258, undefined, { rot: 180, s: 1.3, spiegel: true })}
${Z.fliegeD(380, 300, 1.3)}${Z.fliegeD(760, 330, 1.1, false)}${Z.fliegeD(640, 460, 1, false)}
${Z.stinkD(300, 560, 1.3, { id: 'st1', versteckt: true })}${Z.stinkD(820, 600, 1.1, { id: 'st1b', versteckt: true })}
${Z.zeiger(300, 1000, 'MADEN', 420, 880, { id: 'z1', versteckt: true, farbe: '#e0531a' })}
${Z.zeiger(820, 1010, 'FISCH', 640, 930, { id: 'z2', versteckt: true })}
${Z.figurD('macherin', { x: 160, y: 1800, s: 0.85, blick: 1, mund: 'eklig', brauen: 'besorgt', nurOben: true })}`,
        toene: [{ name: 'deckel', bei: 'hebst' }],
        anim: [
          { id: 'm1', typ: 'wackel', bei: 'bewegt', dauer: 2.5, grad: 1.5 },
          { id: 'z1', typ: 'pop', bei: 'Maden', ton: 'matsch' },
          { id: 'st1', typ: 'blende', bei: 'riecht', dauer: 0.4, ton: 'fliegen' }, { id: 'st1b', typ: 'blende', bei: 'riecht', dauer: 0.4 },
          { id: 'z2', typ: 'pop', bei: 'Fisch', ton: 'boing' },
        ],
      },
      {
        kapitel: 'DER DEAL', preis: '15 €', preisBei: '15',
        text: 'Deine Nachbarin hält sich die *Nase* zu: „Machst du meine auch? *15 Euro*.“',
        bild: () => `${garten({ horizont: 420 })}
${Z.tonneD(545, 1330, 0.78, { art: 'bio', dreckig: true, gesicht: 'eklig', etikett: 'BIO' })}${Z.stinkD(545, 980, 1, {})}${Z.fliegeD(470, 960, 1)}
${Z.figurD('kundin', { x: 250, y: 1430, s: 0.88, pose: 'nase', blick: 1, mund: 'eklig', brauen: 'besorgt' })}
${Z.figurD('macherin', { x: 840, y: 1430, s: 0.88, pose: 'hueften', blick: -1, mund: 'lachen', brauen: 'hoch' })}
${blumen(3, 1390, 1430, 5)}
${Z.geldscheinD(545, 720, '15 €', { id: 'g2', versteckt: true, rot: -8, s: 1.05 })}`,
        anim: [{ id: 'g2', typ: 'pop', bei: '15', ton: 'kasse' }],
      },
      {
        kapitel: 'DER PUTZTAG',
        text: 'Am Samstag kommst du mit *Hochdruckreiniger*, *Bürste* und *Zitronenspray*. Zehn Minuten später riecht die Tonne nach *Urlaub*.',
        bild: () => `${Z.terrasse(0, 300)}${Z.rasen(300, 1450, { dicht: 24, r: Z.zufall(12) })}
${Z.tonneD(760, 1330, 1.35, { art: 'bio', dreckig: true, gesicht: 'eklig', etikett: 'BIO', id: 't3a' })}
${z('t3b', `<rect x="560" y="740" width="420" height="620" fill="#9bd57a"/>${Z.tonneD(760, 1330, 1.35, { art: 'bio', gesicht: 'froh', etikett: 'BIO' })}${Z.glanzD(600, 820, 1.4)}${Z.glanzD(960, 980, 1)}`)}
${z('h3', Z.hochdruckD(300, 1420, 1, 62))}
${Z.gruppe(Z.buersteD(0, 0, 1, -25), { x: 170, y: 640, id: 'b3', versteckt: true })}
${Z.gruppe(Z.sprayD(0, 0, 1.1), { x: 400, y: 880, id: 's3', versteckt: true })}
${Z.zeiger(330, 470, 'HOCHDRUCKREINIGER', 470, 1080, { id: 'e3a', versteckt: true, gross: 30 })}
${Z.zeiger(200, 820, 'BÜRSTE', 200, 700, { id: 'e3b', versteckt: true, gross: 30 })}
${Z.zeiger(520, 960, 'ZITRONE', 420, 800, { id: 'e3c', versteckt: true, gross: 30, farbe: '#d4a514' })}
${Z.figurD('macherin', { x: 150, y: 1760, s: 0.9, blick: 1, mund: 'laecheln', nurOben: true })}`,
        anim: [
          { id: 'h3', typ: 'pop', bei: 'Hochdruckreiniger', ton: 'hochdruck' }, { id: 'e3a', typ: 'pop', bei: 'Hochdruckreiniger', ton: false },
          { id: 'b3', typ: 'pop', bei: 'Bürste' }, { id: 'e3b', typ: 'pop', bei: 'Bürste', ton: false },
          { id: 's3', typ: 'pop', bei: 'Zitronenspray' }, { id: 'e3c', typ: 'pop', bei: 'Zitronenspray', ton: false },
          { id: 'h3', typ: 'weg', bei: 'Zehn' }, { id: 'e3a', typ: 'weg', bei: 'Zehn' },
          { id: 't3b', typ: 'blende', bei: 'Urlaub', dauer: 0.4, ton: 'glitzer' },
        ],
      },
      {
        kapitel: 'DIE ZETTEL',
        text: 'Du klebst *Zettel* an alle Tonnen der Straße. Am Abend klingelt dein Handy *elfmal*.',
        bild: () => {
          const anruf = `<rect x="-186" y="-374" width="372" height="760" fill="#2d2a3e"/>${text(0, -250, 'Unbekannt', { gross: 34, farbe: '#fff', anker: 'middle' })}${text(0, -205, 'ruft an …', { gross: 24, farbe: '#c9c3e0', anker: 'middle', gewicht: 700 })}<circle cx="0" cy="-40" r="80" fill="#7b4fd6" stroke="#fff" stroke-width="4"/><text x="0" y="-12" text-anchor="middle" font-size="80">🗑️</text><circle cx="-90" cy="240" r="44" fill="#e23d4d"/><circle cx="90" cy="240" r="44" fill="#1f9d55"/>`;
          return `${Z.strasse ? '' : ''}${strasse(1000)}
${[150, 410, 670, 930].map((x, i) => Z.tonneD(x, 1120, 0.62, { art: ['bio', 'rest', 'gelb', 'blau'][i], etikett: ['BIO', '', 'GELB', 'PAPIER'][i], zettel: 'TONNE STINKT?|15 €', zid: `z4${i}` })).join('')}
${Z.handyD(780, 400, anruf, { s: 0.62, rot: 8, id: 'p4', versteckt: true })}
${z('n4', `<circle cx="900" cy="140" r="58" fill="#e23d4d" stroke="${K}" stroke-width="6"/>${text(900, 166, '11', { gross: 66, farbe: '#fff', anker: 'middle' })}`)}`;
        },
        anim: [
          { id: 'z40', typ: 'pop', bei: 'Zettel' }, { id: 'z41', typ: 'pop', bei: 'alle' }, { id: 'z42', typ: 'pop', bei: 'Tonnen' }, { id: 'z43', typ: 'pop', bei: 'Straße' },
          { id: 'p4', typ: 'pop', bei: 'klingelt', ton: 'handy' }, { id: 'p4', typ: 'wackel', bei: 'klingelt', dauer: 1.4, grad: 4 },
          { id: 'n4', typ: 'pop', bei: 'elfmal', ton: 'handy' },
        ],
      },
      {
        kapitel: 'DER ABFUHRTAG',
        text: 'Da verstehst du\'s. Die *Müllabfuhr* kommt alle *zwei Wochen*. Danach ist jede Tonne wieder *eklig*.',
        bild: () => `${strasse(1000)}
${[180, 540, 900].map((x) => Z.tonneD(x, 1120, 0.7, { art: 'bio', etikett: 'BIO' })).join('')}
${z('dk5', `${[180, 540, 900].map((x, i) => `${Z.tonneD(x, 1120, 0.7, { art: 'bio', etikett: 'BIO', dreckig: true, gesicht: 'eklig', r: Z.zufall(80 + i) })}${Z.stinkD(x, 860, 0.8)}`).join('')}${Z.fliegeD(260, 840, 1)}${Z.fliegeD(620, 820, 1, false)}`)}
${Z.gruppe(Z.muellwagenD(0, 0, 0.75), { x: 1500, y: 1390, id: 'w5' })}
${Z.etikett(540, 300, 'ALLE 2 WOCHEN ↻', { id: 'e5', versteckt: true, gross: 60, farbe: AKZENT, schrift: '#fff' })}`,
        anim: [
          { id: 'w5', typ: 'schieb', bei: 'Müllabfuhr', x: -2100, dauer: 2.4, ease: 'none', ton: 'lkw' },
          { id: 'e5', typ: 'pop', bei: 'zwei' },
          { id: 'dk5', typ: 'blende', bei: 'eklig', dauer: 0.4, ton: 'fliegen' },
        ],
      },
      {
        kapitel: 'DAS ABO', preis: '12 €/LEERUNG', preisBei: '12',
        text: 'Also verkaufst du ein *Abo*: *12 Euro* pro Leerung.',
        bild: () => `${Z.terrasse(0, 330)}${Z.rasen(330, 1450, { dicht: 24, r: Z.zufall(31) })}
${Z.figurD('macherin', { x: 250, y: 1400, s: 1.0, pose: 'zeigt', blick: 1, mund: 'lachen', brauen: 'hoch' })}
${blumen(3, 1380, 1430, 8)}
${Z.knall(720, 170, 'ABO', { id: 'x6', versteckt: true, farbe: AKZENT, schrift: '#fff', w: 300, h: 180, gross: 72 })}
${[0, 1, 2, 3].map((i) => Z.kalenderD(640 + (i % 2) * 230, 500 + Math.floor(i / 2) * 330, { titel: `LEERUNG ${i + 1}`, stempel: '12 €', s: 0.82, rot: (i % 2 ? 4 : -4), id: `k6${i}`, versteckt: true })).join('')}`,
        anim: [{ id: 'x6', typ: 'pop', bei: 'Abo' }, { id: 'k60', typ: 'pop', bei: '12', ton: 'kasse' }, { id: 'k61', typ: 'pop', bei: 'Euro' }, { id: 'k62', typ: 'pop', bei: 'pro' }, { id: 'k63', typ: 'pop', bei: 'Leerung' }],
      },
      {
        kapitel: 'DAS ORDNUNGSAMT',
        text: 'Dann steht das *Ordnungsamt* vor dir. Dreckwasser in den *Gully* ist *verboten*.',
        bild: () => `${strasse(860)}
${Z.tonneD(300, 1010, 0.75, { art: 'bio', etikett: 'BIO' })}
<path d="M330 1030 C360 1100 430 1120 520 1150 C560 1170 590 1200 600 1230" fill="none" stroke="#6b5a22" stroke-width="34" stroke-linecap="round" opacity=".9"/><path d="M330 1030 C360 1100 430 1120 520 1150 C560 1170 590 1200 600 1230" fill="none" stroke="#8a7a3a" stroke-width="10" stroke-linecap="round"/>
${Z.gullyD(610, 1260, 1)}
${z('r7', `<path d="M520 1180 L700 1340 M700 1180 L520 1340" stroke="#e23d4d" stroke-width="30" stroke-linecap="round"/><path d="M520 1180 L700 1340 M700 1180 L520 1340" stroke="${K}" stroke-width="4" stroke-linecap="round" opacity=".4"/>`)}
${Z.figurD('beamter', { x: 860, y: 1290, s: 0.9, pose: 'halten', blick: -1, mund: 'skeptisch', brauen: 'boese', extraR: Z.klemmbrettD(0.8, 0) })}
${Z.figurD('macherin', { x: 120, y: 1290, s: 0.72, pose: 'ratlos', blick: 1, mund: 'oh', brauen: 'besorgt', schweiss: true })}
${Z.zeiger(600, 1000, 'GULLY', 610, 1210, { id: 'e7', versteckt: true, gross: 30 })}
${Z.knall(560, 340, 'VERBOTEN!', { id: 'x7', versteckt: true, farbe: '#e23d4d', schrift: '#fff', w: 500, h: 210, gross: 66 })}`,
        toene: [{ name: 'klingel', bei: 'Ordnungsamt' }],
        anim: [{ id: 'e7', typ: 'pop', bei: 'Gully' }, { id: 'x7', typ: 'pop', bei: 'verboten', ton: 'fehler' }, { id: 'r7', typ: 'pop', bei: 'verboten', ton: false }],
      },
      {
        kapitel: 'DER ANHÄNGER',
        text: 'Du kaufst einen *Anhänger* mit *Wassertank*. Das Dreckwasser bleibt jetzt drin.',
        bild: () => `${garten({ horizont: 520, seed: 51 })}
${Z.gruppe(Z.anhaengerD(0, 0, 1.15), { x: 600, y: 1260, id: 'a8', versteckt: true })}
${Z.tonneD(170, 1300, 0.7, { art: 'bio', etikett: 'BIO', gesicht: 'froh' })}
<path d="M260 1110 C330 1000 380 960 420 900" fill="none" stroke="#2d2f3e" stroke-width="16" stroke-linecap="round"/>
${Z.zeiger(780, 640, 'WASSERTANK', 640, 950, { id: 'e8', versteckt: true, farbe: '#2f8fd6' })}
${Z.etikett(540, 280, 'KEIN TROPFEN AUF DIE STRASSE', { id: 'e8b', versteckt: true, gross: 40, farbe: '#1f9d55', schrift: '#fff' })}`,
        anim: [{ id: 'a8', typ: 'pop', bei: 'Anhänger', von: 0.6 }, { id: 'e8', typ: 'pop', bei: 'Wassertank', ton: 'ding' }, { id: 'e8b', typ: 'pop', bei: 'drin', ton: 'glitzer' }],
      },
      {
        kapitel: 'DER KALENDER',
        text: 'Ab jetzt fährst du nach dem *Abfuhrkalender*. Die Müllabfuhr plant deine *Route*.',
        bild: () => {
          const tage = ['MO', 'DI', 'MI', 'DO', 'FR'];
          const farben = ['#7a5236', '#4a4d5c', '#f2c230', '#2f6fd6'];
          let k = `<rect width="1080" height="1450" fill="#e9dccb"/><rect x="70" y="150" width="940" height="1080" rx="22" fill="#000" opacity=".12" transform="translate(10 14)"/><rect x="70" y="150" width="940" height="1080" rx="22" fill="#fffdf7" stroke="${K}" stroke-width="5"/><path d="M70 172 Q70 150 92 150 H988 Q1010 150 1010 172 V280 H70 Z" fill="#1f9d55" stroke="${K}" stroke-width="5"/>${text(540, 236, 'ABFUHRKALENDER', { gross: 60, farbe: '#fff', anker: 'middle' })}`;
          tage.forEach((t, i) => { k += text(170 + i * 185, 340, t, { gross: 40, anker: 'middle', farbe: '#5b544c' }); });
          const r = Z.zufall(9);
          for (let w = 0; w < 4; w++) for (let d = 0; d < 5; d++) {
            const x = 90 + d * 185, y = 370 + w * 205;
            k += `<rect x="${x}" y="${y}" width="160" height="180" rx="12" fill="#f4efe6" stroke="#d6cdbf" stroke-width="3"/>${text(x + 14, y + 40, String(w * 7 + d + 2), { gross: 30, farbe: '#9a938a' })}`;
            const n = 1 + Math.floor(r() * 2);
            for (let j = 0; j < n; j++) k += `<circle cx="${x + 50 + j * 56}" cy="${y + 110}" r="22" fill="${farben[Math.floor(r() * 4)]}" stroke="${K}" stroke-width="3.5"/>`;
          }
          const route = [[0, 0], [1, 0], [2, 1], [3, 1], [4, 2], [0, 3]].map(([d, w]) => [170 + d * 185, 460 + w * 205]);
          k += z('r9', `<path d="M${route.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="${AKZENT}" stroke-width="14" stroke-dasharray="26 18" stroke-linecap="round"/>${route.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${AKZENT}" stroke="${K}" stroke-width="4"/>`).join('')}`);
          k += Z.etikett(540, 1320, 'DEINE ROUTE = IHRE ROUTE', { id: 'e9', versteckt: true, gross: 44, farbe: AKZENT, schrift: '#fff' });
          return k;
        },
        anim: [{ id: 'r9', typ: 'blende', bei: 'Route', dauer: 0.5, ton: 'kritzel' }, { id: 'e9', typ: 'pop', bei: 'Route' }],
      },
      {
        kapitel: 'DIE RECHNUNG',
        text: '*300 Tonnen* im Abo, zwei Leerungen im Monat, je *12 Euro*. Minus *Sprit* und *Wasser*: *Glückwunsch*, *6.000 Euro* im Monat.',
        zoom: 1.04,
        bild: () => `<rect width="1080" height="1450" fill="#e9dccb"/>${Z.blockD(60, 60, 960, 1080)}
${z('q1', text(200, 230, '300 Tonnen × 2 Leerungen', { gross: 56 }))}
${z('q2', `${text(200, 320, '× 12 €', { gross: 58 })}${text(480, 320, '= 7.200 €', { gross: 58, farbe: '#1f9d55' })}`)}
${z('q3', `${text(200, 430, '− 800 €', { gross: 62, farbe: '#e23d4d' })}${Z.etikett(700, 410, 'SPRIT', { gross: 32, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('q4', `${text(200, 520, '− 400 €', { gross: 62, farbe: '#e23d4d' })}${Z.etikett(700, 500, 'WASSER', { gross: 32, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('q5', `<line x1="190" y1="590" x2="960" y2="590" stroke="${K}" stroke-width="8"/><text x="540" y="770" text-anchor="middle" font-family="Inter" font-weight="900" font-size="160" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">6.000 €</text>${text(540, 850, 'IM MONAT', { gross: 44, anker: 'middle', farbe: '#5b544c' })}`)}
${z('w10', Z.wimpelkette(1000))}
${Z.knall(540, 1060, 'GLÜCKWUNSCH!', { id: 'x10', versteckt: true, w: 620, h: 210, gross: 60 })}`,
        anim: [
          { id: 'q1', typ: 'pop', bei: '300', von: 0.8, ton: 'kritzel' }, { id: 'q2', typ: 'pop', bei: '12', von: 0.8, ton: 'kritzel' },
          { id: 'q3', typ: 'pop', bei: 'Sprit', von: 0.8, ton: 'kritzel' }, { id: 'q4', typ: 'pop', bei: 'Wasser', von: 0.8, ton: 'kritzel' },
          { id: 'x10', typ: 'pop', bei: 'Glückwunsch', ton: 'jubel' }, { id: 'w10', typ: 'pop', bei: 'Glückwunsch', ton: false },
          { id: 'q5', typ: 'pop', bei: '6.000', von: 0.4, ton: 'kasse' },
        ],
      },
      {
        kapitel: 'DEUTSCHLAND-CHECK',
        text: 'Moment. *Deutschland-Check*. Im *Winter* stinkt nichts, die *Hälfte* kündigt. Dann *Steuern*, *Krankenkasse* und *Versicherung*. Übers Jahr bleiben knapp *3.000 Euro* im Monat.',
        zoom: 1.04,
        bild: () => `<rect width="1080" height="1450" fill="#e9dccb"/>${Z.blockD(60, 220, 960, 1020, { zeilen: 11, oben: 80 })}${Z.deutschlandband(540, 110, 'DEUTSCHLAND-CHECK')}
${text(200, 360, '6.000 € im Monat', { gross: 56, farbe: '#9a938a' })}
${z('c0', `<line x1="190" y1="342" x2="660" y2="342" stroke="#e23d4d" stroke-width="10" stroke-linecap="round"/>`)}
${z('c1', `${text(200, 445, '7 Mon. × 6.000 = 42.000 €', { gross: 50 })}`)}
${z('c2', `${text(200, 525, '5 Mon. × 3.000 = 15.000 €', { gross: 50 })}${Z.etikett(690, 590, 'WINTER: HÄLFTE KÜNDIGT', { gross: 26, farbe: '#9fd3f0' })}`)}
${z('c3', `${text(200, 670, '− 12.000 €', { gross: 54, farbe: '#e23d4d' })}${Z.etikett(700, 652, 'STEUERN', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c4', `${text(200, 750, '− 9.000 €', { gross: 54, farbe: '#e23d4d' })}${Z.etikett(720, 732, 'KRANKENKASSE', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c5', `${text(200, 830, '− 400 €', { gross: 54, farbe: '#e23d4d' })}${Z.etikett(720, 812, 'VERSICHERUNG', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c6', `<line x1="190" y1="880" x2="960" y2="880" stroke="${K}" stroke-width="8"/><text x="540" y="1020" text-anchor="middle" font-family="Inter" font-weight="900" font-size="130" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">≈ 2.970 €</text>${text(540, 1090, 'IM MONAT, ÜBERS JAHR', { gross: 38, anker: 'middle', farbe: '#5b544c' })}${text(540, 1160, 'GROB GESCHÄTZT · KEINE STEUERBERATUNG', { gross: 26, anker: 'middle', farbe: '#9a938a', gewicht: 800 })}`)}
${Z.rotstift(930, 700, 1, 30, 'p11', true)}
${Z.figurD('macherin', { x: 120, y: 1680, s: 0.6, blick: 1, mund: 'skeptisch', brauen: 'boese', nurOben: true })}`,
        anim: [
          { id: 'p11', typ: 'pop', bei: 'Moment', ton: 'scratch' }, { id: 'c0', typ: 'zeige', bei: 'Moment' },
          { id: 'c1', typ: 'pop', bei: 'Winter', von: 0.8, ton: 'kritzel' }, { id: 'c2', typ: 'pop', bei: 'Hälfte', von: 0.8, ton: 'fehler', lautstaerke: 0.25 },
          { id: 'c3', typ: 'pop', bei: 'Steuern', von: 0.8, ton: 'kritzel' }, { id: 'c4', typ: 'pop', bei: 'Krankenkasse', von: 0.8, ton: 'kritzel' },
          { id: 'c5', typ: 'pop', bei: 'Versicherung', von: 0.8, ton: 'kritzel' },
          { id: 'c6', typ: 'pop', bei: '3.000', von: 0.5, ton: 'ding' },
        ],
      },
      {
        kapitel: 'DAS URTEIL',
        text: 'Mein Urteil: *Goldgrube*. Ekliger Job, aber Müll hört *nie* auf. Nur deine eigene Tonne riecht immer noch nach *Fisch*.',
        zoomPunkt: [540, 700], zoom: 1.06,
        bild: () => `${garten({ horizont: 520, seed: 91, abend: true })}
${Z.tonneD(700, 1340, 1.15, { art: 'bio', offen: true, dreckig: true, gesicht: 'eklig', etikett: 'BIO' })}
${Z.fischD(700, 740, 0.8, -30)}
${Z.fliegeD(560, 640, 1.2)}${Z.fliegeD(840, 600, 1, false)}
${Z.stinkD(600, 760, 1.2, { id: 'st12', versteckt: true })}${Z.stinkD(820, 780, 1, { id: 'st12b', versteckt: true })}
${Z.figurD('macherin', { x: 230, y: 1430, s: 0.8, pose: 'nase', blick: 1, mund: 'eklig', brauen: 'besorgt' })}
${Z.stempel(540, 300, 'GOLDGRUBE', { id: 'st', versteckt: true, farbe: '#1f9d55', gross: 104 })}
${Z.etikett(330, 520, 'EKLIGER JOB', { id: 'e12a', versteckt: true, gross: 36, farbe: '#9fd3f0' })}
${Z.etikett(760, 520, 'MÜLL HÖRT NIE AUF ↻', { id: 'e12b', versteckt: true, gross: 36, farbe: '#ffd23f' })}`,
        anim: [
          { id: 'st', typ: 'pop', bei: 'Goldgrube', von: 2.2, ton: 'stempel' },
          { id: 'e12a', typ: 'pop', bei: 'Ekliger' }, { id: 'e12b', typ: 'pop', bei: 'nie' },
          { id: 'st12', typ: 'blende', bei: 'Fisch', dauer: 0.4, ton: 'fliegen' }, { id: 'st12b', typ: 'blende', bei: 'Fisch', dauer: 0.4, ton: 'boing' },
        ],
      },
    ],
  };
};
