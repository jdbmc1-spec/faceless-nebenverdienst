// Folge 21: Acht Plätze im ICE (Duo, 3D). Skript: skript.md, vom Nutzer freigegeben 2026-12-24.
// Offene Frage: Warum steht er um Viertel nach acht selbst? Die Uhr kommt immer wieder, die 15-Minuten-Regel darf vor „Jeder leere Platz“ weder gesagt noch gezeigt werden.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Check-Karte und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', HOCH_VB = '-380 -1330 760 1360', ARM_VB = '-90 -140 180 580';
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
      k_klemm: k({ pose: [[150, -30], [10, 8]], mund: 'eklig', brauen: 'besorgt', blick: 1, schweiss: true }),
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
      hand: svg(Z.armD(0, 0, { o: 'kumpel', aermel: '#e9b994', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild',
    preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 0.6,
    szenen: [
      { kapitel: 'DER ZUG', hook: true, text: 'Dein Kumpel sitzt im *ICE*.', bild: () => DEFS + hud('RESERVIERT', '8 / 8', 'alle für ihn', {}), toene: [{ name: 'gloeckchen', bei: 'Dein' }, { name: 'ding', bei: 'ICE' }] },
      { text: 'Auf *acht Plätzen*.', bild: () => DEFS + hud('RESERVIERT', '8 / 8', 'alle für ihn', {}), toene: [{ name: 'boom', bei: 'acht' }] },
      { text: '*Acht Uhr*, Abfahrt in *Hamburg*.', bild: leer, toene: [{ name: 'ding', bei: 'Acht' }, { name: 'riser', bei: 'Abfahrt' }] },
      { text: 'Alle anderen *stehen*.', bild: leer, toene: [{ name: 'fehler', bei: 'stehen' }] },
      { kapitel: 'DIE FRAGE', text: 'Um *Viertel nach acht* steht er *selbst*.', bild: () => DEFS + H('UHRZEIT', '8:15', 'gleich', 'h5'), anim: [pop('h5', 'Viertel')], toene: [{ name: 'boom', bei: 'steht' }] },
      { text: 'Obwohl er *alles bezahlt* hat.', bild: leer, toene: [{ name: 'kasse', bei: 'alles' }] },
      { text: '*Warum*?', bild: () => DEFS + H('UHRZEIT', '8:15', 'warum?', 'h7'), anim: [pop('h7', 'Warum', 'boom')] },
      { kapitel: 'DAS GESCHÄFT', text: 'So läuft sein *Geschäft*: Er reserviert *acht Plätze*, für je *fünf Euro fünfzig*.', bild: () => DEFS + H('BEZAHLT', '44 €', '8 × 5,50 €', 'h8'), anim: [pop('h8', 'fünf', 'kasse')], toene: [{ name: 'handy', bei: 'reserviert' }, ...[0, 0.16, 0.32, 0.48].map((v) => ({ name: 'pop', bei: 'acht', versatz: v }))] },
      { text: 'Dann *wartet* er, bis alle stehen, und verkauft jeden Platz für *dreißig*.', bild: leer, toene: [{ name: 'zirpen', bei: 'wartet' }, { name: 'deckel', bei: 'verkauft' }, { name: 'stempel', bei: 'dreißig' }] },
      { text: 'Macht fast *zweihundert Euro* Gewinn.', bild: () => DEFS + H('8 × 30 € − 44 €', '196 €', 'wenn es klappt', 'h10'), anim: [pop('h10', 'zweihundert', 'kasse')], toene: [{ name: 'glitzer', bei: 'Euro' }] },
      { kapitel: 'DER FREUND', text: 'Auch *du* stehst.', bild: leer, toene: [{ name: 'scratch', bei: 'Auch' }] },
      { text: '„*Dreißig Euro*“, sagt er.', bild: leer, toene: [{ name: 'boing', bei: 'Dreißig' }] },
      { text: 'Zu seinem *besten Freund*.', bild: leer, toene: [{ name: 'fehler', bei: 'besten' }] },
      { text: 'Du *zahlst* und *setzt* dich.', bild: () => DEFS + H('NOCH ZU HABEN', '7', 'Plätze', 'h14'), anim: [pop('h14', 'setzt')], toene: [{ name: 'kasse', bei: 'zahlst' }, { name: 'sessel', bei: 'dich' }] },
      { kapitel: 'DIE GEBOTE', text: 'Eine *Oma* bietet dreißig, ein *Vater* fünfzig, ein *Anzugträger* achtzig.', bild: () => DEFS + H('GEBOT', '30 €', 'Oma', 'a1') + H('GEBOT', '50 €', 'Vater mit Kind', 'a2') + H('GEBOT', '80 €', 'Anzugträger', 'a3'), anim: [pop('a1', 'dreißig'), { id: 'a1', typ: 'weg', bei: 'Vater' }, pop('a2', 'fünfzig'), { id: 'a2', typ: 'weg', bei: 'Anzugträger' }, pop('a3', 'achtzig', 'kasse')], toene: [{ name: 'gloeckchen', bei: 'Oma' }, { name: 'boing', bei: 'Vater' }] },
      { text: 'Dein Kumpel *schüttelt* den Kopf:', bild: leer, toene: [{ name: 'quietsch', bei: 'schüttelt' }] },
      { text: '„Ich warte auf *hundert*.“', bild: leer, toene: [{ name: 'stempel', bei: 'hundert' }] },
      { kapitel: 'DIE KONTROLLE', text: 'Da kommt die *Schaffnerin*:', bild: leer, toene: [{ name: 'klingel', bei: 'Da' }, { name: 'boom', bei: 'Schaffnerin' }] },
      { text: '„Sind die Plätze *frei*?“', bild: leer, toene: [{ name: 'ding', bei: 'frei' }] },
      { text: '„Alles *reserviert*“, grinst er.', bild: leer, toene: [{ name: 'pop', bei: 'reserviert' }, { name: 'glitzer', bei: 'grinst' }] },
      { text: 'Sie schaut auf die *Uhr*.', bild: () => DEFS + H('UHRZEIT', '8:11', 'Hamburg → München', 'h21'), anim: [pop('h21', 'Uhr')], toene: [{ name: 'riser', bei: 'schaut' }] },
      { text: 'Und *bleibt stehen*.', bild: leer, toene: [{ name: 'boom', bei: 'bleibt' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Jeder Fahrgast darf nur *einen Platz* belegen.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', [['1 Fahrgast', '#d9822b'], ['= 1 Platz', '#c0392b']], 'c'), anim: [pop('c0', 0.35, 'kritzel', { von: 1.3 }), pop('c1', 'einen', 'stempel', { von: 1.3 })], toene: [{ name: 'fehler', bei: 'belegen' }] },
      { text: 'Das ist aber *nicht* sein Problem.', bild: leer, toene: [{ name: 'riser', bei: 'Das' }, { name: 'boom', bei: 'nicht' }] },
      { kapitel: 'DIE GIER', text: '*Acht Uhr vierzehn*.', bild: () => DEFS + H('UHRZEIT', '8:14', 'Hamburg → München', 'h25'), anim: [pop('h25', 0.1), { id: 'h25', typ: 'weg', bei: 'vierzehn', versatz: -0.05 }] },
      { text: 'Der Anzugträger ruft: „*Hundert*!“', bild: leer, toene: [{ name: 'klingel', bei: 'ruft' }, { name: 'kasse', bei: 'Hundert' }] },
      { text: 'Dein Kumpel will *zweihundert*.', bild: leer, toene: [{ name: 'kritzel', bei: 'will' }, { name: 'stempel', bei: 'zweihundert' }] },
      { kapitel: '8:15 UHR', whoosh: false, text: '*Viertel nach acht*.', bild: () => DEFS + H('UHRZEIT', '8:15', 'Hamburg → München', 'h28'), anim: [pop('h28', 'nach', 'boom')], toene: [{ name: 'ding', bei: 'Viertel' }] },
      { text: '„Jetzt sind sie *frei*“, sagt die Schaffnerin.', bild: leer, toene: [{ name: 'scratch', bei: 'frei' }, { name: 'whoosh', bei: 'sagt' }] },
      { text: 'Jeder *leere* Platz verfällt nach *fünfzehn Minuten*.', bild: () => DEFS + H('LEER SEIT ABFAHRT', '15 MIN', '= Platz ist weg', 'h30'), anim: [pop('h30', 'fünfzehn', 'stempel')], toene: [{ name: 'jubel', bei: 'Jeder' }, { name: 'sessel', bei: 'Platz' }, { name: 'sessel', bei: 'verfällt' }] },
      { kapitel: 'DIE STRAFE', whoosh: false, text: 'Nur *er* steht.', bild: leer, toene: [{ name: 'fliegen', bei: 'er' }] },
      { text: 'Bis *München*.', bild: () => DEFS + H('NOCH', '5 STD.', 'bis München', 'h32'), anim: [pop('h32', 'München', 'fehler')] },
      { text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { text: 'Schick das dem, der im Zug *immer steht*.', bild: () => DEFS + `<g id="st2">${Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8 })}</g>`, anim: [{ id: 'st2', typ: 'weg', bei: 'dem' }], toene: [{ name: 'pop', bei: 'dem' }, { name: 'gloeckchen', bei: 'steht' }] },
    ],
  };
};
