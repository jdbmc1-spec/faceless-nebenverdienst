// Folge 5: Eiskratz-Service (Regeln vom 2026-12-06: ein Satz = ein Bild). Skript: skript.md
// Bauen: node <skill>/scripts/build.mjs <dieser Ordner>
// Szenen mit `kapitel` beginnen ein neues Kapitel, Szenen ohne `kapitel` sind neue Einstellungen im selben Kapitel.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;

  const BADEMANTEL = '#9fd3f0';
  const WOLF_AUTO = { farbe: '#4f86c6', schatten: '#3b6aa3' };
  const KIM_AUTO = { farbe: '#7b4fd6', schatten: '#6440b5' };
  const kalt = (farbe = '#dfe9f2') => `<rect width="1080" height="1450" fill="${farbe}"/>`;
  const nachtHimmel = () => `${Z.himmelD(1450, { nacht: true })}${Z.mondD(880, 140, 50)}`;

  // Macherin von hinten: Figur + Hinterkopf mit Pferdeschwanz über dem Gesicht
  const hinten = (x, y, s, { pose = 'unten', extraL = '', extraR = '' } = {}) => {
    const o = Z.FIGUREN2.macherin;
    return `<g transform="translate(${x} ${y}) scale(${s})">${Z.figurD('macherin', { x: 0, y: 0, s: 1, pose, extraL, extraR })}
<ellipse cx="0" cy="-650" rx="96" ry="104" fill="${o.haar}" stroke="${K}" stroke-width="5"/>
<path d="M-60 -700 Q0 -730 60 -700" stroke="${o.haarL}" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M0 -600 C-10 -560 -20 -500 -4 -440 C10 -480 20 -540 10 -600 Z" fill="${o.haar}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<rect x="-14" y="-610" width="28" height="18" rx="6" fill="${o.shirt}" stroke="${K}" stroke-width="3"/></g>`;
  };
  // Kopf von Herrn Wolf, der von unten ins Bild schaut
  const wolfGuckt = (x, y, s, mund = 'oh', brauen = 'besorgt', pose = 'unten') =>
    Z.figurD('nachbar', { x, y, s, pose, blick: 0, mund, brauen, nurOben: true });
  const dampfAufGlas = (x, y) => `<g opacity=".9"><circle cx="${x}" cy="${y}" r="70" fill="#fff"/><circle cx="${x - 70}" cy="${y - 50}" r="50" fill="#fff"/><circle cx="${x + 60}" cy="${y - 70}" r="56" fill="#fff"/><circle cx="${x}" cy="${y - 130}" r="44" fill="#fff" opacity=".8"/></g>`;
  // Hook-Bild: heißes Wasser auf die vereiste Scheibe (Anfang und Ende gleich aufgebaut)
  const kocherBild = ({ auto, aermel, o }) => `${Z.scheibeNahD({ zustand: 'eis', ...auto })}
${dampfAufGlas(330, 760)}
${Z.wasserkocherD(640, 360, 1.25, { rot: -28 })}
${Z.armD(830, 330, { rot: -90, s: 1, o, aermel, lang: 520 })}`;
  // Handy mit Hand von unten
  const handyHand = (inhalt, { id, versteckt } = {}) => `${Z.handyD(540, 640, inhalt, { s: 1.25, id, versteckt })}${Z.armD(600, 1240, { rot: -8, s: 1.1, lang: 600 })}`;
  const chat = (y, t, { id, ich = false } = {}) => `<g${id ? ` id="${id}" style="visibility:hidden"` : ''}><rect x="${ich ? -130 : -172}" y="${y}" width="300" height="62" rx="18" fill="${ich ? '#d7f7c8' : '#f1f1f4'}" stroke="#c9c9d2" stroke-width="2"/>${text(ich ? 20 : -22, y + 41, t, { gross: 24, gewicht: 700 })}</g>`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const autoReihe = (y, n, zustand, { s = 0.32, start = 110, abstand = 215, frei = 0 } = {}) =>
    Array.from({ length: n }, (_, i) => Z.autoD(start + (i % 5) * abstand, y + Math.floor(i / 5) * 150, { s, zustand: i < frei ? 'frei' : zustand, farbe: ['#4f86c6', '#e23d4d', '#5fa86a', '#e0a21a', '#9aa0ad'][i % 5], schatten: '#00000033' })).join('');

  return {
    tempo: 1.15,
    titelbild: {
      zeile1: 'Eiskratz-Service',
      zeile2: '1.200 € im Monat?',
      strich: '1.200 €',
      gross1: 96, gross2: 96,
      bild: () => `<rect width="1080" height="1450" fill="#4f86c6"/><g transform="translate(0 -260)">${Z.scheibeNahD({ zustand: 'eis', ...WOLF_AUTO })}</g>
<path d="M240 140 L820 140 L840 260 L225 260 Z" fill="#9fd2ee" opacity=".9"/>
${Z.figurD('macherin', { x: 330, y: 1640, s: 1.45, pose: [[10, 8], [150, -30]], blick: 0, mund: 'lachen', brauen: 'hoch', nurOben: true, extraR: '' })}
${Z.kratzerD(700, 460, 1.2, { rot: 25 })}
${Z.deutschlandband(590, 1010, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
    },
    szenen: [
      // ---------- 01 KNACK ----------
      {
        kapitel: 'KNACK', preis: '–', hook: true,
        text: 'Herr *Wolf* kippt *heißes Wasser* auf die *Scheibe*.',
        toene: [{ name: 'platsch', bei: 'Wasser' }],
        zoomPunkt: [400, 700],
        bild: () => kocherBild({ auto: WOLF_AUTO, aermel: BADEMANTEL, o: 'nachbar' }),
      },
      {
        text: '*Knack*.',
        toene: [{ name: 'fehler', bei: 'Knack' }],
        zoom: 1.14, zoomPunkt: [560, 600],
        bild: () => `${Z.scheibeNahD({ zustand: 'riss', ...WOLF_AUTO })}
${Z.knall(560, 250, 'KNACK!', { w: 420, h: 210, gross: 84, farbe: '#ffc83d' })}
${wolfGuckt(220, 1750, 1.25)}`,
      },
      {
        text: 'Er hält dir *5 Euro* hin.', preis: '5 €', preisBei: '5',
        bild: () => `${kalt('#e3edf5')}${Z.schneeD(26)}
${Z.armD(1000, 760, { rot: -100, s: 1.2, o: 'nachbar', aermel: BADEMANTEL, lang: 600 })}
${Z.geldscheinD(560, 640, '5 €', { s: 2.2, rot: -8, id: 'g3' })}`,
        anim: [{ id: 'g3', typ: 'wackel', bei: 'hält', dauer: 1.4, grad: 3, ton: 'kasse' }],
      },
      {
        text: '„Mach du das *morgen*.“',
        bild: () => `${kalt('#cfe6f6')}<rect x="0" y="0" width="300" height="1450" fill="#e9dcc8" stroke="${K}" stroke-width="5"/><rect x="60" y="300" width="180" height="360" fill="#b98a5e" stroke="${K}" stroke-width="5"/>
${Z.figurD('nachbar', { x: 600, y: 1760, s: 1.55, pose: 'zeigt', blick: 1, mund: 'skeptisch', brauen: 'boese' })}
<g opacity=".9"><circle cx="760" cy="520" r="36" fill="#fff"/><circle cx="820" cy="480" r="26" fill="#fff"/></g>
${Z.blase(560, 210, 'MACH DU DAS MORGEN!', { gross: 50, id: 'b4', versteckt: true })}`,
        anim: [{ id: 'b4', typ: 'pop', bei: 'Mach' }],
      },
      // ---------- 02 MINUS 8 GRAD ----------
      {
        kapitel: 'MINUS 8 GRAD',
        text: 'Nächster *Morgen*, *minus 8 Grad*.',
        bild: () => `${kalt('#d7e6f2')}${Z.schneeD(30)}
${Z.thermometerD(330, 820, 1.25, { text: '−8 °C' })}
${Z.weckerD(790, 520, 0.95, { text: '6:50' })}`,
      },
      {
        text: 'Du *kratzt* zehn *Minuten*.',
        bild: () => `${Z.scheibeNahD({ zustand: 'eis', ...WOLF_AUTO })}
<path d="M250 470 L830 470 L845 560 L240 560 Z" fill="#9fd2ee" opacity=".9"/>
<g id="kr6">${Z.kratzerD(560, 600, 1.3)}${Z.armD(560, 770, { rot: 6, s: 1.1, lang: 900 })}</g>
${Z.stoppuhr(880, 220, '10 MIN', { s: 0.8, id: 'u6', versteckt: true })}`,
        anim: [
          { id: 'kr6', typ: 'wackel', bei: 'kratzt', dauer: 1.6, grad: 3, ton: 'scratch' },
          { id: 'u6', typ: 'pop', bei: 'Minuten' },
        ],
      },
      {
        text: 'Deine *Finger* sind *taub*.',
        bild: () => `${kalt('#cfe0ef')}${Z.schneeD(30)}
${Z.armD(360, 760, { rot: 12, s: 1.5, lang: 700, o: { haut: '#ef8f86', hautS: '#d66a62', shirt: '#7b4fd6' } })}
${Z.armD(720, 760, { rot: -12, s: 1.5, lang: 700, o: { haut: '#ef8f86', hautS: '#d66a62', shirt: '#7b4fd6' } })}
<path d="M260 470 l-40 -30 M300 420 l-30 -50 M820 420 l30 -50 M860 470 l40 -30" stroke="${K}" stroke-width="8" stroke-linecap="round"/>
${Z.etikett(540, 220, 'TAUB', { gross: 80, farbe: '#9fd3f0', id: 'e7', versteckt: true })}`,
        anim: [{ id: 'e7', typ: 'pop', bei: 'taub' }],
      },
      // ---------- 03 DIE DECKE ----------
      {
        kapitel: 'DIE DECKE',
        text: 'Also gehst du *abends* raus.',
        bild: () => `${nachtHimmel()}${Z.schneeDecke(980)}${Z.laterne(140, 1000, 1.2)}
${Z.autoD(700, 1040, { s: 1.05, zustand: 'frei', ...WOLF_AUTO })}
${hinten(330, 1420, 1.05, { pose: 'halten' })}
<g transform="rotate(-8 520 990)"><rect x="430" y="930" width="180" height="120" rx="16" fill="#c0392b" stroke="${K}" stroke-width="5"/><path d="M450 930 v120 M500 930 v120 M550 930 v120 M430 980 h180 M430 1020 h180" stroke="#7f1d1d" stroke-width="10" opacity=".5"/></g>`,
      },
      {
        text: 'Alte *Decke* auf die Scheibe.',
        bild: () => `${Z.scheibeNahD({ zustand: 'decke', nacht: true, wischer: false, ...WOLF_AUTO })}
${Z.armD(260, 1080, { rot: 20, s: 1.15, lang: 700 })}${Z.armD(820, 1080, { rot: -20, s: 1.15, lang: 700 })}`,
      },
      {
        text: '*Scheibenwischer* drauf.',
        zoom: 1.14, zoomPunkt: [540, 950],
        bild: () => `${Z.scheibeNahD({ zustand: 'decke', nacht: true, ...WOLF_AUTO })}
${Z.knall(800, 760, 'KLACK', { w: 300, h: 160, gross: 60, id: 'kl10', versteckt: true })}`,
        anim: [{ id: 'kl10', typ: 'pop', bei: 'drauf', ton: 'deckel' }],
      },
      {
        text: '*Plastiktüten* über die *Spiegel*.',
        bild: () => `${nachtHimmel()}${Z.schneeD(20)}
${Z.spiegelNahD(560, 760, 1.6, { tuete: false, eis: true, ...WOLF_AUTO })}
${z('t11', Z.spiegelNahD(560, 760, 1.6, { tuete: true, eis: false, ...WOLF_AUTO }))}`,
        anim: [{ id: 't11', typ: 'pop', bei: 'Spiegel', von: 0.8 }],
      },
      {
        text: '*Morgens*: Decke runter. Scheibe *frei*.',
        bild: () => `${Z.scheibeNahD({ zustand: 'frei', ...WOLF_AUTO })}
${z('glanz12', `${Z.glanzD(300, 500, 1.4)}${Z.glanzD(780, 700, 1)}`)}
<g id="d12">${Z.scheibeNahD({ zustand: 'decke', ...WOLF_AUTO })}${Z.schneeD(40, { y1: 1000 })}</g>`,
        anim: [
          { id: 'd12', typ: 'schieb', bei: 'runter', y: -1500, dauer: 0.5, ease: 'power2.in', ton: 'teppich' },
          { id: 'glanz12', typ: 'pop', bei: 'frei', ton: 'glitzer' },
        ],
      },
      {
        text: '*Zehn Sekunden*.',
        bild: () => `${kalt('#e8f1f7')}
${Z.stoppuhr(540, 470, '0:10', { s: 2 })}
${wolfGuckt(540, 1800, 1.35, 'oh', 'hoch')}`,
      },
      // ---------- 04 DIE GRUPPE ----------
      {
        kapitel: 'DIE GRUPPE',
        text: 'Ein *Foto* in die *Straßengruppe*.',
        toene: [{ name: 'handy', bei: 'Foto' }],
        bild: () => `${kalt('#dfe7ef')}${handyHand(`${kopfzeile('LINDENSTRASSE')}
<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
<rect x="-160" y="-250" width="320" height="300" rx="14" fill="#cfe6f6" stroke="#c9c9d2" stroke-width="3"/>
<rect x="-160" y="-40" width="320" height="90" fill="#f6f9fc"/>
${Z.autoD(-70, 10, { s: 0.28, zustand: 'eis', farbe: '#e23d4d', schatten: '#00000033' })}${Z.autoD(80, 10, { s: 0.28, zustand: 'frei', ...WOLF_AUTO })}
${Z.etikett(80, -120, 'FREI!', { gross: 26, farbe: '#5fd068' })}
${chat(90, 'Ohne Kratzen 😎', { ich: true })}`)}`,
      },
      {
        text: 'Warmlaufen lassen? Kostet *10 Euro Bußgeld*.',
        bild: () => `${Z.auspuffD(WOLF_AUTO)}
${Z.stempel(540, 260, '10 € BUSSGELD', { gross: 84, id: 'st15', versteckt: true })}`,
        anim: [{ id: 'st15', typ: 'pop', bei: 'Bußgeld', von: 1.8, ton: 'stempel' }],
      },
      {
        text: 'Am Abend: *14 Nachrichten*.',
        bild: () => `${kalt('#dfe7ef')}${handyHand(`${kopfzeile('LINDENSTRASSE')}<rect x="-186" y="-278" width="372" height="664" fill="#f4f1ea"/>
${['Machst du meins auch?', 'Ich zahl!', 'Bei mir auch bitte', 'Nr. 12 hier 🙋', 'Wie viel?', 'Auch für Montag?'].map((t, i) => chat(-250 + i * 82, t, { id: `m16${i}` })).join('')}`)}
${Z.knall(860, 230, '14', { w: 220, h: 180, gross: 100, id: 'n16', versteckt: true })}`,
        anim: [
          ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `m16${i}`, typ: 'pop', bei: i * 0.25 })),
          { id: 'n16', typ: 'pop', bei: '14', ton: 'handy' },
        ],
      },
      {
        text: 'Alle wollen um *6:50* los.',
        bild: () => `${Z.karteD({ pins: [[130, 450], [320, 450], [520, 450], [700, 450], [960, 450], [240, 760], [420, 760], [680, 760], [860, 760], [150, 1060], [360, 1060], [600, 1060], [800, 1060], [980, 1060]], uhr: '6:50' })}`,
      },
      {
        text: 'Morgens schaffst du *sechs Autos*.',
        bild: () => `${kalt('#e8f1f7')}
${Z.balkenD(140, 260, 800, 6, 14, { farbe: '#e0a21a' })}
${autoReihe(560, 14, 'eis', { frei: 6, s: 0.32 })}
${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${110 + (i % 5) * 215} ${470 + Math.floor(i / 5) * 150})"><circle r="26" fill="#5fd068" stroke="${K}" stroke-width="4"/><path d="M-11 0 l8 9 l14 -16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></g>`).join('')}
${Z.weckerD(880, 1240, 0.6, { text: '7:00' })}`,
      },
      // ---------- 05 DIE RUNDE ----------
      {
        kapitel: 'DIE RUNDE',
        text: 'Also kommst du *abends*.',
        bild: () => `${nachtHimmel()}${Z.schneeDecke(980)}${Z.laterne(950, 1000, 1.2)}
${Z.autoD(260, 1030, { s: 0.7, zustand: 'frei', farbe: '#e23d4d', schatten: '#b52a39' })}${Z.autoD(760, 1030, { s: 0.7, zustand: 'frei', ...WOLF_AUTO })}
${hinten(560, 1460, 1.05, { pose: 'halten' })}
${[0, 1, 2, 3].map((i) => `<rect x="${600 + i * 6}" y="${900 - i * 34}" width="170" height="34" rx="12" fill="#d7dce6" stroke="${K}" stroke-width="4"/>`).join('')}`,
      },
      {
        text: '*Folie* drauf, *zwei Minuten* pro Auto.',
        bild: () => `${Z.scheibeNahD({ zustand: 'folie', nacht: true, wischer: false, ...WOLF_AUTO })}
${Z.armD(250, 1080, { rot: 20, s: 1.15, lang: 700 })}${Z.armD(830, 1080, { rot: -20, s: 1.15, lang: 700 })}
${Z.stoppuhr(870, 200, '2 MIN', { s: 0.75, id: 'u20', versteckt: true })}`,
        anim: [{ id: 'u20', typ: 'pop', bei: 'zwei' }],
      },
      {
        text: 'Nachts kommt *Wind*. Die Folien *fliegen* weg.',
        bild: () => `${nachtHimmel()}${Z.schneeDecke(1050)}
${Z.autoD(540, 1110, { s: 1.1, zustand: 'frei', ...WOLF_AUTO })}
<path d="M60 360 q120 -40 240 0 t240 0 M120 520 q120 -40 240 0 t240 0 M520 260 q120 -40 240 0" stroke="#cfd8f0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>
<g id="f21">${[[300, 640, -20], [620, 470, 15], [860, 300, -30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-120 -50 Q-40 -90 40 -50 T160 -40 L150 60 Q70 30 -10 70 T-130 50 Z" fill="#d7dce6" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-90 -20 L130 -10 M-100 20 L120 30" stroke="#b5bccb" stroke-width="5"/></g>`).join('')}</g>`,
        anim: [{ id: 'f21', typ: 'schieb', bei: 'fliegen', x: 260, y: -260, dauer: 1.2, ease: 'power1.in', ton: 'fliegen' }],
      },
      {
        text: '*Trick*: Enden in die *Türen* klemmen.',
        bild: () => `${kalt('#2f3a66')}
<rect x="80" y="180" width="1000" height="1120" rx="30" fill="#4f86c6" stroke="${K}" stroke-width="6"/>
<path d="M120 220 L1080 220 L1080 640 L260 640 Z" fill="#9fd2ee" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<path d="M140 680 L1080 680" stroke="#3b6aa3" stroke-width="10"/><rect x="760" y="760" width="200" height="50" rx="20" fill="#3b6aa3" stroke="${K}" stroke-width="5"/>
<path d="M80 180 L80 1300" stroke="${K}" stroke-width="14"/>
<path d="M0 60 L420 60 L330 330 L120 560 L80 600 L60 380 Z" fill="#d7dce6" stroke="${K}" stroke-width="6" stroke-linejoin="round" opacity=".97"/><path d="M40 140 L380 120 M50 240 L320 220" stroke="#b5bccb" stroke-width="6"/>
<path d="M60 560 L100 600 L100 680 L60 680 Z" fill="#d7dce6" stroke="${K}" stroke-width="5"/>
${Z.armD(330, 760, { rot: -60, s: 1.25, lang: 900 })}
<path d="M200 820 l-70 0 m22 -22 l-22 22 l22 22" stroke="#ffc83d" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${Z.etikett(600, 1150, 'FOLIE IN DIE TÜR KLEMMEN', { gross: 44, farbe: '#ffc83d', id: 'e22', versteckt: true })}`,
        anim: [{ id: 'e22', typ: 'pop', bei: 'Türen', ton: 'ding' }],
      },
      {
        text: '*14 Autos* in *45 Minuten*.',
        bild: () => `${Z.karteD({ route: true, pins: [[130, 450], [320, 450], [520, 450], [700, 450], [960, 450], [860, 760], [680, 760], [420, 760], [240, 760], [150, 1060], [360, 1060], [600, 1060], [800, 1060], [980, 1060]] })}
${Z.balkenD(140, 210, 800, 14, 14, {})}
${Z.stoppuhr(880, 1260, '45 MIN', { s: 0.7, id: 'u23', versteckt: true })}`,
        anim: [{ id: 'u23', typ: 'pop', bei: '45' }],
      },
      {
        text: '*30 Euro* im Monat, *pauschal*.', preis: '30 €/MONAT', preisBei: '30',
        toene: [{ name: 'kasse', bei: '30' }],
        bild: () => `${kalt('#dfe7ef')}${handyHand(`${kopfzeile('BANKING', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#f7f8fb"/>
${text(0, -190, 'Neuer Dauerauftrag', { gross: 28, gewicht: 700, farbe: '#5b544c' })}
${text(0, -80, '+ 30,00 €', { gross: 72, farbe: '#1f9d55' })}
${text(0, -20, 'von: H. Wolf', { gross: 28, gewicht: 700 })}
${text(0, 30, 'monatlich', { gross: 28, gewicht: 700, farbe: '#5b544c' })}
<rect x="-140" y="90" width="280" height="70" rx="20" fill="#1f9d55"/>${text(0, 137, 'EISFREI-ABO', { gross: 30, farbe: '#fff' })}`)}`,
      },
      // ---------- 06 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG',
        text: '*Drei Straßen*, *40 Autos*.',
        bild: () => {
          const pins = [];
          for (const y of [460, 760, 1060]) for (let i = 0; i < 13; i++) pins.push([70 + i * 78 + (y === 760 ? 30 : 0), y]);
          pins.push([540, 610]);
          return `${Z.karteD({ pins, strassen: 3 })}${Z.etikett(540, 220, '40 AUTOS', { gross: 70, farbe: '#ffc83d' })}`;
        },
      },
      {
        text: 'Das sind *1.200 Euro Umsatz* im Monat.', preis: '1.200 €', preisBei: '1.200',
        bild: () => `${kalt('#e8f1f7')}${handyHand(`${kopfzeile('RECHNUNG', '#2f6fb3')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -150, '40 × 30 €', { gross: 54 })}<line x1="-140" y1="-110" x2="140" y2="-110" stroke="${K}" stroke-width="5"/>
<g id="r26" style="visibility:hidden">${text(0, -10, '= 1.200 €', { gross: 64, farbe: '#1f9d55' })}${text(0, 50, 'Umsatz im Monat', { gross: 28, gewicht: 700, farbe: '#5b544c' })}</g>`)}
${z('geld26', [[150, 300, -20], [900, 260, 15], [130, 1100, 10], [940, 1050, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [
          { id: 'r26', typ: 'pop', bei: '1.200', ton: 'kasse' },
          { id: 'geld26', typ: 'pop', bei: 'Umsatz' },
        ],
      },
      {
        text: '*Deutschland-Check*: nur drei *Wintermonate*, *Folien*, *Steuern*.',
        bild: () => `${kalt('#e8f1f7')}${handyHand(`${kopfzeile('DEUTSCHLAND-CHECK', '#2d2a3e')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -200, '1.200 € im Monat', { gross: 34, farbe: '#9a938a' })}
${z('c1', text(0, -120, 'nur Dez – Feb', { gross: 38, farbe: '#e23d4d' }))}
${z('c2', text(0, -50, '− 600 € Folien', { gross: 38, farbe: '#e23d4d' }))}
${z('c3', text(0, 20, '− 900 € Steuern', { gross: 38, farbe: '#e23d4d' }))}`)}
${Z.deutschlandband(540, 110, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Wintermonate', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Folien', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Steuern', ton: 'kritzel' },
        ],
      },
      {
        text: 'Bleiben *grob 175 Euro* im Monat.', preis: '≈175 €/MONAT', preisBei: '175',
        bild: () => `${kalt('#e8f1f7')}${handyHand(`${kopfzeile('DEUTSCHLAND-CHECK', '#2d2a3e')}<rect x="-186" y="-278" width="372" height="664" fill="#fff"/>
${text(0, -200, '1.200 € im Monat', { gross: 34, farbe: '#9a938a' })}
${text(0, -120, 'nur Dez – Feb', { gross: 38, farbe: '#e23d4d' })}${text(0, -50, '− 600 € Folien', { gross: 38, farbe: '#e23d4d' })}${text(0, 20, '− 900 € Steuern', { gross: 38, farbe: '#e23d4d' })}
<line x1="-150" y1="60" x2="150" y2="60" stroke="${K}" stroke-width="5"/>
<g id="r28" style="visibility:hidden">${text(0, 140, '≈ 175 €', { gross: 76, farbe: '#e0531a' })}${text(0, 182, 'im Monat, übers Jahr', { gross: 24, gewicht: 700, farbe: '#5b544c' })}${text(0, 216, 'GROB GESCHÄTZT', { gross: 22, gewicht: 800, farbe: '#9a938a' })}</g>`)}
${Z.deutschlandband(540, 110, 'DEUTSCHLAND-CHECK', { w: 860 })}
${Z.stempel(560, 1150, 'GEHT SO', { gross: 90, farbe: '#e0a21a', rot: -10, id: 'st28', versteckt: true })}`,
        anim: [
          { id: 'r28', typ: 'pop', bei: '175' },
          { id: 'st28', typ: 'pop', bei: 'Monat', von: 2, ton: 'stempel' },
        ],
      },
      // ---------- 07 DEIN AUTO ----------
      {
        kapitel: 'DEIN AUTO',
        text: 'Letzter Morgen im *Februar*.',
        bild: () => `${Z.himmelD(640)}${Z.sonneD(900, 160, 60)}${Z.schneeDecke(620)}
${Z.strasseD(1000)}
${autoReihe(780, 5, 'folie', { s: 0.42, start: 110, abstand: 215 })}${autoReihe(960, 5, 'folie', { s: 0.42, start: 120, abstand: 215 })}
${Z.kalenderD(540, 330, { titel: 'FEBRUAR', s: 0.9 })}`,
      },
      {
        text: '*40 Autos*, alle *frei*.',
        bild: () => `${Z.himmelD(640)}${Z.sonneD(900, 160, 60)}${Z.schneeDecke(620)}
${Z.strasseD(1000)}
${autoReihe(780, 5, 'frei', { s: 0.42, start: 110, abstand: 215 })}${autoReihe(960, 5, 'frei', { s: 0.42, start: 120, abstand: 215 })}
${z('f30', [[150, 420, -20], [420, 330, 10], [700, 400, -10], [930, 320, 18]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-80 -30 Q-20 -60 40 -30 T110 -24 L100 40 Q40 20 -10 46 T-86 34 Z" fill="#d7dce6" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`).join(''))}
${Z.etikett(540, 220, 'ALLE FREI', { gross: 70, farbe: '#5fd068' })}`,
        anim: [{ id: 'f30', typ: 'pop', bei: 'frei', ton: 'jubel' }],
      },
      {
        text: 'Herr *Wolf* winkt.',
        bild: () => `${Z.himmelD(800)}${Z.sonneD(900, 160, 60)}${Z.schneeDecke(780)}
${Z.autoD(640, 1180, { s: 1.15, zustand: 'frei', ...WOLF_AUTO })}
${Z.figurD('nachbar', { x: 260, y: 1330, s: 0.95, pose: 'winken', blick: 1, mund: 'lachen', brauen: 'hoch' })}
${Z.etikett(720, 860, 'NEUE SCHEIBE', { gross: 36, farbe: '#ffc83d', rot: -4 })}`,
      },
      {
        text: 'Dann stehst du vor deinem *eigenen* Auto.',
        bild: () => `${Z.himmelD(800)}${Z.schneeDecke(780)}
${Z.autoD(560, 1090, { s: 1.15, zustand: 'eis', ...KIM_AUTO })}
${hinten(300, 1480, 1.05)}`,
      },
      {
        text: '*Eisblock*.',
        toene: [{ name: 'fehler', bei: 'Eisblock' }],
        zoom: 1.14,
        bild: () => `${Z.scheibeNahD({ zustand: 'eis', ...KIM_AUTO, r: Z.zufall(3) })}
${Z.etikett(540, 200, 'EISBLOCK', { gross: 90, farbe: '#9fd3f0' })}
<path d="M120 1000 l14 70 l14 -70 M300 1000 l12 50 l12 -50 M760 1000 l14 80 l14 -80 M930 1000 l12 56 l12 -56" fill="#e4f1fa" stroke="${K}" stroke-width="4"/>`,
      },
      {
        text: 'Du holst den *Wasserkocher*.',
        toene: [{ name: 'platsch', bei: 'Wasserkocher', versatz: 0.4 }],
        zoomPunkt: [400, 700],
        bild: () => kocherBild({ auto: KIM_AUTO, aermel: '#7b4fd6', o: 'macherin' }),
      },
    ],
  };
};
