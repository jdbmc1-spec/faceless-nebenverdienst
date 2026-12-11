// Folge 10: Nachgerechnet – Mystery-Boxen mit iPhone-Chance (Duo, Teil 2 zum Scooter). Skript: skript.md
// Vollbild (Vorlage: videos/scooter/video.mjs). Bauplan 2026-12-11: Zahlen steigen → Rechts-Haken → 0 € → Pointe.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  const ROT = '#e23d4d', LILA = '#6c3fc4', LILA_S = '#5530a3', GOLD = '#ffd23f';

  // Zimmer: helle Wand, Holzboden ab y 1580
  const zimmer = (wand = '#efe6f7') => `${voll(wand)}<rect x="0" y="1580" width="1080" height="340" fill="#c99a6a"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="0" y1="${1630 + i * 55}" x2="1080" y2="${1630 + i * 55}" stroke="#b3855a" stroke-width="4"/>`).join('')}<line x1="0" y1="1580" x2="1080" y2="1580" stroke="${K}" stroke-width="6"/>`;
  // Mystery-Box: lila mit goldenem Fragezeichen. Ursprung = Mitte unten.
  const box = (x, y, s = 1, { offen = false, inhalt = '', rot = 0, id } = {}) => `<g${id ? ` id="${id}"` : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<ellipse cx="0" cy="6" rx="150" ry="16" fill="#000" opacity=".15"/>${inhalt}
<rect x="-130" y="-200" width="260" height="200" rx="10" fill="${LILA}" stroke="${K}" stroke-width="6"/><rect x="70" y="-196" width="56" height="192" fill="${LILA_S}"/>
${offen ? `<path d="M-130 -200 L-200 -270 L-150 -290 L-90 -210 Z M130 -200 L200 -270 L150 -290 L90 -210 Z" fill="#8a5ad9" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`
    : `<rect x="-142" y="-240" width="284" height="52" rx="10" fill="#8a5ad9" stroke="${K}" stroke-width="6"/><rect x="-16" y="-240" width="32" height="240" fill="${GOLD}" stroke="${K}" stroke-width="4"/>`}
<text x="-60" y="-50" text-anchor="middle" font-family="Inter" font-weight="900" font-size="120" fill="${GOLD}" stroke="${K}" stroke-width="10" paint-order="stroke">?</text></g></g>`;
  const stapel = (x, y, s = 0.6, reihen = 4) => Array.from({ length: reihen }, (_, r) => [-1, 0, 1].slice(0, 3 - (r % 2)).map((c) => box(x + c * 290 * s + (r % 2) * 145 * s, y - r * 250 * s, s, { rot: ((r + c) % 3) - 1 })).join('')).join('');
  const socke = (x, y, s = 1, farbe = '#e23d4d', rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-40 -150 L30 -150 L30 -10 C30 30 10 50 -40 50 L-110 50 C-140 50 -150 10 -120 -5 L-40 -40 Z" fill="${farbe}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<rect x="-46" y="-170" width="82" height="34" rx="8" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M-36 -110 H24 M-36 -80 H24" stroke="#fff" stroke-width="10" opacity=".7"/></g>`;
  const kabel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 40 C-120 -20 -40 -60 -60 -10 C-80 40 20 40 0 -10 C-20 -60 80 -40 60 10 L100 10" stroke="#f4f4f6" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-80 40 C-120 -20 -40 -60 -60 -10 C-80 40 20 40 0 -10 C-20 -60 80 -40 60 10 L100 10" stroke="${K}" stroke-width="3" fill="none"/>
<rect x="96" y="-6" width="50" height="34" rx="6" fill="#f4f4f6" stroke="${K}" stroke-width="5"/></g>`;
  const iphone = (x, y, s = 1, { glanz = true } = {}) => `<g transform="translate(${x} ${y}) scale(${s})">${glanz ? `${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M0 0 L${Math.cos(i * 0.785) * 300} ${Math.sin(i * 0.785) * 300}" stroke="${GOLD}" stroke-width="40" opacity=".35"/>`).join('')}<circle r="200" fill="#fff6c8" opacity=".5"/>` : ''}
${Z.handyD(0, 0, `<rect x="-186" y="-374" width="372" height="760" fill="#9fd3ff"/><circle cx="0" cy="-60" r="90" fill="#c9b6ff" opacity=".8"/><circle cx="60" cy="40" r="110" fill="#ffb6e1" opacity=".6"/>`, { s: 0.45 })}</g>`;
  const glitzer = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill="${GOLD}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const konfetti = (n = 26) => Array.from({ length: n }, (_, i) => `<rect x="${(i * 137) % 1000 + 40}" y="${600 + (i * 211) % 700}" width="22" height="12" rx="3" fill="${[ROT, GOLD, '#3b6fd6', '#5fb84a', '#ff8a2a'][i % 5]}" transform="rotate(${(i * 47) % 180} ${(i * 137) % 1000 + 40} ${600 + (i * 211) % 700})"/>`).join('');

  const handyHand = (inhalt, o = 'macherin') => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, o, aermel: o === 'kumpel' ? '#f4f4f6' : null })}`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const screen = (titel, farbe, inhalt, grund = '#fff', hinten = '#e8f1f7') => `${voll(hinten)}${handyHand(`${kopfzeile(titel, farbe)}<rect x="-186" y="-278" width="372" height="664" fill="${grund}"/>${inhalt}`)}`;

  const CHECK = [['Geld für Gewinnchance', 'c1', K], ['= Glücksspiel', 'c2', ROT], ['ohne Erlaubnis:', 'c3', K], ['Straftat (§ 287 StGB)', 'c4', ROT]];
  const checkZeilen = (an) => CHECK.map(([t, id, f], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -130 + i * 62, t, { gross: 31, farbe: f }))).join('');
  const checkHandy = (inhalt) => screen('DEUTSCHLAND-CHECK', '#2d2a3e', `${text(0, -200, '4.000 € zu zweit?', { gross: 30, farbe: '#9a938a' })}${inhalt}`);

  // Bild 0 und Schlussbild: beide hinter einem Stapel
  const duo = (mundK = 'lachen', mundM = 'lachen') => `${Z.figurD('kumpel', { x: 230, y: 1700, s: 1.0, pose: 'hueften', mund: mundK, brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 860, y: 1700, s: 1.0, pose: 'hueften', mund: mundM, blick: -1 })}`;

  return {
    layout: 'vollbild',
    tempo: 1.15,
    teppich: 'spannung',
    stimme: { stability: 0.38, style: 0.45 },
    titelbild: {
      zeile1: 'Mystery-Boxen verkaufen',
      zeile2: '4.000 € im Monat?',
      strich: '4.000 €',
      gross1: 80, gross2: 80,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${zimmer()}
${Z.figurD('kumpel', { x: 260, y: 1700, s: 0.95, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 830, y: 1700, s: 0.95, pose: 'hueften', mund: 'lachen', blick: -1 })}
${box(545, 1600, 0.9, { offen: true, inhalt: iphone(0, -260, 0.9) })}
${Z.deutschlandband(540, 1650, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DIE BOXEN ----------
      {
        kapitel: 'DIE BOXEN', hook: true, preis: '20 €', preisBei: '20',
        text: 'Du und dein *Kumpel* packen *100 Mystery-Boxen*. *20 Euro* das Stück.',
        zoomPunkt: [540, 1200],
        toene: [{ name: 'boom', bei: 0 }],
        bild: () => `${zimmer()}${duo()}${stapel(540, 1620, 0.62, 4)}
${Z.etikett(540, 760, '20 € / BOX', { gross: 54, farbe: GOLD, id: 'e1', rot: -5 })}`,
        anim: [{ id: 'e1', typ: 'wackel', bei: 0, dauer: 2.8, grad: 5 }],
      },
      {
        text: 'In *einer*: ein *iPhone*.',
        bild: () => `${voll('#2d2a3e')}${box(540, 1600, 1.8, { offen: true, inhalt: z('i2', iphone(0, -290, 1.0)) })}`,
        anim: [{ id: 'i2', typ: 'pop', bei: 'iPhone', ton: 'boom' }],
      },
      {
        text: 'In den anderen: *Socken*, *Ladekabel*, *Gummienten*.',
        bild: () => `${voll('#fff4d6')}
${z('d3a', socke(250, 1200, 1.4, ROT, -10))}${z('d3b', kabel(540, 1200, 1.6))}${z('d3c', Z.enteD(850, 1220, 1.7))}`,
        anim: [{ id: 'd3a', typ: 'pop', bei: 'Socken' }, { id: 'd3b', typ: 'pop', bei: 'Ladekabel' }, { id: 'd3c', typ: 'pop', bei: 'Gummienten', ton: 'quietsch' }],
      },
      {
        text: 'Wert: *3 Euro* pro Box.',
        bild: () => `${voll('#e8f1f7')}${box(540, 1600, 1.6, { offen: true, inhalt: `${socke(-60, -200, 0.6, '#3b6fd6', -20)}${Z.enteD(60, -230, 0.8)}` })}
${Z.knall(540, 760, '3 €', { w: 320, h: 200, gross: 96, id: 'w4', versteckt: true })}`,
        anim: [{ id: 'w4', typ: 'pop', bei: '3' }],
      },
      // ---------- 02 DER VERKAUF ----------
      {
        kapitel: 'DER VERKAUF',
        text: 'Einer *packt*. Einer *filmt*.',
        bild: () => `${zimmer()}
${z('f5a', `${Z.figurD('macherin', { x: 260, y: 1700, s: 0.95, pose: 'halten', mund: 'lachen', blick: 1 })}${box(300, 1440, 0.55, { offen: true })}`)}
${z('f5b', `${Z.figurD('kumpel', { x: 640, y: 1700, s: 0.95, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.handyD(960, 1130, `<rect x="-186" y="-374" width="372" height="760" fill="#2d2a3e"/><circle cx="-100" cy="-290" r="26" fill="${ROT}"/>${text(10, -278, 'REC', { gross: 50, farbe: '#fff' })}`, { s: 0.3, rot: 8 })}`)}`,
        anim: [{ id: 'f5a', typ: 'pop', bei: 'packt' }, { id: 'f5b', typ: 'pop', bei: 'filmt' }],
      },
      {
        text: '*Markier* den, der jede *Überraschungsei*-Figur aufhebt.',
        bild: () => `${voll('#e3eef6')}${Z.markierD({ y: 1700 })}
${z('u6', `<g transform="translate(820 760) rotate(12)"><ellipse rx="70" ry="90" fill="#fff" stroke="${K}" stroke-width="6"/><path d="M-70 0 Q-35 -30 0 0 Q35 30 70 0 L70 20 Q35 50 0 20 Q-35 -10 -70 20 Z" fill="${ROT}"/><ellipse cx="-24" cy="-40" rx="14" ry="22" fill="#fff" opacity=".7"/></g>`)}`,
        anim: [{ id: 'u6', typ: 'pop', bei: 'Überraschungsei' }],
      },
      {
        text: 'Euer Video: „Wer kriegt das *iPhone*?“',
        bild: () => screen('VIDEO', '#2d2a3e', `${box(0, 230, 0.75, { offen: true, inhalt: iphone(0, -260, 0.6) })}
<rect x="-170" y="-260" width="340" height="150" rx="16" fill="${LILA}"/>${text(0, -200, 'WER KRIEGT', { gross: 38, farbe: '#fff' })}${text(0, -140, 'DAS iPHONE?', { gross: 46, farbe: GOLD })}
${z('v7', `<rect x="-120" y="300" width="240" height="64" rx="32" fill="${GOLD}" stroke="${K}" stroke-width="4"/>${text(0, 344, 'BOX: 20 €', { gross: 36 })}`)}`, '#1d1d24', '#2d2a3e'),
        anim: [{ id: 'v7', typ: 'pop', bei: 'iPhone' }],
      },
      {
        text: 'Alle *100 Boxen*: weg in *einem Tag*.',
        bild: () => `${voll('#fff4d6')}${Z.kalenderD(540, 900, { titel: 'TAG 1', s: 1.6 })}${z('s8', Z.stempel(560, 960, 'WEG', { gross: 110, farbe: '#1f9d55', rot: -12 }))}
${Z.balkenD(140, 1350, 800, 100, 100, { text: '100 / 100' })}`,
        anim: [{ id: 's8', typ: 'pop', bei: 'Tag', ton: 'stempel' }],
      },
      {
        text: 'Dein *Nachbar* kauft *sieben*.',
        bild: () => `${voll('#e6e1d6')}${Z.figurD('nachbar', { x: 420, y: 1720, s: 1.05, pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${z('n9', `${[0, 1, 2, 3, 4, 5, 6].map((i) => box(760 + (i % 2) * 30, 1660 - i * 120, 0.5, { rot: (i % 3) * 4 - 4 })).join('')}${Z.mengeD(860, 760, '×7', { s: 0.8 })}`)}`,
        anim: [{ id: 'n9', typ: 'pop', bei: 'sieben' }],
      },
      // ---------- 03 DAS AUSPACKEN ----------
      {
        kapitel: 'DAS AUSPACKEN',
        text: 'Alle filmen ihr *Auspacken*.',
        bild: () => `${voll('#2d2a3e')}${[[290, 880], [790, 880], [290, 1380], [790, 1380]].map(([x, y], i) => z(`p10${i}`, Z.handyD(x, y, `<rect x="-186" y="-374" width="372" height="760" fill="${['#ffe9d6', '#e3eef6', '#e9f2e4', '#f7e3ef'][i]}"/>${box(0, 300, 0.9, { offen: true, inhalt: socke(0, -240, 0.8, [ROT, '#3b6fd6', '#5fb84a', '#ff8a2a'][i], -10) })}<circle cx="-130" cy="-320" r="20" fill="${ROT}"/>`, { s: 0.58 }))).join('')}`,
        anim: [0, 1, 2, 3].map((i) => ({ id: `p10${i}`, typ: 'pop', bei: 0.05 + i * 0.25, ton: i ? false : 'handy' })),
      },
      {
        text: '*99 Mal*: *Socken*.',
        bild: () => `${voll('#fff0e0')}${Array.from({ length: 14 }, (_, i) => socke(210 + (i % 5) * 170, 900 + Math.floor(i / 5) * 280, 0.9, [ROT, '#3b6fd6', '#5fb84a', '#ff8a2a', LILA][i % 5], (i * 23) % 40 - 20)).join('')}
${Z.mengeD(540, 1560, '×99', { id: 'm11', versteckt: true })}`,
        anim: [{ id: 'm11', typ: 'pop', bei: '99', ton: 'fehler' }],
      },
      {
        text: 'Ein Mädchen aus *Kiel* kriegt das *iPhone*.',
        bild: () => `${voll('#fff0e0')}${konfetti()}${Z.figurD('kundin', { x: 540, y: 1720, s: 1.15, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })}
${Z.etikett(540, 640, 'KIEL', { gross: 50, farbe: GOLD })}${z('i12', iphone(840, 900, 0.8))}`,
        anim: [{ id: 'i12', typ: 'pop', bei: 'iPhone', ton: 'jubel' }],
      },
      // ---------- 04 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG', preis: '2.000 €', preisBei: '2.000',
        text: '*100* mal *20*: *2.000 Euro*.',
        bild: () => `${screen('RECHNUNG', '#2f6fb3', `${text(0, -150, '100 × 20 €', { gross: 56 })}<line x1="-150" y1="-110" x2="150" y2="-110" stroke="${K}" stroke-width="5"/>
${z('r13', text(0, -10, '= 2.000 €', { gross: 70, farbe: '#1f9d55' }))}`)}
${z('geld13', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '20 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [{ id: 'r13', typ: 'pop', bei: '2.000', ton: 'kasse' }, { id: 'geld13', typ: 'pop', bei: '2.000', ton: false }],
      },
      {
        text: 'Minus *Kram* und *iPhone*: *1.000 Euro* Gewinn.', preis: '1.000 €', preisBei: '1.000',
        bild: () => screen('RECHNUNG', '#2f6fb3', `${text(-150, -190, 'Boxen', { gross: 32, anker: 'start', gewicht: 700 })}${text(150, -190, '2.000 €', { gross: 38, anker: 'end' })}
${z('r14a', `${text(-150, -126, 'Kram', { gross: 32, anker: 'start', gewicht: 700 })}${text(150, -126, '− 300 €', { gross: 38, anker: 'end', farbe: ROT })}`)}
${z('r14b', `${text(-150, -62, 'iPhone', { gross: 32, anker: 'start', gewicht: 700 })}${text(150, -62, '− 700 €', { gross: 38, anker: 'end', farbe: ROT })}`)}
<line x1="-150" y1="-24" x2="150" y2="-24" stroke="${K}" stroke-width="5"/>
${z('r14c', `${text(0, 70, '= 1.000 €', { gross: 70, farbe: '#1f9d55' })}${text(0, 116, 'pro Runde', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}`),
        anim: [{ id: 'r14a', typ: 'pop', bei: 'Kram', ton: 'kritzel' }, { id: 'r14b', typ: 'pop', bei: 'iPhone', ton: 'kritzel' }, { id: 'r14c', typ: 'pop', bei: '1.000', ton: 'kasse' }],
      },
      {
        text: 'Jede *Woche* eine Runde: *4.000 Euro* im Monat.', preis: '4.000 €', preisBei: '4.000',
        bild: () => `${screen('RECHNUNG', '#2f6fb3', `${text(0, -150, '4 × 1.000 €', { gross: 56 })}<line x1="-150" y1="-110" x2="150" y2="-110" stroke="${K}" stroke-width="5"/>
${z('r15', `${text(0, -10, '= 4.000 €', { gross: 70, farbe: '#1f9d55' })}${text(0, 50, 'im Monat, zu zweit', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}
${[0, 1, 2, 3].map((i) => box(-135 + i * 90, 320, 0.28)).join('')}`)}
${z('geld15', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '100 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [{ id: 'r15', typ: 'pop', bei: '4.000', ton: 'kasse' }, { id: 'r15', typ: 'zeige', bei: 'Monat', ton: 'riser' }, { id: 'geld15', typ: 'pop', bei: 'Monat' }],
      },
      // ---------- 05 DER HAKEN ----------
      {
        kapitel: 'DER HAKEN',
        text: '*Deutschland-Check*: Bezahlen für eine *Gewinnchance*? *Glücksspiel*. Ohne *Erlaubnis*: *Straftat*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Gewinnchance', ton: 'schluessel' },
          { id: 'c2', typ: 'pop', bei: 'Glücksspiel', ton: 'boom' },
          { id: 'c3', typ: 'pop', bei: 'Erlaubnis', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Straftat', ton: 'handschellen' },
        ],
      },
      {
        text: 'Bleiben *0 Euro*. Wieder bis zu *2 Jahre* Haft.', preis: '0 €', preisBei: '0',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="150" x2="150" y2="150" stroke="${K}" stroke-width="5"/>
${z('r17', `${text(0, 236, '= 0 €', { gross: 80, farbe: ROT })}${text(0, 290, 'bis 2 Jahre Haft', { gross: 28, gewicht: 800, farbe: '#5b544c' })}`)}`)}
${Z.stempel(560, 1680, 'FINGER WEG', { gross: 84, farbe: ROT, rot: -10, id: 'st17', versteckt: true })}`,
        toene: [{ name: 'zelle', bei: 'Haft' }],
        anim: [{ id: 'r17', typ: 'pop', bei: '0' }, { id: 'st17', typ: 'pop', bei: 'Wieder', von: 2, ton: 'stempel' }],
      },
      // ---------- 06 DIE SOCKEN ----------
      {
        kapitel: 'DIE SOCKEN',
        text: 'Also: Geld *zurück*. An *100 Leute*.',
        bild: () => `${screen('ÜBERWEISUNGEN', '#2f6fb3', Array.from({ length: 8 }, (_, i) => `<rect x="-170" y="${-262 + i * 80}" width="340" height="70" rx="10" fill="${i % 2 ? '#f4f6fa' : '#fff'}"/>
${text(-150, -218 + i * 80, ['an Kurt', 'an Kurt', 'an Kurt', 'an Kiel_Lea', 'an mo_99', 'an jassi', 'an tobi.k', 'an lena_04'][i], { gross: 26, gewicht: 700, anker: 'start' })}${text(150, -218 + i * 80, '− 20 €', { gross: 30, anker: 'end', farbe: ROT })}`).join(''))}
${z('m18', Z.mengeD(870, 1320, '×100', { s: 0.75, farbe: '#ff8a8a' }))}`,
        anim: [{ id: 'm18', typ: 'pop', bei: 'Leute', ton: 'fehler' }],
      },
      {
        text: 'Übrig bleiben *99 Paar Socken*.',
        bild: () => `${zimmer()}${Array.from({ length: 30 }, (_, i) => socke(80 + (i * 173) % 940, 1560 - Math.floor(i / 6) * 130 - (i % 3) * 20, 0.7, [ROT, '#3b6fd6', '#5fb84a', '#ff8a2a', LILA][i % 5], (i * 37) % 80 - 40)).join('')}
${Z.mengeD(540, 820, '×99', { id: 'm19', versteckt: true })}`,
        anim: [{ id: 'm19', typ: 'pop', bei: '99' }],
      },
      {
        text: 'Dein *Kumpel* weiß jetzt, was er zu *Weihnachten* verschenkt.',
        zoom: 1.05,
        bild: () => `${zimmer()}${duo('lachen', 'skeptisch')}
${[[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].map(([c, r], i) => Z.geschenkD(540 + c * 170, 1600 - r * 170, { s: 0.72, farbe: [ROT, '#3b6fd6', '#5fb84a', LILA, '#ff8a2a', ROT][i], schild: 'SOCKEN' })).join('')}
${z('g20', `${glitzer(540, 760, 1.4)}${glitzer(380, 900, 0.9)}${glitzer(700, 880, 1.0)}`)}`,
        anim: [{ id: 'g20', typ: 'pop', bei: 'Weihnachten', ton: 'glitzer' }],
      },
    ],
  };
};
