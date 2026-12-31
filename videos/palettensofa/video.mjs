// Folge 27 „Dein Kumpel findet Paletten“ (Palettensofa, Duo, ca. 45 s). Skript: skript.md, vom Nutzer freigegeben 2026-12-31 („Video stumm bauen“).
// Bis zur Auflösung nie zeigen: wo der Kumpel die Paletten holt. Keine echte Verleihfirma, kein Logo.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt nur Zähler und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 1160';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const SANS = "Inter, 'DejaVu Sans', sans-serif";
const T = (x, y, gr, t, f = K, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${gr}" fill="${f}" ${ex}>${t}</text>`;
const st = (b = 6) => `stroke="${K}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"`;
const paar = (f) => [-1, 1].map(f).join('');

// Rosi: roter Dutt, Kreolen, mintgrünes Kleid, weiße Schürze
const ROSI = { haut: '#eab592', hautS: '#cf9672', haar: '#b8432f', haarL: '#dc6a50', frisur: 'bob', ohrring: '#ffc83d', shirt: '#4fbfa5', shirtS: '#369a83', shirtL: '#8fe0cd', hose: '#3f4a66', hoseS: '#303950', hoseL: '#5a6788', schuh: '#ffffff', schuhAkzent: '#e23d4d' };
const DUTT = `<circle cy="-790" r="44" fill="#b8432f" ${st()}/><path d="M-22 -806 q22 -20 44 0 M-26 -784 q26 -16 52 0" fill="none" stroke="#dc6a50" stroke-width="5" stroke-linecap="round"/>`;
const SCHUERZE = `<path d="M-46 -546 L-40 -470 M46 -546 L40 -470" stroke="${K}" stroke-width="22"/><path d="M-46 -546 L-40 -470 M46 -546 L40 -470" stroke="#fff" stroke-width="12"/><path d="M-54 -476 H54 L62 -400 L80 -220 Q0 -196 -80 -220 L-62 -400 Z" fill="#fff" ${st()}/><path d="M-40 -330 H40 V-280 Q0 -260 -40 -280 Z" fill="#f3efe8" ${st(4)}/><path transform="translate(0 -424) scale(.8)" d="M0 24 C-38 0 -30 -28 -12 -28 C-4 -28 0 -20 0 -15 C0 -20 4 -28 12 -28 C30 -28 38 0 0 24 Z" fill="#e23d4d" ${st(4)}/>`;
// Fahrer: orange Warnweste, blaue Schirmmütze, Vollbart
const FAHRER = { haut: '#d99c74', hautS: '#bb7f59', haar: '#3a2a22', haarL: '#5c4538', frisur: 'kurz', bart: '#3a2a22', shirt: '#ff7a1f', shirtS: '#d95f0c', shirtL: '#ffa564', hose: '#39415a', hoseS: '#2b3247', hoseL: '#525c7a', schuh: '#5a4632', schuhAkzent: '#3a2c1e' };
const MUETZE = `<path d="M-66 -704 C-74 -790 -30 -800 0 -800 C30 -800 74 -790 66 -704 Q0 -728 -66 -704 Z" fill="#2c57b8" ${st()}/><path d="M-72 -704 Q0 -736 72 -704 Q84 -680 60 -682 Q0 -704 -60 -682 Q-84 -680 -72 -704 Z" fill="#1f418f" ${st()}/><circle cy="-798" r="8" fill="#1f418f" ${st(4)}/>`;
const VOLLBART = `<path d="M-54 -628 C-56 -580 -28 -556 0 -556 C28 -556 56 -580 54 -628 C40 -612 24 -622 0 -622 C-24 -622 -40 -612 -54 -628 Z" fill="#3a2a22" ${st(5)}/><path d="M-15 -596 Q0 -602 15 -596" fill="none" stroke="#f1b9a0" stroke-width="7" stroke-linecap="round"/>`;
const WESTE = `<path d="M-94 -440 Q0 -424 94 -440 L94 -410 Q0 -394 -94 -410 Z" fill="#fff36b" ${st(4)}/><path d="M-58 -556 L-52 -430 M58 -556 L52 -430" stroke="${K}" stroke-width="24"/><path d="M-58 -553 L-52 -434 M58 -553 L52 -434" stroke="#fff36b" stroke-width="16"/>`;

const mensch = (haut, haar, frisur, shirt, hose, ex = {}) => ({ haut, hautS: haut, haar, haarL: haar, frisur, shirt, shirtS: shirt, shirtL: shirt, hose, hoseS: hose, hoseL: hose, schuh: '#4a4458', schuhAkzent: '#8a8398', ...ex });
const LEUTE = [mensch('#e8b48f', '#5a3a26', 'kurz', '#e8743f', '#4a5a78'), mensch('#8a5a3c', '#241a18', 'bob', '#f2c84b', '#6b4a7a'), mensch('#f1c4a3', '#b9b2a8', 'glatze', '#7fb069', '#8a7a66', { bart: '#d8d2ca' }), mensch('#f0cba8', '#e2b04a', 'bob', '#d9607a', '#3f4a66', { ohrring: '#fff' }), mensch('#b97a52', '#1e1410', 'kurz', '#6fb5b0', '#54606e'),
  mensch('#f3cfb3', '#8a8f9c', 'bob', '#5a8fd0', '#6b4a7a'), mensch('#c98f68', '#2a1c16', 'kurz', '#e8c14a', '#4a5a78', { bart: '#2a1c16' }), mensch('#e9bd99', '#6b4a38', 'bob', '#7fb069', '#54606e', { brille: true })];
const LAPTOPMANN = mensch('#f3cfb3', '#7a4a2e', 'kurz', '#8d6fc0', '#6a5a4a', { brille: true });
// Augen zu: Hautfleck über die Augen, darauf ein Bogen
const ZU = (o) => paar((s) => `<ellipse cx="${s * 24}" cy="-660" rx="16" ry="18" fill="${o.haut}"/><path d="M${s * 24 - 13} -660 q13 13 26 0" fill="none" ${st(5)}/>`);
// Sitzende Figur: Oberkörper abgesenkt, Knie nach vorn
const BEINE = (o) => paar((s) => `<path d="M${s * 6} -200 C${s * 4} -240 ${s * 78} -244 ${s * 78} -200 L${s * 66} -50 L${s * 14} -50 Z" fill="${o.hose}" ${st()}/><path d="M${s * 20} -206 q${s * 22} -18 ${s * 44} 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="6"/><path d="M${s * 80} -4 C${s * 82} -46 ${s * 64} -58 ${s * 42} -58 L${s * 10} -58 L${s * 8} -4 Z" fill="${o.schuh}" ${st()}/>`);
const LAPTOP = `<path d="M-92 -330 H92 L82 -212 H-82 Z" fill="#c9ced8" ${st()}/><circle cy="-272" r="13" fill="#8a93a5" ${st(4)}/><path d="M-100 -214 H100 L92 -196 H-92 Z" fill="#8a93a5" ${st(5)}/>`;

const TASCHENLAMPE = `<g transform="translate(0 30)"><rect x="-17" y="-34" width="34" height="96" rx="8" fill="#e23d4d" ${st(5)}/><path d="M-17 58 H17 L30 96 H-30 Z" fill="#3c3950" ${st(5)}/><ellipse cy="98" rx="29" ry="10" fill="#fff6b8" ${st(5)}/><rect x="-7" y="0" width="14" height="20" rx="5" fill="#fff" ${st(3)}/></g>`;
const SCHEINE = (n = 3) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i - (n - 1) / 2) * 24}) translate(0 -38)"><rect x="-30" y="-52" width="60" height="100" rx="6" fill="#7cc48a" ${st(5)}/><rect x="-22" y="-44" width="44" height="84" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><circle cy="-2" r="17" fill="#fff" fill-opacity=".85"/>${T(0, 9, 32, '€', '#1f7d42')}</g>`).join('');
const HOERER = `<g transform="translate(0 22)"><rect x="-26" y="-58" width="52" height="112" rx="11" fill="${K}" ${st(5)}/><circle cx="-10" cy="-42" r="6" fill="#8fd3ff"/></g>`;
const EURO = paar((s) => `<circle cx="${s * 24}" cy="-660" r="21" fill="#fff" ${st(4)}/>${T(s * 24, -647, 38, '€', '#1f9d55')}`);

const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(33 148) scale(.84)"><rect x="32" y="1312" width="500" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const STAND = (label, zahl, zeile, id) => DEFS + `<g id="${id}">${hud(label, zahl, zeile)}</g>`; // bleibt an derselben Stelle stehen, bis die nächste Zahl kommt
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
const pop = (id, bei, ton = 'ding', o = {}) => ({ id, typ: 'pop', bei, von: 1.5, ton, ...o });
const weg = (id, bei) => ({ id, typ: 'weg', bei });
const leer = () => '';
const K150 = ['KASSE', '150 €', 'ein Sofa verkauft'], K1650 = ['KASSE', '1.650 €', 'elf Sofas verkauft'];

export default (Z) => {
  const VORN = [24, -88], UNTEN = [10, 8], TRAGEN = [35, -25], ACHSEL = [30, 78];
  const k = (o, davor = '', hinter = '') => svg(hinter + Z.figurD('kumpel', { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o }) + davor);
  // Schürze unter die Arme: Figur ohne Arme, Schürze, dann die Arme
  const mitArmen = (o, f, davor, kopfzeug = '') => { const [l, r] = o.pose; return svg((f === ROSI ? DUTT : '') + Z.figurD(f, { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o, pose: [null, null] }) + davor + Z.arm(f, -1, l[0], l[1], o.extraL ?? '', l[2] ?? 1) + Z.arm(f, 1, r[0], r[1], o.extraR ?? '', r[2] ?? 1) + kopfzeug); };
  const ros = (o) => mitArmen(o, ROSI, SCHUERZE);
  const fah = (o) => mitArmen({ mund: 'flach', brauen: 'boese', ...o }, FAHRER, WESTE, VOLLBART + MUETZE);
  const sitz = (f, o, davor = '', hinter = '', oben = '') => svg(`<g transform="translate(0 160)">${hinter}${Z.figurD(f, { x: 0, y: 0, nurOben: true, mund: 'lachen', brauen: 'hoch', ...o })}${oben}</g>${BEINE(f)}${davor}`);
  const SPOSE = [[[35, -60], UNTEN], [[24, -70], [24, -70]], [[24, -70], [24, -70]], [[30, -95], [30, -95]], [[24, -70], [150, -40]]];
  // Zeigefinger direkt in die Kamera: Unterarm verkürzt, Faust groß
  const ZEIGT = `<path d="M62 -552 C120 -566 158 -520 150 -462 L140 -400 L62 -400 L56 -470 Z" fill="#f4f4f6" ${st()}/><path d="M66 -420 H138" ${st(4)}/><g transform="translate(100 -372) scale(1.25)"><path d="M-46 -30 C-50 -62 50 -62 48 -26 L42 58 C30 78 -26 78 -38 56 Z" fill="#e9b994" ${st()}/>${[[42, 58], [18, 70], [-6, 78]].map(([y, b]) => `<rect x="${-b / 2 + 4}" y="${y}" width="${b}" height="25" rx="12" fill="#e9b994" ${st(4.5)}/>`).join('')}<path d="M-44 -8 C-70 -4 -68 34 -40 36 L-10 30 C2 26 0 10 -12 10 L-32 8 Z" fill="#f0c5a3" ${st(4.5)}/><circle cx="6" cy="-24" r="37" fill="#f3cbaa" ${st(6.5)}/><path d="M-12 -34 C-12 -56 24 -56 24 -34 C18 -26 -6 -26 -12 -34 Z" fill="#fde9dc" ${st(4)}/></g>`;
  return {
    sprites: {
      k_schleppt: k({ pose: [TRAGEN, TRAGEN], blick: -1 }), k_schleppt2: k({ pose: [TRAGEN, TRAGEN], blick: 0, mund: 'laecheln' }),
      k_zuckt: k({ pose: [ACHSEL, ACHSEL], blick: 1, mund: 'laecheln' }), k_steht: k({ pose: 'unten', blick: 0, mund: 'laecheln' }),
      k_jubel: k({ pose: 'hoch' }, EURO), k_nacht: k({ pose: [[24, 14], [10, 78]], blick: 1, mund: 'laecheln', extraR: TASCHENLAMPE }), k_psst: k({ pose: [[42, 158], [10, 78]], blick: 0, mund: 'oh', extraR: TASCHENLAMPE }),
      k_schlaf: k({ pose: [[2, 2], [2, 2]], mund: 'oh' }, ZU({ haut: '#e9b994' })), k_schraubt: k({ pose: [VORN, [24, -60]] }), k_oh: k({ pose: [[42, 158], [42, 158]], mund: 'oh', brauen: 'besorgt', schweiss: true }),
      k_unschuld: k({ pose: [UNTEN, UNTEN], blick: 1, mund: 'flach', brauen: 'besorgt', schweiss: true }), k_dich: k({ pose: [[25, -95], null] }, ZEIGT), k_winkt: k({ pose: [UNTEN, [150, -40]] }),
      r_steht: ros({ pose: [[25, -95], UNTEN] }), r_sitzt: svg(`<g transform="translate(0 160)">${DUTT}${Z.figurD(ROSI, { x: 0, y: 0, nurOben: true, mund: 'lachen', brauen: 'hoch', pose: [[60, 20], [60, 20]] })}</g>${BEINE(ROSI)}<g transform="translate(0 160)"><path d="M-46 -546 L-40 -470 M46 -546 L40 -470" stroke="#fff" stroke-width="13"/><path d="M-54 -476 H54 L66 -366 Q0 -340 -66 -366 Z" fill="#fff" ${st()}/><path transform="translate(0 -424) scale(.8)" d="M0 24 C-38 0 -30 -28 -12 -28 C-4 -28 0 -20 0 -15 C0 -20 4 -28 12 -28 C30 -28 38 0 0 24 Z" fill="#e23d4d" ${st(4)}/></g>`),
      r_gibt: ros({ pose: [[25, -95], [30, -62]] }), r_ruft: ros({ pose: [[118, 6], [35, 172]], extraR: HOERER, mund: 'lachen' }), r_will: ros({ pose: [[25, -95], [30, -62]], mund: 'flach', brauen: 'boese' }), r_oh: ros({ pose: [[42, 158], [42, 158]], mund: 'oh' }),
      f_zeigt: fah({ pose: [[25, -95], [14, 42]], blick: 1 }), f_zieht: fah({ pose: [[48, 4], UNTEN], blick: 1 }), f_klemm: fah({ pose: [[30, -80], [34, -96]], blick: -1 }), f_lampe: fah({ pose: [UNTEN, [12, 40]], mund: 'laecheln', extraR: `<circle cy="40" r="40" fill="#3c3950" ${st(5)}/><circle cy="40" r="30" fill="#fff6b8" ${st(4)}/>` }),
      ...Object.fromEntries(LEUTE.flatMap((f, i) => (i > 4 ? [[`g${i}`, svg(Z.figurD(f, { x: 0, y: 0, pose: ['unten', 'winken', 'unten'][i - 5], blick: [1, 1, -1][i - 5], mund: 'laecheln' }))]] : [[`s${i}`, sitz(f, { pose: SPOSE[i], blick: [1, 1, 1, -1, -1][i], mund: i % 2 ? 'flach' : 'lachen', brauen: i % 2 ? 'boese' : 'hoch' })], [`o${i}`, sitz(f, { pose: [[24, -70], [24, -70]], blick: -1, mund: 'oh' })]]))),
      schlaf: sitz(LAPTOPMANN, { pose: [UNTEN, UNTEN], mund: 'oh' }, LAPTOP, '', ZU(LAPTOPMANN)),
      zzz: svg(`${T(-50, 40, 90, 'Z', '#fff', `paint-order="stroke" stroke="${K}" stroke-width="14"`)}${T(10, -20, 120, 'Z', '#fff', `paint-order="stroke" stroke="${K}" stroke-width="14"`)}${T(80, -100, 150, 'Z', '#fff', `paint-order="stroke" stroke="${K}" stroke-width="14"`)}`, '-120 -240 280 320'),
      geld: svg(SCHEINE(3), '-110 -110 220 200'), geld5: svg(SCHEINE(5), '-110 -110 220 200'),
      fuesse: svg(paar((q) => `<g transform="translate(${q * 88} 0) scale(${q} 1) rotate(8)"><path d="M-46 40 C-58 -30 -56 -90 -34 -112 C0 -130 44 -118 54 -84 C64 -40 52 0 46 40 Z" fill="#b97a52" ${st(5)}/>${[[-30, -120, 24], [4, -128, 17], [28, -118, 15], [46, -102, 13], [60, -84, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b97a52" ${st(5)}/><ellipse cx="${x}" cy="${y - r * 0.35}" rx="${r * 0.5}" ry="${r * 0.4}" fill="#f0c3ac"/>`).join('')}</g>`), '-200 -180 400 220'),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 1000 }), ARM_VB),
      finger: svg(`<path d="M-62 1000 L-58 40 C-58 10 -36 0 0 0 C36 0 58 10 58 40 L62 1000 Z" fill="#7b4fd6" ${st()}/><path d="M30 1000 L32 40" stroke="#000" stroke-opacity=".15" stroke-width="22"/><rect x="-36" y="-136" width="28" height="100" rx="14" fill="#b97a52" ${st(5)}/><path d="M-38 6 C-46 -30 -44 -66 -20 -68 L24 -68 C46 -66 46 -30 38 6 Z" fill="#b97a52" ${st(5)}/><path d="M-10 -66 V-36 M10 -66 V-36 M28 -62 V-38" ${st(4)}/><path d="M-42 -20 C-30 -40 4 -40 10 -24 C12 -14 0 -8 -34 -4 Z" fill="#c98a62" ${st(4.5)}/><rect x="-50" y="-10" width="100" height="40" rx="14" fill="#7b4fd6" ${st()}/>`, ARM_VB),
    },
    layout: 'vollbild', preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung', mitStimme: { alle: 0.65, boom: 0.17, riser: 0.38, jubel: 0.45 }, nachlauf: 0.3, tempo: 0.86, // stumm so schnell, dass die Folge unter 45 s bleibt
    // szene.png: Einstellung 1 aus drei.mjs mit k_jubel und regen, Kamera ga(0.05, 1.3, 4.6) auf ga(0.02, 1.33, -0.2), Brennweite 31, Preisschild auf ga(0.02, 0.86, 0.36)
    titelbild: {
      zeile1: 'Sofas aus Paletten',
      zeile2: '1.500 € nebenbei?',
      strich: '1.500 €', gross1: 104, gross2: 108,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'PALETTENSOFA', hook: 'ganz', text: 'Dein *Kumpel* findet *Paletten*. Du baust daraus *Sofas*.', bild: leer, toene: [{ name: 'deckel', bei: 'findet' }, { name: 'stempel', bei: 'baust' }, { name: 'ding', bei: 'Sofas' }] },
      { kapitel: 'DIE RECHNUNG', text: 'Holz: *null Euro*. Sofa: *hundertfünfzig*.', bild: () => DEFS + H('HOLZ', '0 €', 'gefunden', 'h1') + H('SOFA', '150 €', 'verkauft', 'h2'), anim: [pop('h1', 'null', 'pop'), weg('h1', 'Sofa'), pop('h2', 'hundertfünfzig', 'kasse')], toene: [{ name: 'boom', bei: 'Holz' }, { name: 'sessel', bei: 'Sofa' }] },
      { kapitel: 'DIE FRAGE', text: '„Woher hast du *die*?“ „*Gefunden*.“', bild: leer, toene: [{ name: 'scratch', bei: 'Woher' }, { name: 'boing', bei: 'Gefunden' }] },
      { kapitel: 'ROSI', text: 'Das erste kauft *Rosi*. Für ihr *Café*.', bild: () => DEFS + H(...K150, 'h4'), anim: [pop('h4', 'Café', 'kasse')], toene: [{ name: 'sessel', bei: 'kauft' }] },
      { kapitel: 'DAS CAFÉ', text: 'Am *Samstag* streiten sich die Gäste darum.', bild: () => STAND(...K150, 'h5'), toene: [{ name: 'gloeckchen', bei: 'Am' }, { name: 'boing', bei: 'streiten' }, { name: 'boing', bei: 'darum' }] },
      { kapitel: 'DER ANRUF', text: 'Also ruft *Rosi* an: „Ich brauche *zehn*!“', bild: () => STAND(...K150, 'h6'), toene: [{ name: 'handy', bei: 'ruft' }, { name: 'handy', bei: 'an' }, { name: 'boom', bei: 'zehn' }] },
      { text: '*Fünfzehnhundert Euro*!', bild: () => DEFS + H('BESTELLT', '1.500 €', '10 × 150 €', 'h7'), anim: [pop('h7', 'Fünfzehnhundert', 'kasse')], toene: [{ name: 'jubel', bei: 'Euro' }] },
      { kapitel: 'NACHTS', text: 'Dein Kumpel zieht *nachts* los. Mit *deiner* Taschenlampe.', bild: leer, toene: [{ name: 'zirpen', bei: 'Dein' }, { name: 'riser', bei: 'deiner' }] },
      { kapitel: 'MORGENS', text: 'Morgens liegen *vierundvierzig* Paletten in deiner Garage. Alle *blau*.', bild: leer, toene: [{ name: 'deckel', bei: 'Morgens' }, { name: 'boom', bei: 'vierundvierzig' }, { name: 'boing', bei: 'Alle' }] },
      { kapitel: 'IM TAKT', text: '*Vierzig* werden Sofas. *Vier* werden dein Bett.', bild: () => DEFS + H('DARAUS WERDEN', '10 Sofas', 'je vier Paletten', 'h10'), anim: [pop('h10', 'Sofas', 'ding'), weg('h10', 'Vier#2')], toene: [...[0, 0.24, 0.48].map((v) => ({ name: 'stempel', bei: 'Vierzig', versatz: v })), { name: 'sessel', bei: 'dein' }] },
      { kapitel: 'ZAHLTAG', text: 'Rosi zahlt *bar*.', bild: () => DEFS + H(...K1650, 'h11'), anim: [pop('h11', 'bar', 'kasse')], toene: [{ name: 'jubel', bei: 'bar' }] },
      { kapitel: 'DER LASTER', pause: 0.2, text: 'Dann parkt ein *Laster* vorm Café.', bild: () => STAND(...K1650, 'h12'), toene: [{ name: 'lkw', bei: 'Dann' }, { name: 'quietsch', bei: 'Laster' }] },
      { whoosh: false, pause: 0.45, text: 'Der Fahrer: „Das sind *meine*.“', bild: () => STAND(...K1650, 'h13'), toene: [{ name: 'boom', bei: 'meine' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Blaue Mietpaletten gehören immer dem *Verleiher*.', bild: () => STAND(...K1650, 'h14'), toene: [{ name: 'scooter', bei: 0 }, ...[0, 0.2, 0.4].map((v) => ({ name: 'stempel', bei: 'gehören', versatz: v }))] },
      { kapitel: 'DIE NACHT', pause: 0.3, text: '*Gefunden* hat dein Kumpel sie hinter *Rosis Café*.', bild: () => STAND(...K1650, 'h15'), toene: [{ name: 'zirpen', bei: 0 }, { name: 'riser', bei: 'dein' }, { name: 'boom', bei: 'Rosis' }] },
      { kapitel: 'GELD ZURÜCK', text: 'Rosi will ihr Geld *zurück*.', bild: () => STAND(...K1650, 'h16') + H('KASSE', '0 €', 'alles zurück', 'h17') + Z.stempel(700, 1300, 'FLOP', { gross: 150, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [weg('h16', 'Geld'), pop('h17', 'Geld', 'fehler'), pop('st', 'zurück', 'stempel', { von: 2 })] },
      { kapitel: 'ES FEHLT WAS', pause: 0.45, text: 'Der Fahrer *zählt*: *Vier* fehlen.', bild: leer, toene: [{ name: 'kritzel', bei: 'zählt' }, { name: 'fehler', bei: 'Vier' }] },
      { whoosh: false, pause: 0.25, text: 'Dein *Kumpel* zeigt auf *dich*.', bild: leer, toene: [{ name: 'boing', bei: 'Kumpel' }, { name: 'boom', bei: 'dich' }] },
      { kapitel: 'ABENDS', text: '*Abends* steht der Fahrer an deinem Bett.', bild: leer, toene: [{ name: 'zirpen', bei: 'Abends' }, { name: 'deckel', bei: 'steht' }] },
      { whoosh: false, pause: 0.35, text: '„*Gefunden*.“', bild: leer, toene: [{ name: 'boom', bei: 'Gefunden' }] },
      { kapitel: 'DAS URTEIL', pause: 1.05, text: 'Markier den, der immer was *findet*.', bild: leer, toene: [{ name: 'lkw', bei: 0 }, { name: 'pop', bei: 'Markier' }, { name: 'boing', bei: 'findet' }] },
    ],
  };
};
