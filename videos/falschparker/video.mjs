// Folge 16: Falschparker anzeigen gegen „Kopfgeld“ (Duo, 3D). Skript: skript.md
// Bilder kommen aus drei.mjs (Three.js). Die SVG-Ebene trägt HUD, Kamerablitz, Zwischenkarte, Glas-Sprung und Stempel.
import { DEFS, hud, karte } from '../metalldetektor/video.mjs';

const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const HANDY = '<rect x="-15" y="-34" width="30" height="54" rx="6" fill="#1b1b1f" stroke="#2d2a3e" stroke-width="3"/><rect x="-11" y="-29" width="22" height="42" rx="3" fill="#6fa8dc"/>';
const TUETE = '<path d="M-26 10 L26 10 L30 92 L-30 92 Z" fill="#d9b98a" stroke="#2d2a3e" stroke-width="5" stroke-linejoin="round"/><path d="M-26 10 L-20 -2 L20 -2 L26 10" fill="#c9a674" stroke="#2d2a3e" stroke-width="4"/><circle cx="0" cy="-2" r="16" fill="#e8b46a" stroke="#2d2a3e" stroke-width="4"/>';
const FOTO = [[10, 8], [145, -35]]; // rechte Hand hoch mit Handy (fotografiert)
// Kamerablitz über das ganze Bild
const blitz = (id) => `<rect id="${id}" x="0" y="0" width="1080" height="1920" fill="#fff" style="visibility:hidden"/>`;
const klick = (id, bei) => [{ id, typ: 'zeige', bei, ton: 'pop' }, { id, typ: 'weg', bei, versatz: 0.08 }];
// Glas-Sprung wie Folge 15 (Sprung nach New York)
const sprung = () => {
  const cx = 610, cy = 1010; let d = '';
  for (let i = 0; i < 13; i++) {
    let a = i / 13 * 6.283 + Math.sin(i * 7.1) * 0.2, x = cx, y = cy; d += `M${cx} ${cy}`;
    for (let s = 0; s < 5; s++) { const l = 70 + ((i * 37 + s * 53) % 90); a += Math.sin(i * 3 + s * 5) * 0.35; x += Math.cos(a) * l; y += Math.sin(a) * l; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
  }
  return `<g id="sprung" style="visibility:hidden"><path d="${d}" fill="none" stroke="#000a" stroke-width="7"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3"/></g><rect id="sblitz" x="0" y="0" width="1080" height="1920" fill="#fff" style="visibility:hidden"/>`;
};

export default (Z) => ({
  sprites: {
    kumpel_foto: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: FOTO, mund: 'laecheln', brauen: 'hoch', blick: 1, extraR: HANDY })),
    kumpel_handy: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: 1, extraR: HANDY })),
    kumpel_stolz: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hueften', mund: 'lachen', brauen: 'hoch' })),
    kumpel_sorge: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'flach', brauen: 'besorgt', blick: -1, extraR: HANDY })),
    kumpel_idee: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_tuete: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'laecheln', brauen: 'normal', extraR: TUETE })),
    kumpel_schock: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'oh', brauen: 'besorgt', schweiss: true, extraR: TUETE })),
    krause: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'hueften', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    krause_foto: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: FOTO, mund: 'skeptisch', brauen: 'boese', blick: 1, extraR: HANDY })),
    kind_a: svg(Z.kindD(0, 0, { shirt: '#e23d4d', mund: 'lachen', pose: 'winken' })),
    kind_b: svg(Z.kindD(0, 0, { shirt: '#f2c230', haar: '#2a1a12', zopf: true, mund: 'laecheln' })),
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  preis: false, // Zahlen stehen im HUD links
  css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  titelbild: {
    zeile1: 'Kopfgeld für Falschparker',
    zeile2: '1.650 € – was bleibt?',
    strich: '1.650 €',
    gross1: 84, gross2: 100,
    bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
  },
  szenen: [
    { kapitel: 'DER KLICK', hook: true, text: 'Dein Kumpel will *Kopfgeld* für *Falschparker*. Klick. *55 Euro*?', bild: () => DEFS + hud('KOPFGELD?', '55 €', 'pro Falschparker') + blitz('b0'), anim: klick('b0', 'Klick'), toene: [{ name: 'kasse', bei: '55' }] },
    { text: 'Er zeigt sie per *App* an. Dreißig Sekunden pro Auto.', bild: () => DEFS + hud('PRO ANZEIGE', '0:30', 'Sekunden', { id: 'h1', versteckt: true }), anim: [{ id: 'h1', typ: 'zeige', bei: 'Dreißig' }], toene: [{ name: 'handy', bei: 'App' }, { name: 'ding', bei: 'Sekunden' }] },
    { text: 'Heute schon das *dreißigste* auf dem *Radweg*.', bild: () => DEFS + hud('ANZEIGEN', '30', 'heute Morgen', { id: 'h2', versteckt: true }), anim: [{ id: 'h2', typ: 'zeige', bei: 'dreißigste' }], toene: [{ name: 'ding', bei: 'dreißigste' }, { name: 'fehler', bei: 'Radweg' }] },
    { kapitel: 'DIE IDEE', text: 'Er rechnet: dreißig mal *55*. Macht *1.650 Euro*.', bild: () => '', toene: [{ name: 'ding', bei: 'dreißig' }, { name: 'ding', bei: '55' }, { name: 'kasse', bei: '1.650' }] },
    { text: 'Nachbar *Krause* lacht: „*Kopfgeld*? Gibt\'s nur im *Western*.“', bild: () => '', toene: [{ name: 'zirpen', bei: 'Krause' }, { name: 'scratch', bei: 'Western' }] },
    { text: '*Markier* den, der immer in *zweiter Reihe* parkt.', bild: () => '', toene: [{ name: 'quietsch', bei: 'Markier' }] },
    { kapitel: 'DAS SYSTEM', text: 'Erst zehn am Tag. Zu *wenig*.', bild: () => DEFS + hud('ANZEIGEN', '10', 'pro Tag'), toene: [{ name: 'fehler', bei: 'wenig' }] },
    { text: 'Dann der *Trick*: die *Grundschule*. Halb acht. *Elterntaxis*.', bild: () => DEFS + hud('GRUNDSCHULE', '07:30', 'Elterntaxis', { id: 'h7', versteckt: true }), anim: [{ id: 'h7', typ: 'zeige', bei: 'Halb' }], toene: [{ name: 'gloeckchen', bei: 'Trick' }, { name: 'klingel', bei: 'Halb' }, { name: 'lkw', bei: 'Elterntaxis' }] },
    { text: '*Zehn*. *Dreißig*. *Hundert* Anzeigen.', bild: () => DEFS + hud('ANZEIGEN', '10', 'heute', { id: 'h8a' }) + hud('ANZEIGEN', '30', 'heute', { id: 'h8b', versteckt: true }) + hud('ERWARTET', '5.500 €', '100 Anzeigen', { id: 'h8c', versteckt: true }) + blitz('b8a') + blitz('b8b') + blitz('b8c'),
      anim: [...klick('b8a', 'Zehn'), ...klick('b8b', 'Dreißig'), ...klick('b8c', 'Hundert'), { id: 'h8a', typ: 'weg', bei: 'Dreißig' }, { id: 'h8b', typ: 'zeige', bei: 'Dreißig' }, { id: 'h8b', typ: 'weg', bei: 'Hundert' }, { id: 'h8c', typ: 'zeige', bei: 'Hundert', ton: 'kasse' }] },
    { text: 'Im *Viertel-Chat*: „Wer ist dieser *Anzeigenhauptmeister*?“', bild: () => '', toene: [{ name: 'handy', bei: 'Viertel' }, { name: 'handy', bei: 'Wer' }, { name: 'boing', bei: 'Anzeigenhauptmeister' }] },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Das Bußgeld kassiert die *Stadt*. Ihr bekommt: *null*.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'ding', bei: 'Stadt' }, { name: 'fehler', bei: 'null' }] },
    { text: 'In *New York* gäb\'s *25 Prozent*. Aber nur für *Lkw* mit laufendem *Motor*.', bild: () => sprung() + DEFS + hud('NEW YORK', '25 %', 'nur für Lkw-Motoren', { id: 'h11', versteckt: true }),
      anim: [{ id: 'sblitz', typ: 'zeige', bei: 0, ton: 'boom' }, { id: 'sblitz', typ: 'weg', bei: 0.1 }, { id: 'sprung', typ: 'zeige', bei: 0 }, { id: 'sprung', typ: 'weg', bei: 0.75 }, { id: 'h11', typ: 'zeige', bei: '25' }], toene: [{ name: 'kasse', bei: '25' }, { name: 'lkw', bei: 'Lkw' }] },
    { text: 'Und oft steht dein *Name* im *Brief* an den Halter.', bild: () => '', toene: [{ name: 'deckel', bei: 'Brief' }, { name: 'fehler', bei: 'Halter' }] },
    { kapitel: 'DER HAKEN', text: 'Hundert Anzeigen. Fünf Stunden *Arbeit*. *Null Euro*.', bild: () => '', toene: [{ name: 'ding', bei: 'Hundert' }, { name: 'ding', bei: 'Arbeit' }, { name: 'fehler', bei: 'Null' }] },
    { text: '*Flop*. Auf ganzer Linie.', bild: () => Z.stempel(540, 1730, 'FLOP', { gross: 130, farbe: '#e23d4d', rot: -8, id: 'st14', versteckt: true }), anim: [{ id: 'st14', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }] },
    { kapitel: 'DIE POINTE', text: 'Nächster Morgen. Klick.', bild: () => DEFS + hud('LINDENSTRASSE', '07:42', 'nächster Morgen') + karte('NÄCHSTER MORGEN', 'k15') + blitz('b15'), anim: [{ id: 'k15', typ: 'weg', bei: 'Klick' }, ...klick('b15', 'Klick')] },
    { text: 'Das Auto deines *Kumpels*. Halb auf dem *Radweg*.', bild: () => '', toene: [{ name: 'boing', bei: 'Kumpels' }, { name: 'fehler', bei: 'Radweg' }] },
    { text: 'Krause mit Handy: „*Dreißig Sekunden*, Junge.“', bild: () => blitz('b17'), anim: klick('b17', 'Junge'), toene: [{ name: 'handy', bei: 'Krause' }] },
  ],
});
