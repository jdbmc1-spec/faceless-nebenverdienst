// Folge 15: Mit dem Metalldetektor am Badesee (Duo, 3D). Skript: skript.md
// Bilder kommen aus drei.mjs (Three.js). Die SVG-Ebene trägt nur den Stil aus der Analyse vom 16.12.:
// HUD links (Label / LED-Zahl / Zeile), Schwarzbild-Zwischentitel, Glas-Sprung, Stempel.
const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const DETEKTOR = [[10, 8], [60, -60]]; // rechte Hand vorn: hält den Detektorgriff
const SERIF = "'Instrument Serif', Georgia, serif";

const DEFS = '<defs><filter id="schatten" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="#000" flood-opacity="0.9"/></filter></defs>';
// HUD links unten wie in der Stil-Referenz: kleines Label, große schlanke Zahl, kursive Zeile, kein Kasten
const hud = (label, zahl, zeile, { id, versteckt } = {}) => `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''} filter="url(#schatten)">
<text x="64" y="1362" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="25" letter-spacing="6" fill="#fff" fill-opacity="0.9">${label}</text>
<text x="58" y="1478" font-family="${SERIF}" font-size="128" fill="#fff">${zahl}</text>
<text x="64" y="1532" font-family="${SERIF}" font-style="italic" font-size="42" fill="#fff" fill-opacity="0.92">${zeile}</text></g>`;
// Schwarzbild mit Serifen-Titel
const karte = (text, id) => `<g id="${id}"><rect x="0" y="0" width="1080" height="1920" fill="#000"/><text x="540" y="990" text-anchor="middle" font-family="${SERIF}" font-size="96" letter-spacing="6" fill="#f4efe6">${text}</text></g>`;
// Glas-Sprung + Blitz
const sprung = () => {
  const cx = 610, cy = 1010; let d = '';
  for (let i = 0; i < 13; i++) {
    let a = i / 13 * 6.283 + Math.sin(i * 7.1) * 0.2, x = cx, y = cy; d += `M${cx} ${cy}`;
    for (let s = 0; s < 5; s++) { const l = 70 + ((i * 37 + s * 53) % 90); a += Math.sin(i * 3 + s * 5) * 0.35; x += Math.cos(a) * l; y += Math.sin(a) * l; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
  }
  const ringe = [60, 130, 230].map((r, k) => `<polygon points="${Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283 + k; return `${(cx + Math.cos(a) * r * (0.8 + ((i * 13 + k) % 5) * 0.08)).toFixed(0)},${(cy + Math.sin(a) * r * (0.8 + ((i * 7 + k) % 5) * 0.08)).toFixed(0)}`; }).join(' ')}" fill="none" stroke="#ffffffb0" stroke-width="2.5"/>`).join('');
  return `<g id="sprung" style="visibility:hidden"><path d="${d}" fill="none" stroke="#000a" stroke-width="7"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3"/>${ringe}</g><rect id="blitz" x="0" y="0" width="1080" height="1920" fill="#fff" style="visibility:hidden"/>`;
};

export { DEFS, hud, karte, SERIF };

export default (Z) => ({
  sprites: {
    kumpel_graebt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'oh', brauen: 'hoch', blick: 1 })),
    kumpel_graebt2: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'flach', brauen: 'besorgt', schweiss: true })),
    kumpel_staunt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'oh', brauen: 'hoch' })),
    kumpel_grins: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_detektor: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: DETEKTOR, mund: 'laecheln', brauen: 'normal', blick: 1 })),
    kumpel_verlegen: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: DETEKTOR, mund: 'flach', brauen: 'besorgt', blick: -1, schweiss: true })),
    kumpel_winkt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'winken', mund: 'lachen', brauen: 'hoch' })),
    kumpel_idee: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_jubelt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })),
    kumpel_sorge: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'flach', brauen: 'besorgt' })),
    kumpel_sucht: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true })),
    wirt: svg(Z.figurD('becker', { x: 0, y: 0, pose: 'hueften', mund: 'skeptisch', brauen: 'hoch', blick: -1 })),
    beamter: svg(Z.figurD('beamter', { x: 0, y: 0, pose: 'halten', mund: 'flach', brauen: 'normal' })),
    beamter_zeigt: svg(Z.figurD('beamter', { x: 0, y: 0, pose: 'zeigt', mund: 'laecheln', brauen: 'hoch' })),
    gast_a: svg(Z.figurD('kundin', { x: 0, y: 0, pose: 'winken', mund: 'lachen', brauen: 'hoch' })),
    gast_b: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'hueften', mund: 'laecheln', brauen: 'normal' })),
    gast_c: svg(Z.figurD('becker', { x: 0, y: 0, pose: 'unten', mund: 'laecheln', brauen: 'normal', blick: 1 })),
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  preis: false, // Zahlen stehen im HUD links
  css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  stimme: { stability: 0.38, style: 0.45 },
  titelbild: {
    zeile1: 'Goldene Uhr am Badesee',
    zeile2: '6.000 € – was bleibt?',
    strich: '6.000 €',
    gross1: 84, gross2: 100,
    bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
  },
  szenen: [
    { kapitel: 'DER FUND', hook: true, text: 'Piep. *Gold* im Sand.', bild: () => DEFS + hud('BADESEE', '00:12', 'Nacht 2'), toene: [{ name: 'ding', bei: 'Piep' }, { name: 'glitzer', bei: 'Gold' }] },
    { text: 'Dein *Kumpel* hält eine *Uhr*. Locker *6.000 Euro*.', bild: () => DEFS + hud('GESCHÄTZT', '6.000 €', 'goldene Uhr', { id: 'h1', versteckt: true }), anim: [{ id: 'h1', typ: 'zeige', bei: '6.000' }], toene: [{ name: 'glitzer', bei: 'Uhr' }, { name: 'kasse', bei: '6.000' }] },
    { kapitel: 'DIE IDEE', text: 'Drei Tage vorher: Dein Kumpel kauft einen *Metalldetektor*. *150 Euro*. Profis zahlen *1.000*.', bild: () => DEFS + hud('DREI TAGE VORHER', '−150 €', 'Detektor gekauft', { id: 'h2', versteckt: true }) + karte('DREI TAGE VORHER', 'k2'), anim: [{ id: 'k2', typ: 'weg', bei: 'Dein' }, { id: 'h2', typ: 'zeige', bei: '150' }], toene: [{ name: 'pop', bei: 'Metalldetektor' }, { name: 'kasse', bei: '150' }, { name: 'fehler', bei: '1.000' }] },
    { text: 'Der *Kioskwirt*: „Hier findet ihr nur *Kronkorken*.“ Auf seinem Tresen: drei vergessene *Sonnenbrillen*.', bild: () => '', toene: [{ name: 'zirpen', bei: 'Kioskwirt' }, { name: 'scratch', bei: 'Kronkorken' }, { name: 'glitzer', bei: 'Sonnenbrillen' }] },
    { text: '*Markier* den, der im Urlaub alles *verliert*.', bild: () => '', toene: [{ name: 'quietsch', bei: 'Markier' }] },
    { kapitel: 'DIE SUCHE', text: 'Nacht eins. Piep: *Kronkorken*. Piep: *Alufolie*. Piep: sein eigener *Gürtel*.', bild: () => DEFS + hud('NACHT 1', '0 €', 'nur Schrott'), toene: [{ name: 'zirpen', bei: 'Nacht' }, { name: 'ding', bei: 'Piep' }, { name: 'fehler', bei: 'Kronkorken', versatz: 0.3 }, { name: 'ding', bei: 'Piep#2' }, { name: 'fehler', bei: 'Alufolie', versatz: 0.3 }, { name: 'ding', bei: 'Piep#3' }, { name: 'boing', bei: 'Gürtel' }] },
    { text: 'Dann denkst du an die *Sonnenbrillen*. Ihr sucht, wo tagsüber die *Handtücher* lagen.', bild: () => DEFS + hud('DER TRICK', '14:30', 'Liegewiese, tagsüber', { id: 'h6', versteckt: true }), anim: [{ id: 'h6', typ: 'zeige', bei: 'tagsüber' }], toene: [{ name: 'gloeckchen', bei: 'Sonnenbrillen' }, { name: 'whoosh', bei: 'tagsüber' }, { name: 'glitzer', bei: 'Handtücher', versatz: 0.6 }] },
    { text: 'Nacht zwei. Erst *Kleingeld*. Dann ein *Ohrring*. Dann die *Uhr*.', bild: () => DEFS + hud('NACHT 2', '9 €', 'Funde', { id: 'h7a', versteckt: true }) + hud('NACHT 2', '14 €', 'Funde', { id: 'h7b', versteckt: true }) + karte('NACHT 2', 'k7'), anim: [{ id: 'k7', typ: 'weg', bei: 'Erst' }, { id: 'h7a', typ: 'zeige', bei: 'Kleingeld' }, { id: 'h7a', typ: 'weg', bei: 'Ohrring' }, { id: 'h7b', typ: 'zeige', bei: 'Ohrring' }, { id: 'h7b', typ: 'weg', bei: 'Uhr' }], toene: [{ name: 'kasse', bei: 'Kleingeld' }, { name: 'ding', bei: 'Ohrring' }, { name: 'glitzer', bei: 'Uhr' }] },
    { kapitel: 'DER CHECK', text: 'Dein Kumpel postet sie in seine *Story*. Zehn Minuten später: „Das ist *meine*!“', bild: () => '', toene: [{ name: 'handy', bei: 'Story' }, { name: 'klingel', bei: 'meine' }] },
    { text: '*Deutschland-Check*: Behalten ist *Unterschlagung*. Ab ins *Fundbüro*.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'fehler', bei: 'Unterschlagung' }, { name: 'ding', bei: 'Fundbüro' }] },
    { text: 'Der Beamte: „*Formular*. *Unterschrift*. *Warten*.“', bild: () => DEFS + hud('FUNDBÜRO', '6.000 €', 'Wert der Uhr'), toene: [{ name: 'deckel', bei: 'Formular' }, { name: 'kritzel', bei: 'Unterschrift' }, { name: 'zirpen', bei: 'Warten' }] },
    { kapitel: 'DER HAKEN', text: '„*Finderlohn*: fünf Prozent bis *500*. Danach *drei*.“', bild: () => sprung() + DEFS + hud('FINDERLOHN', '5 % · 3 %', '§ 971 BGB', { id: 'h11', versteckt: true }), anim: [{ id: 'blitz', typ: 'zeige', bei: 0, ton: 'boom' }, { id: 'blitz', typ: 'weg', bei: 0.1 }, { id: 'sprung', typ: 'zeige', bei: 0 }, { id: 'sprung', typ: 'weg', bei: 0.75 }, { id: 'h11', typ: 'zeige', bei: 'fünf' }], toene: [{ name: 'ding', bei: '500' }, { name: 'fehler', bei: 'drei' }] },
    { text: '25 plus 165. Macht *190*. Minus *Detektor*, plus *Kleingeld*.', bild: () => '', toene: [{ name: 'kasse', bei: '190' }, { name: 'fehler', bei: 'Detektor' }, { name: 'ding', bei: 'Kleingeld' }] },
    { text: '*54 Euro* für zwei Nächte. *Geht so*.', bild: () => Z.stempel(540, 1730, 'GEHT SO', { gross: 118, farbe: '#e0901a', rot: -8, id: 'st13', versteckt: true }), anim: [{ id: 'st13', typ: 'pop', bei: 'Geht', von: 2, ton: 'stempel' }] },
    { kapitel: 'DIE POINTE', text: 'Nacht drei. Piep. Dein Kumpel gräbt wie *verrückt*. Nach seinem *Autoschlüssel*.', bild: () => DEFS + hud('BADESEE', '01:30', 'Nacht 3'), toene: [{ name: 'ding', bei: 'Piep' }, { name: 'matsch', bei: 'gräbt' }, { name: 'schluessel', bei: 'Autoschlüssel' }, { name: 'ding', bei: 'Autoschlüssel', versatz: 1.2 }] },
  ],
});
