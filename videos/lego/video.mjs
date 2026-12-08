// Folge 7: Lego sortieren und verkaufen. Skript: skript.md
// Vollbild (Vorlage: videos/weihnachtsmann/video.mjs): Untertitel oben (y 250–550), Motive zwischen y 560 und 1600.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;

  const ROT = '#e23d4d', BLAU = '#3b6fd6', GELB = '#ffd23f', GRUEN = '#5fb84a';
  const KIM = Z.FIGUREN2.macherin;
  const KIM_NACHT = { ...KIM, shirt: '#9cc3f0', shirtS: '#7fa8d8', shirtL: '#bcd8f6', hose: '#9cc3f0', hoseS: '#7fa8d8', hoseL: '#bcd8f6', schuh: KIM.haut, schuhAkzent: KIM.hautS, tasche: false };

  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  const nachtSchleier = (o = 0.35) => `<rect width="1080" height="1920" fill="#141a3a" opacity="${o}"/>`;
  // Küche von der Seite: Fliesen, Boden
  const kueche = () => `${voll('#f3e3c8')}
${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${760 + i * 100}" x2="1080" y2="${760 + i * 100}" stroke="#e6d2b2" stroke-width="4"/>`).join('')}
<rect x="0" y="1660" width="1080" height="260" fill="#b9875a"/><line x1="0" y1="1660" x2="1080" y2="1660" stroke="${K}" stroke-width="6"/>`;
  const tischVorne = (y = 1400) => `<rect x="120" y="${y + 40}" width="40" height="${1700 - y}" fill="#8a5a3a" stroke="${K}" stroke-width="5"/><rect x="920" y="${y + 40}" width="40" height="${1700 - y}" fill="#8a5a3a" stroke="${K}" stroke-width="5"/>
<rect x="60" y="${y}" width="960" height="56" rx="10" fill="#c98f5a" stroke="${K}" stroke-width="6"/>`;
  // Fliegende Steine zwischen Karton-Öffnung und Haufen
  const lawine = (id) => `<g id="${id}">${[[560, 1060, ROT, 20], [520, 1130, GELB, -30], [590, 1180, BLAU, 50], [500, 1220, GRUEN, 10], [560, 1270, '#f6f6f6', -40], [470, 1300, ROT, 70], [610, 1080, '#ff8a2a', -15]]
    .map(([x, y, f, r]) => Z.legoSteinD(x, y, { s: 0.6, farbe: f, breite: r > 0 ? 2 : 4, rot: r })).join('')}</g>`;
  // Bild 0 und Schlussbild: Tisch, kippender Karton, Steinlawine
  const tischBild = ({ person = true, id = '0' } = {}) => `${kueche()}
${person ? Z.figurD('nachbar', { x: 850, y: 1780, s: 1.15, pose: [[95, -10], [10, 8]], mund: 'lachen', brauen: 'hoch', blick: -1 }) : ''}
${tischVorne(1400)}
${Z.legoHaufenD(400, 1340, { w: 560, h: 170, n: 70, s: 0.62 })}
<g id="kt${id}">${Z.kartonD(720, 1260, { s: 1.05, rot: -32, text: 'LEGO 20 €' })}</g>
${lawine(`lw${id}`)}`;

  // Rahmen mit Bild darin
  const rahmen = (x, y, w, h, inhalt, label) => {
    const c = Z.uid ? Z.uid('rm') : `rm${x}${y}`;
    return `<rect x="${x - 20}" y="${y - 20}" width="${w + 40}" height="${h + 40}" rx="10" fill="#a8743f" stroke="${K}" stroke-width="6"/>
<clipPath id="${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${c})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfe6f6"/>${inhalt}</g>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${K}" stroke-width="4"/>${Z.etikett(x + w / 2, y + h + 70, label, { gross: 44, farbe: '#ffc83d' })}`;
  };

  // Handy
  const handyHand = (inhalt) => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600 })}`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const rechnungsHandy = (inhalt) => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('RECHNUNG', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>${inhalt}`)}`;
  const checkHandy = (inhalt) => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('DEUTSCHLAND-CHECK', '#2d2a3e')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -200, '1.000 € Umsatz', { gross: 34, farbe: '#9a938a' })}${inhalt}`)}`;
  const CHECK = [['− 400 € Einkauf', 'c1'], ['− 60 € Gebühren', 'c2'], ['− 160 € Steuern', 'c3']];
  const checkZeilen = (an) => CHECK.map(([t, id], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -120 + i * 70, t, { gross: 36, farbe: '#e23d4d' }))).join('')
    + (an ? (x) => x : (x) => z('c4', x))(`<rect x="-150" y="68" width="300" height="52" rx="12" fill="#fff1d6" stroke="#e0a21a" stroke-width="3"/>${text(0, 104, 'Gewerbe anmelden!', { gross: 28, farbe: '#b86e00' })}`);

  // Siebturm: drei Siebe übereinander
  const SIEB_Y = [820, 1080, 1340];
  const siebInhalt = [
    () => Z.legoHaufenD(0, -30, { w: 360, h: 70, n: 12, s: 0.75 }),
    () => Z.legoHaufenD(0, -20, { w: 380, h: 60, n: 20, s: 0.5 }),
    () => Z.legoHaufenD(0, -14, { w: 380, h: 50, n: 34, s: 0.32 }),
  ];
  const siebturm = ({ gefuellt = [false, false, false], ids = [] } = {}) => [2, 1, 0].map((i) => {
    const s = Z.siebD(470, SIEB_Y[i], { s: 0.9, inhalt: gefuellt[i] ? siebInhalt[i]() : '' });
    return ids[i] ? z(ids[i], s) : s;
  }).join('');

  // Barfuß von der Seite. Ursprung = Sohle Mitte.
  const fuss = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-80" y="-900" width="150" height="560" rx="20" fill="#9cc3f0" stroke="${K}" stroke-width="6"/>
<path d="M-60 -360 L-60 -130 C-110 -110 -130 -40 -110 0 L170 0 C220 0 226 -52 186 -70 L50 -120 L50 -360 Z" fill="${KIM.haut}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
${[[188, -44, 22], [150, -62, 18], [116, -74, 16], [84, -82, 14], [56, -88, 12]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${KIM.haut}" stroke="${K}" stroke-width="4"/>`).join('')}
<path d="M-40 -200 q20 10 40 0" stroke="${KIM.hautS}" stroke-width="5" fill="none"/>
<rect x="-90" y="-380" width="170" height="40" rx="16" fill="#7fa8d8" stroke="${K}" stroke-width="5"/></g>`;
  const dielen = () => `${voll('#a37552')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${560 + i * 150}" x2="1080" y2="${560 + i * 150}" stroke="#86593b" stroke-width="6"/><line x1="${(i * 370) % 1080}" y1="${560 + i * 150}" x2="${(i * 370) % 1080}" y2="${710 + i * 150}" stroke="#86593b" stroke-width="6"/>`).join('')}`;

  // Kartons im Flur
  const PIN = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0 C-30 -40 -32 -54 -32 -66 A32 32 0 1 1 32 -66 C32 -54 30 -40 0 0 Z" fill="#e23d4d" stroke="${K}" stroke-width="4"/><circle cx="0" cy="-66" r="12" fill="#fff"/></g>`;
  const PINS = [[140, 460], [330, 430], [620, 470], [860, 450], [250, 760], [470, 740], [700, 780], [950, 760], [130, 1060], [380, 1070], [640, 1040], [880, 1080]];

  return {
    layout: 'vollbild',
    tempo: 1.15,
    titelbild: {
      zeile1: 'Lego sortieren',
      zeile2: '1.000 € im Monat?',
      strich: '1.000 €',
      gross1: 96, gross2: 80,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${tischBild({ id: 't' })}
${Z.minifigD(200, 1330, { s: 0.55, torso: '#f6f6f6', beine: '#f6f6f6', hut: 'helm', logo: true, rot: -12 })}
${Z.deutschlandband(540, 1620, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DIE KISTE ----------
      {
        kapitel: 'DIE KISTE', hook: true,
        text: 'Dein *Nachbar* kippt *Lego* auf den Tisch.',
        zoomPunkt: [560, 1200],
        bild: () => tischBild(),
        toene: [{ name: 'lego', bei: 0 }],
        anim: [
          { id: 'lw0', typ: 'schieb', bei: 0, y: 90, x: -40, dauer: 2.2, ease: 'power1.in' },
          { id: 'kt0', typ: 'wackel', bei: 0, dauer: 2.2, grad: 2 },
        ],
      },
      {
        text: '*Fünf Kilo*. *20 Euro*, alles zusammen.', preis: '20 €', preisBei: '20',
        bild: () => `${voll('#f3e3c8')}${Z.waageD(540, 1520, { s: 1.6, text: '5,0 kg', inhalt: Z.legoHaufenD(0, -150, { w: 420, h: 170, n: 55, s: 0.55 }) })}
${Z.geldscheinD(780, 780, '20 €', { s: 1.2, rot: -10, id: 'g2', versteckt: true })}`,
        anim: [{ id: 'g2', typ: 'pop', bei: '20', ton: 'kasse' }],
      },
      {
        text: 'Sein *Sohn* ist *30*.',
        bild: () => `${voll('#efe2cf')}
${rahmen(90, 700, 400, 520, `${Z.kindD(290, 1300, { s: 1.0, haar: '#c9893a', frisur: 'kurz', shirt: GELB, mund: 'lachen' })}${Z.legoSteinD(180, 1180, { s: 0.9, farbe: ROT })}`, '1996')}
${rahmen(590, 700, 400, 520, Z.figurD('beamter', { x: 790, y: 1560, s: 1.0, mund: 'flach' }), 'HEUTE')}`,
      },
      {
        text: '*Du* zahlst.',
        bild: () => `${voll('#f3e3c8')}${Z.armD(560, 780, { rot: 180, s: 1.4, o: 'nachbar', lang: 700 })}
${Z.armD(520, 1330, { s: 1.5, lang: 800 })}
${Z.geldscheinD(540, 1150, '20 €', { s: 1.7, rot: -6, id: 'g4' })}`,
        anim: [{ id: 'g4', typ: 'schieb', bei: 'zahlst', y: -120, dauer: 0.5 }],
      },
      // ---------- 02 DAS CHAOS ----------
      {
        kapitel: 'DAS CHAOS',
        text: 'Zu Hause: *5.000 Steine*.',
        bild: () => `${voll('#e9d6b8')}${Z.legoHaufenD(540, 1300, { w: 1200, h: 760, n: 300, s: 0.85, r: Z.zufall(23) })}
${Z.etikett(540, 700, '5.000 STEINE', { gross: 56, farbe: '#ffc83d', id: 'e5', versteckt: true })}`,
        anim: [{ id: 'e5', typ: 'pop', bei: '5.000' }],
      },
      {
        text: 'Per Hand *sortieren*? *Drei Abende*.',
        bild: () => `${kueche()}${nachtSchleier(0.25)}
${Z.figurD('macherin', { x: 540, y: 1760, s: 1.1, pose: 'ratlos', mund: 'skeptisch', brauen: 'hoch' })}
${tischVorne(1420)}${Z.legoHaufenD(540, 1370, { w: 760, h: 150, n: 90, s: 0.55 })}
${z('m6', [160, 540, 920].map((x) => Z.mondD(x, 680, 46)).join('') + Z.etikett(540, 820, '3 ABENDE', { gross: 46, farbe: '#fff' }))}`,
        anim: [{ id: 'm6', typ: 'pop', bei: 'Abende' }],
      },
      {
        text: '*Trick*: drei *Küchensiebe* übereinander.',
        bild: () => `${voll('#e3eef6')}${siebturm({ ids: ['s7a', 's7b', 's7c'] })}`,
        anim: [
          { id: 's7c', typ: 'pop', bei: 'drei' },
          { id: 's7b', typ: 'pop', bei: 'Küchensiebe' },
          { id: 's7a', typ: 'pop', bei: 'übereinander' },
        ],
      },
      {
        text: 'Einmal *schütteln*.',
        bild: () => `${voll('#e3eef6')}<g id="t8">${siebturm({ gefuellt: [true, false, false] })}</g>
${[[170, 700, ROT, 30], [860, 720, BLAU, -20], [140, 1000, GELB, 60], [900, 1250, GRUEN, -50], [200, 1500, '#ff8a2a', 20]].map(([x, y, f, r]) => Z.legoSteinD(x, y, { s: 0.55, farbe: f, rot: r })).join('')}`,
        anim: [{ id: 't8', typ: 'wackel', bei: 'schütteln', dauer: 1.2, grad: 3 }],
      },
      {
        text: 'Oben die *großen*, unten die *kleinen*.',
        bild: () => `${voll('#e3eef6')}${siebturm({ gefuellt: [true, true, true] })}
${Z.etikett(140, 860, 'GROSS', { gross: 36, farbe: '#ffc83d', id: 'e9a', versteckt: true })}
${Z.etikett(140, 1120, 'MITTEL', { gross: 36, farbe: '#fff' })}
${Z.etikett(140, 1380, 'KLEIN', { gross: 36, farbe: '#ffc83d', id: 'e9c', versteckt: true })}`,
        anim: [
          { id: 'e9a', typ: 'pop', bei: 'großen' },
          { id: 'e9c', typ: 'pop', bei: 'kleinen' },
        ],
      },
      {
        text: '*Zwanzig Minuten* statt *drei Abende*.',
        bild: () => `${voll('#e3eef6')}${Z.stoppuhr(540, 1020, '20 MIN', { s: 2.2 })}
<g id="x10" style="visibility:hidden">${text(540, 1520, '3 ABENDE', { gross: 80, farbe: '#9a938a' })}<line x1="330" y1="1494" x2="750" y2="1494" stroke="#e23d4d" stroke-width="14" stroke-linecap="round"/></g>`,
        anim: [{ id: 'x10', typ: 'pop', bei: 'Abende' }],
      },
      // ---------- 03 DIE FIGUREN ----------
      {
        kapitel: 'DIE FIGUREN',
        text: 'Im obersten Sieb: *40 Figuren*.',
        bild: () => `${voll('#e3eef6')}${Z.siebD(420, 1250, { s: 1.75, inhalt: `${Z.legoHaufenD(0, -10, { w: 420, h: 60, n: 20, s: 0.5 })}
${[[-170, -6, ROT, 'haare', -14], [-80, 10, '#f6f6f6', 'helm', 8], [10, -4, '#9aa0ad', 'ritter', -6], [100, 8, BLAU, 'pirat', 12], [180, -2, GRUEN, 'haare', -10], [-120, 30, GELB, null, 4], [60, 34, '#ff8a2a', 'helm', -12]]
    .map(([x, y, t, h, r]) => Z.minifigD(x, y + 40, { s: 0.36, torso: t, hut: h, rot: r })).join('')}` })}
${Z.etikett(540, 700, '40 FIGUREN', { gross: 56, farbe: '#ffc83d', id: 'e11', versteckt: true })}`,
        anim: [{ id: 'e11', typ: 'pop', bei: 'Figuren' }],
      },
      {
        text: 'Ein *Astronaut*, ein *Ritter*, ein *Pirat*.',
        bild: () => `${voll('#e3eef6')}
${Z.minifigD(220, 1500, { s: 1.15, torso: '#f6f6f6', beine: '#f6f6f6', hut: 'helm', logo: true, id: 'f12a', versteckt: true })}
${Z.minifigD(540, 1500, { s: 1.15, torso: '#9aa0ad', beine: '#6d7280', hut: 'ritter', id: 'f12b', versteckt: true })}
${Z.minifigD(860, 1500, { s: 1.15, torso: ROT, hut: 'pirat', id: 'f12c', versteckt: true })}`,
        anim: [
          { id: 'f12a', typ: 'pop', bei: 'Astronaut' },
          { id: 'f12b', typ: 'pop', bei: 'Ritter' },
          { id: 'f12c', typ: 'pop', bei: 'Pirat' },
        ],
      },
      {
        text: 'Du suchst sie *online*.',
        bild: () => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('SUCHE', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
<rect x="-166" y="-262" width="332" height="60" rx="30" fill="#fff" stroke="#c9c9d2" stroke-width="3"/>${text(-140, -222, 'lego astronaut 1979', { gross: 24, gewicht: 700, anker: 'start', farbe: '#5b544c' })}
${[['Astronaut weiß', '15 €', '#f6f6f6', 'helm'], ['Ritter grau', '6 €', '#9aa0ad', 'ritter'], ['Pirat Augenklappe', '8 €', ROT, 'pirat']].map(([t, p, f, h], i) => z(`r13${i}`, `<rect x="-166" y="${-180 + i * 150}" width="332" height="130" rx="16" fill="#fff" stroke="#e0dbd2" stroke-width="3"/>
${Z.minifigD(-116, -66 + i * 150, { s: 0.26, torso: f, beine: f === '#f6f6f6' ? f : '#2d2a3e', hut: h, logo: h === 'helm' })}${text(-70, -126 + i * 150, t, { gross: 24, gewicht: 800, anker: 'start' })}${text(-70, -80 + i * 150, p, { gross: 40, farbe: '#1f9d55', anker: 'start' })}`)).join('')}`)}`,
        anim: [0, 1, 2].map((i) => ({ id: `r13${i}`, typ: 'pop', bei: 0.2 + i * 0.25, ton: i === 0 ? 'handy' : false })),
      },
      {
        text: 'Der *Astronaut* allein bringt *15 Euro*.',
        bild: () => `${voll('#1d2550')}${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 263) % 1080}" cy="${600 + ((i * 397) % 1250)}" r="${2 + (i % 3) * 2}" fill="#fff" opacity=".8"/>`).join('')}
${Z.minifigD(440, 1640, { s: 2.2, torso: '#f6f6f6', beine: '#f6f6f6', hut: 'helm', logo: true, rot: -4 })}
${Z.knall(820, 820, '15 €', { w: 340, h: 220, gross: 96, id: 'p14', versteckt: true })}`,
        anim: [{ id: 'p14', typ: 'pop', bei: '15', ton: 'kasse' }],
      },
      // ---------- 04 DIE KILOWARE ----------
      {
        kapitel: 'DIE KILOWARE',
        text: 'Der *Rest* geht als *Kiloware* raus.',
        bild: () => `${voll('#f3e3c8')}${Z.waageD(540, 1520, { s: 1.6, text: '4,0 kg', inhalt: Z.legoHaufenD(0, -150, { w: 420, h: 170, n: 55, s: 0.5, r: Z.zufall(9) }) })}
${Z.etikett(540, 720, 'KILOWARE', { gross: 60, farbe: '#ffc83d', id: 'e15', versteckt: true })}`,
        anim: [{ id: 'e15', typ: 'pop', bei: 'Kiloware' }],
      },
      {
        text: 'Nach *Farben*, in *Gefrierbeuteln*.',
        bild: () => `${voll('#f3e3c8')}${[ROT, BLAU, GELB, GRUEN, '#f6f6f6', '#2d2a3e'].map((f, i) => z(`b16${i}`, Z.beutelD(220 + (i % 3) * 320, 1080 + Math.floor(i / 3) * 420, { s: 1.0, farbe: f, rot: [-6, 4, -3, 5, -4, 6][i], r: Z.zufall(i + 3) }))).join('')}`,
        anim: [0, 1, 2, 3, 4, 5].map((i) => ({ id: `b16${i}`, typ: 'pop', bei: 0.1 + i * 0.22 })),
      },
      {
        text: '*25 Euro* pro *Kilo*.',
        bild: () => `${voll('#f3e3c8')}${Z.waageD(540, 1540, { s: 1.6, text: '1,0 kg', inhalt: Z.beutelD(0, -120, { s: 1.1, farbe: BLAU }) })}
${Z.knall(540, 760, '25 € / KILO', { w: 600, h: 240, gross: 74, id: 'p17', versteckt: true })}`,
        anim: [{ id: 'p17', typ: 'pop', bei: '25', ton: 'kasse' }],
      },
      {
        text: 'Aus *20 Euro* werden *180*.', preis: '180 €', preisBei: '180',
        bild: () => `${voll('#e8f1f7')}${Z.geldscheinD(230, 1060, '20 €', { s: 1.0, rot: -8 })}
<path d="M380 1060 L600 1060" stroke="${K}" stroke-width="16" stroke-linecap="round"/><path d="M570 1020 L620 1060 L570 1100" stroke="${K}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<g id="g18" style="visibility:hidden">${[[800, 1180, -10, '50 €'], [830, 1110, 6, '50 €'], [790, 1040, -4, '50 €'], [820, 970, 10, '20 €'], [800, 900, -6, '10 €']].map(([x, y, r, w]) => Z.geldscheinD(x, y, w, { s: 0.95, rot: r })).join('')}
${text(810, 1400, '180 €', { gross: 110, farbe: '#1f9d55' })}</g>`,
        anim: [{ id: 'g18', typ: 'pop', bei: '180', ton: 'kasse' }],
      },
      // ---------- 05 DIE KISTEN ----------
      {
        kapitel: 'DIE KISTEN',
        text: '*Zettel* im Hausflur: „Kaufe *Lego*.“',
        bild: () => `${voll('#e6e1d6')}<rect x="110" y="640" width="860" height="960" rx="20" fill="#c49a6c" stroke="${K}" stroke-width="8"/>
${Z.zettelD(270, 790, 'SUCHE|KATZE', { s: 1, rot: -6 })}${Z.zettelD(820, 800, 'HOFFEST|SA 14 UHR', { s: 1, rot: 5 })}${Z.zettelD(800, 1440, 'VERKAUFE|SOFA', { s: 1, rot: -4 })}
${Z.zettelD(520, 1180, 'KAUFE|LEGO!', { s: 2.3, rot: 3, id: 'z19', versteckt: true })}`,
        anim: [{ id: 'z19', typ: 'pop', bei: 'Zettel', ton: 'kritzel' }],
      },
      {
        text: 'Eine Woche später: *zwölf Kisten*.',
        bild: () => `${voll('#eee8dc')}<g transform="translate(0 330)">${Z.karteD({})}${PINS.map(([x, y], i) => z(`p20${i}`, PIN(x, y))).join('')}</g>
${Z.etikett(540, 700, '12 KISTEN', { gross: 56, farbe: '#ffc83d', id: 'e20', versteckt: true })}`,
        anim: [...PINS.map((_, i) => ({ id: `p20${i}`, typ: 'pop', bei: 0.1 + i * 0.12, ton: i % 3 === 0 ? 'pop' : false })), { id: 'e20', typ: 'pop', bei: 'Kisten', ton: false }],
      },
      {
        text: 'Dein *Flur* sieht aus wie eine *Baustelle*.',
        bild: () => `${voll('#e6e1d6')}<rect x="0" y="1560" width="1080" height="360" fill="#9a7a5c"/><line x1="0" y1="1560" x2="1080" y2="1560" stroke="${K}" stroke-width="6"/>
<rect x="420" y="760" width="240" height="800" fill="#b07a4a" stroke="${K}" stroke-width="6"/><circle cx="620" cy="1180" r="12" fill="#ffc83d" stroke="${K}" stroke-width="3"/>
${Z.figurD('macherin', { x: 540, y: 1620, s: 0.62, pose: 'ratlos', mund: 'oh', brauen: 'hoch' })}
${[[150, 1620, 0], [330, 1640, 3], [760, 1640, -2], [940, 1620, 2], [160, 1390, -3], [930, 1390, 4], [170, 1160, 2], [920, 1160, -5], [270, 960, -8], [830, 960, 6], [240, 1400, 0], [820, 1420, -2]]
    .map(([x, y, r]) => Z.kartonD(x, y, { s: 0.62, offen: false, rot: r, text: 'LEGO' })).join('')}`,
      },
      {
        text: '*Kiste* rein, *schütteln*, *Beutel* zu.',
        bild: () => `${voll('#e3eef6')}
${Z.kartonD(240, 860, { s: 0.75, text: 'LEGO', rot: -6, id: 'ki22', versteckt: true })}
${Z.beutelD(860, 880, { s: 0.9, farbe: GELB, rot: 6, id: 'bu22', versteckt: true })}
<g id="sb22">${Z.siebD(470, 1250, { s: 1.4, inhalt: Z.legoHaufenD(0, -30, { w: 520, h: 90, n: 30, s: 0.6 }) })}
${Z.armD(140, 1270, { rot: 25, s: 1.2, lang: 900 })}${Z.armD(1000, 1240, { rot: -25, s: 1.2, lang: 900 })}</g>`,
        anim: [
          { id: 'ki22', typ: 'pop', bei: 'Kiste' },
          { id: 'sb22', typ: 'wackel', bei: 'schütteln', dauer: 0.8, grad: 2 },
          { id: 'bu22', typ: 'pop', bei: 'Beutel' },
        ],
      },
      {
        text: 'Im Monat: *40 Kilo*.',
        bild: () => `${voll('#f3e3c8')}${[ROT, BLAU, GELB, GRUEN, '#f6f6f6', '#2d2a3e', '#ff8a2a', '#9aa0ad'].map((f, i) => Z.beutelD(180 + (i % 4) * 240, 900 + Math.floor(i / 4) * 300, { s: 0.75, farbe: f, rot: (i % 2 ? 5 : -5), r: Z.zufall(i + 11) })).join('')}
${Z.balkenD(140, 1480, 800, 40, 40, { text: '40 KG' })}`,
      },
      // ---------- 06 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG',
        text: '*Einkauf 10 Euro* pro Kilo, *Verkauf 25*.',
        bild: () => rechnungsHandy(`${z('r24a', `${text(-160, -170, 'Einkauf', { gross: 34, anker: 'start', gewicht: 700 })}${text(160, -170, '10 €/kg', { gross: 40, anker: 'end', farbe: '#e23d4d' })}`)}
${z('r24b', `${text(-160, -90, 'Verkauf', { gross: 34, anker: 'start', gewicht: 700 })}${text(160, -90, '25 €/kg', { gross: 40, anker: 'end', farbe: '#1f9d55' })}`)}`),
        anim: [{ id: 'r24a', typ: 'pop', bei: 'Einkauf' }, { id: 'r24b', typ: 'pop', bei: 'Verkauf' }],
      },
      {
        text: 'Das sind *1.000 Euro Umsatz* im Monat.', preis: '1.000 €', preisBei: '1.000',
        bild: () => `${rechnungsHandy(`${text(0, -150, '40 kg × 25 €', { gross: 50 })}<line x1="-150" y1="-110" x2="150" y2="-110" stroke="${K}" stroke-width="5"/>
<g id="r25" style="visibility:hidden">${text(0, -10, '= 1.000 €', { gross: 70, farbe: '#1f9d55' })}${text(0, 50, 'Umsatz im Monat', { gross: 28, gewicht: 700, farbe: '#5b544c' })}</g>`)}
${z('geld25', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [
          { id: 'r25', typ: 'pop', bei: '1.000', ton: 'kasse' },
          { id: 'geld25', typ: 'pop', bei: 'Umsatz' },
        ],
      },
      {
        text: '*Deutschland-Check*: *Einkauf*, *Gebühren*, *Steuern*, *Gewerbe*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Einkauf', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Gebühren', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Steuern', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Gewerbe', ton: 'kritzel' },
        ],
      },
      {
        text: 'Bleiben *grob 380 Euro* im Monat.', preis: '≈380 €', preisBei: '380',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="150" x2="150" y2="150" stroke="${K}" stroke-width="5"/>
<g id="r27" style="visibility:hidden">${text(0, 230, '≈ 380 €', { gross: 76, farbe: '#e0531a' })}${text(0, 272, 'im Monat', { gross: 26, gewicht: 700, farbe: '#5b544c' })}${text(0, 306, 'GROB GESCHÄTZT', { gross: 22, gewicht: 800, farbe: '#9a938a' })}</g>`)}
${Z.stempel(560, 1680, 'GEHT SO', { gross: 90, farbe: '#e0a21a', rot: -10, id: 'st27', versteckt: true })}`,
        anim: [
          { id: 'r27', typ: 'pop', bei: '380' },
          { id: 'st27', typ: 'pop', bei: 'Monat', von: 2, ton: 'stempel' },
        ],
      },
      // ---------- 07 AUA ----------
      {
        kapitel: 'AUA',
        text: 'Nachts gehst du *barfuß* in die *Küche*.',
        bild: () => `${kueche()}<rect x="700" y="640" width="260" height="320" rx="10" fill="#25305e" stroke="${K}" stroke-width="6"/>${Z.mondD(830, 760, 50)}
<line x1="830" y1="640" x2="830" y2="960" stroke="${K}" stroke-width="6"/><line x1="700" y1="800" x2="960" y2="800" stroke="${K}" stroke-width="6"/>
${Z.figurD(KIM_NACHT, { x: 470, y: 1740, s: 1.05, mund: 'flach', brauen: 'normal' })}
${nachtSchleier(0.45)}`,
      },
      {
        text: 'Ein *Stein* liegt auf dem *Boden*.',
        bild: () => `${dielen()}${nachtSchleier(0.3)}
${Z.legoSteinD(560, 1420, { s: 3.2, farbe: ROT })}
<g id="f29">${fuss(420, 900, 1.1)}</g>`,
        anim: [{ id: 'f29', typ: 'schieb', bei: 'Boden', y: 150, dauer: 0.6 }],
      },
      {
        text: '*Aua*.',
        zoom: 1.12, zoomPunkt: [540, 1200],
        bild: () => `${dielen()}${nachtSchleier(0.3)}
${Z.legoSteinD(560, 1420, { s: 3.2, farbe: ROT })}
<g id="f30">${fuss(420, 1300, 1.1)}</g>
${Z.knall(560, 760, 'AUA!', { w: 600, h: 340, gross: 140, id: 'a30', versteckt: true })}`,
        anim: [
          { id: 'a30', typ: 'pop', bei: 'Aua', ton: 'fehler' },
          { id: 'f30', typ: 'wackel', bei: 'Aua', dauer: 0.8, grad: 3 },
        ],
      },
      {
        text: 'Du *stößt* an den *Tisch*.',
        bild: () => `${kueche()}
<g transform="rotate(-10 380 1500)">${Z.figurD(KIM_NACHT, { x: 380, y: 1640, s: 1.0, pose: 'hoch', mund: 'oh', brauen: 'hoch' })}</g>
<path d="M240 1680 q20 -30 40 0 M300 1700 q20 -30 40 0" stroke="${K}" stroke-width="6" fill="none"/>
<g id="t31">${tischVorne(1400).replace(/x="60"/, 'x="520"').replace(/width="960"/, 'width="500"').replace(/x="120"/, 'x="560"')}${Z.kartonD(760, 1400, { s: 0.85, text: 'LEGO' })}</g>
${Z.knall(860, 900, 'BONK!', { w: 340, h: 190, gross: 64, id: 'b31', versteckt: true })}
${nachtSchleier(0.35)}`,
        anim: [
          { id: 'b31', typ: 'pop', bei: 'stößt', ton: 'boing' },
          { id: 't31', typ: 'wackel', bei: 'stößt', dauer: 1, grad: 2 },
        ],
      },
      {
        text: 'Die *Kiste* kippt.',
        toene: [{ name: 'lego', bei: 'Kiste' }],
        bild: () => `${tischBild({ person: false, id: '32' })}${nachtSchleier(0.3)}`,
        anim: [
          { id: 'lw32', typ: 'schieb', bei: 'Kiste', y: 90, x: -40, dauer: 1.6, ease: 'power1.in' },
          { id: 'kt32', typ: 'wackel', bei: 0, dauer: 1.6, grad: 2 },
        ],
      },
    ],
  };
};
