// Flache Comic-Bausteine als SVG-Strings. Bildfläche: viewBox 0 0 1080 1450 (unter dem Textbereich).
export const L = '#2a2622'; // Konturfarbe
export const SW = 6; // Konturbreite
export const AKZENT = '#e0531a';

const g = (inner, { x = 0, y = 0, s = 1, rot = 0, id, cls, versteckt } = {}) =>
  `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}${rot ? ` rotate(${rot})` : ''}"><g${id ? ` id="${id}"` : ''}${cls ? ` class="${cls}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}>${inner}</g></g>`;
export const gruppe = g;

// ---------- Hintergründe ----------
export function himmel({ nacht = false, horizont = 720 } = {}) {
  const [a, b] = nacht ? ['#26325e', '#4a5487'] : ['#a9dcf3', '#e4f5fb'];
  return `<defs><linearGradient id="hm${nacht ? 'n' : 't'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect x="0" y="0" width="1080" height="${horizont}" fill="url(#hm${nacht ? 'n' : 't'})"/>`;
}
export function sonne(x = 900, y = 160, r = 64) {
  let strahlen = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    strahlen += `<line x1="${x + Math.cos(a) * (r + 18)}" y1="${y + Math.sin(a) * (r + 18)}" x2="${x + Math.cos(a) * (r + 44)}" y2="${y + Math.sin(a) * (r + 44)}" stroke="${L}" stroke-width="${SW}" stroke-linecap="round"/>`;
  }
  return `${strahlen}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd34d" stroke="${L}" stroke-width="${SW}"/>`;
}
export function mond(x = 880, y = 170) {
  return `<circle cx="${x}" cy="${y}" r="58" fill="#fff4c2" stroke="${L}" stroke-width="${SW}"/><circle cx="${x + 30}" cy="${y - 18}" r="52" fill="#2b3766"/>
${[[160, 120], [420, 90], [640, 210], [300, 260], [980, 330]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="#fff"/>`).join('')}`;
}
export function wolke(x, y, s = 1) {
  return g(`<path d="M0 60 Q0 20 40 22 Q52 -10 92 4 Q122 -14 148 20 Q186 20 184 60 Z" fill="#fff" stroke="${L}" stroke-width="${SW / s}" stroke-linejoin="round"/>`, { x, y, s });
}
export function wiese(y = 720, { nacht = false } = {}) {
  const f = nacht ? '#5d8a55' : '#9ed47c';
  const st = nacht ? '#567f4f' : '#92ca70';
  let streifen = '';
  for (let i = 0; i < 8; i++) streifen += `<rect x="${i * 150 - 20}" y="${y}" width="72" height="${1450 - y}" fill="${st}"/>`;
  return `<rect x="0" y="${y}" width="1080" height="${1450 - y}" fill="${f}"/>${streifen}<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="${L}" stroke-width="${SW}"/>`;
}
export function haus(x, y, { farbe = '#f4c7a1', dach = '#c8553d', breite = 460, hoehe = 300, nacht = false } = {}) {
  const fenster = nacht ? '#ffe27a' : '#cfeefa';
  return g(`<path d="M-30 0 L${breite / 2} -150 L${breite + 30} 0 Z" fill="${dach}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>
<rect x="0" y="0" width="${breite}" height="${hoehe}" fill="${farbe}" stroke="${L}" stroke-width="${SW}"/>
<rect x="${breite * 0.12}" y="60" width="110" height="100" fill="${fenster}" stroke="${L}" stroke-width="${SW}"/><line x1="${breite * 0.12 + 55}" y1="60" x2="${breite * 0.12 + 55}" y2="160" stroke="${L}" stroke-width="4"/>
<rect x="${breite * 0.62}" y="60" width="110" height="100" fill="${fenster}" stroke="${L}" stroke-width="${SW}"/><line x1="${breite * 0.62 + 55}" y1="60" x2="${breite * 0.62 + 55}" y2="160" stroke="${L}" stroke-width="4"/>
<rect x="${breite * 0.42}" y="${hoehe - 150}" width="80" height="150" fill="#8a5a3c" stroke="${L}" stroke-width="${SW}"/>`, { x, y: y - hoehe });
}
export function baum(x, y, s = 1) {
  return g(`<rect x="-16" y="-120" width="32" height="120" fill="#9a6a44" stroke="${L}" stroke-width="${SW}"/>
<circle cx="0" cy="-190" r="95" fill="#6fbf5a" stroke="${L}" stroke-width="${SW}"/><circle cx="-60" cy="-140" r="60" fill="#6fbf5a" stroke="${L}" stroke-width="${SW}"/><circle cx="60" cy="-140" r="60" fill="#6fbf5a" stroke="${L}" stroke-width="${SW}"/>
<path d="M-60 -140 a60 60 0 0 1 0 0" /><ellipse cx="0" cy="-170" rx="110" ry="70" fill="#6fbf5a"/>`, { x, y, s });
}
export function zaun(y, { x0 = 0, x1 = 1080, hoehe = 190, farbe = '#dcaa6e' } = {}) {
  let p = '';
  for (let x = x0; x < x1; x += 62) p += `<path d="M${x + 6} ${y} V${y - hoehe + 26} L${x + 31} ${y - hoehe} L${x + 56} ${y - hoehe + 26} V${y} Z" fill="${farbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  return `<rect x="${x0}" y="${y - hoehe * 0.72}" width="${x1 - x0}" height="22" fill="#c38f55" stroke="${L}" stroke-width="${SW}"/>${p}<rect x="${x0}" y="${y - hoehe * 0.3}" width="${x1 - x0}" height="22" fill="#c38f55" stroke="${L}" stroke-width="${SW}"/>`;
}

// ---------- Pool ----------
export const WASSER = { gruen: '#7fa83a', blau: '#4cc2ea' };
export function pool(x, y, w, h, { wasser = 'gruen', rand = false, laub = 0, id } = {}) {
  const farbe = WASSER[wasser] || wasser;
  let deko = '';
  if (wasser === 'gruen') {
    for (let i = 0; i < 7; i++) deko += `<ellipse cx="${(w * (i * 37 % 100)) / 100}" cy="${(h * ((i * 53 + 20) % 90)) / 100 + 10}" rx="${30 + (i % 3) * 14}" ry="14" fill="#6a9230"/>`;
  } else {
    for (let i = 0; i < 6; i++) deko += `<path d="M${(w * ((i * 41 + 8) % 85)) / 100} ${(h * ((i * 29 + 18) % 80)) / 100 + 12} q18 -12 36 0 q18 12 36 0" fill="none" stroke="#e9fbff" stroke-width="6" stroke-linecap="round"/>`;
  }
  let blaetter = '';
  for (let i = 0; i < laub; i++) blaetter += blatt((w * ((i * 47 + 12) % 90)) / 100 + 20, (h * ((i * 31 + 25) % 80)) / 100 + 14, (i * 57) % 360);
  const innen = `<rect x="-26" y="-26" width="${w + 52}" height="${h + 52}" rx="34" fill="#efe8dc" stroke="${L}" stroke-width="${SW}"/>
<rect x="0" y="0" width="${w}" height="${h}" rx="18" fill="${farbe}" stroke="${L}" stroke-width="${SW}"/>
<g>${deko}</g>${rand ? `<rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="14" fill="none" stroke="#5f8a28" stroke-width="22" opacity=".9"/>` : ''}${blaetter}
<path d="M${w - 70} -40 v70 M${w - 30} -40 v70 M${w - 70} -8 h40 M${w - 70} 18 h40" stroke="#b9c2c9" stroke-width="9" stroke-linecap="round"/>`;
  return g(innen, { x, y, id });
}
export function blatt(x, y, rot = 0, farbe = '#d98b2b') {
  return `<path transform="translate(${x} ${y}) rotate(${rot})" d="M-22 0 Q0 -18 22 0 Q0 18 -22 0 Z M-22 0 H24" fill="${farbe}" stroke="${L}" stroke-width="4"/>`;
}
export function frosch(x, y, s = 1, id) {
  return g(`<ellipse cx="0" cy="0" rx="62" ry="40" fill="#5dbb3f" stroke="${L}" stroke-width="${SW}"/>
<circle cx="-30" cy="-36" r="22" fill="#5dbb3f" stroke="${L}" stroke-width="${SW}"/><circle cx="30" cy="-36" r="22" fill="#5dbb3f" stroke="${L}" stroke-width="${SW}"/>
<circle cx="-30" cy="-38" r="11" fill="#fff"/><circle cx="30" cy="-38" r="11" fill="#fff"/><circle cx="-27" cy="-37" r="6" fill="${L}"/><circle cx="33" cy="-37" r="6" fill="${L}"/>
<path d="M-28 4 Q0 22 28 4" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="-56" cy="34" rx="26" ry="10" fill="#5dbb3f" stroke="${L}" stroke-width="5"/><ellipse cx="56" cy="34" rx="26" ry="10" fill="#5dbb3f" stroke="${L}" stroke-width="5"/>`, { x, y, s, id });
}
export function luftmatratze(x, y, s = 1) {
  let rippen = '';
  for (let i = 1; i < 5; i++) rippen += `<line x1="${-150 + i * 60}" y1="-38" x2="${-150 + i * 60}" y2="38" stroke="#d9567a" stroke-width="5"/>`;
  return g(`<rect x="-160" y="-48" width="320" height="96" rx="44" fill="#ff8fb0" stroke="${L}" stroke-width="${SW}"/>${rippen}<rect x="-150" y="-36" width="70" height="72" rx="30" fill="#ffb3c8" stroke="${L}" stroke-width="4"/>`, { x, y, s });
}
export function badeente(x, y, s = 1) {
  return g(`<ellipse cx="0" cy="0" rx="50" ry="32" fill="#ffd23f" stroke="${L}" stroke-width="${SW}"/><circle cx="28" cy="-36" r="26" fill="#ffd23f" stroke="${L}" stroke-width="${SW}"/><path d="M50 -38 l26 6 l-26 8 z" fill="#f4762d" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="-42" r="5" fill="${L}"/>`, { x, y, s });
}
export function flipflop(x, y, s = 1, rot = 0) {
  return g(`<path d="M0 -70 C40 -70 46 -20 36 20 C28 60 -28 60 -34 20 C-44 -20 -40 -70 0 -70 Z" fill="#2f9be6" stroke="${L}" stroke-width="${SW}"/><path d="M-30 -10 Q0 -50 30 -10" fill="none" stroke="#fff" stroke-width="9"/><path d="M-30 -10 Q0 -50 30 -10" fill="none" stroke="${L}" stroke-width="3"/>`, { x, y, s, rot });
}
export function eimer(x, y, text = 'CHLOR', s = 1, farbe = '#f2f2f2') {
  return g(`<path d="M-70 -110 H70 L58 0 H-58 Z" fill="${farbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><rect x="-80" y="-126" width="160" height="24" rx="8" fill="#2f9be6" stroke="${L}" stroke-width="${SW}"/>
<text x="0" y="-48" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="${L}">${text}</text>`, { x, y, s });
}
export function kescher(x, y, s = 1, rot = 0) {
  return g(`<line x1="0" y1="0" x2="0" y2="-420" stroke="#8b8f96" stroke-width="12" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="-420" stroke="${L}" stroke-width="3"/>
<ellipse cx="0" cy="-470" rx="80" ry="54" fill="#ffffff88" stroke="${L}" stroke-width="${SW}"/><path d="M-60 -500 L60 -440 M-60 -440 L60 -500 M-80 -470 H80 M0 -524 V-416" stroke="${L}" stroke-width="2.5"/>`, { x, y, s, rot });
}

// ---------- Figuren ----------
// Ursprung = Mitte zwischen den Füßen. Höhe bei s=1 etwa 600.
const FIGUREN = {
  // Hauptfigur „Die Macherin“ (vom Nutzer gewählt am 2026-12-02)
  held: { haut: '#b97a52', haare: 'zopf', haarfarbe: '#1e1410', shirt: '#7b4fd6', hose: 'lang', hosenfarbe: '#4f6db8', schuhe: '#ffffff' },
  nachbar: { haut: '#f1c4a3', haare: 'glatze', haarfarbe: '#c9c3bb', shirt: '#9fd3f0', hose: 'mantel', hosenfarbe: '#9fd3f0', schuhe: '#6a4b3a', bart: true },
  kundin: { haut: '#f3cfb3', haare: 'kurz', haarfarbe: '#d9a441', shirt: '#2bb3a3', hose: 'lang', hosenfarbe: '#e9e2d6', schuhe: '#c0504d' },
  sommer: { haut: '#e7b088', haare: 'kappe', kappe: '#ffc83d', haarfarbe: '#2a221c', shirt: '#1f9d6b', hose: 'shorts', hosenfarbe: '#d8c09a', schuhe: '#ffffff' },
  kunde: { haut: '#f0c09a', haare: 'kurz', haarfarbe: '#e0a043', shirt: '#ff9e4a', hose: 'lang', hosenfarbe: '#55627a', schuhe: '#333' },
};
export function figur(art = 'held', { x = 540, y = 1300, s = 1, arme = 'unten', id, blick = 0, mund = 'laecheln', spiegel = false, extraHand = '' } = {}) {
  const o = typeof art === 'string' ? FIGUREN[art] : art;
  const winkel = { unten: [12, -12], hoch: [158, -158], zeigt: [12, -100], halten: [12, -40], hueften: [40, -40], handy: [12, -150], winken: [12, -165] }[arme] || arme;
  const arm = (seite, w) => {
    const sx = seite * 92;
    return `<g transform="translate(${sx} -400) rotate(${w * seite === w ? w : w})"><rect x="-22" y="-10" width="44" height="80" rx="20" fill="${o.shirt}" stroke="${L}" stroke-width="${SW}"/><rect x="-16" y="60" width="32" height="96" rx="15" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/><circle cx="0" cy="164" r="24" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>${seite > 0 ? extraHand : ''}</g>`;
  };
  let unten;
  if (o.hose === 'mantel') {
    unten = `<rect x="-58" y="-120" width="40" height="100" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/><rect x="18" y="-120" width="40" height="100" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>
<path d="M-100 -420 H100 L112 -110 H-112 Z" fill="${o.hosenfarbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><line x1="0" y1="-330" x2="0" y2="-110" stroke="${L}" stroke-width="4"/><rect x="-104" y="-270" width="208" height="20" fill="#7fbde0" stroke="${L}" stroke-width="4"/>`;
  } else {
    const kurz = o.hose === 'shorts';
    unten = `<rect x="-62" y="${kurz ? -160 : -250}" width="46" height="${kurz ? 140 : 230}" rx="8" fill="${kurz ? o.haut : o.hosenfarbe}" stroke="${L}" stroke-width="${SW}"/><rect x="16" y="${kurz ? -160 : -250}" width="46" height="${kurz ? 140 : 230}" rx="8" fill="${kurz ? o.haut : o.hosenfarbe}" stroke="${L}" stroke-width="${SW}"/>
${kurz ? `<path d="M-80 -260 H80 L84 -150 H6 L0 -200 L-6 -150 H-84 Z" fill="${o.hosenfarbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>` : `<rect x="-80" y="-270" width="160" height="40" fill="${o.hosenfarbe}" stroke="${L}" stroke-width="${SW}"/>`}
<rect x="-98" y="-430" width="196" height="190" rx="34" fill="${o.shirt}" stroke="${L}" stroke-width="${SW}"/><path d="M-28 -430 L0 -392 L28 -430" fill="#fff" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  const schuhe = `<ellipse cx="-44" cy="-12" rx="40" ry="18" fill="${o.schuhe}" stroke="${L}" stroke-width="${SW}"/><ellipse cx="44" cy="-12" rx="40" ry="18" fill="${o.schuhe}" stroke="${L}" stroke-width="${SW}"/>`;
  const kx = blick * 8;
  let haare = '';
  let hinten = '';
  if (o.haare === 'kappe') haare = `<g transform="translate(0 -30)"><path d="M-74 -520 Q-70 -600 0 -604 Q70 -600 74 -520 Z" fill="${o.kappe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M-20 -526 Q50 -540 120 -518 Q60 -508 -20 -514 Z" fill="${o.kappe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M-72 -520 q-6 30 0 50 M72 -520 q6 30 0 50" stroke="${o.haarfarbe}" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="-602" r="9" fill="${o.kappe}" stroke="${L}" stroke-width="4"/></g>`;
  if (o.haare === 'glatze') haare = `<path d="M-74 -500 q-6 -40 16 -60 M74 -500 q6 -40 -16 -60" stroke="${o.haarfarbe}" stroke-width="20" stroke-linecap="round" fill="none"/>`;
  if (o.haare === 'kurz') haare = `<path d="M-76 -500 Q-80 -600 0 -598 Q80 -600 76 -500 Q60 -560 0 -556 Q-60 -560 -76 -500 Z" fill="${o.haarfarbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (o.haare === 'zopf') {
    hinten = `<path d="M60 -540 Q130 -520 110 -430 Q100 -470 66 -480 Z" fill="${o.haarfarbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    haare = `<path d="M-78 -490 Q-84 -604 0 -602 Q84 -604 78 -490 Q70 -560 0 -566 Q-70 -560 -78 -490 Z" fill="${o.haarfarbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  }
  const muender = {
    laecheln: `<path d="M${-22 + kx} -478 Q${kx} -458 ${22 + kx} -478" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`,
    lachen: `<path d="M${-28 + kx} -482 Q${kx} -440 ${28 + kx} -482 Z" fill="#8c2f2f" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`,
    oh: `<ellipse cx="${kx}" cy="-470" rx="13" ry="17" fill="#8c2f2f" stroke="${L}" stroke-width="5"/>`,
    flach: `<line x1="${-18 + kx}" y1="-472" x2="${18 + kx}" y2="-472" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`,
  };
  const kopf = `${hinten}<circle cx="-74" cy="-512" r="16" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/><circle cx="74" cy="-512" r="16" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>
<ellipse cx="0" cy="-512" rx="74" ry="80" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>
<circle cx="${-26 + kx}" cy="-524" r="8" fill="${L}"/><circle cx="${26 + kx}" cy="-524" r="8" fill="${L}"/>
<path d="M${-40 + kx} -552 q14 -8 28 0 M${12 + kx} -552 q14 -8 28 0" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="${-44 + kx}" cy="-494" r="10" fill="#ff9a8a" opacity=".55"/><circle cx="${44 + kx}" cy="-494" r="10" fill="#ff9a8a" opacity=".55"/>
${o.bart ? `<path d="M${-30 + kx} -490 Q${kx} -506 ${30 + kx} -490 Q${kx} -478 ${-30 + kx} -490 Z" fill="#cfc9c0" stroke="${L}" stroke-width="4"/>` : ''}
${muender[mund] || muender.laecheln}${haare}
${o.brille ? `<g fill="#ffffff55" stroke="${L}" stroke-width="5"><circle cx="${-26 + kx}" cy="-524" r="20"/><circle cx="${26 + kx}" cy="-524" r="20"/></g><line x1="${-6 + kx}" y1="-526" x2="${6 + kx}" y2="-526" stroke="${L}" stroke-width="5"/>` : ''}`;
  const koerper = `${arm(-1, winkel[0])}${arm(1, winkel[1])}${schuhe}${unten}<rect x="-24" y="-450" width="48" height="30" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>${kopf}`;
  // Arme liegen hinter dem Körper, außer sie sind erhoben
  const armeVorne = Math.abs(winkel[1]) > 60 || Math.abs(winkel[0]) > 60;
  const reihenfolge = armeVorne ? `${schuhe}${unten}<rect x="-24" y="-450" width="48" height="30" fill="${o.haut}" stroke="${L}" stroke-width="${SW}"/>${kopf}${arm(-1, winkel[0])}${arm(1, winkel[1])}` : koerper;
  return `<g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})"><g ${id ? `id="${id}"` : ''} class="leben">${reihenfolge}</g></g>`;
}

// ---------- Dinge ----------
export function geldschein(x, y, text = '$20', { s = 1, rot = -8, id, versteckt } = {}) {
  return g(`<rect x="-110" y="-56" width="220" height="112" rx="10" fill="#9bdb8f" stroke="${L}" stroke-width="${SW}"/><rect x="-92" y="-40" width="184" height="80" rx="6" fill="none" stroke="#4f9a49" stroke-width="4"/>
<circle cx="0" cy="0" r="30" fill="#c9f0c0" stroke="#4f9a49" stroke-width="4"/><text x="0" y="14" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${text.length > 4 ? 30 : 40}" fill="#2f6b2a">${text}</text>`, { x, y, s, rot, id, versteckt });
}
export function etikett(x, y, text, { id, versteckt, farbe = '#fff', schrift = L, gross = 40, rot = 0, linie } = {}) {
  const w = text.length * gross * 0.68 + 40;
  const lin = linie ? `<line x1="0" y1="0" x2="${linie[0]}" y2="${linie[1]}" stroke="${L}" stroke-width="5"/>` : '';
  return g(`${lin}<rect x="${-w / 2}" y="${-gross * 0.85}" width="${w}" height="${gross * 1.7}" rx="10" fill="${farbe}" stroke="${L}" stroke-width="5"/><text x="0" y="${gross * 0.36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${gross}" letter-spacing="1" fill="${schrift}">${text}</text>`, { x, y, id, versteckt, rot });
}
export function blase(x, y, text, { id, versteckt, gross = 44, spitze = 'links', w } = {}) {
  const b = w || text.length * gross * 0.62 + 60;
  const sp = spitze === 'links' ? `M${-b / 2 + 40} 40 L${-b / 2 + 20} 90 L${-b / 2 + 90} 40` : `M${b / 2 - 90} 40 L${b / 2 - 20} 90 L${b / 2 - 40} 40`;
  return g(`<path d="${sp}" fill="#fff" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><rect x="${-b / 2}" y="-50" width="${b}" height="96" rx="30" fill="#fff" stroke="${L}" stroke-width="5"/><path d="${sp.replace(/M/, 'M')}" fill="#fff"/><text x="0" y="${gross * 0.36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${gross}" fill="${L}">${text}</text>`, { x, y, id, versteckt });
}
export function knall(x, y, text, { id, versteckt, farbe = '#ffd23f', schrift = L, w = 360, h = 200, gross = 64, rot = -6 } = {}) {
  let d = '';
  const z = 14;
  for (let i = 0; i < z * 2; i++) {
    const a = (i / (z * 2)) * Math.PI * 2;
    const r = i % 2 ? 0.74 : 1;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * (w / 2) * r).toFixed(1)} ${(Math.sin(a) * (h / 2) * r).toFixed(1)}`;
  }
  return g(`<path d="${d}Z" fill="${farbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><text x="0" y="${gross * 0.36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${gross}" fill="${schrift}" stroke="${schrift === '#fff' ? L : 'none'}" stroke-width="${schrift === '#fff' ? 8 : 0}" paint-order="stroke">${text}</text>`, { x, y, id, versteckt, rot });
}
export function kalenderblatt(x, y, { titel = 'WOCHE', stempel = '', id, versteckt, rot = 0, s = 1 } = {}) {
  let kaestchen = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) kaestchen += `<rect x="${-120 + c * 50}" y="${-20 + r * 44}" width="40" height="34" fill="#f3efe8" stroke="#c9c0b4" stroke-width="2"/>`;
  return g(`<rect x="-150" y="-120" width="300" height="270" rx="12" fill="#fff" stroke="${L}" stroke-width="${SW}"/><rect x="-150" y="-120" width="300" height="70" rx="12" fill="${AKZENT}" stroke="${L}" stroke-width="${SW}"/>
<text x="0" y="-72" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">${titel}</text>${kaestchen}
${stempel ? `<g transform="rotate(-12)"><rect x="-96" y="10" width="192" height="80" rx="10" fill="#ffffffcc" stroke="#1f9d6b" stroke-width="7"/><text x="0" y="66" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="#1f9d6b">${stempel}</text></g>` : ''}`, { x, y, id, versteckt, rot, s });
}
export function handy(x, y, inhalt, { s = 1, id, versteckt, rot = 0 } = {}) {
  return g(`<rect x="-210" y="-380" width="420" height="760" rx="56" fill="#1d1b22" stroke="${L}" stroke-width="${SW}"/><rect x="-186" y="-340" width="372" height="690" rx="30" fill="#fff"/><rect x="-50" y="-366" width="100" height="14" rx="7" fill="#444"/>${inhalt}`, { x, y, s, id, versteckt, rot });
}
export function pumpe(x, y, s = 1, { id, kaputt = false } = {}) {
  return g(`<rect x="-170" y="-40" width="340" height="40" rx="6" fill="#9aa3ad" stroke="${L}" stroke-width="${SW}"/>
<rect x="-140" y="-190" width="200" height="150" rx="40" fill="#3f8fd8" stroke="${L}" stroke-width="${SW}"/><circle cx="-40" cy="-115" r="46" fill="#2f6fae" stroke="${L}" stroke-width="${SW}"/>
<rect x="60" y="-160" width="90" height="90" rx="14" fill="#c9d2da" stroke="${L}" stroke-width="${SW}"/><path d="M150 -130 h40 v-60" fill="none" stroke="#c9d2da" stroke-width="26"/><path d="M150 -130 h40 v-60" fill="none" stroke="${L}" stroke-width="4"/>
${kaputt ? `<path d="M-60 -230 q20 -30 0 -60 q-20 -30 0 -60" fill="none" stroke="#8d8d8d" stroke-width="12" stroke-linecap="round" opacity=".8"/>` : ''}`, { x, y, s, id });
}
export function pickup(x, y, s = 1, { logo = '', id, farbe = '#ffffff' } = {}) {
  return g(`<path d="M-300 -60 V-150 H-40 L10 -230 H160 L230 -150 H300 V-60 Z" fill="${farbe}" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M30 -210 H150 L200 -150 H30 Z" fill="#cfeefa" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>
<rect x="-300" y="-70" width="600" height="30" rx="10" fill="#9aa3ad" stroke="${L}" stroke-width="${SW}"/>
<circle cx="-180" cy="-36" r="52" fill="#333" stroke="${L}" stroke-width="${SW}"/><circle cx="-180" cy="-36" r="22" fill="#bbb"/><circle cx="180" cy="-36" r="52" fill="#333" stroke="${L}" stroke-width="${SW}"/><circle cx="180" cy="-36" r="22" fill="#bbb"/>
${logo ? `<rect x="-280" y="-140" width="290" height="64" rx="10" fill="${AKZENT}" stroke="${L}" stroke-width="4"/><text x="-135" y="-96" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">${logo}</text>` : ''}`, { x, y, s, id });
}
export function wimpelkette(y = 80) {
  const farben = ['#ffd23f', AKZENT, '#2f9be6', '#1f9d6b', '#ff7aa8'];
  let w = `<path d="M-20 ${y} Q540 ${y + 90} 1100 ${y}" fill="none" stroke="${L}" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) {
    const x = 20 + i * 90;
    const t = x / 1080;
    const yy = y + 4 * 90 * t * (1 - t) * 0.5 * 2 - 4;
    w += `<path d="M${x - 30} ${yy} L${x + 30} ${yy} L${x} ${yy + 70} Z" fill="${farben[i % 5]}" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  return w;
}
export function stoppuhr(x, y, text, { id, versteckt, s = 1 } = {}) {
  return g(`<rect x="-20" y="-150" width="40" height="30" fill="#9aa3ad" stroke="${L}" stroke-width="5"/><circle cx="0" cy="0" r="120" fill="#fff" stroke="${L}" stroke-width="${SW}"/><circle cx="0" cy="0" r="100" fill="none" stroke="#e6e0d8" stroke-width="6"/>
<path d="M0 0 L0 -100 A100 100 0 0 1 100 0 Z" fill="${AKZENT}" opacity=".85"/><line x1="0" y1="0" x2="0" y2="-80" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
<rect x="-90" y="50" width="180" height="56" rx="12" fill="${L}"/><text x="0" y="92" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#fff">${text}</text>`, { x, y, id, versteckt, s });
}
export function alge(x, y, s = 1, id, versteckt) {
  return g(`<path d="M-40 40 Q-50 -30 -10 -50 Q30 -70 44 -10 Q56 40 30 46 Z" fill="#6aa832" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>
<path d="M-44 -48 Q0 -100 44 -48 Z" fill="#ffc83d" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><rect x="-52" y="-52" width="104" height="12" rx="6" fill="#ffc83d" stroke="${L}" stroke-width="5"/>
<circle cx="-12" cy="-16" r="7" fill="${L}"/><circle cx="16" cy="-16" r="7" fill="${L}"/><path d="M-14 8 Q2 20 18 8" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
<path d="M40 0 L74 -24" stroke="${L}" stroke-width="6" stroke-linecap="round"/><rect x="66" y="-46" width="16" height="36" fill="#9aa3ad" stroke="${L}" stroke-width="4" transform="rotate(-36 74 -28)"/>`, { x, y, s, id, versteckt });
}
export function palette(x, y, s = 1, { id, versteckt } = {}) {
  let k = '';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) k += `<g transform="translate(${-180 + c * 120} ${-40 - r * 130})"><rect x="-50" y="-120" width="100" height="120" rx="14" fill="#eaf6ff" stroke="${L}" stroke-width="5"/><rect x="-26" y="-140" width="40" height="24" rx="6" fill="#2f9be6" stroke="${L}" stroke-width="4"/><text x="0" y="-52" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="${L}">CHLOR</text></g>`;
  return g(`${k}<rect x="-250" y="-40" width="500" height="40" fill="#c8945d" stroke="${L}" stroke-width="5"/><rect x="-250" y="0" width="60" height="26" fill="#a8763f" stroke="${L}" stroke-width="4"/><rect x="-30" y="0" width="60" height="26" fill="#a8763f" stroke="${L}" stroke-width="4"/><rect x="190" y="0" width="60" height="26" fill="#a8763f" stroke="${L}" stroke-width="4"/>`, { x, y, s, id, versteckt });
}
export function werkzeug(x, y, s = 1, rot = 0) {
  return g(`<rect x="-10" y="-10" width="20" height="150" rx="8" fill="#9aa3ad" stroke="${L}" stroke-width="5"/><path d="M-40 -40 Q-40 -70 -14 -74 L-14 -36 H14 L14 -74 Q40 -70 40 -40 Q40 -8 0 -6 Q-40 -8 -40 -40 Z" fill="#9aa3ad" stroke="${L}" stroke-width="5"/>`, { x, y, s, rot });
}

// ---------- Deutschland-Bausteine (Twist) ----------
export function hecke(y, { x0 = -40, x1 = 1120, farbe = '#4f9e3f' } = {}) {
  let b = '';
  for (let x = x0; x < x1; x += 90) b += `<circle cx="${x}" cy="${y}" r="70" fill="${farbe}" stroke="${L}" stroke-width="${SW}"/>`;
  let p = '';
  for (let i = 0; i < 14; i++) p += `<circle cx="${(i * 83) % 1080}" cy="${y + 40 + (i * 37) % 120}" r="9" fill="#3d8231"/>`;
  return `${b}<rect x="${x0 - 70}" y="${y}" width="${x1 - x0 + 140}" height="${1450 - y}" fill="${farbe}"/>${p}<path d="M${x0 - 70} ${y} H${x1 + 70}" stroke="${farbe}" stroke-width="10"/>`;
}
export function gartenzwerg(x, y, s = 1) {
  return g(`<ellipse cx="0" cy="0" rx="50" ry="12" fill="#00000022"/><path d="M-40 0 L-34 -90 H34 L40 0 Z" fill="#2f6fd6" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/>
<circle cx="0" cy="-120" r="34" fill="#f1c4a3" stroke="${L}" stroke-width="${SW}"/><path d="M-30 -110 Q0 -40 30 -110 Q0 -90 -30 -110 Z" fill="#fff" stroke="${L}" stroke-width="4"/>
<path d="M-38 -136 L0 -230 L38 -136 Z" fill="#e23d4d" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><circle cx="-11" cy="-128" r="4" fill="${L}"/><circle cx="11" cy="-128" r="4" fill="${L}"/><circle cx="0" cy="-118" r="7" fill="#f29b85" stroke="${L}" stroke-width="3"/>`, { x, y, s });
}
export function fliegen(x, y, n = 3, id) {
  let f = '';
  for (let i = 0; i < n; i++) {
    const fx = x + ((i * 71) % 140) - 70, fy = y + ((i * 43) % 80) - 40;
    f += `<ellipse cx="${fx - 9}" cy="${fy - 8}" rx="9" ry="6" fill="#ffffffcc" stroke="${L}" stroke-width="2"/><ellipse cx="${fx + 9}" cy="${fy - 8}" rx="9" ry="6" fill="#ffffffcc" stroke="${L}" stroke-width="2"/><circle cx="${fx}" cy="${fy}" r="7" fill="${L}"/>`;
  }
  return id ? `<g id="${id}">${f}</g>` : f;
}
export function stempel(x, y, text, { farbe = '#e23d4d', id, versteckt, rot = -10, gross = 110 } = {}) {
  const w = text.length * gross * 0.66 + 90;
  return g(`<rect x="${-w / 2}" y="${-gross * 0.95}" width="${w}" height="${gross * 1.9}" rx="22" fill="#ffffffdd" stroke="${farbe}" stroke-width="16"/><rect x="${-w / 2 + 18}" y="${-gross * 0.95 + 18}" width="${w - 36}" height="${gross * 1.9 - 36}" rx="12" fill="none" stroke="${farbe}" stroke-width="5"/>
<text x="0" y="${gross * 0.36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${gross}" letter-spacing="4" fill="${farbe}">${text}</text>`, { x, y, rot, id, versteckt });
}
export function winterpool(x, y, w, h) {
  return g(`<rect x="-26" y="-26" width="${w + 52}" height="${h + 52}" rx="34" fill="#efe8dc" stroke="${L}" stroke-width="${SW}"/>
<rect x="0" y="0" width="${w}" height="${h}" rx="18" fill="#5b7f9e" stroke="${L}" stroke-width="${SW}"/>
${[1, 2, 3, 4].map((i) => `<line x1="${(w * i) / 5}" y1="6" x2="${(w * i) / 5}" y2="${h - 6}" stroke="#4a6c88" stroke-width="6"/>`).join('')}
<path d="M-20 -10 Q${w * 0.2} -50 ${w * 0.4} -16 Q${w * 0.6} -54 ${w * 0.8} -14 Q${w * 0.95} -46 ${w + 20} -10 L${w + 20} 30 L-20 30 Z" fill="#fff" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`, { x, y });
}
export function schal(x, y, s = 1) {
  return g(`<path d="M-50 -20 Q0 6 50 -20 L50 2 Q0 28 -50 2 Z" fill="#e23d4d" stroke="${L}" stroke-width="5"/><path d="M26 0 l10 60 h-28 l-4 -54 Z" fill="#e23d4d" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`, { x, y, s });
}
export function schneeflocken(n = 24) {
  let f = '';
  for (let i = 0; i < n; i++) f += `<circle cx="${(i * 97) % 1080}" cy="${(i * 173) % 1100}" r="${6 + (i % 3) * 3}" fill="#fff" opacity=".9"/>`;
  return f;
}
export function rotstift(x, y, s = 1, rot = 35, id, versteckt) {
  return g(`<rect x="-22" y="-260" width="44" height="240" rx="8" fill="#e23d4d" stroke="${L}" stroke-width="${SW}"/><path d="M-22 -20 L0 40 L22 -20 Z" fill="#f4d9b8" stroke="${L}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M-7 20 L0 40 L7 20 Z" fill="#e23d4d"/><rect x="-22" y="-280" width="44" height="30" rx="8" fill="#ddd" stroke="${L}" stroke-width="${SW}"/>`, { x, y, s, rot, id, versteckt });
}
export function deutschlandband(x, y, text, { w = 820 } = {}) {
  return g(`<rect x="${-w / 2}" y="-60" width="${w}" height="120" rx="16" fill="#fff" stroke="${L}" stroke-width="${SW}"/>
<rect x="${-w / 2 + 20}" y="-40" width="26" height="26" fill="#1d1b22"/><rect x="${-w / 2 + 20}" y="-14" width="26" height="26" fill="#e23d4d"/><rect x="${-w / 2 + 20}" y="12" width="26" height="26" fill="#ffc83d"/>
<text x="20" y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="60" letter-spacing="2" fill="${L}">${text}</text>`, { x, y });
}

export * from './detail.mjs';
