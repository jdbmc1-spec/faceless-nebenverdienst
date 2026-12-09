// Detailreiche Bausteine (Stil-Stufe 2, nach dem Rasenmäher-Referenzvideo):
// dunkelblaue gleichmäßige Kontur, Cel-Shading, Gesichter mit Augenweiß, Hände mit Fingern, viel Kleinkram.
export const K = '#2d2a3e'; // Konturfarbe
export const KW = 5; // Konturbreite

// Deterministischer Zufall, damit jedes Rendern gleich aussieht
export function zufall(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const f = (n) => +n.toFixed(1);
// Eindeutige IDs für clipPath: gleiche IDs in versteckten Szenen lassen den Inhalt verschwinden
let uidZaehler = 0;
const uid = (p) => `${p}${++uidZaehler}`;

// ---------- Figur ----------
export const FIGUREN2 = {
  macherin: {
    haut: '#b97a52', hautS: '#9c6240', haar: '#1e1410', haarL: '#3a2a22', zopf: true,
    shirt: '#7b4fd6', shirtS: '#6440b5', shirtL: '#9670e6',
    hose: '#4a67b0', hoseS: '#3b5494', hoseL: '#6a86cc',
    schuh: '#ffffff', schuhAkzent: '#7b4fd6', ohrring: '#ffc83d', tasche: true,
  },
  nachbar: {
    haut: '#f1c4a3', hautS: '#d9a684', haar: '#c9c3bb', haarL: '#e6e1da', frisur: 'glatze', bart: '#d8d2ca', brille: true,
    shirt: '#9fd3f0', shirtS: '#7fb8da', shirtL: '#c4e6f8', mantel: true,
    hose: '#f1c4a3', hoseS: '#d9a684', hoseL: '#f1c4a3', schuh: '#7a4e36', schuhAkzent: '#5a3624',
  },
  beamter: {
    haut: '#e8b48f', hautS: '#cf9672', haar: '#5a3a26', haarL: '#7a5038', frisur: 'kurz', bart: '#5a3a26', brille: true,
    shirt: '#34508a', shirtS: '#283f6e', shirtL: '#4f6db0',
    hose: '#2d2f3e', hoseS: '#22232f', hoseL: '#3e4152', schuh: '#2d2a3e', schuhAkzent: '#55586a', tasche: true,
  },
  becker: {
    haut: '#f0c8a8', hautS: '#d6a888', haar: '#d9d4cc', haarL: '#f1eee9', frisur: 'kurz', brille: true,
    shirt: '#5f8a52', shirtS: '#4b7140', shirtL: '#86ad78',
    hose: '#6f6a64', hoseS: '#59554f', hoseL: '#8a857e', schuh: '#5a3a26', schuhAkzent: '#3e2818', tasche: true,
  },
  // Duo-Format (2026-12-09): neutraler Kumpel ohne Namen und ohne Extras, damit jeder seinen eigenen Freund einsetzt.
  kumpel: {
    haut: '#e9b994', hautS: '#d09d78', haar: '#4a3426', haarL: '#6a4c38', frisur: 'kurz',
    shirt: '#f4f4f6', shirtS: '#d8d9de', shirtL: '#ffffff',
    hose: '#5c6170', hoseS: '#4a4e5b', hoseL: '#757b8c', schuh: '#2d2a3e', schuhAkzent: '#55586a',
  },
  kundin: {
    haut: '#f3cfb3', hautS: '#dcb092', haar: '#e2b04a', haarL: '#f2cd78', frisur: 'bob', ohrring: '#ffffff',
    shirt: '#2bb3a3', shirtS: '#1f9486', shirtL: '#6fd6c9',
    hose: '#efe8dc', hoseS: '#d8cfbf', hoseL: '#f7f2ea', schuh: '#c0504d', schuhAkzent: '#ffffff',
  },
};

function hand(skin, skinS, { spiegel = false } = {}) {
  // Hand zeigt entlang +y (vom Handgelenk weg). Daumen nach außen.
  const sx = spiegel ? -1 : 1;
  return `<g transform="scale(${sx} 1)"><path d="M-13 0 C-17 10 -18 22 -15 34 C-13 42 -6 46 2 46 C10 46 16 40 16 30 L16 6 C16 0 12 -2 8 -2 Z" fill="${skin}" stroke="${K}" stroke-width="${KW - 1}" stroke-linejoin="round"/>
<path d="M16 12 C24 12 28 18 24 26 C22 30 18 30 16 28" fill="${skin}" stroke="${K}" stroke-width="${KW - 1}" stroke-linejoin="round"/>
<path d="M-8 34 V43 M0 35 V46 M8 34 V44" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
<path d="M-13 12 C-10 20 -10 28 -12 34" fill="none" stroke="${skinS}" stroke-width="4" stroke-linecap="round"/></g>`;
}
export function handProp(x, y, o = FIGUREN2.macherin, { rot = 180, s = 1, spiegel = false } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${hand(o.haut, o.hautS, { spiegel })}</g>`;
}

function arm(o, seite, schulter, ellbogen, extra = '', lang = 1) {
  // seite: -1 links (Bildsicht), 1 rechts. Winkel in Grad, 0 = hängt nach unten.
  const a1 = schulter * (seite < 0 ? 1 : -1);
  const a2 = ellbogen * (seite < 0 ? 1 : -1);
  return `<g transform="translate(${seite * 96} -530) rotate(${a1})">
<path d="M-20 -6 C-24 30 -20 70 -16 112 L16 112 C20 70 22 30 18 -6 Z" fill="${o.haut}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-26 -14 C-30 20 -28 46 -24 62 L24 62 C28 40 28 10 22 -14 C10 -22 -14 -22 -26 -14 Z" fill="${o.shirt}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M${seite * 10} -12 C${seite * 18} 20 ${seite * 18} 44 ${seite * 16} 60" stroke="${o.shirtS}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".9"/>
<path d="M-24 56 L24 56" stroke="${K}" stroke-width="3"/>
<g transform="translate(0 108) rotate(${a2})">
<path transform="scale(1 ${lang})" d="M-15 -6 C-16 30 -14 66 -12 100 L12 100 C14 66 16 30 15 -6 Z" fill="${o.haut}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<circle cx="0" cy="0" r="15" fill="${o.haut}"/>
<path d="M${seite * 6} 6 C${seite * 9} 40 ${seite * 8} 70 ${seite * 6} 96" stroke="${o.hautS}" stroke-width="6" fill="none" stroke-linecap="round"/>
${seite > 0 ? `<g transform="translate(0 ${74 * lang - 74})"><rect x="-14" y="74" width="28" height="12" rx="4" fill="${K}"/><rect x="-8" y="72" width="16" height="16" rx="4" fill="#d9d4e8" stroke="${K}" stroke-width="2.5"/></g>` : ''}
<g transform="translate(0 ${98 * lang}) scale(1.25)">${hand(o.haut, o.hautS, { spiegel: seite < 0 })}${extra}</g>
</g></g>`;
}

const POSEN = {
  unten: [[10, 8], [10, 8]],
  hoch: [[160, -20], [160, -20]],
  zeigt: [[10, 8], [95, 0]],
  hueften: [[25, -95], [25, -95]],
  halten: [[10, 8], [35, -40]],
  winken: [[10, 8], [150, -40]],
  ratlos: [[40, -120], [40, -120]],
  nase: [[10, 8], [80, -200, 1.75]], // rechte Hand hält die Nase zu
};

const MUENDER = {
  laecheln: `<path d="M-20 -604 Q0 -588 20 -604" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
  lachen: `<path d="M-24 -608 Q0 -572 24 -608 Z" fill="#7a2630" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-14 -594 Q0 -584 14 -594" fill="#ff8f8f" opacity=".9"/><path d="M-22 -607 H22" stroke="#fff" stroke-width="5"/>`,
  oh: `<ellipse cx="0" cy="-598" rx="10" ry="13" fill="#7a2630" stroke="${K}" stroke-width="4.5"/>`,
  flach: `<path d="M-16 -600 Q0 -604 16 -600" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
  skeptisch: `<path d="M-18 -598 Q2 -606 18 -602" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
  eklig: `<path d="M-22 -598 q6 -8 11 0 q6 8 11 0 q6 -8 11 0 q6 8 11 0" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -594 q4 14 10 10" fill="#ff8f8f" stroke="${K}" stroke-width="3"/>`,
};

function kopf(o, { blick = 0, mund = 'laecheln', brauen = 'normal', schweiss = false } = {}) {
  const bx = blick * 6;
  const brauenD = {
    normal: `M-40 -686 Q-26 -694 -12 -688 M12 -688 Q26 -694 40 -686`,
    hoch: `M-40 -694 Q-26 -704 -12 -696 M12 -696 Q26 -704 40 -694`,
    besorgt: `M-40 -684 Q-26 -690 -12 -696 M12 -696 Q26 -690 40 -684`,
    boese: `M-40 -696 Q-26 -690 -12 -684 M12 -684 Q26 -690 40 -696`,
  }[brauen];
  const auge = (x) => `<ellipse cx="${x}" cy="-660" rx="13" ry="15" fill="#fff" stroke="${K}" stroke-width="3.5"/><circle cx="${x + bx}" cy="-658" r="7.5" fill="${K}"/><circle cx="${x + bx + 2.5}" cy="-661" r="2.5" fill="#fff"/>`;
  const zopf = o.zopf ? `<path d="M40 -716 C96 -712 118 -660 110 -600 C104 -560 112 -530 126 -510 C96 -514 80 -548 82 -590 C84 -636 70 -680 34 -692 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M92 -640 C98 -610 94 -580 100 -550" stroke="${o.haarL}" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="62" cy="-700" rx="14" ry="10" transform="rotate(30 62 -700)" fill="${o.shirtL}" stroke="${K}" stroke-width="3.5"/>` : '';
  const frisur = o.frisur || 'zopf';
  const hinterHaar = (frisur === 'glatze' || frisur === 'kurz') ? ''
    : frisur === 'bob' ? `<path d="M-70 -730 C-96 -690 -92 -620 -80 -584 Q-60 -574 -44 -586 L44 -586 Q60 -574 80 -584 C92 -620 96 -690 70 -730 C40 -770 -40 -770 -70 -730 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-78 -680 C-80 -640 -76 -612 -70 -596 M78 -680 C80 -640 76 -612 70 -596" stroke="${o.haarL}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M-56 -740 C-80 -716 -78 -672 -66 -640 L66 -640 C78 -672 80 -716 56 -740 C30 -764 -30 -764 -56 -740 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}"/>`;
  const vorderHaar = frisur === 'glatze'
    ? `<path d="M-62 -690 C-72 -676 -70 -650 -60 -640 C-56 -660 -54 -676 -50 -690 Z M62 -690 C72 -676 70 -650 60 -640 C56 -660 54 -676 50 -690 Z" fill="${o.haar}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-26 -736 q14 -8 30 -4" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>`
    : frisur === 'kurz'
      ? `<path d="M-62 -684 C-68 -740 -28 -768 4 -766 C40 -764 68 -740 62 -684 C58 -700 52 -712 44 -716 C30 -706 10 -712 -4 -722 C-20 -708 -44 -704 -62 -684 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-30 -748 C-10 -756 14 -754 32 -744" stroke="${o.haarL}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : frisur === 'bob'
      ? `<path d="M-64 -680 C-70 -742 -26 -766 6 -762 C46 -758 70 -730 64 -680 C50 -700 30 -712 10 -712 C-6 -700 -30 -692 -64 -680 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-30 -742 C-10 -750 14 -748 32 -738" stroke="${o.haarL}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<path d="M-62 -684 C-66 -742 -24 -764 8 -760 C44 -756 66 -730 62 -684 C54 -712 34 -728 14 -726 C2 -704 -26 -690 -62 -684 Z" fill="${o.haar}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-30 -740 C-10 -748 14 -746 30 -736 M-44 -722 C-30 -730 -14 -730 -4 -726" stroke="${o.haarL}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const bart = o.bart ? `<path d="M-30 -616 C-20 -630 -6 -626 0 -620 C6 -626 20 -630 30 -616 C20 -608 8 -610 0 -614 C-8 -610 -20 -608 -30 -616 Z" fill="${o.bart}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>` : '';
  const brille = o.brille ? `<circle cx="-24" cy="-660" r="22" fill="#dff3ff" fill-opacity=".25" stroke="${K}" stroke-width="4.5"/><circle cx="24" cy="-660" r="22" fill="#dff3ff" fill-opacity=".25" stroke="${K}" stroke-width="4.5"/><path d="M-2 -662 Q0 -668 2 -662 M-46 -664 L-60 -670 M46 -664 L60 -670" stroke="${K}" stroke-width="4" fill="none"/><path d="M-34 -672 l8 -4 M14 -672 l8 -4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : '';
  return `${zopf}
${hinterHaar}
<path d="M-16 -588 L-16 -548 Q0 -540 16 -548 L16 -588 Z" fill="${o.hautS}" stroke="${K}" stroke-width="${KW}"/>
<ellipse cx="-62" cy="-648" rx="13" ry="18" fill="${o.haut}" stroke="${K}" stroke-width="${KW}"/><ellipse cx="62" cy="-648" rx="13" ry="18" fill="${o.haut}" stroke="${K}" stroke-width="${KW}"/>
<path d="M-64 -654 q4 6 0 12 M64 -654 q-4 6 0 12" stroke="${o.hautS}" stroke-width="3" fill="none"/>
${o.ohrring ? `<circle cx="-62" cy="-626" r="5" fill="${o.ohrring}" stroke="${K}" stroke-width="2.5"/><circle cx="62" cy="-626" r="5" fill="${o.ohrring}" stroke="${K}" stroke-width="2.5"/>` : ''}
<path d="M-60 -676 C-62 -730 -30 -748 0 -748 C30 -748 62 -730 60 -676 C58 -620 32 -582 0 -580 C-32 -582 -58 -620 -60 -676 Z" fill="${o.haut}" stroke="${K}" stroke-width="${KW}"/>
<path d="M38 -640 C34 -612 22 -594 4 -586 C30 -590 50 -612 54 -650 Z" fill="${o.hautS}" opacity=".55"/>
${vorderHaar}
<path d="${brauenD}" stroke="${o.haar}" stroke-width="6.5" fill="none" stroke-linecap="round"/>
${auge(-24)}${auge(24)}
<path d="M-38 -668 l-6 -5 M38 -668 l6 -5" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
<path d="M2 -644 Q8 -630 0 -624" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="-38" cy="-620" rx="11" ry="7" fill="#e86f6f" opacity=".35"/><ellipse cx="38" cy="-620" rx="11" ry="7" fill="#e86f6f" opacity=".35"/>
${o.zopf ? [[-44, -630], [-36, -634], [-40, -622], [40, -630], [34, -624], [44, -624]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#8a4a2c"/>`).join('') : ''}
${brille}
${MUENDER[mund] || MUENDER.laecheln}${bart}
${schweiss ? `<path d="M66 -720 C60 -706 62 -698 70 -698 C78 -698 78 -706 66 -720 Z" fill="#8fd3ff" stroke="${K}" stroke-width="3"/>` : ''}`;
}

export function figurD(o = FIGUREN2.macherin, { x = 540, y = 1300, s = 1, pose = 'unten', blick = 0, mund = 'laecheln', brauen = 'normal', spiegel = false, id, extraL = '', extraR = '', schweiss = false, nurOben = false } = {}) {
  if (typeof o === 'string') o = FIGUREN2[o];
  const [l, r] = POSEN[pose] || pose;
  const armL = arm(o, -1, l[0], l[1], extraL, l[2] ?? 1);
  const armR = arm(o, 1, r[0], r[1], extraR, r[2] ?? 1);
  const beine = nurOben ? '' : o.mantel ? `
<path d="M-44 -240 L-46 -60 L-14 -60 L-12 -240 Z M12 -240 L14 -60 L46 -60 L44 -240 Z" fill="${o.haut}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M34 -230 L36 -66 M-22 -230 L-22 -66" stroke="${o.hautS}" stroke-width="6"/>
<path d="M-80 -20 C-82 -52 -62 -64 -36 -64 L-10 -64 L-8 -20 Z" fill="${o.schuh}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M80 -20 C82 -52 62 -64 36 -64 L10 -64 L8 -20 Z" fill="${o.schuh}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<rect x="-84" y="-22" width="80" height="14" rx="6" fill="${o.schuhAkzent}" stroke="${K}" stroke-width="4"/><rect x="4" y="-22" width="80" height="14" rx="6" fill="${o.schuhAkzent}" stroke="${K}" stroke-width="4"/>` : `
<path d="M-58 -360 L-62 -60 L-8 -60 L-2 -300 L2 -300 L8 -60 L62 -60 L58 -360 Z" fill="${o.hose}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M40 -356 L46 -64 L60 -64 L56 -356 Z" fill="${o.hoseS}"/><path d="M-40 -330 L-44 -70" stroke="${o.hoseS}" stroke-width="5"/>
<path d="M-62 -60 L-8 -60 M8 -60 L62 -60" stroke="${K}" stroke-width="${KW}"/>
<rect x="-64" y="-80" width="58" height="22" rx="6" fill="${o.hoseL}" stroke="${K}" stroke-width="4"/><rect x="6" y="-80" width="58" height="22" rx="6" fill="${o.hoseL}" stroke="${K}" stroke-width="4"/>
<path d="M-2 -300 L0 -360" stroke="${K}" stroke-width="3"/><path d="M-50 -340 Q-34 -326 -18 -342 M50 -340 Q34 -326 18 -342" stroke="${o.hoseS}" stroke-width="4" fill="none"/>
<path d="M-74 -14 C-76 -46 -58 -58 -36 -58 L-8 -58 L-6 -14 Z" fill="${o.schuh}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M74 -14 C76 -46 58 -58 36 -58 L8 -58 L6 -14 Z" fill="${o.schuh}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<rect x="-78" y="-18" width="74" height="14" rx="6" fill="#e9e4f2" stroke="${K}" stroke-width="4"/><rect x="4" y="-18" width="74" height="14" rx="6" fill="#e9e4f2" stroke="${K}" stroke-width="4"/>
<path d="M-40 -50 l10 8 M-34 -54 l10 8 M40 -50 l-10 8 M34 -54 l-10 8" stroke="${o.schuhAkzent}" stroke-width="4" stroke-linecap="round"/>`;
  const rumpf = o.mantel ? `
<path d="M-86 -548 C-104 -536 -108 -490 -102 -460 L-112 -230 Q0 -214 112 -230 L102 -460 C108 -490 104 -536 86 -548 Q50 -566 24 -564 L0 -470 L-24 -564 Q-50 -566 -86 -548 Z" fill="${o.shirt}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M60 -556 C86 -540 100 -500 98 -460 L108 -232 Q86 -226 66 -226 C74 -330 76 -470 60 -556 Z" fill="${o.shirtS}"/>
<path d="M-24 -564 L0 -470 L24 -564 Q0 -556 -24 -564 Z" fill="${o.haut}" stroke="${K}" stroke-width="4"/>
<path d="M-24 -564 L4 -460 L10 -226 M24 -564 L0 -470" fill="none" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-30 -560 L-2 -458 M30 -560 L6 -462" stroke="${o.shirtL}" stroke-width="12" fill="none" stroke-linecap="round"/>
<rect x="-104" y="-404" width="208" height="26" rx="8" fill="${o.shirtS}" stroke="${K}" stroke-width="4"/>
<path d="M-6 -380 L-28 -300 M6 -380 L24 -306" stroke="${o.shirtS}" stroke-width="16" stroke-linecap="round"/><path d="M-6 -380 L-28 -300 M6 -380 L24 -306" stroke="${K}" stroke-width="2.5"/>
<rect x="-84" y="-350" width="50" height="48" rx="8" fill="${o.shirt}" stroke="${K}" stroke-width="3.5"/>
<path d="M-60 -300 L-64 -236 M70 -320 L74 -240" stroke="${o.shirtS}" stroke-width="5" stroke-linecap="round"/>` : `
<path d="M-86 -548 C-100 -540 -104 -500 -98 -470 L-94 -356 Q0 -344 94 -356 L98 -470 C104 -500 100 -540 86 -548 Q50 -566 24 -564 Q0 -540 -24 -564 Q-50 -566 -86 -548 Z" fill="${o.shirt}"/>
<path d="M58 -556 C82 -548 96 -520 96 -470 L92 -356 Q72 -350 56 -350 C66 -420 70 -500 58 -556 Z" fill="${o.shirtS}"/>
<path d="M-40 -470 Q-20 -440 -36 -400 M20 -420 Q34 -400 28 -372" stroke="${o.shirtS}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M-86 -548 C-100 -540 -104 -500 -98 -470 L-94 -356 Q0 -344 94 -356 L98 -470 C104 -500 100 -540 86 -548 Q50 -566 24 -564 Q0 -540 -24 -564 Q-50 -566 -86 -548 Z" fill="none" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-24 -564 Q0 -536 24 -564" fill="none" stroke="${o.shirtL}" stroke-width="6"/>
${o.tasche ? `<rect x="-70" y="-500" width="46" height="40" rx="6" fill="${o.shirt}" stroke="${K}" stroke-width="3.5"/><path d="M-70 -488 H-24" stroke="${K}" stroke-width="3"/>
<path d="M-62 -510 L-60 -478" stroke="#ffc83d" stroke-width="7" stroke-linecap="round"/><path d="M-62 -510 L-60 -478" stroke="${K}" stroke-width="1.5"/>` : ''}`;
  const armeHinten = Math.abs(l[0]) < 60 && Math.abs(r[0]) < 60;
  const inner = false ? `${beine}${armL}${armR}${rumpf}${kopf(o, { blick, mund, brauen, schweiss })}` : `${beine}${rumpf}${kopf(o, { blick, mund, brauen, schweiss })}${armL}${armR}`;
  return `<g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})"><g${id ? ` id="${id}"` : ''} class="leben">${inner}</g></g>`;
}

// ---------- Etikett im Referenz-Stil: Pille mit Linie und Punkt ----------
export function zeiger(x, y, text, zx, zy, { farbe = '#2d2a3e', gross = 36, id, versteckt } = {}) {
  const w = text.length * gross * 0.64 + 48;
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><line x1="${x}" y1="${y}" x2="${zx}" y2="${zy}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${zx}" y2="${zy}" stroke="${K}" stroke-width="3.5"/><circle cx="${zx}" cy="${zy}" r="10" fill="#fff" stroke="${K}" stroke-width="4"/>
<rect x="${x - w / 2}" y="${y - gross * 0.9}" width="${w}" height="${gross * 1.8}" rx="${gross * 0.9}" fill="${farbe}" stroke="#fff" stroke-width="5"/><rect x="${x - w / 2}" y="${y - gross * 0.9}" width="${w}" height="${gross * 1.8}" rx="${gross * 0.9}" fill="none" stroke="${K}" stroke-width="2"/>
<text x="${x}" y="${y + gross * 0.36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${gross}" letter-spacing="1" fill="#fff">${text}</text></g>`;
}

// ---------- Natur ----------
export function grasBueschel(x, y, s = 1, farbe = '#5f9e44') {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 0 L-10 -22 L-4 0 M-2 0 L2 -30 L6 0 M8 0 L14 -20 L16 0" fill="none" stroke="${farbe}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}
export function loewenzahn(x, y, s = 1) {
  let b = '';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; b += `<ellipse cx="${f(Math.cos(a) * 11)}" cy="${f(Math.sin(a) * 11)}" rx="7" ry="4" transform="rotate(${f((a * 180) / Math.PI)} ${f(Math.cos(a) * 11)} ${f(Math.sin(a) * 11)})" fill="#ffcf33" stroke="${K}" stroke-width="2"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V40" stroke="#4f8a36" stroke-width="4"/><path d="M0 34 q-16 -6 -20 -18 q12 2 20 12 M0 30 q14 -8 18 -20 q-12 4 -18 14" fill="#5f9e44" stroke="${K}" stroke-width="2"/>${b}<circle r="8" fill="#f5a623" stroke="${K}" stroke-width="2.5"/></g>`;
}
export function rasen(y0, y1, { r = zufall(7), dicht = 40, hell = '#9bd57a', dunkel = '#8ccb6a', streifen = 140 } = {}) {
  let s = `<rect x="0" y="${y0}" width="1080" height="${y1 - y0}" fill="${hell}"/>`;
  for (let x = -40; x < 1120; x += streifen * 2) s += `<path d="M${x} ${y0} L${x + streifen} ${y0} L${x + streifen + 60} ${y1} L${x + 60} ${y1} Z" fill="${dunkel}"/>`;
  for (let i = 0; i < dicht; i++) s += grasBueschel(f(r() * 1080), f(y0 + 20 + r() * (y1 - y0 - 20)), 0.8 + r() * 0.5);
  return s;
}
export function hecke2(y, { r = zufall(3), farbe = '#4e9a3c', dunkel = '#3f8530', hell = '#66b24f' } = {}) {
  let s = '';
  for (let x = -60; x < 1140; x += 96) s += `<circle cx="${x}" cy="${y + 10}" r="74" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>`;
  s += `<rect x="-20" y="${y + 10}" width="1120" height="${1450 - y}" fill="${farbe}"/>`;
  for (let i = 0; i < 170; i++) {
    const x = r() * 1080, yy = y - 50 + r() * (1450 - y + 50);
    const c = r() < 0.5 ? dunkel : hell;
    if (yy < y - 40 && Math.abs(((x + 60) % 96) - 48) > 30) continue;
    s += `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(10 + r() * 6)}" ry="${f(6 + r() * 3)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(yy)})" fill="${c}"/>`;
  }
  for (let i = 0; i < 26; i++) { const x = r() * 1080, yy = y + 40 + r() * 340; s += `<path d="M${f(x)} ${f(yy)} q8 -6 16 0" stroke="${K}" stroke-width="2.5" fill="none" opacity=".5"/>`; }
  s += `<rect x="0" y="${y + 300}" width="1080" height="${1450 - y - 300}" fill="${dunkel}" opacity=".5"/>`;
  return s;
}

// ---------- Pool im Detail ----------
export function poolD(x, y, w, h, { wasser = 'gruen', r = zufall(11), id, laub = 6, randAlgen = false } = {}) {
  const gid = `pw${x}${y}${wasser}`;
  const [oben, unten, rand] = wasser === 'gruen' ? ['#94b84e', '#6c9233', '#55761f'] : ['#7fd6f2', '#3fb2e0', '#2b8fbd'];
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oben}"/><stop offset="1" stop-color="${unten}"/></linearGradient></defs>`;
  // Steinplatten-Rand
  const b = 46;
  s += `<rect x="${-b}" y="${-b}" width="${w + 2 * b}" height="${h + 2 * b}" rx="20" fill="#e8dfd0" stroke="${K}" stroke-width="${KW}"/>`;
  for (let xx = -b + 96; xx < w + b; xx += 96) s += `<line x1="${xx}" y1="${-b}" x2="${xx}" y2="0" stroke="#c9bca8" stroke-width="3"/><line x1="${xx - 48}" y1="${h}" x2="${xx - 48}" y2="${h + b}" stroke="#c9bca8" stroke-width="3"/>`;
  for (let yy = 80; yy < h; yy += 96) s += `<line x1="${-b}" y1="${yy}" x2="0" y2="${yy}" stroke="#c9bca8" stroke-width="3"/><line x1="${w}" y1="${yy - 40}" x2="${w + b}" y2="${yy - 40}" stroke="#c9bca8" stroke-width="3"/>`;
  for (let i = 0; i < 18; i++) s += `<circle cx="${f(-b + r() * (w + 2 * b))}" cy="${f(r() < 0.5 ? -b / 2 + r() * 10 : h + b / 2 + r() * 10)}" r="2.5" fill="#bfb19c"/>`;
  // Wasser
  s += `<rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="url(#${gid})" stroke="${K}" stroke-width="${KW}"/>`;
  s += `<rect x="6" y="6" width="${w - 12}" height="30" fill="${rand}" opacity=".45"/>`;
  s += `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="8" fill="none" stroke="${rand}" stroke-width="${randAlgen ? 34 : 14}" opacity="${randAlgen ? 0.95 : 0.5}"/>`;
  if (randAlgen) for (let i = 0; i < 40; i++) { const t = r(); const seite = Math.floor(r() * 4); const px = seite < 2 ? t * w : (seite === 2 ? 22 : w - 22); const py = seite < 2 ? (seite === 0 ? 22 : h - 22) : t * h; s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(18 + r() * 20)}" ry="${f(8 + r() * 6)}" fill="#4f7a1e" opacity=".9"/>`; }
  if (wasser === 'gruen') {
    for (let i = 0; i < 12; i++) {
      const cx = 40 + r() * (w - 80), cy = 50 + r() * (h - 100), rx = 40 + r() * 70, ry = 16 + r() * 18;
      s += `<path d="M${f(cx - rx)} ${f(cy)} C${f(cx - rx * 0.6)} ${f(cy - ry * 1.4)} ${f(cx + rx * 0.4)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ry * 0.2)} C${f(cx + rx * 0.8)} ${f(cy + ry)} ${f(cx - rx * 0.2)} ${f(cy + ry * 1.2)} ${f(cx - rx)} ${f(cy)} Z" fill="#587f22" stroke="#476b16" stroke-width="3"/>`;
      s += `<path d="M${f(cx - rx * 0.5)} ${f(cy - ry * 0.4)} q${f(rx * 0.3)} ${f(-ry * 0.5)} ${f(rx * 0.6)} 0" stroke="#86a943" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < 22; i++) s += `<circle cx="${f(30 + r() * (w - 60))}" cy="${f(30 + r() * (h - 60))}" r="${f(3 + r() * 5)}" fill="none" stroke="#c4dc8a" stroke-width="2.5"/>`;
  } else {
    for (let i = 0; i < 10; i++) { const cx = 60 + r() * (w - 160), cy = 60 + r() * (h - 120); s += `<path d="M${f(cx)} ${f(cy)} q22 -14 44 0 q22 14 44 0" fill="none" stroke="#e8fbff" stroke-width="6" stroke-linecap="round" opacity=".9"/>`; }
    s += `<path d="M30 ${h - 40} L${w * 0.35} 40" stroke="#ffffff" stroke-width="40" opacity=".12"/>`;
  }
  for (let i = 0; i < laub; i++) s += blattD(f(40 + r() * (w - 80)), f(40 + r() * (h - 80)), f(r() * 360), r() < 0.5 ? '#d9892b' : '#b9712a');
  // Leiter
  s += `<g transform="translate(${w - 140} 0)"><path d="M0 ${-b - 10} q0 -30 24 -30 q22 0 22 30 V90 M70 ${-b - 10} q0 -30 24 -30 q22 0 22 30 V90" fill="none" stroke="#c6ced6" stroke-width="12" stroke-linecap="round"/><path d="M0 ${-b - 10} q0 -30 24 -30 q22 0 22 30 V90 M70 ${-b - 10} q0 -30 24 -30 q22 0 22 30 V90" fill="none" stroke="${K}" stroke-width="2.5"/><path d="M46 40 H116 M46 80 H116" stroke="#c6ced6" stroke-width="9" opacity=".8"/></g>`;
  // Skimmer
  s += `<rect x="60" y="${-b + 8}" width="70" height="30" rx="6" fill="#f4f1ea" stroke="${K}" stroke-width="3.5"/><circle cx="95" cy="${-b + 23}" r="8" fill="none" stroke="${K}" stroke-width="2.5"/>`;
  return `<g transform="translate(${x} ${y})"${id ? ` id="${id}"` : ''}>${s}</g>`;
}
export function blattD(x, y, rot = 0, farbe = '#d9892b') {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-26 0 C-14 -18 14 -18 26 0 C14 18 -14 18 -26 0 Z" fill="${farbe}" stroke="${K}" stroke-width="3"/><path d="M-26 0 H30 M-8 0 l-8 -8 M-8 0 l-8 8 M8 0 l-8 -9 M8 0 l-8 9" stroke="${K}" stroke-width="2" fill="none"/></g>`;
}
export function froschD(x, y, s = 1, { id, blick = 0, mund = 'grins' } = {}) {
  const bx = blick * 5;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g${id ? ` id="${id}"` : ''}>
<path d="M-70 30 C-110 34 -118 60 -92 62 L-50 52 Z" fill="#4fae3a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M70 30 C110 34 118 60 92 62 L50 52 Z" fill="#4fae3a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-74 10 C-80 -40 -40 -58 0 -58 C40 -58 80 -40 74 10 C70 46 36 58 0 58 C-36 58 -70 46 -74 10 Z" fill="#5cbf45" stroke="${K}" stroke-width="${KW}"/>
<path d="M-44 20 C-40 50 40 50 44 20 C30 34 -30 34 -44 20 Z" fill="#c9eba0"/>
<path d="M40 -40 C66 -30 74 -6 70 16 C60 0 50 -20 40 -40 Z" fill="#46a133" opacity=".8"/>
${[[-40, -20, 7], [30, -30, 5], [52, 0, 6], [-56, 6, 5]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="#3f9a2f"/>`).join('')}
<circle cx="-32" cy="-58" r="26" fill="#5cbf45" stroke="${K}" stroke-width="${KW}"/><circle cx="32" cy="-58" r="26" fill="#5cbf45" stroke="${K}" stroke-width="${KW}"/>
<circle cx="-32" cy="-60" r="16" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="32" cy="-60" r="16" fill="#fff" stroke="${K}" stroke-width="3"/>
<circle cx="${-30 + bx}" cy="-58" r="8" fill="${K}"/><circle cx="${34 + bx}" cy="-58" r="8" fill="${K}"/><circle cx="${-27 + bx}" cy="-61" r="2.5" fill="#fff"/><circle cx="${37 + bx}" cy="-61" r="2.5" fill="#fff"/>
<path d="M-48 -74 Q-32 -84 -16 -76 M16 -76 Q32 -84 48 -74" stroke="#3d8c2c" stroke-width="5" fill="none" stroke-linecap="round"/>
${mund === 'grins' ? `<path d="M-34 -10 Q0 18 34 -10" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/><path d="M-36 -14 l6 6 M36 -14 l-6 6" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M-30 -4 Q0 -14 30 -4" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`}
<circle cx="-10" cy="-22" r="2.5" fill="${K}"/><circle cx="10" cy="-22" r="2.5" fill="${K}"/>
<path d="M-40 40 c-6 10 -18 14 -26 12 M-40 40 c-2 12 -8 20 -16 22 M40 40 c6 10 18 14 26 12 M40 40 c2 12 8 20 16 22" stroke="#4fae3a" stroke-width="10" stroke-linecap="round" fill="none"/>
<path d="M-40 40 c-6 10 -18 14 -26 12 M-40 40 c-2 12 -8 20 -16 22 M40 40 c6 10 18 14 26 12 M40 40 c2 12 8 20 16 22" stroke="${K}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</g></g>`;
}
export function matratzeD(x, y, s = 1) {
  let rippen = '';
  for (let i = 0; i < 5; i++) rippen += `<path d="M${-92 + i * 46} -46 Q${-98 + i * 46} 0 ${-92 + i * 46} 46" fill="none" stroke="#e0587f" stroke-width="5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="10" cy="64" rx="190" ry="22" fill="#000" opacity=".18"/>
<rect x="-180" y="-58" width="360" height="116" rx="54" fill="#ff8fb1" stroke="${K}" stroke-width="${KW}"/>
<rect x="-170" y="-48" width="84" height="96" rx="40" fill="#ffb3c9" stroke="${K}" stroke-width="4"/>${rippen}
<path d="M-60 -40 Q40 -52 150 -38" stroke="#ffd3e0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-150 -20 q10 -14 30 -14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
<circle cx="166" cy="0" r="7" fill="#e0587f" stroke="${K}" stroke-width="3"/></g>`;
}
export function fliegeD(x, y, s = 1, schleife = true) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${schleife ? `<path d="M-60 20 C-90 -10 -60 -40 -30 -20 C-10 -6 -20 14 -6 10" fill="none" stroke="${K}" stroke-width="2.5" stroke-dasharray="6 7" opacity=".7"/>` : ''}
<ellipse cx="-8" cy="-12" rx="12" ry="7" transform="rotate(-30 -8 -12)" fill="#e9f6ff" stroke="${K}" stroke-width="2.5" opacity=".95"/><ellipse cx="8" cy="-12" rx="12" ry="7" transform="rotate(30 8 -12)" fill="#e9f6ff" stroke="${K}" stroke-width="2.5" opacity=".95"/>
<ellipse cx="0" cy="0" rx="9" ry="11" fill="#3a3a48" stroke="${K}" stroke-width="2.5"/><circle cx="-4" cy="-8" r="3" fill="#c0392b"/><circle cx="4" cy="-8" r="3" fill="#c0392b"/></g>`;
}
export function zwergD(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="56" ry="12" fill="#000" opacity=".15"/>
<path d="M-44 0 L-38 -96 C-30 -110 30 -110 38 -96 L44 0 Z" fill="#2f6fd6" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M14 -100 L22 0 L44 0 L38 -96 Z" fill="#245ab3"/><rect x="-44" y="-40" width="88" height="14" fill="#6b3f22" stroke="${K}" stroke-width="3.5"/><rect x="-8" y="-42" width="16" height="18" fill="#ffc83d" stroke="${K}" stroke-width="3"/>
<circle cx="0" cy="-138" r="38" fill="#f3c9a6" stroke="${K}" stroke-width="${KW}"/>
<path d="M-36 -130 C-40 -80 -10 -60 0 -56 C10 -60 40 -80 36 -130 C24 -112 -24 -112 -36 -130 Z" fill="#f4f4f4" stroke="${K}" stroke-width="4"/><path d="M-20 -122 q-6 18 2 34 M0 -116 v40 M20 -122 q6 18 -2 34" stroke="#d8d8d8" stroke-width="3" fill="none"/>
<path d="M-42 -152 C-30 -230 10 -268 22 -268 C18 -232 34 -190 42 -152 Z" fill="#e23d4d" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M18 -250 C22 -210 32 -180 40 -156 L28 -156 C22 -190 16 -220 18 -250 Z" fill="#c22d3c"/>
<circle cx="-13" cy="-146" r="5" fill="${K}"/><circle cx="13" cy="-146" r="5" fill="${K}"/><circle cx="-11" cy="-148" r="1.8" fill="#fff"/><circle cx="15" cy="-148" r="1.8" fill="#fff"/><circle cx="0" cy="-132" r="9" fill="#ef9c86" stroke="${K}" stroke-width="3"/>
<ellipse cx="-24" cy="-128" rx="7" ry="4" fill="#e86f6f" opacity=".4"/><ellipse cx="24" cy="-128" rx="7" ry="4" fill="#e86f6f" opacity=".4"/></g>`;
}
export function terrasse(y0, y1, { r = zufall(5) } = {}) {
  // Hauswand mit Holzverkleidung, Fenster mit Blumenkasten, Fallrohr, Terrassenplatten
  let s = `<rect x="0" y="${y0}" width="1080" height="${y1 - y0}" fill="#cfe6e2"/>`;
  for (let yy = y0 + 18; yy < y1 - 70; yy += 22) s += `<line x1="0" y1="${yy}" x2="1080" y2="${yy}" stroke="#a9cbc6" stroke-width="3"/>`;
  s += `<rect x="150" y="${y0 + 10}" width="170" height="${y1 - y0 - 90}" fill="#fff" stroke="${K}" stroke-width="${KW}"/><rect x="164" y="${y0 + 24}" width="142" height="${y1 - y0 - 118}" fill="#bfe4f5" stroke="${K}" stroke-width="3.5"/><line x1="235" y1="${y0 + 24}" x2="235" y2="${y1 - 94}" stroke="${K}" stroke-width="3.5"/>`;
  s += `<rect x="140" y="${y1 - 92}" width="190" height="30" rx="4" fill="#a0603a" stroke="${K}" stroke-width="4"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${160 + i * 38}" cy="${y1 - 96}" r="12" fill="${['#ff6f91', '#ffc83d', '#ff6f91', '#b388ff', '#ffc83d'][i]}" stroke="${K}" stroke-width="3"/><circle cx="${160 + i * 38}" cy="${y1 - 96}" r="4" fill="#fff3b0"/>`;
  s += `<rect x="800" y="${y0}" width="22" height="${y1 - y0 - 60}" fill="#c6ced6" stroke="${K}" stroke-width="3.5"/>`;
  s += `<rect x="0" y="${y1 - 62}" width="1080" height="62" fill="#d8cdbd" stroke="${K}" stroke-width="${KW}"/>`;
  for (let xx = 60; xx < 1080; xx += 120) s += `<line x1="${xx}" y1="${y1 - 62}" x2="${xx - 20}" y2="${y1}" stroke="#b8aa96" stroke-width="3"/>`;
  return s;
}

// ---------- Himmel, Wetter, Häuser ----------
export function himmelD(y1, { nacht = false } = {}) {
  const gid = nacht ? 'hN' : 'hT';
  const [a, b] = nacht ? ['#1d2453', '#3c3f7a'] : ['#7cc8f0', '#c9ecfa'];
  let s = `<defs><linearGradient id="${gid}${y1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="${y1}" fill="url(#${gid}${y1})"/>`;
  if (nacht) { const r = zufall(9); for (let i = 0; i < 40; i++) { const x = f(r() * 1080), y = f(r() * y1 * 0.8), g = f(2 + r() * 3); s += r() < 0.25 ? `<path d="M${x} ${y - g * 3} L${x + g} ${y - g} L${x + g * 3} ${y} L${x + g} ${y + g} L${x} ${y + g * 3} L${x - g} ${y + g} L${x - g * 3} ${y} L${x - g} ${y - g} Z" fill="#fff6c8"/>` : `<circle cx="${x}" cy="${y}" r="${g * 0.7}" fill="#fff" opacity=".85"/>`; } }
  return s;
}
export function sonneD(x, y, r = 70) {
  let s = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += `<path d="M${f(Math.cos(a - 0.12) * (r + 14))} ${f(Math.sin(a - 0.12) * (r + 14))} L${f(Math.cos(a) * (r + 44))} ${f(Math.sin(a) * (r + 44))} L${f(Math.cos(a + 0.12) * (r + 14))} ${f(Math.sin(a + 0.12) * (r + 14))} Z" fill="#ffd23f" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>`; }
  return `<g transform="translate(${x} ${y})">${s}<circle r="${r}" fill="#ffd23f" stroke="${K}" stroke-width="${KW}"/><path d="M${f(r * 0.2)} ${f(-r * 0.9)} A${r * 0.92} ${r * 0.92} 0 0 1 ${f(r * 0.6)} ${f(r * 0.7)}" fill="none" stroke="#f5b324" stroke-width="${f(r * 0.22)}" stroke-linecap="round"/><path d="M${f(-r * 0.55)} ${f(-r * 0.3)} q${f(r * 0.15)} ${f(-r * 0.3)} ${f(r * 0.45)} ${f(-r * 0.35)}" stroke="#fff6c8" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}
export function mondD(x, y, r = 60) {
  return `<g transform="translate(${x} ${y})"><circle r="${r * 1.7}" fill="#fff6c8" opacity=".12"/><path d="M${f(r * 0.3)} ${-r} A${r} ${r} 0 1 0 ${f(r * 0.3)} ${r} A${f(r * 0.78)} ${f(r * 0.78)} 0 1 1 ${f(r * 0.3)} ${-r} Z" fill="#fff1a8" stroke="${K}" stroke-width="${KW}"/><circle cx="${f(-r * 0.4)}" cy="${f(-r * 0.2)}" r="${f(r * 0.12)}" fill="#e8d67a"/><circle cx="${f(-r * 0.2)}" cy="${f(r * 0.4)}" r="${f(r * 0.08)}" fill="#e8d67a"/></g>`;
}
export function wolkeD(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 30 C-140 30 -140 -10 -110 -12 C-112 -50 -60 -60 -44 -34 C-30 -76 40 -76 50 -30 C80 -50 124 -30 112 6 C140 10 136 30 110 30 Z" fill="#fff" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-100 22 H100" stroke="#d7e9f5" stroke-width="10" stroke-linecap="round"/></g>`;
}
export function hausD(x, y, { breite = 460, hoehe = 300, farbe = '#f4d6a8', schatten = '#e2bd88', dach = '#c8553d', dachS = '#a8432f', nacht = false, garage = true } = {}) {
  // x = Mitte, y = Boden
  const w = breite, h = hoehe, l = -w / 2;
  let s = `<rect x="${l + 120}" y="${-h - 170}" width="44" height="90" fill="#b35a46" stroke="${K}" stroke-width="${KW}"/><rect x="${l + 112}" y="${-h - 182}" width="60" height="18" fill="#8f4636" stroke="${K}" stroke-width="4"/>`;
  s += `<rect x="${l}" y="${-h}" width="${w}" height="${h}" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>`;
  for (let yy = -h + 20; yy < 0; yy += 22) s += `<line x1="${l + 3}" y1="${yy}" x2="${-l - 3}" y2="${yy}" stroke="${schatten}" stroke-width="3"/>`;
  s += `<rect x="${-l - 70}" y="${-h + 4}" width="66" height="${h - 8}" fill="${schatten}" opacity=".6"/>`;
  s += `<path d="M${l - 34} ${-h + 6} L0 ${-h - 150} L${-l + 34} ${-h + 6} Z" fill="${dach}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>`;
  for (let i = 1; i < 5; i++) { const t = i / 5; s += `<line x1="${f((l - 34) * (1 - t))}" y1="${f(-h + 6 - 156 * t)}" x2="${f((-l + 34) * (1 - t))}" y2="${f(-h + 6 - 156 * t)}" stroke="${dachS}" stroke-width="4"/>`; }
  s += `<circle cx="0" cy="${-h - 60}" r="28" fill="${nacht ? '#ffe28a' : '#bfe4f5'}" stroke="${K}" stroke-width="${KW}"/><path d="M-28 ${-h - 60} H28 M0 ${-h - 88} V${-h - 32}" stroke="${K}" stroke-width="3.5"/>`;
  const fenster = (fx) => `<rect x="${fx}" y="${-h + 50}" width="90" height="90" fill="${nacht ? '#ffe28a' : '#bfe4f5'}" stroke="${K}" stroke-width="${KW}"/><path d="M${fx + 45} ${-h + 50} V${-h + 140} M${fx} ${-h + 95} H${fx + 90}" stroke="${K}" stroke-width="3.5"/>${nacht ? '' : `<path d="M${fx + 10} ${-h + 80} l20 -20 M${fx + 10} ${-h + 100} l34 -34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}<rect x="${fx - 8}" y="${-h + 140}" width="106" height="20" rx="4" fill="#a0603a" stroke="${K}" stroke-width="3.5"/>${[0, 1, 2, 3].map((i) => `<circle cx="${fx + 8 + i * 25}" cy="${-h + 138}" r="9" fill="${['#ff6f91', '#ffc83d', '#b388ff', '#ff6f91'][i]}" stroke="${K}" stroke-width="2.5"/>`).join('')}`;
  s += fenster(l + 40);
  if (garage) { s += `<rect x="${-l - 210}" y="-150" width="170" height="150" fill="#ece7df" stroke="${K}" stroke-width="${KW}"/>`; for (let yy = -126; yy < 0; yy += 26) s += `<line x1="${-l - 206}" y1="${yy}" x2="${-l - 44}" y2="${yy}" stroke="#c9c2b6" stroke-width="4"/>`; }
  else s += fenster(-l - 130);
  s += `<rect x="${l + 170}" y="-170" width="80" height="170" fill="#7b4fd6" stroke="${K}" stroke-width="${KW}"/><circle cx="${l + 234}" cy="-84" r="6" fill="#ffc83d" stroke="${K}" stroke-width="2.5"/><rect x="${l + 184}" y="-156" width="52" height="40" fill="${nacht ? '#ffe28a' : '#bfe4f5'}" stroke="${K}" stroke-width="3"/>`;
  return `<g transform="translate(${x} ${y})">${s}</g>`;
}
export function laterne(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-330" rx="150" ry="120" fill="#ffe9a0" opacity=".18"/><rect x="-10" y="-300" width="20" height="300" fill="#3a3f5c" stroke="${K}" stroke-width="4"/><path d="M-30 -300 L30 -300 L22 -360 L-22 -360 Z" fill="#ffe28a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-36 -360 H36 L0 -388 Z" fill="#3a3f5c" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><rect x="-22" y="-10" width="44" height="12" fill="#3a3f5c" stroke="${K}" stroke-width="4"/></g>`;
}
export function zaunD(y, { farbe = '#fff', schatten = '#d9d2c6' } = {}) {
  let s = `<rect x="0" y="${y - 70}" width="1080" height="16" fill="${farbe}" stroke="${K}" stroke-width="4"/><rect x="0" y="${y - 30}" width="1080" height="16" fill="${farbe}" stroke="${K}" stroke-width="4"/>`;
  for (let x = 10; x < 1080; x += 54) s += `<path d="M${x} ${y} V${y - 100} L${x + 18} ${y - 118} L${x + 36} ${y - 100} V${y} Z" fill="${farbe}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><rect x="${x + 26}" y="${y - 98}" width="8" height="96" fill="${schatten}"/>`;
  return s;
}

// ---------- Requisiten ----------
export function geldscheinD(x, y, wert = '20 €', { rot = 0, s = 1, id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-150" y="-76" width="300" height="152" rx="12" fill="#8fd1a8" stroke="${K}" stroke-width="${KW}"/>
<rect x="-134" y="-60" width="268" height="120" rx="8" fill="none" stroke="#5aa878" stroke-width="4" stroke-dasharray="10 6"/>
<ellipse cx="-70" cy="0" rx="40" ry="46" fill="#bfe6cb" stroke="#5aa878" stroke-width="4"/><path d="M-90 10 Q-70 -30 -50 10" fill="none" stroke="#5aa878" stroke-width="5"/>
<path d="M-140 66 L140 66" stroke="#6dbb8a" stroke-width="10" opacity=".7"/>
<text x="60" y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="60" fill="#1f6b3f" stroke="#fff" stroke-width="8" paint-order="stroke">${wert}</text>
<path d="M-120 -54 l20 0 M100 -54 l20 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g></g>`;
}
export function eimerD(x, y, text = 'CHLOR', s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="110" ry="18" fill="#000" opacity=".15"/>
<path d="M-90 -150 Q0 -260 90 -150" fill="none" stroke="#9aa5b4" stroke-width="10"/><path d="M-90 -150 Q0 -260 90 -150" fill="none" stroke="${K}" stroke-width="2.5"/>
<path d="M-96 -150 L-80 0 L80 0 L96 -150 Z" fill="#ffffff" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M56 -148 L44 -2 L80 -2 L94 -148 Z" fill="#dfe6ee"/>
<rect x="-104" y="-170" width="208" height="30" rx="10" fill="#2f8fd6" stroke="${K}" stroke-width="${KW}"/>
<rect x="-80" y="-112" width="150" height="74" rx="8" fill="#2f8fd6" stroke="${K}" stroke-width="4"/>
<text x="-5" y="-62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">${text}</text>
<path d="M-60 -24 H40" stroke="#2f8fd6" stroke-width="6" stroke-linecap="round"/>
<path d="M-70 -140 L-60 -20" stroke="#fff" stroke-width="8" opacity=".8" stroke-linecap="round"/></g>`;
}
export function kescherD(x, y, s = 1, rot = 0) {
  const kn = uid('kn');
  let netz = '';
  for (let i = -3; i <= 3; i++) netz += `<path d="M${i * 22} -76 L${i * 16} 76" stroke="#fff" stroke-width="2.5" opacity=".9"/>`;
  for (let j = -2; j <= 2; j++) netz += `<path d="M-92 ${j * 28} L92 ${j * 28}" stroke="#fff" stroke-width="2.5" opacity=".9"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-10" y="80" width="20" height="520" rx="8" fill="#c6ced6" stroke="${K}" stroke-width="4"/><path d="M-4 90 V590" stroke="#fff" stroke-width="4" opacity=".7"/><rect x="-14" y="560" width="28" height="60" rx="8" fill="#2f8fd6" stroke="${K}" stroke-width="4"/>
<clipPath id="${kn}"><ellipse cx="0" cy="0" rx="96" ry="80"/></clipPath><ellipse cx="0" cy="0" rx="96" ry="80" fill="#2f8fd6" fill-opacity=".35"/><g clip-path="url(#${kn})">${netz}</g><ellipse cx="0" cy="0" rx="96" ry="80" fill="none" stroke="#2f8fd6" stroke-width="12"/><ellipse cx="0" cy="0" rx="96" ry="80" fill="none" stroke="${K}" stroke-width="3.5"/></g>`;
}
export function enteD(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 10 C-80 -30 -40 -40 0 -30 C40 -20 70 -30 80 -50 C90 -10 80 50 20 56 C-30 60 -66 46 -70 10 Z" fill="#ffd23f" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-40 10 C-20 30 20 30 40 10 C20 40 -20 40 -40 10 Z" fill="#f5b324"/>
<circle cx="-34" cy="-62" r="40" fill="#ffd23f" stroke="${K}" stroke-width="${KW}"/>
<path d="M-78 -58 C-104 -58 -110 -40 -96 -36 C-86 -34 -78 -44 -70 -46 Z" fill="#f2792b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="-44" cy="-72" r="8" fill="${K}"/><circle cx="-41" cy="-75" r="2.5" fill="#fff"/><ellipse cx="-20" cy="-50" rx="9" ry="5" fill="#ff9e7a" opacity=".6"/>
<path d="M-10 -90 q10 -6 18 2" stroke="#fff6c8" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
export function flipflopD(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-40 -100 C-46 -60 -50 40 -36 84 C-26 110 26 110 36 84 C50 40 46 -60 40 -100 C30 -124 -30 -124 -40 -100 Z" fill="#ff6f91" stroke="${K}" stroke-width="${KW}"/>
<path d="M-30 -96 C-36 -60 -38 40 -28 78 C-18 96 18 96 28 78 C38 40 36 -60 30 -96 C22 -112 -22 -112 -30 -96 Z" fill="#ffb3c9"/>
<path d="M0 -80 C-30 -50 -38 -10 -36 10 M0 -80 C30 -50 38 -10 36 10" stroke="#2f8fd6" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0 -80 C-30 -50 -38 -10 -36 10 M0 -80 C30 -50 38 -10 36 10" stroke="${K}" stroke-width="2.5" fill="none"/><circle cx="0" cy="-80" r="8" fill="#2f8fd6" stroke="${K}" stroke-width="3"/></g>`;
}
export function kalenderD(x, y, { titel = 'TAG 1', stempel = '', s = 1, rot = 0, id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-128" y="-118" width="256" height="256" rx="18" fill="#000" opacity=".12" transform="translate(8 10)"/>
<rect x="-128" y="-118" width="256" height="256" rx="18" fill="#fffdf7" stroke="${K}" stroke-width="${KW}"/>
<path d="M-128 -40 V-100 Q-128 -118 -110 -118 H110 Q128 -118 128 -100 V-40 Z" fill="#e23d4d" stroke="${K}" stroke-width="${KW}"/>
<text x="0" y="-62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#fff">${titel}</text>
${[-70, -24, 24, 70].map((cx) => `<rect x="${cx - 8}" y="-138" width="16" height="40" rx="8" fill="#c6ced6" stroke="${K}" stroke-width="3.5"/>`).join('')}
${[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${-104 + c * 44}" y="${-20 + r * 46}" width="32" height="30" rx="4" fill="#efe8dc"/>`).join('')).join('')}
${stempel ? `<g transform="rotate(-12)"><rect x="-96" y="-6" width="192" height="92" rx="12" fill="#fff" fill-opacity=".85" stroke="#1f9d55" stroke-width="7"/><text x="0" y="66" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#1f9d55">${stempel}</text></g>` : `<path d="M-60 20 L-10 80 L80 -20" fill="none" stroke="#1f9d55" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`}
</g></g>`;
}
export function pumpeD(x, y, s = 1, { kaputt = false, id } = {}) {
  // Pumpe mit Gesicht, wie der Rasenmäher im Referenzvideo
  const augen = kaputt
    ? `<path d="M-52 -116 l24 24 M-28 -116 l-24 24 M28 -116 l24 24 M52 -116 l-24 24" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`
    : `<ellipse cx="-40" cy="-104" rx="20" ry="23" fill="#fff" stroke="${K}" stroke-width="4"/><ellipse cx="40" cy="-104" rx="20" ry="23" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="-36" cy="-100" r="10" fill="${K}"/><circle cx="44" cy="-100" r="10" fill="${K}"/><circle cx="-32" cy="-104" r="3.5" fill="#fff"/><circle cx="48" cy="-104" r="3.5" fill="#fff"/>`;
  const mund = kaputt
    ? `<path d="M-30 -40 Q0 -62 30 -40" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M40 -60 C36 -48 38 -42 44 -42 C50 -42 50 -48 40 -60 Z" fill="#8fd3ff" stroke="${K}" stroke-width="2.5"/>`
    : `<path d="M-34 -54 Q0 -20 34 -54 Z" fill="#7a2630" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-30 -53 H30" stroke="#fff" stroke-width="5"/>`;
  const rauch = kaputt ? `<g opacity=".85"><circle cx="70" cy="-230" r="26" fill="#9a9aa6" stroke="${K}" stroke-width="3.5"/><circle cx="100" cy="-268" r="34" fill="#b2b2bd" stroke="${K}" stroke-width="3.5"/><circle cx="76" cy="-316" r="24" fill="#c9c9d2" stroke="${K}" stroke-width="3.5"/></g><path d="M-120 -190 l-26 -20 M-130 -150 l-34 -4 M120 -180 l30 -22" stroke="#e23d4d" stroke-width="7" stroke-linecap="round"/>` : `<path d="M-130 -200 l-20 -18 M130 -200 l20 -18 M0 -230 v-26" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>`;
  const farbe = kaputt ? '#8a96a8' : '#2f8fd6', fs = kaputt ? '#6f7a8c' : '#2373b0';
  return `<g transform="translate(${x} ${y}) scale(${s})"><g${id ? ` id="${id}"` : ''}><ellipse cx="0" cy="6" rx="150" ry="20" fill="#000" opacity=".15"/>${rauch}
<rect x="-140" y="-24" width="280" height="30" rx="8" fill="#5b6478" stroke="${K}" stroke-width="4"/>
<path d="M-110 -24 L-110 -170 Q-110 -200 -80 -200 L80 -200 Q110 -200 110 -170 L110 -24 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<path d="M70 -196 Q106 -196 106 -166 L106 -28 L74 -28 Z" fill="${fs}"/>
${[-150, -136, -122].map((yy) => `<path d="M-96 ${yy} h20" stroke="${fs}" stroke-width="5" stroke-linecap="round"/>`).join('')}
<rect x="110" y="-130" width="70" height="40" rx="6" fill="#c6ced6" stroke="${K}" stroke-width="4"/><rect x="-180" y="-110" width="70" height="40" rx="6" fill="#c6ced6" stroke="${K}" stroke-width="4"/>
<rect x="-30" y="-232" width="60" height="34" rx="8" fill="#c6ced6" stroke="${K}" stroke-width="4"/>
${augen}${mund}
<path d="M-90 -184 q20 -8 50 -6" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/></g></g>`;
}
export function schluessel(s = 1, rot = 0) {
  return `<g transform="rotate(${rot}) scale(${s})"><path d="M-10 0 L-10 140 Q0 150 10 140 L10 0 Z" fill="#c6ced6" stroke="${K}" stroke-width="4"/><path d="M-30 130 C-50 160 -40 200 -14 206 L-14 176 L14 176 L14 206 C40 200 50 160 30 130 Z" fill="#c6ced6" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-4 10 V130" stroke="#fff" stroke-width="4" opacity=".7"/></g>`;
}
export function blockD(x, y, w, h, { zeilen = 12, abstand = 84, oben = 110 } = {}) {
  let s = `<rect x="${x + 10}" y="${y + 14}" width="${w}" height="${h}" rx="18" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fffdf7" stroke="${K}" stroke-width="${KW}"/>`;
  for (let i = 0; i < zeilen; i++) s += `<line x1="${x}" y1="${y + oben + i * abstand}" x2="${x + w}" y2="${y + oben + i * abstand}" stroke="#bcd6ee" stroke-width="3"/>`;
  s += `<line x1="${x + 110}" y1="${y}" x2="${x + 110}" y2="${y + h}" stroke="#f2a7a7" stroke-width="4"/>`;
  for (let xx = x + 60; xx < x + w - 30; xx += 70) s += `<circle cx="${xx}" cy="${y + 4}" r="11" fill="#f3ede4" stroke="${K}" stroke-width="3"/><path d="M${xx} ${y - 22} C${xx - 14} ${y - 22} ${xx - 14} ${y + 6} ${xx} ${y + 6}" fill="none" stroke="#9aa5b4" stroke-width="7"/><path d="M${xx} ${y - 22} C${xx - 14} ${y - 22} ${xx - 14} ${y + 6} ${xx} ${y + 6}" fill="none" stroke="${K}" stroke-width="2"/>`;
  return s;
}
export function handyD(x, y, inhalt, { s = 1, rot = 0, id, versteckt } = {}) {
  const cid = uid('hc');
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-206" y="-400" width="420" height="820" rx="56" fill="#000" opacity=".14" transform="translate(12 16)"/>
<rect x="-210" y="-404" width="420" height="820" rx="56" fill="#3a3f5c" stroke="${K}" stroke-width="${KW}"/><rect x="-200" y="-394" width="400" height="800" rx="48" fill="#4a5070"/>
<clipPath id="${cid}"><rect x="-186" y="-374" width="372" height="760" rx="34"/></clipPath><g clip-path="url(#${cid})"><rect x="-186" y="-374" width="372" height="760" fill="#fff"/>${inhalt}</g>
<rect x="-50" y="-370" width="100" height="22" rx="11" fill="#2d2a3e"/><path d="M-170 -300 L-150 -360" stroke="#fff" stroke-width="10" opacity=".25" stroke-linecap="round"/>
<rect x="210" y="-250" width="10" height="70" rx="4" fill="#3a3f5c" stroke="${K}" stroke-width="3"/></g></g>`;
}
export function algenMann(x, y, s = 1, { id, versteckt } = {}) {
  // Algen-Klecks mit fiesem Grinsen
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 30 C-100 -10 -70 -60 -40 -50 C-30 -90 30 -96 40 -56 C80 -70 106 -20 84 20 C110 40 80 70 50 60 C20 80 -30 80 -50 60 C-90 70 -110 50 -80 30 Z" fill="#5f9e2a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M20 -50 C60 -60 90 -20 74 16 C60 0 40 -30 20 -50 Z" fill="#4c8420"/>
<circle cx="-50" cy="30" r="6" fill="#86bf4a"/><circle cx="50" cy="40" r="5" fill="#86bf4a"/>
<path d="M-40 -30 L-12 -18 M40 -30 L12 -18" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="-24" cy="-6" rx="11" ry="12" fill="#fff" stroke="${K}" stroke-width="3.5"/><ellipse cx="24" cy="-6" rx="11" ry="12" fill="#fff" stroke="${K}" stroke-width="3.5"/><circle cx="-22" cy="-4" r="5.5" fill="${K}"/><circle cx="22" cy="-4" r="5.5" fill="${K}"/>
<path d="M-30 22 Q0 46 30 22 Z" fill="#7a2630" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-20 24 l6 8 l6 -8 M4 26 l6 8 l6 -8" fill="#fff"/></g></g>`;
}
export function baumD(x, y, s = 1, { herbst = false } = {}) {
  const [a, b, c] = herbst ? ['#e8963a', '#d47a26', '#f5b85c'] : ['#5aaa44', '#4a9236', '#7cc45e'];
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="120" ry="20" fill="#000" opacity=".15"/>
<path d="M-26 0 L-18 -200 L-50 -250 M-18 -200 L18 -200 L50 -260 M18 -200 L26 0 Z" fill="#8a5a3a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M8 -190 L14 -4 L24 -4 L18 -196 Z" fill="#6f4529"/>
<path d="M-150 -260 C-180 -320 -130 -380 -80 -370 C-70 -440 40 -450 70 -390 C130 -400 170 -330 140 -270 C170 -220 120 -170 70 -190 C30 -160 -40 -160 -70 -190 C-130 -170 -170 -220 -150 -260 Z" fill="${a}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M40 -380 C100 -380 140 -320 120 -270 C110 -230 80 -210 60 -210 C90 -260 90 -330 40 -380 Z" fill="${b}"/>
<path d="M-100 -320 q20 -30 60 -30 M-40 -400 q30 -16 60 -6" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>
${[[-90, -250], [-20, -300], [60, -260], [10, -220], [-60, -330]].map(([a1, b1]) => `<path d="M${a1} ${b1} q10 -8 20 0" stroke="${K}" stroke-width="2.5" fill="none" opacity=".5"/>`).join('')}</g>`;
}
export function schneeD(n = 30, { r = zufall(31), y1 = 1450 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = f(r() * 1080), y = f(r() * y1), g = f(5 + r() * 7); s += `<g transform="translate(${x} ${y})"><path d="M${-g} 0 H${g} M0 ${-g} V${g} M${-g * 0.7} ${-g * 0.7} L${g * 0.7} ${g * 0.7} M${g * 0.7} ${-g * 0.7} L${-g * 0.7} ${g * 0.7}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`; }
  return s;
}
export function poolWinterD(x, y, w, h) {
  // abgedeckter Pool mit Plane, Pfütze und Schnee
  let s = `<rect x="-46" y="-46" width="${w + 92}" height="${h + 92}" rx="20" fill="#e8dfd0" stroke="${K}" stroke-width="${KW}"/>`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="#2f6f9a" stroke="${K}" stroke-width="${KW}"/>`;
  for (let xx = 60; xx < w; xx += 90) s += `<path d="M${xx} 0 Q${xx + 10} ${h / 2} ${xx} ${h}" stroke="#25587b" stroke-width="5" fill="none"/>`;
  s += `<ellipse cx="${w * 0.4}" cy="${h * 0.55}" rx="${w * 0.22}" ry="${h * 0.18}" fill="#5c7f3a" stroke="#476b16" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) s += blattD(f(w * 0.25 + i * 50), f(h * 0.5 + (i % 2) * 30), i * 50, '#8a6a3a');
  s += `<path d="M-46 -46 Q${w * 0.25} -76 ${w * 0.5} -50 Q${w * 0.75} -80 ${w + 46} -46 L${w + 46} -20 L-46 -20 Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M-46 ${h + 30} Q${w * 0.3} ${h + 10} ${w * 0.6} ${h + 26} Q${w * 0.8} ${h + 8} ${w + 46} ${h + 26} L${w + 46} ${h + 46} L-46 ${h + 46} Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y})">${s}</g>`;
}
export function schalD(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 -40 Q0 -10 62 -40 L66 -18 Q0 14 -66 -18 Z" fill="#e23d4d" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M30 -24 L44 50 L72 46 L56 -30 Z" fill="#e23d4d" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-40 -26 v18 M-10 -18 v20 M20 -20 v18 M44 20 h20" stroke="#fff" stroke-width="5"/><path d="M46 50 l-2 10 M56 48 l0 12 M66 46 l2 10" stroke="#e23d4d" stroke-width="4" stroke-linecap="round"/><path d="M-14 -92 C-22 -140 22 -140 14 -92 Z" fill="#e23d4d" stroke="${K}" stroke-width="4"/><path d="M-30 -92 H30" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M-30 -92 H30" stroke="${K}" stroke-width="2"/><circle cx="0" cy="-140" r="12" fill="#fff" stroke="${K}" stroke-width="3"/></g>`;
}
export function pickupD(x, y, s = 1, { text = 'POOL-PROFI' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="10" rx="300" ry="24" fill="#000" opacity=".15"/>
<path d="M-290 -40 L-290 -140 L-60 -140 L-20 -230 L140 -230 L210 -140 L290 -130 L296 -40 Z" fill="#7b4fd6" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-10 -214 L130 -214 L184 -144 L-36 -144 Z" fill="#bfe4f5" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M60 -214 V-144" stroke="${K}" stroke-width="4"/>
<path d="M-290 -70 H296" stroke="#6440b5" stroke-width="30"/>
<text x="-170" y="-82" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#fff">${text}</text>
<rect x="260" y="-120" width="30" height="20" rx="4" fill="#ffd23f" stroke="${K}" stroke-width="3"/>
${[-190, 180].map((cx) => `<circle cx="${cx}" cy="-30" r="56" fill="#2d2a3e" stroke="${K}" stroke-width="4"/><circle cx="${cx}" cy="-30" r="26" fill="#c6ced6" stroke="${K}" stroke-width="4"/>`).join('')}
<path d="M-270 -160 L-110 -160" stroke="#2f8fd6" stroke-width="20"/><rect x="-250" y="-200" width="70" height="44" rx="6" fill="#fff" stroke="${K}" stroke-width="3.5"/></g>`;
}

// ---------- Mülltonnen-Folge ----------
const TONNE = {
  bio: ['#7a5236', '#5e3e28', '#9a6c4a'], rest: ['#4a4d5c', '#383a46', '#62667a'],
  gelb: ['#f2c230', '#d4a514', '#f8d968'], blau: ['#2f6fd6', '#2356ad', '#5a8fe6'],
};
export function stinkD(x, y, s = 1, { id, versteckt, farbe = '#8fbf3a' } = {}) {
  const w = (dx) => `<path d="M${dx} 0 q-16 -20 0 -40 q16 -20 0 -40 q-16 -20 0 -40" fill="none" stroke="${farbe}" stroke-width="9" stroke-linecap="round" opacity=".85"/><path d="M${dx} 0 q-16 -20 0 -40 q16 -20 0 -40 q-16 -20 0 -40" fill="none" stroke="${K}" stroke-width="2" opacity=".5"/>`;
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">${w(-50)}<g transform="translate(0 -20)">${w(0)}</g>${w(50)}</g></g>`;
}
export function glanzD(x, y, s = 1) {
  const stern = (dx, dy, g) => `<path d="M${dx} ${dy - g} Q${dx + g * 0.2} ${dy - g * 0.2} ${dx + g} ${dy} Q${dx + g * 0.2} ${dy + g * 0.2} ${dx} ${dy + g} Q${dx - g * 0.2} ${dy + g * 0.2} ${dx - g} ${dy} Q${dx - g * 0.2} ${dy - g * 0.2} ${dx} ${dy - g} Z" fill="#fff6c8" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${stern(0, 0, 26)}${stern(46, -40, 16)}${stern(-40, 36, 12)}</g>`;
}
export function tonneD(x, y, s = 1, { art = 'bio', id, offen = false, dreckig = false, gesicht = '', etikett = '', zettel = '', zid, r = zufall(55) } = {}) {
  const [c, cs, cl] = TONNE[art];
  let g = `<ellipse cx="0" cy="4" rx="130" ry="16" fill="#000" opacity=".15"/>`;
  g += `<rect x="-104" y="-372" width="208" height="18" rx="9" fill="${cs}" stroke="${K}" stroke-width="4"/>`;
  if (offen) g += `<path d="M-128 -312 L128 -312 L116 -480 Q0 -494 -116 -480 Z" fill="${cs}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-100 -330 L-92 -462 M100 -330 L92 -462" stroke="${c}" stroke-width="6" opacity=".7"/>`;
  g += `<path d="M-115 -300 L115 -300 L100 -14 Q98 0 84 0 L-84 0 Q-98 0 -100 -14 Z" fill="${c}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>`;
  g += `<path d="M70 -298 L112 -298 L98 -14 Q96 -2 84 -2 L62 -2 Z" fill="${cs}"/>`;
  g += `<path d="M-62 -280 L-56 -24 M-4 -280 L-2 -24 M54 -280 L50 -24" stroke="${cl}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
  g += `<path d="M-90 -286 L-80 -40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".25"/>`;
  g += `<circle cx="96" cy="-14" r="28" fill="#2d2f3e" stroke="${K}" stroke-width="4"/><circle cx="96" cy="-14" r="11" fill="#9aa5b4" stroke="${K}" stroke-width="3"/>`;
  g += `<rect x="-124" y="-316" width="248" height="26" rx="8" fill="${c}" stroke="${K}" stroke-width="${KW}"/><rect x="-30" y="-302" width="60" height="12" rx="5" fill="${cs}" stroke="${K}" stroke-width="3"/>`;
  if (!offen) g += `<path d="M-130 -312 L130 -312 L124 -340 Q0 -356 -124 -340 Z" fill="${c}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-100 -336 Q0 -350 100 -336" stroke="${cl}" stroke-width="5" fill="none" opacity=".8"/>`;
  if (etikett) g += `<rect x="-58" y="-250" width="116" height="62" rx="10" fill="#fff" stroke="${K}" stroke-width="4"/><text x="0" y="-207" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="${c}">${etikett}</text>`;
  if (dreckig) {
    for (let i = 0; i < 6; i++) { const px = f(-80 + r() * 150), py = f(-280 + r() * 240); g += `<path d="M${px} ${py} q14 -12 30 -2 q10 14 -6 22 q-20 6 -24 -20 Z" fill="#5a4a1e" opacity=".75"/>`; }
    g += `<path d="M-60 -300 q4 30 -2 44 q-6 -10 -4 -44 M30 -300 q6 24 0 36 q-6 -8 -4 -36" fill="#6b5a22" stroke="${K}" stroke-width="2.5"/>`;
  }
  if (gesicht === 'eklig') g += `<path d="M-56 -166 l26 10 M56 -166 l-26 10" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M-50 -140 q10 -14 20 0 M30 -140 q10 -14 20 0" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-34 -96 q8 -12 17 0 q8 12 17 0 q8 -12 17 0 q8 12 17 0" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-6 -92 q6 26 18 14" fill="#ff8f8f" stroke="${K}" stroke-width="3.5"/>`;
  if (gesicht === 'froh') g += `<ellipse cx="-36" cy="-150" rx="17" ry="20" fill="#fff" stroke="${K}" stroke-width="4"/><ellipse cx="36" cy="-150" rx="17" ry="20" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="-33" cy="-146" r="9" fill="${K}"/><circle cx="39" cy="-146" r="9" fill="${K}"/><circle cx="-30" cy="-150" r="3" fill="#fff"/><circle cx="42" cy="-150" r="3" fill="#fff"/><path d="M-36 -108 Q0 -70 36 -108 Z" fill="#7a2630" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-32 -106 H32" stroke="#fff" stroke-width="5"/>`;
  if (zettel) g += `<g${zid ? ` id="${zid}"` : ''}${zid ? ' style="visibility:hidden"' : ''}><g transform="rotate(-4)">${zettelInnen(0, -180, zettel, 0.8)}</g></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g${id ? ` id="${id}"` : ''}>${g}</g></g>`;
}
function zettelInnen(x, y, text, s = 1) {
  const [z1, z2] = text.split('|');
  let tabs = '';
  for (let i = 0; i < 6; i++) tabs += `<rect x="${-84 + i * 28}" y="44" width="24" height="46" fill="#fff" stroke="${K}" stroke-width="2.5"/><path d="M${-72 + i * 28} 50 v34" stroke="#7b4fd6" stroke-width="3"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-96" y="-90" width="192" height="134" rx="4" fill="#fff" stroke="${K}" stroke-width="4"/>${tabs}<rect x="-30" y="-104" width="60" height="24" fill="#f6e6a6" opacity=".9" stroke="${K}" stroke-width="2"/>
<text x="0" y="-44" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="${K}">${z1 || ''}</text><text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#e0531a">${z2 || ''}</text></g>`;
}
export function zettelD(x, y, text, { s = 1, rot = 0, id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot})">${zettelInnen(0, 0, text, s)}</g></g>`;
}
export function madeD(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="8" fill="#f4ead2" stroke="${K}" stroke-width="2.5"/><path d="M-8 -7 v14 M0 -8 v16 M8 -7 v14" stroke="#cbbf9e" stroke-width="2"/><circle cx="15" cy="0" r="2.5" fill="${K}"/></g>`;
}
export function fischD(x, y, s = 1, rot = 0) {
  let rippen = '';
  for (let i = 0; i < 6; i++) rippen += `<path d="M${-60 + i * 20} 0 q6 -22 -4 -34 M${-60 + i * 20} 0 q6 22 -4 34" fill="none" stroke="#efe9dc" stroke-width="7" stroke-linecap="round"/><path d="M${-60 + i * 20} 0 q6 -22 -4 -34 M${-60 + i * 20} 0 q6 22 -4 34" fill="none" stroke="${K}" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-110 0 L-140 -30 L-134 0 L-140 30 Z" fill="#efe9dc" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-112 0 H60" stroke="#efe9dc" stroke-width="10" stroke-linecap="round"/><path d="M-112 0 H60" stroke="${K}" stroke-width="2.5"/>${rippen}
<path d="M50 -34 C90 -40 120 -10 124 0 C120 10 90 40 50 34 Q60 0 50 -34 Z" fill="#c9d3c0" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M78 -12 l12 12 M90 -12 l-12 12" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M104 8 q8 4 14 0" stroke="${K}" stroke-width="3" fill="none"/></g>`;
}
export function bananeD(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-10 -10 C-60 -20 -90 10 -100 40 C-70 20 -40 10 -10 10 Z M10 -10 C60 -20 90 10 100 40 C70 20 40 10 10 10 Z M-12 -6 C-20 40 -10 80 10 100 C10 70 6 30 12 -6 Z" fill="#d8b23a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-60 0 l6 4 M60 2 l-6 4 M0 50 l4 6" stroke="#6b4a18" stroke-width="5" stroke-linecap="round"/><rect x="-14" y="-24" width="28" height="22" rx="5" fill="#6b4a18" stroke="${K}" stroke-width="3"/></g>`;
}
export function eischaleD(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-34 0 C-34 -40 34 -40 34 0 L24 -8 L14 2 L4 -8 L-6 2 L-16 -8 L-26 2 Z" fill="#fbf5ea" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-20 -22 q8 -8 18 -8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
export function tonneInnenD(x, y, w, h, { r = zufall(77), madenId } = {}) {
  const gid = `ti${x}${y}`;
  let s = `<defs><radialGradient id="${gid}" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="#5b4426"/><stop offset=".7" stop-color="#3a2a1a"/><stop offset="1" stop-color="#221810"/></radialGradient></defs>`;
  s += `<rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" rx="50" fill="#7a5236" stroke="${K}" stroke-width="${KW}"/><rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" rx="50" fill="none" stroke="#9a6c4a" stroke-width="10" opacity=".6"/>`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" rx="30" fill="url(#${gid})" stroke="${K}" stroke-width="${KW}"/>`;
  for (let i = 0; i < 9; i++) { const cx = 60 + r() * (w - 120), cy = 60 + r() * (h - 120), rx = 50 + r() * 80, ry = 24 + r() * 26; s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${r() < 0.5 ? '#6b5a22' : '#4f6b22'}" opacity=".85"/>`; }
  s += bananeD(f(w * 0.25), f(h * 0.3), 1.1, 20) + eischaleD(f(w * 0.75), f(h * 0.25), 1.1, -20) + eischaleD(f(w * 0.82), f(h * 0.7), 0.9, 160) + `<path d="M${f(w * 0.1)} ${f(h * 0.72)} l90 -20 l20 60 l-80 24 Z" fill="#e9dcc0" stroke="${K}" stroke-width="3.5"/>` + fischD(f(w * 0.55), f(h * 0.62), 1.15, -12);
  let m = '';
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); const cx = w * 0.45 + Math.cos(a) * d * w * 0.38, cy = h * 0.5 + Math.sin(a) * d * h * 0.36; m += madeD(f(cx), f(cy), f(r() * 360), f(0.9 + r() * 0.5)); }
  s += `<g${madenId ? ` id="${madenId}"` : ''}>${m}</g>`;
  s += `<rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="24" fill="none" stroke="#000" stroke-width="30" opacity=".25"/>`;
  return `<g transform="translate(${x} ${y})">${s}</g>`;
}
export function hochdruckD(x, y, s = 1, rot = 0, { spritz = true, id } = {}) {
  let tropfen = '';
  for (let i = 0; i < 10; i++) tropfen += `<circle cx="${-20 + (i % 5) * 10}" cy="${-560 - i * 14}" r="${4 + (i % 3) * 2}" fill="#bfe8ff" stroke="${K}" stroke-width="2"/>`;
  const strahl = spritz ? `<g${id ? ` id="${id}"` : ''}><path d="M0 -440 L-70 -640 Q0 -660 70 -640 Z" fill="#bfe8ff" opacity=".75" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M0 -440 L-30 -630 M0 -440 L30 -630" stroke="#fff" stroke-width="6" opacity=".9"/>${tropfen}</g>` : '';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${strahl}<rect x="-8" y="-440" width="16" height="300" rx="6" fill="#c6ced6" stroke="${K}" stroke-width="4"/><rect x="-12" y="-450" width="24" height="24" rx="4" fill="#2d2f3e" stroke="${K}" stroke-width="3"/>
<path d="M-30 -140 L30 -140 L34 -40 Q0 -28 -34 -40 Z" fill="#ffd23f" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M14 -136 L18 -42 L32 -44 L30 -136 Z" fill="#e5b40f"/><path d="M-30 -60 L-60 -10 L-36 0 L-12 -44 Z" fill="#2d2f3e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -40 q-10 30 -40 60" fill="none" stroke="#2d2f3e" stroke-width="10"/></g>`;
}
export function buersteD(x, y, s = 1, rot = 0) {
  let b = '';
  for (let i = 0; i < 9; i++) b += `<path d="M${-48 + i * 12} 30 V60" stroke="#e0531a" stroke-width="6" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-12" y="-170" width="24" height="170" rx="10" fill="#c88b55" stroke="${K}" stroke-width="4"/><path d="M-4 -160 V-10" stroke="#e0b07c" stroke-width="5"/><rect x="-60" y="0" width="120" height="34" rx="10" fill="#c88b55" stroke="${K}" stroke-width="4"/>${b}</g>`;
}
export function sprayD(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="56" ry="10" fill="#000" opacity=".15"/><path d="M-46 0 L-50 -170 Q-48 -196 -20 -200 L20 -200 Q48 -196 50 -170 L46 0 Z" fill="#fff8d6" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M26 -196 Q46 -190 46 -170 L42 -4 L28 -4 Z" fill="#ece2b4"/>
<rect x="-24" y="-250" width="48" height="52" rx="6" fill="#2bb3a3" stroke="${K}" stroke-width="4"/><path d="M-24 -246 L-64 -262 L-64 -236 L-24 -228" fill="#2bb3a3" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M10 -198 q20 30 12 60" stroke="#2bb3a3" stroke-width="8" fill="none"/>
<ellipse cx="0" cy="-100" rx="30" ry="22" fill="#ffd23f" stroke="${K}" stroke-width="4"/><path d="M-30 -100 q-10 -4 -12 -12 M30 -100 q10 4 12 12" stroke="${K}" stroke-width="3" fill="#ffd23f"/><path d="M0 -122 q8 -12 20 -10" stroke="#4fae3a" stroke-width="6" fill="none" stroke-linecap="round"/><text x="0" y="-46" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="${K}">ZITRONE</text></g>`;
}
export function muellwagenD(x, y, s = 1, { id } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g${id ? ` id="${id}"` : ''}><ellipse cx="0" cy="10" rx="380" ry="26" fill="#000" opacity=".15"/>
<path d="M-380 -40 L-380 -300 Q-380 -330 -350 -330 L130 -330 L130 -40 Z" fill="#f2792b" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M90 -326 L126 -326 L126 -44 L90 -44 Z" fill="#d4611c"/>
${[-300, -200, -100, 0].map((xx) => `<path d="M${xx} -320 V-60" stroke="#d4611c" stroke-width="10"/>`).join('')}
<path d="M-380 -120 H130" stroke="#fff" stroke-width="22"/><path d="M-380 -120 H130" stroke="#7b4fd6" stroke-width="8"/>
<path d="M130 -40 L130 -260 L250 -260 Q300 -260 320 -200 L340 -130 L340 -40 Z" fill="#f2792b" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M150 -240 L245 -240 Q280 -238 296 -196 L308 -160 L150 -160 Z" fill="#bfe4f5" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="200" cy="-200" rx="17" ry="20" fill="#fff" stroke="${K}" stroke-width="4"/><ellipse cx="256" cy="-200" rx="17" ry="20" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="206" cy="-196" r="9" fill="${K}"/><circle cx="262" cy="-196" r="9" fill="${K}"/><circle cx="209" cy="-200" r="3" fill="#fff"/><circle cx="265" cy="-200" r="3" fill="#fff"/>
<path d="M240 -120 Q290 -84 330 -120" fill="#7a2630" stroke="${K}" stroke-width="4.5"/><path d="M244 -118 H326" stroke="#fff" stroke-width="5"/>
<rect x="320" y="-150" width="26" height="20" rx="4" fill="#ffd23f" stroke="${K}" stroke-width="3"/><rect x="150" y="-300" width="80" height="40" rx="6" fill="#ffd23f" stroke="${K}" stroke-width="3.5"/>
<rect x="-410" y="-200" width="40" height="160" rx="6" fill="#9aa5b4" stroke="${K}" stroke-width="4"/>
${[-280, -120, 240].map((cx) => `<circle cx="${cx}" cy="-30" r="56" fill="#2d2a3e" stroke="${K}" stroke-width="4"/><circle cx="${cx}" cy="-30" r="24" fill="#c6ced6" stroke="${K}" stroke-width="4"/>`).join('')}</g></g>`;
}
export function gullyD(x, y, s = 1) {
  let st = '';
  for (let i = 0; i < 7; i++) st += `<rect x="${-80 + i * 24}" y="-40" width="12" height="80" rx="4" fill="#2d2f3e"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-100" y="-56" width="200" height="112" rx="10" fill="#6b6f7e" stroke="${K}" stroke-width="${KW}"/><rect x="-86" y="-44" width="172" height="88" rx="6" fill="#4a4d5c"/>${st}</g>`;
}
export function anhaengerD(x, y, s = 1, { text = 'TONNE BLITZBLANK' } = {}) {
  let gitter = '';
  for (let i = 0; i < 6; i++) gitter += `<path d="M${-170 + i * 68} -330 V-110" stroke="#9aa5b4" stroke-width="7"/>`;
  for (let j = 0; j < 4; j++) gitter += `<path d="M-180 ${-310 + j * 60} H180" stroke="#9aa5b4" stroke-width="7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="10" rx="300" ry="22" fill="#000" opacity=".15"/>
<path d="M200 -70 L330 -50" stroke="#2d2f3e" stroke-width="16" stroke-linecap="round"/><circle cx="336" cy="-50" r="14" fill="#2d2f3e"/>
<rect x="-220" y="-110" width="440" height="70" rx="10" fill="#7b4fd6" stroke="${K}" stroke-width="${KW}"/><text x="0" y="-62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#fff">${text}</text>
<rect x="-180" y="-340" width="360" height="232" rx="14" fill="#eaf5fb" stroke="${K}" stroke-width="${KW}"/><rect x="-180" y="-240" width="360" height="130" fill="#7a6a3a" opacity=".55"/><path d="M-180 -240 q90 -14 180 0 t180 0" fill="none" stroke="#5a4a1e" stroke-width="4"/>${gitter}
<rect x="-180" y="-340" width="360" height="232" rx="14" fill="none" stroke="${K}" stroke-width="${KW}"/><rect x="-40" y="-366" width="80" height="30" rx="8" fill="#2d2f3e" stroke="${K}" stroke-width="3.5"/>
<rect x="110" y="-300" width="60" height="40" rx="6" fill="#fff" stroke="${K}" stroke-width="3"/><text x="140" y="-272" text-anchor="middle" font-family="Inter" font-weight="900" font-size="18" fill="${K}">1000 L</text>
${[-110, 110].map((cx) => `<circle cx="${cx}" cy="-30" r="44" fill="#2d2a3e" stroke="${K}" stroke-width="4"/><circle cx="${cx}" cy="-30" r="18" fill="#c6ced6" stroke="${K}" stroke-width="4"/>`).join('')}</g>`;
}
export function klemmbrettD(s = 1, rot = 0) {
  return `<g transform="rotate(${rot}) scale(${s})"><rect x="-60" y="-10" width="120" height="160" rx="8" fill="#b37645" stroke="${K}" stroke-width="4"/><rect x="-48" y="6" width="96" height="132" fill="#fff" stroke="${K}" stroke-width="2.5"/><rect x="-24" y="-20" width="48" height="22" rx="5" fill="#c6ced6" stroke="${K}" stroke-width="3"/>${[30, 52, 74, 96].map((yy) => `<path d="M-36 ${yy} H36" stroke="#9aa5b4" stroke-width="5"/>`).join('')}<path d="M-30 116 l10 10 l22 -22" stroke="#e23d4d" stroke-width="6" fill="none"/></g>`;
}
export function strasseD(y0, { r = zufall(66) } = {}) {
  // Gehweg (Platten), Bordstein, Fahrbahn mit Mittelstreifen bis 1450
  let s = `<rect x="0" y="${y0}" width="1080" height="160" fill="#d9d4cc"/>`;
  for (let xx = 0; xx < 1080; xx += 90) s += `<line x1="${xx}" y1="${y0}" x2="${xx}" y2="${y0 + 160}" stroke="#bfb8ad" stroke-width="3"/>`;
  s += `<line x1="0" y1="${y0 + 80}" x2="1080" y2="${y0 + 80}" stroke="#bfb8ad" stroke-width="3"/>`;
  s += `<rect x="0" y="${y0 + 160}" width="1080" height="26" fill="#a9a39a" stroke="${K}" stroke-width="4"/>`;
  s += `<rect x="0" y="${y0 + 186}" width="1080" height="${1450 - y0 - 186}" fill="#6b6f7e"/>`;
  for (let xx = 20; xx < 1080; xx += 180) s += `<rect x="${xx}" y="${y0 + 186 + (1450 - y0 - 186) / 2 - 8}" width="100" height="16" rx="4" fill="#f4f1ea"/>`;
  for (let i = 0; i < 30; i++) s += `<circle cx="${f(r() * 1080)}" cy="${f(y0 + 200 + r() * (1450 - y0 - 210))}" r="${f(2 + r() * 3)}" fill="#5b5f6c"/>`;
  return s;
}

// ---------- Winter (Folge 3) ----------
export function schneeDecke(y0, { y1 = 1450, r = zufall(41) } = {}) {
  // Schneebedeckter Boden mit welliger Kante, blauen Schatten und Glitzer
  let d = `M0 ${y0 + 10}`;
  for (let x = 0; x <= 1080; x += 90) d += ` Q${x + 45} ${f(y0 - 14 + r() * 12)} ${x + 90} ${f(y0 + 6 + r() * 10)}`;
  let s = `<path d="${d} L1080 ${y1} L0 ${y1} Z" fill="#f6f9fc" stroke="${K}" stroke-width="4"/>`;
  for (let i = 0; i < 14; i++) { const x = f(r() * 1000), y = f(y0 + 40 + r() * (y1 - y0 - 60)); s += `<path d="M${x} ${y} q60 -14 120 0" stroke="#d3e2ef" stroke-width="8" fill="none" stroke-linecap="round"/>`; }
  for (let i = 0; i < 18; i++) s += `<circle cx="${f(r() * 1080)}" cy="${f(y0 + 20 + r() * (y1 - y0 - 30))}" r="3" fill="#bcd7ee"/>`;
  return s;
}
export function schneeHaufen(x, y, w = 300, h = 120) {
  return `<g transform="translate(${x} ${y})"><path d="M${-w / 2} 0 C${-w / 2 + 10} ${-h * 0.7} ${-w / 4} ${-h} 0 ${-h * 0.9} C${w / 5} ${-h * 1.05} ${w / 2 - 10} ${-h * 0.6} ${w / 2} 0 Z" fill="#fff" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M${w / 8} ${-h * 0.8} C${w / 3} ${-h * 0.7} ${w / 2 - 20} ${-h * 0.4} ${w / 2 - 10} -6 L${w / 6} -6 Z" fill="#dbe8f3"/></g>`;
}
export function schneeschieberD(x, y, s = 1, rot = 0, { id, versteckt, schnee = false, spinnen = false } = {}) {
  // Ursprung = Unterkante Schaufelblatt
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-9" y="-470" width="18" height="400" rx="6" fill="#c08a55" stroke="${K}" stroke-width="4"/><path d="M3 -460 V-80" stroke="#9c6b3c" stroke-width="5"/>
<rect x="-46" y="-500" width="92" height="30" rx="14" fill="#2d2a3e" stroke="${K}" stroke-width="4"/>
<path d="M-110 0 L110 0 L96 -92 Q0 -104 -96 -92 Z" fill="#f08a24" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M40 -96 L100 -94 L110 0 L60 0 Z" fill="#cf6e12"/>
<path d="M-24 -92 L-10 -70 H10 L24 -92" fill="#2d2a3e" stroke="${K}" stroke-width="3.5"/><path d="M-104 -8 H104" stroke="#9aa5b4" stroke-width="8"/>
${schnee ? `<path d="M-96 -92 C-60 -140 40 -150 96 -92 Z" fill="#fff" stroke="${K}" stroke-width="4"/>` : ''}
${spinnen ? `<path d="M-40 -300 L40 -230 M-40 -230 L40 -300 M0 -310 V-220 M-46 -265 H46" stroke="#9aa5b4" stroke-width="2"/><circle cx="20" cy="-200" r="7" fill="${K}"/><path d="M20 -207 V-240" stroke="${K}" stroke-width="1.5"/>` : ''}
</g></g>`;
}
export function schneefraeseD(x, y, s = 1, { id, versteckt, wurf = true } = {}) {
  // Ursprung = Boden-Mitte, Auswurf nach rechts oben
  let w = '';
  if (wurf) for (let i = 0; i < 22; i++) { const t = i / 21; w += `<circle cx="${f(60 + t * 420)}" cy="${f(-330 - Math.sin(t * Math.PI) * 220 + t * 260)}" r="${f(10 + (i % 3) * 6)}" fill="#fff" stroke="#bcd7ee" stroke-width="3"/>`; }
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="6" rx="230" ry="20" fill="#000" opacity=".15"/>
<path d="M-120 -170 L-300 -420" stroke="#2d2a3e" stroke-width="16" stroke-linecap="round"/><path d="M-60 -170 L-240 -420" stroke="#2d2a3e" stroke-width="16" stroke-linecap="round"/><rect x="-330" y="-440" width="120" height="24" rx="10" fill="#2d2a3e"/>
<rect x="-150" y="-230" width="240" height="160" rx="22" fill="#e23d4d" stroke="${K}" stroke-width="${KW}"/><rect x="40" y="-226" width="46" height="152" rx="16" fill="#c22c3b"/>
<rect x="-120" y="-210" width="110" height="50" rx="8" fill="#2d2a3e"/><text x="-65" y="-176" text-anchor="middle" font-family="Inter" font-weight="900" font-size="26" fill="#fff">KIM</text>
<path d="M60 -230 L80 -330 L150 -340 L140 -300 L110 -300 L100 -220 Z" fill="#c22c3b" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M80 -90 H220 V-10 Q220 10 200 10 H80 Z" fill="#9aa5b4" stroke="${K}" stroke-width="${KW}"/><path d="M100 -70 L200 -20 M100 -20 L200 -70" stroke="${K}" stroke-width="5"/>
${[-110, 10].map((cx) => `<circle cx="${cx}" cy="-30" r="38" fill="#2d2a3e" stroke="${K}" stroke-width="4"/><circle cx="${cx}" cy="-30" r="14" fill="#c6ced6"/>`).join('')}
${w}</g></g>`;
}
export function weckerD(x, y, s = 1, { text = '5:00', id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">
<path d="M-90 120 L-120 170 M90 120 L120 170" stroke="${K}" stroke-width="14" stroke-linecap="round"/>
<circle cx="-110" cy="-130" r="56" fill="#ffc83d" stroke="${K}" stroke-width="${KW}"/><circle cx="110" cy="-130" r="56" fill="#ffc83d" stroke="${K}" stroke-width="${KW}"/><path d="M-60 -190 L60 -190" stroke="${K}" stroke-width="10" stroke-linecap="round"/><rect x="-10" y="-210" width="20" height="30" fill="${K}"/>
<circle cx="0" cy="0" r="150" fill="#e23d4d" stroke="${K}" stroke-width="${KW}"/><circle cx="0" cy="0" r="118" fill="#fffdf7" stroke="${K}" stroke-width="4"/>
${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = i * Math.PI / 6; return `<line x1="${f(Math.sin(a) * 100)}" y1="${f(-Math.cos(a) * 100)}" x2="${f(Math.sin(a) * 110)}" y2="${f(-Math.cos(a) * 110)}" stroke="${K}" stroke-width="5"/>`; }).join('')}
<line x1="0" y1="0" x2="0" y2="-84" stroke="${K}" stroke-width="7" stroke-linecap="round"/><line x1="0" y1="0" x2="-58" y2="34" stroke="${K}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="0" r="9" fill="${K}"/>
<rect x="-70" y="30" width="140" height="54" rx="10" fill="${K}"/><text x="0" y="72" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#ffc83d">${text}</text>
<path d="M-196 -170 l-40 -20 M-200 -120 l-46 0 M196 -170 l40 -20 M200 -120 l46 0" stroke="${K}" stroke-width="8" stroke-linecap="round"/></g></g>`;
}
export function sackD(x, y, s = 1, text = 'SALZ', { farbe = '#ffffff', schrift = '#2f6fb3', rot = 0, id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-90 -170 Q-100 -200 -70 -210 L70 -210 Q100 -200 90 -170 L104 -10 Q100 10 80 10 L-80 10 Q-100 10 -104 -10 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M50 -200 L84 -170 L96 -10 L60 6 Z" fill="#000" opacity=".08"/><path d="M-70 -210 L-60 -186 L-40 -210 L-20 -186 L0 -210 L20 -186 L40 -210 L60 -186 L70 -210" fill="none" stroke="${K}" stroke-width="3.5"/>
<rect x="-76" y="-130" width="152" height="70" rx="10" fill="${schrift}" stroke="${K}" stroke-width="4"/><text x="0" y="-82" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${text.length > 5 ? 32 : 38}" fill="#fff">${text}</text></g></g>`;
}
export function vertragD(x, y, s = 1, { titel = 'VERTRAG', zeilen = [], id, versteckt, rot = 0 } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-250" y="-320" width="500" height="640" rx="14" fill="#000" opacity=".12" transform="translate(10 14)"/><rect x="-250" y="-320" width="500" height="640" rx="14" fill="#fffdf7" stroke="${K}" stroke-width="${KW}"/>
<text x="0" y="-240" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="${K}">${titel}</text><path d="M-200 -214 H200" stroke="#e0531a" stroke-width="6"/>
${zeilen.map((z, i) => `<text x="0" y="${-140 + i * 80}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${i === 0 ? 54 : 34}" fill="${i === 0 ? '#1f9d55' : '#5b544c'}">${z}</text>`).join('')}
${[0, 1, 2].map((i) => `<path d="M-190 ${80 + i * 40} H190" stroke="#d6cfc3" stroke-width="6"/>`).join('')}
<path d="M-190 260 H40" stroke="${K}" stroke-width="3"/><path d="M-170 250 c20 -50 30 10 50 -20 s20 -30 40 0 s30 10 60 -20" fill="none" stroke="#2f6fb3" stroke-width="6" stroke-linecap="round"/></g></g>`;
}
export function eisD(x, y, s = 1, { id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="170" ry="34" fill="#bfe6fb" stroke="${K}" stroke-width="4"/><path d="M-110 -8 q40 -12 80 -4 M30 6 q40 -10 70 0" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g></g>`;
}

// ---------- Lichterketten (Folge 4) ----------
const LICHTFARBEN = ['#ffd23f', '#e23d4d', '#4cc2ea', '#5fd068', '#ff9f3a'];
export function lichterD(punkte, { an = true, dunkelAb = 2, abstand = 38, durchhang = 18, s = 1, id, versteckt, glow = true } = {}) {
  // Kabel durch die Punkte mit leichtem Durchhang, Lämpchen in festem Abstand.
  // dunkelAb: Anteil (0–1), ab dem die Lämpchen aus sind (für „halbe Kette dunkel“); 2 = alle an
  let kabel = '', lampen = '', n = 0, gesamt = 0;
  const seg = [];
  for (let i = 0; i < punkte.length - 1; i++) { const [x1, y1] = punkte[i], [x2, y2] = punkte[i + 1]; const l = Math.hypot(x2 - x1, y2 - y1); seg.push([x1, y1, x2, y2, l]); gesamt += l; }
  let gelaufen = 0;
  for (const [x1, y1, x2, y2, l] of seg) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + durchhang;
    kabel += `M${x1} ${y1} Q${f(mx)} ${f(my + durchhang)} ${x2} ${y2} `;
    const k = Math.max(1, Math.round(l / abstand));
    for (let j = 0; j < k; j++) {
      const t = (j + 0.5) / k;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + durchhang) + t * t * y2;
      const leuchtet = an && (gelaufen + t * l) / gesamt < dunkelAb;
      const c = LICHTFARBEN[n++ % LICHTFARBEN.length];
      lampen += `${leuchtet && glow ? `<circle cx="${f(x)}" cy="${f(y + 12 * s)}" r="${f(22 * s)}" fill="${c}" opacity=".35"/>` : ''}<rect x="${f(x - 5 * s)}" y="${f(y - 2 * s)}" width="${f(10 * s)}" height="${f(8 * s)}" fill="#2d6b3a"/><ellipse cx="${f(x)}" cy="${f(y + 12 * s)}" rx="${f(8 * s)}" ry="${f(12 * s)}" fill="${leuchtet ? c : '#8a8f9c'}" stroke="${K}" stroke-width="${f(2.5 * s)}"/>${leuchtet ? `<ellipse cx="${f(x - 3 * s)}" cy="${f(y + 7 * s)}" rx="${f(2.5 * s)}" ry="${f(4 * s)}" fill="#fff" opacity=".8"/>` : ''}`;
    }
    gelaufen += l;
  }
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><path d="${kabel}" fill="none" stroke="#2d6b3a" stroke-width="${f(4 * s)}"/>${lampen}</g>`;
}
export function leiterD(x, y, h = 500, { rot = 0, breite = 110 } = {}) {
  // Ursprung = Fußmitte
  let s = `<rect x="${-breite / 2 - 10}" y="${-h}" width="18" height="${h}" rx="5" fill="#c6ced6" stroke="${K}" stroke-width="4"/><rect x="${breite / 2 - 8}" y="${-h}" width="18" height="${h}" rx="5" fill="#c6ced6" stroke="${K}" stroke-width="4"/>`;
  for (let yy = -40; yy > -h + 20; yy -= 64) s += `<rect x="${-breite / 2}" y="${yy - 7}" width="${breite}" height="14" rx="4" fill="#9aa5b4" stroke="${K}" stroke-width="3.5"/>`;
  s += `<rect x="${-breite / 2 - 14}" y="-10" width="26" height="12" rx="4" fill="#2d2a3e"/><rect x="${breite / 2 - 12}" y="-10" width="26" height="12" rx="4" fill="#2d2a3e"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}
export function knotenD(x, y, s = 1, { id, versteckt } = {}) {
  // Kabelsalat mit Gesicht
  const r = zufall(91);
  let d = 'M-150 20';
  for (let i = 0; i < 26; i++) d += ` Q${f(-160 + r() * 320)} ${f(-120 + r() * 240)} ${f(-150 + r() * 300)} ${f(-110 + r() * 220)}`;
  let lampen = '';
  for (let i = 0; i < 16; i++) { const lx = f(-140 + r() * 280), ly = f(-100 + r() * 200); lampen += `<ellipse cx="${lx}" cy="${ly}" rx="7" ry="10" fill="${LICHTFARBEN[i % 5]}" stroke="${K}" stroke-width="2.5"/>`; }
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">
<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3f8a4e" stroke-width="8" stroke-linecap="round"/>${lampen}
<ellipse cx="-34" cy="-10" rx="22" ry="25" fill="#fff" stroke="${K}" stroke-width="4"/><ellipse cx="34" cy="-10" rx="22" ry="25" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="-28" cy="-4" r="10" fill="${K}"/><circle cx="28" cy="-4" r="10" fill="${K}"/>
<path d="M-60 -48 L-14 -34 M60 -48 L14 -34" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M-30 46 Q0 26 30 46" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g></g>`;
}
export function pruefD(x, y, s = 1, { id, versteckt, rot = 0 } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-70" y="-150" width="140" height="300" rx="34" fill="#ffc83d" stroke="${K}" stroke-width="${KW}"/><rect x="30" y="-146" width="36" height="290" rx="18" fill="#e0a21a"/>
<rect x="-48" y="-118" width="96" height="70" rx="10" fill="#2d2a3e"/><text x="0" y="-70" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#5fd068">OK</text>
<circle cx="0" cy="10" r="30" fill="#e23d4d" stroke="${K}" stroke-width="4"/><circle cx="-8" cy="2" r="8" fill="#fff" opacity=".6"/>
<path d="M0 150 L0 230" stroke="${K}" stroke-width="10"/><path d="M0 230 L-14 260 M0 230 L14 260" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g></g>`;
}
export function steckdoseD(x, y, s = 1, { id, versteckt, funken = false } = {}) {
  const fk = funken ? [[-90, -70], [90, -80], [-100, 40], [100, 30], [0, -120]].map(([a, b]) => `<path d="M${a * 0.5} ${b * 0.5} L${a} ${b}" stroke="#ffc83d" stroke-width="9" stroke-linecap="round"/><path d="M${a * 0.5} ${b * 0.5} L${a} ${b}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('') : '';
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">${fk}
<rect x="-70" y="-70" width="140" height="140" rx="18" fill="#9aa5b4" stroke="${K}" stroke-width="${KW}"/><rect x="-54" y="-54" width="108" height="108" rx="54" fill="#eef1f4" stroke="${K}" stroke-width="4"/>
<circle cx="-18" cy="0" r="8" fill="${K}"/><circle cx="18" cy="0" r="8" fill="${K}"/><path d="M-70 -70 Q0 -100 70 -70" fill="#6f7a88" stroke="${K}" stroke-width="4"/></g></g>`;
}
export function kisteD(x, y, s = 1, text = '', { id, versteckt } = {}) {
  return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}><g transform="translate(${x} ${y}) scale(${s})">
<rect x="-110" y="-150" width="220" height="150" rx="8" fill="#d9a76a" stroke="${K}" stroke-width="${KW}"/><rect x="50" y="-146" width="56" height="142" fill="#c08a55"/><path d="M-110 -150 L-90 -176 H90 L110 -150" fill="#e6bb85" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><rect x="-14" y="-150" width="28" height="60" fill="#c9b27a" stroke="${K}" stroke-width="2"/>
${text ? `<rect x="-86" y="-84" width="172" height="54" rx="6" fill="#fff" stroke="${K}" stroke-width="3"/><text x="0" y="-46" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${text.length > 7 ? 24 : 30}" fill="${K}">${text}</text>` : ''}</g></g>`;
}
export function ladenD(x, y, { breite = 440, hoehe = 420, name = 'BÄCKEREI', farbe = '#f4d6a8', markise = '#e23d4d', nacht = false, id } = {}) {
  // x = Mitte, y = Boden
  const l = -breite / 2;
  let st = '';
  for (let i = 0; i < 8; i++) st += `<path d="M${l + i * breite / 8} ${-hoehe + 150} h${breite / 8} v44 q${-breite / 16} 20 ${-breite / 8} 0 Z" fill="${i % 2 ? '#fff' : markise}" stroke="${K}" stroke-width="3.5"/>`;
  return `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})"><rect x="${l}" y="${-hoehe}" width="${breite}" height="${hoehe}" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<rect x="${l + 30}" y="${-hoehe + 40}" width="${breite - 60}" height="80" rx="10" fill="#2d2a3e" stroke="${K}" stroke-width="4"/><text x="0" y="${-hoehe + 96}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${name.length > 8 ? 40 : 48}" fill="#ffc83d">${name}</text>${st}
<rect x="${l + 30}" y="${-hoehe + 220}" width="${breite * 0.5}" height="${hoehe - 220}" fill="${nacht ? '#ffe28a' : '#bfe4f5'}" stroke="${K}" stroke-width="${KW}"/><rect x="${-l - 130}" y="${-hoehe + 220}" width="100" height="${hoehe - 220}" fill="#7a5236" stroke="${K}" stroke-width="${KW}"/></g>`;
}

// ---------- Eiskratz-Folge (Winter, Auto) ----------
const gid = (id, versteckt) => `${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}`;

// Frost-Textur in einem Rechteck: Kristalle und Eisblumen
function frost(x, y, w, h, { r = zufall(5), n = 40 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const cx = f(x + r() * w), cy = f(y + r() * h), g = f(6 + r() * 18);
    s += `<path d="M${cx - g} ${cy} H${cx + g} M${cx} ${cy - g} V${cy + g} M${f(cx - g * 0.7)} ${f(cy - g * 0.7)} L${f(cx + g * 0.7)} ${f(cy + g * 0.7)} M${f(cx + g * 0.7)} ${f(cy - g * 0.7)} L${f(cx - g * 0.7)} ${f(cy + g * 0.7)}" stroke="#ffffff" stroke-width="${f(2 + r() * 2)}" stroke-linecap="round" opacity="${f(0.6 + r() * 0.4)}"/>`;
  }
  for (let i = 0; i < n / 3; i++) {
    const cx = f(x + r() * w), cy = f(y + r() * h);
    s += `<path d="M${cx} ${cy} q${f(20 + r() * 30)} ${f(-10 - r() * 20)} ${f(50 + r() * 40)} ${f(-5 + r() * 10)} M${cx + 20} ${cy - 8} q6 -16 18 -22 M${cx + 40} ${cy - 10} q10 8 22 6" stroke="#eaf6ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  return s;
}
function karo(x, y, w, h, { a = '#c0392b', b = '#7f1d1d' } = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>`;
  for (let xx = x + 20; xx < x + w; xx += 70) s += `<rect x="${xx}" y="${y}" width="22" height="${h}" fill="${b}" opacity=".55"/>`;
  for (let yy = y + 20; yy < y + h; yy += 70) s += `<rect x="${x}" y="${yy}" width="${w}" height="22" fill="${b}" opacity=".55"/>`;
  for (let xx = x + 52; xx < x + w; xx += 70) s += `<rect x="${xx}" y="${y}" width="5" height="${h}" fill="#f4e3c1" opacity=".7"/>`;
  return s;
}

// Auto von der Seite (Kleinwagen). zustand: 'frei' | 'eis' | 'folie' | 'decke'
export function autoD(x, y, { s = 1, farbe = '#4f86c6', schatten = '#3b6aa3', zustand = 'frei', tueten = false, id, versteckt, spiegel = false, r = zufall(9) } = {}) {
  const dk = uid('dk');
  const glas = { frei: '#bfe3f7', eis: '#e4f1fa', folie: '#c9ced8', decke: '#bfe3f7' }[zustand];
  const scheibe = `<path d="M-150 -150 L-60 -230 L110 -230 L180 -150 Z" fill="${glas}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M20 -230 L20 -150" stroke="${K}" stroke-width="${KW}"/>`;
  let ueber = '';
  if (zustand === 'eis') ueber = `<g>${frost(-140, -225, 310, 70, { r, n: 14 })}</g><path d="M-150 -150 L-60 -232 L110 -232 L180 -150" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" opacity=".9"/><path d="M-250 -146 Q-120 -160 0 -150 Q120 -160 250 -146" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (zustand === 'folie') ueber = `<path d="M-160 -146 L-62 -238 L116 -238 L192 -146 L196 -120 L-164 -120 Z" fill="#d7dce6" stroke="${K}" stroke-width="4" stroke-linejoin="round" opacity=".95"/><path d="M-110 -200 L150 -200 M-140 -170 L175 -170" stroke="#aeb6c6" stroke-width="5"/><path d="M-60 -238 L-30 -120 M110 -238 L90 -120" stroke="#f4f6fa" stroke-width="6" opacity=".8"/>`;
  if (zustand === 'decke') ueber = `<clipPath id="${dk}"><path d="M-160 -146 L-62 -238 L116 -238 L192 -146 L196 -120 L-164 -120 Z"/></clipPath><g clip-path="url(#${dk})">${karo(-170, -240, 370, 125)}</g><path d="M-160 -146 L-62 -238 L116 -238 L192 -146 L196 -120 L-164 -120 Z" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  const tuete = tueten ? `<path d="M168 -168 q20 -30 46 -6 l4 40 q-26 14 -50 -2 Z" fill="#f2f2f2" stroke="${K}" stroke-width="4"/><path d="M172 -140 q20 6 44 -2" stroke="#e23d4d" stroke-width="4" fill="none"/>` : `<path d="M172 -160 h30 v22 h-30 Z" fill="${farbe}" stroke="${K}" stroke-width="4"/>`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})">
<ellipse cx="0" cy="8" rx="290" ry="26" fill="#000" opacity=".16"/>
<path d="M-280 -40 C-284 -110 -250 -146 -170 -150 L-60 -232 L110 -232 L190 -150 C250 -146 286 -120 288 -60 L288 -36 C288 -18 276 -10 260 -10 L-262 -10 C-276 -10 -282 -20 -280 -40 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-270 -60 L280 -60 L280 -30 C270 -16 -262 -16 -272 -30 Z" fill="${schatten}"/>
${scheibe}${ueber}
<path d="M-30 -140 L-30 -30 M-250 -100 L270 -100" stroke="${schatten}" stroke-width="4"/>
<rect x="-10" y="-122" width="34" height="10" rx="4" fill="${K}"/>
<path d="M262 -110 q20 4 22 26 h-26 Z" fill="#ffe9a6" stroke="${K}" stroke-width="4"/><path d="M-276 -104 q-6 14 -4 28 h16 v-28 Z" fill="#e23d4d" stroke="${K}" stroke-width="4"/>
${tuete}
${[-170, 175].map((wx) => `<circle cx="${wx}" cy="-14" r="62" fill="${K}"/><circle cx="${wx}" cy="-14" r="44" fill="#3f4258"/><circle cx="${wx}" cy="-14" r="24" fill="#c9ccd6" stroke="${K}" stroke-width="4"/><path d="M${wx - 30} -50 a62 62 0 0 1 60 0" stroke="#5b5f78" stroke-width="6" fill="none"/>`).join('')}
${zustand === 'eis' ? `<path d="M-262 -20 l6 22 l6 -22 M240 -20 l6 24 l6 -24" fill="#e4f1fa" stroke="${K}" stroke-width="3"/>` : ''}
</g></g>`;
}

// Windschutzscheibe groß von vorn (füllt das Bild). zustand: 'eis' | 'frei' | 'riss' | 'decke' | 'folie'
export function scheibeNahD({ zustand = 'eis', farbe = '#4f86c6', schatten = '#3b6aa3', nacht = false, id, versteckt, r = zufall(12), wischer = true, riss = false } = {}) {
  const himmel = nacht ? '#2f3a66' : '#cfe6f6';
  const c1 = uid('gl'), c2 = uid('glde');
  const glasPfad = 'M150 330 L930 330 L1020 980 L60 980 Z';
  let glas = `<path d="${glasPfad}" fill="${zustand === 'frei' ? '#9fd2ee' : '#dcecf7'}"/>`;
  if (zustand === 'frei') glas += `<path d="M260 380 L420 380 L300 900 L140 900 Z" fill="#fff" opacity=".35"/><path d="M500 380 L560 380 L460 900 L400 900 Z" fill="#fff" opacity=".25"/>`;
  if (zustand === 'eis' || zustand === 'riss') glas += `<clipPath id="${c1}"><path d="${glasPfad}"/></clipPath><g clip-path="url(#${c1})">${frost(60, 330, 960, 650, { r, n: 70 })}</g>`;
  if (zustand === 'decke') glas += `<clipPath id="${c2}"><path d="M140 320 L940 320 L1035 990 L45 990 Z"/></clipPath><g clip-path="url(#${c2})">${karo(40, 310, 1000, 690)}</g><path d="M140 320 L940 320 L1035 990 L45 990 Z" fill="none" stroke="${K}" stroke-width="5"/><path d="M200 990 q30 40 -10 90 M880 990 q-30 40 10 90" stroke="#c0392b" stroke-width="40" fill="none" stroke-linecap="round"/>`;
  if (zustand === 'folie') glas += `<path d="M140 320 L940 320 L1035 990 L45 990 Z" fill="#d7dce6" stroke="${K}" stroke-width="5"/><path d="M180 420 L900 420 M160 560 L920 560 M130 720 L950 720 M110 880 L975 880" stroke="#b5bccb" stroke-width="6"/><path d="M380 330 L330 980 M700 330 L760 980" stroke="#f4f6fa" stroke-width="10" opacity=".8"/>`;
  if (zustand === 'riss' || riss) glas += `<path d="M560 600 L470 470 L420 360 M560 600 L700 520 L820 470 L900 360 M560 600 L520 760 L460 960 M560 600 L760 700 L1000 760 M560 600 L360 650 L120 700 M470 470 L380 520 M700 520 L720 420" stroke="${K}" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="560" cy="600" r="18" fill="#fff" stroke="${K}" stroke-width="4"/>`;
  const w = wischer ? `<path d="M170 1000 L520 905" stroke="${K}" stroke-width="16" stroke-linecap="round"/><path d="M170 1000 L520 905" stroke="#3f4258" stroke-width="8" stroke-linecap="round"/><path d="M600 1000 L950 905" stroke="${K}" stroke-width="16" stroke-linecap="round"/><path d="M600 1000 L950 905" stroke="#3f4258" stroke-width="8" stroke-linecap="round"/>` : '';
  return `<g${gid(id, versteckt)}><rect width="1080" height="1450" fill="${himmel}"/>
<path d="M0 260 L1080 260 L1080 1450 L0 1450 Z" fill="${farbe}"/>
<path d="M100 300 L980 300 L1080 1000 L0 1000 Z" fill="${schatten}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
${glas}<path d="${glasPfad}" fill="none" stroke="${K}" stroke-width="${KW + 1}" stroke-linejoin="round"/>
<path d="M0 1000 L1080 1000 L1080 1450 L0 1450 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<path d="M0 1060 Q540 1020 1080 1060" stroke="${schatten}" stroke-width="10" fill="none"/>
${zustand === 'eis' || zustand === 'riss' ? `<path d="M0 1004 Q270 990 540 1004 Q810 990 1080 1004 L1080 1030 L0 1030 Z" fill="#f6f9fc" stroke="${K}" stroke-width="4"/>` : ''}
${w}</g>`;
}

// Wasserkocher mit Dampf und Wasserstrahl
export function wasserkocherD(x, y, s = 1, { rot = 0, strahl = true, dampf = true, id, versteckt, hand = null } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
${strahl ? `<path d="M-150 -40 C-200 -10 -230 80 -240 200" stroke="#bfe6fb" stroke-width="34" fill="none" stroke-linecap="round" opacity=".85"/><path d="M-150 -40 C-200 -10 -230 80 -240 200" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>` : ''}
<path d="M-90 -120 L90 -120 L110 100 L-110 100 Z" fill="#e9edf3" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M50 -116 L70 96 L106 96 L88 -116 Z" fill="#c9cfda"/>
<path d="M-90 -100 L-150 -60 L-140 -40 L-96 -60" fill="#e9edf3" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M90 -90 C170 -90 170 60 100 60" stroke="${K}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M90 -90 C170 -90 170 60 100 60" stroke="#3f4258" stroke-width="18" fill="none" stroke-linecap="round"/>
<rect x="-80" y="-150" width="160" height="34" rx="12" fill="#3f4258" stroke="${K}" stroke-width="${KW}"/>
<rect x="-40" y="-20" width="20" height="90" rx="8" fill="#9fd2ee" stroke="${K}" stroke-width="3"/>
<rect x="-110" y="96" width="220" height="24" rx="8" fill="#3f4258" stroke="${K}" stroke-width="4"/>
${dampf ? `<path d="M-130 -110 q-30 -40 0 -80 q30 -40 0 -80 M-60 -170 q-26 -36 0 -72 q26 -36 0 -72 M10 -170 q-20 -30 0 -60" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".85"/>` : ''}
${hand ?? ''}</g></g>`;
}

// Arm aus dem Bildrand (Blick durch die eigenen Augen): Ärmel + Hand
export function armD(x, y, { rot = 0, s = 1, o = FIGUREN2.macherin, aermel = null, lang = 420, id, versteckt, faust = false } = {}) {
  if (typeof o === 'string') o = FIGUREN2[o];
  const a = aermel ?? o.shirt;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-62 ${lang} L-58 40 C-58 10 -36 0 0 0 C36 0 58 10 58 40 L62 ${lang} Z" fill="${a}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M30 ${lang} L32 40" stroke="#000" stroke-opacity=".15" stroke-width="22"/>
<rect x="-50" y="-10" width="100" height="40" rx="14" fill="${a}" stroke="${K}" stroke-width="${KW}"/>
<g transform="translate(0 -6) rotate(180) scale(2.4)">${hand(o.haut, o.hautS)}</g>
</g></g>`;
}

export function thermometerD(x, y, s = 1, { text = '−8 °C', id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<rect x="-90" y="-330" width="180" height="620" rx="40" fill="#fffdf7" stroke="${K}" stroke-width="${KW}"/>
${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<line x1="20" y1="${-260 + i * 50}" x2="${i % 2 ? 46 : 60}" y2="${-260 + i * 50}" stroke="${K}" stroke-width="4"/>`).join('')}
<rect x="-22" y="-280" width="44" height="440" rx="22" fill="#fff" stroke="${K}" stroke-width="4"/>
<rect x="-14" y="40" width="28" height="140" rx="14" fill="#2f8fe0"/><circle cx="0" cy="200" r="52" fill="#2f8fe0" stroke="${K}" stroke-width="${KW}"/>
<rect x="-150" y="-430" width="300" height="90" rx="20" fill="#2f8fe0" stroke="${K}" stroke-width="${KW}"/><text x="0" y="-367" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="#fff">${text}</text>
<path d="M-90 -200 l-30 -14 M-90 -100 l-30 -14" stroke="#cfe6f6" stroke-width="8" stroke-linecap="round"/></g></g>`;
}

export function kratzerD(x, y, s = 1, { rot = 0, id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M-110 -40 L110 -40 L90 30 L-90 30 Z" fill="#ffc83d" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M-110 -40 L110 -40 L104 -26 L-104 -26 Z" fill="#fff" opacity=".6"/>
<rect x="-30" y="26" width="60" height="170" rx="22" fill="#e23d4d" stroke="${K}" stroke-width="${KW}"/><path d="M-12 50 V180 M12 50 V180" stroke="#b52a39" stroke-width="5"/></g></g>`;
}

// Seitenspiegel groß, optional mit Supermarkt-Tüte und Gummiband
export function spiegelNahD(x, y, s = 1, { tuete = false, eis = true, farbe = '#4f86c6', id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<path d="M-260 120 L-120 40 L-120 140 L-260 200 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-160 -150 C-160 -200 -110 -220 0 -220 C150 -220 200 -190 200 -110 L200 120 C200 170 150 190 0 190 C-110 190 -160 170 -160 120 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M-130 -150 C-130 -180 -100 -190 0 -190 C130 -190 170 -170 170 -110 L170 110 C170 150 130 160 0 160 C-100 160 -130 150 -130 120 Z" fill="${eis ? '#e4f1fa' : '#9fd2ee'}" stroke="${K}" stroke-width="4"/>
${eis ? frost(-120, -180, 280, 330, { n: 18 }) : '<path d="M-90 -160 L-20 -160 L-80 130 L-120 130 Z" fill="#fff" opacity=".4"/>'}
${tuete ? `<path d="M-200 -230 C-220 -300 -120 -330 0 -330 C140 -330 250 -300 240 -230 L250 150 C260 230 140 250 0 250 C-150 250 -230 230 -210 150 Z" fill="#f4f4f4" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round" opacity=".97"/><path d="M-120 -330 q-20 -50 20 -70 M120 -330 q20 -50 -20 -70" stroke="${K}" stroke-width="10" fill="none" stroke-linecap="round"/><text x="20" y="-20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="60" fill="#e23d4d">SUPER</text><text x="20" y="50" text-anchor="middle" font-family="Inter" font-weight="900" font-size="60" fill="#e23d4d">MARKT</text><path d="M-215 170 Q20 210 255 160" stroke="#e23d4d" stroke-width="16" fill="none"/>` : ''}
</g></g>`;
}

// Auspuff mit Abgaswolke (von hinten unten)
export function auspuffD({ farbe = '#4f86c6', schatten = '#3b6aa3', id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><rect width="1080" height="1450" fill="#cfd8e3"/>${schneeDecke(1080)}
<path d="M0 200 L1080 200 L1080 900 Q1080 960 1020 960 L0 960 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<path d="M0 760 L1080 760 L1080 900 Q1080 960 1020 960 L0 960 Z" fill="${schatten}"/>
<rect x="120" y="420" width="200" height="110" rx="14" fill="#e23d4d" stroke="${K}" stroke-width="${KW}"/>
<rect x="380" y="560" width="300" height="80" rx="10" fill="#fff" stroke="${K}" stroke-width="${KW}"/><text x="530" y="616" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${K}">K · WO 123</text>
<rect x="760" y="900" width="190" height="80" rx="34" fill="#9aa0ad" stroke="${K}" stroke-width="${KW}"/><ellipse cx="760" cy="940" rx="22" ry="38" fill="${K}"/>
<g opacity=".92"><circle cx="640" cy="950" r="80" fill="#eef1f5" stroke="#b9c0cc" stroke-width="6"/><circle cx="520" cy="900" r="110" fill="#eef1f5" stroke="#b9c0cc" stroke-width="6"/><circle cx="360" cy="960" r="130" fill="#eef1f5" stroke="#b9c0cc" stroke-width="6"/><circle cx="180" cy="900" r="120" fill="#eef1f5" stroke="#b9c0cc" stroke-width="6"/><circle cx="420" cy="1060" r="110" fill="#eef1f5"/></g></g>`;
}

// Straßenkarte von oben. pins: [[x,y]], route: true verbindet sie gestrichelt
export function karteD({ pins = [], route = false, uhr = '', strassen = 1, id, versteckt, r = zufall(4), heim = [540, 760], pinIds = false } = {}) {
  let s = `<rect width="1080" height="1450" fill="#eee8dc"/>`;
  for (let i = 0; i < 60; i++) { const x = f(r() * 1000), y = f(r() * 1400); s += `<rect x="${x}" y="${y}" width="${f(40 + r() * 50)}" height="${f(30 + r() * 40)}" rx="6" fill="#ddd4c4"/>`; }
  const hs = [460, 760, 1060].slice(0, Math.max(1, strassen)), vs = [180, 900];
  for (const y of [460, 760, 1060]) s += `<rect x="0" y="${y - 34}" width="1080" height="68" fill="${hs.includes(y) ? '#fff' : '#f6f2ea'}" stroke="#cfc6b4" stroke-width="4"/>`;
  for (const x of vs) s += `<rect x="${x - 30}" y="0" width="60" height="1450" fill="#f6f2ea" stroke="#cfc6b4" stroke-width="4"/>`;
  s += `<path d="M0 1300 Q300 1250 540 1320 T1080 1290 L1080 1450 L0 1450 Z" fill="#a8d5f0"/><rect x="760" y="140" width="220" height="160" rx="30" fill="#bfe3a8"/>`;
  if (route && pins.length) s += `<path d="M${pins.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#2f6fb3" stroke-width="10" stroke-dasharray="26 18" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += pins.map((p, i) => `<g${pinIds ? ` id="${pinIds}${i}"` : ''} transform="translate(${p[0]} ${p[1]})"><path d="M0 0 C-30 -40 -32 -54 -32 -66 A32 32 0 1 1 32 -66 C32 -54 30 -40 0 0 Z" fill="#e23d4d" stroke="${K}" stroke-width="4"/><circle cx="0" cy="-66" r="12" fill="#fff"/>${uhr ? `<rect x="-52" y="-150" width="104" height="44" rx="12" fill="#fff" stroke="${K}" stroke-width="4"/><text x="0" y="-117" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="${K}">${uhr}</text>` : ''}</g>`).join('');
  s += `<g transform="translate(${heim[0]} ${heim[1]})"><path d="M-44 0 L-44 -50 L0 -86 L44 -50 L44 0 Z" fill="#7b4fd6" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><rect x="-12" y="-30" width="24" height="30" fill="#fff"/></g>`;
  return `<g${gid(id, versteckt)}>${s}</g>`;
}

// Fortschrittsbalken mit Zähler „wert / max“
export function balkenD(x, y, w, wert, max, { text, id, versteckt, farbe = '#5fd068', hoehe = 70 } = {}) {
  const b = f((w - 16) * Math.min(1, wert / max));
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y})">
<rect x="0" y="0" width="${w}" height="${hoehe}" rx="${hoehe / 2}" fill="#fff" stroke="${K}" stroke-width="${KW}"/>
<rect x="8" y="8" width="${b}" height="${hoehe - 16}" rx="${(hoehe - 16) / 2}" fill="${farbe}"/>
<rect x="${w / 2 - 110}" y="-78" width="220" height="64" rx="16" fill="${K}"/><text x="${w / 2}" y="-32" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#fff">${text ?? `${wert} / ${max}`}</text></g></g>`;
}

// ---------- Folge 6: Weihnachtsmann ----------
const dunkler = (hex, faktor = 0.8) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * faktor).toString(16).padStart(2, '0')).join('');
const heller = (hex, faktor = 0.35) => '#' + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * faktor).toString(16).padStart(2, '0'); }).join('');

// Kind: großer Kopf, kurzer Körper. Ursprung = Füße. Posen wie figurD (Arme), z. B. [[10, 8], [150, -20]] zeigt nach oben.
export function kindD(x, y, { s = 1, haut = '#f1c4a3', haar = '#6b3e26', frisur = 'kurz', zopf = false, shirt = '#5fa86a', hose = '#3b6aa3', schuh = '#e23d4d', mund = 'oh', brauen = 'hoch', blick = 0, pose = 'unten', spiegel = false, id, versteckt, extraL = '', extraR = '' } = {}) {
  const o = { haut, hautS: dunkler(haut, 0.88), haar, haarL: heller(haar), frisur, zopf, shirt, shirtS: dunkler(shirt), shirtL: heller(shirt), hose, hoseS: dunkler(hose), hoseL: heller(hose), schuh, schuhAkzent: dunkler(schuh) };
  const [l, r] = POSEN[pose] || pose;
  const beine = `<path d="M-46 -190 L-48 -40 L-6 -40 L-2 -150 L2 -150 L6 -40 L48 -40 L46 -190 Z" fill="${hose}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/><path d="M30 -186 L34 -44 L46 -44 L44 -186 Z" fill="${o.hoseS}"/>
<path d="M-60 -6 C-62 -34 -46 -44 -26 -44 L-6 -44 L-4 -6 Z M60 -6 C62 -34 46 -44 26 -44 L6 -44 L4 -6 Z" fill="${schuh}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>`;
  const rumpf = `<path d="M-70 -320 C-82 -310 -84 -270 -80 -240 L-76 -180 Q0 -170 76 -180 L80 -240 C84 -270 82 -310 70 -320 Q40 -336 18 -334 Q0 -316 -18 -334 Q-40 -336 -70 -320 Z" fill="${shirt}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M46 -326 C66 -316 76 -290 76 -240 L72 -184 Q60 -180 50 -180 C56 -230 58 -290 46 -326 Z" fill="${o.shirtS}"/><path d="M-60 -250 H60" stroke="${o.shirtL}" stroke-width="10" opacity=".8"/>`;
  const arme = `<g transform="translate(0 -318) scale(.62) translate(0 530)">${arm(o, -1, l[0], l[1], extraL, l[2] ?? 1)}${arm(o, 1, r[0], r[1], extraR, r[2] ?? 1)}</g>`;
  const kopfG = `<g transform="translate(0 214)">${kopf(o, { blick, mund, brauen })}</g>`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})"><g class="leben">${beine}${rumpf}${kopfG}${arme}</g></g></g>`;
}

// Weihnachtsmann-Kostüm über eine Figur: roter Anzug, Gürtel, Bart, Mütze. zopf: Pferdeschwanz guckt raus (Pointe).
export function weihnachtsmannD(name, { x = 540, y = 1300, s = 1, pose = 'unten', blick = 0, mund = 'laecheln', brauen = 'normal', spiegel = false, bart = true, zopf = false, id, versteckt, extraL = '', extraR = '', uhr = false } = {}) {
  const basis = FIGUREN2[name];
  const o = { ...basis, shirt: '#d62f3a', shirtS: '#a8202a', shirtL: '#ff6b6b', mantel: false, tasche: false, hose: '#d62f3a', hoseS: '#a8202a', hoseL: '#ffffff', schuh: '#2a2622', schuhAkzent: '#2a2622', zopf, bart: bart ? null : basis.bart, ohrring: null };
  const figur = figurD(o, { x: 0, y: 0, s: 1, pose, blick, mund, brauen, extraL, extraR });
  const extra = `<rect x="-12" y="-560" width="24" height="200" fill="#fff" stroke="${K}" stroke-width="3"/>
<rect x="-100" y="-404" width="200" height="34" rx="6" fill="#2a2622"/><rect x="-24" y="-410" width="48" height="46" rx="6" fill="none" stroke="#ffc83d" stroke-width="8"/>
<path d="M-70 -64 L70 -64" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
${bart ? `<path d="M-64 -640 C-74 -600 -60 -540 -30 -508 C-16 -494 -6 -486 0 -470 C6 -486 16 -494 30 -508 C60 -540 74 -600 64 -640 C50 -612 30 -606 0 -606 C-30 -606 -50 -612 -64 -640 Z" fill="#fbfbfb" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
<path d="M-40 -560 q10 14 4 30 M0 -540 q8 16 0 34 M40 -560 q-10 14 -4 30" stroke="#d9dde6" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M-4 -618 C-20 -636 -48 -628 -52 -612 C-36 -604 -16 -606 -4 -612 Z M4 -618 C20 -636 48 -628 52 -612 C36 -604 16 -606 4 -612 Z" fill="#fff" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>` : ''}
<path d="M-66 -720 C-60 -800 0 -840 50 -830 C90 -822 110 -790 120 -750 C100 -770 80 -780 66 -770 C70 -750 66 -730 66 -720 Z" fill="#d62f3a" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>
<path d="M20 -826 C60 -818 80 -800 96 -770" stroke="#a8202a" stroke-width="10" fill="none"/>
<circle cx="122" cy="-748" r="24" fill="#fff" stroke="${K}" stroke-width="4"/>
<rect x="-78" y="-736" width="156" height="40" rx="20" fill="#fff" stroke="${K}" stroke-width="4"/>`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})">${figur}<g class="leben">${extra}</g></g></g>`;
}

// Haustür mit Kranz, Klingel und Fußmatte. Ursprung = Mitte unten (Boden). offen: Tür nach innen, warmes Licht.
export function haustuerD(x, y, { s = 1, farbe = '#2f6b4f', offen = false, kranz = true, matte = true, id, versteckt } = {}) {
  const innen = offen ? `<rect x="-130" y="-520" width="260" height="520" fill="#ffd98a"/><rect x="-130" y="-520" width="260" height="520" fill="url(#tuerlicht)" opacity=".6"/><path d="M130 -520 L190 -500 L190 -10 L130 0 Z" fill="${farbe}" stroke="${K}" stroke-width="${KW}" stroke-linejoin="round"/>` : `<rect x="-130" y="-520" width="260" height="520" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<rect x="-96" y="-480" width="192" height="200" rx="8" fill="${dunkler(farbe, 0.85)}" stroke="${K}" stroke-width="4"/><rect x="-96" y="-250" width="192" height="210" rx="8" fill="${dunkler(farbe, 0.85)}" stroke="${K}" stroke-width="4"/>
<circle cx="96" cy="-260" r="13" fill="#ffc83d" stroke="${K}" stroke-width="4"/>
${kranz ? `<g transform="translate(0 -400)"><circle r="78" fill="none" stroke="#2f7a3e" stroke-width="40"/><circle r="78" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="6 10"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 78)}" cy="${f(Math.sin(a) * 78)}" r="10" fill="#e23d4d" stroke="${K}" stroke-width="3"/>`; }).join('')}<path d="M-30 70 L0 54 L30 70 L18 100 M-30 70 L-18 100" fill="#e23d4d" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>` : ''}`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<defs><radialGradient id="tuerlicht"><stop offset="0" stop-color="#fff6d0"/><stop offset="1" stop-color="#f5b85c"/></radialGradient></defs>
<rect x="-170" y="-560" width="340" height="560" fill="#ece3d4" stroke="${K}" stroke-width="${KW}"/>${innen}
<rect x="-150" y="-546" width="300" height="26" fill="#d7ccb8"/>
<g transform="translate(150 -290)"><rect x="-6" y="-30" width="48" height="70" rx="8" fill="#d8d2c8" stroke="${K}" stroke-width="4"/><circle cx="18" cy="5" r="11" fill="#ffc83d" stroke="${K}" stroke-width="3"/></g>
${matte ? `<path d="M-170 0 L170 0 L200 40 L-200 40 Z" fill="#a8743f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` : ''}
</g></g>`;
}

// Briefkasten (Wandmodell). zettel: weißer Zettel steckt im Schlitz.
export function briefkastenD(x, y, { s = 1, farbe = '#3b4a6b', zettel = false, id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<rect x="-150" y="-110" width="300" height="230" rx="20" fill="#000" opacity=".15" transform="translate(10 12)"/>
<rect x="-150" y="-110" width="300" height="230" rx="20" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/>
<path d="M-150 -60 Q0 -130 150 -60 L150 -90 Q150 -110 130 -110 L-130 -110 Q-150 -110 -150 -90 Z" fill="${heller(farbe, 0.2)}" stroke="${K}" stroke-width="${KW}"/>
<rect x="-100" y="-40" width="200" height="22" rx="8" fill="#1d2233" stroke="${K}" stroke-width="4"/>
<rect x="-60" y="30" width="120" height="44" rx="6" fill="#fff" stroke="${K}" stroke-width="4"/><text x="0" y="62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="26" fill="${K}">HUBER</text>
<path d="M120 -60 L120 100" stroke="${dunkler(farbe, 0.8)}" stroke-width="10"/>
${zettel ? `<g transform="rotate(-6)"><rect x="-70" y="-120" width="140" height="96" rx="4" fill="#fffdf2" stroke="${K}" stroke-width="4"/><path d="M-50 -96 h90 M-50 -76 h70 M-50 -56 h84" stroke="#7b4fd6" stroke-width="5" stroke-linecap="round"/></g>` : ''}
</g></g>`;
}

// Geschenk mit Schleife und Namensschild
export function geschenkD(x, y, { s = 1, farbe = '#e23d4d', band = '#ffc83d', schild = '', rot = 0, id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<ellipse cx="0" cy="4" rx="120" ry="16" fill="#000" opacity=".15"/>
<rect x="-100" y="-160" width="200" height="160" rx="10" fill="${farbe}" stroke="${K}" stroke-width="${KW}"/><rect x="40" y="-156" width="56" height="152" fill="${dunkler(farbe)}"/>
<rect x="-112" y="-200" width="224" height="50" rx="10" fill="${heller(farbe, 0.15)}" stroke="${K}" stroke-width="${KW}"/>
<rect x="-16" y="-200" width="32" height="200" fill="${band}" stroke="${K}" stroke-width="4"/>
<path d="M0 -200 C-30 -250 -90 -250 -70 -214 C-56 -196 -20 -200 0 -200 C20 -200 56 -196 70 -214 C90 -250 30 -250 0 -200 Z" fill="${band}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
${schild ? `<g transform="translate(-70 -110) rotate(-10)"><rect x="-56" y="-26" width="112" height="52" rx="8" fill="#fffdf2" stroke="${K}" stroke-width="4"/><text x="0" y="10" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="${K}">${schild}</text></g>` : ''}
</g></g>`;
}

// ---------- Folge 7: Lego ----------
export const LEGOFARBEN = ['#e23d4d', '#3b6fd6', '#ffd23f', '#5fb84a', '#f6f6f6', '#2d2a3e', '#ff8a2a', '#9aa0ad'];

// Legostein von vorn mit Noppen. breite = Anzahl Noppen.
export function legoSteinD(x, y, { s = 1, farbe = '#e23d4d', breite = 4, rot = 0, id, versteckt } = {}) {
  const w = breite * 40, h = 48, d = dunkler(farbe, 0.78), l = heller(farbe, 0.3);
  let noppen = '';
  for (let i = 0; i < breite; i++) { const nx = -w / 2 + 7 + i * 40; noppen += `<rect x="${nx}" y="-${h / 2 + 14}" width="26" height="16" fill="${farbe}" stroke="${K}" stroke-width="3"/><ellipse cx="${nx + 13}" cy="-${h / 2 + 14}" rx="13" ry="5" fill="${l}" stroke="${K}" stroke-width="3"/>`; }
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${noppen}
<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${farbe}" stroke="${K}" stroke-width="3.5"/>
<rect x="${w / 2 - 12}" y="${-h / 2 + 2}" width="10" height="${h - 4}" fill="${d}"/><path d="M${-w / 2 + 6} ${-h / 2 + 8} H${w / 2 - 18}" stroke="${l}" stroke-width="4" stroke-linecap="round"/></g></g>`;
}

// Haufen aus bunten Steinen (Mitte unten = cx, cy)
export function legoHaufenD(cx, cy, { w = 600, h = 220, n = 70, s = 0.7, farben = LEGOFARBEN, r = zufall(17), id, versteckt } = {}) {
  const teile = [];
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    const hoehe = h * (1 - u * u);
    teile.push({ x: cx + u * w / 2, y: cy - r() * hoehe, f: farben[Math.floor(r() * farben.length)], b: [2, 2, 3, 4][Math.floor(r() * 4)], rot: (r() - 0.5) * 70, sk: s * (0.8 + r() * 0.4) });
  }
  teile.sort((a, b) => a.y - b.y);
  return `<g${gid(id, versteckt)}>${teile.map((t) => legoSteinD(t.x, t.y, { s: t.sk, farbe: t.f, breite: t.b, rot: t.rot })).join('')}</g>`;
}

// Küchensieb von der Seite, Griff rechts. inhalt wird über dem Rand gezeichnet (Ursprung = Mitte Rand).
export function siebD(x, y, { s = 1, inhalt = '', farbe = '#c9ccd6', id, versteckt } = {}) {
  const c = uid('sb');
  let gitter = '';
  for (let i = -260; i <= 260; i += 26) gitter += `<path d="M${i} 0 L${i + 60} 220 M${i} 0 L${i - 60} 220" stroke="#8d93a3" stroke-width="3"/>`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<path d="M240 -6 L420 -30 Q440 -32 440 -14 L440 -2 Q440 12 420 12 L240 16 Z" fill="${farbe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
${inhalt}
<clipPath id="${c}"><path d="M-240 0 A240 200 0 0 0 240 0 Z"/></clipPath>
<path d="M-240 0 A240 200 0 0 0 240 0 Z" fill="#eef0f4"/><g clip-path="url(#${c})">${gitter}</g>
<path d="M-240 0 A240 200 0 0 0 240 0 Z" fill="none" stroke="${K}" stroke-width="6"/>
<rect x="-256" y="-14" width="512" height="28" rx="14" fill="${farbe}" stroke="${K}" stroke-width="5"/>
<path d="M-60 196 L-50 220 L50 220 L60 196" fill="${farbe}" stroke="${K}" stroke-width="5"/></g></g>`;
}

// Minifigur. hut: 'helm' (Astronaut), 'ritter', 'pirat', 'haare' oder null. Ursprung = Füße.
export function minifigD(x, y, { s = 1, torso = '#3b6fd6', beine = '#2d2a3e', hut = null, haar = '#6b3e26', logo = '', rot = 0, id, versteckt } = {}) {
  const gelb = '#ffd23f';
  const hutD = {
    helm: `<path d="M-62 -300 C-66 -390 66 -390 62 -300 Z" fill="#f6f6f6" stroke="${K}" stroke-width="5"/><path d="M-48 -310 C-50 -360 50 -360 48 -310 Z" fill="#7fd0ff" opacity=".55" stroke="${K}" stroke-width="4"/><rect x="-64" y="-306" width="128" height="18" rx="6" fill="#f6f6f6" stroke="${K}" stroke-width="4"/>`,
    ritter: `<path d="M-56 -296 C-60 -380 60 -380 56 -296 Z" fill="#b9bec9" stroke="${K}" stroke-width="5"/><rect x="-40" y="-346" width="80" height="12" rx="4" fill="${K}"/><path d="M0 -386 L0 -410" stroke="#e23d4d" stroke-width="14" stroke-linecap="round"/>`,
    pirat: `<path d="M-90 -350 Q0 -420 90 -350 Q60 -330 0 -336 Q-60 -330 -90 -350 Z" fill="#2d2a3e" stroke="${K}" stroke-width="5"/><circle cx="0" cy="-364" r="12" fill="#fff"/><rect x="-50" y="-336" width="100" height="10" fill="#e23d4d"/>`,
    haare: `<path d="M-52 -330 C-56 -380 56 -380 52 -330 L52 -306 L-52 -306 Z" fill="${haar}" stroke="${K}" stroke-width="5"/>`,
  }[hut] || '';
  const augenklappe = hut === 'pirat' ? `<path d="M-40 -330 L40 -300" stroke="${K}" stroke-width="5"/><ellipse cx="-16" cy="-318" rx="13" ry="11" fill="${K}"/>` : `<circle cx="-16" cy="-318" r="7" fill="${K}"/>`;
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-56" y="-120" width="52" height="120" rx="6" fill="${beine}" stroke="${K}" stroke-width="5"/><rect x="4" y="-120" width="52" height="120" rx="6" fill="${beine}" stroke="${K}" stroke-width="5"/>
<rect x="-62" y="-144" width="124" height="32" rx="6" fill="${beine}" stroke="${K}" stroke-width="5"/>
<path d="M-48 -260 L48 -260 L62 -144 L-62 -144 Z" fill="${torso}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
${logo ? `<circle cx="0" cy="-205" r="22" fill="#ffd23f" stroke="${K}" stroke-width="4"/><path d="M-30 -196 Q0 -230 30 -214" stroke="#e23d4d" stroke-width="6" fill="none"/>` : ''}
<path d="M-48 -258 L-84 -170 L-70 -160 L-40 -224 Z M48 -258 L84 -170 L70 -160 L40 -224 Z" fill="${torso}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<path d="M-92 -160 a16 16 0 1 0 30 6 M92 -160 a16 16 0 1 1 -30 6" fill="none" stroke="${gelb}" stroke-width="12"/><path d="M-92 -160 a16 16 0 1 0 30 6 M92 -160 a16 16 0 1 1 -30 6" fill="none" stroke="${K}" stroke-width="3"/>
<rect x="-18" y="-276" width="36" height="20" fill="${gelb}" stroke="${K}" stroke-width="4"/>
<rect x="-48" y="-356" width="96" height="84" rx="22" fill="${gelb}" stroke="${K}" stroke-width="5"/><rect x="-22" y="-372" width="44" height="20" rx="4" fill="${gelb}" stroke="${K}" stroke-width="4"/>
${augenklappe}<circle cx="16" cy="-318" r="7" fill="${K}"/><path d="M-18 -298 Q0 -284 18 -298" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
${hutD}</g></g>`;
}

// Umzugskarton (Lego-Folge). Ursprung = Mitte unten.
export function kartonD(x, y, { s = 1, text = '', offen = true, rot = 0, inhalt = '', id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<ellipse cx="0" cy="6" rx="190" ry="18" fill="#000" opacity=".15"/>
${offen ? `<path d="M-170 -260 L-240 -330 L-200 -350 L-150 -270 Z M170 -260 L240 -330 L200 -350 L150 -270 Z" fill="#c99a5e" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>` : ''}
${inhalt}
<rect x="-170" y="-260" width="340" height="260" fill="#d8aa6c" stroke="${K}" stroke-width="5"/><rect x="100" y="-256" width="66" height="252" fill="#c4945a"/>
${offen ? '' : `<rect x="-30" y="-260" width="60" height="260" fill="#e8d3a8" opacity=".7"/>`}
${text ? `<text x="-20" y="-110" text-anchor="middle" font-family="Inter" font-weight="900" font-size="54" fill="${K}" transform="rotate(-4 -20 -110)">${text}</text>` : ''}
</g></g>`;
}

// Küchenwaage mit Anzeige
export function waageD(x, y, { s = 1, text = '4,0 kg', inhalt = '', id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="8" rx="230" ry="22" fill="#000" opacity=".15"/>
<rect x="-220" y="-90" width="440" height="90" rx="26" fill="#f2f2f5" stroke="${K}" stroke-width="5"/>
<rect x="-90" y="-72" width="180" height="56" rx="10" fill="#1d2233" stroke="${K}" stroke-width="4"/><text x="0" y="-30" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="38" fill="#7dff9a">${text}</text>
<rect x="-240" y="-120" width="480" height="30" rx="12" fill="#d9dce4" stroke="${K}" stroke-width="5"/>
${inhalt}</g></g>`;
}

// Gefrierbeutel mit Steinen einer Farbe
export function beutelD(x, y, { s = 1, farbe = '#e23d4d', rot = 0, id, versteckt, r = zufall(5) } = {}) {
  let st = '';
  for (let i = 0; i < 9; i++) st += legoSteinD(-70 + (i % 3) * 70 + (r() - 0.5) * 20, -60 - Math.floor(i / 3) * 60, { s: 0.55, farbe, breite: [2, 3, 2][i % 3], rot: (r() - 0.5) * 50 });
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
${st}<path d="M-130 -250 L130 -250 L140 0 Q0 20 -140 0 Z" fill="#dff1ff" fill-opacity=".45" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<rect x="-134" y="-262" width="268" height="20" rx="4" fill="#5fb84a" stroke="${K}" stroke-width="4"/></g></g>`;
}

// ---------- Duo-Format (2026-12-09) ----------
// Große Mengenangabe („×12“) mit dicker Kontur, z. B. auf einem Stapel.
export function mengeD(x, y, text, { s = 1, farbe = '#ffd23f', rot = -6, id, versteckt } = {}) {
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${farbe}" stroke="${K}" stroke-width="22" stroke-linejoin="round" paint-order="stroke">${text}</text></g></g>`;
}

// Markier-Moment: Kim hält dem Kumpel das Handy mit „@“ hin. Vollbild-Koordinaten, Motive zwischen y 600 und 1650.
export function markierD({ x = 540, y = 1720, s = 1, id, versteckt, mundK = 'oh' } = {}) {
  const handy = handyD(0, 0, `<rect x="-186" y="-374" width="372" height="760" fill="#fff"/><circle cx="0" cy="0" r="120" fill="#2d2a3e"/><text x="0" y="62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="190" fill="#fff">@</text>`, { s: 0.42 });
  return `<g${gid(id, versteckt)}><g transform="translate(${x} ${y}) scale(${s})">
<g transform="translate(80 -720) rotate(6)">${handy}</g>
${figurD('kumpel', { x: 260, y: 0, s: 1.05, pose: 'unten', mund: mundK, brauen: 'hoch', blick: -1 })}
${figurD('macherin', { x: -240, y: 0, s: 1.05, pose: [[10, 8], [95, -10]], mund: 'lachen', blick: 1 })}</g></g></g>`;
}
