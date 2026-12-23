// Folge 19: Nachgerechnet – Die Schwarzfahrer-Kasse (Duo, 3D). Erstes Video nach den Tempo-Regeln (Hook ≤ 3 s, ≥ 7 Wechsel/10 s).
// Bilder kommen aus drei.mjs (U-Bahn-Waggon). Die SVG-Ebene trägt Schilder, HUD, Monats-Pille, Strichliste, Check-Karte, Stempel.
import { DEFS, hud } from '../metalldetektor/video.mjs';

const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const fig = (o) => ({ hautS: '#d09d78', haarL: '#6a4c38', schuh: '#2d2a3e', schuhAkzent: '#55586a', ...o });
// Kontrolleur: dunkelblaues Hemd, Glatze, Bart, Dienstausweis am Band
const KONTROLLEUR = fig({ haut: '#e2ab86', hautS: '#c98f6c', haar: '#3a2e26', haarL: '#5a4a3e', frisur: 'glatze', bart: '#3a2e26', shirt: '#26344f', shirtS: '#1c2840', shirtL: '#34466a', hose: '#22252e', hoseS: '#191b22', hoseL: '#30343f' });
const AUSWEIS = '<path d="M-30 -586 L0 -468 L30 -586" stroke="#c0392b" stroke-width="7" fill="none"/><rect x="-28" y="-476" width="56" height="70" rx="7" fill="#fff" stroke="#2a2622" stroke-width="4"/><rect x="-20" y="-464" width="40" height="13" fill="#1f6fb2"/><rect x="-20" y="-444" width="28" height="6" fill="#999"/><rect x="-20" y="-432" width="34" height="6" fill="#999"/>';
const M = {
  m1: fig({ haut: '#f1c4a3', haar: '#c8862e', haarL: '#e0a24a', frisur: 'kurz', shirt: '#d8453b', shirtS: '#b4362e', shirtL: '#e8655b', hose: '#3b4a6b', hoseS: '#2e3a55', hoseL: '#4a5c82' }),
  m2: fig({ haut: '#8d5a3c', hautS: '#74462e', haar: '#1e1612', haarL: '#3a2a20', frisur: 'kurz', shirt: '#2f9e6a', shirtS: '#257e54', shirtL: '#48b882', hose: '#2b2b33', hoseS: '#1f1f26', hoseL: '#3a3a44' }),
  m3: fig({ haut: '#f3d0b5', haar: '#2a2622', haarL: '#4a4440', frisur: 'bob', ohrring: '#ffd23f', shirt: '#8a5cc8', shirtS: '#6f48a6', shirtL: '#a37ade', hose: '#d8c09a', hoseS: '#bca47e', hoseL: '#ead4b0' }),
  m4: fig({ haut: '#e8b48f', haar: '#8a8178', haarL: '#a69d94', frisur: 'kurz', brille: true, shirt: '#f0a020', shirtS: '#cc861a', shirtL: '#ffbb44', hose: '#4a4e5b', hoseS: '#3a3d48', hoseL: '#5c6170' }),
};

const MONO = "'JetBrains Mono', monospace", SANS = "Inter, 'DejaVu Sans', sans-serif";
// Preisschild oben rechts (unter den Untertiteln)
const SCHILD = (name, preis, id, farbe = '#ffd23f') => `<g id="${id}" style="visibility:hidden" filter="url(#schatten)"><g transform="translate(600 500) rotate(-4)"><path d="M0 0 H392 a18 18 0 0 1 18 18 V134 a18 18 0 0 1 -18 18 H0 L-52 76 Z" fill="${farbe}" stroke="#2d2a3e" stroke-width="6" stroke-linejoin="round"/><circle cx="-14" cy="76" r="12" fill="#fff" stroke="#2d2a3e" stroke-width="5"/><text x="196" y="52" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="28" letter-spacing="3" fill="#2d2a3e">${name}</text><text x="196" y="126" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="70" fill="#2d2a3e">${preis}</text></g></g>`;
// Monats-Pille oben rechts
const MONAT = (n, id) => `<g${id ? ` id="${id}" style="visibility:hidden"` : ''} filter="url(#schatten)"><rect x="740" y="76" width="280" height="64" rx="32" fill="#2d2a3e" stroke="#ffd23f" stroke-width="4"/><text x="880" y="119" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" fill="#ffd23f">MONAT ${n}</text></g>`;
// Strichliste: 9 Striche, jeder ploppt einzeln (Fünferbündel mit Querstrich)
const STRICHE = (p) => `<g filter="url(#schatten)"><rect x="140" y="1250" width="800" height="300" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="#2d2a3e" stroke-width="6"/><text x="540" y="1312" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="#2d2a3e">ERWISCHT · 1 WOCHE</text>${Array.from({ length: 9 }, (_, i) => {
  const b = Math.floor(i / 5), k = i % 5, x = 260 + b * 330 + k * 52;
  return `<g id="${p}${i}" style="visibility:hidden">${k === 4 ? `<path d="M${x - 230} 1490 L${x + 10} 1360" stroke="#c0392b" stroke-width="14" stroke-linecap="round"/>` : `<path d="M${x} 1360 L${x} 1500" stroke="#2d2a3e" stroke-width="14" stroke-linecap="round"/>`}</g>`;
}).join('')}</g>`;
// Zwei Balken: raus (rot) gegen rein (grün)
const BALKEN = `<g filter="url(#schatten)"><rect x="80" y="1230" width="920" height="330" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="#2d2a3e" stroke-width="6"/><text x="540" y="1292" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="#2d2a3e">MONAT 2</text>
<g id="b16r" style="visibility:hidden"><rect x="120" y="1320" width="760" height="96" rx="16" fill="#c0392b"/><text x="150" y="1388" font-family="${SANS}" font-weight="900" font-size="50" fill="#fff">RAUS: 540 €</text></g>
<g id="b16g" style="visibility:hidden"><rect x="120" y="1436" width="563" height="96" rx="16" fill="#1f9d55"/><text x="150" y="1504" font-family="${SANS}" font-weight="900" font-size="50" fill="#fff">REIN: 400 €</text></g></g>`;
// Karte unten mit Zeilen; Zeilen ab „ab“ sind versteckt und kommen per Animation
const KARTE = (titel, zeilen, ab, p, bis = zeilen.length) => `<g filter="url(#schatten)"><rect x="80" y="1150" width="920" height="${120 + bis * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="#2d2a3e" stroke-width="6"/><text x="540" y="1222" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="#2d2a3e">${titel}</text>${zeilen.slice(0, bis).map(([z, f], i) => `<g id="${p}${i}"${i >= ab ? ' style="visibility:hidden"' : ''}><rect x="110" y="${1250 + i * 100}" width="860" height="84" rx="16" fill="${f}"/><text x="540" y="${1308 + i * 100}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${z.length > 24 ? 38 : 46}" fill="#fff">${z}</text></g>`).join('')}</g>`;
const GRUEN = '#1f9d55', ROT = '#c0392b';
const CHECK = [['Schwarzfahren: Straftat', ROT], ['öfter erwischt: Anzeige', ROT], ['Kasse = Versicherung?', '#d9822b'], ['ohne Erlaubnis: bis 5 Jahre', ROT]];
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });

export default (Z) => {
  const k = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }));
  const ko = (o) => svg(Z.figurD(KONTROLLEUR, { x: 0, y: 0, pose: 'halten', ...o }) + AUSWEIS);
  const m = (n, o) => svg(Z.figurD(M[n], { x: 0, y: 0, pose: 'halten', mund: 'laecheln', ...o }));
  return {
    sprites: {
      kumpel: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_jubel: k({ pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kumpel_oh: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', blick: 1, schweiss: true }),
      kumpel_brief: k({ pose: 'halten', mund: 'oh', brauen: 'besorgt', blick: 1 }),
      kumpel_grins: k({ pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kontrolleur: ko({ mund: 'skeptisch', brauen: 'boese', blick: -1 }),
      kontrolleur_nett: ko({ mund: 'laecheln', brauen: 'hoch', blick: 1 }),
      m1: m('m1', { blick: 1 }), m2: m('m2', { pose: 'unten', blick: -1 }), m3: m('m3', { blick: 1 }), m4: m('m4', { pose: 'unten', blick: -1 }),
      m1_oh: m('m1', { mund: 'oh', brauen: 'besorgt', pose: 'ratlos' }), m3_oh: m('m3', { mund: 'oh', brauen: 'besorgt', pose: 'ratlos' }),
      arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild',
    preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 0.8, // Ende ohne Ausklang (Feedback 2026-12-22)
    szenen: [
      { kapitel: 'DER PLAN', hook: true, text: 'Dreißig Leute. Keiner kauft mehr ein *Ticket*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Dreißig' }, { name: 'pop', bei: 'Keiner' }, { name: 'fehler', bei: 'Ticket' }] },
      { text: 'Du und dein Kumpel gründen eine *Kasse*.', bild: () => '', toene: [{ name: 'deckel', bei: 'Kasse' }] },
      { text: 'Jeder zahlt *fünf Euro* im Monat.', bild: () => DEFS + H('PRO KOPF', '5 €', 'jeden Monat', 'h2'), anim: [{ id: 'h2', typ: 'pop', bei: 'fünf', von: 1.5, ton: 'kasse' }] },
      { text: 'Wer erwischt wird, kriegt die *sechzig Euro* zurück.', bild: () => DEFS + SCHILD('STRAFE', '60 €', 's3', '#ff8a7a'), anim: [{ id: 's3', typ: 'pop', bei: 'sechzig', von: 2 }], toene: [{ name: 'kasse', bei: 'zurück' }] },
      { kapitel: 'DIE RECHNUNG', text: '*Deutschlandticket*: *63 Euro* im Monat.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschlandticket' }, { name: 'ding', bei: '63' }] },
      { text: 'Eure Kasse: *5 Euro*.', bild: () => DEFS + SCHILD('EURE KASSE', '5 €', 's5'), anim: [{ id: 's5', typ: 'pop', bei: '5', von: 2, ton: 'kasse' }] },
      { text: 'Dreißig Leute: *150 Euro* im Topf.', bild: () => DEFS + H('IM TOPF', '150 €', '30 × 5 €', 'h6'), anim: [{ id: 'h6', typ: 'pop', bei: '150', von: 1.5, ton: 'kasse' }] },
      { text: 'Erwischt wird nur, wer *Pech* hat.', bild: () => '', toene: [{ name: 'zirpen', bei: 'Pech' }] },
      { kapitel: 'MONAT EINS', text: 'Monat eins: *zwei* Kontrollen.', bild: () => DEFS + MONAT(1, 'p8'), anim: [{ id: 'p8', typ: 'pop', bei: 'Monat', von: 1.6 }], toene: [{ name: 'ding', bei: 'zwei' }, { name: 'ding', bei: 'zwei', versatz: 0.35 }] },
      { text: 'Zweimal sechzig: *120 Euro*.', bild: () => DEFS + MONAT(1) + H('AUSGEZAHLT', '−120 €', '2 × 60 €', 'h9'), anim: [{ id: 'h9', typ: 'pop', bei: '120', von: 1.5, ton: 'fehler' }] },
      { text: '*30 Euro* Gewinn. *Goldgrube*?', bild: () => DEFS + MONAT(1) + H('GEWINN', '+30 €', 'nach Monat eins', 'h10'), anim: [{ id: 'h10', typ: 'pop', bei: '30', von: 1.5, ton: 'kasse' }], toene: [{ name: 'jubel', bei: 'Goldgrube' }] },
      { kapitel: 'MONAT ZWEI', text: 'Monat zwei: Es spricht sich *rum*.', bild: () => DEFS + MONAT(2, 'p11'), anim: [{ id: 'p11', typ: 'pop', bei: 'Monat', von: 1.6 }], toene: [{ name: 'handy', bei: 'spricht' }, { name: 'handy', bei: 'rum' }] },
      { text: '*Achtzig* Leute wollen rein.', bild: () => DEFS + H('MITGLIEDER', '80', 'vorher 30', 'h12'), anim: [{ id: 'h12', typ: 'pop', bei: 'Achtzig', von: 1.5 }], toene: [{ name: 'jubel', bei: 'wollen' }] },
      { text: 'Und *alle* fahren schwarz.', bild: () => '', toene: [{ name: 'zirpen', bei: 'schwarz' }] },
      { text: 'Das merken auch die *Kontrolleure*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Das' }, { name: 'boom', bei: 'Kontrolleure' }] },
      { text: '*Neun* Erwischte in einer Woche.', bild: () => DEFS + STRICHE('e15_'), anim: Array.from({ length: 9 }, (_, i) => ({ id: `e15_${i}`, typ: 'pop', bei: 0.12 + i * 0.17, von: 1.8, ton: 'ding', lautstaerke: 0.22 })) },
      { text: '*540* raus, *400* rein.', bild: () => DEFS + BALKEN, anim: [{ id: 'b16r', typ: 'pop', bei: '540', von: 1.3, ton: 'fehler' }, { id: 'b16g', typ: 'pop', bei: '400', von: 1.3, ton: 'kasse' }] },
      { text: 'Die Kasse ist *leer*.', bild: () => DEFS + H('KASSE', '0 €', 'nach zwei Monaten', 'h17'), anim: [{ id: 'h17', typ: 'pop', bei: 'leer', von: 1.5, ton: 'fehler' }], toene: [{ name: 'fliegen', bei: 'leer' }] },
      { text: 'Und es wird *schlimmer*.', bild: () => '', toene: [{ name: 'riser', bei: 'Und' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Schwarzfahren ist eine *Straftat*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 0, 'c19_', 1), anim: [{ id: 'c19_0', typ: 'pop', bei: 'Schwarzfahren', von: 1.3, ton: 'fehler' }], toene: [{ name: 'handy', bei: 'Deutschland-Check' }] },
      { text: 'Wer öfter erwischt wird, bekommt eine *Anzeige*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 1, 'c20_', 2), anim: [{ id: 'c20_1', typ: 'pop', bei: 'Anzeige', von: 1.3, ton: 'stempel' }] },
      { text: 'Dann kommt ein *Brief*. Nicht von der *Bahn*.', bild: () => '', toene: [{ name: 'whoosh', bei: 'Brief' }, { name: 'zirpen', bei: 'Bahn' }] },
      { text: 'Von der *Finanzaufsicht*.', bild: () => '', toene: [{ name: 'boom', bei: 'Finanzaufsicht' }] },
      { text: 'Geld gegen ein Risiko: Das kann schon eine *Versicherung* sein.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 2, 'c23_', 3), anim: [{ id: 'c23_2', typ: 'pop', bei: 'Versicherung', von: 1.3, ton: 'ding' }] },
      { text: 'Ohne Erlaubnis: bis zu *fünf Jahre* Haft.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 3, 'c24_'), anim: [{ id: 'c24_3', typ: 'pop', bei: 'fünf', von: 1.3, ton: false }], toene: [{ name: 'zelle', bei: 'Haft' }] },
      { kapitel: 'DAS ERGEBNIS', text: '*Minus 110 Euro*. Plus *Anzeige*. *Flop*.', bild: () => DEFS + H('BILANZ', '−110 €', '+ eine Anzeige', 'h25') + Z.stempel(540, 1730, 'FLOP', { gross: 130, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'h25', typ: 'pop', bei: 'Minus', von: 1.6, ton: 'fehler' }, { id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }], toene: [{ name: 'handschellen', bei: 'Anzeige' }] },
      { kapitel: 'DIE POINTE', text: 'Und dein Kumpel? Hat längst ein *Deutschlandticket*.', bild: () => '', toene: [{ name: 'riser', bei: 'Und' }, { name: 'glitzer', bei: 'Deutschlandticket' }] },
      { text: 'Bezahlt aus der *Kasse*.', bild: () => DEFS + SCHILD('AUS DER KASSE', '63 €', 's27', '#ff8a7a'), anim: [{ id: 's27', typ: 'pop', bei: 'Kasse', von: 2, ton: 'kasse' }] },
      { text: 'Markier deinen *Kassenwart*.', bild: () => '', toene: [{ name: 'pop', bei: 'Markier' }, { name: 'klingel', bei: 'Kassenwart' }] },
    ],
  };
};
