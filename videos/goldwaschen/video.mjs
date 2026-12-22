// Folge 18: Nachgerechnet – Goldwaschen im Rhein (Duo, 3D). Erstes Video mit Open Loop als Hook.
// Bilder kommen aus drei.mjs (Three.js), dort wird im Hintergrund immer gewaschen. Die SVG-Ebene trägt Onscreen-Hook, Preisschilder, Summe, Karten, Tag-Pille, Stempel.
import { DEFS, hud } from '../metalldetektor/video.mjs';

const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
// Goldkette am Hals (Figur-Koordinaten: Kinn ca. y −590)
const KETTE = '<path d="M-48 -598 Q0 -500 48 -598" fill="none" stroke="#7a5a12" stroke-width="13" stroke-linecap="round"/><path d="M-48 -598 Q0 -500 48 -598" fill="none" stroke="#f2c84b" stroke-width="8" stroke-linecap="round" stroke-dasharray="9 5"/><circle cx="0" cy="-546" r="13" fill="#f2c84b" stroke="#7a5a12" stroke-width="4"/>';
const ANGLER = { haut: '#e8b48f', hautS: '#cf9672', haar: '#8a8178', haarL: '#a69d94', frisur: 'glatze', bart: '#8a8178', brille: true, shirt: '#5f7a3e', shirtS: '#4d6532', shirtL: '#7a9654', hose: '#5a4a36', hoseS: '#483b2b', hoseL: '#6e5c44', schuh: '#2d2a3e', schuhAkzent: '#55586a' };

const MONO = "'JetBrains Mono', monospace", SANS = "Inter, 'DejaVu Sans', sans-serif";
// Onscreen-Hook: Banner unten, ploppt auf
const BANNER = `<g id="oh" style="visibility:hidden" filter="url(#schatten)"><rect x="60" y="1290" width="960" height="260" rx="28" fill="#2d2a3e" stroke="#ffd23f" stroke-width="6"/><text x="540" y="1395" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="74" fill="#ffd23f">GOLD IN DEUTSCHLAND</text><text x="540" y="1495" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="68" fill="#fff">LOHNT SICH DAS?</text></g>`;
// Preisschild oben rechts (unter den Untertiteln)
const SCHILD = (name, preis, id) => `<g id="${id}" style="visibility:hidden" filter="url(#schatten)"><g transform="translate(600 480) rotate(-4)"><path d="M0 0 H392 a18 18 0 0 1 18 18 V134 a18 18 0 0 1 -18 18 H0 L-52 76 Z" fill="#ffd23f" stroke="#2d2a3e" stroke-width="6" stroke-linejoin="round"/><circle cx="-14" cy="76" r="12" fill="#fff" stroke="#2d2a3e" stroke-width="5"/><text x="196" y="52" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="28" letter-spacing="3" fill="#2d2a3e">${name}</text><text x="196" y="126" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="70" fill="#2d2a3e">${preis}</text></g></g>`;
// Laufende Summe (HUD links); die alte Zahl verschwindet, die neue ploppt
const SUMME = (alt, neu, id) => (alt ? hud('AUSRÜSTUNG', alt, 'bisher', { id: id + 'a' }) : '') + hud('AUSRÜSTUNG', neu, 'bisher', { id: id + 'b', versteckt: true });
const summeAnim = (id, bei, alt) => [...(alt ? [{ id: id + 'a', typ: 'weg', bei }] : []), { id: id + 'b', typ: 'pop', bei, von: 1.6, ton: false }];
// Karte unten mit Zeilen; Zeilen ab „ab“ sind versteckt und kommen per Animation
const KARTE = (titel, zeilen, ab, p, bis = zeilen.length) => `<g filter="url(#schatten)"><rect x="80" y="1150" width="920" height="${120 + bis * 100}" rx="28" fill="#f6f3ee" fill-opacity="0.96" stroke="#2d2a3e" stroke-width="6"/><text x="540" y="1222" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="34" letter-spacing="4" fill="#2d2a3e">${titel}</text>${zeilen.slice(0, bis).map(([z, f], i) => `<g id="${p}${i}"${i >= ab ? ' style="visibility:hidden"' : ''}><rect x="110" y="${1250 + i * 100}" width="860" height="84" rx="16" fill="${f}"/><text x="540" y="${1308 + i * 100}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="${z.length > 24 ? 38 : 46}" fill="#fff">${z}</text></g>`).join('')}</g>`;
const GRUEN = '#1f9d55', ROT = '#c0392b', DUNKEL = '#2a2622';
const VERSPRECHEN = [['bis zu 1 g Gold pro Tag', GRUEN], ['1 g Gold = 110 €', GRUEN], ['2 × 8 Tage × 1 g = 1.760 €', GRUEN]];
const CHECK = [['nur als Hobby erlaubt', GRUEN], ['Naturschutzgebiet: verboten', ROT], ['Profis: 0,5 g pro Tag', ROT], ['Anfänger: Milligramm', ROT]];
// Tag-Pille oben rechts
const TAG = (n, id) => `<g${id ? ` id="${id}" style="visibility:hidden"` : ''} filter="url(#schatten)"><rect x="770" y="76" width="250" height="60" rx="30" fill="#2d2a3e" stroke="#ffd23f" stroke-width="4"/><text x="895" y="117" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="32" fill="#ffd23f">TAG ${n} / 8</text></g>`;

export default (Z) => {
  const k = (o, kette = true) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }) + (kette ? KETTE : ''));
  const a = (o) => svg(Z.figurD(ANGLER, { x: 0, y: 0, ...o }));
  return {
    sprites: {
      kumpel_pfanne: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_ruecken: k({ pose: 'hueften', mund: 'flach', brauen: 'besorgt', blick: 1, schweiss: true }),
      kumpel_jubel: k({ pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kumpel_jubel_ohne: k({ pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: -1 }, false),
      kumpel_ohne: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 }, false),
      kumpel_weg: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', blick: 1 }, false),
      angler: a({ pose: 'halten', mund: 'skeptisch', brauen: 'hoch', blick: -1 }),
      angler_lacht: a({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: -1 }),
    },
    layout: 'vollbild',
    preis: false, // Zahlen stehen in HUD, Schildern und Karten
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 1.2, // knapp über 60 s (Monetarisierung)
    titelbild: {
      zeile1: 'Gold aus dem Rhein',
      zeile2: '220 € rein – was kommt raus?',
      strich: '220 €',
      gross1: 96, gross2: 66,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'DIE FRAGE', hook: true, text: 'Ist es *profitabel*, in Deutschland *Gold* zu sammeln?', bild: () => DEFS + BANNER, anim: [{ id: 'oh', typ: 'pop', bei: 'profitabel', von: 1.4 }], toene: [{ name: 'glitzer', bei: 'Ist' }, { name: 'whoosh', bei: 'Gold' }] },
      { text: 'Du und dein Kumpel testen es: *acht Tage* am *Rhein*.', bild: () => DEFS + hud('DER TEST', '8 Tage', 'am Rhein', { id: 'h1', versteckt: true }), anim: [{ id: 'h1', typ: 'pop', bei: 'acht', von: 1.5 }], toene: [{ name: 'platsch', bei: 'Du' }, { name: 'whoosh', bei: 'Rhein' }] },
      { text: 'Was am Ende auf der *Waage* liegt, glaubt euch *keiner*.', bild: () => '', toene: [{ name: 'spannung', bei: 'Waage' }, { name: 'zirpen', bei: 'keiner' }] },
      { kapitel: 'DIE KOSTEN', text: 'Waschpfanne: *30 Euro*.', bild: () => DEFS + SCHILD('WASCHPFANNE', '30 €', 's3') + SUMME(null, '−30 €', 'u3'), anim: [{ id: 's3', typ: 'pop', bei: 'Waschpfanne', von: 2 }, ...summeAnim('u3', '30')], toene: [{ name: 'kasse', bei: '30' }] },
      { text: 'Waschrinne: *85*.', bild: () => DEFS + SCHILD('WASCHRINNE', '85 €', 's4') + SUMME('−30 €', '−115 €', 'u4'), anim: [{ id: 's4', typ: 'pop', bei: 'Waschrinne', von: 2 }, ...summeAnim('u4', '85', true)], toene: [{ name: 'kasse', bei: '85' }] },
      { text: 'Sieb und Eimer: *45*.', bild: () => DEFS + SCHILD('SIEB + EIMER', '45 €', 's5') + SUMME('−115 €', '−160 €', 'u5'), anim: [{ id: 's5', typ: 'pop', bei: 'Sieb', von: 2 }, ...summeAnim('u5', '45', true)], toene: [{ name: 'kasse', bei: '45' }] },
      { text: 'Wathose: *60*.', bild: () => DEFS + SCHILD('WATHOSE', '60 €', 's6') + SUMME('−160 €', '−220 €', 'u6'), anim: [{ id: 's6', typ: 'pop', bei: 'Wathose', von: 2 }, ...summeAnim('u6', '60', true)], toene: [{ name: 'platsch', bei: 'Wathose' }, { name: 'kasse', bei: '60' }] },
      { text: 'Zusammen: *220 Euro*. Und noch *kein* Gramm Gold.', bild: () => DEFS + hud('AUSRÜSTUNG', '−220 €', 'und noch kein Gramm Gold'), toene: [{ name: 'boom', bei: '220' }, { name: 'fehler', bei: 'kein' }] },
      { kapitel: 'DAS VERSPRECHEN', text: 'Im Netz heißt es: bis zu *ein Gramm* am Tag.', bild: () => DEFS + KARTE('DAS VERSPRECHEN', VERSPRECHEN, 0, 'v8_', 1), anim: [{ id: 'v8_0', typ: 'pop', bei: 'ein', von: 1.3 }], toene: [{ name: 'handy', bei: 'Netz' }] },
      { text: 'Ein Gramm Gold: *110 Euro*.', bild: () => DEFS + KARTE('DAS VERSPRECHEN', VERSPRECHEN, 1, 'v9_', 2), anim: [{ id: 'v9_1', typ: 'pop', bei: '110', von: 1.3 }], toene: [{ name: 'kasse', bei: '110' }] },
      { text: 'Zwei Leute, acht Tage: *1.760 Euro*.', bild: () => DEFS + KARTE('DAS VERSPRECHEN', VERSPRECHEN, 2, 'v10_'), anim: [{ id: 'v10_2', typ: 'pop', bei: '1.760', von: 1.3 }], toene: [{ name: 'ding', bei: 'acht' }, { name: 'jubel', bei: '1.760' }] },
      { text: 'Am Ufer grinst ein *Angler*: „Hier beißt *nix*, Jungs.“', bild: () => '', toene: [{ name: 'platsch', bei: 'Angler' }, { name: 'zirpen', bei: 'nix' }] },
      { kapitel: 'DIE ARBEIT', text: 'Tag eins: *Schaufeln*. *Sieben*. *Schwenken*.', bild: () => DEFS + TAG(1), toene: [{ name: 'matsch', bei: 'Schaufeln' }, { name: 'quietsch', bei: 'Sieben' }, { name: 'platsch', bei: 'Schwenken' }] },
      { text: 'Tag drei: Der Rücken ist *hin*.', bild: () => DEFS + TAG(3), toene: [{ name: 'whoosh', bei: 'Tag' }, { name: 'fehler', bei: 'hin' }] },
      { text: 'Tag fünf: *Gold*! Kleiner als ein *Sandkorn*.', bild: () => DEFS + TAG(5), toene: [{ name: 'whoosh', bei: 'Tag' }, { name: 'glitzer', bei: 'Gold' }, { name: 'quaken', bei: 'Sandkorn' }] },
      { text: 'Dein Kumpel jubelt so wild, seine *Goldkette* fliegt in den *Rhein*.', bild: () => DEFS + TAG(5), toene: [{ name: 'jubel', bei: 'jubelt' }, { name: 'fliegen', bei: 'Goldkette' }, { name: 'platsch', bei: 'Rhein' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Goldwaschen nur als *Hobby*. Im *Naturschutzgebiet*: *verboten*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 0, 'c16_', 2), anim: [{ id: 'c16_0', typ: 'pop', bei: 'Hobby', von: 1.3 }, { id: 'c16_1', typ: 'pop', bei: 'verboten', von: 1.3 }], toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'fehler', bei: 'verboten' }] },
      { text: 'Profis schaffen ein *halbes Gramm* am Tag. Anfänger: *Milligramm*.', bild: () => DEFS + KARTE('DEUTSCHLAND-CHECK', CHECK, 2, 'c17_'), anim: [{ id: 'c17_2', typ: 'pop', bei: 'halbes', von: 1.3 }, { id: 'c17_3', typ: 'pop', bei: 'Milligramm', von: 1.3 }], toene: [{ name: 'ding', bei: 'halbes' }, { name: 'fehler', bei: 'Milligramm' }] },
      { kapitel: 'DAS ERGEBNIS', text: 'Tag acht. Die *Waage*: *0,3 Gramm*.', bild: () => DEFS + TAG(8, 't18'), anim: [{ id: 't18', typ: 'pop', bei: 'Tag', von: 1.5 }], toene: [{ name: 'spannung', bei: 'Waage' }, { name: 'fehler', bei: '0,3' }] },
      { text: '*33 Euro*. Minus Ausrüstung: *minus 187*. *Flop*.', bild: () => DEFS + hud('ERGEBNIS', '33 €', 'für 0,3 Gramm', { id: 'h19a' }) + hud('BILANZ', '−187 €', 'nach Ausrüstung', { id: 'h19b', versteckt: true }) + Z.stempel(540, 1730, 'FLOP', { gross: 130, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'h19a', typ: 'weg', bei: 'minus' }, { id: 'h19b', typ: 'pop', bei: 'minus', von: 1.6, ton: false }, { id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }], toene: [{ name: 'kasse', bei: '33' }, { name: 'fehler', bei: '187' }] },
      { kapitel: 'DIE POINTE', text: 'Und die *Goldkette*? Zehn Gramm. Der Angler zieht sie *raus*.', bild: () => '', toene: [{ name: 'riser', bei: 'Goldkette' }, { name: 'platsch', bei: 'raus' }] },
      { text: '„*Petri Heil*.“ *1.100 Euro*. Für *ihn*.', bild: () => DEFS + hud('FÜR DEN ANGLER', '1.100 €', 'eine Goldkette, 10 g', { id: 'h21', versteckt: true }), anim: [{ id: 'h21', typ: 'pop', bei: '1.100', von: 1.5, ton: false }], toene: [{ name: 'glitzer', bei: 'Petri' }, { name: 'kasse', bei: '1.100' }, { name: 'jubel', bei: 'ihn' }] },
      { text: 'Markier deinen *Kumpel*, mit dem du Gold waschen würdest.', bild: () => '', toene: [{ name: 'pop', bei: 'Markier' }] },
    ],
  };
};
