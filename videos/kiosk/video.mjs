// Folge 11: Nachgerechnet – Kiosk in der Schule (Duo). Skript: skript.md
// Vollbild (Vorlage: videos/mysterybox/video.mjs). Bauplan 2026-12-11 (Zahlen steigen → Rechts-Haken → 0 € → Pointe)
// plus Ben-Analyse 2026-12-12: Kunde mit Nachnamen, Türöffner-Kette (Hausmeister → Lehrerzimmer), Kostenkarte mit Posten.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  const ROT = '#e23d4d', GOLD = '#ffd23f', GRUEN = '#1f9d55', BLAU = '#2f6fb3';

  const HAUSMEISTER = {
    haut: '#f0c8a8', hautS: '#d6a888', haar: '#8a8580', haarL: '#aaa59f', frisur: 'kurz', bart: '#8a8580',
    shirt: '#4f6f8f', shirtS: '#3e5a75', shirtL: '#6f8fae', hose: '#3e4152', hoseS: '#2e303d', hoseL: '#555869',
    schuh: '#2d2a3e', schuhAkzent: '#55586a', tasche: true,
  };
  const SCHULLEITERIN = {
    haut: '#c98a62', hautS: '#ad7050', haar: '#2a1e18', haarL: '#4a3a30', frisur: 'bob', brille: true, ohrring: '#ffffff',
    shirt: '#b8324a', shirtS: '#962838', shirtL: '#d65a70', hose: '#2d2f3e', hoseS: '#22232f', hoseL: '#3e4152',
    schuh: '#2d2a3e', schuhAkzent: '#55586a',
  };

  // Schulhof: Himmel, Schulgebäude aus Backstein mit Uhr, Asphalt ab y 1580 mit Hüpfkästchen
  const schulhof = () => `${voll('#d6ecf8')}
<rect x="40" y="640" width="1000" height="940" fill="#d98b6a" stroke="${K}" stroke-width="6"/>
${Array.from({ length: 18 }, (_, r) => `<line x1="40" y1="${680 + r * 50}" x2="1040" y2="${680 + r * 50}" stroke="#c4785a" stroke-width="3"/>`).join('')}
<rect x="20" y="610" width="1040" height="50" fill="#a8543f" stroke="${K}" stroke-width="6"/>
${[0, 1].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${90 + c * 190}" y="${760 + r * 260}" width="130" height="170" fill="#cfe6f6" stroke="${K}" stroke-width="5"/><line x1="${155 + c * 190}" y1="${760 + r * 260}" x2="${155 + c * 190}" y2="${930 + r * 260}" stroke="${K}" stroke-width="4"/>`).join('')).join('')}
<circle cx="540" cy="700" r="0" fill="none"/>
<rect x="400" y="1300" width="280" height="280" fill="#7a4e36" stroke="${K}" stroke-width="6"/><line x1="540" y1="1300" x2="540" y2="1580" stroke="${K}" stroke-width="5"/>
<rect x="380" y="1250" width="320" height="56" rx="8" fill="#fff" stroke="${K}" stroke-width="5"/>${text(540, 1292, 'SCHULE', { gross: 40 })}
<rect x="0" y="1580" width="1080" height="340" fill="#b9b6b0"/><line x1="0" y1="1580" x2="1080" y2="1580" stroke="${K}" stroke-width="6"/>
${[0, 1, 2].map((i) => `<rect x="${720 + i * 110}" y="1820" width="100" height="80" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>`).join('')}`;

  // Flur: helle Wand, Linoleum
  const flur = (wand = '#efe6d6') => `${voll(wand)}<rect x="0" y="1580" width="1080" height="340" fill="#9fb7a6"/><line x1="0" y1="1580" x2="1080" y2="1580" stroke="${K}" stroke-width="6"/>
<rect x="0" y="1180" width="1080" height="400" fill="#dccfb8"/><line x1="0" y1="1180" x2="1080" y2="1180" stroke="${K}" stroke-width="4"/>`;

  // Snacks: Chipstüte und Eistee-Packung. Ursprung = Mitte unten.
  const chips = (x, y, s = 1, farbe = ROT, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-70 0 L-80 -220 L80 -220 L70 0 Z" fill="${farbe}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<path d="M-82 -220 l12 -16 l12 16 l12 -16 l12 16 l12 -16 l12 16 l12 -16 l12 16 l12 -16 l12 16 l12 -16 l12 16 l10 -14" fill="${farbe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<ellipse cx="0" cy="-110" rx="50" ry="34" fill="${GOLD}" stroke="${K}" stroke-width="4"/>${text(0, -98, 'CHIPS', { gross: 26 })}
<path d="M-56 -200 L-62 -30" stroke="#fff" stroke-width="10" opacity=".35" stroke-linecap="round"/></g>`;
  const eistee = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M50 -230 L70 -300" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M50 -230 L70 -300" stroke="${K}" stroke-width="3" fill="none"/>
<rect x="-60" y="-230" width="120" height="230" rx="6" fill="#ffb347" stroke="${K}" stroke-width="6"/><path d="M-60 -230 L0 -258 L60 -230" fill="#ffc870" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="0" cy="-120" r="36" fill="#ffe27a" stroke="${K}" stroke-width="4"/><path d="M-6 -150 q20 -14 26 4" fill="#5fb84a" stroke="${K}" stroke-width="3"/>${text(0, -46, 'EISTEE', { gross: 24 })}</g>`;
  const snackmix = (x, y, s = 1) => `${chips(x - 70 * s, y, 0.7 * s, ROT, -12)}${eistee(x + 10 * s, y, 0.7 * s, 4)}${chips(x + 90 * s, y, 0.7 * s, BLAU, 14)}`;
  // Rucksack, oben offen, Snacks schauen raus. Ursprung = Mitte unten.
  const rucksack = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="6" rx="190" ry="18" fill="#000" opacity=".15"/>
${snackmix(0, -250, 1)}
<path d="M-170 0 C-180 -120 -170 -250 -140 -280 L140 -280 C170 -250 180 -120 170 0 Z" fill="#3b6fd6" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<path d="M-150 -280 C-150 -310 150 -310 150 -280" fill="#2f59b0" stroke="${K}" stroke-width="5"/>
<rect x="-110" y="-150" width="220" height="130" rx="30" fill="#2f59b0" stroke="${K}" stroke-width="5"/><path d="M-90 -110 H90" stroke="${GOLD}" stroke-width="6"/>
<path d="M120 -260 C110 -170 120 -80 140 -20" stroke="#2f59b0" stroke-width="16" fill="none"/></g>`;
  // Snackautomat, leer. Ursprung = Mitte unten.
  const automat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="8" rx="230" ry="20" fill="#000" opacity=".15"/>
<rect x="-210" y="-900" width="420" height="900" rx="20" fill="${ROT}" stroke="${K}" stroke-width="6"/>
<rect x="-180" y="-860" width="270" height="620" rx="10" fill="#cfe6f6" stroke="${K}" stroke-width="5"/>
${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<path d="M${-160 + c * 85} ${-760 + r * 140} q10 -20 20 0 t20 0 t20 0" fill="none" stroke="#8a8f9e" stroke-width="5"/>`).join('')).join('')}
<rect x="110" y="-860" width="80" height="300" rx="8" fill="#2d2a3e"/>${[0, 1, 2, 3].map((r) => [0, 1].map((c) => `<rect x="${120 + c * 34}" y="${-840 + r * 44}" width="26" height="30" rx="4" fill="#d9dce4"/>`).join('')).join('')}
<rect x="130" y="-520" width="40" height="70" rx="6" fill="#2d2a3e"/><rect x="146" y="-510" width="8" height="50" fill="${GOLD}"/>
<rect x="-180" y="-200" width="270" height="110" rx="8" fill="#2d2a3e"/>${text(-45, -40, 'SNACKS', { gross: 46, farbe: '#fff' })}</g>`;
  // Kiosk-Theke der Schülerfirma
  const theke = (x, y, { schild = 'SCHÜLERFIRMA' } = {}) => `<g transform="translate(${x} ${y})">
<rect x="-420" y="-700" width="840" height="90" fill="#fff" stroke="${K}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${-420 + i * 120}" y="-700" width="60" height="90" fill="${ROT}"/>`).join('')}
<path d="M-420 -610 ${Array.from({ length: 14 }, (_, i) => `q30 40 60 0`).join(' ')}" fill="${ROT}" stroke="${K}" stroke-width="5"/>
<rect x="-260" y="-800" width="520" height="90" rx="14" fill="${GOLD}" stroke="${K}" stroke-width="6"/>${text(0, -738, schild, { gross: 52 })}
<rect x="-400" y="-240" width="800" height="380" fill="#c99a6a" stroke="${K}" stroke-width="6"/>${[0, 1, 2, 3].map((i) => `<line x1="-400" y1="${-180 + i * 50}" x2="400" y2="${-180 + i * 50}" stroke="#b3855a" stroke-width="4"/>`).join('')}
<rect x="-430" y="-270" width="860" height="40" rx="8" fill="#e8c79a" stroke="${K}" stroke-width="6"/>
${snackmix(-250, -270, 0.8)}${snackmix(250, -270, 0.8)}</g>`;
  // Schulbus
  const bus = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-300" y="-260" width="600" height="220" rx="30" fill="${GOLD}" stroke="${K}" stroke-width="6"/>
${[0, 1, 2, 3].map((i) => `<rect x="${-270 + i * 130}" y="-230" width="100" height="80" rx="10" fill="#cfe6f6" stroke="${K}" stroke-width="4"/>`).join('')}
<rect x="-240" y="-130" width="480" height="50" rx="10" fill="#fff" stroke="${K}" stroke-width="4"/>${text(0, -92, 'KLASSENFAHRT', { gross: 38 })}
${[-190, 190].map((c) => `<circle cx="${c}" cy="-40" r="50" fill="#2d2a3e"/><circle cx="${c}" cy="-40" r="20" fill="#c9ccd6"/>`).join('')}</g>`;
  // Deckel-Zettel mit Strichliste
  const deckel = (x, y, s = 1, { rot = -4, summe = '', bezahlt = false } = {}) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-220" y="-300" width="440" height="560" fill="#fffbea" stroke="${K}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="-200" y1="${-160 + i * 60}" x2="200" y2="${-160 + i * 60}" stroke="#bcd3ea" stroke-width="3"/>`).join('')}
${text(0, -220, 'DECKEL WOLFF', { gross: 44 })}
${[0, 1, 2, 3].map((g) => `<g transform="translate(${-150 + g * 95} -90)">${[0, 1, 2, 3].map((i) => `<line x1="${i * 16}" y1="0" x2="${i * 16}" y2="70" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`).join('')}<line x1="-10" y1="56" x2="60" y2="10" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g>`).join('')}
${summe}${bezahlt ? `<line x1="-190" y1="-260" x2="190" y2="220" stroke="${GRUEN}" stroke-width="14" stroke-linecap="round" opacity=".8"/>` : ''}</g>`;

  const handyHand = (inhalt, o = 'macherin') => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, o, aermel: o === 'kumpel' ? '#f4f4f6' : null })}`;
  const kopfzeile = (t, farbe = GRUEN) => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const screen = (titel, farbe, inhalt, grund = '#fff', hinten = '#e8f1f7') => `${voll(hinten)}${handyHand(`${kopfzeile(titel, farbe)}<rect x="-186" y="-278" width="372" height="664" fill="${grund}"/>${inhalt}`)}`;
  const zeile = (y, links, rechts, { farbe = K, gross = 30 } = {}) => `${text(-160, y, links, { gross: 26, anker: 'start', gewicht: 700 })}${text(160, y, rechts, { gross, anker: 'end', farbe })}`;
  const blase = (y, t, wer, rechts = false) => `<rect x="${rechts ? -40 : -170}" y="${y}" width="210" height="64" rx="18" fill="${rechts ? '#dcf8c6' : '#f1f1f4'}" stroke="${K}" stroke-width="2"/>${text(rechts ? 65 : -65, y + 30, t, { gross: 24 })}${text(rechts ? 65 : -65, y + 54, wer, { gross: 18, gewicht: 600, farbe: '#7a746c' })}`;

  const CHECK = [['Verkauf auf Schulhof:', 'c1', K], ['nur mit Erlaubnis', 'c2', ROT], ['Gewerbe unter 18:', 'c3', K], ['nur mit Familiengericht', 'c4', ROT]];
  const checkZeilen = (an) => CHECK.map(([t, id, f], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -130 + i * 62, t, { gross: 27, farbe: f }))).join('');
  const checkHandy = (inhalt) => screen('DEUTSCHLAND-CHECK', '#2d2a3e', `${text(0, -200, '1.920 € zu zweit?', { gross: 30, farbe: '#9a938a' })}${inhalt}`);

  return {
    layout: 'vollbild',
    tempo: 1.15,
    teppich: 'spannung',
    stimme: { stability: 0.38, style: 0.45 },
    titelbild: {
      zeile1: 'Kiosk in der Schule',
      zeile2: '1.920 € im Monat?',
      strich: '1.920 €',
      gross1: 80, gross2: 80,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${schulhof()}
${Z.figurD('kumpel', { x: 250, y: 1700, s: 0.95, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 830, y: 1700, s: 0.95, pose: 'hueften', mund: 'lachen', blick: -1 })}
${rucksack(540, 1640, 1.0)}
${Z.deutschlandband(540, 1650, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DER AUTOMAT (szenischer Einstieg, Feedback 2026-12-12) ----------
      {
        kapitel: 'DER AUTOMAT', hook: true,
        text: '*Klack.* Der *Automat* frisst deine letzte *Münze*. Dein *Kumpel* tritt dagegen.',
        zoomPunkt: [540, 1200],
        toene: [{ name: 'boom', bei: 0 }, { name: 'deckel', bei: 0.05 }],
        bild: () => `${flur()}<g id="a1">${automat(560, 1640, 1.0)}</g>
${Z.figurD('macherin', { x: 900, y: 1720, s: 0.95, pose: 'ratlos', mund: 'oh', brauen: 'hoch', blick: -1 })}
${Z.figurD('kumpel', { x: 200, y: 1720, s: 0.95, pose: 'zeigt', mund: 'skeptisch', blick: 1 })}
${Z.knall(560, 700, 'KLACK!', { w: 380, h: 200, gross: 70, id: 'k1x' })}
${z('m1', `<circle cx="710" cy="1000" r="30" fill="${GOLD}" stroke="${K}" stroke-width="5"/>${text(710, 1012, '€', { gross: 34 })}`)}`,
        anim: [{ id: 'k1x', typ: 'wackel', bei: 0, dauer: 0.8, grad: 6 }, { id: 'm1', typ: 'pop', bei: 'Münze', ton: 'fehler' }, { id: 'a1', typ: 'wackel', bei: 'tritt', dauer: 0.7, grad: 3, ton: 'boom' }],
      },
      {
        text: 'Die *halbe Schule* steht davor. *Leer*.',
        bild: () => `${flur()}${automat(540, 1500, 0.9)}
${[[120, '#5fa86a', '#6b3e26'], [330, '#e23d4d', '#e2b04a'], [750, '#7b4fd6', '#2a1e18'], [960, '#2bb3a3', '#8a5a3a']].map(([x, sh, h], i) => Z.kindD(x, 1840, { s: 0.85, shirt: sh, haar: h, mund: i % 2 ? 'oh' : 'flach', brauen: 'hoch', pose: 'ratlos', blick: x > 540 ? -1 : 1, zopf: i % 2 === 1 })).join('')}
${Z.stempel(540, 1000, 'LEER', { gross: 120, rot: -10, id: 'l2', versteckt: true })}`,
        anim: [{ id: 'l2', typ: 'pop', bei: 'Schule', ton: 'stempel' }],
      },
      // ---------- 02 DER RUCKSACK ----------
      {
        kapitel: 'DER RUCKSACK', preis: '2 €', preisBei: '2',
        text: 'Am nächsten Tag: euer *Rucksack*. *2 Euro* das Stück.',
        bild: () => `${schulhof()}
${Z.figurD('kumpel', { x: 230, y: 1700, s: 1.0, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 860, y: 1700, s: 1.0, pose: 'hueften', mund: 'lachen', blick: -1 })}
${rucksack(540, 1690, 1.15)}
${Z.etikett(540, 760, '2 € / STÜCK', { gross: 54, farbe: GOLD, id: 'e1', rot: -5 })}`,
        anim: [{ id: 'e1', typ: 'wackel', bei: 0, dauer: 2.8, grad: 5 }],
      },
      {
        text: 'Im *Großmarkt* kostet einer *80 Cent*.',
        bild: () => `${voll('#e8f1f7')}${Z.etikett(540, 700, 'GROSSMARKT', { gross: 50, farbe: '#fff' })}
${Z.kartonD(540, 1620, { s: 1.7, offen: true, inhalt: `${[-120, -40, 40, 120].map((x, i) => chips(x, -230, 0.6, [ROT, BLAU, ROT, BLAU][i], (i - 1.5) * 8)).join('')}` })}
${z('p2', Z.knall(800, 1000, '0,80 €', { w: 340, h: 200, gross: 64, farbe: '#ff8a8a' }))}`,
        anim: [{ id: 'p2', typ: 'pop', bei: '80', ton: 'kasse' }],
      },
      {
        text: 'Große *Pause*: *40 Stück* weg.',
        bild: () => `${schulhof()}
${[[150, 1760, '#5fa86a', '#6b3e26'], [330, 1820, '#e23d4d', '#e2b04a'], [760, 1820, '#7b4fd6', '#2a1e18'], [930, 1760, '#2bb3a3', '#8a5a3a']].map(([x, y, sh, h], i) => Z.kindD(x, y, { s: 0.85, shirt: sh, haar: h, mund: 'lachen', pose: 'hoch', blick: x > 540 ? -1 : 1, zopf: i % 2 === 1 })).join('')}
${Z.figurD('macherin', { x: 540, y: 1720, s: 0.95, pose: 'hoch', mund: 'lachen', extraR: '' })}
${chips(400, 820, 0.7, ROT, -20)}${eistee(680, 820, 0.7, 15)}
${Z.mengeD(540, 1000, '×40', { id: 'm3', versteckt: true })}`,
        toene: [{ name: 'klingel', bei: 'Pause' }],
        anim: [{ id: 'm3', typ: 'pop', bei: 'Stück', ton: 'kasse' }],
      },
      // ---------- 02 DER SCHULHOF ----------
      {
        kapitel: 'DER SCHULHOF',
        text: 'Einer *verkauft*. Einer passt auf, ob ein *Lehrer* kommt.',
        bild: () => `${schulhof()}
${z('l4', Z.figurD(SCHULLEITERIN, { x: 540, y: 1580, s: 0.55, pose: 'unten', mund: 'skeptisch', brauen: 'hoch' }))}
${z('f4a', `${Z.figurD('macherin', { x: 250, y: 1720, s: 0.95, pose: 'halten', mund: 'lachen', blick: 1 })}${chips(330, 1240, 0.6, ROT, 10)}`)}
${z('f4b', `${Z.figurD('kumpel', { x: 830, y: 1720, s: 0.95, pose: 'unten', mund: 'oh', brauen: 'hoch', blick: -1 })}`)}
${z('l4b', Z.etikett(540, 1060, 'LEHRER?', { gross: 46, farbe: '#fff', rot: 4 }))}`,
        anim: [{ id: 'f4a', typ: 'pop', bei: 'verkauft' }, { id: 'f4b', typ: 'pop', bei: 'passt' }, { id: 'l4', typ: 'pop', bei: 'Lehrer', ton: 'fehler' }, { id: 'l4b', typ: 'pop', bei: 'Lehrer', ton: false }],
      },
      {
        text: '*Markier* den, der in der Pause immer *schnorrt*.',
        bild: () => `${voll('#e3eef6')}${Z.markierD({ y: 1700 })}
${z('u5', `${chips(830, 860, 0.9, ROT, 14)}${Z.handProp(760, 760, Z.FIGUREN2.kumpel, { rot: 130, s: 1.6 })}`)}`,
        anim: [{ id: 'u5', typ: 'pop', bei: 'Pause' }],
      },
      {
        text: 'Euer Trick: *Vorbestellen* im *Klassenchat*. Nichts bleibt *übrig*.',
        bild: () => `${screen('KLASSENCHAT 9B', GRUEN, `${[['2× Chips', 'Mia'], ['1× Eistee', 'Tom'], ['3× Chips', 'Ali'], ['2× Eistee', 'Lea'], ['1× Chips', 'Ben'], ['4× Chips', 'Jo']].map(([t, w], i) => z(`b6${i}`, blase(-260 + i * 92, t, w, i % 2 === 1))).join('')}`, '#ece5dd')}
${z('n6', Z.stempel(560, 1660, '0 ÜBRIG', { gross: 80, farbe: GRUEN, rot: -8 }))}`,
        anim: [...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `b6${i}`, typ: 'pop', bei: 0.6 + i * 0.3, ton: i ? false : 'handy' })), { id: 'n6', typ: 'pop', bei: 'Nichts', ton: 'stempel' }],
      },
      // ---------- 03 DER HAUSMEISTER ----------
      {
        kapitel: 'DER HAUSMEISTER',
        text: 'Bester *Kunde*: Herr *Wolff*, der *Hausmeister*.',
        bild: () => `${flur()}
${Z.figurD(HAUSMEISTER, { x: 540, y: 1740, s: 1.15, pose: 'halten', mund: 'lachen', brauen: 'hoch' })}${chips(690, 1150, 0.7, BLAU, 12)}
<g transform="translate(470 1290)">${[0, 1, 2].map((i) => `<path d="M${i * 14} 0 l6 46 l10 -6 l-2 -10 l8 -4 Z" fill="#ffc83d" stroke="${K}" stroke-width="3"/>`).join('')}<circle cx="16" cy="-6" r="16" fill="none" stroke="${K}" stroke-width="5"/></g>
${z('w7', Z.etikett(540, 720, 'HERR WOLFF', { gross: 56, farbe: GOLD, rot: -4 }))}${z('w7b', Z.etikett(540, 840, 'HAUSMEISTER', { gross: 40, farbe: '#fff', rot: 3 }))}`,
        anim: [{ id: 'w7', typ: 'pop', bei: 'Wolff' }, { id: 'w7b', typ: 'pop', bei: 'Hausmeister', ton: 'schluessel' }],
      },
      {
        text: 'Er lässt *anschreiben*. *40 Euro* Deckel.',
        bild: () => `${voll('#f3ead8')}${deckel(540, 1150, 1.3, { summe: z('d8', `${text(0, 150, '= 40 €', { gross: 90, farbe: ROT })}`) })}`,
        anim: [{ id: 'd8', typ: 'pop', bei: '40', ton: 'kritzel' }],
        toene: [{ name: 'kritzel', bei: 'anschreiben' }],
      },
      {
        text: 'Dafür bestellt er fürs *Lehrerzimmer* mit. *Jeden Tag*.',
        bild: () => `${flur()}${Z.haustuerD(330, 1580, { s: 1.6, farbe: '#8a6a4a', kranz: false, matte: false })}
<rect x="170" y="680" width="320" height="70" rx="10" fill="#fff" stroke="${K}" stroke-width="5"/>${text(330, 730, 'LEHRERZIMMER', { gross: 36 })}
${Z.figurD(HAUSMEISTER, { x: 820, y: 1740, s: 1.0, pose: 'halten', mund: 'lachen', blick: -1, spiegel: true })}
${z('l9', Z.mengeD(760, 940, '×40', { s: 0.9 }))}`,
        anim: [{ id: 'l9', typ: 'pop', bei: 'Jeden', ton: 'kasse' }],
      },
      // ---------- 04 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG', preis: '48 €', preisBei: '48',
        text: '*40 Stück* am Tag, *1,20 Euro* Gewinn: *48 Euro*.',
        bild: () => screen('RECHNUNG', BLAU, `${text(0, -220, 'pro Schultag', { gross: 28, gewicht: 700, farbe: '#7a746c' })}
${zeile(-150, 'Verkauf 40 × 2 €', '80 €')}
${z('r10a', zeile(-90, 'Einkauf 40 × 0,80 €', '− 32 €', { farbe: ROT }))}
<line x1="-160" y1="-50" x2="160" y2="-50" stroke="${K}" stroke-width="5"/>
${z('r10b', text(0, 50, '= 48 €', { gross: 80, farbe: GRUEN }))}`),
        anim: [{ id: 'r10a', typ: 'pop', bei: 'Gewinn', ton: 'kritzel' }, { id: 'r10b', typ: 'pop', bei: '48', ton: 'kasse' }],
      },
      {
        text: 'Mit dem *Lehrerzimmer* doppelt so viel. *20 Schultage*: *1.920 Euro* im Monat.', preis: '1.920 €', preisBei: '1.920',
        bild: () => `${screen('RECHNUNG', BLAU, `${text(0, -220, 'pro Monat', { gross: 28, gewicht: 700, farbe: '#7a746c' })}
${zeile(-150, 'Schulhof', '48 €')}
${z('r11a', zeile(-90, 'Lehrerzimmer', '+ 48 €', { farbe: GRUEN }))}
${z('r11b', zeile(-30, '× 20 Schultage', ''))}
<line x1="-160" y1="10" x2="160" y2="10" stroke="${K}" stroke-width="5"/>
${z('r11c', `${text(0, 110, '= 1.920 €', { gross: 76, farbe: GRUEN })}${text(0, 160, 'im Monat, zu zweit', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}`)}
${z('geld11', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [{ id: 'r11a', typ: 'pop', bei: 'doppelt', ton: 'kritzel' }, { id: 'r11b', typ: 'pop', bei: 'Schultage', ton: 'kritzel' }, { id: 'r11c', typ: 'pop', bei: '1.920', ton: 'kasse' }, { id: 'r11c', typ: 'zeige', bei: 'Monat', ton: 'riser' }, { id: 'geld11', typ: 'pop', bei: '1.920', ton: false }],
      },
      // ---------- 05 DER HAKEN ----------
      {
        kapitel: 'DER HAKEN',
        text: '*Deutschland-Check*: Verkaufen auf dem *Schulhof*? Nur mit Erlaubnis der *Schulleitung*. Und unter *18* braucht ein Gewerbe das *Familiengericht*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Schulhof', ton: 'schluessel' },
          { id: 'c2', typ: 'pop', bei: 'Schulleitung', ton: 'boom' },
          { id: 'c3', typ: 'pop', bei: '18', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Familiengericht', ton: 'boom' },
        ],
      },
      {
        text: 'Die *Schulleiterin* sagt: Nur als *Schülerfirma*.',
        bild: () => `${flur('#e9eef6')}
${Z.figurD(SCHULLEITERIN, { x: 300, y: 1740, s: 1.1, pose: 'zeigt', mund: 'laecheln', brauen: 'hoch', blick: 1 })}
${z('v13', Z.vertragD(760, 1150, 1.1, { titel: 'SCHÜLERFIRMA', zeilen: ['Kiosk der 9b', 'mit Lehrerin', 'Gewinn: Klassenkasse'], rot: 5 }))}`,
        anim: [{ id: 'v13', typ: 'pop', bei: 'Schülerfirma', ton: 'stempel' }],
      },
      {
        text: 'Für euch: *0 Euro*. Alles geht in die *Klassenfahrt*.', preis: '0 €', preisBei: '0',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="150" x2="150" y2="150" stroke="${K}" stroke-width="5"/>
${z('r14', `${text(0, 236, '= 0 € für euch', { gross: 54, farbe: ROT })}${text(0, 290, 'alles für die Klassenfahrt', { gross: 26, gewicht: 800, farbe: '#5b544c' })}`)}`)}
${Z.stempel(560, 1680, 'GEHT SO', { gross: 90, farbe: '#e0a21a', rot: -10, id: 'st14', versteckt: true })}`,
        anim: [{ id: 'r14', typ: 'pop', bei: '0', ton: 'fehler' }, { id: 'st14', typ: 'pop', bei: 'Alles', ton: 'stempel' }],
      },
      // ---------- 06 DER DECKEL ----------
      {
        kapitel: 'DER DECKEL',
        text: 'Erster Tag am *Schulkiosk*. Erster *Kunde*: Herr *Wolff*.',
        bild: () => `${schulhof()}
${Z.figurD('kumpel', { x: 300, y: 1720, s: 0.9, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 780, y: 1720, s: 0.9, pose: 'hueften', mund: 'lachen', blick: -1 })}
${theke(540, 1600)}
${z('w15', Z.figurD(HAUSMEISTER, { x: 540, y: 1900, s: 0.8, pose: 'winken', mund: 'lachen', brauen: 'hoch' }))}`,
        anim: [{ id: 'w15', typ: 'pop', bei: 'Kunde', ton: 'klingel' }],
      },
      {
        text: 'Er zahlt seinen *Deckel*. *40 Euro*. Für die *Klassenfahrt*.',
        bild: () => `${voll('#f3ead8')}${deckel(540, 900, 0.8, { rot: -6, summe: text(0, 150, '= 40 €', { gross: 90, farbe: ROT }), bezahlt: false })}
${z('g16', `${Z.geldscheinD(400, 1440, '20 €', { rot: -12, s: 1.0 })}${Z.geldscheinD(680, 1460, '20 €', { rot: 10, s: 1.0 })}`)}
${z('st16', Z.stempel(560, 1230, 'BEZAHLT', { gross: 90, farbe: GRUEN, rot: -12 }))}
${z('b16', bus(540, 1720, 0.7))}`,
        anim: [{ id: 'g16', typ: 'pop', bei: 'Deckel', ton: 'kasse' }, { id: 'st16', typ: 'pop', bei: '40', ton: 'stempel' }, { id: 'b16', typ: 'pop', bei: 'Klassenfahrt', ton: 'jubel' }],
      },
    ],
  };
};
