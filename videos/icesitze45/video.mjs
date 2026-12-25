// Folge 21, Kurzfassung 45 s (Duo, 3D). Skript: skript.md, vom Nutzer freigegeben 2026-12-25.
// Offene Frage: Warum zahlt er 200 € für einen seiner eigenen Plätze? Wer sie bekommt (du, lila Ärmel), darf vor „Er schaut dich an“ nicht zu sehen sein.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Check-Karte und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', HOCH_VB = '-380 -1330 760 1360', ARM_VB = '-90 -140 180 580', ARM2_VB = '-150 -290 300 730';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const fig = (o) => ({ hautS: '#d09d78', haarL: '#6a4c38', schuh: '#2d2a3e', schuhAkzent: '#55586a', ...o });
const SCHAFF = fig({ haut: '#e8b48f', haar: '#b5482a', haarL: '#d8694a', frisur: 'bob', ohrring: '#ffffff', shirt: '#25365c', shirtS: '#1a2745', shirtL: '#3c5286', hose: '#1f2a45', hoseS: '#161f36', hoseL: '#2f3d60' });
const OMA = fig({ haut: '#f3d0b5', haar: '#cfcac2', haarL: '#f1eee9', frisur: 'bob', brille: true, ohrring: '#ffffff', shirt: '#2f9c8f', shirtS: '#237a70', shirtL: '#5cc2b5', hose: '#8a6a86', hoseS: '#6f5269', hoseL: '#a685a2' });
const VATER = fig({ haut: '#d9a07a', hautS: '#bb835f', haar: '#3a2a20', haarL: '#5a4434', frisur: 'kurz', bart: '#3a2a20', shirt: '#e0803a', shirtS: '#bd6525', shirtL: '#f4a466', hose: '#3b5494', hoseS: '#2d4278', hoseL: '#5670b4' });
const ANZUG = fig({ haut: '#eec2a0', haar: '#23202a', haarL: '#45414f', frisur: 'kurz', shirt: '#4a5060', shirtS: '#383d4b', shirtL: '#687084', hose: '#3d4250', hoseS: '#2e323e', hoseL: '#565c6e' });
const M = {
  m1: fig({ haut: '#f1c4a3', haar: '#c8862e', haarL: '#e0a24a', frisur: 'kurz', shirt: '#d8453b', shirtS: '#b4362e', shirtL: '#e8655b', hose: '#3b4a6b', hoseS: '#2e3a55', hoseL: '#4a5c82' }),
  m2: fig({ haut: '#8d5a3c', hautS: '#74462e', haar: '#1e1612', haarL: '#3a2a20', frisur: 'kurz', shirt: '#2f9e6a', shirtS: '#257e54', shirtL: '#48b882', hose: '#2b2b33', hoseS: '#1f1f26', hoseL: '#3a3a44' }),
  m3: fig({ haut: '#f3d0b5', haar: '#2a2622', haarL: '#4a4440', frisur: 'bob', shirt: '#3a8fd8', shirtS: '#2c72b0', shirtL: '#62aeea', hose: '#d8c09a', hoseS: '#bca47e', hoseL: '#ead4b0' }),
  m4: fig({ haut: '#e8b48f', haar: '#5a3a26', haarL: '#7a5038', frisur: 'kurz', brille: true, shirt: '#f0b03a', shirtS: '#cc8e24', shirtL: '#ffcb62', hose: '#4a4e5b', hoseS: '#3a3d48', hoseL: '#5c6170' }),
  m5: fig({ haut: '#f3cfb3', haar: '#e2b04a', haarL: '#f2cd78', frisur: 'bob', shirt: '#e86a9a', shirtS: '#c44f7c', shirtL: '#f493b8', hose: '#4a67b0', hoseS: '#3b5494', hoseL: '#6a86cc' }),
};
// Mütze, Halstuch und Namensschild der Schaffnerin (Mütze sitzt schief vom Durchdrängeln)
const UNIFORM = `<g transform="translate(4 -738) rotate(-7)"><path d="M-70 6 C-78 -44 -44 -66 0 -68 C46 -66 80 -44 70 6 Z" fill="#25365c" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M-70 6 Q0 -16 70 6 L68 -14 Q0 -36 -68 -14 Z" fill="#e0412f" stroke="${K}" stroke-width="4"/><path d="M-62 8 Q0 -14 62 8 Q46 28 0 26 Q-46 28 -62 8 Z" fill="#15203a" stroke="${K}" stroke-width="5"/><circle cx="0" cy="-42" r="11" fill="#ffd23f" stroke="${K}" stroke-width="4"/></g><path d="M-28 -562 Q0 -534 28 -562 L22 -540 L34 -494 L10 -508 L0 -534 L-20 -536 Z" fill="#e0412f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -508 V-352" stroke="${K}" stroke-width="4"/><circle cx="-10" cy="-450" r="6" fill="#ffd23f" stroke="${K}" stroke-width="3"/><circle cx="-10" cy="-400" r="6" fill="#ffd23f" stroke="${K}" stroke-width="3"/><rect x="34" y="-486" width="50" height="24" rx="5" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M42 -474 H74" stroke="#7a7f8c" stroke-width="5"/>`;
const PERLEN = `<path d="M-30 -556 Q0 -508 30 -556" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round" stroke-dasharray="0.1 11"/><path d="M-30 -556 Q0 -508 30 -556" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 11"/><circle cx="0" cy="-772" r="30" fill="#cfcac2" stroke="${K}" stroke-width="6"/><path d="M-14 -784 q14 -10 28 0" stroke="#f1eee9" stroke-width="5" fill="none"/>`;
const SAKKO = `<path d="M-26 -564 L0 -430 L26 -564 Q0 -548 -26 -564 Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-9 -546 H9 L6 -528 L13 -466 L0 -444 L-13 -466 L-6 -528 Z" fill="#c0392b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-26 -564 L-46 -520 L-34 -504 L0 -430 M26 -564 L46 -520 L34 -504 L0 -430 V-354" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><circle cx="-12" cy="-396" r="5" fill="${K}"/>`;
const SANS = "Inter, 'DejaVu Sans', sans-serif", MONO = "'JetBrains Mono', monospace";
const NOTE = { 30: '#7fae86', 50: '#e0a35e', 80: '#8fa9d8', 100: '#79b77c' };
// Geldschein(e) in der erhobenen Hand
const GELD = (n, s = 1.25) => `<g transform="translate(0 48) rotate(180) scale(${s})"><rect x="-50" y="-36" width="100" height="58" rx="5" transform="rotate(-10)" fill="${NOTE[n]}" stroke="${K}" stroke-width="4"/><rect x="-50" y="-32" width="100" height="58" rx="5" fill="${NOTE[n]}" stroke="${K}" stroke-width="4"/><rect x="-42" y="-24" width="84" height="42" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="0" y="10" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${n > 99 ? 31 : 36}" fill="${K}">${n}€</text></g>`;
const HUNDERTER = (s = 1.2) => `<g transform="translate(0 48) rotate(180) scale(${s})">${[-24, 6].map((d) => `<g transform="rotate(${d}) translate(0 -14)"><rect x="-52" y="-34" width="104" height="58" rx="5" fill="${NOTE[100]}" stroke="${K}" stroke-width="4"/><rect x="-44" y="-26" width="88" height="42" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="31" fill="${K}">100€</text></g>`).join('')}</g>`;
// Leere Geldbörse, eine Motte fliegt heraus
const BOERSE = `<g transform="translate(0 46) rotate(180) scale(1.2)"><path d="M-54 -40 H54 V26 H-54 Z" fill="#5a3626" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-46 -32 H46 V-6 H-46 Z" fill="#2b1a12"/><path d="M-54 -4 H54 V26 Q0 34 -54 26 Z" fill="#8a5638" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><text x="0" y="22" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="28" fill="#fff">0 €</text><g transform="translate(14 -66) rotate(14)"><path d="M0 0 C-10 -20 -30 -16 -24 0 C-22 10 -8 8 0 0 C10 -20 30 -16 24 0 C22 10 8 8 0 0" fill="#d9cdb4" stroke="${K}" stroke-width="4"/><path d="M0 -8 V10" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g></g>`;
// Urlaubsplakat: erfundene Figur. Auf dem Bahnsteig lächelt sie, vor dem WC lacht sie den Kumpel aus.
const URLAUB = fig({ haut: '#f1c4a3', hautS: '#d9a27e', haar: '#e2b04a', haarL: '#f6d98a', frisur: 'bob', ohrring: '#ffd23f', shirt: '#f1c4a3', shirtS: '#d9a27e', shirtL: '#f6d3b6' });
const PLAKAT_VB = '0 0 600 900';
const plakat = (Z, lacht) => { const h = URLAUB.haut, hs = URLAUB.hautS, b = '#e8336d', p = `stroke="${K}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
  const arm = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${h}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>`;
  const frau = `<path d="M-60 -372 C-70 -260 -56 -150 -52 -20 H-12 L0 -300 L12 -20 H52 C56 -150 70 -260 60 -372 Z" fill="${h}" ${p}/><path d="M-66 -548 C-76 -500 -50 -470 -48 -430 C-50 -400 -62 -384 -62 -356 H62 C62 -384 50 -400 48 -430 C50 -470 76 -500 66 -548 Q0 -566 -66 -548 Z" fill="${h}" ${p}/><path d="M34 -470 C30 -430 44 -400 46 -366" fill="none" stroke="${hs}" stroke-width="9" stroke-linecap="round"/><path d="M0 -418 v8" stroke="${hs}" stroke-width="7" stroke-linecap="round"/>
<path d="M-63 -372 Q0 -352 63 -372 L58 -330 Q24 -318 0 -292 Q-24 -318 -58 -330 Z" fill="${b}" ${p}/><path d="M-60 -520 Q-34 -534 -4 -500 V-472 Q-34 -458 -60 -478 Z M60 -520 Q34 -534 4 -500 V-472 Q34 -458 60 -478 Z" fill="${b}" ${p}/><path d="M-46 -522 L-36 -552 M46 -522 L36 -552" stroke="${b}" stroke-width="8"/>${[[-40, -496], [-20, -486], [40, -496], [20, -486], [-36, -346], [-10, -340], [16, -342], [40, -350]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('')}
${arm('M-72 -528 L-122 -448 L-66 -384')}${lacht ? arm('M72 -528 L128 -470 L176 -540') + `<g transform="translate(182 -556) rotate(34)"><rect x="-9" y="-58" width="18" height="50" rx="9" fill="${h}" ${p}/><circle r="25" fill="${h}" ${p}/></g>` : arm('M72 -528 L132 -588 L146 -680') + `<g transform="translate(149 -712)">${[-26, -9, 9, 26].map((w) => `<rect x="-7" y="-52" width="14" height="42" rx="7" transform="rotate(${w})" fill="${h}" ${p}/>`).join('')}<circle r="25" fill="${h}" ${p}/></g>`}
<clipPath id="kopfu"><rect x="-130" y="-900" width="260" height="346"/></clipPath><g clip-path="url(#kopfu)">${Z.figurD(URLAUB, { x: 0, y: 0, nurOben: true, pose: 'unten', mund: 'lachen', brauen: lacht ? 'boese' : 'hoch', blick: lacht ? 1 : 0 })}</g><g transform="translate(0 -728)"><rect x="-52" y="-17" width="46" height="30" rx="13" fill="#2d2a3e"/><rect x="6" y="-17" width="46" height="30" rx="13" fill="#2d2a3e"/><path d="M-8 -4 H8" stroke="#2d2a3e" stroke-width="7"/></g>`;
  return svg(`<defs><linearGradient id="hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#39b6ee"/><stop offset="1" stop-color="#c8f0ff"/></linearGradient></defs><rect width="600" height="900" fill="url(#hi)"/><circle cx="96" cy="250" r="54" fill="#ffe066"/><rect y="480" width="600" height="170" fill="#1e9ec9"/><path d="M0 520 q50 -16 100 0 t100 0 t100 0 t100 0 t100 0 t100 0" stroke="#bfeefb" stroke-width="8" fill="none"/><path d="M0 640 Q300 590 600 640 V900 H0 Z" fill="#f6d68f"/>
<path d="M520 660 C500 540 510 440 548 330" stroke="${K}" stroke-width="34" fill="none"/><path d="M520 660 C500 540 510 440 548 330" stroke="#a9713f" stroke-width="22" fill="none"/>${[-160, -110, -50, 0, 40].map((w) => `<path d="M0 0 C40 -44 100 -40 150 6 C100 -8 50 0 0 0 Z" transform="translate(548 330) rotate(${w})" fill="#2f9e56" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`).join('')}
<g transform="translate(286 868) scale(.84)">${frau}</g><rect width="600" height="150" fill="${lacht ? '#e0412f' : '#ffd23f'}"/><text x="300" y="112" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${lacht ? 104 : 64}" fill="${lacht ? '#fff' : K}">${lacht ? 'HAHAHA!' : 'AB NACH MALLE'}</text><rect x="8" y="8" width="584" height="884" fill="none" stroke="${K}" stroke-width="16"/>`, PLAKAT_VB); };
// Laptop: Dating-App mit der Mutter
const DATING = (Z) => svg(`<rect width="800" height="500" fill="#ff4f74"/><rect x="24" y="24" width="330" height="452" rx="26" fill="#ffd9a8"/><clipPath id="da"><rect x="24" y="24" width="330" height="452" rx="26"/></clipPath><g clip-path="url(#da)"><g transform="translate(189 1020) scale(1.16)">${Z.figurD(MUTTER, { x: 0, y: 0, nurOben: true, pose: 'hueften', mund: 'lachen', brauen: 'hoch' })}</g></g><text x="576" y="110" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="80" fill="#fff">DEINE</text><text x="576" y="196" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="80" fill="#fff">MUTTER</text><text x="576" y="268" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="50" fill="#fff">47, 0 km weg</text><circle cx="484" cy="388" r="62" fill="#fff"/><path d="M460 364 l48 48 M508 364 l-48 48" stroke="#8a8a96" stroke-width="16" stroke-linecap="round"/><circle cx="660" cy="388" r="76" fill="#fff"/><path d="M660 432 C600 392 612 344 640 344 C652 344 660 356 660 364 C660 356 668 344 680 344 C708 344 720 392 660 432 Z" fill="#e8336d"/>`, '0 0 800 500');
const MUTTER = fig({ haut: '#e9b994', haar: '#4a3426', frisur: 'bob', ohrring: '#ffffff', shirt: '#f5bf1e', shirtS: '#d39c0c', shirtL: '#ffdc6a' });
const ZETTEL = `<g transform="translate(0 46) rotate(180)"><rect x="-58" y="-34" width="116" height="56" rx="6" fill="#fff" stroke="${K}" stroke-width="5"/><rect x="-50" y="-26" width="100" height="40" fill="#d8352b"/><text x="0" y="0" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="15" fill="#fff">RESERVIERT</text></g>`;
const TASSE = `<g transform="rotate(180) translate(-2 -52)"><path d="M-24 -30 H24 L18 24 H-18 Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><rect x="-24" y="-14" width="48" height="20" fill="#a9683a" stroke="${K}" stroke-width="4"/><rect x="-28" y="-40" width="56" height="13" rx="5" fill="${K}"/><path d="M-8 -52 q-8 -10 0 -20 M10 -52 q-8 -10 0 -20" stroke="#fff" stroke-width="5" fill="none"/></g>`;

const KARTE = (titel, zeilen, p) => `<g filter="url(#schatten)"><rect x="80" y="1190" width="920" height="${120 + zeilen.length * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="${K}" stroke-width="6"/><text x="540" y="1262" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="${K}">${titel}</text>${zeilen.map(([z, f], i) => `<g id="${p}${i}" style="visibility:hidden"><rect x="110" y="${1290 + i * 100}" width="860" height="84" rx="16" fill="${f}"/><text x="540" y="${1348 + i * 100}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="48" fill="#fff">${z}</text></g>`).join('')}</g>`;
const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(48 0)"><rect x="32" y="1312" width="470" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
const pop = (id, bei, ton = 'ding', o = {}) => ({ id, typ: 'pop', bei, von: 1.5, ton, ...o });
const leer = () => '';

export default (Z) => {
  const oben = { nurOben: true };
  const k = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }));
  const sf = (o) => svg(Z.figurD(SCHAFF, { x: 0, y: 0, pose: 'hueften', ...o }) + UNIFORM);
  const om = (o) => svg(Z.figurD(OMA, { x: 0, y: 0, mund: 'lachen', brauen: 'hoch', ...o }) + PERLEN);
  const az = (o) => svg(Z.figurD(ANZUG, { x: 0, y: 0, ...o }) + SAKKO);
  const kind = (o) => Z.kindD(0, 0, { haar: '#3a2a20', haut: '#d9a07a', shirt: '#ffd23f', hose: '#d8453b', schuh: '#2f6fd0', mund: 'lachen', ...o });
  // Kind sitzt auf den Schultern: Oberkörper hinter dem Kopf, Beine vorn über der Brust
  const reiter = (o, arme) => svg(`<g transform="translate(0 -590) scale(1.15)">${kind({ pose: arme })}</g>` + Z.figurD(VATER, { x: 0, y: 0, ...o }) + [-1, 1].map((q) => `<g transform="translate(${q * 52} -560) scale(${q} 1)"><path d="M-14 -22 C10 -30 26 -14 24 10 L20 84 H-10 L-14 0 Z" fill="#d8453b" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M-14 84 H22 C36 92 36 112 24 114 H-14 Z" fill="#2f6fd0" stroke="${K}" stroke-width="6" stroke-linejoin="round"/></g>`).join(''), HOCH_VB);
  const m = (n, o) => svg(Z.figurD(M[n], { x: 0, y: 0, ...o }));
  return {
    sprites: {
      k_lieg: k({ pose: [[85, 137, 1.4], [25, -95]], mund: 'lachen', brauen: 'hoch', blick: 0 }),
      k_sitz: k({ ...oben, pose: 'halten', mund: 'lachen', brauen: 'hoch' }),
      k_sitz_red: k({ ...oben, pose: 'halten', mund: 'oh', brauen: 'hoch' }),
      k_hand: k({ ...oben, pose: [[10, 8], [62, 34]], mund: 'lachen', brauen: 'hoch' }),
      k_hand_red: k({ ...oben, pose: [[10, 8], [62, 34]], mund: 'oh', brauen: 'hoch' }),
      k_kaffee: k({ ...oben, pose: [[25, -95], [40, 130]], mund: 'laecheln', brauen: 'hoch', extraR: TASSE }),
      k_kaffee_red: k({ ...oben, pose: [[25, -95], [40, 130]], mund: 'oh', brauen: 'hoch', extraR: TASSE }),
      k_reib: k({ ...oben, pose: [[35, -120], [35, -120]], mund: 'lachen', brauen: 'boese' }),
      k_hektik: k({ ...oben, pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true }),
      k_quitt: k({ pose: [[40, 130], [40, 130]], mund: 'oh', brauen: 'besorgt', schweiss: true }),
      k_schild: k({ pose: [[35, -40], [35, -40]], mund: 'lachen', brauen: 'hoch' }),
      k_schild_red: k({ pose: [[35, -40], [35, -40]], mund: 'oh', brauen: 'hoch' }),
      k_schild_gier: k({ pose: [[35, -40], [35, -40]], mund: 'lachen', brauen: 'boese' }),
      k_oh: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true }),
      k_ruf: k({ pose: [[10, 8], [150, -10]], mund: 'lachen', brauen: 'hoch' }), k_ruf_red: k({ pose: [[10, 8], [150, -10]], mund: 'oh', brauen: 'hoch' }),
      k_grins: k({ pose: [[10, 8], [62, 34]], mund: 'lachen', brauen: 'hoch' }), k_grins_red: k({ pose: [[10, 8], [62, 34]], mund: 'oh', brauen: 'hoch' }),
      k_zahl: k({ pose: [[25, -95], [40, 130]], mund: 'eklig', brauen: 'besorgt', schweiss: true, extraR: HUNDERTER() }),
      k_leer: k({ pose: [[25, -95], [40, 130]], mund: 'oh', brauen: 'besorgt', schweiss: true, extraR: BOERSE }),
      k_leer_sitz: k({ ...oben, pose: [[25, -95], [40, 130]], mund: 'flach', brauen: 'besorgt', extraR: BOERSE.replace(/<g transform="translate\(14 -66\).*?<\/g>/, '') }),
      k_bitte: k({ pose: [[35, -120], [35, -120]], mund: 'flach', brauen: 'besorgt', schweiss: true }),
      k_hoff: k({ pose: [[35, -120], [35, -120]], mund: 'lachen', brauen: 'hoch', schweiss: true }),
      k_steig: k({ pose: [[35, -120], [35, -120]], mund: 'lachen', brauen: 'hoch' }), k_steig_red: k({ pose: [[35, -120], [35, -120]], mund: 'oh', brauen: 'hoch' }),
      k_belege: k({ pose: [[40, 130], [40, 130]], mund: 'lachen', brauen: 'boese' }),
      k_kopf: svg(`<clipPath id="ck"><rect x="-90" y="-900" width="180" height="420"/></clipPath><g clip-path="url(#ck)">${Z.figurD('kumpel', { x: 0, y: 0, nurOben: true, pose: 'unten', mund: 'lachen', brauen: 'hoch' })}</g>`),
      plakat: plakat(Z, false), plakat_haha: plakat(Z, true), dating: DATING(Z),
      k_klemm: k({ pose: [[35, -120], [35, -120]], mund: 'eklig', brauen: 'besorgt', blick: -1, schweiss: true }),
      k_traurig: k({ pose: 'unten', mund: 'flach', brauen: 'besorgt', blick: 1 }),
      sf: sf({ mund: 'skeptisch', brauen: 'normal' }), sf_red: sf({ mund: 'oh', brauen: 'hoch' }),
      sf_streng: sf({ pose: [[35, -130], [35, -130]], mund: 'skeptisch', brauen: 'boese' }),
      sf_zieht: sf({ pose: [[150, -10], [150, -10]], extraL: ZETTEL, extraR: ZETTEL, mund: 'laecheln', brauen: 'hoch' }), sf_zieht_red: sf({ pose: [[150, -10], [150, -10]], extraL: ZETTEL, extraR: ZETTEL, mund: 'lachen', brauen: 'hoch' }),
      oma_geld: om({ pose: [[10, 8], [152, -6]], extraR: GELD(30) }),
      oma_sitz: om({ ...oben, pose: 'halten' }), oma_schild: om({ ...oben, pose: [[35, -40], [35, -40]] }), oma_lauf: om({ pose: 'hoch', mund: 'oh' }),
      vater_geld: reiter({ pose: [[25, -95], [120, 30]], mund: 'laecheln', brauen: 'hoch', extraR: GELD(50) }, 'winken'),
      vater_lauf: reiter({ pose: 'hoch', mund: 'lachen', brauen: 'hoch' }, 'hoch'),
      vater_sitz: svg(Z.figurD(VATER, { x: 0, y: 0, ...oben, pose: 'halten', mund: 'lachen', brauen: 'hoch' }) + `<g transform="translate(96 -300) scale(.72)">${kind({ pose: 'winken' })}</g>`),
      anzug_80: az({ pose: [[10, 8], [145, -4]], mund: 'laecheln', brauen: 'hoch', extraR: GELD(80) }),
      anzug_100: az({ pose: [[25, -95], [150, -6]], mund: 'laecheln', brauen: 'boese', extraR: GELD(100, 1.6) }), anzug_100_red: az({ pose: [[25, -95], [150, -6]], mund: 'oh', brauen: 'boese', extraR: GELD(100, 1.6) }),
      anzug_sitz: az({ ...oben, pose: [[25, -95], [25, -95]], mund: 'lachen', brauen: 'hoch' }), anzug_lauf: az({ pose: 'hoch', mund: 'oh', brauen: 'hoch' }),
      ...Object.fromEntries(Object.keys(M).flatMap((n, i) => [
        [`${n}_boese`, m(n, { pose: ['hueften', 'halten', 'hueften', 'unten', 'halten'][i], mund: 'skeptisch', brauen: 'boese' })],
        [`${n}_staun`, m(n, { pose: 'unten', mund: 'oh', brauen: 'hoch' })],
        [`${n}_lauf`, m(n, { pose: 'hoch', mund: 'lachen', brauen: 'hoch' })],
        [`${n}_sitz`, m(n, { ...oben, pose: i % 2 ? 'halten' : 'unten', mund: 'laecheln', brauen: 'normal' })],
        [`${n}_kopf`, svg(`<clipPath id="ck"><rect x="-90" y="-900" width="180" height="420"/></clipPath><g clip-path="url(#ck)">${Z.figurD(M[n], { x: 0, y: 0, ...oben, pose: 'unten', mund: 'oh', brauen: 'besorgt' })}</g>`)],
        [`${n}_froh`, m(n, { ...oben, pose: i % 2 ? 'halten' : 'hoch', mund: 'lachen', brauen: 'hoch' })],
      ])),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      arm_geld: svg(`<g transform="translate(0 -92) rotate(4)"><rect x="-70" y="-62" width="132" height="76" rx="6" transform="rotate(-12)" fill="#c98d7c" stroke="${K}" stroke-width="5"/><rect x="-66" y="-46" width="132" height="76" rx="6" fill="#8fb0d8" stroke="${K}" stroke-width="5"/><rect x="-55" y="-35" width="110" height="54" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><text x="0" y="12" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="46" fill="${K}">30 €</text></g>` + Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      arm_200: svg('<g transform="translate(0 -112) rotate(4)">' + [[-20, -84, -78], [2, -70, -50]].map(([d, x, y]) => `<g transform="rotate(${d})"><rect x="${x}" y="${y}" width="140" height="80" rx="6" fill="#79b77c" stroke="${K}" stroke-width="5"/><rect x="${x + 11}" y="${y + 11}" width="118" height="58" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><text x="${x + 70}" y="${y + 56}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="44" fill="${K}">100 €</text></g>`).join('') + '</g>' + Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM2_VB),
      hand: svg(Z.armD(0, 0, { o: 'kumpel', aermel: '#e9b994', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild',
    preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 0.6,
    titelbild: {
      zeile1: '8 Plätze im ICE',
      zeile2: '240 € pro Fahrt?',
      strich: '240 €',
      gross1: 116, gross2: 112,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'DER ZUG', hook: true, text: 'Dein Kumpel sitzt im *ICE*.', bild: () => DEFS + hud('RESERVIERT', '8 / 8', 'alle für ihn', {}), toene: [{ name: 'gloeckchen', bei: 'Dein' }, { name: 'ding', bei: 'ICE' }] },
      { text: 'Auf *acht Plätzen*.', bild: () => DEFS + hud('RESERVIERT', '8 / 8', 'alle für ihn', {}), toene: [{ name: 'boom', bei: 'acht' }] },
      { kapitel: 'DIE FRAGE', text: 'Um *Viertel nach acht* zahlt er *zweihundert Euro*.', bild: () => DEFS + H('ER ZAHLT', '200 €', 'an wen?', 'h2'), anim: [pop('h2', 'zweihundert', 'kasse')], toene: [{ name: 'riser', bei: 'Viertel' }, { name: 'fehler', bei: 'zahlt' }] },
      { text: 'Für *einen* davon.', bild: () => DEFS + hud('ER ZAHLT', '200 €', 'für 1 Platz', {}), toene: [{ name: 'boom', bei: 'einen' }] },
      { text: '*Warum*?', bild: leer, toene: [{ name: 'boom', bei: 'Warum' }] },
      { kapitel: 'DAS GESCHÄFT', text: 'So läuft sein *Geschäft*: Er reserviert *acht Plätze* für je *fünf Euro fünfzig*.', bild: () => DEFS + H('BEZAHLT', '44 €', '8 × 5,50 €', 'h5'), anim: [pop('h5', 'fünf', 'kasse')], toene: [{ name: 'handy', bei: 'reserviert' }, ...[0, 0.16, 0.32, 0.48].map((v) => ({ name: 'pop', bei: 'acht', versatz: v }))] },
      { text: '*Acht Uhr*, Abfahrt.', bild: leer, toene: [{ name: 'ding', bei: 'Acht' }, { name: 'riser', bei: 'Abfahrt' }] },
      { text: 'Alle anderen *stehen*.', bild: leer, toene: [{ name: 'fehler', bei: 'stehen' }] },
      { text: 'Jetzt *verkauft* er jeden Platz für *dreißig*.', bild: leer, toene: [{ name: 'deckel', bei: 'verkauft' }, { name: 'stempel', bei: 'dreißig' }] },
      { kapitel: 'DER FREUND', text: 'Sogar *du* zahlst.', bild: leer, toene: [{ name: 'scratch', bei: 'Sogar' }, { name: 'kasse', bei: 'zahlst' }] },
      { text: 'Sein *bester Freund*.', bild: () => DEFS + H('FREUNDSCHAFTSPREIS', '30 €', 'null Rabatt', 'h10'), anim: [pop('h10', 'bester', 'fehler')], toene: [{ name: 'sessel', bei: 'Freund' }] },
      { kapitel: 'DIE GIER', text: 'Eine *Oma* bietet dreißig, ein *Anzugträger* achtzig.', bild: () => DEFS + H('GEBOT', '30 €', 'Oma', 'a1') + H('GEBOT', '80 €', 'Anzugträger', 'a3'), anim: [pop('a1', 'dreißig'), { id: 'a1', typ: 'weg', bei: 'Anzugträger' }, pop('a3', 'achtzig', 'kasse')], toene: [{ name: 'gloeckchen', bei: 'Oma' }, { name: 'boing', bei: 'Anzugträger' }] },
      { text: 'Dein Kumpel *steht auf*:', bild: leer, toene: [{ name: 'boing', bei: 'steht' }] },
      { text: '„Wer bietet *hundert*?“', bild: leer, toene: [{ name: 'klingel', bei: 'Wer' }, { name: 'stempel', bei: 'hundert' }] },
      { kapitel: 'DIE KONTROLLE', text: 'Da kommt die *Schaffnerin*.', bild: leer, toene: [{ name: 'klingel', bei: 'Da' }, { name: 'boom', bei: 'Schaffnerin' }] },
      { text: '„Alles *reserviert*“, grinst er.', bild: leer, toene: [{ name: 'pop', bei: 'reserviert' }, { name: 'glitzer', bei: 'grinst' }] },
      { text: 'Sie schaut auf die *Uhr*.', bild: () => DEFS + H('UHRZEIT', '8:14', 'Hamburg → München', 'h16'), anim: [pop('h16', 'Uhr')], toene: [{ name: 'riser', bei: 'schaut' }] },
      { kapitel: '8:15 UHR', whoosh: false, text: '*Viertel nach acht*.', bild: () => DEFS + H('UHRZEIT', '8:15', 'Hamburg → München', 'h17'), anim: [pop('h17', 'nach', 'boom')], toene: [{ name: 'ding', bei: 'Viertel' }] },
      { text: '„Jetzt sind sie *frei*.“', bild: leer, toene: [{ name: 'scratch', bei: 'frei' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Nach *fünfzehn Minuten* verfällt jeder *leere Platz*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', [['15 Minuten leer', '#d9822b'], ['= Platz weg', '#c0392b']], 'c'), anim: [pop('c0', 'fünfzehn', 'kritzel', { von: 1.3 }), pop('c1', 'verfällt', 'stempel', { von: 1.3 })], toene: [{ name: 'jubel', bei: 'Deutschland' }, { name: 'sessel', bei: 'Nach' }, { name: 'sessel', bei: 'Minuten' }] },
      { kapitel: 'DIE STRAFE', whoosh: false, text: '*Alle* sitzen.', bild: leer, toene: [{ name: 'fliegen', bei: 'Alle' }] },
      { text: '*Er* steht bis *München*.', bild: () => DEFS + H('NOCH', '5 STD.', 'bis München', 'h21'), anim: [pop('h21', 'München', 'fehler')] },
      { kapitel: 'UND DU?', text: 'Er schaut *dich* an.', bild: leer, toene: [{ name: 'riser', bei: 'schaut' }] },
      { text: '„*Klar*“, sagst du.', bild: leer, toene: [{ name: 'glitzer', bei: 'Klar' }] },
      { text: '„*Zweihundert*.“', bild: leer, toene: [{ name: 'boom', bei: 'Zweihundert' }, { name: 'stempel', bei: 'Zweihundert' }] },
      { text: 'Er *zahlt*.', bild: leer, toene: [{ name: 'kasse', bei: 'zahlt' }] },
      { kapitel: 'DAS URTEIL', text: 'Macht *zweihundertvierzehn Euro* Verlust.', bild: () => DEFS + H('44 − 30 + 200', '−214 €', 'sein Verlust', 'h26'), anim: [pop('h26', 'zweihundertvierzehn', 'fehler')] },
      { text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { text: 'Markier den, der dir *Geld schuldet*.', bild: () => DEFS + H('RESERVIERT', '1 / 8', 'für 200 €', 'h28'), anim: [pop('h28', 'schuldet')], toene: [{ name: 'pop', bei: 'Markier' }, { name: 'kasse', bei: 'Geld' }, { name: 'gloeckchen', bei: 'schuldet' }] },
    ],
  };
};
