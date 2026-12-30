// Folge 26 „Dein Kumpel druckt Geld“ (3D-Drucker, Duo, ca. 45 s). Skript: skript.md, vom Nutzer freigegeben 2026-12-30 („bau das Video stumm im alten Zeichenstil“).
// Bis zum Payoff nie zeigen: dass der Opa Anwalt ist, und welcher Name auf der Rechnung steht.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Check-Karte und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 1160';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const SANS = "Inter, 'DejaVu Sans', sans-serif", MONO = "'JetBrains Mono', monospace";
const T = (x, y, gr, t, f = K, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${gr}" fill="${f}" ${ex}>${t}</text>`;
const st = (b = 6) => `stroke="${K}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"`;
const spiegel = (t) => t + `<g transform="scale(-1 1)">${t}</g>`;

// Opa: Hut, Schnauzer, Strickjacke. Später klappt der Mantel auf.
const OPA = { haut: '#f0c8a8', hautS: '#d6a888', haar: '#d9d4cc', haarL: '#f1eee9', frisur: 'kurz', bart: '#f1eee9', brille: true, shirt: '#b98a5a', shirtS: '#956b40', shirtL: '#d6ae82', hose: '#6f6a64', hoseS: '#59554f', hoseL: '#8a857e', schuh: '#5a3a26', schuhAkzent: '#3e2818' };
const ANZUG = { ...OPA, shirt: '#2b3560', shirtS: '#1e2647', shirtL: '#46548c', hose: '#2b3560', hoseS: '#1e2647', hoseL: '#46548c', schuh: '#1d1b2a' };
const HUT = `<path d="M-60 -726 C-64 -800 -34 -822 0 -808 C34 -822 64 -800 60 -726 Z" fill="#7d8b5a" ${st()}/><path d="M-61 -748 Q0 -728 61 -748 L60 -722 Q0 -704 -60 -722 Z" fill="#4f5b34" ${st(4)}/><path d="M-104 -716 C-70 -744 70 -744 104 -716 C70 -696 -70 -696 -104 -716 Z" fill="#7d8b5a" ${st()}/><path d="M46 -742 q22 -34 40 -30 q-8 24 -32 38 Z" fill="#e23d4d" ${st(4)}/>`;
const FLIEGE = `<path d="M0 -540 L-34 -558 V-520 Z M0 -540 L34 -558 V-520 Z" fill="#e23d4d" ${st(4)}/><circle cy="-540" r="8" fill="#e23d4d" ${st(4)}/>`;
// Offener Mantel links und rechts vom Anzug, Hemd und Krawatte dazwischen
const MANTEL = `<path d="M-24 -560 L0 -470 L24 -560 Z" fill="#fff" ${st(4)}/><path d="M-9 -548 H9 L13 -470 L0 -440 L-13 -470 Z" fill="#e23d4d" ${st(4)}/>${spiegel(`<path d="M-84 -550 C-70 -470 -74 -330 -96 -190 L-176 -206 C-150 -330 -136 -470 -110 -530 Z" fill="#b98a5a" ${st()}/><path d="M-94 -480 C-94 -380 -108 -290 -124 -214" fill="none" stroke="#956b40" stroke-width="9" stroke-linecap="round"/>`)}<circle cx="52" cy="-486" r="15" fill="#ffc83d" ${st(4)}/>${T(52, -478, 24, '§')}`;
const STOCK = `<g transform="translate(0 30)"><path d="M0 -20 V330" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M0 -20 V330" stroke="#8a5a32" stroke-width="12" stroke-linecap="round"/><path d="M0 -14 C0 -54 -46 -54 -46 -14" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M0 -14 C0 -54 -46 -54 -46 -14" fill="none" stroke="#8a5a32" stroke-width="12" stroke-linecap="round"/></g>`;
// Leute im Hintergrund vom Flohmarkt
const mensch = (haut, haar, frisur, shirt, hose, ex = {}) => ({ haut, hautS: haut, haar, haarL: haar, frisur, shirt, shirtS: shirt, shirtL: shirt, hose, hoseS: hose, hoseL: hose, schuh: '#4a4458', schuhAkzent: '#8a8398', ...ex });
const LEUTE = [mensch('#e8b48f', '#5a3a26', 'kurz', '#e8743f', '#4a5a78'), mensch('#8a5a3c', '#241a18', 'bob', '#f2c84b', '#6b4a7a'), mensch('#f1c4a3', '#b9b2a8', 'glatze', '#5a8fd0', '#8a7a66', { brille: true, bart: '#d8d2ca' }), mensch('#f0cba8', '#a8452e', 'bob', '#7fb069', '#3f4a66', { ohrring: '#fff' }), mensch('#b97a52', '#1e1410', 'kurz', '#d9607a', '#54606e'), mensch('#f3cfb3', '#6b4a38', 'kurz', '#6fb5b0', '#7a5a48', { brille: true })];
const LPOSE = [['unten', 1], ['hueften', -1], [[[10, 8], [25, 148]], -1], [[[24, -88], [24, -88]], 1], [[[10, 8], [95, 0]], -1], ['unten', 0]];
const WICKLER = [[-52, -730, -30], [-22, -760, -12], [14, -766, 6], [48, -744, 26], [-72, -690, -60], [70, -700, 58]].map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-19" y="-14" width="38" height="28" rx="10" fill="#ff7fb0" ${st(4)}/><path d="M-8 -14 V14 M2 -14 V14 M11 -14 V14" stroke="#c9487c" stroke-width="3"/></g>`).join('');
const EURO = [-24, 24].map((x) => `<circle cx="${x}" cy="-660" r="21" fill="#fff" ${st(4)}/>${T(x, -647, 38, '€', '#1f9d55')}`).join('');
const RINGE = [-24, 24].map((x) => `<path d="M${x - 15} -636 Q${x} -624 ${x + 15} -636" fill="none" stroke="#8d78a8" stroke-width="6" stroke-linecap="round"/>`).join('');
const SCHEIN20 = (s = 1.3) => `<g transform="translate(0 50) rotate(180) scale(${s})"><rect x="-52" y="-34" width="104" height="60" rx="5" fill="#8fb8e0" ${st(4)}/><rect x="-44" y="-26" width="88" height="44" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>${T(0, 11, 36, '20 €', '#1d3f66')}</g>`;
const TASSE = `<g transform="translate(0 46) rotate(180)"><path d="M26 -34 C58 -36 58 6 26 4" fill="none" ${st(16)}/><path d="M26 -34 C58 -36 58 6 26 4" fill="none" stroke="#ffd23f" stroke-width="7"/><rect x="-28" y="-50" width="56" height="66" rx="8" fill="#ffd23f" ${st(5)}/><ellipse cy="-48" rx="25" ry="8" fill="#5a3422" ${st(3)}/><path d="M-10 -68 q-10 -14 0 -26 M10 -68 q-10 -14 0 -26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
const KASSE = `<g transform="translate(0 -440)"><rect x="-92" y="-44" width="184" height="104" rx="12" fill="#e23d4d" ${st()}/><path d="M-92 -6 H92" ${st(5)}/><rect x="-18" y="-20" width="36" height="34" rx="6" fill="#ffc83d" ${st(4)}/>${[-60, -34, 34, 60].map((x, i) => `<rect x="${x - 18}" y="${-84 + (i % 2) * 8}" width="36" height="48" fill="#8fb8e0" transform="rotate(${(i - 1.5) * 10} ${x} -60)" ${st(4)}/>`).join('')}<rect x="-92" y="-44" width="184" height="16" fill="#b32a38" ${st(4)}/></g>`;
const HERZEN = [[-128, -690, 1], [128, -720, 1.2], [160, -610, 0.8]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 24 C-38 0 -30 -28 -12 -28 C-4 -28 0 -20 0 -15 C0 -20 4 -28 12 -28 C30 -28 38 0 0 24 Z" fill="#ff3d6e" ${st(5)}/>`).join('');

const KARTE = (titel, zeilen, p) => `<g filter="url(#schatten)"><rect x="70" y="1170" width="830" height="${120 + zeilen.length * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="${K}" stroke-width="6"/><text x="485" y="1242" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="${K}">${titel}</text>${zeilen.map(([z, f, da], i) => `<g id="${p}${i}"${da ? '' : ' style="visibility:hidden"'}><rect x="98" y="${1270 + i * 100}" width="774" height="84" rx="16" fill="${f}"/>${T(485, 1328 + i * 100, 48, z, '#fff')}</g>`).join('')}</g>`;
const ENDE = `<g filter="url(#schatten)"><rect x="70" y="1170" width="830" height="330" rx="28" fill="#d8352b" stroke="${K}" stroke-width="6"/>${T(485, 1250, 46, 'Opa zahlt nichts. Übrig:', '#fff')}${T(485, 1430, 176, '−1.300 €', '#fff')}</g>`;
const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(33 148) scale(.84)"><rect x="32" y="1312" width="500" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const STAND = (label, zahl, zeile) => hud(label, zahl, zeile); // läuft an derselben Stelle weiter, bis die nächste Zahl kommt
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
const pop = (id, bei, ton = 'ding', o = {}) => ({ id, typ: 'pop', bei, von: 1.5, ton, ...o });
const leer = () => '';

export default (Z) => {
  // Turbofrosch als Zeichnung (Handyspiel, Figuren in Händen): Umhang, Rennbrille, Blitz
  const tf = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-46 -10 C-104 20 -110 70 -92 92 L92 92 C110 70 104 20 46 -10 Z" fill="#e23d4d" ${st(5)}/>${Z.froschD(0, 0, 1, {})}<path d="M-78 -58 H78" ${st(14)}/><path d="M-78 -58 H78" stroke="#e23d4d" stroke-width="7"/>${[-32, 32].map((c) => `<circle cx="${c}" cy="-60" r="25" fill="#fff" ${st(16)}/><circle cx="${c}" cy="-60" r="25" fill="#fff" stroke="#e23d4d" stroke-width="9"/><circle cx="${c + 2}" cy="-58" r="10" fill="${K}"/><circle cx="${c + 6}" cy="-62" r="3.5" fill="#fff"/>`).join('')}<path d="M10 10 L-14 36 H0 L-8 60 L18 30 H4 Z" fill="#ffd23f" ${st(3.5)}/></g>`;
  const INHAND = (s = 0.62) => tf(0, 74, s, 180);
  const VORN = [24, -88], HALT = [25, 148], UNTEN = [10, 8];
  const k = (o, davor = '', hinter = '') => svg(hinter + Z.figurD('kumpel', { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o }) + davor);
  const kd = (o, davor = '') => svg(Z.figurD('kundin', { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o }) + WICKLER + davor);
  const opa = (o, davor = '', f = OPA) => svg(Z.figurD(f, { x: 0, y: 0, mund: 'laecheln', brauen: 'hoch', ...o }) + HUT + (f === OPA ? FLIEGE : '') + davor);
  return {
    sprites: {
      tf: svg(tf(0, 0, 1), '-125 -110 250 215'),
      k_euro: k({ pose: [VORN, VORN] }, EURO), k_reibt: k({ pose: [[19, -97], [30, -80]] }, EURO), k_zeigt: k({ pose: [[78, -8], VORN], blick: -1 }, EURO), k_jubel: k({ pose: 'hoch' }, EURO), k_oh: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true }),
      k_frosch: k({ pose: [[25, -95], HALT], blick: 1, extraR: INHAND(0.8) }), k_ruft: k({ pose: [HALT, HALT], extraL: INHAND(), extraR: INHAND() }),
      k_kasse: k({ pose: [VORN, VORN], mund: 'oh' }, KASSE + HERZEN), k_nacht: k({ pose: [[25, -95], HALT], extraR: TASSE }, EURO + RINGE),
      k_schreibt: k({ pose: [[34, -96], [30, -72]], mund: 'laecheln', blick: 0 }), k_grinst: k({ pose: [[34, -96], [30, -72]], blick: -1 }),
      k_bauch: k({ pose: [[34, -78], [34, -78]], mund: 'flach', brauen: 'besorgt', blick: -1, schweiss: true }, `<path d="M-128 -410 C-140 -520 -70 -546 0 -544 C70 -546 140 -520 128 -410 C120 -330 60 -312 0 -314 C-60 -312 -120 -330 -128 -410 Z" fill="#f4f4f6" ${st()}/><path d="M-84 -470 Q-60 -440 -88 -400 M70 -480 Q92 -440 74 -390 M-20 -372 Q10 -350 44 -366" fill="none" stroke="#c9cad1" stroke-width="8" stroke-linecap="round"/>${tf(0, -556, 0.62)}<path d="M-46 -540 Q0 -500 46 -540 L56 -496 Q0 -470 -56 -496 Z" fill="#f4f4f6"/><path d="M-46 -540 Q0 -500 46 -540" fill="none" ${st()}/>`),
      k_sagt: k({ pose: 'ratlos' }), k_sagt2: k({ pose: 'ratlos', mund: 'laecheln' }), k_wow: k({ pose: [[42, 172], [42, 172]], mund: 'oh' }, EURO), k_leer: k({ pose: 'ratlos', mund: 'flach', brauen: 'besorgt' }),
      kd_kauft: kd({ pose: [UNTEN, HALT], extraR: SCHEIN20() }), kd_hat: kd({ pose: [VORN, VORN] }), schein: svg(SCHEIN20(1), '-60 16 120 76'), kd_drei: kd({ pose: [HALT, HALT], extraL: INHAND(0.8), extraR: INHAND(0.8) }), kd_naja: kd({ pose: 'hueften', mund: 'eklig', brauen: 'besorgt', blick: 1 }),
      opa_foto: opa({ pose: [UNTEN, [25, 148]], extraR: `<g transform="translate(0 44) rotate(180)"><rect x="-36" y="-76" width="72" height="124" rx="13" fill="${K}" ${st(5)}/><circle cx="-15" cy="-56" r="9" fill="#8fd3ff" ${st(3)}/><circle cx="14" cy="-56" r="7" fill="#fff6c9"/></g>`, extraL: STOCK }),
      opa_winkt: opa({ pose: [UNTEN, [150, -40]], extraL: STOCK }), opa_gibt: opa({ pose: [UNTEN, null], extraL: STOCK, mund: 'lachen' }), opa_wartet: opa({ pose: [UNTEN, [24, -88]], extraL: STOCK }), opa_arm: svg(Z.arm(OPA, 1, 20, -84)),
      ...Object.fromEntries(LEUTE.map((o, i) => [`g${i}`, svg(Z.figurD(o, { x: 0, y: 0, pose: LPOSE[i][0], blick: LPOSE[i][1], mund: i % 2 ? 'lachen' : 'laecheln' }))])),
      opa_anzug: opa({ pose: [[48, -20], [48, -20]], brauen: 'boese', mund: 'flach' }, MANTEL, ANZUG), opa_schaut: opa({ pose: [[25, -95], [25, -95]], blick: 1, brauen: 'boese', mund: 'flach' }, MANTEL, ANZUG),
      fuesse: svg([-1, 1].map((q) => `<g transform="translate(${q * 88} 0) scale(${q} 1) rotate(8)"><path d="M-46 40 C-58 -30 -56 -90 -34 -112 C0 -130 44 -118 54 -84 C64 -40 52 0 46 40 Z" fill="#b97a52" ${st(5)}/>${[[-30, -120, 24], [4, -128, 17], [28, -118, 15], [46, -102, 13], [60, -84, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b97a52" ${st(5)}/><ellipse cx="${x}" cy="${y - r * 0.35}" rx="${r * 0.5}" ry="${r * 0.4}" fill="#f0c3ac"/>`).join('')}</g>`).join(''), '-200 -180 400 220'),
      k_tanz: k({ pose: [[25, -95], [150, -30]] }, tf(0, -826, 0.8)),
      tf_boss: svg(`<path d="M-120 -440 C-230 -300 -250 -120 -220 -20 L220 -20 C250 -120 230 -300 120 -440 Z" fill="#e23d4d" ${st(9)}/><path d="M-150 -30 C-170 -120 -100 -160 -60 -120 L60 -120 C100 -160 170 -120 150 -30 Z" fill="#46a133" ${st(9)}/><path d="M-150 -200 C-160 -400 -90 -470 0 -470 C90 -470 160 -400 150 -200 C140 -90 80 -60 0 -60 C-80 -60 -140 -90 -150 -200 Z" fill="#5cbf45" ${st(9)}/><path d="M-96 -180 C-96 -100 96 -100 96 -180 C96 -300 -96 -300 -96 -180 Z" fill="#c9eba0"/><path d="M-230 -8 C-230 -60 -60 -60 -50 -8 Z M230 -8 C230 -60 60 -60 50 -8 Z" fill="#4fae3a" ${st(9)}/><ellipse cy="-520" rx="196" ry="130" fill="#5cbf45" ${st(9)}/><circle cx="-90" cy="-622" r="70" fill="#5cbf45" ${st(9)}/><circle cx="90" cy="-622" r="70" fill="#5cbf45" ${st(9)}/><path d="M-196 -616 H196" ${st(40)}/><path d="M-196 -616 H196" stroke="#e23d4d" stroke-width="22"/>${[-90, 90].map((x) => `<circle cx="${x}" cy="-618" r="60" fill="#fff" ${st(38)}/><circle cx="${x}" cy="-618" r="60" fill="#fff" stroke="#e23d4d" stroke-width="22"/><circle cx="${x * 0.86}" cy="-606" r="24" fill="${K}"/><circle cx="${x * 0.86 + 8}" cy="-614" r="8" fill="#fff"/>`).join('')}<path d="M-158 -676 L-34 -632 M158 -676 L34 -632" ${st(22)}/><path d="M-80 -452 Q0 -500 80 -452" fill="none" ${st(11)}/><path d="M-176 -330 C-190 -250 -120 -230 -40 -250 L96 -286 M176 -330 C190 -240 110 -210 20 -236 L-96 -272" fill="none" ${st(64)}/><path d="M176 -330 C190 -240 110 -210 20 -236 L-96 -272" fill="none" stroke="#4fae3a" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M-176 -330 C-190 -250 -120 -230 -40 -250 L96 -286" fill="none" ${st(64)}/><path d="M-176 -330 C-190 -250 -120 -230 -40 -250 L96 -286" fill="none" stroke="#5cbf45" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>`, '-300 -760 600 790'),
      du: svg(Z.figurD('macherin', { x: 0, y: 0, nurOben: true, pose: 'hueften', mund: 'lachen', brauen: 'hoch' }), '-190 -790 380 450'),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 1000 }), ARM_VB),
    },
    layout: 'vollbild', preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung', mitStimme: { alle: 0.65, boom: 0.25, riser: 0.45, jubel: 0.45 }, nachlauf: 0.35, tempo: 0.86, // stumm so schnell, dass die Folge unter 45 s bleibt
    // szene.png: Hook-Bild aus drei.mjs mit fertigem Frosch, Kamera zi(0.05, 1.42, 1.7) auf zi(0.05, 1.355, -0.1), w: [1, 1.01], tx: 0.17
    titelbild: {
      zeile1: 'Ein 3D-Drucker',
      zeile2: '6.000 € im Monat?',
      strich: '6.000 €', gross1: 118, gross2: 100,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'GELD DRUCKEN', hook: true, text: 'Dein Kumpel *druckt* Geld.', bild: () => DEFS, toene: [{ name: 'scooter', bei: 'Dein' }, { name: 'kasse', bei: 'Geld' }] },
      { text: 'Du *verkaufst* es.', bild: leer, toene: [{ name: 'pop', bei: 'verkaufst' }, { name: 'ding', bei: 'es' }] },
      { kapitel: 'DER DRUCKER', text: 'Euer 3D-Drucker hat *zweihundert Euro* gekostet.', bild: () => DEFS + H('AUSGEGEBEN', '−200 €', 'gebraucht gekauft', 'h2'), anim: [pop('h2', 'zweihundert', 'kasse')], toene: [{ name: 'boom', bei: 'Euer' }, { name: 'boing', bei: 'gekostet' }] },
      { text: 'Raus kommt: der *Turbofrosch* aus dem *Handyspiel*.', bild: leer, toene: [{ name: 'quaken', bei: 'Turbofrosch' }, { name: 'glitzer', bei: 'Turbofrosch' }, { name: 'handy', bei: 'Handyspiel' }] },
      { kapitel: 'DIE RECHNUNG', text: 'Material: *ein Euro*.', bild: () => DEFS + H('MATERIAL', '1 €', 'pro Frosch', 'h4'), anim: [pop('h4', 'ein')] },
      { text: 'Verkauft: für *zwanzig*.', bild: () => DEFS + H('VERKAUFT FÜR', '20 €', 'pro Frosch', 'h5'), anim: [pop('h5', 'zwanzig', 'kasse')], toene: [{ name: 'stempel', bei: 'Verkauft' }] },
      { kapitel: 'FLOHMARKT', text: '*Flohmarkt*.', bild: leer, toene: [{ name: 'gloeckchen', bei: 'Flohmarkt' }] },
      { text: 'Nach einer *Stunde*: *alle weg*.', bild: () => DEFS + H('KASSE', '200 €', '10 × 20 €', 'h7'), anim: [pop('h7', 'alle', 'kasse')], toene: [0, 0.16, 0.32].map((v) => ({ name: 'pop', bei: 'Stunde', versatz: v })) },
      { text: 'Nur ein *Opa* fotografiert deinen Stand.', bild: () => DEFS + `<g id="h8">${STAND('KASSE', '200 €', '10 × 20 €')}</g>`, anim: [{ id: 'h8', typ: 'weg', bei: 'deinen' }], toene: [{ name: 'scratch', bei: 'Nur' }, { name: 'deckel', bei: 'fotografiert' }, { name: 'riser', bei: 'deinen' }] },
      { kapitel: 'TAG UND NACHT', text: 'Jetzt druckt dein *Kumpel* Tag und *Nacht*.', bild: leer, toene: [{ name: 'scooter', bei: 'druckt' }, { name: 'zirpen', bei: 'Nacht' }] },
      { text: 'Du *schläfst* daneben.', bild: () => DEFS + STAND('KASSE', '200 €', '10 × 20 €'), toene: [{ name: 'quaken', bei: 'daneben' }] },
      { whoosh: false, text: 'Das wären *sechstausend Euro* im Monat.', bild: () => DEFS + `<g id="h11a">${STAND('KASSE', '200 €', '10 × 20 €')}</g>` + H('HOCHGERECHNET', '6.000 €', 'Umsatz im Monat', 'h11'), anim: [{ id: 'h11a', typ: 'weg', bei: 'sechstausend' }, pop('h11', 'sechstausend', 'kasse')], toene: [{ name: 'jubel', bei: 'sechstausend' }] },
      { kapitel: 'DER OPA', text: 'Dann schreibt der *Opa*: „Ich nehme *hundert*.“', bild: leer, toene: [{ name: 'handy', bei: 'Dann' }, { name: 'handy', bei: 'Ich' }, { name: 'boom', bei: 'hundert' }] },
      { text: '*Zweitausend Euro*!', bild: () => DEFS + H('GROSSAUFTRAG', '2.000 €', '100 × 20 €', 'h13'), anim: [pop('h13', 'Zweitausend', 'kasse')], toene: [{ name: 'jubel', bei: 'Euro' }] },
      { text: 'Nur mit *Rechnung*.', bild: leer, toene: [{ name: 'handy', bei: 'nur' }] },
      { text: 'Die schreibt dein *Kumpel*.', bild: () => DEFS + STAND('GROSSAUFTRAG', '2.000 €', '100 × 20 €'), toene: [{ name: 'kritzel', bei: 'schreibt' }, { name: 'boing', bei: 'Kumpel' }] },
      { kapitel: '10 NÄCHTE', text: 'Zehn *Nächte* später holt er sie ab.', bild: () => DEFS + STAND('GROSSAUFTRAG', '2.000 €', '100 × 20 €'), toene: [...[0, 0.22, 0.44, 0.66].map((v) => ({ name: 'pop', bei: 'Zehn', versatz: v })), { name: 'klingel', bei: 'holt' }] },
      { text: 'Und gibt dir einen dicken *Umschlag*.', bild: leer, toene: [{ name: 'ding', bei: 'Umschlag' }] },
      { kapitel: 'IM UMSCHLAG', text: 'Kein *Geld* drin.', bild: leer, toene: [{ name: 'deckel', bei: 'Kein' }] },
      { whoosh: false, pause: 0.8, text: 'Eine *Abmahnung*.', bild: leer, toene: [{ name: 'boom', bei: 'Abmahnung' }, { name: 'fehler', bei: 'Abmahnung', versatz: 0.3 }] },
      { pause: 0.5, text: 'Der *Opa* ist der Anwalt vom *Turbofrosch*.', bild: () => DEFS + STAND('ABMAHNUNG', '−1.300 €', 'statt 2.000 €'), toene: [{ name: 'scratch', bei: 'Der' }, { name: 'boom', bei: 'der#2' }, { name: 'quaken', bei: 'Turbofrosch' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Bekannte Figuren? *Nur mit Erlaubnis*.', bild: () => DEFS + `<g id="ck" style="visibility:hidden">${KARTE('DEUTSCHLAND-CHECK', [['Bekannte Figur verkaufen?', '#5a6a80', 1], ['Nur mit Erlaubnis!', '#d8352b']], 'c')}</g>`, anim: [pop('ck', 'Bekannte', 'pop', { von: 0.8 }), pop('c1', 'Nur', 'stempel', { von: 1.3 })], toene: [{ name: 'deckel', bei: 'Bekannte' }] },
      { kapitel: 'DER ZETTEL', pause: 0.3, text: 'Auf der *Rechnung*: *dein Name*.', bild: leer, toene: [{ name: 'deckel', bei: 'Auf' }, { name: 'riser', bei: 'der' }, { name: 'boom', bei: 'dein' }] },
      { pause: 0.3, whoosh: false, text: 'Dein Kumpel: „Klingt *seriöser*.“', bild: leer, toene: [{ name: 'boing', bei: 'Klingt' }] },
      { kapitel: 'NEUE IDEE', pause: 0.3, text: 'Jetzt druckt er *dich*.', bild: leer, toene: [{ name: 'scooter', bei: 'Jetzt' }, { name: 'glitzer', bei: 'dich' }] },
      { text: 'Keiner *kauft*.', bild: () => DEFS + `<g id="ab" style="visibility:hidden">${ENDE}</g>` + Z.stempel(540, 985, 'FLOP', { gross: 150, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), toene: [{ name: 'zirpen', bei: 'Keiner' }] },
      { kapitel: 'DAS URTEIL', pause: 1.2, text: 'Markier den mit dem *3D-Drucker*.', bild: () => DEFS, anim: [pop('ab', -1.2, 'fehler', { von: 0.8 }), pop('st', -0.65, 'stempel', { von: 2 })], toene: [{ name: 'pop', bei: 'Markier' }, { name: 'scooter', bei: 'dem' }] },
    ],
  };
};
