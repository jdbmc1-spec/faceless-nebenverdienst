// Folge 28 „Eine Schachtel Nichts“, Skript aus der orangekappe-Engine, Bilder in unserem 3D-Stil (drei.mjs). Poster, Laptop und der Mann vom Finanzamt kommen aus der gezeichneten Fassung.
// Keine echten Firmen oder Logos. Die Namen auf zwei Postern sind reine Schrift, kein Bild.
import fs from 'node:fs';
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const hier = (f) => new URL(f, import.meta.url);
// Sätze kommen aus skript.md, damit Text und Bild nie auseinanderlaufen
const saetze = fs.readFileSync(hier('skript.md'), 'utf8').split('## Sprechtext')[1].split('\n## ')[0].trim().split('\n').map((z) => z.trim().replace(/\*\*([^*]+)\*\*/g, (_, x) => x.split(' ').map((y) => `*${y}*`).join(' ')));
const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 1960';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const SANS = "Inter, 'DejaVu Sans', sans-serif";
const T = (x, y, gr, t, f = K, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${gr}" fill="${f}" ${ex}>${t}</text>`;
const st = (b = 6) => `stroke="${K}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"`;
const paar = (f) => [-1, 1].map(f).join('');
const mensch = (haut, haar, frisur, shirt, hose, ex = {}) => ({ haut, hautS: haut, haar, haarL: haar, frisur, shirt, shirtS: shirt, shirtL: shirt, hose, hoseS: hose, hoseL: hose, schuh: '#4a4458', schuhAkzent: '#8a8398', ...ex });
const BEINE = (o) => paar((s) => `<path d="M${s * 6} -200 C${s * 4} -240 ${s * 78} -244 ${s * 78} -200 L${s * 66} -50 L${s * 14} -50 Z" fill="${o.hose}" ${st()}/><path d="M${s * 20} -206 q${s * 22} -18 ${s * 44} 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="6"/><path d="M${s * 80} -4 C${s * 82} -46 ${s * 64} -58 ${s * 42} -58 L${s * 10} -58 L${s * 8} -4 Z" fill="${o.schuh}" ${st()}/>`);
const EURO = paar((s) => `<circle cx="${s * 24}" cy="-660" r="21" fill="#fff" ${st(4)}/>${T(s * 24, -647, 38, '€', '#1f9d55')}`);
const DING = '-150 -150 300 300', ding = (x) => svg(x, DING);
const A_HAUT = '#e6cda3';
const AMT = mensch(A_HAUT, '#2f2316', 'kurz', '#6f7280', '#565a68', { brille: true, shirtS: '#5b5e6c', schuh: '#2b2438' });
const REICH = mensch('#f4cfa4', '#e7b84c', 'kurz', '#4a3578', '#2a2f4c', { shirtS: '#3a2b62', schuh: '#2b2438' });
const KUNDIN = mensch('#e9b384', '#b8432f', 'bob', '#6fae5c', '#4b3a63', { ohrring: '#ffc83d', schuh: '#ffffff' });
const PAPA = mensch('#b97a52', '#d8d2ca', 'glatze', '#a8402c', '#5a4a3a', { hautS: '#a3683f', brille: true, bart: '#e6e1da', shirtS: '#8c3120', schuh: '#8a5a32' });
const GAST = [mensch('#f0cba8', '#3a2a22', 'kurz', '#f2b53c', '#4a5a78'), mensch('#8a5a3c', '#241a18', 'bob', '#4fb3a5', '#6b4a7a'), mensch('#f3cfb3', '#c98a3a', 'kurz', '#e8743f', '#54606e'), mensch('#c98f68', '#2a1c16', 'bob', '#8d6fc0', '#3f4a66'), mensch('#b97a52', '#1e1410', 'kurz', '#3f78c8', '#2f3650')];
const SCHLIPS = (f) => `<path d="M-30 -562 L0 -470 L30 -562 Q0 -540 -30 -562 Z" fill="#fff" ${st(4)}/><path d="M-9 -540 H9 L16 -430 L0 -400 L-16 -430 Z" fill="${f}" ${st(4)}/><path d="M-32 -560 L-6 -452 M32 -560 L6 -452 M0 -398 V-352" fill="none" ${st(4)}/>`;
const STRICKJACKE = `<path d="M-26 -562 L0 -480 L26 -562 Q0 -540 -26 -562 Z" fill="#fff6e6" ${st(4)}/><path d="M0 -480 V-352" ${st(4)}/>${[-450, -412, -374].map((y) => `<circle cx="12" cy="${y}" r="5" fill="#ffd98a" ${st(3)}/>`).join('')}`;
const COWBOY = `<path d="M-52 -716 C-58 -800 -40 -836 -22 -828 Q0 -816 22 -828 C40 -836 58 -800 52 -716 Z" fill="#a8703a" ${st()}/><path d="M-53 -740 Q0 -722 53 -740 L53 -718 Q0 -700 -53 -718 Z" fill="#6b3a14" ${st(4)}/><path d="M-126 -742 C-100 -704 -60 -700 0 -700 C60 -700 100 -704 126 -742 C118 -690 70 -676 0 -676 C-70 -676 -118 -690 -126 -742 Z" fill="#b97e44" ${st()}/>`;
const ZYLINDER = `<path d="M-50 -712 L-56 -868 Q0 -884 56 -868 L50 -712 Z" fill="#33265c" ${st()}/><path d="M-52 -756 Q0 -742 52 -756 L50 -722 Q0 -708 -50 -722 Z" fill="#e23d4d" ${st(4)}/><ellipse cy="-712" rx="88" ry="16" fill="#33265c" ${st()}/>`;
const MAPPE = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-104 -60 L-104 -74 H-40 L-28 -60 Z" fill="#a9843c" ${st(5)}/><rect x="-104" y="-62" width="208" height="134" rx="8" fill="#d9b25a" ${st(5)}/><rect x="-90" y="-30" width="180" height="52" rx="5" fill="#fff" ${st(4)}/>${T(0, 6, 25, 'FINANZAMT')}</g>`;
// Augen: nach unten schauen, vor Lachen zugekniffen
const RUNTER = paar((s) => `<ellipse cx="${s * 24}" cy="-660" rx="13" ry="15" fill="#fff" ${st(3.5)}/><circle cx="${s * 24}" cy="-651" r="7.5" fill="${K}"/>`);
const KNEIF = (o) => paar((s) => `<ellipse cx="${s * 24}" cy="-660" rx="16" ry="18" fill="${o.haut}"/><path d="M${s * 24 - 13} -652 q13 -17 26 0" fill="none" ${st(5.5)}/>`);
const MAUL = `<path d="M-34 -612 Q0 -618 34 -612 Q28 -566 0 -564 Q-28 -566 -34 -612 Z" fill="#7a2630" ${st(4.5)}/><path d="M-28 -609 Q0 -613 28 -609 L25 -598 Q0 -602 -25 -598 Z" fill="#fff"/><path d="M-16 -576 Q0 -588 16 -576 Q0 -566 -16 -576 Z" fill="#ff8f8f"/>`;
const SCHNAUZER = `<path d="M-34 -612 C-24 -632 -8 -628 0 -620 C8 -628 24 -632 34 -612 C22 -602 8 -606 0 -612 C-8 -606 -22 -602 -34 -612 Z" fill="#e6e1da" ${st(3.5)}/>`;

const preis = (t) => ding(`<path d="M-92 -52 L-134 0 L-92 52 H126 Q136 52 136 42 V-42 Q136 -52 126 -52 Z" fill="#ffd21f" ${st(8)}/><circle cx="-96" r="11" fill="#fff" ${st(5)}/>${T(24, 25, t.length > 4 ? 60 : 70, t)}`);
const note = (t, f, d) => ding(`<rect x="-136" y="-70" width="272" height="140" rx="10" fill="${f}" ${st(8)}/><rect x="-118" y="-52" width="236" height="104" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6"/><circle r="50" fill="#fff" fill-opacity=".92"/>${T(0, 19, t.length > 4 ? 44 : 54, t, d)}`);
const fluegel = (w) => ding(paar((s) => `<g transform="scale(${s} ${w})"><path d="M6 -6 C40 -92 128 -86 124 -34 C122 0 60 12 6 8 Z" fill="#c9b08a" ${st(7)}/><path d="M6 8 C50 6 96 30 78 62 C60 84 18 50 6 20 Z" fill="#b2966c" ${st(7)}/><circle cx="78" cy="-42" r="13" fill="#7a5f3c"/></g>`) + `<ellipse ry="38" rx="13" fill="#8a6c46" ${st(6)}/><path d="M-4 -36 q-10 -32 -30 -36 M4 -36 q10 -32 30 -36" fill="none" ${st(5)}/>`);
const WOLKE = `<path d="M-96 60 C-148 52 -146 -12 -104 -20 C-112 -84 -40 -112 -6 -82 C26 -122 106 -96 98 -42 C148 -32 146 44 96 54 C70 92 10 92 -6 70 C-34 94 -84 90 -96 60 Z" fill="#fff" ${st(6)}/><circle cx="-104" cy="100" r="15" fill="#fff" ${st(5)}/><circle cx="-132" cy="130" r="9" fill="#fff" ${st(4)}/>`;
const socke = (a, b) => ding(`<path d="M-44 -124 H34 L32 10 C36 34 100 44 108 78 C112 112 60 118 20 108 C-20 98 -50 80 -50 40 Z" fill="${a}" ${st(8)}/><path d="M-44 -124 H34 L33 -86 H-46 Z" fill="${b}" ${st(6)}/><path d="M-47 -50 H33 M-48 -16 H32" stroke="${b}" stroke-width="17"/><path d="M72 46 C100 54 112 76 104 92 C92 112 70 112 62 110 C52 84 56 60 72 46 Z" fill="${b}" ${st(6)}/>`);

const hud = (label, zahl, zeile, id) => `<g id="${id}" style="visibility:hidden">${hudRoh(label, zahl, zeile).replace('filter="url(#schatten)">', '$&<g transform="translate(45 -643) scale(.7)"><rect x="32" y="1312" width="500" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>')}</g></g>`;
const KAPITEL = ['NICHTS', , 'DER EINKAUF', 'DIE TONNE', 'DAS REGAL', 'DIE FRAGE', 'DIE SCHLEIFE', 'DER INHALT', 'DER DECKEL', , 'VIER WÖRTER', 'PAPA', 'ZEHN JAHRE', , 'JEDES JAHR', 'DIESMAL', 'DIE RECHNUNG', , 'DAS INSERAT', 'AMERIKA', , 'EIN TAG', , 'DER WITZ', 'DAS GESCHENK', , 'DAS URTEIL'];

const O = (name, bei, versatz = 0) => ({ name, bei, versatz });
const TOENE = [
  [O('deckel', 0), O('fliegen', 0.25), O('kasse', 'zehn')],
  [O('boing', 'trotzdem'), O('kasse', 'keiner', 0.35)],
  [O('pop', 'Pappe'), O('ding', 'einen', 0.15)],
  [O('whoosh', 'Schachtel'), O('deckel', 'Schachtel', 0.48), O('boing', 'Schachtel', 0.6)],
  [O('sessel', 'Regal', -0.1), O('glitzer', 'Regal')],
  [O('pop', 'anders'), O('pop', 'anders', 0.17)],
  [O('whoosh', 'Schleife'), O('pop', 'Schleife', 0.4), O('fehler', 'nicht', 0.25)],
  [O('fliegen', 'nicht'), O('quietsch', 'Zettel')],
  [O('kritzel', 'vier'), O('kritzel', 'Wörter'), O('kritzel', 'auf'), O('kritzel', 'Deckel')],
  [O('kasse', 'neun'), O('ding', 'neun', 0.3)],
  [O('kritzel', 'Du#2'), O('kritzel', 'wolltest'), O('kritzel', 'ja'), O('kritzel', 'nichts'), O('boom', 'nichts', 0.5)],
  [O('pop', 'denkst'), O('boing', 'Papa')],
  [O('kritzel', 'zehn'), O('kritzel', 'Jahren'), O('pop', 'fragst')],
  [O('boing', 'Nichts')],
  [O('whoosh', 'Jahr'), O('sessel', 'Socken'), O('fehler', 'Socken', 0.35)],
  [O('riser', 'Diesmal'), O('deckel', 'genau', 0.15), O('glitzer', 'genau', 0.3)],
  [O('pop', 'Ein', 0.3), O('deckel', 'rein'), O('kasse', 'zehn')],
  [...[0, 0.17, 0.34, 0.51].map((v) => O('pop', 'zwanzig', v - 0.2)), O('kasse', 'hundertachtzig'), O('scratch', 'Gebühren'), O('boom', 'Steuer', 0.3)],
  [O('handy', 'bezahlt'), O('pop', 'bezahlt', 0.1)],
  [O('scooter', 'Zweitausendfünfzehn'), O('ding', 'Zweitausendfünfzehn', 0.1), O('boing', 'Amerika')],
  [O('kasse', 'fünf', 0.4), O('boing', 'Schachtel', -0.2)],
  [O('riser', 'Nach'), O('jubel', 'einundsiebzigtausend', 0.3), O('kasse', 'einundsiebzigtausend', 0.35)],
  [O('pop', 'hundert'), O('glitzer', 'hundert', 0.3)],
  [O('jubel', 'Witz', -0.15)],
  [O('glitzer', 'Ein')],
  [O('gloeckchen', 'Gesicht', -0.1)],
  [O('whoosh', 'Markier'), O('boing', 'Ich'), O('deckel', 'nichts', 0.42), O('boom', 'nichts', 0.45)],
];
if (saetze.length !== TOENE.length) throw new Error(`${saetze.length} Sätze, aber ${TOENE.length} Tonlisten`);


// Untertitel unten (bis y 1490, darunter liegt die TikTok-Oberfläche, rechts die Knöpfe), die Farbe wechselt mit jedem Satz. Bei den Pointen ist der ganze Satz farbig.
const BUNT = { gelb: '#ffd92e', pink: '#ff86c8', gruen: '#8ff25a', blau: '#62d2ff', orange: '#ff9d3c' };
const FARBEN = ['gelb', 'pink', 'gelb', 'gruen', 'pink', 'blau', 'orange', 'gelb', 'pink', 'gruen', 'gelb', 'orange', 'blau', 'gelb', 'pink', 'gelb', 'gruen', 'gelb', 'pink', 'orange', 'gelb', 'gruen', 'blau', 'pink', 'gelb', 'blau', 'gelb'];
const POINTE = [4, 11, 14, 17, 22, 24, 26]; // Nummern der Sätze
const UT_CSS = `.vollbild .ut,.vollbild .ut.hook{top:auto;bottom:430px;left:40px;right:130px;font-size:80px}` + FARBEN.map((f, i) => `.vollbild [id^="ut${i + 1}_"] span.${POINTE.includes(i + 1) ? 'an' : 'jetzt'},.vollbild [id^="ut${i + 1}_"] span.jetzt,.vollbild [id^="ut${i + 1}_"] span.wichtig{color:${BUNT[f]}}`).join('');

export default (Z) => {
  // Lange Ärmel: Unterarm in Jackenfarbe, Hand in Hautfarbe
  const arm = (f, s, [a, b, l], lang) => { const roh = Z.arm(f, s, a, b, '', l ?? 1); if (!lang) return roh; const q = 'scale(1.25)">'; return Z.arm({ ...f, haut: f.shirt, hautS: f.shirtS }, s, a, b, '', l ?? 1).split(q)[0] + q + roh.split(q)[1]; };
  const arme = (f, [l, r], lang) => arm(f, -1, l, lang) + arm(f, 1, r, lang);
  const rumpf = (f, o, davor = '') => Z.figurD(f, { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o, pose: [null, null] }) + davor;
  // Ganze Figur als ein Bild oder Körper und Arme getrennt, damit die Schachtel dazwischen passt
  const ganz = (f, pose, o = {}, davor = '', lang = 0, vorn = '') => svg(rumpf(f, o, davor) + arme(f, pose, lang) + vorn);
  const zwei = (n, f, pose, o = {}, davor = '', lang = 0) => ({ [n]: svg(rumpf(f, o, davor)), [`${n}_a`]: svg(arme(f, pose, lang)) });
  const KU = { ...Z.FIGUREN2.kumpel }, k = (pose, o, davor, vorn) => ganz(KU, pose, o, davor, 0, vorn), k2 = (n, pose, o, davor) => zwei(n, KU, pose, o, davor);
  const U = [10, 8], H = [40, -80], HOCH = [160, -20], SCHOSS = [24, -70], HUEFTE = [25, -95];
  const sitz = (inhalt) => `<g transform="translate(0 160)">${inhalt}</g>`;
  const pk = (o, davor = '') => sitz(rumpf(PAPA, { nurOben: true, mund: 'flach', brauen: 'normal', ...o }, STRICKJACKE + davor)) + BEINE(PAPA), pa = (pose) => sitz(arme(PAPA, pose, 1));
  const p = (pose, o, davor) => svg(pk(o, davor) + pa(pose)), p2 = (n, pose, o, davor) => ({ [n]: svg(pk(o, davor)), [`${n}_a`]: svg(pa(pose)) });
  const amt = (pose, o = {}, hut = '', vorn = '') => svg(rumpf(AMT, { mund: 'flach', brauen: 'normal', ...o }, SCHLIPS('#c0392f') + hut) + arme(AMT, pose, 1) + vorn);
  const reich = (pose, o) => svg(rumpf(REICH, { mund: 'laecheln', ...o }, SCHLIPS('#e7b84c') + ZYLINDER) + arme(REICH, pose, 1));
  const papaKopf = `<clipPath id="wo"><path d="M-96 60 C-148 52 -146 -12 -104 -20 C-112 -84 -40 -112 -6 -82 C26 -122 106 -96 98 -42 C148 -32 146 44 96 54 C70 92 10 92 -6 70 C-34 94 -84 90 -96 60 Z"/></clipPath><g clip-path="url(#wo)"><rect x="-150" y="-150" width="300" height="300" fill="#ffe2a8"/><g transform="translate(0 532) scale(.82)">${rumpf(PAPA, { mund: 'flach', brauen: 'normal' }, STRICKJACKE)}</g></g><path d="M-96 60 C-148 52 -146 -12 -104 -20 C-112 -84 -40 -112 -6 -82 C26 -122 106 -96 98 -42 C148 -32 146 44 96 54 C70 92 10 92 -6 70 C-34 94 -84 90 -96 60 Z" fill="none" ${st(6)}/>`;
  const blase = ding(`<path d="M-100 -84 H100 Q138 -84 138 -48 V24 Q138 60 100 60 H84 L112 122 L26 60 H-100 Q-138 60 -138 24 V-48 Q-138 -84 -100 -84 Z" fill="#fff" ${st(7)}/>`);
  return {
    sprites: {
      // Kumpel
      k_hebt: k([U, [38, 88]], { mund: 'oh', blick: -1 }), k_hebt2: k([U, [38, 88]], { blick: 0 }), ...k2('k_steht', [U, U], { mund: 'laecheln', blick: -1 }), ...k2('k_nimmt', [[8, 14], U], { blick: -1 }), ...k2('k_hat', [[25, -118], U], { blick: 0 }),
      ...k2('k_halt', [H, H], { mund: 'flach', brauen: 'normal', blick: 1 }), ...k2('k_halt2', [H, H], { mund: 'flach', brauen: 'boese', blick: 0 }), k_wirft: k([[30, -120], [80, 20]], { blick: 1 }), k_staubt: k([[25, -115], [25, -115]], { mund: 'laecheln', blick: 1 }),
      k_waage: k([[20, 100], [20, 100]], { mund: 'skeptisch', blick: 1 }), ...k2('k_schild', [[45, -70], [45, -70]], { mund: 'laecheln', blick: 1 }), ...k2('k_schild2', [[45, -70], [45, -70]], {}), k_denkt: k([U, [42, 158]], { mund: 'oh', blick: 1 }),
      k_schautrein: k([U, U], { mund: 'laecheln', blick: -1 }, RUNTER), k_jubel: k([HOCH, HOCH], {}, EURO), k_zeigt: k([U, [150, -10]], { blick: 1 }), k_will: k([[25, -125], [22, -112]], { mund: 'flach', brauen: 'boese', blick: -1 }), k_schreck: k([HOCH, HOCH], { mund: 'oh', brauen: 'besorgt', blick: -1, schweiss: true }),
      // Kundin, Gäste, der Reiche
      ...zwei('u_halt', KUNDIN, [H, H], { mund: 'skeptisch', blick: 0 }), ...zwei('u_gibt', KUNDIN, [[40, -95], [8, 14]], { blick: 1 }), u_jubel: ganz(KUNDIN, [HOCH, HOCH]), u_lacht: ganz(KUNDIN, [HUEFTE, HUEFTE], {}, KNEIF(KUNDIN) + MAUL), u_lacht0: ganz(KUNDIN, [HUEFTE, HUEFTE], { mund: 'laecheln', blick: -1 }),
      g0_gibt: ganz(GAST[0], [U, [5, 62]], { blick: 1 }), g0_nimmt: ganz(GAST[0], [U, [5, 75]], { mund: 'oh', blick: 1 }), g0_lacht: ganz(GAST[0], [HUEFTE, [25, -118]], {}, KNEIF(GAST[0]) + MAUL), g0_lacht0: ganz(GAST[0], [HUEFTE, U], { mund: 'laecheln', blick: 1 }), g1_oh: ganz(GAST[1], [U, U], { mund: 'oh', blick: 1 }), g2_oh: ganz(GAST[2], [U, U], { mund: 'oh', blick: -1 }),
      c_nimmt: ganz(GAST[4], [[5, 62], U], { blick: -1 }), c_gibt: ganz(GAST[4], [[5, 75], U], { blick: -1 }), ...Object.fromEntries([1, 2, 3, 0].map((g, i) => [`j${i + 1}`, ganz(GAST[g], [HOCH, HOCH], { mund: i % 2 ? 'oh' : 'lachen' })])),
      r_steht: reich([HUEFTE, U], { blick: 0 }), r_zeigt: reich([HUEFTE, [50, 130]], { mund: 'lachen' }), r_lacht0: reich([HUEFTE, HUEFTE], {}), r_lacht: svg(rumpf(REICH, {}, KNEIF(REICH) + MAUL + SCHLIPS('#e7b84c') + ZYLINDER) + arme(REICH, [HUEFTE, [25, -118]], 1)),
      // Papa im Sessel
      ...p2('p_liest', [[70, -140], [70, -140]], {}, RUNTER), p_sitzt: p([SCHOSS, SCHOSS], {}), p_winkt: p([SCHOSS, [60, 100]], { mund: 'laecheln', brauen: 'hoch' }), p_sauer: p([SCHOSS, SCHOSS], { brauen: 'boese' }), ...p2('p_halt', [[50, -105], [50, -105]], { brauen: 'hoch' }, RUNTER), ...p2('p_oeffnet', [[50, -105], [40, 130]], { mund: 'oh', brauen: 'hoch' }, RUNTER),
      ...p2('p_schaut', [[50, -105], [50, -105]], { mund: 'flach', brauen: 'hoch' }, RUNTER), ...p2('p_lacht', [[50, -105], [50, -105]], { brauen: 'hoch' }, KNEIF(PAPA) + MAUL + SCHNAUZER),
      // Der Mann vom Finanzamt
      a_zu: amt([U, U]), a_mappe: amt([U, [30, -80]], { blick: -1 }, '', MAPPE(60, -400, 0.95)), a_greift: amt([[60, 50], [30, -80]], { blick: -1, mund: 'laecheln' }, '', MAPPE(60, -400, 0.95)), a_hut: amt([U, [30, -80]], { blick: -1 }, COWBOY, MAPPE(60, -400, 0.9)), a_da: svg(rumpf(AMT, { mund: 'laecheln', brauen: 'hoch' }, SCHLIPS('#c0392f')) + MAPPE(0, -440, 1) + arme(AMT, [[52, -98], [52, -98]], 1)),
      // Dinge
      p10: preis('10 €'), p1: preis('1 €'), p99: preis('0,99 €'), n10: note('10 €', '#e0654f', '#a32a1c'), d5: note('5 $', '#7cc48a', '#1f7d42'), d100: note('100 $', '#4fb368', '#14602f'), motte1: fluegel(1), motte2: fluegel(0.45),
      m1: ding(`<circle r="96" fill="#d9dce2" ${st(8)}/><circle r="70" fill="#f3c244" ${st(6)}/>${T(0, 27, 76, '1 €')}`), kreuz: ding(`<path d="M-76 -76 L76 76 M76 -76 L-76 76" ${st(60)}/><path d="M-76 -76 L76 76 M76 -76 L-76 76" stroke="#e23d4d" stroke-width="40" stroke-linecap="round"/>`),
      luft: ding(`<rect x="-88" y="-78" width="176" height="156" rx="12" fill="#fff" fill-opacity=".01" stroke="#fff" stroke-width="15" stroke-dasharray="34 22"/>${[[-116, -112], [118, -100], [112, 108]].map(([x, y]) => `<path d="M${x} ${y - 30} L${x + 9} ${y - 9} L${x + 30} ${y} L${x + 9} ${y + 9} L${x} ${y + 30} L${x - 9} ${y + 9} L${x - 30} ${y} L${x - 9} ${y - 9} Z" fill="#ffe27a"/>`).join('')}`),
      kiste: ding(`<rect x="-112" y="-46" width="224" height="166" fill="#17b8a6" ${st(8)}/><rect x="-22" y="-46" width="44" height="166" fill="#fff0c4" ${st(5)}/><rect x="-126" y="-84" width="252" height="52" rx="5" fill="#22cdb9" ${st(8)}/><rect x="-22" y="-84" width="44" height="52" fill="#fff6dc" ${st(5)}/>${paar((s) => `<path d="M0 -88 C${s * 20} -150 ${s * 92} -146 ${s * 74} -106 C${s * 62} -84 ${s * 20} -84 0 -88 Z" fill="#fff6dc" ${st(7)}/>`)}`),
      traene: ding(`<path d="M0 -90 C40 -20 56 10 56 40 C56 74 30 92 0 92 C-30 92 -56 74 -56 40 C-56 10 -40 -20 0 -90 Z" fill="#8fd3ff" ${st(9)}/>`), wolke: ding(WOLKE), wolke_papa: ding(WOLKE + papaKopf), blase, blase_r: blase,
      ...Object.fromEntries([['#e23d4d', '#fff'], ['#2c8fd6', '#ffd23f'], ['#6b6f7c', '#c9ccd4'], ['#2bb3a3', '#fff'], ['#f3a21e', '#7b4fd6'], ['#7a4a2e', '#f0cba8']].map(([a, b], i) => [`sock${i}`, socke(a, b)])),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 1800 }), ARM_VB),
      finger: svg(`<path d="M-62 1800 L-58 40 C-58 10 -36 0 0 0 C36 0 58 10 58 40 L62 1800 Z" fill="#7b4fd6" ${st()}/><path d="M30 1800 L32 40" stroke="#000" stroke-opacity=".15" stroke-width="22"/><rect x="-36" y="-136" width="28" height="100" rx="14" fill="#b97a52" ${st(5)}/><path d="M-38 6 C-46 -30 -44 -66 -20 -68 L24 -68 C46 -66 46 -30 38 6 Z" fill="#b97a52" ${st(5)}/><path d="M-10 -66 V-36 M10 -66 V-36 M28 -62 V-38" ${st(4)}/><path d="M-42 -20 C-30 -40 4 -40 10 -24 C12 -14 0 -8 -34 -4 Z" fill="#c98a62" ${st(4.5)}/><rect x="-50" y="-10" width="100" height="40" rx="14" fill="#7b4fd6" ${st()}/>`, ARM_VB),
    },
    layout: 'vollbild', preis: false,
    css: `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');@font-face{font-family:'Patrick Hand';font-weight:400;src:url(data:font/woff2;base64,${fs.readFileSync(hier('schrift/patrick-hand.woff2')).toString('base64')}) format('woff2')}${UT_CSS}`,
    drei: hier('drei.mjs').pathname,
    teppich: 'teppich', mitStimme: { alle: 0.5, boom: 0.17, riser: 0.3, jubel: 0.35, kritzel: 0.22, fehler: 0.35 }, nachlauf: 1.9, tempo: 0.97,
    // szene.png: Einstellung 1 aus drei.mjs mit k_hebt2, Kamera wo(0, 1.95, 2.0) auf wo(0, 1.2, 0), Brennweite 50, hoch -225, Preisschild auf wo(0.17, 1.02, 0.44)
    titelbild: {
      zeile1: 'Leere Schachteln',
      zeile2: '180 € nebenbei?',
      strich: '180 €', gross1: 112, gross2: 116,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: saetze.map((text, i) => ({
      text, kapitel: KAPITEL[i], hook: i === 0 ? 'ganz' : undefined, whoosh: [2, 3, 11, 12, 15, 19, 24].includes(i) ? undefined : false, pause: i === 25 ? 0.25 : undefined, toene: TOENE[i],
      bild: () => (i === 17 ? DEFS + hud('GEWINN', '180 €', '20 × 9 €', 'h18') : ''), anim: i === 17 ? [{ id: 'h18', typ: 'pop', bei: 'hundertachtzig', von: 1.5, ton: 'ding' }] : undefined,
    })),
  };
};
