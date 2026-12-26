// Folge 22 „Fußbilder zu verkaufen“ (Duo, 3D, 45 s). Skript: skript.md, vom Nutzer freigegeben 2026-12-26.
// Bis zum Payoff nie zeigen: dass Kunde 1 der Chef ist und dass Bild 7 deine Füße zeigt (Sticker bleibt drauf).
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Sucher, Check-Karte und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 580', FUSS_VB = '-170 -300 340 760', MEIN_VB = '-170 -300 340 1500', KAM_VB = '-420 -300 840 900';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const fig = (o) => ({ hautS: '#d09d78', haarL: '#6a4c38', schuh: '#2d2a3e', schuhAkzent: '#55586a', ...o });
const CHEF = fig({ haut: '#eab896', haar: '#8d8b93', haarL: '#b9b7bf', frisur: 'kurz', brille: true, bart: '#8d8b93', shirt: '#34405e', shirtS: '#263049', shirtL: '#4f5e85', hose: '#2c3650', hoseS: '#20283c', hoseL: '#40507a' });
const MITB = fig({ haut: '#8d5a3c', hautS: '#74462e', haar: '#1e1612', haarL: '#3a2a20', frisur: 'kurz', shirt: '#f0803a', shirtS: '#cc6526', shirtL: '#ffa066', hose: '#2b2b33', hoseS: '#1f1f26', hoseL: '#3a3a44' });
const URLAUB = fig({ haut: '#f1c4a3', hautS: '#d9a27e', haar: '#e2b04a', haarL: '#f6d98a', frisur: 'bob', ohrring: '#ffd23f', shirt: '#f1c4a3', shirtS: '#d9a27e', shirtL: '#f6d3b6' });
const SANS = "Inter, 'DejaVu Sans', sans-serif", MONO = "'JetBrains Mono', monospace";
const T = (x, y, gr, t, f = K, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${gr}" fill="${f}" ${ex}>${t}</text>`;
const st = (b = 6) => `stroke="${K}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Füße ---------- Zehen: spreiz 0…2 für das Wackeln. Sohle (Kumpel) oder von oben (du, mit Herz)
const ZEH = [[-66, -196, 42, 58, -6], [2, -216, 28, 42, 0], [48, -200, 25, 37, 6], [86, -172, 22, 32, 14], [114, -134, 20, 27, 24]];
const zehen = (haut, sp, malen) => ZEH.map(([x, y, rx, ry, w], i) => `<g transform="translate(${x + (i - 1.6) * sp * 5} ${y + (i % 2 ? -1 : 1) * sp * 7}) rotate(${w + (i - 1.6) * sp * 5})"><ellipse rx="${rx}" ry="${ry}" fill="${haut}" ${st()}/>${malen(rx, ry)}</g>`).join('');
const RUMPF = 'M-106 -120 C-116 -178 -40 -190 20 -178 C90 -168 134 -120 122 -56 C112 0 88 40 84 120 C82 216 60 262 0 262 C-62 262 -84 216 -82 120 C-80 60 -70 20 -88 -40 C-98 -80 -102 -100 -106 -120 Z';
const sohle = (haut, hautS, sp) => zehen(haut, sp, (rx, ry) => `<ellipse cy="${-ry * 0.2}" rx="${rx * 0.62}" ry="${ry * 0.55}" fill="#f7b9a2" opacity=".75"/>`) + `<path d="${RUMPF}" fill="${haut}" ${st()}/><path d="M-84 -112 C-80 -152 -30 -160 20 -150 C76 -140 104 -110 92 -70 C60 -40 -40 -44 -84 -112 Z" fill="#f7b9a2" opacity=".75"/><ellipse cx="0" cy="196" rx="54" ry="46" fill="#f7b9a2" opacity=".75"/><path d="M-50 10 q50 26 108 6 M-46 40 q44 20 92 4" fill="none" stroke="${hautS}" stroke-width="6" stroke-linecap="round"/>`;
const HERZ = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-46 0 -36 -34 -14 -34 C-4 -34 0 -24 0 -18 C0 -24 4 -34 14 -34 C36 -34 46 0 0 30 Z" fill="#8a3ff0" ${st(5)}/>`;
const spann = (haut, hautS, sp, hose, herz = true) => `<path d="M-72 60 L-66 460 H66 L74 60 Z" fill="${haut}" ${st()}/>` + zehen(haut, sp, (rx, ry) => `<path d="M${-rx * 0.55} ${-ry * 0.3} C${-rx * 0.55} ${-ry * 0.95} ${rx * 0.55} ${-ry * 0.95} ${rx * 0.55} ${-ry * 0.3} Q0 ${ry * 0.02} ${-rx * 0.55} ${-ry * 0.3} Z" fill="#f3d9c8" ${st(4)}/>`) + `<path d="M-106 -120 C-116 -178 -40 -190 20 -178 C90 -168 134 -120 122 -56 C112 0 88 40 82 110 C76 170 70 200 66 240 H-68 C-74 190 -80 60 -88 -40 C-98 -80 -102 -100 -106 -120 Z" fill="${haut}"/><path d="M-68 240 C-74 190 -80 60 -88 -40 C-98 -80 -102 -100 -106 -120 C-116 -178 -40 -190 20 -178 C90 -168 134 -120 122 -56 C112 0 88 40 82 110 C76 170 70 200 66 240" fill="none" ${st()}/><path d="M-40 -130 L-30 -60 M10 -140 L10 -70 M54 -124 L46 -64" stroke="${hautS}" stroke-width="7" stroke-linecap="round"/>${herz ? HERZ(2, 26, 1.35) : ''}${hose ? `<path d="M-108 230 H108 L150 1190 H-150 Z" fill="#4a67b0" ${st()}/><rect x="-116" y="214" width="232" height="50" rx="16" fill="#6a86cc" ${st()}/>` : ''}`;
const SOCKE = `<path d="M-108 -110 C-120 -236 -40 -262 20 -250 C104 -236 138 -150 122 -56 C112 0 90 40 86 120 C84 216 60 262 0 262 C-62 262 -86 216 -84 120 C-80 60 -72 20 -90 -40 Z" fill="#f7f5ef" ${st()}/><path d="M-96 -150 C-60 -206 60 -204 112 -140 C70 -120 -40 -112 -104 -120 Z" fill="#dcd8cc"/><path d="M-80 60 Q0 86 88 60 L86 96 Q0 122 -82 96 Z" fill="#d8352b"/><path d="M-84 116 Q0 142 86 116 L84 152 Q0 178 -84 152 Z" fill="#2f6fd0"/><path d="M-50 -20 q46 20 100 0" fill="none" stroke="#c9c4b6" stroke-width="7" stroke-linecap="round"/>`;

const NOTE = { 5: '#b9c4c0', 100: '#79b77c' };
const SCHEIN = (n, s = 1.25) => `<g transform="translate(0 48) rotate(180) scale(${s})"><rect x="-50" y="-32" width="100" height="58" rx="5" fill="${NOTE[n]}" ${st(4)}/><rect x="-42" y="-24" width="84" height="42" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>${T(0, 11, 38, `${n}€`)}</g>`;
const HOERER = `<g transform="translate(0 40) rotate(180)"><rect x="-24" y="-44" width="48" height="92" rx="10" fill="#1b1b1f" ${st(5)}/><rect x="-17" y="-34" width="34" height="70" fill="#3aa6d8"/></g>`;
const CHATHANDY = `<g transform="translate(0 46) rotate(180) scale(1.25)"><rect x="-46" y="-92" width="92" height="140" rx="12" fill="#1b1b1f" ${st(5)}/><rect x="-38" y="-80" width="76" height="116" fill="#eef1f6"/><rect x="-38" y="-80" width="76" height="28" fill="#2f9e6a"/>${T(0, -60, 15, 'KUNDE 1', '#fff')}<rect x="-32" y="-42" width="64" height="42" rx="8" fill="#fff" ${st(3)}/>${T(0, -24, 13, 'Ich kenne')}${T(0, -8, 13, 'dich.')}</g>`;
// Hand, die direkt aus dem Bild auf dich zeigt
const AUFDICH = `<g transform="translate(0 34) rotate(180) scale(1.2)"><path d="M-44 -10 C-46 -44 40 -48 46 -14 L44 44 C38 66 -34 66 -40 44 Z" fill="#e9b994" ${st(4)}/><rect x="-70" y="-44" width="74" height="28" rx="14" transform="rotate(14 -30 -30)" fill="#e9b994" ${st(4)}/>${[0, 1, 2].map((i) => `<rect x="${-34 + i * 3}" y="${14 + i * 17}" width="${76 - i * 7}" height="20" rx="10" fill="#e9b994" ${st(3.5)}/>`).join('')}<path d="M-20 -22 L-30 -2 A25 25 0 0 0 20 8 L28 -14 Z" fill="#e9b994" ${st(4)}/><circle cx="-5" cy="0" r="25" fill="#f4cfae" ${st(4)}/><path d="M-16 6 Q-5 14 6 6 M-13 -2 Q-5 4 3 -2" fill="none" stroke="#d09d78" stroke-width="3.5" stroke-linecap="round"/></g>`;
const SAKKO = `<path d="M-26 -564 L0 -430 L26 -564 Q0 -548 -26 -564 Z" fill="#fff" ${st(4)}/><path d="M-9 -546 H9 L6 -528 L13 -466 L0 -444 L-13 -466 L-6 -528 Z" fill="#c0392b" ${st(4)}/><path d="M-26 -564 L-46 -520 L-34 -504 L0 -430 M26 -564 L46 -520 L34 -504 L0 -430 V-354" fill="none" ${st(5)}/><circle cx="-12" cy="-396" r="5" fill="${K}"/>`;
const THERMO = `<g transform="translate(12 -598) rotate(24)"><rect x="0" y="-9" width="92" height="18" rx="9" fill="#fff" ${st(4)}/><path d="M12 0 H62" stroke="#e23d4d" stroke-width="7"/><circle cx="88" cy="0" r="11" fill="#e23d4d" ${st(4)}/></g><g transform="translate(-6 -796) rotate(-8)"><path d="M-54 26 C-66 -18 -30 -34 0 -34 C34 -34 64 -14 54 26 Q0 40 -54 26 Z" fill="#7cc4ee" ${st(5)}/><rect x="-15" y="-52" width="30" height="22" rx="7" fill="#d8453b" ${st(4)}/></g>`;
const HALBZETTEL = (li) => `<g transform="translate(0 52) rotate(180) scale(1.25)"><path d="M-40 -60 H${li ? 28 : 40} L${li ? 40 : 28} -34 L${li ? 26 : 40} -10 L${li ? 40 : 26} 16 L${li ? 30 : 38} 44 H-40 Z" fill="#fffdf6" ${st(4)}/>${T(0, -28, 17, li ? 'KRANK' : 'SCHEIN')}<path d="M-28 -8 H18 M-28 10 H12" stroke="#9aa3b5" stroke-width="5"/></g>`;
const TELLER = `<g transform="translate(0 44) rotate(180) scale(1.2)"><path d="M-56 0 H56 Q46 30 0 30 Q-46 30 -56 0 Z" fill="#fff" ${st(4)}/><path d="M-46 0 C-44 -30 -12 -38 0 -32 C20 -42 46 -24 46 0 Z" fill="#f5cf62" ${st(4)}/><circle cx="-14" cy="-14" r="6" fill="#4fae4a"/><circle cx="16" cy="-18" r="6" fill="#4fae4a"/><rect x="-4" y="-12" width="14" height="10" fill="#f0908c"/></g>`;
const GABEL = `<g transform="translate(0 44) rotate(180)"><path d="M0 40 V-46 M-12 -84 V-60 Q0 -44 12 -60 V-84 M0 -84 V-50" fill="none" ${st(13)}/><path d="M0 40 V-46 M-12 -84 V-60 Q0 -44 12 -60 V-84 M0 -84 V-50" fill="none" stroke="#dfe3e8" stroke-width="6" stroke-linecap="round"/><ellipse cy="-90" rx="22" ry="13" fill="#f5cf62" ${st(4)}/></g>`;
// Kamera: Rückseite mit Display (deine Hände) oder Vorderseite (er knipst)
const kamHinten = (Z) => svg(`${[-1, 1].map((q) => `<g transform="translate(${q * 214} 40) scale(${q * -1} 1)">${Z.armD(0, 60, { o: 'macherin', lang: 520, rot: 10, s: 1.25 })}</g>`).join('')}<rect x="-70" y="-236" width="140" height="90" rx="18" fill="#3a3f4d" ${st(9)}/><rect x="-56" y="-222" width="112" height="40" rx="8" fill="#fff7dc" ${st(6)}/><rect x="-210" y="-160" width="420" height="290" rx="40" fill="#2a2d38" ${st(9)}/><rect x="120" y="-190" width="66" height="34" rx="12" fill="#e23d4d" ${st(7)}/><rect x="-176" y="-124" width="290" height="218" rx="14" fill="#c9365a" ${st(7)}/><g transform="translate(-78 4) rotate(-10) scale(.34)">${sohle('#f0c7a6', '#d8a680', 0)}</g><g transform="translate(18 4) rotate(10) scale(-.34 .34)">${sohle('#f0c7a6', '#d8a680', 0)}</g><circle cx="162" cy="-70" r="28" fill="#4a5060" ${st(6)}/><circle cx="162" cy="16" r="18" fill="#4a5060" ${st(6)}/>${[-1, 1].map((q) => `<g transform="translate(${q * 214} 44) rotate(${q * -8})">${[0, 1, 2].map((i) => `<rect x="${q > 0 ? -44 : -34}" y="${-34 + i * 36}" width="78" height="34" rx="17" fill="#b97a52" ${st(6)}/>`).join('')}</g>`).join('')}`, KAM_VB);
const KAMVORN = `<g transform="translate(0 -706)"><rect x="-26" y="-74" width="52" height="34" rx="8" fill="#3a3f4d" ${st(5)}/><rect x="-18" y="-67" width="36" height="18" fill="#fff7dc" ${st(3)}/><rect x="-88" y="-46" width="176" height="112" rx="18" fill="#2a2d38" ${st(6)}/><circle cy="12" r="46" fill="#3f4656" ${st(6)}/><circle cy="12" r="31" fill="#17324a" ${st(5)}/><circle cx="-10" cy="2" r="9" fill="#bfe6ff"/><rect x="50" y="-60" width="26" height="16" rx="5" fill="#e23d4d" ${st(4)}/></g>`;

// Urlaubsplakat aus Folge 21: Sie hält sich die Nase zu, im letzten Bild Daumen hoch
const plakat = (Z, daumen) => { const h = URLAUB.haut, hs = URLAUB.hautS, b = '#e8336d', p = st(7);
  const arm = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${h}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>`;
  const kopf = `<clipPath id="kopfu"><rect x="-130" y="-900" width="260" height="346"/></clipPath><g clip-path="url(#kopfu)">${Z.figurD(URLAUB, { x: 0, y: 0, nurOben: true, pose: 'unten', mund: daumen ? 'lachen' : 'eklig', brauen: daumen ? 'hoch' : 'boese' })}</g><g transform="translate(0 -728)"><rect x="-52" y="-17" width="46" height="30" rx="13" fill="${K}"/><rect x="6" y="-17" width="46" height="30" rx="13" fill="${K}"/><path d="M-8 -4 H8" stroke="${K}" stroke-width="7"/></g>`;
  const frau = `<path d="M-60 -372 C-70 -260 -56 -150 -52 -20 H-12 L0 -300 L12 -20 H52 C56 -150 70 -260 60 -372 Z" fill="${h}" ${p}/><path d="M-66 -548 C-76 -500 -50 -470 -48 -430 C-50 -400 -62 -384 -62 -356 H62 C62 -384 50 -400 48 -430 C50 -470 76 -500 66 -548 Q0 -566 -66 -548 Z" fill="${h}" ${p}/><path d="M34 -470 C30 -430 44 -400 46 -366" fill="none" stroke="${hs}" stroke-width="9" stroke-linecap="round"/>
<path d="M-63 -372 Q0 -352 63 -372 L58 -330 Q24 -318 0 -292 Q-24 -318 -58 -330 Z" fill="${b}" ${p}/><path d="M-60 -520 Q-34 -534 -4 -500 V-472 Q-34 -458 -60 -478 Z M60 -520 Q34 -534 4 -500 V-472 Q34 -458 60 -478 Z" fill="${b}" ${p}/>${arm('M-72 -528 L-122 -448 L-66 -384')}${daumen ? arm('M72 -528 L128 -470 L176 -540') + `<g transform="translate(182 -556) rotate(24)"><rect x="-9" y="-62" width="20" height="54" rx="10" fill="${h}" ${p}/><circle r="26" fill="${h}" ${p}/></g>${kopf}` : kopf + arm('M72 -528 L150 -560 L44 -672') + `<g transform="translate(18 -690)"><circle r="25" fill="${h}" ${p}/><rect x="-34" y="-22" width="36" height="17" rx="8" fill="${h}" ${st(5)}/><rect x="-32" y="0" width="34" height="17" rx="8" fill="${h}" ${st(5)}/></g>`}`;
  return svg(`<rect width="600" height="900" fill="#6fd0f4"/><circle cx="96" cy="250" r="54" fill="#ffe066"/><rect y="480" width="600" height="170" fill="#1e9ec9"/><path d="M0 640 Q300 590 600 640 V900 H0 Z" fill="#f6d68f"/><path d="M520 660 C500 540 510 440 548 330" stroke="${K}" stroke-width="34" fill="none"/><path d="M520 660 C500 540 510 440 548 330" stroke="#a9713f" stroke-width="22" fill="none"/>${[-160, -110, -50, 0, 40].map((w) => `<path d="M0 0 C40 -44 100 -40 150 6 C100 -8 50 0 0 0 Z" transform="translate(548 330) rotate(${w})" fill="#2f9e56" ${p}/>`).join('')}<g transform="translate(286 868) scale(.84)">${frau}</g><rect width="600" height="150" fill="#ffd23f"/>${T(300, 112, 64, 'AB NACH MALLE')}<rect x="8" y="8" width="584" height="884" fill="none" stroke="${K}" stroke-width="16"/>`, '0 0 600 900'); };

const KARTE = (titel, zeilen, p) => `<g filter="url(#schatten)"><rect x="80" y="1190" width="920" height="${120 + zeilen.length * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="${K}" stroke-width="6"/><text x="540" y="1262" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="${K}">${titel}</text>${zeilen.map(([z, f, da], i) => `<g id="${p}${i}"${da ? '' : ' style="visibility:hidden"'}><rect x="110" y="${1290 + i * 100}" width="860" height="84" rx="16" fill="${f}"/>${T(540, 1348 + i * 100, 48, z, '#fff')}</g>`).join('')}</g>`;
const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(48 0)"><rect x="32" y="1312" width="470" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
const pop = (id, bei, ton = 'ding', o = {}) => ({ id, typ: 'pop', bei, von: 1.5, ton, ...o });
const SUCHER = `<g id="su" style="visibility:hidden" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M110 560 V430 H240 M840 430 H970 V560 M970 1420 V1550 H840 M240 1550 H110 V1420"/><path d="M500 990 H580 M540 950 V1030" stroke-width="8"/></g>`;
const leer = () => '';

export default (Z) => {
  const oben = { nurOben: true };
  const k = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }));
  const ch = (o, davor = '') => svg(Z.figurD(CHEF, { x: 0, y: 0, ...o }) + SAKKO + davor);
  const HAUT = Z.FIGUREN2.kumpel.haut, HAUTS = Z.FIGUREN2.kumpel.hautS;
  const KOPF = [85, 137, 1.4];
  const drei3 = (n, f, vb = FUSS_VB) => Object.fromEntries([0, 1, 2].map((i) => [`${n}_${i}`, svg(f(i), vb)]));
  return {
    sprites: {
      ...drei3('fuss', (i) => sohle(HAUT, HAUTS, i)), ...drei3('mein', (i) => spann('#b97a52', '#9c6240', i, true), MEIN_VB), ...drei3('meinr', (i) => spann('#b97a52', '#9c6240', i, true, false), MEIN_VB),
      socke: svg(SOCKE, FUSS_VB), foto7: svg(spann('#b97a52', '#9c6240', 0, false), FUSS_VB),
      kamera: kamHinten(Z), plakat: plakat(Z, false), plakat_top: plakat(Z, true),
      s_chill: k({ ...oben, pose: [KOPF, KOPF], mund: 'lachen', brauen: 'hoch' }), s_chill_red: k({ ...oben, pose: [KOPF, KOPF], mund: 'laecheln', brauen: 'hoch' }),
      s_jubel: k({ ...oben, pose: 'hoch', mund: 'lachen', brauen: 'hoch' }), s_schein: k({ ...oben, pose: [[25, -95], [25, 148]], mund: 'lachen', brauen: 'hoch', extraR: SCHEIN(5, 1.7) }),
      s_ratlos: k({ ...oben, pose: 'ratlos', mund: 'flach', brauen: 'hoch' }),
      s_dich: k({ ...oben, pose: [[25, -95], [25, 148]], mund: 'oh', brauen: 'hoch', extraR: AUFDICH }),
      s_stolz: k({ ...oben, pose: 'hueften', mund: 'lachen', brauen: 'hoch' }),
      s_eklig: k({ ...oben, pose: 'ratlos', mund: 'eklig', brauen: 'besorgt', schweiss: true }), s_hundert: k({ ...oben, pose: [[25, 148], [25, -95]], mund: 'lachen', brauen: 'hoch', extraL: SCHEIN(100, 1.7) }),
      s_krank: svg(Z.figurD('kumpel', { x: 0, y: 0, ...oben, pose: [[25, -95], KOPF], mund: 'oh', brauen: 'besorgt', extraR: HOERER, schweiss: true }) + THERMO), s_krank_red: svg(Z.figurD('kumpel', { x: 0, y: 0, ...oben, pose: [[25, -95], KOPF], mund: 'eklig', brauen: 'besorgt', extraR: HOERER, schweiss: true }) + THERMO),
      s_krank_grins: svg(Z.figurD('kumpel', { x: 0, y: 0, ...oben, pose: [[25, -95], KOPF], mund: 'lachen', brauen: 'boese', extraR: HOERER }) + THERMO),
      s_pfeif: k({ ...oben, pose: [[20, 20], [10, 8]], mund: 'oh', brauen: 'hoch', blick: -1 }),
      s_oh: k({ ...oben, pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true }), s_brief: k({ ...oben, pose: [[35, -60], [35, -60]], mund: 'oh', brauen: 'besorgt', schweiss: true }),
      s_knips: svg(Z.figurD('kumpel', { x: 0, y: 0, ...oben, pose: [KOPF, KOPF], mund: 'lachen', brauen: 'hoch' }) + KAMVORN),
      k_oh: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true }), k_husten: k({ pose: [[25, -95], [25, -95]], mund: 'eklig', brauen: 'besorgt', schweiss: true }),
      k_fuenfer: k({ pose: [[10, 8], [25, 148]], mund: 'grins', brauen: 'besorgt', extraR: SCHEIN(5, 1.5), schweiss: true }), k_fuenfer_red: k({ pose: [[10, 8], [25, 148]], mund: 'lachen', brauen: 'besorgt', extraR: SCHEIN(5, 1.5), schweiss: true }),
      c_tel: ch({ ...oben, pose: [[25, -95], KOPF], mund: 'skeptisch', brauen: 'boese', extraR: HOERER }), c_tel_red: ch({ ...oben, pose: [[25, -95], KOPF], mund: 'oh', brauen: 'boese', extraR: HOERER }),
      c_handy: ch({ pose: [[10, 8], [25, 148]], mund: 'skeptisch', brauen: 'boese', extraR: CHATHANDY }), c_handy_red: ch({ pose: [[10, 8], [25, 148]], mund: 'oh', brauen: 'boese', extraR: CHATHANDY }),
      c_bild: ch({ pose: [[35, -60], [35, -60]], mund: 'skeptisch', brauen: 'hoch' }), c_bild_red: ch({ pose: [[35, -60], [35, -60]], mund: 'oh', brauen: 'hoch' }),
      c_zeigt: ch({ pose: [[10, 8], [40, -8, 1.3]], mund: 'oh', brauen: 'hoch' }),
      c_riss: ch({ pose: [[28, 142], [28, 142]], mund: 'oh', brauen: 'boese', extraL: HALBZETTEL(true), extraR: HALBZETTEL(false) }),
      m_isst: svg(Z.figurD(MITB, { x: 0, y: 0, pose: [[40, 60], [62, 120]], mund: 'lachen', brauen: 'hoch', extraL: TELLER, extraR: GABEL })), m_kaut: svg(Z.figurD(MITB, { x: 0, y: 0, pose: [[40, 60], [45, 60]], mund: 'laecheln', brauen: 'hoch', extraL: TELLER, extraR: GABEL })),
      gruppe: svg(`<rect width="900" height="560" fill="#8fd0ee"/><rect y="250" width="900" height="120" fill="#3a9cc8"/><rect y="350" width="900" height="210" fill="#e9d49a"/>${[[CHEF, 130], ['kumpel', 340], ['macherin', 550], [MITB, 760]].map(([o, x]) => { const f = { ...(typeof o === 'string' ? Z.FIGUREN2[o] : o) }; f.schuh = f.haut; f.schuhAkzent = f.haut; const nur = o === 'macherin'; return nur ? `<g transform="translate(${x} 520) scale(.5)"><path d="M-62 -60 L-58 -360 H58 L62 -60 Z" fill="#4a67b0" ${st()}/><path d="M-86 -350 L-90 -520 Q0 -580 90 -520 L86 -350 Z" fill="#7b4fd6" ${st()}/><circle cy="-690" r="92" fill="#1e1410" ${st()}/><path d="M-74 -14 C-76 -46 -58 -58 -8 -58 V-8 H-74 Z M74 -14 C76 -46 58 -58 8 -58 V-8 H74 Z" fill="#b97a52" ${st()}/></g>` : `<g transform="translate(${x} 520) scale(.5)">${Z.figurD(f, { x: 0, y: 0, pose: 'hueften', mund: 'lachen' })}</g>`; }).join('')}`, '0 0 900 560'),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      hand: svg(Z.armD(0, 0, { o: 'kumpel', aermel: HAUT, lang: 420 }), ARM_VB), chefhand: svg(`<rect x="-13" y="-132" width="30" height="80" rx="15" fill="#eab896" ${st()}/>` + Z.armD(0, 0, { o: CHEF, lang: 420 }), ARM_VB),
    },
    layout: 'vollbild', preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung', nachlauf: 0.6,
    titelbild: {
      zeile1: 'Fußbilder verkaufen',
      zeile2: '1.000 € pro Woche?',
      strich: '1.000 €',
      gross1: 98, gross2: 98,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'FUSSBILDER', hook: true, text: 'Dein Kumpel verkauft *Fußbilder*.', bild: () => DEFS, toene: [{ name: 'pop', bei: 'Dein' }, { name: 'ding', bei: 'Fußbilder' }] },
      { text: 'Du *knipst*.', bild: leer, toene: [{ name: 'deckel', bei: 'knipst' }] },
      { kapitel: 'KUNDE EINS', whoosh: false, text: '*Fünf Euro* pro Bild.', bild: () => DEFS + H('PRO BILD', '5 €', 'verkauft', 'h2'), anim: [pop('h2', 'pro', 'kasse')] },
      { text: 'Kunde eins schreibt: „Ich *kenne dich*.“', bild: leer, toene: [{ name: 'handy', bei: 'Kunde' }, { name: 'boom', bei: 'Ich' }] },
      { text: 'Nicht *ihn*. *Dich*.', bild: leer, toene: [{ name: 'scratch', bei: 'Nicht' }, { name: 'boom', bei: 'Dich' }] },
      { kapitel: 'DAS GESCHÄFT', text: 'So läuft euer *Geschäft*: Er hält die *Füße* hin, du *fotografierst*, *Fremde* zahlen.', bild: () => DEFS + SUCHER, anim: [{ id: 'su', typ: 'zeige', bei: 'fotografierst', versatz: -0.05 }, { id: 'su', typ: 'weg', bei: 'Fremde', versatz: -0.05 }], toene: [{ name: 'boing', bei: 'Füße' }, { name: 'pop', bei: 'fotografierst' }, { name: 'pop', bei: 'fotografierst', versatz: 0.4 }, { name: 'handy', bei: 'Fremde' }, { name: 'kasse', bei: 'zahlen' }] },
      { text: '*Zehn Bilder*, *fünfzig Euro*.', bild: () => DEFS + H('VERDIENT', '50 €', '10 × 5 €', 'h6'), anim: [pop('h6', 'fünfzig', 'kasse')], toene: [0, 0.16, 0.32, 0.48].map((v) => ({ name: 'pop', bei: 'Zehn', versatz: v })) },
      { text: 'Mit *Socke* kostet extra.', bild: leer, toene: [{ name: 'quietsch', bei: 'Socke' }, { name: 'ding', bei: 'extra' }] },
      { kapitel: 'DER NUDELSALAT', text: 'Einer will Füße im *Nudelsalat*.', bild: leer, toene: [{ name: 'matsch', bei: 'Füße' }, { name: 'matsch', bei: 'Nudelsalat' }] },
      { text: '*Zweihundert Euro*.', bild: () => DEFS + H('EIN BILD', '200 €', 'mit Nudelsalat', 'h9'), anim: [pop('h9', 'Zweihundert', 'kasse')] },
      { kapitel: 'EINE WOCHE', text: 'Freitag: *tausend Euro*.', bild: () => DEFS + H('KASSE', '1.000 €', 'nach 1 Woche', 'h10'), anim: [pop('h10', 'tausend', 'kasse')], toene: [{ name: 'jubel', bei: 'tausend' }] },
      { text: 'Montag meldet ihr euch beim *Chef* *krank*.', bild: leer, toene: [{ name: 'klingel', bei: 'Montag' }, { name: 'boom', bei: 'Chef' }, { name: 'boing', bei: 'krank' }] },
      { kapitel: 'BILD SIEBEN', text: 'Und *Kunde eins* kauft immer nur *Bild sieben*.', bild: () => DEFS + H('KUNDE 1', '5 ×', 'immer Bild 7', 'h12'), anim: [pop('h12', 'immer', 'fehler'), { id: 'h12', typ: 'weg', bei: 'nur', versatz: -0.05 }], toene: [...[0, 0.18, 0.36].map((v) => ({ name: 'pop', bei: 'Kunde', versatz: v })), { name: 'riser', bei: 'Bild' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Wer im Netz verkauft, braucht ein *Impressum*.', bild: () => DEFS + `<g id="ck" style="visibility:hidden">${KARTE('DEUTSCHLAND-CHECK', [['Du verkaufst im Netz?', '#5a6a80', 1], ['Impressum ist Pflicht!', '#d9822b']], 'c')}</g>`, anim: [pop('ck', 'Wer', 'pop', { von: 0.8 }), pop('c1', 'Impressum', 'stempel', { von: 1.3 })], toene: [{ name: 'boom', bei: 'Deutschland' }] },
      { text: 'Mit *echter Adresse*.', bild: leer, toene: [{ name: 'kritzel', bei: 'echter' }] },
      { text: 'Sonst bis zu *fünfzigtausend Euro* Bußgeld.', bild: () => DEFS + H('BUSSGELD', '50.000 €', 'im schlimmsten Fall', 'h15'), anim: [pop('h15', 'Bußgeld', 'fehler')], toene: [{ name: 'boom', bei: 'fünfzigtausend' }] },
      { kapitel: 'DIE ADRESSE', text: 'Jetzt steht da: *eure*.', bild: leer, toene: [{ name: 'stempel', bei: 'eure' }] },
      { text: 'Es *klingelt*.', bild: leer, toene: [{ name: 'klingel', bei: 'klingelt' }] },
      { kapitel: 'DIE TÜR', text: '*Kunde eins* steht vor der Tür: euer *Chef*.', bild: () => DEFS + H('KUNDE 1', 'CHEF', 'ihr seid „krank“', 'h18'), anim: [pop('h18', 'Chef', 'fehler')], toene: [{ name: 'riser', bei: 'Kunde' }, { name: 'boom', bei: 'Chef' }] },
      { text: 'Er zeigt auf *Bild sieben*.', bild: leer, toene: [{ name: 'pop', bei: 'zeigt' }, { name: 'scratch', bei: 'Bild' }] },
      { text: 'Dann auf *deine Füße*.', bild: leer, toene: [{ name: 'boom', bei: 'deine' }] },
      { kapitel: 'DER VERRAT', text: 'Dein Kumpel hat *deine* mitverkauft.', bild: () => DEFS + H('DEIN ANTEIL', '5 €', 'von 1.000 €', 'h21'), anim: [pop('h21', 'Dein', 'kasse', { versatz: 0.15 }), { id: 'h21', typ: 'weg', bei: 'hat', versatz: -0.05 }], toene: [{ name: 'boom', bei: 'deine' }] },
      { kapitel: 'DAS URTEIL', whoosh: false, text: '*Job* weg.', bild: leer, toene: [{ name: 'scratch', bei: 'Job' }] },
      { text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { text: 'Markier den, der dich für *fünf Euro* verkauft.', bild: () => DEFS + H('DEINE FÜSSE', '5 €', 'pro Bild', 'h24'), anim: [pop('h24', 'fünf', 'kasse')], toene: [{ name: 'pop', bei: 'Markier' }, { name: 'gloeckchen', bei: 'verkauft' }] },
    ],
  };
};
