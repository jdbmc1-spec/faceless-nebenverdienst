// Folge 6: Weihnachtsmann für die Straße. Skript: skript.md
// Erste Folge im Vollbild (Feedback 2026-12-06, Analyse Eiskratzen): Zeichnungen in 1080 × 1920,
// Untertitel liegen im oberen Drittel (y 250–550), wichtige Motive zwischen y 560 und 1600.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900, stil = '' } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}"${stil ? ` font-style="${stil}"` : ''}>${t}</text>`;

  const ROT = '#d62f3a';
  const MIA = { haar: '#e2b04a', frisur: 'bob', shirt: '#e23d4d', haut: '#f3cfb3' };
  const BEN = { haar: '#6b3e26', frisur: 'kurz', shirt: '#4cc2ea', haut: '#e8b48f' };
  const LEA = { haar: '#2a1a12', frisur: 'lang', shirt: '#5fd068', haut: '#b97a52' };
  const KIND_ARM = { haut: '#e8b48f', hautS: '#cf9672', shirt: '#4cc2ea' };

  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  const nacht = () => `${voll('#25305e')}${Z.schneeD(36, { y1: 1920 })}`;
  const warm = () => `<defs><radialGradient id="warm" cx="50%" cy="55%" r="65%"><stop offset="0" stop-color="#fff1cf"/><stop offset="1" stop-color="#f2c98a"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#warm)"/>`;
  const tisch = () => `${voll('#c98f5a')}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M0 ${420 + i * 200} q270 -30 540 0 t540 0" stroke="#b37a48" stroke-width="6" fill="none"/>`).join('')}`;

  // Hauswand mit Tür (Anfangs- und Schlussbild gleich aufgebaut)
  const tuerBild = (inhalt, { offen = true } = {}) => `${nacht()}
<rect x="0" y="560" width="1080" height="1200" fill="#e9dcc8"/>
${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${610 + i * 92}" x2="1080" y2="${610 + i * 92}" stroke="#dccdb5" stroke-width="4"/>`).join('')}
${Z.haustuerD(540, 1660, { s: 1.75, offen })}
${inhalt}
${Z.schneeDecke(1720, { y1: 1920 })}`;

  // Kunstbart am Gummiband
  const bartProp = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-96 -40 C-110 -120 110 -120 96 -40" stroke="#e8e2d8" stroke-width="7" fill="none"/>
<path d="M-90 -50 C-112 20 -70 112 0 152 C70 112 112 20 90 -50 C60 -12 30 -8 0 -8 C-30 -8 -60 -12 -90 -50 Z" fill="#fbfbfb" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<path d="M-50 30 q14 20 4 44 M0 52 q10 24 0 50 M50 30 q-14 20 -4 44" stroke="#d9dde6" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M-6 -32 C-30 -58 -72 -46 -78 -22 C-54 -10 -24 -12 -6 -22 Z M6 -32 C30 -58 72 -46 78 -22 C54 -10 24 -12 6 -22 Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`;

  // Kim im Kostüm von hinten: Hinterkopf, Zopf und Mütze über die Figur
  const muetze = `<path d="M-66 -720 C-60 -800 0 -840 50 -830 C90 -822 110 -790 120 -750 C100 -770 80 -780 66 -770 C70 -750 66 -730 66 -720 Z" fill="${ROT}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="122" cy="-748" r="24" fill="#fff" stroke="${K}" stroke-width="4"/><rect x="-78" y="-736" width="156" height="40" rx="20" fill="#fff" stroke="${K}" stroke-width="4"/>`;
  const santaHinten = (x, y, s, { pose = 'unten' } = {}) => `${Z.weihnachtsmannD('macherin', { x, y, s, bart: false, pose })}
<g transform="translate(${x} ${y}) scale(${s})"><g class="leben">
<ellipse cx="0" cy="-650" rx="96" ry="104" fill="#1e1410" stroke="${K}" stroke-width="5"/>
<path d="M0 -620 C-14 -570 -26 -500 -6 -430 C12 -480 22 -550 12 -620 Z" fill="#1e1410" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<path d="M-50 -560 Q0 -520 50 -560 L50 -540 Q0 -500 -50 -540 Z" fill="#fff" stroke="${K}" stroke-width="4"/>${muetze}</g></g>`;

  // Weihnachtsbaum
  const tanne = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-80" width="52" height="80" fill="#8a5a3a" stroke="${K}" stroke-width="5"/>
${[[0, 340], [-60, 250], [-120, 160]].map(([dy, w], i) => `<path d="M${-w} ${-60 + dy} L0 ${-300 + dy} L${w} ${-60 + dy} Z" fill="${['#2f7a3e', '#378a47', '#3f9a50'][i]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`).join('')}
${[[-150, -90, '#e23d4d'], [120, -110, '#ffc83d'], [-60, -200, '#4cc2ea'], [70, -260, '#e23d4d'], [-30, -330, '#ffc83d'], [40, -150, '#b388ff']].map(([cx, cy, c]) => `<circle cx="${cx}" cy="${cy}" r="18" fill="${c}" stroke="${K}" stroke-width="4"/>`).join('')}
<path d="M0 -500 l14 30 l32 4 l-24 22 l7 32 l-29 -16 l-29 16 l7 -32 l-24 -22 l32 -4 Z" fill="#ffc83d" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`;

  // Handy in der Hand, Bildmitte
  const handyHand = (inhalt, { aermel = ROT, o = 'macherin' } = {}) => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, aermel, o })}`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const chat = (y, zeilen, { id, ich = false } = {}) => {
    const h = 30 + zeilen.length * 30;
    return `<g${id ? ` id="${id}" style="visibility:hidden"` : ''}><rect x="${ich ? -130 : -172}" y="${y}" width="300" height="${h}" rx="18" fill="${ich ? '#d7f7c8' : '#f1f1f4'}" stroke="#c9c9d2" stroke-width="2"/>${zeilen.map((t, i) => text(ich ? -112 : -154, y + 40 + i * 30, t, { gross: 23, gewicht: 700, anker: 'start' })).join('')}</g>`;
  };
  const check = (x, y, r = 26) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#5fd068" stroke="${K}" stroke-width="4"/><path d="M${-r * 0.42} 0 l${r * 0.3} ${r * 0.35} l${r * 0.55} ${-r * 0.62}" stroke="#fff" stroke-width="${r * 0.24}" fill="none" stroke-linecap="round"/></g>`;
  const stern = (x, y, s = 1, farbe = '#ffd23f') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill="${farbe}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const karte = (inhalt) => `${voll('#eee8dc')}<g transform="translate(0 330)">${inhalt}</g>`;
  const PINS = [[140, 460], [340, 460], [540, 460], [740, 460], [940, 460], [840, 760], [640, 760], [440, 760], [240, 760], [540, 1060]];
  const rechnungsHandy = (inhalt) => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('RECHNUNG', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>${inhalt}`)}`;
  const checkHandy = (inhalt) => `${voll('#e8f1f7')}${Z.deutschlandband(540, 610, 'DEUTSCHLAND-CHECK', { w: 860 })}${handyHand(`${kopfzeile('DEUTSCHLAND-CHECK', '#2d2a3e')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -200, '500 € an 1 Abend', { gross: 34, farbe: '#9a938a' })}${inhalt}`)}`;
  const zeilen = (an) => [['nur 1 Abend im Jahr', 'c1'], ['− 60 € Kostüm', 'c2'], ['− 130 € Steuern', 'c3']]
    .map(([t, id], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -120 + i * 70, t, { gross: 36, farbe: '#e23d4d' }))).join('');

  return {
    layout: 'vollbild',
    tempo: 1.15,
    titelbild: {
      zeile1: 'Weihnachtsmann',
      zeile2: '500 € an einem Abend?',
      strich: '500 €',
      gross1: 96, gross2: 80,
      bild: () => `${voll('#25305e')}<g transform="translate(0 -330)">${Z.schneeD(30, { y1: 1500 })}
<rect x="0" y="380" width="1080" height="1400" fill="#e9dcc8"/>${Z.haustuerD(540, 1400, { s: 1.6, offen: true })}
${Z.weihnachtsmannD('macherin', { x: 540, y: 1480, s: 1.25, zopf: true, pose: 'winken', mund: 'lachen', brauen: 'hoch' })}
${Z.kindD(250, 1500, { s: 0.85, ...MIA, mund: 'lachen' })}${Z.kindD(850, 1500, { s: 0.8, ...BEN, mund: 'oh', pose: [[10, 8], [150, -20]] })}
${Z.deutschlandband(540, 1560, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DER BART ----------
      {
        kapitel: 'DER BART', preis: '50 €', preisBei: '50', hook: true,
        text: 'Dein *Nachbar* hält dir *50 Euro* hin.',
        zoomPunkt: [540, 1100],
        bild: () => tuerBild(`${Z.kindD(330, 1690, { s: 0.8, ...BEN, mund: 'oh', brauen: 'hoch' })}
${Z.figurD('beamter', { x: 560, y: 1680, s: 1.15, pose: [[95, -10], [95, -10]], mund: 'laecheln', brauen: 'hoch' })}
${Z.kindD(760, 1690, { s: 0.8, ...MIA, mund: 'laecheln' })}
${Z.geldscheinD(900, 1010, '50 €', { s: 0.95, rot: -10, id: 'g1' })}
${bartProp(195, 1080, 0.75, 8)}`),
        toene: [{ name: 'gloeckchen', bei: 0 }, { name: 'kasse', bei: '50' }],
        anim: [{ id: 'g1', typ: 'wackel', bei: 0, dauer: 2.4, grad: 4 }],
      },
      {
        text: 'Und einen *Bart*.',
        bild: () => `${warm()}${Z.armD(1080, 1000, { rot: -90, s: 1.6, o: 'beamter', lang: 700 })}
<g id="b2">${bartProp(760, 1250, 2.2, -4)}</g>`,
        anim: [{ id: 'b2', typ: 'wackel', bei: 'Bart', dauer: 1, grad: 3 }],
      },
      {
        text: 'Letztes Jahr war *er* der *Weihnachtsmann*.',
        bild: () => `${voll('#f6e2c4')}<rect x="0" y="1450" width="1080" height="470" fill="#c98f5a"/>
${tanne(220, 1500, 1.3)}
${Z.weihnachtsmannD('beamter', { x: 640, y: 1560, s: 1.1, pose: 'winken', mund: 'lachen' })}
${Z.kindD(380, 1660, { s: 0.75, ...MIA, pose: [[10, 8], [150, -20]] })}${Z.kindD(900, 1660, { s: 0.7, ...BEN, mund: 'lachen' })}
${Z.etikett(540, 640, 'LETZTES JAHR', { gross: 48, farbe: '#ffc83d' })}`,
      },
      {
        text: 'Seine *Tochter* zeigt auf seine *Uhr*.',
        zoomPunkt: [400, 1050],
        bild: () => `${voll('#f6e2c4')}
<g transform="translate(0 1050)">
<rect x="250" y="-58" width="290" height="116" rx="50" fill="#e8b48f" stroke="${K}" stroke-width="6"/>
<ellipse cx="210" cy="0" rx="90" ry="78" fill="#e8b48f" stroke="${K}" stroke-width="6"/><path d="M160 -40 q-30 40 0 80 M200 -60 q-26 60 0 120" stroke="#cf9672" stroke-width="6" fill="none"/>
<rect x="340" y="-66" width="80" height="132" rx="14" fill="#2d2a3e"/><circle cx="380" cy="0" r="66" fill="#fff" stroke="${K}" stroke-width="8"/><circle cx="380" cy="0" r="52" fill="none" stroke="#c9c2b6" stroke-width="4"/>
<path d="M380 0 L380 -38 M380 0 L408 12" stroke="${K}" stroke-width="8" stroke-linecap="round"/>
<rect x="520" y="-110" width="600" height="220" rx="40" fill="${ROT}" stroke="${K}" stroke-width="6"/><rect x="500" y="-120" width="70" height="240" rx="30" fill="#fff" stroke="${K}" stroke-width="6"/>
</g>
${Z.armD(290, 1300, { rot: 12, s: 1.5, o: KIND_ARM, lang: 900, aermel: '#e23d4d' })}
${Z.etikett(540, 700, 'PAPAS UHR', { gross: 50, farbe: '#ffc83d', id: 'e4', versteckt: true })}`,
        anim: [{ id: 'e4', typ: 'pop', bei: 'Uhr' }],
      },
      {
        text: '„Papa, das ist *deine Uhr*!“',
        toene: [{ name: 'scratch', bei: 'Papa' }],
        zoom: 1.12, zoomPunkt: [540, 1000],
        bild: () => `${warm()}${tanne(150, 1500, 1.1)}${Z.kindD(540, 2350, { s: 2.6, ...MIA, mund: 'oh', brauen: 'hoch', pose: [[10, 8], [150, -20]] })}`,
      },
      // ---------- 02 DER ZETTEL ----------
      {
        kapitel: 'DER ZETTEL',
        text: 'Diesmal ziehst *du* das *Kostüm* an.',
        bild: () => `${voll('#efe2cf')}
<rect x="560" y="600" width="440" height="980" rx="40" fill="#a8743f" stroke="${K}" stroke-width="6"/><rect x="590" y="630" width="380" height="920" rx="24" fill="#cfe6f6"/>
<clipPath id="spiegel6"><rect x="590" y="630" width="380" height="920" rx="24"/></clipPath>
<g clip-path="url(#spiegel6)">${Z.weihnachtsmannD('macherin', { x: 780, y: 1720, s: 1.1, zopf: true, mund: 'skeptisch', brauen: 'hoch' })}<path d="M620 700 L700 640 M620 800 L760 680" stroke="#fff" stroke-width="10" opacity=".6"/></g>
${santaHinten(330, 2100, 1.55)}`,
      },
      {
        text: '*Uhr* ab. *Bart* dran.',
        bild: () => `${tisch()}
${z('u7', `<g transform="translate(330 1000) rotate(-12)"><rect x="-34" y="-150" width="68" height="300" rx="20" fill="#7b4fd6" stroke="${K}" stroke-width="5"/><rect x="-70" y="-70" width="140" height="140" rx="30" fill="#2d2a3e" stroke="${K}" stroke-width="6"/><rect x="-54" y="-54" width="108" height="108" rx="20" fill="#9fd2ee"/>${text(0, 14, '17:58', { gross: 34, farbe: K })}</g>`)}
${Z.armD(330, 1500, { rot: -6, s: 1.3, aermel: ROT, lang: 800 })}
${z('b7', bartProp(760, 980, 1.6, 6))}
${Z.armD(760, 1500, { rot: 4, s: 1.3, aermel: ROT, lang: 800 })}`,
        anim: [
          { id: 'u7', typ: 'pop', bei: 'Uhr' },
          { id: 'b7', typ: 'pop', bei: 'Bart' },
        ],
      },
      {
        text: 'Aber du kennst die *Kinder* nicht.',
        bild: () => `${voll('#dfe9f2')}
${Z.kindD(220, 1560, { s: 0.95, ...MIA, mund: 'flach' })}${Z.kindD(540, 1580, { s: 0.95, ...BEN, mund: 'skeptisch' })}${Z.kindD(860, 1560, { s: 0.95, ...LEA, mund: 'oh' })}
${[220, 540, 860].map((x, i) => z(`f8${i}`, text(x, 920, '?', { gross: 200, farbe: '#7b4fd6' }))).join('')}`,
        anim: [0, 1, 2].map((i) => ({ id: `f8${i}`, typ: 'pop', bei: ['kennst', 'Kinder', 'nicht'][i] })),
      },
      {
        text: '*Trick*: ein *Zettel* im *Briefkasten*.',
        bild: () => `${voll('#e9dcc8')}${Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="${560 + i * 92}" x2="1080" y2="${560 + i * 92}" stroke="#dccdb5" stroke-width="4"/>`).join('')}
${Z.briefkastenD(540, 1180, { s: 2.6 })}
${z('z9', `<g transform="translate(540 930) rotate(-6)"><rect x="-170" y="-200" width="340" height="230" rx="8" fill="#fffdf2" stroke="${K}" stroke-width="6"/><path d="M-130 -150 h220 M-130 -100 h170 M-130 -50 h200" stroke="#7b4fd6" stroke-width="10" stroke-linecap="round"/></g>`)}
${Z.armD(1080, 900, { rot: -110, s: 1.4, o: 'kundin', lang: 600 })}`,
        anim: [{ id: 'z9', typ: 'pop', bei: 'Zettel', ton: 'kritzel' }],
      },
      {
        text: '*Name*, *Lieblingstier*, eine *gute Tat*.',
        bild: () => `${tisch()}
<g transform="translate(540 1100) rotate(-3)"><rect x="-400" y="-470" width="800" height="940" rx="10" fill="#000" opacity=".15" transform="translate(14 18)"/>
<rect x="-400" y="-470" width="800" height="940" rx="10" fill="#fffdf2" stroke="${K}" stroke-width="6"/>
${Array.from({ length: 9 }, (_, i) => `<line x1="-400" y1="${-330 + i * 100}" x2="400" y2="${-330 + i * 100}" stroke="#bcd6ee" stroke-width="3"/>`).join('')}
${z('n10', text(-340, -360, 'Mia, 6 Jahre', { gross: 78, farbe: '#4b3fa0', anker: 'start', gewicht: 800, stil: 'italic' }))}
${z('t10', `${text(-340, -160, 'Lieblingstier:', { gross: 60, farbe: '#4b3fa0', anker: 'start', gewicht: 800, stil: 'italic' })}${text(-340, -70, 'Pferd', { gross: 78, farbe: '#4b3fa0', anker: 'start', gewicht: 800, stil: 'italic' })}`)}
${z('g10', `${text(-340, 130, 'Gute Tat: hat Oma', { gross: 60, farbe: '#e23d4d', anker: 'start', gewicht: 800, stil: 'italic' })}${text(-340, 230, 'beim Einkaufen', { gross: 60, farbe: '#e23d4d', anker: 'start', gewicht: 800, stil: 'italic' })}${text(-340, 330, 'geholfen ♥', { gross: 60, farbe: '#e23d4d', anker: 'start', gewicht: 800, stil: 'italic' })}`)}
</g>`,
        anim: [
          { id: 'n10', typ: 'pop', bei: 'Name' },
          { id: 't10', typ: 'pop', bei: 'Lieblingstier' },
          { id: 'g10', typ: 'pop', bei: 'gute' },
        ],
      },
      // ---------- 03 DIE TÜR ----------
      {
        kapitel: 'DIE TÜR',
        text: '*Heiligabend*, 18 Uhr. Du *klingelst*.',
        toene: [{ name: 'klingel', bei: 'klingelst' }],
        bild: () => `${nacht()}${Z.mondD(900, 640, 44)}
<rect x="0" y="700" width="1080" height="1100" fill="#e9dcc8"/>
${Z.haustuerD(600, 1560, { s: 1.4 })}
<ellipse cx="150" cy="1240" rx="150" ry="190" fill="#8a5a3a" stroke="${K}" stroke-width="6"/><path d="M90 1080 q60 -40 120 0" stroke="#5a3a26" stroke-width="10" fill="none"/>
${santaHinten(360, 2150, 1.5, { pose: [[10, 8], [100, 20]] })}
${Z.schneeDecke(1760, { y1: 1920 })}`,
      },
      {
        text: '„*Mia*, du hast *Oma* geholfen.“',
        zoom: 1.12, zoomPunkt: [540, 1000],
        bild: () => `${warm()}${Z.kindD(540, 2300, { s: 2.5, ...MIA, mund: 'oh', brauen: 'hoch' })}
${z('s12', [[200, 760, 1.4], [880, 700, 1.1], [150, 1250, 0.9], [930, 1200, 1.3], [820, 950, 0.7]].map(([x, y, s]) => stern(x, y, s)).join(''))}`,
        anim: [{ id: 's12', typ: 'pop', bei: 'Oma', ton: 'glitzer' }],
      },
      {
        text: 'Der *Papa* weint fast.',
        zoom: 1.12, zoomPunkt: [540, 950],
        bild: () => `${warm()}${Z.figurD('beamter', { x: 540, y: 2450, s: 2.3, nurOben: true, mund: 'laecheln', brauen: 'besorgt' })}
<g id="t13"><path d="M470 990 C455 1020 458 1045 472 1050 C486 1045 488 1020 470 990 Z" fill="#8fd3ff" stroke="${K}" stroke-width="4"/><path d="M612 1010 C597 1040 600 1065 614 1070 C628 1065 630 1040 612 1010 Z" fill="#8fd3ff" stroke="${K}" stroke-width="4"/></g>`,
        anim: [{ id: 't13', typ: 'schieb', bei: 'weint', y: 60, dauer: 1.2 }],
      },
      {
        text: '*Zehn Minuten*, *50 Euro*.',
        bild: () => `${warm()}${Z.armD(1080, 1100, { rot: -100, s: 1.5, o: 'beamter', lang: 700 })}
${Z.geldscheinD(560, 1060, '50 €', { s: 2.3, rot: -8, id: 'g14' })}
${Z.stoppuhr(250, 1450, '10 MIN', { s: 0.9, id: 'u14', versteckt: true })}`,
        anim: [
          { id: 'u14', typ: 'pop', bei: 'Zehn' },
          { id: 'g14', typ: 'wackel', bei: '50', dauer: 1, grad: 3, ton: 'kasse' },
        ],
      },
      // ---------- 04 DIE GRUPPE ----------
      {
        kapitel: 'DIE GRUPPE',
        text: 'Der Papa schreibt in die *Straßengruppe*.',
        bild: () => `${voll('#dfe7ef')}${handyHand(`${kopfzeile('LINDENSTRASSE')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
${chat(-240, ['Lea: Frohe Weihnachten!'])}
${chat(-150, ['Der Weihnachtsmann', 'kannte Mias gute', 'Tat!!! Ich heule 😭'], { ich: true, id: 'm15' })}`, { aermel: '#34508a', o: 'beamter' })}`,
        anim: [{ id: 'm15', typ: 'pop', bei: 'schreibt', ton: 'handy' }],
      },
      {
        text: 'Um 19 Uhr: *23 Nachrichten*.',
        bild: () => `${voll('#dfe7ef')}${handyHand(`${kopfzeile('LINDENSTRASSE')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
${[['Wer ist das??'], ['Kommt der auch zu uns?'], ['Nummer bitte!'], ['Wir zahlen auch!'], ['Um 18 Uhr bitte'], ['Bei uns auch 18 Uhr']].map((t, i) => chat(-250 + i * 82, t, { id: `m16${i}` })).join('')}`)}
${Z.knall(860, 700, '23', { w: 220, h: 180, gross: 100, id: 'n16', versteckt: true })}`,
        anim: [
          ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `m16${i}`, typ: 'pop', bei: i * 0.25 })),
          { id: 'n16', typ: 'pop', bei: '23', ton: 'handy' },
        ],
      },
      {
        text: 'Alle wollen dich um *18 Uhr*.',
        bild: () => karte(Z.karteD({ pins: PINS, uhr: '18:00' })),
      },
      // ---------- 05 DIE RUNDE ----------
      {
        kapitel: 'DIE RUNDE',
        text: '*Trick*: Termine im *Viertelstundentakt*.',
        bild: () => `${voll('#e8f1f7')}${handyHand(`${kopfzeile('HEILIGABEND', ROT)}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${['17:00  Huber', '17:15  Becker', '17:30  Wolf', '17:45  Yilmaz', '18:00  Schmidt', '18:15  Meier', '18:30  Nowak'].map((t, i) => z(`l18${i}`, `${text(-150, -200 + i * 78, t, { gross: 34, anker: 'start' })}<line x1="-160" y1="${-180 + i * 78}" x2="160" y2="${-180 + i * 78}" stroke="#e6e0d8" stroke-width="3"/>`)).join('')}`)}`,
        anim: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ id: `l18${i}`, typ: 'pop', bei: 0.2 + i * 0.22, ton: i === 0 ? 'kritzel' : false })),
      },
      {
        text: 'Die *Geschenke* stellen die Eltern *vor die Tür*.',
        bild: () => `${nacht()}<rect x="0" y="560" width="1080" height="1100" fill="#e9dcc8"/>
${Z.haustuerD(540, 1450, { s: 1.4 })}
${z('p19a', Z.geschenkD(290, 1570, { s: 1.1, schild: 'MIA' }))}${z('p19b', Z.geschenkD(560, 1590, { s: 0.9, farbe: '#4cc2ea', schild: 'BEN' }))}${z('p19c', Z.geschenkD(820, 1570, { s: 1.0, farbe: '#5fd068', band: '#e23d4d', schild: 'LEA' }))}
${Z.schneeDecke(1640, { y1: 1920 })}`,
        anim: [
          { id: 'p19a', typ: 'pop', bei: 'Geschenke' },
          { id: 'p19b', typ: 'pop', bei: 'Eltern' },
          { id: 'p19c', typ: 'pop', bei: 'Tür' },
        ],
      },
      {
        text: '*Klingeln*, *Zettel*, *Geschenk*, *Foto*.',
        bild: () => `${warm()}${Z.kindD(540, 1500, { s: 1.35, ...BEN, mund: 'lachen', brauen: 'hoch' })}
${Z.geschenkD(540, 1330, { s: 1.5, farbe: '#4cc2ea', schild: 'BEN' })}
${Z.armD(250, 1900, { rot: 28, s: 1.3, aermel: ROT, lang: 800 })}${Z.armD(830, 1900, { rot: -28, s: 1.3, aermel: ROT, lang: 800 })}
${Z.knall(820, 760, 'KLICK!', { w: 300, h: 170, gross: 60, id: 'f20', versteckt: true })}`,
        anim: [
          { id: 'f20', typ: 'pop', bei: 'Foto' },
        ],
      },
      {
        text: '*Zwölf Minuten* pro Familie.',
        bild: () => `${voll('#e8f1f7')}${Z.stoppuhr(540, 1080, '12 MIN', { s: 2.2 })}`,
      },
      {
        text: '*Zehn Türen*, *eine Straße*.',
        bild: () => karte(`${Z.karteD({ pins: PINS, route: true })}`),
      },
      {
        text: 'Viertel vor neun: *neun von zehn*.',
        toene: [{ name: 'ding', bei: 'zehn' }],
        bild: () => `${nacht()}
${Array.from({ length: 10 }, (_, i) => { const x = 130 + (i % 5) * 205, y = 760 + Math.floor(i / 5) * 290; return `<rect x="${x - 60}" y="${y}" width="120" height="200" rx="10" fill="${['#2f6b4f', '#7b4fd6', '#c0504d', '#3b6aa3', '#a8743f'][i % 5]}" stroke="${K}" stroke-width="5"/><circle cx="${x + 36}" cy="${y + 110}" r="8" fill="#ffc83d"/>${i < 9 ? check(x, y + 100, 34) : text(x, y + 120, '10', { gross: 56, farbe: '#fff' })}`; }).join('')}
${Z.balkenD(140, 1400, 800, 9, 10, { farbe: '#5fd068' })}
${Z.weckerD(880, 640, 0.7, { text: '20:45' })}`,
      },
      // ---------- 06 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG',
        text: 'Zehn Familien mal *50 Euro*.',
        bild: () => rechnungsHandy(`${text(0, -150, '10 × 50 €', { gross: 58 })}<line x1="-140" y1="-110" x2="140" y2="-110" stroke="${K}" stroke-width="5"/>`),
      },
      {
        text: 'Das sind *500 Euro Umsatz* an einem Abend.', preis: '500 €', preisBei: '500',
        bild: () => `${rechnungsHandy(`${text(0, -150, '10 × 50 €', { gross: 58 })}<line x1="-140" y1="-110" x2="140" y2="-110" stroke="${K}" stroke-width="5"/>
<g id="r25" style="visibility:hidden">${text(0, -10, '= 500 €', { gross: 72, farbe: '#1f9d55' })}${text(0, 50, 'Umsatz an 1 Abend', { gross: 28, gewicht: 700, farbe: '#5b544c' })}</g>`)}
${z('geld25', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [
          { id: 'r25', typ: 'pop', bei: '500', ton: 'kasse' },
          { id: 'geld25', typ: 'pop', bei: 'Umsatz' },
        ],
      },
      {
        text: '*Deutschland-Check*: ein *Abend* im Jahr, *Kostüm*, *Steuern*.',
        bild: () => checkHandy(zeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Abend', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Kostüm', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Steuern', ton: 'kritzel' },
        ],
      },
      {
        text: 'Bleiben *grob 310 Euro*. Für *vier Stunden*.', preis: '≈310 €', preisBei: '310',
        bild: () => `${checkHandy(`${zeilen(true)}<line x1="-150" y1="110" x2="150" y2="110" stroke="${K}" stroke-width="5"/>
<g id="r27" style="visibility:hidden">${text(0, 190, '≈ 310 €', { gross: 76, farbe: '#e0531a' })}${text(0, 232, 'für 4 Stunden', { gross: 26, gewicht: 700, farbe: '#5b544c' })}${text(0, 266, 'GROB GESCHÄTZT', { gross: 22, gewicht: 800, farbe: '#9a938a' })}</g>`)}
${Z.stempel(560, 1480, 'GEHT SO', { gross: 90, farbe: '#e0a21a', rot: -10, id: 'st27', versteckt: true })}`,
        anim: [
          { id: 'r27', typ: 'pop', bei: '310' },
          { id: 'st27', typ: 'pop', bei: 'Stunden', von: 2, ton: 'stempel' },
        ],
      },
      // ---------- 07 DER ZOPF ----------
      {
        kapitel: 'DER ZOPF',
        text: '*Letzte Tür*.',
        bild: () => `${nacht()}${Z.mondD(160, 680, 44)}
${Z.hausD(270, 1450, { breite: 440, hoehe: 320, nacht: true, garage: false })}${Z.hausD(820, 1450, { breite: 440, hoehe: 320, nacht: true, garage: false })}
${check(270, 960, 40)}${Z.etikett(820, 900, 'NR. 10', { gross: 44, farbe: '#ffc83d' })}
${Z.schneeDecke(1440, { y1: 1920 })}
${santaHinten(640, 1900, 0.75)}`,
      },
      {
        text: 'Ein *Junge* zieht an deinem *Ärmel*.',
        bild: () => `${warm()}
<g transform="translate(810 0)"><rect x="-95" y="420" width="190" height="830" rx="40" fill="${ROT}" stroke="${K}" stroke-width="6"/><rect x="-105" y="1200" width="210" height="70" rx="30" fill="#fff" stroke="${K}" stroke-width="6"/>
<ellipse cx="0" cy="1335" rx="70" ry="80" fill="#b97a52" stroke="${K}" stroke-width="6"/></g>
<g id="j29">${Z.kindD(520, 2250, { s: 2.1, ...BEN, mund: 'oh', brauen: 'hoch', pose: [[10, 8], [168, -10]] })}</g>`,
        anim: [{ id: 'j29', typ: 'wackel', bei: 'zieht', dauer: 1, grad: 2 }],
      },
      {
        text: '„Weihnachtsmann, du hast ja einen *Zopf*!“',
        zoomPunkt: [600, 1000],
        bild: () => tuerBild(`${Z.kindD(300, 1690, { s: 0.8, ...MIA, mund: 'lachen' })}
${Z.weihnachtsmannD('macherin', { x: 540, y: 1680, s: 1.15, zopf: true, mund: 'oh', brauen: 'hoch' })}
${Z.kindD(800, 1690, { s: 0.8, ...BEN, mund: 'lachen', pose: [[10, 8], [150, -30]] })}
${Z.zeiger(860, 640, 'ZOPF!', 660, 920, { gross: 48, id: 'p30', versteckt: true })}`),
        anim: [{ id: 'p30', typ: 'pop', bei: 'Zopf', ton: 'gloeckchen' }],
      },
    ],
  };
};
