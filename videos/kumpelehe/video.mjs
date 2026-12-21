// Folge 17: Du heiratest deinen Kumpel wegen Ehegattensplitting (Duo, 3D). Text und Stimme vom Nutzer (stimme/aufnahme.wav).
// Bilder kommen aus drei.mjs (Three.js). Die SVG-Ebene trägt HUD, Zwischenkarte und Stempel.
import { DEFS, hud, karte } from '../metalldetektor/video.mjs';

const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
// Brautschleier über dem Kopf (Figur-Koordinaten: Kopf ca. y −770 … −586)
const SCHLEIER = '<path d="M-72 -752 Q0 -806 72 -752 L124 -468 Q84 -446 86 -560 L78 -712 Q0 -742 -78 -712 L-86 -560 Q-84 -446 -124 -468 Z" fill="#ffffff" fill-opacity="0.78" stroke="#2a2622" stroke-width="4" stroke-linejoin="round"/><circle cx="-30" cy="-770" r="11" fill="#f7c6d4" stroke="#2a2622" stroke-width="3"/><circle cx="0" cy="-778" r="12" fill="#fff" stroke="#2a2622" stroke-width="3"/><circle cx="30" cy="-770" r="11" fill="#f7c6d4" stroke="#2a2622" stroke-width="3"/>';
const GELD = '<rect x="-30" y="-20" width="60" height="36" rx="4" fill="#8fcf8a" stroke="#2d2a3e" stroke-width="4"/><rect x="-26" y="-28" width="60" height="36" rx="4" fill="#a6dba0" stroke="#2d2a3e" stroke-width="4"/><circle cx="4" cy="-10" r="9" fill="none" stroke="#2d2a3e" stroke-width="3"/>';
const MAPPE = '<rect x="-24" y="-40" width="48" height="64" rx="4" fill="#c8a46a" stroke="#2d2a3e" stroke-width="4"/><rect x="-16" y="-30" width="32" height="40" fill="#f6f3ee"/>';
const BEAMTIN = { haut: '#f1c9aa', hautS: '#d8ab8a', haar: '#7a3b26', haarL: '#9a553a', frisur: 'bob', ohrring: '#ffd23f', shirt: '#2f3f6e', shirtS: '#24325a', shirtL: '#4a5d96', hose: '#2d2f3e', hoseS: '#22232f', hoseL: '#3e4152', schuh: '#2d2a3e', schuhAkzent: '#55586a' };
const AMT = { haut: '#e8b48f', hautS: '#cf9672', haar: '#b9b2a8', haarL: '#d6d0c8', frisur: 'bob', ohrring: '#e23d4d', brille: true, shirt: '#8a8f78', shirtS: '#71765f', shirtL: '#a6ab94', hose: '#4a4e5b', hoseS: '#3b3f4a', hoseL: '#5c6170', schuh: '#5a3a26', schuhAkzent: '#3e2818', tasche: true };

export default (Z) => {
  const k = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }));
  const kS = (o) => svg(Z.figurD('kumpel', { x: 0, y: 0, ...o }) + SCHLEIER);
  return {
    sprites: {
      kumpel_braut: kS({ pose: 'unten', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_steuer: kS({ pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: -1 }),
      kumpel_winken: kS({ pose: 'hoch', mund: 'lachen', brauen: 'hoch', blick: 1 }),
      kumpel_sofa: k({ pose: 'hueften', mund: 'lachen', brauen: 'hoch', nurOben: true }),
      kumpel_ruft: k({ pose: 'hoch', mund: 'oh', brauen: 'hoch', blick: 1, nurOben: true }),
      kumpel_geld: k({ pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1, extraR: GELD }),
      beamtin: svg(Z.figurD(BEAMTIN, { x: 0, y: 0, pose: 'halten', mund: 'laecheln', brauen: 'normal', extraR: MAPPE })),
      beamtin_frage: svg(Z.figurD(BEAMTIN, { x: 0, y: 0, pose: 'halten', mund: 'skeptisch', brauen: 'hoch', blick: 1, extraR: MAPPE })),
      amt: svg(Z.figurD(AMT, { x: 0, y: 0, pose: 'halten', mund: 'skeptisch', brauen: 'boese', blick: -1, extraR: MAPPE })),
      chef: svg(Z.figurD('beamter', { x: 0, y: 0, pose: 'unten', mund: 'laecheln', brauen: 'hoch', blick: -1 })),
      arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
    },
    layout: 'vollbild',
    preis: false, // Zahlen stehen im HUD links
    css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
    drei: new URL('./drei.mjs', import.meta.url).pathname,
    teppich: 'spannung',
    nachlauf: 2.0, // knapp über 60 s (Monetarisierung)
    titelbild: {
      zeile1: 'Ich heirate meinen Kumpel',
      zeile2: '5.800 € – was bleibt?',
      strich: '5.800 €',
      gross1: 84, gross2: 100,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
      { kapitel: 'DIE HOCHZEIT', hook: true, text: 'Du und dein Kumpel *heiraten*. Für *5.800 Euro*.', bild: () => DEFS + hud('HOCHZEIT', '5.800 €', 'Steuern gespart?'), toene: [{ name: 'gloeckchen', bei: 'heiraten' }, { name: 'kasse', bei: '5.800' }] },
      { text: 'Er trägt *Schleier*. Du trägst *Sneaker*.', bild: () => '', toene: [{ name: 'glitzer', bei: 'Schleier' }, { name: 'quietsch', bei: 'Sneaker' }] },
      { text: 'Die Standesbeamtin fragt: „Aus *Liebe*?“', bild: () => '', toene: [{ name: 'zirpen', bei: 'Liebe' }] },
      { text: 'Dein Kumpel: „Aus *Steuergründen*.“', bild: () => '', toene: [{ name: 'scratch', bei: 'Steuergründen' }] },
      { kapitel: 'DER TRICK', text: 'Der Trick: Du versteuerst *60.000 Euro* im Jahr. Er *null*.', bild: () => '', toene: [{ name: 'ding', bei: '60.000' }, { name: 'fehler', bei: 'null' }] },
      { text: 'Er wohnt auf deinem *Sofa*.', bild: () => DEFS + hud('ER VERDIENT', '0 €', 'wohnt auf dem Sofa'), toene: [{ name: 'sessel', bei: 'Sofa' }] },
      { text: 'Verheiratet spart das bis zu *5.800 Euro*. Jedes *Jahr*.', bild: () => '', toene: [{ name: 'kasse', bei: '5.800' }, { name: 'ding', bei: 'Jahr' }] },
      { text: 'Markier den *Kumpel*, den du dafür *heiraten* würdest.', bild: () => DEFS + hud('MARKIEREN', '@', 'den Kumpel fürs Standesamt'), toene: [{ name: 'pop', bei: 'Markier' }] },
      { text: 'Nach *zehn Jahren*: *58.000 Euro*.', bild: () => '', toene: [{ name: 'ding', bei: 'zehn' }, { name: 'kasse', bei: '58.000' }] },
      { kapitel: 'DER BESUCH', text: '*Ding-dong*. Eine Frau vom *Amt*.', bild: () => '', toene: [{ name: 'klingel', bei: 'Ding-dong' }, { name: 'spannung', bei: 'Amt' }] },
      { text: '„Wo schläft Ihr *Mann*?“', bild: () => '', toene: [{ name: 'zirpen', bei: 'Mann' }] },
      { text: 'Du sagst: „Neben *mir*.“ Er ruft: „Auf dem *Sofa*!“', bild: () => '', toene: [{ name: 'boing', bei: 'Sofa' }] },
      { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Freunde dürfen *heiraten*. Aber eine Ehe nur zum *Schein* kann *aufgehoben* werden.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'ding', bei: 'heiraten' }, { name: 'fehler', bei: 'aufgehoben' }] },
      { text: 'Stempel drauf: *Flop*.', bild: () => Z.stempel(540, 1730, 'FLOP', { gross: 130, farbe: '#e23d4d', rot: -8, id: 'st', versteckt: true }), anim: [{ id: 'st', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
      { kapitel: 'DIE POINTE', text: 'Du willst die *Scheidung*. Dein Kumpel will die *Hälfte* vom Ersparten aus der Ehe. Er *kriegt* sie.', bild: () => DEFS + hud('FÜR IHN', '29.000 €', 'Hälfte vom Ersparten', { id: 'h14', versteckt: true }), anim: [{ id: 'h14', typ: 'zeige', bei: 'kriegt' }], toene: [{ name: 'deckel', bei: 'Scheidung' }, { name: 'kasse', bei: 'kriegt' }] },
      { text: '*Ein Jahr* später. Derselbe *Schleier*. Dein Kumpel heiratet *wieder*.', bild: () => karte('EIN JAHR SPÄTER', 'k15'), anim: [{ id: 'k15', typ: 'weg', bei: 'Derselbe' }], toene: [{ name: 'glitzer', bei: 'Schleier' }, { name: 'gloeckchen', bei: 'wieder' }] },
      { text: '*Deinen Chef*. Und du darfst den *Reis* werfen.', bild: () => '', toene: [{ name: 'boing', bei: 'Chef' }, { name: 'jubel', bei: 'Reis' }] },
    ],
  };
};
