// Folge 20: Vater von 30 Kindern (Duo, 3D). Skript: Scriptmeister-Fassung 4 (szenenplan.md), vom Nutzer freigegeben 2026-12-24.
// Offene Frage: Welche drei Wörter? Drei leere Kästchen (K3) bei der Frage, beim Check und vor dem Finale, beim Payoff füllen sie sich.
// Bilder kommen aus drei.mjs. Die SVG-Ebene trägt Zähler, Schilder, Check-Karte, Kästchen und Stempel.
import { DEFS, hud as hudRoh } from '../metalldetektor/video.mjs';

const K = '#2d2a3e';
const FIG_VB = '-380 -900 760 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const fig = (o) => ({ hautS: '#d09d78', haarL: '#6a4c38', schuh: '#2d2a3e', schuhAkzent: '#55586a', ...o });
const LEHRER = fig({ haut: '#f0c8a8', hautS: '#d6a888', haar: '#a9a39a', haarL: '#cfcac2', frisur: 'kurz', brille: true, shirt: '#4f7a5a', shirtS: '#3e6248', shirtL: '#6d9a78', hose: '#6f5b48', hoseS: '#584838', hoseL: '#8a745e' });
const MUTTER = fig({ haut: '#e9b994', haar: '#4a3426', frisur: 'bob', ohrring: '#ffffff', shirt: '#f5bf1e', shirtS: '#d39c0c', shirtL: '#ffdc6a', hose: '#2f3550', hoseS: '#23283e', hoseL: '#434a6a' });
const BLASS = { haut: '#e9e2d8', hautS: '#c9c2b8', haar: '#4a3426', haarL: '#6a4c38', frisur: 'kurz', shirt: '#f4f4f6', shirtS: '#d8d9de', shirtL: '#ffffff', hose: '#5c6170', hoseS: '#4a4e5b', hoseL: '#757b8c', schuh: '#2d2a3e', schuhAkzent: '#55586a' };
const M = {
  m1: fig({ haut: '#f1c4a3', haar: '#c8862e', haarL: '#e0a24a', frisur: 'kurz', shirt: '#d8453b', shirtS: '#b4362e', shirtL: '#e8655b', hose: '#3b4a6b', hoseS: '#2e3a55', hoseL: '#4a5c82' }),
  m2: fig({ haut: '#8d5a3c', hautS: '#74462e', haar: '#1e1612', haarL: '#3a2a20', frisur: 'kurz', shirt: '#2f9e6a', shirtS: '#257e54', shirtL: '#48b882', hose: '#2b2b33', hoseS: '#1f1f26', hoseL: '#3a3a44' }),
  m3: fig({ haut: '#f3d0b5', haar: '#2a2622', haarL: '#4a4440', frisur: 'bob', shirt: '#3a8fd8', shirtS: '#2c72b0', shirtL: '#62aeea', hose: '#d8c09a', hoseS: '#bca47e', hoseL: '#ead4b0' }),
  m4: fig({ haut: '#e8b48f', haar: '#5a3a26', haarL: '#7a5038', frisur: 'kurz', brille: true, shirt: '#f0803a', shirtS: '#cc6424', shirtL: '#ff9f62', hose: '#4a4e5b', hoseS: '#3a3d48', hoseL: '#5c6170' }),
  m5: fig({ haut: '#f3cfb3', haar: '#e2b04a', haarL: '#f2cd78', frisur: 'bob', shirt: '#e86a9a', shirtS: '#c44f7c', shirtL: '#f493b8', hose: '#4a67b0', hoseS: '#3b5494', hoseL: '#6a86cc' }),
};
// Schulranzen-Gurte über den Schultern
const RANZEN = `<path d="M-66 -556 C-74 -500 -74 -440 -66 -372 M66 -556 C74 -500 74 -440 66 -372" stroke="${K}" stroke-width="24" fill="none"/><path d="M-66 -556 C-74 -500 -74 -440 -66 -372 M66 -556 C74 -500 74 -440 66 -372" stroke="#7a4e36" stroke-width="15" fill="none"/>`;
// Angeklebter Schnurrbart mit Klebestreifen; rot/dx/dy = wie schief er sitzt
const BART = (rot = -9, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy - 617}) rotate(${rot}) scale(1.55)"><path d="M-32 6 C-24 -13 -7 -10 0 -3 C7 -10 24 -13 32 6 C24 15 8 11 0 6 C-8 11 -24 15 -32 6 Z" fill="#1d1512" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M-20 0 q8 -5 16 0 M6 0 q8 -5 16 0" stroke="#5a4a42" stroke-width="2.4" fill="none"/><rect x="18" y="-11" width="22" height="9" rx="2" transform="rotate(18 29 -6)" fill="#f3e3b0" stroke="${K}" stroke-width="1.8" opacity=".95"/></g>`;
// Handy (oder Hörer) am Ohr mit Fingern darüber
const TEL = (haut, seite = 1, farbe = '#1d1d24') => `<g transform="translate(${seite * 82} -648) scale(${seite} 1) rotate(9)"><rect x="-19" y="-66" width="38" height="128" rx="10" fill="${farbe}" stroke="${K}" stroke-width="5"/><circle cx="6" cy="-48" r="5" fill="#666a78"/>${[-6, 12, 30].map((y) => `<rect x="-24" y="${y}" width="34" height="17" rx="8" fill="${haut}" stroke="${K}" stroke-width="4"/>`).join('')}</g>`;
const OHR = [85, 137, 1.4];
const SCHEIN5 = `<g transform="translate(0 44) rotate(90)"><rect x="-46" y="-30" width="92" height="52" rx="5" fill="#b9c4c0" stroke="${K}" stroke-width="4"/><rect x="-38" y="-22" width="76" height="36" fill="none" stroke="#7d8f88" stroke-width="3"/><text x="0" y="9" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="32" fill="#2d2a3e">5€</text></g>`;
const STIFT = (f) => `<g transform="translate(0 30)"><rect x="-9" y="-18" width="18" height="104" rx="7" fill="${f}" stroke="${K}" stroke-width="4"/><path d="M-9 86 L0 108 L9 86 Z" fill="#eee" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`;
const TASSE = `<g transform="rotate(180) translate(-2 -52)"><rect x="-22" y="-26" width="44" height="46" rx="6" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M22 -14 q18 2 0 24" fill="none" stroke="${K}" stroke-width="5"/><path d="M-8 -36 q-7 -9 0 -18 M8 -36 q-7 -9 0 -18" stroke="#fff" stroke-width="4" fill="none"/></g>`;

const MONO = "'JetBrains Mono', monospace", SANS = "Inter, 'DejaVu Sans', sans-serif";
const SCHILD = (name, preis, id, ort = '600 930', farbe = '#ffd23f') => `<g id="${id}" style="visibility:hidden" filter="url(#schatten)"><g transform="translate(${ort}) rotate(-4)"><path d="M0 0 H392 a18 18 0 0 1 18 18 V134 a18 18 0 0 1 -18 18 H0 L-52 76 Z" fill="${farbe}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><circle cx="-14" cy="76" r="12" fill="#fff" stroke="${K}" stroke-width="5"/><text x="196" y="52" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="28" letter-spacing="3" fill="${K}">${name}</text><text x="196" y="126" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="70" fill="${K}">${preis}</text></g></g>`;
const KARTE = (titel, zeilen, p) => `<g filter="url(#schatten)"><rect x="80" y="1150" width="920" height="${120 + zeilen.length * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="${K}" stroke-width="6"/><text x="540" y="1222" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="${K}">${titel}</text>${zeilen.map(([z, f], i) => `<g id="${p}${i}" style="visibility:hidden"><rect x="110" y="${1250 + i * 100}" width="860" height="84" rx="16" fill="${f}"/><text x="540" y="${1308 + i * 100}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="46" fill="#fff">${z}</text></g>`).join('')}</g>`;
// Zähler mit dunklem Feld dahinter, damit er auch über Figuren lesbar bleibt
const hud = (...a) => hudRoh(...a).replace('filter="url(#schatten)">', '$&<g transform="translate(48 0)"><rect x="32" y="1312" width="470" height="250" rx="28" fill="#1d1b2a" fill-opacity="0.86"/>') + '</g>';
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });
// Drei Kästchen, immer gleiche Größe und gleicher Platz. p = ID-Vorsatz (dann versteckt, kommen per Animation)
const DREI = ['MEINER', 'GLEICH', 'AUCH'];
const kx = (i) => 90 + i * 310;
const LEER = (p, i) => `<g${p ? ` id="${p}${i}" style="visibility:hidden"` : ''} filter="url(#schatten)"><rect x="${kx(i)}" y="1250" width="280" height="170" rx="26" fill="#1d1b2a" fill-opacity="0.86" stroke="#ffd23f" stroke-width="8" stroke-dasharray="26 14"/><text x="${kx(i) + 140}" y="1377" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="112" fill="#ffd23f">?</text></g>`;
const VOLL = (p, i) => `<g${p ? ` id="${p}${i}" style="visibility:hidden"` : ''} filter="url(#schatten)"><rect x="${kx(i)}" y="1250" width="280" height="170" rx="26" fill="#ff7a1a" stroke="#fff" stroke-width="8"/><text x="${kx(i) + 140}" y="1357" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="62" fill="#fff">${DREI[i]}</text></g>`;
const K3 = (p) => [0, 1, 2].map((i) => LEER(p, i)).join('');
const popK3 = (p, bei, ton = 'pop') => [0, 1, 2].map((i) => ({ id: `${p}${i}`, typ: 'pop', bei, versatz: i * 0.14, von: 1.7, ton }));
const CHECK = [['Unterschrift gefälscht', '#d9822b'], ['= Urkundenfälschung', '#c0392b'], ['Strafbar ab 14', K]];

export default (Z) => {
  const k = (o, extra = '') => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }) + extra);
  const HK = '#e9b994';
  const tel = (o, bart = BART()) => k({ pose: [[25, -95], OHR], brauen: 'boese', mund: 'skeptisch', blick: 0, ...o }, TEL(HK) + bart);
  const m = (n, o) => svg(Z.figurD(M[n], { x: 0, y: 0, pose: 'unten', mund: 'laecheln', brauen: 'hoch', ...o }) + RANZEN);
  const mu = (o, extra = '') => svg(Z.figurD(MUTTER, { x: 0, y: 0, ...o }) + `<path d="M-26 -562 L-4 -440 L-30 -360 M26 -562 L4 -440 L30 -360" stroke="#d39c0c" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M-20 -560 L0 -462 L20 -560 Q0 -545 -20 -560 Z" fill="#fff" stroke="${K}" stroke-width="4"/>` + extra);
  const le = (o) => svg(Z.figurD(LEHRER, { x: 0, y: 0, pose: [[35, -120], [35, -120]], ...o }));
  return {
    sprites: {
      k_tel: tel(), k_tel_red: tel({ mund: 'oh' }),
      k_tel_oh: tel({ brauen: 'besorgt', mund: 'oh', schweiss: true }, BART(-16, 0, 2)),
      k_tel_rutsch: tel({ brauen: 'besorgt', mund: 'oh' }, BART(-52, 22, 14)),
      k_blass: svg(Z.figurD(BLASS, { x: 0, y: 0, pose: [[25, -95], OHR], brauen: 'besorgt', mund: 'oh', schweiss: true }) + TEL(BLASS.haut) + BART(-24, 4, 4)),
      k_ohne: svg(Z.figurD(BLASS, { x: 0, y: 0, pose: 'ratlos', brauen: 'besorgt', mund: 'oh', schweiss: true })),
      k_drei: k({ pose: [OHR, OHR], brauen: 'besorgt', mund: 'oh', schweiss: true }, TEL(HK) + TEL(HK, -1) + `<g transform="translate(4 -566) rotate(86)"><rect x="-19" y="-62" width="38" height="124" rx="10" fill="#c0392b" stroke="${K}" stroke-width="5"/><circle cx="6" cy="-44" r="5" fill="#f2b8b0"/></g>` + BART(-34, 12, 4)),
      k_zeigt: k({ pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: 1 }, BART()),
      k_nimmt: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: -1 }, BART()),
      k_schild: k({ pose: [[35, -40], [35, -40]], mund: 'skeptisch', brauen: 'boese', blick: 0 }, BART()),
      k_hart: k({ pose: 'hueften', mund: 'skeptisch', brauen: 'boese', blick: 0 }, BART()),
      k_stifte: k({ pose: [[40, 140], [40, 140]], mund: 'lachen', brauen: 'hoch', blick: 1, extraL: STIFT('#2f6fd0'), extraR: STIFT('#d8352b') }, BART()),
      k_stifte_oh: k({ pose: [[40, 140], [40, 140]], mund: 'oh', brauen: 'besorgt', blick: 0, extraL: STIFT('#2f6fd0'), extraR: STIFT('#d8352b'), schweiss: true }, BART(-20, 2, 3)),
      k_traurig: k({ pose: 'unten', mund: 'flach', brauen: 'besorgt', blick: 0 }),
      lehrer: le({ mund: 'skeptisch', brauen: 'boese' }), lehrer_red: le({ mund: 'oh', brauen: 'hoch' }),
      mutter: mu({ pose: 'winken', mund: 'lachen', brauen: 'hoch', blick: -1, extraR: TASSE }),
      mutter_tel: mu({ pose: [[25, -95], OHR], mund: 'skeptisch', brauen: 'boese' }, TEL(HK, 1, '#efe9dd')),
      mutter_tel_red: mu({ pose: [[25, -95], OHR], mund: 'oh', brauen: 'boese' }, TEL(HK, 1, '#efe9dd')),
      ...Object.fromEntries(Object.keys(M).flatMap((n, i) => [[n, m(n, { pose: i % 2 ? 'winken' : 'unten' })], [`${n}_geld`, m(n, { pose: [[10, 8], [158, -8]], mund: 'lachen', extraR: SCHEIN5 })], [`${n}_oh`, m(n, { mund: 'oh', brauen: 'besorgt', pose: 'ratlos' })]])),
      arm: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      arm_schein: svg(`<g transform="translate(0 -92) rotate(4)"><rect x="-66" y="-46" width="132" height="76" rx="6" fill="#b9c4c0" stroke="${K}" stroke-width="5"/><rect x="-55" y="-35" width="110" height="54" fill="none" stroke="#7d8f88" stroke-width="4"/><text x="0" y="13" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="50" fill="${K}">5 €</text></g>` + Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      arm_stift: svg(`<g transform="translate(6 -100) rotate(-14)"><rect x="-8" y="-34" width="16" height="96" fill="#f0a020" stroke="${K}" stroke-width="4"/><path d="M-8 -34 L0 -56 L8 -34 Z" fill="#f3d0b5" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>` + Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
      hand_blau: svg(`<g transform="translate(6 -100) rotate(-14)"><rect x="-8" y="-34" width="16" height="96" fill="#2f6fd0" stroke="${K}" stroke-width="4"/><path d="M-8 -34 L0 -56 L8 -34 Z" fill="#eee" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>` + Z.armD(0, 0, { o: 'kumpel', lang: 420 }), ARM_VB),
      hand_sek: svg(Z.armD(0, 0, { o: 'kumpel', aermel: '#e9b994', lang: 420 }), ARM_VB),
      bart: svg(`<g transform="translate(0 617)">${BART(0)}</g>`, '-70 -40 140 80'),
      controller: svg(`<g transform="translate(-190 60) rotate(28)">${Z.armD(0, 0, { o: 'macherin', lang: 420 })}</g><g transform="translate(190 60) rotate(-28) scale(-1 1)">${Z.armD(0, 0, { o: 'macherin', lang: 420 })}</g><path d="M-150 -60 C-190 -60 -210 60 -190 110 C-170 140 -130 110 -104 62 H104 C130 110 170 140 190 110 C210 60 190 -60 150 -60 C120 -76 -120 -76 -150 -60 Z" fill="#23232c" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M-130 -34 h28 v-24 h26 v24 h28 v26 h-28 v24 h-26 v-24 h-28 Z" fill="#8a8f9e" stroke="${K}" stroke-width="4"/><circle cx="96" cy="-46" r="13" fill="#ffd23f"/><circle cx="122" cy="-20" r="13" fill="#e2473b"/><circle cx="70" cy="-20" r="13" fill="#3aa6d8"/><circle cx="96" cy="6" r="13" fill="#2fbf71"/><circle cx="-36" cy="36" r="24" fill="#3a3a46" stroke="#111" stroke-width="4"/><circle cx="36" cy="36" r="24" fill="#3a3a46" stroke="#111" stroke-width="4"/>`, '-420 -120 840 560'),
    },
    layout: 'vollbild',
    preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 0.6,
    titelbild: {
      zeile1: '30 Kinder mit 17',
      zeile2: '150 € am Tag?',
      strich: '150 €',
      gross1: 112, gross2: 116,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'DER PAPA', hook: true, text: 'Dein Kumpel hat *dreißig Kinder*.', bild: () => DEFS + hud('HEUTE KRANKGEMELDET', '0 / 30', 'noch keins', {}), toene: [{ name: 'klingel', bei: 'Dein' }, { name: 'ding', bei: 'dreißig' }] },
      { text: 'Er ist *siebzehn*.', bild: () => '', toene: [{ name: 'boom', bei: 'siebzehn' }] },
      { text: '*Montagmorgen*.', bild: () => DEFS + SCHILD('MONTAG', '7:40', 's3', '560 1330'), anim: [{ id: 's3', typ: 'pop', bei: 0.1, von: 2, ton: 'ding' }] },
      { text: 'Er ruft die *Schule* an:', bild: () => '', toene: [{ name: 'handy', bei: 'ruft' }] },
      { text: '„Mein Sohn ist *krank*.“', bild: () => DEFS + H('HEUTE KRANKGEMELDET', '1 / 30', 'angeblich', 'h5'), anim: [{ id: 'h5', typ: 'pop', bei: 'krank', von: 1.5, ton: 'kasse' }], toene: [{ name: 'boing', bei: 'Mein' }] },
      { text: 'Der Sohn bist *du*.', bild: () => '', toene: [{ name: 'scratch', bei: 'Der' }, { name: 'ding', bei: 'du' }] },
      { kapitel: 'DIE FRAGE', text: 'Bald hört er *drei Wörter*.', bild: () => DEFS + K3('a'), anim: popK3('a', 'drei'), toene: [{ name: 'riser', bei: 'Bald' }] },
      { text: 'Danach ruft er *nie wieder* an.', bild: () => DEFS + K3(), toene: [{ name: 'fliegen', bei: 'Danach' }, { name: 'boom', bei: 'nie' }] },
      { text: '*Welche*?', bild: () => DEFS + K3(), toene: [{ name: 'ding', bei: 'Welche' }] },
      { kapitel: 'DAS GESCHÄFT', text: 'So läuft sein *Geschäft*: Du willst *schwänzen* und zahlst *fünf Euro*.', bild: () => DEFS + SCHILD('PRO ANRUF', '5 €', 's10'), anim: [{ id: 's10', typ: 'pop', bei: 'fünf', von: 2, ton: 'kasse' }], toene: [{ name: 'klingel', bei: 'Du' }, { name: 'whoosh', bei: 'schwänzen' }] },
      { text: 'Dafür spielt er am Telefon deinen *Vater* und unterschreibt deine *Entschuldigung*.', bild: () => '', toene: [{ name: 'handy', bei: 'spielt' }, { name: 'boing', bei: 'Vater' }, { name: 'kritzel', bei: 'unterschreibt' }, { name: 'kritzel', bei: 'Entschuldigung' }] },
      { text: '*Dreißig Schüler* machen mit.', bild: () => DEFS + H('KUNDEN', '30', 'je 5 € am Tag', 'h12'), anim: [{ id: 'h12', typ: 'pop', bei: 'Schüler', von: 1.5, ton: 'ding' }], toene: [{ name: 'jubel', bei: 'Dreißig' }] },
      { text: '*Hundertfünfzig Euro* am Tag.', bild: () => DEFS + H('30 × 5 €', '150 €', 'jeden Tag', 'h13'), anim: [{ id: 'h13', typ: 'pop', bei: 'Hundertfünfzig', versatz: 0.2, von: 1.5, ton: 'kasse' }] },
      { kapitel: 'DER VERDACHT', text: 'Dein Lehrer fragt: *Dreißig* Entschuldigungen, *eine* Handschrift?', bild: () => '', toene: [{ name: 'zirpen', bei: 'Dreißig' }, { name: 'fehler', bei: 'eine' }] },
      { text: 'Dein Kumpel kauft einen *zweiten Stift*.', bild: () => '', toene: [{ name: 'gloeckchen', bei: 'Dein' }, { name: 'glitzer', bei: 'zweiten' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Unterschriften fälschen ist ab *vierzehn* strafbar.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 'c'), anim: [{ id: 'c0', typ: 'pop', bei: 0.3, von: 1.3, ton: 'kritzel' }, { id: 'c1', typ: 'pop', bei: 'fälschen', von: 1.3, ton: 'fehler' }, { id: 'c2', typ: 'pop', bei: 'vierzehn', von: 1.3, ton: 'stempel' }], toene: [{ name: 'handschellen', bei: 'strafbar' }] },
      { text: 'Schlimmer sind die *drei Wörter*.', bild: () => DEFS + K3('b'), anim: popK3('b', 'drei', 'ding'), toene: [{ name: 'boom', bei: 'drei' }] },
      { kapitel: 'DIE WARNUNG', text: 'Du *warnst* ihn.', bild: () => '', toene: [{ name: 'pop', bei: 'warnst' }] },
      { text: 'Seine Mutter erzählt vom neuen *Job*.', bild: () => '', toene: [{ name: 'gloeckchen', bei: 'Mutter' }] },
      { text: 'Er hört *nicht* hin.', bild: () => '', toene: [{ name: 'handy', bei: 'Er' }, { name: 'handy', bei: 'nicht' }] },
      { text: '*Dreißig Kinder* machen Arbeit.', bild: () => DEFS + H('HEUTE KRANKGEMELDET', '22 / 30', '3 Anrufe gleichzeitig', 'h21'), anim: [{ id: 'h21', typ: 'pop', bei: 'Kinder', von: 1.5, ton: 'ding' }], toene: [{ name: 'handy', bei: 'machen' }] },
      { kapitel: 'DER STREIT', text: 'Vor der *Mathearbeit* will er *zehn Euro*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Vor' }, { name: 'stempel', bei: 'zehn' }, { name: 'kasse', bei: 'Euro' }] },
      { text: 'Du zahlst *nicht* und schreibst eine *Sechs*.', bild: () => '', toene: [{ name: 'deckel', bei: 'nicht' }, { name: 'kritzel', bei: 'schreibst' }, { name: 'fehler', bei: 'Sechs' }, { name: 'boom', bei: 'Sechs' }] },
      { kapitel: 'DAS SEKRETARIAT', text: 'Also gehst du ins *Sekretariat* und willst *petzen*.', bild: () => '', toene: [{ name: 'quietsch', bei: 'willst' }] },
      { text: 'Da ruft er *an*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Da' }] },
      { text: 'Zum *letzten* Mal.', bild: () => DEFS + K3('d'), anim: popK3('d', 'letzten', 'ding'), toene: [{ name: 'riser', bei: 'Zum' }] },
      { text: 'Eine neue *Sekretärin* geht ran.', bild: () => DEFS + K3(), toene: [{ name: 'klingel', bei: 'Eine' }, { name: 'deckel', bei: 'geht' }] },
      { kapitel: 'DREI WÖRTER', whoosh: false, text: '„Mein Sohn ist *krank*.“', bild: () => DEFS + K3(), toene: [{ name: 'boing', bei: 'Mein' }] },
      { text: '„*Meiner* *gleich* *auch*.“', bild: () => DEFS + K3() + [0, 1, 2].map((i) => VOLL('e', i)).join(''), anim: ['Meiner', 'gleich', 'auch'].map((w, i) => ({ id: `e${i}`, typ: 'pop', bei: w, von: 1.8, ton: 'stempel' })) },
      { text: 'Es ist seine *Mutter*.', bild: () => DEFS + [0, 1, 2].map((i) => VOLL('', i)).join(''), toene: [{ name: 'quietsch', bei: 'Es' }, { name: 'boom', bei: 'Mutter' }] },
      { kapitel: 'DIE STRAFE', whoosh: false, text: 'Jetzt hat er *dreißig Kinder* und *Hausarrest*.', bild: () => '', toene: [{ name: 'fliegen', bei: 'Jetzt' }, { name: 'zelle', bei: 'Hausarrest' }] },
      { text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { text: 'Schick das dem, der *montags* immer *krank* ist.', bild: () => DEFS + `<g id="st2">${Z.stempel(540, 1330, 'FLOP', { gross: 170, farbe: '#e23d4d', rot: -8 })}</g>`, anim: [{ id: 'st2', typ: 'weg', bei: 'dem' }], toene: [{ name: 'pop', bei: 'dem' }, { name: 'klingel', bei: 'montags' }] },
    ],
  };
};
