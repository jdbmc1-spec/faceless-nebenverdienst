// Folge 23 „Dein Kumpel ist online eine Frau“ (Duo, 3D, 44 s). Skript: skript.md, vom Nutzer freigegeben 2026-12-27 („Video stumm bauen“).
// Bis zum Payoff nie zeigen: dass du selbst mit jemandem chattest, und das Profil „Mia“.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Check-Karte und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const fig = (o) => ({ hautS: '#d09d78', haarL: '#6a4c38', schuh: '#2d2a3e', schuhAkzent: '#55586a', ...o });
const OMA = fig({ haut: '#f3d0b5', haar: '#cfcac2', haarL: '#f1eee9', frisur: 'bob', brille: true, ohrring: '#ffffff', shirt: '#2f9c8f', shirtS: '#237a70', shirtL: '#5cc2b5', hose: '#8a6a86', hoseS: '#6f5269', hoseL: '#a685a2' });
const URLAUB = fig({ haut: '#f1c4a3', hautS: '#d9a27e', haar: '#e2b04a', haarL: '#f6d98a', frisur: 'bob', ohrring: '#ffd23f', shirt: '#f1c4a3', shirtS: '#d9a27e', shirtL: '#f6d3b6' });
const SANS = "Inter, 'DejaVu Sans', sans-serif", MONO = "'JetBrains Mono', monospace";
const T = (x, y, gr, t, f = K, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${gr}" fill="${f}" ${ex}>${t}</text>`;
const st = (b = 6) => `stroke="${K}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"`;
const HERZ = (x, y, s, f = '#ff3d6e', b = 5) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-46 0 -36 -34 -14 -34 C-4 -34 0 -24 0 -18 C0 -24 4 -34 14 -34 C36 -34 46 0 0 30 Z" fill="${f}" ${st(b)}/>`;

// ---------- Perücken ---------- [Farbe, Schatten, Glanz, Haarreif]
const PER = { lena: ['#f6cf52', '#d9a62c', '#fff0ab', '#ff4f8b'], mia: ['#33283f', '#1d1626', '#6b5a86', '#39c6d6'], sophie: ['#e2512a', '#b23a18', '#ff9a6b', '#3fae5a'] };
const spiegel = (t) => t + `<g transform="scale(-1 1)">${t}</g>`;
const SCHLEIFE = (x, y, f, s = 1) => `<g transform="translate(${x} ${y}) rotate(18) scale(${s})"><path d="M0 0 C-18 -26 -44 -26 -42 0 C-44 24 -18 24 0 0 Z M0 0 C18 -26 44 -26 42 0 C44 24 18 24 0 0 Z" fill="${f}" ${st(5)}/><circle r="9" fill="${f}" ${st(4)}/></g>`;
const haarHinten = ([f]) => `<path d="M-72 -742 C-126 -700 -112 -590 -122 -500 C-126 -452 -92 -436 -60 -452 L60 -452 C92 -436 126 -452 122 -500 C112 -590 126 -700 72 -742 C40 -776 -40 -776 -72 -742 Z" fill="${f}" ${st()}/>`;
const haarVorn = ([f, s, g, r]) => `<g transform="rotate(-4 0 -660)">${spiegel(`<path d="M-66 -712 C-104 -664 -92 -612 -108 -556 C-122 -504 -112 -444 -82 -442 C-52 -444 -66 -494 -62 -538 C-58 -584 -48 -612 -60 -668 Z" fill="${f}" ${st()}/><path d="M-84 -650 C-84 -600 -98 -560 -98 -500" fill="none" stroke="${s}" stroke-width="7" stroke-linecap="round"/><path d="M-74 -640 C-74 -590 -82 -560 -80 -510" fill="none" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`)}
<path d="M-74 -650 C-96 -746 -42 -796 4 -794 C50 -794 98 -746 74 -650 C70 -676 64 -696 54 -712 L40 -700 L27 -716 L12 -703 L-3 -717 L-18 -703 L-33 -716 L-46 -701 C-60 -692 -70 -676 -74 -650 Z" fill="${f}" ${st()}/><path d="M-40 -758 C-14 -778 18 -776 40 -760 M-24 -738 L-20 -716 M8 -742 L10 -718 M34 -736 L32 -716" fill="none" stroke="${s}" stroke-width="5" stroke-linecap="round"/><path d="M-50 -742 C-36 -764 -16 -774 2 -776" fill="none" stroke="${g}" stroke-width="7" stroke-linecap="round"/>
<path d="M-84 -716 C-70 -782 -30 -808 4 -808 C44 -808 78 -776 85 -716" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M-84 -716 C-70 -782 -30 -808 4 -808 C44 -808 78 -776 85 -716" fill="none" stroke="${r}" stroke-width="12" stroke-linecap="round"/>${SCHLEIFE(52, -802, r)}</g>`;
// Schminke: Lidschatten, Wimpern, Rouge, Lippenstift, Bartstoppeln (man sieht sofort, dass es der Kumpel ist)
const KUSS = `<path d="M-20 -600 C-18 -619 -6 -617 0 -609 C6 -617 18 -619 20 -600 C15 -581 -15 -581 -20 -600 Z" fill="#e3274f" ${st(4.5)}/><path d="M-8 -600 Q0 -595 8 -600" fill="none" ${st(4)}/><path d="M-11 -610 l5 -2" stroke="#ff9db4" stroke-width="4" stroke-linecap="round"/>`;
const LACHLIPPE = '<path d="M-28 -612 Q0 -562 28 -612 Z" fill="none" stroke="#e3274f" stroke-width="7" stroke-linejoin="round"/>';
const STOPPEL = [[-38, -604], [-30, -594], [-22, -586], [-12, -582], [38, -604], [30, -594], [22, -586], [12, -582], [0, -581], [-34, -612], [34, -612], [-26, -602], [27, -603], [-10, -622], [10, -622]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="#5a4234"/>`).join('');
const makeup = (lippe, zu) => `${STOPPEL}${spiegel(`<circle cx="-43" cy="-620" r="13" fill="#ff5f86" opacity=".5"/>${zu ? '<ellipse cx="-24" cy="-660" rx="16" ry="17.5" fill="#8fc6f5"/><path d="M-40 -655 Q-24 -640 -8 -655" fill="none" stroke="#2d2a3e" stroke-width="5" stroke-linecap="round"/><path d="M-38 -652 l-10 8 M-30 -647 l-6 11 M-20 -646 l-1 12" stroke="#2d2a3e" stroke-width="4.5" stroke-linecap="round"/>' : '<path d="M-39 -668 Q-24 -684 -9 -669" fill="none" stroke="#6fb0f0" stroke-width="7" stroke-linecap="round"/><path d="M-37 -668 l-13 -6 M-33 -674 l-9 -12 M-25 -677 l-3 -14" stroke="#2d2a3e" stroke-width="4.5" stroke-linecap="round"/>'}`)}${lippe}`;
const ROTGES = '<path d="M-60 -676 C-62 -730 -30 -748 0 -748 C30 -748 62 -730 60 -676 C58 -620 32 -582 0 -580 C-32 -582 -58 -620 -60 -676 Z" fill="#ff1f12" opacity=".5"/>';
const DAMPF = spiegel(`<g transform="translate(-150 -690)"><circle r="19" fill="#fff" ${st(4)}/><circle cx="-24" cy="-14" r="14" fill="#fff" ${st(4)}/><circle cx="-10" cy="-30" r="11" fill="#fff" ${st(4)}/></g>`);

const NOTE = { 5: '#b9c4c0', 100: '#79b77c' };
const SCHEIN = (n, s = 1.25) => `<g transform="translate(0 48) rotate(180) scale(${s})"><rect x="-50" y="-32" width="100" height="58" rx="5" fill="${NOTE[n]}" ${st(4)}/><rect x="-42" y="-24" width="84" height="42" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>${T(0, 11, 38, `${n}€`)}</g>`;
const FAECHER = `<g transform="translate(0 50) rotate(180)">${[-34, -12, 12, 34].map((w) => `<g transform="rotate(${w}) translate(0 -62)"><rect x="-28" y="-46" width="56" height="96" rx="5" fill="#79b77c" ${st(4)}/>${T(0, -14, 22, '100', '#23502a')}</g>`).join('')}</g>`;
// Rückseite des rosa Zweithandys
const ROSA = (s = 1.2) => `<g transform="translate(0 42) rotate(180) scale(${s})"><rect x="-30" y="-66" width="60" height="108" rx="13" fill="#ff5f9b" ${st(5)}/><circle cx="-13" cy="-50" r="7" fill="${K}"/>${HERZ(0, -8, 0.52, '#fff', 6)}</g>`;
const AUFDICH = `<g transform="translate(0 34) rotate(180) scale(1.2)"><path d="M-44 -10 C-46 -44 40 -48 46 -14 L44 44 C38 66 -34 66 -40 44 Z" fill="#e9b994" ${st(4)}/><rect x="-70" y="-44" width="74" height="28" rx="14" transform="rotate(14 -30 -30)" fill="#e9b994" ${st(4)}/>${[0, 1, 2].map((i) => `<rect x="${-34 + i * 3}" y="${14 + i * 17}" width="${76 - i * 7}" height="20" rx="10" fill="#e9b994" ${st(3.5)}/>`).join('')}<path d="M-20 -22 L-30 -2 A25 25 0 0 0 20 8 L28 -14 Z" fill="#e9b994" ${st(4)}/><circle cx="-5" cy="0" r="25" fill="#f4cfae" ${st(4)}/><path d="M-16 6 Q-5 14 6 6 M-13 -2 Q-5 4 3 -2" fill="none" stroke="#d09d78" stroke-width="3.5" stroke-linecap="round"/></g>`;
// Zweithandy an die Brust gedrückt, Finger beider Hände darüber
const BRUST = `<g transform="translate(0 -452) rotate(8) scale(1.35)"><rect x="-42" y="-66" width="84" height="132" rx="15" fill="#ff5f9b" ${st(5)}/><circle cx="-24" cy="-48" r="7" fill="${K}"/>${HERZ(0, -22, 0.6, '#fff', 6)}${spiegel([0, 1, 2, 3].map((i) => `<rect x="-64" y="${-8 + i * 17}" width="54" height="18" rx="9" fill="#e9b994" ${st(3.5)}/>`).join(''))}</g>`;
const PERHAND = `<g transform="translate(0 40) rotate(180) scale(.92) translate(0 800)">${haarHinten(PER.lena)}${haarVorn(PER.lena)}</g>`;
const HEADSET = `<path d="M-84 -652 C-92 -790 92 -790 84 -652" fill="none" stroke="${K}" stroke-width="24"/><path d="M-84 -652 C-92 -790 92 -790 84 -652" fill="none" stroke="#e23d4d" stroke-width="13"/>${spiegel(`<rect x="-100" y="-684" width="34" height="64" rx="15" fill="#e23d4d" ${st(5)}/>`)}<path d="M-88 -624 C-88 -584 -62 -574 -36 -580" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><ellipse cx="-32" cy="-581" rx="13" ry="9" fill="#e23d4d" ${st(4)}/>`;
const PERLEN = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.12 + i * 0.095); return `<circle cx="${(Math.cos(a) * 46).toFixed(1)}" cy="${(-556 + Math.sin(a) * 38).toFixed(1)}" r="7.5" fill="#fff" ${st(3)}/>`; }).join('');
const NADELN = spiegel(`<path d="M-74 -376 L26 -486" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M-74 -376 L26 -486" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><circle cx="-78" cy="-372" r="11" fill="#ffd23f" ${st(4)}/>`);
const WOLLE = `<g transform="translate(0 -398)"><path d="M-58 -34 Q0 -58 58 -34 L54 72 H-54 Z" fill="#e23d4d" ${st(5)}/>${[-28, 28].map((x) => HERZ(x, 10, 0.42, '#fff', 0)).join('')}<path d="M-54 -26 Q0 -48 54 -26" fill="none" stroke="#ff8f9a" stroke-width="8" stroke-dasharray="7 8"/></g>`;

// Urlaubsplakat aus Folge 21/22: Hände in den Hüften und eifersüchtig, im letzten Bild Daumen hoch
const plakat = (Z, daumen) => { const h = URLAUB.haut, hs = URLAUB.hautS, b = '#e8336d', p = st(7);
  const arm = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${h}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>`;
  const kopf = `<clipPath id="kopfu"><rect x="-130" y="-900" width="260" height="346"/></clipPath><g clip-path="url(#kopfu)">${Z.figurD(URLAUB, { x: 0, y: 0, nurOben: true, pose: 'unten', mund: daumen ? 'lachen' : 'skeptisch', brauen: daumen ? 'hoch' : 'boese', blick: daumen ? 0 : -1 })}</g>${daumen ? `<g transform="translate(0 -728)"><rect x="-52" y="-17" width="46" height="30" rx="13" fill="${K}"/><rect x="6" y="-17" width="46" height="30" rx="13" fill="${K}"/><path d="M-8 -4 H8" stroke="${K}" stroke-width="7"/></g>` : ''}`;
  const frau = `<path d="M-60 -372 C-70 -260 -56 -150 -52 -20 H-12 L0 -300 L12 -20 H52 C56 -150 70 -260 60 -372 Z" fill="${h}" ${p}/><path d="M-66 -548 C-76 -500 -50 -470 -48 -430 C-50 -400 -62 -384 -62 -356 H62 C62 -384 50 -400 48 -430 C50 -470 76 -500 66 -548 Q0 -566 -66 -548 Z" fill="${h}" ${p}/><path d="M34 -470 C30 -430 44 -400 46 -366" fill="none" stroke="${hs}" stroke-width="9" stroke-linecap="round"/>
<path d="M-63 -372 Q0 -352 63 -372 L58 -330 Q24 -318 0 -292 Q-24 -318 -58 -330 Z" fill="${b}" ${p}/><path d="M-60 -520 Q-34 -534 -4 -500 V-472 Q-34 -458 -60 -478 Z M60 -520 Q34 -534 4 -500 V-472 Q34 -458 60 -478 Z" fill="${b}" ${p}/>${arm('M-72 -528 L-122 -448 L-66 -384')}${daumen ? arm('M72 -528 L128 -470 L176 -540') + `<g transform="translate(182 -556) rotate(24)"><rect x="-9" y="-62" width="20" height="54" rx="10" fill="${h}" ${p}/><circle r="26" fill="${h}" ${p}/></g>${kopf}` : arm('M72 -528 L122 -448 L66 -384') + kopf}`;
  return svg(`<rect width="600" height="900" fill="#6fd0f4"/><circle cx="96" cy="250" r="54" fill="#ffe066"/><rect y="480" width="600" height="170" fill="#1e9ec9"/><path d="M0 640 Q300 590 600 640 V900 H0 Z" fill="#f6d68f"/><path d="M520 660 C500 540 510 440 548 330" stroke="${K}" stroke-width="34" fill="none"/><path d="M520 660 C500 540 510 440 548 330" stroke="#a9713f" stroke-width="22" fill="none"/>${[-160, -110, -50, 0, 40].map((w) => `<path d="M0 0 C40 -44 100 -40 150 6 C100 -8 50 0 0 0 Z" transform="translate(548 330) rotate(${w})" fill="#2f9e56" ${p}/>`).join('')}<g transform="translate(286 868) scale(.84)">${frau}</g><rect width="600" height="150" fill="#ffd23f"/>${T(300, 112, 64, 'AB NACH MALLE')}<rect x="8" y="8" width="584" height="884" fill="none" stroke="${K}" stroke-width="16"/>`, '0 0 600 900'); };

const KARTE = (titel, zeilen, p) => `<g filter="url(#schatten)"><rect x="80" y="1190" width="920" height="${120 + zeilen.length * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="${K}" stroke-width="6"/><text x="540" y="1262" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="${K}">${titel}</text>${zeilen.map(([z, f, da], i) => `<g id="${p}${i}"${da ? '' : ' style="visibility:hidden"'}><rect x="110" y="${1290 + i * 100}" width="860" height="84" rx="16" fill="${f}"/>${T(540, 1348 + i * 100, 48, z, '#fff')}</g>`).join('')}</g>`;
const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(48 0)"><rect x="32" y="1312" width="470" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
const pop = (id, bei, ton = 'ding', o = {}) => ({ id, typ: 'pop', bei, von: 1.5, ton, ...o });
const leer = () => '';

export default (Z) => {
  const oben = { nurOben: true }, KOPF = [85, 137, 1.4], VORN = [35, -60], HALT = [25, 148];
  const nackt = (o) => Z.figurD('kumpel', { x: 0, y: 0, ...oben, ...o });
  // Kumpel mit Perücke: per = lena | mia | sophie, lippe = kuss | lach | '' , zu = Augen zu
  const f = (per, o, { lippe = 'kuss', zu = false, rot = false, davor = '' } = {}) => svg(haarHinten(PER[per]) + nackt({ mund: lippe === 'lach' ? 'lachen' : lippe === 'kuss' ? 'oh' : 'flach', brauen: 'hoch', ...o }) + makeup(lippe === 'kuss' ? KUSS : lippe === 'lach' ? LACHLIPPE : '', zu) + (rot ? ROTGES : '') + haarVorn(PER[per]) + (rot ? DAMPF : '') + davor);
  const oma = (o) => svg(Z.figurD(OMA, { x: 0, y: 0, ...oben, mund: 'lachen', brauen: 'hoch', pose: [[24, -88], [24, -88]], ...o }) + PERLEN + HEADSET + WOLLE + NADELN);
  const zeigF = `<rect x="-13" y="-176" width="30" height="124" rx="15" fill="#b97a52" ${st()}/>`;
  return {
    sprites: {
      plakat: plakat(Z, false), plakat_top: plakat(Z, true),
      l_kuss: f('lena', { pose: [[25, -95], KOPF] }), l_kuss_zu: f('lena', { pose: [[25, -95], KOPF] }, { zu: true }),
      l_jubel: f('lena', { pose: 'hoch' }, { lippe: 'lach' }), l_schein: f('lena', { pose: [[25, -95], HALT] }, { lippe: 'lach', davor: `<g transform="translate(212 -560) rotate(186)">${SCHEIN(5, 1.75)}</g>` }),
      l_pfeif: f('lena', { pose: [[20, 20], [10, 8]], blick: -1 }), l_handy: f('lena', { pose: [[25, -95], [62, 120]], blick: 1, extraR: ROSA(1.35) }, { lippe: 'lach' }), l_deckt: f('lena', { pose: [[24, -88], [24, -88]], blick: -1 }, { davor: BRUST }),
      l_oh: f('lena', { pose: 'ratlos', brauen: 'besorgt', schweiss: true, mund: 'oh' }, { lippe: '' }), l_stolz: f('lena', { pose: 'hueften' }, { lippe: 'lach' }),
      l_rot: f('lena', { pose: [VORN, VORN], blick: -1, brauen: 'besorgt', extraR: ROSA(1.1) }, { rot: true }), l_rot2: f('lena', { pose: [[10, 8], KOPF], blick: 1, brauen: 'besorgt' }, { rot: true, davor: `<g transform="translate(84 -770) rotate(32)">${ROSA(1.05)}</g>` }),
      l_hinten: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[25, -95], [150, 30]] }) + `<g><path d="M-76 -740 C-134 -690 -112 -590 -126 -500 C-130 -420 -80 -404 -40 -424 Q0 -400 40 -424 C80 -404 130 -420 126 -500 C112 -590 134 -690 76 -740 C44 -800 -44 -800 -76 -740 Z" fill="${PER.lena[0]}" ${st()}/>${[-84, -48, -10, 28, 66].map((x, i) => `<path d="M${x * 0.6} -740 C${x} -660 ${x * 1.1 - 8} -560 ${x * 1.12 + 6} ${-452 + (i % 2) * 14}" fill="none" stroke="${i % 2 ? PER.lena[1] : PER.lena[2]}" stroke-width="8" stroke-linecap="round"/>`).join('')}<path d="M-92 -716 C-70 -806 70 -806 92 -716" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M-92 -716 C-70 -806 70 -806 92 -716" fill="none" stroke="#ff4f8b" stroke-width="12" stroke-linecap="round"/>${SCHLEIFE(44, -782, '#ff4f8b')}</g>`),
      k_ab: svg(nackt({ pose: [[25, -95], HALT], mund: 'flach', brauen: 'besorgt', schweiss: true }) + `<g transform="translate(196 -30) scale(.62)">${haarHinten(PER.lena)}${haarVorn(PER.lena)}</g>` + Z.handProp(196, -520, undefined, { rot: 0, s: 0 })),
      k_pfeif: svg(`<circle cx="150" cy="-480" r="120" fill="#ff9cc4" opacity=".4"/><g transform="translate(142 -462) rotate(20) scale(1.5)"><rect x="-34" y="-66" width="68" height="122" rx="13" fill="#ff5f9b" ${st(5)}/><rect x="-26" y="-56" width="52" height="102" rx="7" fill="#ffe6ef"/>${HERZ(5, -24, 0.55, '#ff3d6e', 5)}${T(4, 28, 28, '???')}</g>` + nackt({ pose: [[20, 20], [10, 8]], mund: 'oh', brauen: 'hoch', blick: -1 })),
      m_tippt: f('mia', { pose: [[62, 120], VORN], blick: -1, extraL: ROSA(1.35) }), m_tippt_zu: f('mia', { pose: [[62, 120], VORN], extraL: ROSA(1.35) }, { zu: true }), m_kuss: f('mia', { pose: 'unten' }),
      m_dich: f('mia', { pose: [[25, -95], HALT], extraR: AUFDICH }, { lippe: 'lach' }), m_ratlos: f('mia', { pose: 'ratlos' }, { lippe: 'lach' }), m_geld: f('mia', { pose: [HALT, HALT], extraL: FAECHER, extraR: FAECHER }, { lippe: 'lach' }),
      r_kuss: f('sophie', { pose: [[25, -95], KOPF] }), r_kuss_zu: f('sophie', { pose: [[25, -95], KOPF] }, { zu: true }),
      oma: oma(), oma_red: oma({ mund: 'oh', pose: [[30, -96], [20, -84]] }),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB), zeig: svg(zeigF + Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild', preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung', nachlauf: 0.35,
    titelbild: {
      zeile1: 'Online eine Frau',
      zeile2: '1.000 € pro Woche?',
      strich: '1.000 €',
      gross1: 104, gross2: 98,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'LENA, 24', hook: true, text: 'Dein Kumpel ist online eine *Frau*.', bild: () => DEFS, toene: [{ name: 'pop', bei: 'Dein' }, { name: 'glitzer', bei: 'online' }, { name: 'ding', bei: 'Frau' }] },
      { text: 'Du *tippst*.', bild: leer, toene: [{ name: 'handy', bei: 'tippst' }] },
      { whoosh: false, text: '*Fünf Euro* pro Nachricht.', bild: () => DEFS + H('LENA, 24', '5 €', 'pro Nachricht', 'h2'), anim: [pop('h2', 'Fünf', 'kasse')], toene: [{ name: 'boing', bei: 'Nachricht' }] },
      { kapitel: 'GEHEIM', text: 'Einen *Kunden* hält er *geheim*.', bild: leer, toene: [{ name: 'handy', bei: 'Einen' }, { name: 'scratch', bei: 'hält' }, { name: 'riser', bei: 'geheim' }] },
      { kapitel: 'DAS GESCHÄFT', text: '*Zwanzig* Nachrichten, *hundert Euro*.', bild: () => DEFS + H('VERDIENT', '100 €', '20 × 5 €', 'h4'), anim: [pop('h4', 'hundert', 'kasse')], toene: [0, 0.17, 0.34, 0.51].map((v) => ({ name: 'pop', bei: 'Zwanzig', versatz: v })) },
      { kapitel: 'BIST DU ECHT?', text: 'Einer fragt: „Bist du *echt*?“', bild: leer, toene: [{ name: 'handy', bei: 'Einer' }, { name: 'boom', bei: 'Bist' }] },
      { text: 'Ihr schickt ein *Foto*.', bild: leer, toene: [{ name: 'deckel', bei: 'schickt' }, { name: 'deckel', bei: 'Foto' }] },
      { text: 'Von *hinten*.', bild: leer, toene: [{ name: 'boing', bei: 'hinten' }] },
      { kapitel: 'DER ANRUF', text: 'Der Nächste will *telefonieren*.', bild: leer, toene: [{ name: 'klingel', bei: 'Der' }, { name: 'scratch', bei: 'telefonieren' }] },
      { text: 'Das macht jetzt *Oma*.', bild: leer, toene: [{ name: 'gloeckchen', bei: 'Oma' }] },
      { text: '*Zweihundert Euro*.', bild: () => DEFS + H('OMA AM TELEFON', '200 €', 'mit Strickzeug', 'h10'), anim: [pop('h10', 'Zweihundert', 'kasse')] },
      { kapitel: 'SONNTAG', text: 'Sonntag: *tausend Euro*.', bild: () => DEFS + H('KASSE', '1.000 €', 'nach 1 Woche', 'h11'), anim: [pop('h11', 'tausend', 'kasse')], toene: [{ name: 'jubel', bei: 'tausend' }] },
      { text: '*Siebenhundert* davon vom *geheimen* Kunden.', bild: () => DEFS + H('GEHEIMER KUNDE', '700 €', 'wer ist das?', 'h12'), anim: [pop('h12', 'Siebenhundert', 'kasse')], toene: [{ name: 'riser', bei: 'geheimen' }] },
      { kapitel: 'WER IST DAS?', text: 'Du fragst, *wer* das ist.', bild: leer, toene: [{ name: 'pop', bei: 'fragst' }] },
      { text: 'Dein Kumpel wird *rot*.', bild: leer, toene: [{ name: 'boing', bei: 'wird' }, { name: 'quietsch', bei: 'rot' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Wer Liebe vorspielt und dafür kassiert, begeht *Betrug*.', bild: () => DEFS + `<g id="ck" style="visibility:hidden">${KARTE('DEUTSCHLAND-CHECK', [['Liebe vorspielen für Geld?', '#5a6a80', 1], ['Das ist Betrug!', '#d8352b']], 'c')}</g>`, anim: [pop('ck', 'Wer', 'pop', { von: 0.8 }), pop('c1', 'Betrug', 'stempel', { von: 1.3 })], toene: [{ name: 'boom', bei: 'Deutschland' }, { name: 'zelle', bei: 'begeht' }] },
      { text: 'Bis zu *fünf Jahre* Gefängnis.', bild: leer, toene: [{ name: 'boom', bei: 'fünf' }, { name: 'fehler', bei: 'Gefängnis' }] },
      { kapitel: 'GELÖSCHT', text: 'Ihr *löscht* alles.', bild: leer, toene: [{ name: 'pop', bei: 'löscht' }, { name: 'scratch', bei: 'alles' }] },
      { text: 'Nur *einen* Chat behält er.', bild: leer, toene: [{ name: 'riser', bei: 'einen' }] },
      { kapitel: 'NACHTS', text: 'Nachts schreibt er dem *geheimen Kunden*: „Schlaf gut, *Schatz*.“', bild: leer, toene: [{ name: 'zirpen', bei: 'Nachts' }, { name: 'handy', bei: 'Schlaf' }] },
      { whoosh: false, text: '*Dein Handy* macht *Pling*.', bild: leer, toene: [{ name: 'gloeckchen', bei: 'Pling' }] },
      { kapitel: 'KUNDE EINS', whoosh: false, text: 'Der geheime Kunde bist *du*.', bild: leer, toene: [{ name: 'riser', bei: 'Der' }, { name: 'boom', bei: 'du' }] },
      { text: '*Siebenhundert* Euro.', bild: leer, toene: [{ name: 'kasse', bei: 'Siebenhundert' }] },
      { text: 'Von *dir*.', bild: leer, toene: [{ name: 'fehler', bei: 'dir' }] },
      { text: 'Er *wusste* es.', bild: leer, toene: [{ name: 'boing', bei: 'wusste' }] },
      { text: 'Und schreibt: „Macht *fünf Euro*.“', bild: leer, toene: [{ name: 'handy', bei: 'Macht' }, { name: 'kasse', bei: 'fünf' }] },
      { kapitel: 'DAS URTEIL', whoosh: false, text: '*Herz* gebrochen.', bild: leer, toene: [{ name: 'scratch', bei: 'gebrochen' }] },
      { text: '*Konto* leer.', bild: leer, toene: [{ name: 'fehler', bei: 'leer' }] },
      { text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { kapitel: 'SOPHIE, 25', text: 'Markier den, der darauf *reinfällt*.', bild: () => DEFS, toene: [{ name: 'pop', bei: 'Markier' }, { name: 'gloeckchen', bei: 'reinfällt' }] },
    ],
  };
};
