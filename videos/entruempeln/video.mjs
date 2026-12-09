// Folge 8: Entrümpeln mit Verschenk-Trick. Erste Duo-Folge. Skript: skript.md
// Vollbild (Vorlage: videos/lego/video.mjs): Untertitel oben (y 250–550), Motive zwischen y 560 und 1650.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;

  const TANTE = {
    haut: '#f1c4a3', hautS: '#d9a684', haar: '#cfc9c2', haarL: '#ece8e3', frisur: 'bob', brille: true, ohrring: '#ffffff',
    shirt: '#c06c84', shirtS: '#a5566e', shirtL: '#d98ea3', hose: '#6f6a64', hoseS: '#59554f', hoseL: '#8a857e', schuh: '#5a3a26', schuhAkzent: '#3e2818',
  };
  const ORANGE = '#e0843a', ORANGE_S = '#c46a26';

  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  // Wohnzimmer: Streifentapete, Parkett
  const zimmer = (tapete = '#efe0c4', streifen = '#e6d3b2') => `${voll(tapete)}
${Array.from({ length: 18 }, (_, i) => `<rect x="${i * 60 + 20}" y="0" width="16" height="1580" fill="${streifen}"/>`).join('')}
<rect x="0" y="1580" width="1080" height="340" fill="#b9875a"/>${Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${1630 + i * 55}" x2="1080" y2="${1630 + i * 55}" stroke="#a37552" stroke-width="4"/>`).join('')}
<line x1="0" y1="1580" x2="1080" y2="1580" stroke="${K}" stroke-width="6"/>`;

  // Oranger Blümchen-Sessel. Ursprung = Mitte unten. teil: 'ganz' | 'hinten' | 'vorne'
  const sessel = (x, y, s = 1, { teil = 'ganz', id, rot = 0 } = {}) => {
    const blumen = [[-90, -330], [0, -360], [90, -330], [-50, -260], [50, -260], [-110, -230], [110, -230]]
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="15" fill="#f6d365" stroke="${K}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="6" fill="#c0504d"/>`).join('');
    const hinten = `<ellipse cx="0" cy="4" rx="210" ry="18" fill="#000" opacity=".14"/>
<rect x="-160" y="-50" width="22" height="50" rx="4" fill="#6b4226" stroke="${K}" stroke-width="4"/><rect x="138" y="-50" width="22" height="50" rx="4" fill="#6b4226" stroke="${K}" stroke-width="4"/>
<path d="M-150 -170 C-165 -420 165 -420 150 -170 Z" fill="${ORANGE}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>${blumen}
<rect x="-170" y="-200" width="340" height="150" rx="34" fill="${ORANGE}" stroke="${K}" stroke-width="6"/>`;
    const vorne = `<rect x="-205" y="-270" width="72" height="220" rx="32" fill="${ORANGE}" stroke="${K}" stroke-width="6"/><rect x="133" y="-270" width="72" height="220" rx="32" fill="${ORANGE}" stroke="${K}" stroke-width="6"/>
<rect x="150" y="-262" width="38" height="200" rx="18" fill="${ORANGE_S}" opacity=".55"/><rect x="-188" y="-262" width="38" height="200" rx="18" fill="#fff" opacity=".18"/>`;
    const inhalt = teil === 'hinten' ? hinten : teil === 'vorne' ? vorne : hinten + vorne;
    return `<g${id ? ` id="${id}"` : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inhalt}</g></g>`;
  };
  // Eichenschrank. Ursprung = Mitte unten.
  const schrank = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-170" y="-640" width="340" height="630" rx="6" fill="#9a6a44" stroke="${K}" stroke-width="6"/><rect x="80" y="-636" width="86" height="622" fill="#83583a"/>
<rect x="-195" y="-690" width="390" height="56" rx="8" fill="#83583a" stroke="${K}" stroke-width="6"/>
<rect x="-145" y="-610" width="135" height="560" rx="6" fill="none" stroke="#6b4226" stroke-width="5"/><rect x="10" y="-610" width="135" height="560" rx="6" fill="none" stroke="#6b4226" stroke-width="5"/>
<circle cx="-24" cy="-330" r="10" fill="#ffc83d" stroke="${K}" stroke-width="3"/><circle cx="24" cy="-330" r="10" fill="#ffc83d" stroke="${K}" stroke-width="3"/>
<rect x="-160" y="-12" width="40" height="22" fill="#6b4226" stroke="${K}" stroke-width="4"/><rect x="120" y="-12" width="40" height="22" fill="#6b4226" stroke="${K}" stroke-width="4"/></g>`;
  const lampe = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-8" rx="70" ry="16" fill="#5b544c" stroke="${K}" stroke-width="5"/>
<rect x="-7" y="-600" width="14" height="592" fill="#8d8a84" stroke="${K}" stroke-width="4"/><path d="M-70 -600 L-100 -720 L100 -720 L70 -600 Z" fill="#f2d48f" stroke="${K}" stroke-width="6" stroke-linejoin="round"/></g>`;
  const kisten = (x, y, reihen, s = 0.55, seed = 0) => Array.from({ length: reihen }, (_, r) => [-1, 0, 1].slice(0, 3 - (r % 2)).map((c) =>
    Z.kartonD(x + c * 200 * s + (r % 2) * 100 * s, y - r * 260 * s, { s, offen: false, rot: ((r * 3 + c + seed) % 5) - 2, text: (r + c + seed) % 3 === 0 ? 'KÜCHE' : '' })).join('')).join('');
  const teppich = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-200" y="-90" width="400" height="90" rx="45" fill="#b83a4a" stroke="${K}" stroke-width="6"/>
${[-140, -70, 0, 70, 140].map((cx) => `<line x1="${cx}" y1="-86" x2="${cx}" y2="-4" stroke="#ffc83d" stroke-width="8"/>`).join('')}<circle cx="200" cy="-45" r="45" fill="#9c2e3d" stroke="${K}" stroke-width="6"/><circle cx="200" cy="-45" r="16" fill="none" stroke="#ffc83d" stroke-width="5"/></g>`;
  // Plattenhülle und Schallplatte
  const huelle = (x, y, s = 1, farbe = '#3b6fd6', rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><circle cx="40" cy="0" r="74" fill="#1d1d24" stroke="${K}" stroke-width="4"/>
<rect x="-80" y="-80" width="160" height="160" rx="6" fill="${farbe}" stroke="${K}" stroke-width="5"/><circle cx="-10" cy="-6" r="34" fill="#fff" opacity=".35"/><rect x="-60" y="40" width="80" height="12" rx="4" fill="#fff" opacity=".6"/></g>`;
  const platte = (x, y, s = 1, etikett = '#e23d4d') => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="160" fill="#1d1d24" stroke="${K}" stroke-width="6"/>
${[140, 120, 100, 80].map((r) => `<circle r="${r}" fill="none" stroke="#3a3a46" stroke-width="3"/>`).join('')}<path d="M-110 -80 A140 140 0 0 1 -20 -138" stroke="#fff" stroke-width="10" opacity=".25" fill="none" stroke-linecap="round"/>
<circle r="52" fill="${etikett}" stroke="${K}" stroke-width="4"/><circle r="8" fill="#1d1d24"/></g>`;
  const container = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="320" ry="24" fill="#000" opacity=".15"/>
<path d="M-320 -300 L320 -300 L250 0 L-250 0 Z" fill="#e0a21a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
${[-160, 0, 160].map((cx) => `<path d="M${cx} -296 L${cx * 0.8} -4" stroke="#c08612" stroke-width="14"/>`).join('')}<rect x="-330" y="-320" width="660" height="34" rx="8" fill="#c08612" stroke="${K}" stroke-width="5"/></g>`;
  const besen = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-7" y="-560" width="14" height="520" fill="#c98f5a" stroke="${K}" stroke-width="4"/>
<rect x="-90" y="-50" width="180" height="40" rx="8" fill="#5b544c" stroke="${K}" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<line x1="${-82 + i * 15}" y1="-10" x2="${-86 + i * 15.5}" y2="40" stroke="#d9b36b" stroke-width="6"/>`).join('')}</g>`;
  const herz = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-60 -10 -50 -60 -20 -60 C-5 -60 0 -45 0 -40 C0 -45 5 -60 20 -60 C50 -60 60 -10 0 30 Z" fill="#e23d4d" stroke="${K}" stroke-width="4"/>`;
  const glitzer = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill="#ffd23f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const check = (x, y, r = 26) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#5fd068" stroke="${K}" stroke-width="4"/><path d="M${-r * 0.42} 0 l${r * 0.3} ${r * 0.35} l${r * 0.55} ${-r * 0.62}" stroke="#fff" stroke-width="${r * 0.24}" fill="none" stroke-linecap="round"/></g>`;

  // Bild 0: volles Wohnzimmer der Tante
  const vollesZimmer = () => `${zimmer()}
${schrank(170, 1600, 1.0)}
${kisten(430, 1590, 4, 0.5, 1)}
${lampe(640, 1590, 1.0)}
${kisten(1000, 1590, 3, 0.45, 2)}
${sessel(840, 1640, 0.85)}`;

  // Handy in der Hand
  const handyHand = (inhalt, o = 'macherin') => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, o, aermel: o === 'kumpel' ? '#f4f4f6' : null })}`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const rechnungsHandy = (inhalt) => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('RECHNUNG', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>${inhalt}`)}`;
  const checkHandy = (inhalt) => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('DEUTSCHLAND-CHECK', '#2d2a3e')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -210, '1.000 € zu zweit', { gross: 32, farbe: '#9a938a' })}${inhalt}`)}`;
  const CHECK = [['÷ 2 = 500 € pro Kopf', 'c1', '#2d2a3e'], ['− 30 € Sprit, Säcke', 'c2', '#e23d4d'], ['− 140 € Steuern', 'c3', '#e23d4d']];
  const checkZeilen = (an) => CHECK.map(([t, id, f], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -130 + i * 66, t, { gross: 32, farbe: f }))).join('')
    + (an ? (x) => x : (x) => z('c4', x))(`<rect x="-150" y="50" width="300" height="52" rx="12" fill="#fff1d6" stroke="#e0a21a" stroke-width="3"/>${text(0, 86, 'Gewerbe anmelden!', { gross: 28, farbe: '#b86e00' })}`);

  return {
    layout: 'vollbild',
    tempo: 1.15,
    titelbild: {
      zeile1: 'Wohnung entrümpeln',
      zeile2: '1.000 € im Monat?',
      strich: '1.000 €',
      gross1: 90, gross2: 80,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${zimmer()}
${schrank(150, 1600, 0.9)}${kisten(1000, 1590, 3, 0.42, 2)}${sessel(560, 1640, 0.6)}
${Z.figurD('macherin', { x: 300, y: 1760, s: 0.95, pose: 'winken', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.figurD('kumpel', { x: 800, y: 1760, s: 0.95, pose: 'hueften', mund: 'lachen', blick: -1 })}
${Z.geldscheinD(560, 1120, '400 €', { s: 0.85, rot: -8 })}
${Z.deutschlandband(540, 1650, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DIE WOHNUNG ----------
      {
        kapitel: 'DIE WOHNUNG', hook: true, preis: '400 €', preisBei: '400',
        text: 'Deine *Tante* zieht ins Heim. *400 Euro*, wenn die Wohnung leer ist.',
        zoomPunkt: [540, 1150],
        toene: [{ name: 'sessel', bei: 0 }],
        bild: () => `${vollesZimmer()}
${Z.figurD(TANTE, { x: 330, y: 1730, s: 1.05, pose: [[10, 8], [95, -10]], mund: 'laecheln', brauen: 'hoch', blick: 1 })}
${Z.geldscheinD(690, 1130, '400 €', { s: 0.95, rot: -10, id: 'g1' })}`,
        anim: [{ id: 'g1', typ: 'wackel', bei: 0, dauer: 2.4, grad: 4 }],
      },
      {
        text: 'Voll bis unter die *Decke*.',
        bild: () => `${zimmer()}${kisten(200, 1590, 6, 0.55, 0)}${kisten(560, 1590, 6, 0.55, 1)}${kisten(910, 1590, 6, 0.55, 2)}`,
      },
      {
        text: '*80 Kisten*. Ein *Schrank* aus Eiche.',
        bild: () => `${zimmer()}${kisten(260, 1590, 4, 0.6, 0)}${schrank(800, 1600, 1.15)}
${Z.mengeD(270, 760, '×80', { id: 'm3', versteckt: true })}${Z.etikett(800, 700, 'EICHE, 90 KILO', { gross: 40, farbe: '#ffc83d', id: 'e3', versteckt: true })}`,
        anim: [{ id: 'm3', typ: 'pop', bei: '80' }, { id: 'e3', typ: 'pop', bei: 'Schrank' }],
      },
      {
        text: '*Übergabe* ist *Samstag*.',
        bild: () => `${voll('#e3eef6')}${Z.kalenderD(540, 1080, { titel: 'SAMSTAG', stempel: 'ÜBERGABE', s: 2.2 })}`,
      },
      // ---------- 02 DER SCHRANK ----------
      {
        kapitel: 'DER SCHRANK',
        text: 'Ein *Container* kostet *300 Euro*.',
        bild: () => `${voll('#dfe7ef')}<rect x="0" y="1500" width="1080" height="420" fill="#9aa0ad"/><line x1="0" y1="1500" x2="1080" y2="1500" stroke="${K}" stroke-width="6"/>
${container(540, 1560, 1.2)}${Z.knall(540, 820, '300 €', { w: 380, h: 220, gross: 96, id: 'p5', versteckt: true })}`,
        anim: [{ id: 'p5', typ: 'pop', bei: '300', ton: 'fehler' }],
      },
      {
        text: 'Dann bleiben dir *100*.',
        bild: () => `${voll('#e8f1f7')}<g>${text(540, 900, '400 €', { gross: 150, farbe: '#9a938a' })}<line x1="330" y1="850" x2="750" y2="850" stroke="#e23d4d" stroke-width="16" stroke-linecap="round"/></g>
${z('h6', `${text(540, 1280, '100 €', { gross: 200, farbe: '#e0531a' })}`)}`,
        anim: [{ id: 'h6', typ: 'pop', bei: '100' }],
      },
      {
        text: 'Und den *Schrank* trägst du nie *allein*.',
        bild: () => `${zimmer()}${schrank(700, 1600, 1.2, 4)}
${Z.figurD('macherin', { x: 330, y: 1660, s: 1.0, pose: [[10, 8], [95, -10]], mund: 'flach', brauen: 'hoch', blick: 1, schweiss: true })}
${Z.knall(800, 700, 'ÄCHZ!', { w: 300, h: 170, gross: 60, id: 'a7', versteckt: true })}`,
        anim: [{ id: 'a7', typ: 'pop', bei: 'allein' }],
      },
      {
        text: '*Markier* jetzt deinen *Kumpel*.',
        bild: () => `${voll('#e3eef6')}${Z.markierD({ y: 1700 })}`,
        anim: [],
      },
      // ---------- 03 DER TRICK ----------
      {
        kapitel: 'DER TRICK',
        text: '*Trick*: eine Anzeige. „Alles zu *verschenken*.“',
        bild: () => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('ANZEIGEN', '#1f9d55')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
<rect x="-166" y="-258" width="332" height="200" rx="14" fill="#efe0c4" stroke="#e0dbd2" stroke-width="3"/>${sessel(-60, -80, 0.32)}${Z.kartonD(90, -80, { s: 0.3, offen: false })}
${z('a9', `<rect x="-166" y="-40" width="332" height="74" rx="14" fill="#1f9d55"/>${text(0, 12, 'ZU VERSCHENKEN', { gross: 34, farbe: '#fff' })}`)}
${text(-150, 90, 'Sa 10–12 Uhr', { gross: 30, anker: 'start' })}${text(-150, 140, 'Alles muss raus!', { gross: 26, anker: 'start', gewicht: 700, farbe: '#5b544c' })}${text(-150, 186, 'Selbst abholen.', { gross: 26, anker: 'start', gewicht: 700, farbe: '#5b544c' })}`)}`,
        anim: [{ id: 'a9', typ: 'pop', bei: 'verschenken', ton: 'handy' }],
      },
      {
        text: 'Samstag: *Schlange* im *Treppenhaus*.',
        bild: () => {
          const stufen = Array.from({ length: 14 }, (_, i) => `L${i * 80} ${1760 - i * 60} L${(i + 1) * 80} ${1760 - i * 60}`).join(' ');
          const leute = [['kundin', 160, 1745], ['becker', 330, 1625], ['beamter', 500, 1505], ['nachbar', 670, 1385], [{ ...TANTE, shirt: '#5f8a52', shirtS: '#4b7140', shirtL: '#86ad78', haar: '#6b3e26', haarL: '#8a5a3a' }, 840, 1265]];
          return `${voll('#e6e1d6')}<path d="M0 1760 ${stufen} L1120 920 L1120 1920 L0 1920 Z" fill="#c9bfae" stroke="${K}" stroke-width="5"/>
${leute.map(([o, x, y], i) => z(`l10${i}`, Z.figurD(o, { x, y, s: 0.55, mund: i % 2 ? 'laecheln' : 'lachen', blick: -1 }))).join('')}
<rect x="900" y="620" width="150" height="300" fill="#7b4f2a" stroke="${K}" stroke-width="6"/>${Z.etikett(975, 590, 'WHG 3', { gross: 30, farbe: '#fff' })}`;
        },
        anim: [0, 1, 2, 3, 4].map((i) => ({ id: `l10${i}`, typ: 'pop', bei: 0.1 + i * 0.25, ton: i === 0 ? 'klingel' : false })),
      },
      {
        text: '*Fremde* tragen den *Schrank* runter.',
        bild: () => `${voll('#e6e1d6')}${Z.figurD('becker', { x: 300, y: 1680, s: 0.95, pose: 'hoch', mund: 'lachen' })}${Z.figurD('beamter', { x: 780, y: 1680, s: 0.95, pose: 'hoch', mund: 'laecheln' })}
${schrank(900, 830, 1.0, -88)}
${Z.blase(820, 640, 'DANKE!', { gross: 52, id: 'd11', versteckt: true, spitze: 'links' })}`,
        anim: [{ id: 'd11', typ: 'pop', bei: 'runter' }],
      },
      {
        text: '*Lampe*, *Teppich*, *30 Kisten*: weg.',
        bild: () => `${voll('#efe0c4')}
${z('i12a', `${lampe(200, 1450, 0.9)}${check(280, 760, 40)}`)}
${z('i12b', `${teppich(560, 1450, 0.75)}${check(640, 1300, 40)}`)}
${z('i12c', `${Z.kartonD(880, 1450, { s: 0.7, offen: false })}${Z.mengeD(880, 1180, '×30', { s: 0.6 })}`)}`,
        anim: [
          { id: 'i12a', typ: 'pop', bei: 'Lampe' },
          { id: 'i12b', typ: 'pop', bei: 'Teppich' },
          { id: 'i12c', typ: 'pop', bei: 'Kisten' },
        ],
      },
      {
        text: 'Mittags: die *Hälfte* weg. *Gratis*.',
        bild: () => `${zimmer()}${kisten(260, 1590, 2, 0.55, 0)}${sessel(800, 1620, 0.8)}
${Z.balkenD(140, 820, 800, 50, 100, { text: '50 % WEG' })}`,
      },
      // ---------- 04 DIE PLATTEN ----------
      {
        kapitel: 'DIE PLATTEN',
        text: 'Im *Keller*: ein Karton *Schallplatten*.',
        bild: () => `${voll('#4d4a5c')}<rect x="0" y="1500" width="1080" height="420" fill="#3a3746"/><circle cx="540" cy="620" r="26" fill="#ffd23f" opacity=".9"/><path d="M540 640 L180 1500 L900 1500 Z" fill="#ffd23f" opacity=".12"/>
${Z.kartonD(540, 1520, { s: 1.4, text: 'PLATTEN', inhalt: [['#e23d4d', -100, -10], ['#3b6fd6', -10, -20], ['#ffd23f', 80, 0], ['#5fb84a', 10, 15]].map(([f, x, r]) => huelle(x, -280, 0.9, f, r)).join('') })}`,
      },
      {
        text: 'Dein *Kumpel* sucht eine *online*.',
        bild: () => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('SUCHE', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
<rect x="-166" y="-262" width="332" height="60" rx="30" fill="#fff" stroke="#c9c9d2" stroke-width="3"/>${text(-140, -222, 'schallplatte 1968', { gross: 24, gewicht: 700, anker: 'start', farbe: '#5b544c' })}
${z('r15', `<rect x="-166" y="-180" width="332" height="200" rx="16" fill="#fff" stroke="#e0dbd2" stroke-width="3"/>${huelle(-100, -80, 0.6, '#e23d4d')}${text(-20, -110, 'Erstpressung', { gross: 26, gewicht: 800, anker: 'start' })}${text(-20, -50, '80 €', { gross: 54, farbe: '#1f9d55', anker: 'start' })}`)}`, 'kumpel')}`,
        anim: [{ id: 'r15', typ: 'pop', bei: 'online', ton: 'handy' }],
      },
      {
        text: '*80 Euro*. Für *eine* Platte.',
        bild: () => `${voll('#2d2a3e')}${platte(540, 1150, 2.3)}
${Z.knall(820, 700, '80 €', { w: 340, h: 220, gross: 100, id: 'p16', versteckt: true })}`,
        anim: [{ id: 'p16', typ: 'pop', bei: '80', ton: 'kasse' }],
      },
      {
        text: 'Ihr verkauft *20 Stück*: *300 Euro*.',
        bild: () => `${voll('#e8f1f7')}${Array.from({ length: 8 }, (_, i) => huelle(540 + (i % 2 ? 14 : -14), 1450 - i * 60, 1.4, ['#e23d4d', '#3b6fd6', '#ffd23f', '#5fb84a', '#7b4fd6', '#ff8a2a', '#2d2a3e', '#2bb3a3'][i], (i % 3) * 3 - 3)).join('')}
${Z.mengeD(270, 820, '×20', { s: 0.9 })}
${z('g17', `${Z.geldscheinD(820, 760, '300 €', { s: 1.1, rot: 8 })}`)}`,
        anim: [{ id: 'g17', typ: 'pop', bei: '300', ton: 'kasse' }],
      },
      // ---------- 05 BESENREIN ----------
      {
        kapitel: 'BESENREIN',
        text: 'Der *Rest* geht zum *Sperrmüll*.',
        bild: () => `${voll('#dfe7ef')}<rect x="0" y="560" width="1080" height="900" fill="#e9dcc8"/>${[700, 1000].map((y) => `<rect x="120" y="${y}" width="180" height="220" fill="#cfe6f6" stroke="${K}" stroke-width="5"/><rect x="780" y="${y}" width="180" height="220" fill="#cfe6f6" stroke="${K}" stroke-width="5"/>`).join('')}
<rect x="0" y="1460" width="1080" height="460" fill="#9aa0ad"/><line x1="0" y1="1460" x2="1080" y2="1460" stroke="${K}" stroke-width="6"/>
${Z.kartonD(330, 1560, { s: 0.6, offen: false, rot: -6 })}${Z.kartonD(480, 1580, { s: 0.55, offen: false, rot: 8 })}${Z.kartonD(400, 1430, { s: 0.5, offen: false, rot: 2 })}
${lampe(620, 1580, 0.55)}${teppich(760, 1600, 0.6)}
${Z.etikett(540, 1250, 'SPERRMÜLL', { gross: 56, farbe: '#ffc83d' })}`,
      },
      {
        text: 'Abholung: *kostenlos*.',
        bild: () => `${voll('#e3eef6')}${Z.zettelD(540, 1080, 'SPERRMÜLL|0 €', { s: 2.6, rot: -3 })}`,
      },
      {
        text: 'Ihr *fegt*. Die Wohnung ist *leer*.',
        bild: () => `${zimmer()}
${Z.figurD('macherin', { x: 340, y: 1700, s: 1.0, pose: 'hueften', mund: 'lachen' })}
${besen(860, 1720, 1.0, 12)}${Z.figurD('kumpel', { x: 740, y: 1700, s: 1.0, pose: [[10, 8], [40, -30]], mund: 'lachen', blick: -1 })}
${z('gl20', [[150, 800, 1], [560, 700, 1.3], [960, 860, 0.9], [520, 1100, 0.8]].map(([x, y, s]) => glitzer(x, y, s)).join(''))}`,
        anim: [{ id: 'gl20', typ: 'pop', bei: 'leer', ton: 'glitzer' }],
      },
      {
        text: 'Der *Vermieter* hakt ab.',
        bild: () => `${zimmer()}${Z.figurD('beamter', { x: 460, y: 1720, s: 1.1, pose: 'halten', mund: 'laecheln' })}
<g transform="translate(620 1050)">${Z.klemmbrettD(1.6, 8)}</g>
${z('h21', check(820, 820, 90))}`,
        anim: [{ id: 'h21', typ: 'pop', bei: 'ab', ton: 'ding' }],
      },
      {
        text: 'Die *Nachbarin*: „Macht ihr das auch bei *uns*?“',
        bild: () => `${voll('#e6e1d6')}${Z.haustuerD(540, 1660, { s: 1.6, offen: true, kranz: false, matte: false })}
${Z.figurD('kundin', { x: 540, y: 1690, s: 1.0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch' })}
${Z.blase(540, 700, 'Auch bei uns?', { gross: 56, id: 'b22', versteckt: true })}`,
        anim: [{ id: 'b22', typ: 'pop', bei: 'Macht' }],
      },
      {
        text: '*Zwei Wohnungen* im Monat.',
        bild: () => `${voll('#eee8dc')}<g transform="translate(0 330)">${Z.karteD({ pins: [[240, 460], [840, 1060]], route: true, heim: [540, 760] })}</g>
${Z.mengeD(540, 760, '×2', { s: 0.9 })}`,
      },
      // ---------- 06 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG',
        text: 'Pro Wohnung: *400* plus *100* aus Verkäufen.',
        bild: () => rechnungsHandy(`${z('r24a', `${text(-160, -170, 'Lohn', { gross: 34, anker: 'start', gewicht: 700 })}${text(160, -170, '400 €', { gross: 40, anker: 'end' })}`)}
${z('r24b', `${text(-160, -100, 'Verkäufe', { gross: 34, anker: 'start', gewicht: 700 })}${text(160, -100, '+ 100 €', { gross: 40, anker: 'end', farbe: '#1f9d55' })}`)}`),
        anim: [{ id: 'r24a', typ: 'pop', bei: '400' }, { id: 'r24b', typ: 'pop', bei: '100' }],
      },
      {
        text: 'Das sind *1.000 Euro Umsatz* im Monat.', preis: '1.000 €', preisBei: '1.000',
        bild: () => `${rechnungsHandy(`${text(0, -150, '2 × 500 €', { gross: 56 })}<line x1="-150" y1="-110" x2="150" y2="-110" stroke="${K}" stroke-width="5"/>
<g id="r25" style="visibility:hidden">${text(0, -10, '= 1.000 €', { gross: 70, farbe: '#1f9d55' })}${text(0, 50, 'Umsatz zu zweit', { gross: 28, gewicht: 700, farbe: '#5b544c' })}</g>`)}
${z('geld25', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [
          { id: 'r25', typ: 'pop', bei: '1.000', ton: 'kasse' },
          { id: 'geld25', typ: 'pop', bei: 'Umsatz' },
        ],
      },
      {
        text: '*Deutschland-Check*: *GbR*, *Kosten*, *Steuern*, *Gewerbe*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'GbR', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Kosten', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Steuern', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Gewerbe', ton: 'kritzel' },
        ],
      },
      {
        text: 'Bleiben *grob 330 Euro*. Pro *Kopf*.', preis: '≈330 €', preisBei: '330',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="130" x2="150" y2="130" stroke="${K}" stroke-width="5"/>
<g id="r27" style="visibility:hidden">${text(0, 210, '≈ 330 €', { gross: 76, farbe: '#e0531a' })}${text(0, 252, 'pro Kopf', { gross: 26, gewicht: 700, farbe: '#5b544c' })}${text(0, 286, 'GROB GESCHÄTZT', { gross: 22, gewicht: 800, farbe: '#9a938a' })}</g>`)}
${Z.stempel(560, 1680, 'GEHT SO', { gross: 90, farbe: '#e0a21a', rot: -10, id: 'st27', versteckt: true })}`,
        anim: [
          { id: 'r27', typ: 'pop', bei: '330' },
          { id: 'st27', typ: 'pop', bei: 'Kopf', von: 2, ton: 'stempel' },
        ],
      },
      // ---------- 07 DER SESSEL ----------
      {
        kapitel: 'DER SESSEL',
        text: 'In *jeder* Wohnung: so ein *Sessel*.',
        bild: () => {
          const T = [['#efe0c4', '#e6d3b2'], ['#dfe9d6', '#cfdcc3'], ['#e3e3f2', '#d1d1e6']];
          return `${voll('#2d2a3e')}${T.map(([t, s], i) => {
            const y0 = 600 + i * 350;
            const c = `sp${i}`;
            return z(`w28${i}`, `<clipPath id="${c}"><rect x="90" y="${y0}" width="900" height="320" rx="16"/></clipPath><g clip-path="url(#${c})"><rect x="90" y="${y0}" width="900" height="320" fill="${t}"/>
${Array.from({ length: 16 }, (_, k) => `<rect x="${100 + k * 60}" y="${y0}" width="16" height="320" fill="${s}"/>`).join('')}<rect x="90" y="${y0 + 260}" width="900" height="60" fill="#b9875a"/>
${sessel(540 + (i - 1) * 180, y0 + 290, 0.6)}</g><rect x="90" y="${y0}" width="900" height="320" rx="16" fill="none" stroke="#fff" stroke-width="8"/>`);
          }).join('')}`;
        },
        anim: [0, 1, 2].map((i) => ({ id: `w28${i}`, typ: 'pop', bei: 0.1 + i * 0.35 })),
      },
      {
        text: '*Keiner* will ihn.',
        bild: () => `${voll('#e6e1d6')}${sessel(540, 1600, 1.5)}${Z.zettelD(540, 1080, 'ZU|VERSCHENKEN', { s: 1.4, rot: -6 })}
<path d="M330 1060 L250 980 M330 1060 L330 960 M330 1060 L240 1060 M290 1020 Q300 990 330 1000 M270 1040 Q300 1000 330 1020" stroke="#9a938a" stroke-width="3" fill="none"/>
<path d="M750 1060 L830 980 M750 1060 L750 960 M750 1060 L840 1060 M790 1020 Q780 990 750 1000" stroke="#9a938a" stroke-width="3" fill="none"/>`,
      },
      {
        text: 'Dein *Kumpel* schon.',
        bild: () => `${voll('#ffe9d6')}${sessel(540, 1640, 1.5, { teil: 'hinten' })}
${Z.figurD('kumpel', { x: 540, y: 1660, s: 1.15, nurOben: true, pose: 'unten', mund: 'lachen', brauen: 'hoch' })}
${sessel(540, 1640, 1.5, { teil: 'vorne' })}
${z('hz30', `${herz(260, 760, 1.4)}${herz(830, 700, 1.1)}${herz(900, 920, 0.8)}`)}`,
        anim: [{ id: 'hz30', typ: 'pop', bei: 'schon' }],
      },
      {
        text: 'Sein *Wohnzimmer*: *acht Sessel*.',
        bild: () => `${zimmer('#dfe9d6', '#cfdcc3')}
${[[180, 1180], [440, 1160], [700, 1180], [940, 1170], [120, 1420], [960, 1420]].map(([x, y]) => sessel(x, y, 0.5)).join('')}
${sessel(330, 1650, 0.6)}${sessel(780, 1660, 0.75, { teil: 'hinten' })}
${Z.figurD('kumpel', { x: 780, y: 1660, s: 0.62, nurOben: true, mund: 'lachen' })}${sessel(780, 1660, 0.75, { teil: 'vorne' })}
${Z.mengeD(540, 780, '×8', { id: 'm31', versteckt: true })}`,
        toene: [{ name: 'sessel', bei: 'Sessel' }],
        anim: [{ id: 'm31', typ: 'pop', bei: 'acht' }],
      },
    ],
  };
};
