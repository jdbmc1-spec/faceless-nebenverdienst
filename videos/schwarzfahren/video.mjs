// Folge 19: Nachgerechnet – Die Schwarzfahrer-Kasse (Duo, 3D). Skript vom Nutzer (Feedback 2026-12-23): Story mit Streit und Wendung.
// Tempo-Regeln: Hook ≤ 3 s, ≥ 7 Wechsel/10 s.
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
const STRICHE = (p, n = 9) => `<g filter="url(#schatten)"><rect x="140" y="1250" width="800" height="300" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="#2d2a3e" stroke-width="6"/><text x="540" y="1312" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="#2d2a3e">ERWISCHT · 1 WOCHE</text>${Array.from({ length: n }, (_, i) => {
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
const CHECK = [['Geld nehmen', '#d9822b'], ['Zahlung versprechen', '#d9822b'], ['= Versicherung', ROT], ['braucht eine Erlaubnis', ROT]];
const RECHNUNG = [['80 × 5 € = 400 € rein', GRUEN], ['5 × 60 € = 300 € raus', ROT], ['Rest: 100 €', '#2d2a3e']];
const H = (label, zahl, zeile, id) => hud(label, zahl, zeile, { id, versteckt: true });

// ende: 0 = Ursprung, 1 = Kumpel wird selbst erwischt, 2 = Mia hat ihn angezeigt, 3 = nur gekürzt (Auswahl durch den Nutzer, 2026-12-23)
export const bau = (Z, ende = 0) => {
  const k = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }));
  const ko = (o) => svg(Z.figurD(KONTROLLEUR, { x: 0, y: 0, pose: 'halten', ...o }) + AUSWEIS);
  const m = (n, o) => svg(Z.figurD(M[n], { x: 0, y: 0, pose: 'halten', mund: 'laecheln', ...o }));
  const FLOP = (o) => ({ ...o, bild: () => DEFS + Z.stempel(540, 1500, 'FLOP', { gross: 150, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] });
  const MARKIER = { text: 'Markier deinen *Kassenwart*.', bild: () => '', toene: [{ name: 'pop', bei: 'Markier' }, { name: 'klingel', bei: 'Kassenwart' }] };
  const KURZCHECK = [
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: *Geld nehmen*, *Strafen zahlen*, das kann schon eine *Versicherung* sein.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', [CHECK[0], ['Strafen zahlen', '#d9822b'], CHECK[2]], 0, 'c28_'), anim: [{ id: 'c28_0', typ: 'pop', bei: 0.3, von: 1.3, ton: 'kasse' }, { id: 'c28_1', typ: 'pop', bei: 'Strafen', von: 1.3, ton: 'kritzel' }, { id: 'c28_2', typ: 'pop', bei: 'Versicherung', von: 1.3, ton: 'fehler' }], toene: [{ name: 'handy', bei: 'Deutschland-Check' }] },
    FLOP({ text: '*Ohne Erlaubnis*: *Flop*.' }),
  ];
  const ENDEN = {
    0: [
        { kapitel: 'DER CHECK', text: '*Deutschland-Check*: *Geld nehmen*, *Zahlung versprechen*, das kann schon eine *Versicherung* sein.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 0, 'c28_', 3), anim: [{ id: 'c28_0', typ: 'pop', bei: 0.3, von: 1.3, ton: 'kasse' }, { id: 'c28_1', typ: 'pop', bei: 'Zahlung', von: 1.3, ton: 'kritzel' }, { id: 'c28_2', typ: 'pop', bei: 'Versicherung', von: 1.3, ton: 'fehler' }], toene: [{ name: 'handy', bei: 'Deutschland-Check' }] },
        { text: 'Und die braucht eine *Erlaubnis*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 3, 'c29_'), anim: [{ id: 'c29_3', typ: 'pop', bei: 'Erlaubnis', von: 1.3, ton: 'stempel' }] },
        { kapitel: 'DAS ERGEBNIS', text: '*Flop*.', bild: () => DEFS + Z.stempel(540, 1500, 'FLOP', { gross: 150, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
        { kapitel: 'DIE POINTE', text: 'Und das fehlende *Geld*?', bild: () => '', toene: [{ name: 'riser', bei: 'Und' }] },
        { text: 'Sein *Ticket*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Ticket' }] },
        { text: 'Bezahlt von *allen*, die *keins* haben.', bild: () => '', toene: [{ name: 'kasse', bei: 'Bezahlt' }, { name: 'zirpen', bei: 'keins' }] },
        { text: 'Markier deinen *Kassenwart*.', bild: () => '', toene: [{ name: 'pop', bei: 'Markier' }, { name: 'klingel', bei: 'Kassenwart' }] },
    ],
    1: [
      ...KURZCHECK,
      { kapitel: 'DIE KONTROLLE', text: 'Dann steigt der *Kontrolleur* ein.', bild: () => '', toene: [{ name: 'klingel', bei: 'Dann' }, { name: 'boom', bei: 'Kontrolleur' }] },
      { text: 'Dein Kumpel *grinst*.', bild: () => '', toene: [{ name: 'zirpen', bei: 'grinst' }] },
      { text: 'Er hat ja ein *Ticket*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Ticket' }] },
      { text: 'Bezahlt aus eurer *Kasse*.', bild: () => '', toene: [{ name: 'kasse', bei: 'Bezahlt' }] },
      { text: '*Piep*.', bild: () => '', toene: [{ name: 'ding', bei: 'Piep' }] },
      { text: '*Gesperrt*.', bild: () => '', toene: [{ name: 'fehler', bei: 'Gesperrt' }, { name: 'boom', bei: 'Gesperrt', versatz: 0.05 }] },
      { text: 'Die Kasse ist *leer*.', bild: () => '', toene: [{ name: 'fliegen', bei: 'leer' }] },
      { text: '*Sechzig Euro*.', bild: () => DEFS + `<g transform="translate(-240 780)">${SCHILD('STRAFE', '60 €', 's37', '#ff8a7a')}</g>`, anim: [{ id: 's37', typ: 'pop', bei: 'Sechzig', von: 2 }], toene: [{ name: 'stempel', bei: 'Sechzig' }] },
      { text: 'Und *keiner* zahlt.', bild: () => '', toene: [{ name: 'deckel', bei: 'keiner' }] },
      { kapitel: 'DIE POINTE', text: 'Jetzt fahren *einundachtzig* schwarz.', bild: () => DEFS + H('SCHWARZFAHRER', '81', 'vorher 80', 'h39'), anim: [{ id: 'h39', typ: 'pop', bei: 'einundachtzig', von: 1.5, ton: 'kasse' }, { id: 'h39', typ: 'weg', bei: 'schwarz', versatz: -0.05 }], toene: [{ name: 'fehler', bei: 'schwarz' }] },
      MARKIER,
    ],
    2: [
      ...KURZCHECK,
      { kapitel: 'DIE POINTE', text: 'Und wer hat ihn *angezeigt*?', bild: () => '', toene: [{ name: 'riser', bei: 'Und' }] },
      { text: '*Mia*.', bild: () => '', toene: [{ name: 'boom', bei: 'Mia' }] },
      { text: 'Die hat jetzt eine *eigene Kasse*.', bild: () => '', toene: [{ name: 'deckel', bei: 'eigene' }] },
      { text: '*Zehn Euro* im Monat.', bild: () => DEFS + H('PRO KOPF', '10 €', 'jeden Monat', 'h33'), anim: [{ id: 'h33', typ: 'pop', bei: 'Zehn', von: 1.5, ton: 'kasse' }] },
      { text: 'Und *achtzig* sind schon drin.', bild: () => DEFS + H('MITGLIEDER', '80', 'schon wieder', 'h34'), anim: [{ id: 'h34', typ: 'pop', bei: 'achtzig', von: 1.5, ton: 'kasse' }], toene: [{ name: 'jubel', bei: 'Und' }] },
      MARKIER,
    ],
    3: [
      { kapitel: 'DER CHECK', text: '*Warum*?', bild: () => '', toene: [{ name: 'riser', bei: 'Warum' }] },
      { text: 'Ohne *Erlaubnis* *Versicherung* gespielt.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', [['Erlaubnis: keine', '#d9822b'], ['Versicherung gespielt', ROT]], 0, 'c29_'), anim: [{ id: 'c29_0', typ: 'pop', bei: 'Erlaubnis', von: 1.3, ton: 'kritzel' }, { id: 'c29_1', typ: 'pop', bei: 'Versicherung', von: 1.3, ton: 'fehler' }] },
      FLOP({ kapitel: 'DAS ERGEBNIS', text: '*Flop*.' }),
      { kapitel: 'DIE POINTE', text: 'Und das fehlende *Geld*?', bild: () => '', toene: [{ name: 'riser', bei: 'Und' }] },
      { text: 'Sein *Ticket*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Ticket' }] },
      MARKIER,
    ],
  };
  return {
    sprites: {
      kumpel: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_jubel: k({ pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kumpel_oh: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', blick: 1, schweiss: true }),
      kumpel_brief: k({ pose: 'halten', mund: 'oh', brauen: 'besorgt', blick: 1 }),
      kumpel_komisch: k({ pose: 'ratlos', mund: 'flach', brauen: 'hoch', blick: -1 }),
      kumpel_hart: k({ pose: 'hueften', mund: 'skeptisch', brauen: 'boese', blick: 1 }),
      kumpel_ertappt: k({ pose: 'zeigt', mund: 'oh', brauen: 'besorgt', blick: -1, schweiss: true }),
      kumpel_grins: k({ pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kontrolleur: ko({ mund: 'skeptisch', brauen: 'boese', blick: -1 }),
      kontrolleur_nett: ko({ mund: 'laecheln', brauen: 'hoch', blick: 1 }),
      m1: m('m1', { blick: 1 }), m2: m('m2', { pose: 'unten', blick: -1 }), m3: m('m3', { blick: 1 }), m4: m('m4', { pose: 'unten', blick: -1 }),
      m1_oh: m('m1', { mund: 'oh', brauen: 'besorgt', pose: 'ratlos' }), m3_oh: m('m3', { mund: 'oh', brauen: 'besorgt', pose: 'ratlos' }),
      ...Object.fromEntries(['m1', 'm2', 'm3', 'm4'].map((n) => [`${n}_boese`, m(n, { mund: 'oh', brauen: 'boese', pose: 'zeigt', blick: 1 })])),
      m3_schlau: m('m3', { mund: 'lachen', brauen: 'boese', blick: 1 }),
      arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
    },
    dreiOpt: { ende },
    layout: 'vollbild',
    preis: false,
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 1.5, // knapp über 60 s (Monetarisierung); mit Stimme lieber übers Tempo regeln und auf 0.8 zurück
    szenen: [
      { kapitel: 'DER ANFANG', hook: true, text: 'Achtzig Leute fahren *schwarz*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Achtzig' }, { name: 'fehler', bei: 'schwarz' }] },
      { text: '*Angezeigt* wird dein *Kumpel*.', bild: () => '', toene: [{ name: 'stempel', bei: 'Angezeigt' }, { name: 'boom', bei: 'Kumpel' }] },
      { text: 'Dabei hat nur *er* ein *Ticket*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Ticket' }] },
      { text: 'Angefangen hat es mit *Mia*.', bild: () => '', toene: [{ name: 'riser', bei: 'Angefangen' }] },
      { text: '*Erwischt*.', bild: () => '', toene: [{ name: 'ding', bei: 'Erwischt' }, { name: 'fehler', bei: 'Erwischt', versatz: 0.2 }] },
      { text: '*Sechzig Euro*.', bild: () => DEFS + SCHILD('STRAFE', '60 €', 's5', '#ff8a7a'), anim: [{ id: 's5', typ: 'pop', bei: 'Sechzig', von: 2 }] },
      { text: 'Dein Kumpel *zahlt*.', bild: () => '', toene: [{ name: 'kasse', bei: 'zahlt' }] },
      { text: 'Aus eurer *Kasse*.', bild: () => '', toene: [{ name: 'deckel', bei: 'Kasse' }] },
      { kapitel: 'DER DEAL', text: '*Fünf Euro* im Monat, und er zahlt *jede Strafe*.', bild: () => DEFS + H('PRO KOPF', '5 €', 'jeden Monat', 'h8'), anim: [{ id: 'h8', typ: 'pop', bei: 'Fünf', von: 1.5, ton: 'kasse' }], toene: [{ name: 'ding', bei: 'jede' }] },
      { text: 'Mit *Unterschrift*.', bild: () => '', toene: [{ name: 'kritzel', bei: 'Unterschrift' }] },
      { text: 'Bald zahlen *achtzig* ein.', bild: () => DEFS + H('MITGLIEDER', '80', 'je 5 € im Monat', 'h10'), anim: [{ id: 'h10', typ: 'pop', bei: 'achtzig', von: 1.5, ton: 'kasse' }], toene: [{ name: 'jubel', bei: 'Bald' }] },
      { text: '*Fünf* werden erwischt.', bild: () => DEFS + STRICHE('e11_', 5).replace('ERWISCHT · 1 WOCHE', 'ERWISCHT'), anim: Array.from({ length: 5 }, (_, i) => ({ id: `e11_${i}`, typ: 'pop', bei: 0.12 + i * 0.2, von: 1.8, ton: 'ding', lautstaerke: 0.25 })) },
      { kapitel: 'DIE RECHNUNG', text: '*Hundert Euro* müssten noch drin sein.', bild: () => DEFS + KARTE('NACHGERECHNET', RECHNUNG, 0, 'r12_'), anim: [{ id: 'r12_0', typ: 'pop', bei: 'Hundert', von: 1.3, ton: 'kasse' }, { id: 'r12_1', typ: 'pop', bei: 'müssten', von: 1.3, ton: 'fehler' }, { id: 'r12_2', typ: 'pop', bei: 'drin', von: 1.3, ton: 'ding' }] },
      { text: 'Drin sind *dreiunddreißig*.', bild: () => DEFS + H('IN DER KASSE', '33 €', 'statt 100 €', 'h13'), anim: [{ id: 'h13', typ: 'pop', bei: 'dreiunddreißig', von: 1.5, ton: 'fehler' }] },
      { text: '„*Komisch*“, sagt dein Kumpel.', bild: () => '', toene: [{ name: 'zirpen', bei: 'Komisch' }] },
      { kapitel: 'DER STREIT', text: 'Dann erwischen sie *dich*.', bild: () => DEFS + SCHILD('STRAFE', '60 €', 's15', '#ff8a7a'), anim: [{ id: 's15', typ: 'pop', bei: 'dich', von: 2, ton: 'fehler' }], toene: [{ name: 'ding', bei: 'erwischen' }] },
      { text: 'Dein Kumpel zahlt *nicht*.', bild: () => '', toene: [{ name: 'deckel', bei: 'nicht' }] },
      { text: '„Du hast *unterschrieben*!“', bild: () => '', toene: [{ name: 'boom', bei: 'unterschrieben' }] },
      { text: 'Er wirft dich aus der *Gruppe*.', bild: () => '', toene: [{ name: 'handy', bei: 'wirft' }, { name: 'fehler', bei: 'Gruppe' }] },
      { text: 'Also schickst du den *Zettel* an *alle*.', bild: () => '', toene: [{ name: 'whoosh', bei: 'schickst' }, { name: 'handy', bei: 'alle' }] },
      { text: '„*Dieb*!“, schreiben sie.', bild: () => '', toene: [{ name: 'handy', bei: 'Dieb' }, { name: 'handy', bei: 'Dieb', versatz: 0.25 }, { name: 'boom', bei: 'schreiben' }] },
      { text: 'Jetzt wollen *alle* ihr *Geld* zurück.', bild: () => DEFS + H('ZURÜCK', '400 €', '80 × 5 €', 'h21'), anim: [{ id: 'h21', typ: 'pop', bei: 'Geld', von: 1.5, ton: 'kasse' }] },
      { text: 'Er hat es *nicht*.', bild: () => '', toene: [{ name: 'fliegen', bei: 'nicht' }] },
      ...(ende === 2 ? [{ text: 'Es steckt in seinem *Ticket*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Ticket' }] }] : []),
      { kapitel: 'DER BRIEF', text: 'Dann kommt der *Brief*.', bild: () => '', toene: [{ name: 'whoosh', bei: 'Brief' }] },
      { text: 'Nicht wegen *Diebstahl*.', bild: () => '', toene: [{ name: 'zirpen', bei: 'Diebstahl' }] },
      { text: 'Von der *Finanzaufsicht*.', bild: () => '', toene: [{ name: 'boom', bei: 'Finanzaufsicht' }] },
      { text: 'Für Schwarzfahren gibt es höchstens *ein Jahr* Haft.', bild: () => DEFS + SCHILD('SCHWARZFAHREN', 'max. 1 Jahr', 's26'), anim: [{ id: 's26', typ: 'pop', bei: 'Jahr', von: 2 }], toene: [{ name: 'handschellen', bei: 'Haft' }] },
      { text: 'Für seine *Kasse* vielleicht *fünf*.', bild: () => DEFS + SCHILD('SEINE KASSE', 'bis 5 Jahre', 's27', '#ff8a7a'), anim: [{ id: 's27', typ: 'pop', bei: 'fünf', von: 2, ton: false }], toene: [{ name: 'zelle', bei: 'fünf' }] },
      ...ENDEN[ende],
    ],
  };
};
export default (Z) => bau(Z);
