// Folge 15: Mit dem Metalldetektor am Badesee (Duo, 3D). Skript: skript.md
// Bilder kommen aus drei.mjs (Three.js). Die SVG-Ebene trägt nur den Stil aus der Analyse vom 16.12.:
// HUD links (Label / LED-Zahl / Zeile), Schwarzbild-Zwischentitel, Glas-Sprung, Stempel.
const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const DETEKTOR = [[10, 8], [60, -60]]; // rechte Hand vorn: hält den Detektorgriff
const SERIF = "'Instrument Serif', Georgia, serif";

// LED-Punktmatrix 5×7: je Zeichen 7 Zeilen als 5-Bit-Zahlen
const LED = {
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  '€': [7, 8, 30, 8, 30, 8, 7], '.': [0, 0, 0, 0, 0, 12, 12], ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0], ' ': [0, 0, 0, 0, 0, 0, 0],
};
const P = 11; // Punktabstand
function led(text, farbe = '#ff4a3d') {
  let an = '', aus = '', x = 0;
  for (const z of text) {
    const b = LED[z] ?? LED[' '], breit = z === '.' || z === ':' ? 3 : z === ' ' ? 2 : 5, ab = z === '.' || z === ':' ? 1 : 0;
    b.forEach((reihe, y) => { for (let c = 0; c < breit; c++) { const lit = (reihe >> (4 - c - ab)) & 1; const k = `<circle cx="${x + c * P}" cy="${y * P}" r="4.3"/>`; if (lit) an += k; else aus += k; } });
    x += (breit + 1) * P;
  }
  return { breite: x - P, svg: `<g fill="#ff4a3d" opacity="0.13">${aus}</g><g fill="${farbe}" filter="url(#glimm)">${an}</g>` };
}
const DEFS = '<defs><filter id="glimm" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="schatten" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000" flood-opacity="0.85"/></filter></defs>';
// HUD links unten: kleines Label, große LED-Zahl, kursive Zeile
// LED sitzt in einem schwarzen Panel wie eine echte Anzeigetafel; Label und Zeile mit weichem Schatten statt grauem Kasten
const hud = (label, zahl, zeile, { id, versteckt, farbe } = {}) => { const l = led(zahl, farbe); return `<g${id ? ` id="${id}"` : ''}${versteckt ? ' style="visibility:hidden"' : ''}>
<g filter="url(#schatten)"><text x="60" y="1356" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="27" letter-spacing="7" fill="#fff">${label}</text>
<rect x="50" y="1374" width="${l.breite + 52}" height="${6 * P + 52}" rx="12" fill="#0a0a0c" fill-opacity="0.88" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2"/>
<text x="60" y="1528" font-family="${SERIF}" font-style="italic" font-size="44" fill="#fff">${zeile}</text></g>
<g transform="translate(76 1400)">${l.svg}</g></g>`; };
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

export default (Z) => ({
  sprites: {
    kumpel_graebt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'oh', brauen: 'hoch', blick: 1 })),
    kumpel_graebt2: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'flach', brauen: 'besorgt', schweiss: true })),
    kumpel_staunt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: [[35, -40], [35, -40]], mund: 'oh', brauen: 'hoch' })),
    kumpel_grins: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_detektor: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: DETEKTOR, mund: 'laecheln', brauen: 'normal', blick: 1 })),
    kumpel_winkt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'winken', mund: 'lachen', brauen: 'hoch' })),
    kumpel_genervt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'halten', mund: 'skeptisch', brauen: 'boese' })),
    kumpel_idee: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_jubelt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })),
    kumpel_sorge: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'flach', brauen: 'besorgt' })),
    kumpel_sucht: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'ratlos', mund: 'oh', brauen: 'besorgt', schweiss: true })),
    beamter: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'hueften', mund: 'flach', brauen: 'normal' })),
    beamter_tel: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'zeigt', mund: 'laecheln', brauen: 'hoch' })),
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  preis: false, // Zahlen stehen im HUD links
  css: "@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');",
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  stimme: { stability: 0.38, style: 0.45 },
  szenen: [
    { kapitel: 'DER FUND', hook: true, text: 'Piep. Dein *Kumpel* gräbt eine *goldene Uhr* aus.', bild: () => DEFS + hud('BADESEE', '00:12', 'Nacht 2'), toene: [{ name: 'ding', bei: 'Piep' }, { name: 'matsch', bei: 'gräbt' }, { name: 'glitzer', bei: 'Uhr' }] },
    { text: 'Ihr starrt euch an. Wie viel ist die *wert*?', bild: () => DEFS + hud('BADESEE', '00:12', 'Nacht 2'), toene: [{ name: 'glitzer', bei: 'wert' }] },
    { kapitel: 'DIE IDEE', text: 'Drei Tage vorher: Dein Kumpel kauft einen *Metalldetektor*. *150 Euro*.', bild: () => DEFS + hud('DREI TAGE VORHER', '-150 €', 'Detektor gekauft', { id: 'h2', versteckt: true }) + karte('DREI TAGE VORHER', 'k2'), anim: [{ id: 'k2', typ: 'weg', bei: 'Dein' }, { id: 'h2', typ: 'zeige', bei: '150' }], toene: [{ name: 'pop', bei: 'Metalldetektor' }, { name: 'kasse', bei: '150' }] },
    { text: '*Markier* den, der nachts mit zum *Badesee* kommt.', bild: () => '', toene: [{ name: 'quietsch', bei: 'Markier' }] },
    { kapitel: 'DIE SUCHE', text: '*Badeschluss*. Der Strand ist leer. Piep: *Kronkorken*. Piep: *Alufolie*. Piep: ein *Zelthering*.', bild: () => DEFS + hud('NACHT 1', '0 €', 'nur Schrott'), toene: [{ name: 'zirpen', bei: 'Strand' }, { name: 'ding', bei: 'Piep' }, { name: 'fehler', bei: 'Kronkorken', versatz: 0.3 }, { name: 'ding', bei: 'Piep#2' }, { name: 'fehler', bei: 'Alufolie', versatz: 0.3 }, { name: 'ding', bei: 'Piep#3' }, { name: 'fehler', bei: 'Zelthering', versatz: 0.3 }] },
    { text: 'Dann der *Trick*: Sucht da, wo tagsüber die *Handtücher* lagen. Da rutscht der *Schmuck* runter.', bild: () => DEFS + hud('DER TRICK', '14:30', 'Liegewiese, tagsüber', { id: 'h5', versteckt: true }), anim: [{ id: 'h5', typ: 'zeige', bei: 'tagsüber' }, { id: 'h5', typ: 'weg', bei: 'rutscht' }], toene: [{ name: 'gloeckchen', bei: 'Trick' }, { name: 'whoosh', bei: 'tagsüber' }, { name: 'glitzer', bei: 'Schmuck' }] },
    { text: 'Nacht zwei. *Kleingeld*, ein *Ohrring*. Und die *goldene Uhr*.', bild: () => DEFS + hud('NACHT 2', '9 €', 'Funde', { id: 'h6a', versteckt: true }) + hud('NACHT 2', '14 €', 'Funde', { id: 'h6b', versteckt: true }) + karte('NACHT 2', 'k6'), anim: [{ id: 'k6', typ: 'weg', bei: 'Kleingeld' }, { id: 'h6a', typ: 'zeige', bei: 'Kleingeld' }, { id: 'h6a', typ: 'weg', bei: 'Ohrring' }, { id: 'h6b', typ: 'zeige', bei: 'Ohrring' }], toene: [{ name: 'kasse', bei: 'Kleingeld' }, { name: 'ding', bei: 'Ohrring' }, { name: 'glitzer', bei: 'Uhr' }] },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Alles über *10 Euro* ist eine *Fundsache*. Ab ins *Fundbüro*. Behalten ist *Unterschlagung*.', bild: () => '', toene: [{ name: 'handy', bei: 'Deutschland' }, { name: 'ding', bei: 'Fundsache' }, { name: 'ding', bei: 'Fundbüro' }, { name: 'fehler', bei: 'Unterschlagung' }] },
    { text: 'Die Uhr ist *6.000 Euro* wert. Der *Besitzer* meldet sich.', bild: () => DEFS + hud('FUNDBÜRO', '6.000 €', 'Wert der Uhr'), toene: [{ name: 'kasse', bei: '6.000' }, { name: 'klingel', bei: 'Besitzer' }] },
    { kapitel: 'DER HAKEN', text: '*Finderlohn*: fünf Prozent. Aber nur auf die ersten *500 Euro*. Danach *drei*.', bild: () => sprung(), anim: [{ id: 'blitz', typ: 'zeige', bei: 0, ton: 'boom' }, { id: 'blitz', typ: 'weg', bei: 0.1 }, { id: 'sprung', typ: 'zeige', bei: 0 }, { id: 'sprung', typ: 'weg', bei: 0.75 }], toene: [{ name: 'handy', bei: 'fünf' }, { name: 'ding', bei: '500' }, { name: 'fehler', bei: 'drei' }] },
    { text: 'Macht *190 Euro*. Minus *Detektor*.', bild: () => '', toene: [{ name: 'kasse', bei: '190' }, { name: 'fehler', bei: 'Detektor' }] },
    { text: '*Geht so*. *54 Euro* für drei Nächte.', bild: () => Z.stempel(540, 1730, 'GEHT SO', { gross: 118, farbe: '#e0901a', rot: -8, id: 'st12', versteckt: true }), anim: [{ id: 'st12', typ: 'pop', bei: 'Geht', von: 2, ton: 'stempel' }] },
    { kapitel: 'DIE POINTE', text: 'Piep. Dein Kumpel gräbt *wieder*. Diesmal nach seinem *Autoschlüssel*.', bild: () => DEFS + hud('BADESEE', '01:30', 'Nacht 3'), toene: [{ name: 'ding', bei: 'Piep' }, { name: 'matsch', bei: 'gräbt' }, { name: 'schluessel', bei: 'Autoschlüssel' }] },
  ],
});
