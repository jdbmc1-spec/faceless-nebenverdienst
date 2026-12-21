// Folge 18: Nachgerechnet – Goldwaschen im Rhein (Duo, 3D). Erstes Video mit Open Loop als Hook.
// Bilder kommen aus drei.mjs (Three.js). Die SVG-Ebene trägt HUD und Stempel.
import { DEFS, hud } from '../metalldetektor/video.mjs';

const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
// Goldkette am Hals (Figur-Koordinaten: Kinn ca. y −590)
const KETTE = '<path d="M-48 -598 Q0 -500 48 -598" fill="none" stroke="#7a5a12" stroke-width="13" stroke-linecap="round"/><path d="M-48 -598 Q0 -500 48 -598" fill="none" stroke="#f2c84b" stroke-width="8" stroke-linecap="round" stroke-dasharray="9 5"/><circle cx="0" cy="-546" r="13" fill="#f2c84b" stroke="#7a5a12" stroke-width="4"/>';
const ANGLER = { haut: '#e8b48f', hautS: '#cf9672', haar: '#8a8178', haarL: '#a69d94', frisur: 'glatze', bart: '#8a8178', brille: true, shirt: '#5f7a3e', shirtS: '#4d6532', shirtL: '#7a9654', hose: '#5a4a36', hoseS: '#483b2b', hoseL: '#6e5c44', schuh: '#2d2a3e', schuhAkzent: '#55586a' };

export default (Z) => {
  const k = (o, kette = true) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }) + (kette ? KETTE : ''));
  const a = (o) => svg(Z.figurD(ANGLER, { x: 0, y: 0, ...o }));
  return {
    sprites: {
      kumpel_pfanne: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_stolz: k({ pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kumpel_weg: k({ pose: 'ratlos', mund: 'oh', brauen: 'besorgt', blick: 1 }, false),
      kumpel_weg_halten: k({ pose: 'halten', mund: 'skeptisch', brauen: 'besorgt', blick: 1 }, false),
      angler: a({ pose: 'halten', mund: 'skeptisch', brauen: 'hoch', blick: -1 }),
      angler_lacht: a({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild',
    preis: false, // Zahlen stehen im HUD links
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 1.2,
    szenen: [
      { kapitel: 'DER RHEIN', hook: true, text: 'Du und dein Kumpel waschen *Gold* im *Rhein*. Am Ende macht nur *einer* Gewinn. Und der hat *nie* gewaschen.', bild: () => DEFS + hud('GOLD IM RHEIN', '110 €', 'pro Gramm'), toene: [{ name: 'platsch', bei: 'waschen' }, { name: 'glitzer', bei: 'Gold' }, { name: 'ding', bei: 'einer' }, { name: 'zirpen', bei: 'nie' }] },
      { text: 'Im Netz heißt es: bis zu *ein Gramm* am Tag.', bild: () => '', toene: [{ name: 'handy', bei: 'Netz' }, { name: 'ding', bei: 'Gramm' }] },
      { text: 'Ein Gramm Gold: gerade *110 Euro*.', bild: () => '', toene: [{ name: 'kasse', bei: '110' }] },
      { kapitel: 'DIE AUSRÜSTUNG', text: 'Ihr kauft: Waschpfanne *30 Euro*. Waschrinne *85*. Sieb und Eimer *45*. Wathose *60*.', bild: () => '', toene: [{ name: 'pop', bei: 'Waschpfanne' }, { name: 'pop', bei: 'Waschrinne' }, { name: 'pop', bei: 'Sieb' }, { name: 'pop', bei: 'Wathose' }] },
      { text: 'Zusammen: *220 Euro*.', bild: () => DEFS + hud('AUSRÜSTUNG', '−220 €', 'zu zweit'), toene: [{ name: 'kasse', bei: '220' }] },
      { text: 'Am Ufer sitzt ein *Angler*. „Hier beißt *nix*, Jungs.“', bild: () => '', toene: [{ name: 'platsch', bei: 'Angler' }, { name: 'zirpen', bei: 'nix' }] },
      { kapitel: 'DIE RECHNUNG', text: 'Ihr rechnet: zwei Leute, *acht Tage*, je *ein Gramm*.', bild: () => '', toene: [{ name: 'handy', bei: 'rechnet' }, { name: 'ding', bei: 'acht' }] },
      { text: 'Macht *1.760 Euro*. Minus Ausrüstung: *1.540* Gewinn.', bild: () => '', toene: [{ name: 'kasse', bei: '1.760' }, { name: 'jubel', bei: '1.540' }] },
      { kapitel: 'DIE ARBEIT', text: '*Schaufeln*. *Sieben*. *Schwenken*. Den ganzen *Tag*.', bild: () => '', toene: [{ name: 'matsch', bei: 'Schaufeln' }, { name: 'quietsch', bei: 'Sieben' }, { name: 'platsch', bei: 'Schwenken' }] },
      { text: 'Dein Kumpel schwenkt wie ein *Profi*. Seine *Goldkette* schwingt mit.', bild: () => '', toene: [{ name: 'whoosh', bei: 'Profi' }, { name: 'glitzer', bei: 'Goldkette' }] },
      { text: 'In der Pfanne: *Flitter*. Kleiner als ein *Sandkorn*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Flitter' }, { name: 'fehler', bei: 'Sandkorn' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Goldwaschen ist nur als *Hobby* frei. Im *Naturschutzgebiet* ist es *verboten*.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'ding', bei: 'Hobby' }, { name: 'fehler', bei: 'verboten' }] },
      { text: 'Selbst *Profis* am Rhein schaffen ein *halbes Gramm* am Tag. Anfänger: *Milligramm*.', bild: () => '', toene: [{ name: 'ding', bei: 'halbes' }, { name: 'fehler', bei: 'Milligramm' }] },
      { text: 'Nach acht Tagen auf der Waage: *0,3 Gramm*. *33 Euro*.', bild: () => DEFS + hud('NACH 8 TAGEN', '33 €', '0,3 Gramm Gold', { id: 'h14', versteckt: true }), anim: [{ id: 'h14', typ: 'zeige', bei: '33' }], toene: [{ name: 'spannung', bei: 'Waage' }, { name: 'fehler', bei: '0,3' }, { name: 'kasse', bei: '33' }] },
      { text: 'Minus Ausrüstung: *minus 187*. Stempel drauf: *Flop*.', bild: () => DEFS + hud('BILANZ', '−187 €', 'nach Ausrüstung') + Z.stempel(540, 1730, 'FLOP', { gross: 130, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }], toene: [{ name: 'fehler', bei: '187' }] },
      { kapitel: 'DIE POINTE', text: 'Und die *Goldkette* deines Kumpels? Ist *weg*. *Zehn Gramm*.', bild: () => DEFS + hud('KETTE WEG', '10 g', 'Gold im Rhein', { id: 'h16', versteckt: true }), anim: [{ id: 'h16', typ: 'zeige', bei: 'Zehn' }], toene: [{ name: 'scratch', bei: 'weg' }, { name: 'boom', bei: 'Zehn' }] },
      { text: 'Der Angler zieht sie aus dem Wasser: „*Petri Heil*.“', bild: () => '', toene: [{ name: 'platsch', bei: 'Wasser' }, { name: 'glitzer', bei: 'Petri' }] },
      { text: '*1.100 Euro*. Für *ihn*.', bild: () => DEFS + hud('FÜR DEN ANGLER', '1.100 €', 'eine Goldkette'), toene: [{ name: 'kasse', bei: '1.100' }, { name: 'jubel', bei: 'ihn' }] },
      { text: 'Markier deinen *Kumpel*, mit dem du *Gold* waschen würdest.', bild: () => '', toene: [{ name: 'pop', bei: 'Markier' }] },
    ],
  };
};
