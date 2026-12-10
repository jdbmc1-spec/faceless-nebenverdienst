// Folge 9: Nachgerechnet – E-Scooter kaufen und verlosen (Duo). Skript: skript.md
// Vollbild (Vorlage: videos/entruempeln/video.mjs): Untertitel oben (y 250–550), Motive zwischen y 560 und 1650.
// Regel 2026-12-10: Duo ab Sekunde 0 (Satz 1 „Du und dein Kumpel …“, beide in Bild 0).
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;

  const LEHRERIN = {
    haut: '#f1c4a3', hautS: '#d9a684', haar: '#8a5a3a', haarL: '#a8774f', frisur: 'bob', brille: true, ohrring: '#ffc83d',
    shirt: '#2bb3a3', shirtS: '#1f8f82', shirtL: '#5fd0c2', hose: '#4a4e5b', hoseS: '#3a3d48', hoseL: '#5f6474', schuh: '#5a3a26', schuhAkzent: '#3e2818',
  };
  const ROT = '#e23d4d';

  // Straße: Himmel, Häuserzeile hell, Gehweg ab y 1560
  const strasse = () => `${voll('#d6ecf8')}
${[[0, 900, '#f4d6a8'], [300, 820, '#e9c9c0'], [600, 880, '#d9e4c4'], [870, 840, '#f2e2b8']].map(([x, y, f]) => `<rect x="${x}" y="${y}" width="${x === 870 ? 210 : 300}" height="${1560 - y}" fill="${f}" stroke="${K}" stroke-width="5"/>
${[0, 1].map((r) => [0, 1].map((c) => `<rect x="${x + 50 + c * 130}" y="${y + 70 + r * 230}" width="80" height="120" fill="#cfe6f6" stroke="${K}" stroke-width="4"/>`).join('')).join('')}`).join('')}
<rect x="0" y="1560" width="1080" height="360" fill="#c9c4bb"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 200 + 60}" y1="1560" x2="${i * 200 + 20}" y2="1920" stroke="#b3ada2" stroke-width="5"/>`).join('')}
<line x1="0" y1="1560" x2="1080" y2="1560" stroke="${K}" stroke-width="6"/>`;

  // E-Scooter in Seitenansicht. Ursprung = Trittbrett oben Mitte (dort stehen die Füße der Figur).
  // Griff bei (330, -540) * s, passt zur Hand bei Pose 'zeigt' gleicher Größe.
  const scooter = (x, y, s = 1, { schleife = false, id } = {}) => `<g${id ? ` id="${id}"` : ''}><g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="80" cy="96" rx="300" ry="16" fill="#000" opacity=".14"/>
<path d="M330 50 L312 -540" stroke="${K}" stroke-width="30" stroke-linecap="round"/><path d="M330 50 L312 -540" stroke="#3b3f52" stroke-width="18" stroke-linecap="round"/>
<path d="M321 -200 L318 -330" stroke="#5fd0f2" stroke-width="6" stroke-linecap="round"/>
<path d="M286 -548 L350 -536" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M276 -550 L298 -546" stroke="#1d1d24" stroke-width="24" stroke-linecap="round"/>
<rect x="-190" y="0" width="470" height="34" rx="14" fill="#3b3f52" stroke="${K}" stroke-width="6"/><rect x="-170" y="6" width="420" height="8" rx="4" fill="#5d6378"/>
<path d="M250 20 L320 30" stroke="${K}" stroke-width="16" stroke-linecap="round"/>
<path d="M-230 20 Q-210 -30 -170 -10" stroke="${K}" stroke-width="10" fill="none" stroke-linecap="round"/>
${[[-180, 52], [330, 52]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="48" fill="#1d1d24" stroke="${K}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="20" fill="#9aa0ad" stroke="${K}" stroke-width="4"/>`).join('')}
<rect x="300" y="-470" width="44" height="26" rx="8" fill="#ffd23f" stroke="${K}" stroke-width="4"/>
${schleife ? `<g transform="translate(316 -420)"><path d="M0 0 C-90 -80 -120 20 0 0 C120 20 90 -80 0 0 Z" fill="${ROT}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M0 0 L-40 110 M0 0 L40 110" stroke="${ROT}" stroke-width="22" stroke-linecap="round"/><path d="M0 0 L-40 110 M0 0 L40 110" stroke="${K}" stroke-width="3" fill="none"/><circle r="20" fill="#c22d3b" stroke="${K}" stroke-width="5"/></g>` : ''}
</g></g>`;

  // Los (Ticket) mit Nummer
  const los = (x, y, nr = '', { s = 1, rot = 0, farbe = '#ffd23f' } = {}) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-110 -60 H110 V-18 A18 18 0 0 0 110 18 V60 H-110 V18 A18 18 0 0 0 -110 -18 Z" fill="${farbe}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<line x1="-60" y1="-48" x2="-60" y2="48" stroke="${K}" stroke-width="3" stroke-dasharray="8 8"/>${text(-86, 12, '★', { gross: 34 })}
${text(26, 20, nr || 'LOS', { gross: nr ? 64 : 46 })}</g>`;
  // Losbox (Schuhkarton mit Schlitz)
  const losbox = (x, y, s = 1, { inhalt = '' } = {}) => `<g transform="translate(${x} ${y}) scale(${s})">${inhalt}
<path d="M-170 -160 L170 -160 L150 0 L-150 0 Z" fill="#e0843a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><rect x="-180" y="-190" width="360" height="40" rx="8" fill="#c46a26" stroke="${K}" stroke-width="6"/>
<rect x="-70" y="-180" width="140" height="16" rx="8" fill="#2d2a3e"/>${text(0, -60, 'LOSE 5 €', { gross: 50, farbe: '#fff' })}</g>`;
  // Lostrommel
  const trommel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-200 220 L-120 0 M200 220 L120 0" stroke="#8d8a84" stroke-width="22" stroke-linecap="round"/><path d="M-200 220 L-120 0 M200 220 L120 0" stroke="${K}" stroke-width="4"/>
<circle r="190" fill="#fff6dc" fill-opacity=".6" stroke="${K}" stroke-width="8"/>
${[[-80, 60, 20, '#ffd23f'], [40, 90, -30, '#ff8a2a'], [-20, 120, 10, '#5fd0f2'], [90, 40, 60, '#ffd23f'], [-110, 120, -50, '#5fb84a']].map(([lx, ly, r, f]) => los(lx, ly, '', { s: 0.45, rot: r, farbe: f })).join('')}
${[-120, -40, 40, 120].map((cx) => `<line x1="${cx}" y1="${-Math.sqrt(190 * 190 - cx * cx)}" x2="${cx}" y2="${Math.sqrt(190 * 190 - cx * cx)}" stroke="#c9a227" stroke-width="7"/>`).join('')}
<circle r="190" fill="none" stroke="#c9a227" stroke-width="14"/><circle r="190" fill="none" stroke="${K}" stroke-width="4"/>
<path d="M190 0 H260 V70" stroke="${K}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="260" cy="80" r="24" fill="${ROT}" stroke="${K}" stroke-width="5"/></g>`;

  const glitzer = (x, y, s = 1, f = '#ffd23f') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill="${f}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const konfetti = (n = 26) => Array.from({ length: n }, (_, i) => `<rect x="${(i * 137) % 1000 + 40}" y="${600 + (i * 211) % 700}" width="22" height="12" rx="3" fill="${['#e23d4d', '#ffd23f', '#3b6fd6', '#5fb84a', '#ff8a2a'][i % 5]}" transform="rotate(${(i * 47) % 180} ${(i * 137) % 1000 + 40} ${600 + (i * 211) % 700})"/>`).join('');
  const speed = (x, y) => [0, 1, 2, 3].map((i) => `<line x1="${x - 60 - i * 30}" y1="${y + i * 70}" x2="${x - 260 - i * 30}" y2="${y + i * 70}" stroke="${K}" stroke-width="8" stroke-linecap="round" opacity=".55"/>`).join('');

  // Handy in der Hand
  const handyHand = (inhalt, o = 'macherin') => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, o, aermel: o === 'kumpel' ? '#f4f4f6' : null })}`;
  const kopfzeile = (t, farbe = '#1f9d55') => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const screen = (titel, farbe, inhalt, grund = '#fff', hinten = '#e8f1f7') => `${voll(hinten)}${handyHand(`${kopfzeile(titel, farbe)}<rect x="-186" y="-278" width="372" height="664" fill="${grund}"/>${inhalt}`)}`;
  const kommentar = (y, name, t, id) => z(id, `<circle cx="-140" cy="${y}" r="26" fill="#cfd3de" stroke="${K}" stroke-width="3"/>${text(-100, y - 6, name, { gross: 22, gewicht: 800, anker: 'start', farbe: '#5b544c' })}${text(-100, y + 26, t, { gross: 28, gewicht: 800, anker: 'start' })}`);

  // Deutschland-Check
  const CHECK = [['Lose gegen Geld', 'c1', K], ['= Glücksspiel', 'c2', ROT], ['ohne Erlaubnis:', 'c3', K], ['Straftat (§ 287 StGB)', 'c4', ROT]];
  const checkZeilen = (an) => CHECK.map(([t, id, f], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -130 + i * 62, t, { gross: 32, farbe: f }))).join('');
  const checkHandy = (inhalt) => screen('DEUTSCHLAND-CHECK', '#2d2a3e', `${text(0, -200, '3.000 € zu zweit?', { gross: 30, farbe: '#9a938a' })}${inhalt}`);

  return {
    layout: 'vollbild',
    tempo: 1.15,
    titelbild: {
      zeile1: 'E-Scooter verlosen',
      zeile2: '3.000 € im Monat?',
      strich: '3.000 €',
      gross1: 90, gross2: 80,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${strasse()}
${scooter(330, 1560, 0.95, { schleife: true })}${Z.figurD('kumpel', { x: 330, y: 1560, s: 0.95, pose: 'zeigt', mund: 'lachen', brauen: 'hoch' })}
${Z.figurD('macherin', { x: 760, y: 1700, s: 0.95, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: -1 })}
${los(800, 880, '87', { s: 0.9, rot: -10 })}
${Z.deutschlandband(540, 1650, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DER SCOOTER ----------
      {
        kapitel: 'DER SCOOTER', hook: true, preis: '−250 €', preisBei: '250',
        text: 'Du und dein *Kumpel* kaufen einen *E-Scooter*. *250 Euro*.',
        zoomPunkt: [540, 1200],
        toene: [{ name: 'scooter', bei: 0 }],
        bild: () => `${strasse()}
${scooter(330, 1560, 0.95)}${Z.figurD('kumpel', { x: 330, y: 1560, s: 0.95, pose: 'zeigt', mund: 'lachen', brauen: 'hoch' })}
${Z.figurD('macherin', { x: 850, y: 1700, s: 1.0, pose: 'hueften', mund: 'lachen', blick: -1 })}
${Z.etikett(640, 1150, '250 €', { gross: 54, farbe: '#ffd23f', id: 'e1', rot: -6 })}`,
        anim: [{ id: 'e1', typ: 'wackel', bei: 0, dauer: 2.6, grad: 5 }],
      },
      {
        text: 'Gebraucht. Von *Kleinanzeigen*.',
        bild: () => screen('ANZEIGEN', '#1f9d55', `<rect x="-166" y="-258" width="332" height="250" rx="14" fill="#e3eef6" stroke="#e0dbd2" stroke-width="3"/>${scooter(-40, -80, 0.26)}
${text(-150, 50, 'E-Scooter, gebraucht', { gross: 28, anker: 'start' })}${text(-150, 92, 'Akku okay, kleine Kratzer', { gross: 22, gewicht: 700, anker: 'start', farbe: '#5b544c' })}
${z('a2', text(-150, 180, '250 € VB', { gross: 60, anker: 'start', farbe: '#1f9d55' }))}`),
        anim: [{ id: 'a2', typ: 'pop', bei: 'Kleinanzeigen', ton: 'handy' }],
      },
      {
        text: 'Dein *Kumpel* will sofort *losfahren*.',
        bild: () => `${voll('#ffe9d6')}<rect x="0" y="1580" width="1080" height="340" fill="#c9c4bb"/><line x1="0" y1="1580" x2="1080" y2="1580" stroke="${K}" stroke-width="6"/>
${speed(260, 1000)}${scooter(380, 1580, 1.1)}${Z.figurD('kumpel', { x: 380, y: 1580, s: 1.1, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.knall(820, 700, 'BRUMM!', { w: 320, h: 180, gross: 58, id: 'b3', versteckt: true })}`,
        anim: [{ id: 'b3', typ: 'pop', bei: 'losfahren', ton: 'scooter' }],
      },
      {
        text: 'Nein. Ihr wollt ihn *verlosen*.',
        bild: () => `${voll('#e3eef6')}${Z.figurD('macherin', { x: 250, y: 1700, s: 1.0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${z('s4', scooter(560, 1580, 1.0, { schleife: true }))}${scooter(560, 1580, 1.0)}
${Z.etikett(640, 760, 'VERLOSUNG', { gross: 60, farbe: ROT, schrift: '#fff', id: 'v4', versteckt: true, rot: -4 })}`,
        anim: [{ id: 's4', typ: 'pop', bei: 'verlosen' }, { id: 'v4', typ: 'pop', bei: 'verlosen', ton: false }],
      },
      // ---------- 02 DIE LOSE ----------
      {
        kapitel: 'DIE LOSE',
        text: '*200 Lose*. *5 Euro* das Stück.',
        bild: () => `${voll('#fff4d6')}${Array.from({ length: 9 }, (_, i) => los(540 + (i - 4) * 30, 1450 - i * 70, String(100 + i * 11), { s: 1.6, rot: (i % 3) * 4 - 4, farbe: i % 2 ? '#ffd23f' : '#ffc07a' })).join('')}
${z('m5', Z.mengeD(300, 820, '×200', { s: 0.85 }))}${Z.etikett(800, 760, '5 € / LOS', { gross: 50, farbe: '#fff', id: 'p5', versteckt: true, rot: 6 })}`,
        anim: [{ id: 'm5', typ: 'pop', bei: 'Lose' }, { id: 'p5', typ: 'pop', bei: '5' }],
      },
      {
        text: 'Einer *verkauft*. Einer *filmt*.',
        bild: () => `${voll('#e3eef6')}
${z('f6a', `${Z.figurD('macherin', { x: 260, y: 1700, s: 0.95, pose: 'halten', mund: 'lachen', blick: 1 })}${losbox(300, 1380, 0.7)}`)}
${z('f6b', `${Z.figurD('kumpel', { x: 640, y: 1700, s: 0.95, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${Z.handyD(960, 1130, `<rect x="-186" y="-374" width="372" height="760" fill="#2d2a3e"/><circle cx="-100" cy="-290" r="26" fill="${ROT}"/>${text(10, -278, 'REC', { gross: 50, farbe: '#fff' })}`, { s: 0.3, rot: 8 })}`)}`,
        anim: [{ id: 'f6a', typ: 'pop', bei: 'verkauft' }, { id: 'f6b', typ: 'pop', bei: 'filmt' }],
      },
      {
        text: '*Markier* den, der immer *Nieten* zieht.',
        bild: () => `${voll('#e3eef6')}${Z.markierD({ y: 1700 })}
${z('n7', los(810, 760, 'NIETE', { s: 0.9, rot: 10, farbe: '#d8d9de' }))}`,
        anim: [{ id: 'n7', typ: 'pop', bei: 'Nieten', ton: 'fehler' }],
      },
      {
        text: 'Euer Video: „Gewinn einen *Scooter*!“',
        bild: () => screen('VIDEO', '#2d2a3e', `${scooter(-60, 120, 0.42, { schleife: true })}
<rect x="-170" y="-260" width="340" height="150" rx="16" fill="${ROT}"/>${text(0, -200, 'GEWINN EINEN', { gross: 36, farbe: '#fff' })}${text(0, -140, 'SCOOTER!', { gross: 52, farbe: '#ffd23f' })}
${z('v8', `<rect x="-120" y="250" width="240" height="70" rx="35" fill="#ffd23f" stroke="${K}" stroke-width="4"/>${text(0, 298, 'LOS: 5 €', { gross: 38 })}`)}`, '#1d1d24', '#2d2a3e'),
        anim: [{ id: 'v8', typ: 'pop', bei: 'Scooter' }],
      },
      {
        text: '*500 Kommentare* über *Nacht*.',
        bild: () => `${screen('KOMMENTARE', '#2f6fb3', `${kommentar(-220, 'lena_04', 'Ich will!!!', 'k9a')}${kommentar(-120, 'tobi.k', '3 Lose bitte', 'k9b')}${kommentar(-20, 'oma_gerda', 'Für meinen Enkel', 'k9c')}${kommentar(80, 'mo_99', 'Nimm mein Geld', 'k9d')}${kommentar(180, 'jassi', '5 Stück!!', 'k9e')}`, '#fff', '#2d2a3e')}
${Z.mondD(900, 650, 60)}${Z.knall(250, 700, '500', { w: 300, h: 190, gross: 80, id: 'z9', versteckt: true })}`,
        anim: [...['k9a', 'k9b', 'k9c', 'k9d', 'k9e'].map((id, i) => ({ id, typ: 'pop', bei: 0.05 + i * 0.22, ton: i ? false : 'handy' })), { id: 'z9', typ: 'pop', bei: 'Kommentare' }],
      },
      {
        text: 'Deine *Mathelehrerin* kauft *zehn* Lose.',
        bild: () => `${voll('#e9f2e4')}<rect x="90" y="620" width="900" height="420" rx="10" fill="#2f5a45" stroke="#8a5a3a" stroke-width="20"/>
${text(330, 800, 'a² + b² = c²', { gross: 60, farbe: '#f4f4f6', gewicht: 700 })}${text(780, 940, '10 × 5 € = 50 €', { gross: 44, farbe: '#ffd23f', gewicht: 700 })}
${Z.figurD(LEHRERIN, { x: 420, y: 1720, s: 1.05, pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${z('l10', `${[0, 1, 2, 3, 4].map((i) => los(700 + i * 22, 1250 - i * 26, '', { s: 0.7, rot: -20 + i * 10 })).join('')}${Z.mengeD(800, 1500, '×10', { s: 0.7 })}`)}`,
        anim: [{ id: 'l10', typ: 'pop', bei: 'zehn' }],
      },
      // ---------- 03 DIE ZIEHUNG ----------
      {
        kapitel: 'DIE ZIEHUNG',
        text: 'Nach *drei Tagen*: alle Lose *weg*.',
        bild: () => `${voll('#fff4d6')}${Z.kalenderD(540, 900, { titel: 'TAG 3', s: 1.6 })}${Z.stempel(560, 960, 'WEG', { gross: 110, farbe: '#1f9d55', rot: -12 })}
${Z.balkenD(140, 1350, 800, 200, 200, {})}`,
      },
      {
        text: '*1.000 Euro* in der *Box*.', preis: '1.000 €', preisBei: '1.000',
        bild: () => `${voll('#e8f1f7')}${losbox(540, 1550, 1.8, { inhalt: z('g12', [[-120, -230, -20], [0, -270, 8], [110, -225, 22], [-50, -300, -6], [60, -330, 14]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.7 })).join('')) })}
${Z.knall(540, 760, '1.000 €', { w: 460, h: 230, gross: 90, id: 'b12', versteckt: true })}`,
        anim: [{ id: 'g12', typ: 'pop', bei: '1.000' }, { id: 'b12', typ: 'pop', bei: 'Box', ton: 'kasse' }],
      },
      {
        text: '*Live*-Ziehung. Los *Nummer 87*.',
        bild: () => `${voll('#2d2a3e')}${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M540 560 L${i * 216 - 40} 1920" stroke="#ffd23f" stroke-width="60" opacity=".06"/>`).join('')}
<rect x="80" y="600" width="170" height="70" rx="12" fill="${ROT}"/><circle cx="118" cy="635" r="12" fill="#fff"/>${text(185, 652, 'LIVE', { gross: 44, farbe: '#fff' })}
${trommel(540, 1150, 1.3)}
${z('l13', `${Z.armD(800, 960, { rot: -14, s: 0.9, lang: 1000 })}${los(780, 860, '87', { s: 1.5, rot: -8 })}`)}`,
        anim: [{ id: 'l13', typ: 'pop', bei: '87', ton: 'ding' }],
      },
      {
        text: 'Eine Frau aus *Bochum* *jubelt*.',
        bild: () => `${voll('#fff0e0')}${konfetti()}${Z.figurD('kundin', { x: 540, y: 1720, s: 1.15, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })}
${Z.etikett(540, 640, 'BOCHUM', { gross: 50, farbe: '#ffd23f' })}`,
        toene: [{ name: 'jubel', bei: 'jubelt' }],
      },
      {
        text: 'Ihr bringt ihn *persönlich*. Mit *Schleife*.',
        bild: () => `${voll('#e6e1d6')}${Z.haustuerD(330, 1660, { s: 1.5, offen: true, kranz: false })}
${Z.figurD('kundin', { x: 330, y: 1690, s: 0.95, pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: 1 })}
${scooter(640, 1600, 0.9)}${z('s15', scooter(640, 1600, 0.9, { schleife: true }))}`,
        anim: [{ id: 's15', typ: 'pop', bei: 'Schleife', ton: 'glitzer' }],
      },
      // ---------- 04 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG', preis: '750 €', preisBei: '750',
        text: '*1.000* minus *250*: *750 Euro* Gewinn.',
        bild: () => screen('RECHNUNG', '#2f6fb3', `${text(-150, -170, 'Lose', { gross: 34, anker: 'start', gewicht: 700 })}${text(150, -170, '1.000 €', { gross: 40, anker: 'end' })}
${z('r16a', `${text(-150, -100, 'Scooter', { gross: 34, anker: 'start', gewicht: 700 })}${text(150, -100, '− 250 €', { gross: 40, anker: 'end', farbe: ROT })}`)}
<line x1="-150" y1="-60" x2="150" y2="-60" stroke="${K}" stroke-width="5"/>
${z('r16b', `${text(0, 40, '= 750 €', { gross: 72, farbe: '#1f9d55' })}${text(0, 90, 'pro Scooter', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}`),
        anim: [{ id: 'r16a', typ: 'pop', bei: '250', ton: 'kritzel' }, { id: 'r16b', typ: 'pop', bei: '750', ton: 'kasse' }],
      },
      {
        text: 'Jede *Woche* ein Scooter: *3.000 Euro* im Monat.', preis: '3.000 €', preisBei: '3.000',
        bild: () => `${screen('RECHNUNG', '#2f6fb3', `${text(0, -150, '4 × 750 €', { gross: 56 })}<line x1="-150" y1="-110" x2="150" y2="-110" stroke="${K}" stroke-width="5"/>
${z('r17', `${text(0, -10, '= 3.000 €', { gross: 70, farbe: '#1f9d55' })}${text(0, 50, 'im Monat, zu zweit', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}
${[0, 1, 2, 3].map((i) => scooter(-150 + i * 90, 300, 0.13)).join('')}`)}
${z('geld17', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '100 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [{ id: 'r17', typ: 'pop', bei: '3.000', ton: 'kasse' }, { id: 'geld17', typ: 'pop', bei: 'Monat' }],
      },
      // ---------- 05 DER HAKEN ----------
      {
        kapitel: 'DER HAKEN',
        text: '*Deutschland-Check*: Lose gegen *Geld*? *Glücksspiel*. Ohne *Erlaubnis*: *Straftat*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Geld', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Glücksspiel', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Erlaubnis', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Straftat', ton: 'fehler' },
        ],
      },
      {
        text: 'Bleiben *0 Euro*. Dafür bis zu *2 Jahre* Haft.', preis: '0 €', preisBei: '0',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="150" x2="150" y2="150" stroke="${K}" stroke-width="5"/>
${z('r19', `${text(0, 236, '= 0 €', { gross: 80, farbe: ROT })}${text(0, 290, 'bis 2 Jahre Haft', { gross: 28, gewicht: 800, farbe: '#5b544c' })}`)}`)}
${Z.stempel(560, 1680, 'FINGER WEG', { gross: 84, farbe: ROT, rot: -10, id: 'st19', versteckt: true })}`,
        anim: [
          { id: 'r19', typ: 'pop', bei: '0' },
          { id: 'st19', typ: 'pop', bei: 'Haft', von: 2, ton: 'stempel' },
        ],
      },
      // ---------- 06 DER NEUE PLAN ----------
      {
        kapitel: 'DER NEUE PLAN',
        text: 'Also: Geld *zurück*. *200 Überweisungen*. *Einzeln*.',
        bild: () => `${screen('ÜBERWEISUNGEN', '#2f6fb3', Array.from({ length: 8 }, (_, i) => `<rect x="-170" y="${-262 + i * 80}" width="340" height="70" rx="10" fill="${i % 2 ? '#f4f6fa' : '#fff'}"/>
${text(-150, -218 + i * 80, ['an lena_04', 'an tobi.k', 'an oma_gerda', 'an mo_99', 'an jassi', 'an Frau Krause', 'an Frau Krause', 'an Frau Krause'][i], { gross: 26, gewicht: 700, anker: 'start' })}${text(150, -218 + i * 80, '− 5 €', { gross: 30, anker: 'end', farbe: ROT })}`).join(''), '#fff')}
${z('m20', Z.mengeD(870, 1320, '×200', { s: 0.75, farbe: '#ff8a8a' }))}`,
        anim: [{ id: 'm20', typ: 'pop', bei: 'Überweisungen', ton: 'fehler' }],
      },
      {
        text: 'Neuer Plan: *gratis* verlosen.',
        bild: () => screen('VIDEO', '#1f9d55', `${scooter(-60, 120, 0.42, { schleife: true })}
<rect x="-170" y="-260" width="340" height="150" rx="16" fill="#1f9d55"/>${text(0, -200, 'GRATIS', { gross: 52, farbe: '#fff' })}${text(0, -140, 'VERLOSUNG', { gross: 40, farbe: '#ffd23f' })}
${z('g21', `<rect x="-150" y="250" width="300" height="70" rx="35" fill="#fff" stroke="${K}" stroke-width="4"/>${text(0, 298, 'KEIN LOS, KEIN GELD', { gross: 26 })}`)}`, '#1d1d24', '#e3f4e6'),
        anim: [{ id: 'g21', typ: 'pop', bei: 'gratis' }],
      },
      {
        text: '*Teilnehmer*: *einer*.',
        bild: () => screen('TEILNEHMER', '#2d2a3e', `${z('t22', text(0, 80, '1', { gross: 300, farbe: ROT }))}${text(0, -160, 'Teilnehmer', { gross: 44, farbe: '#9a938a' })}`, '#fff', '#dfe3ea'),
        anim: [{ id: 't22', typ: 'pop', bei: 'einer', ton: 'zirpen' }],
      },
      {
        text: 'Dein *Kumpel*.',
        bild: () => `${voll('#ffe9d6')}${Z.figurD('kumpel', { x: 540, y: 1720, s: 1.2, pose: 'winken', mund: 'lachen', brauen: 'hoch' })}
${z('h23', `${glitzer(250, 760, 1.4)}${glitzer(840, 700, 1.1)}${glitzer(880, 980, 0.8)}`)}`,
        anim: [{ id: 'h23', typ: 'pop', bei: 'Kumpel', ton: 'glitzer' }],
      },
      {
        text: 'Er *gewinnt*. Und fährt *davon*.',
        zoom: 1.04,
        bild: () => `${strasse()}
${Z.figurD('macherin', { x: 850, y: 1700, s: 1.0, pose: 'halten', mund: 'oh', brauen: 'besorgt', blick: -1 })}${losbox(890, 1390, 0.6)}
<g id="f24">${scooter(330, 1560, 0.95, { schleife: true })}${Z.figurD('kumpel', { x: 330, y: 1560, s: 0.95, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 })}</g>`,
        anim: [{ id: 'f24', typ: 'schieb', bei: 'davon', x: 1000, dauer: 1.2, ease: 'power2.in', ton: 'scooter' }],
      },
    ],
  };
};
