// Folge 14: Münzen aus dem Stadtbrunnen fischen (Duo, 3D). Skript: skript.md
// Bilder kommen aus drei.mjs (Three.js, POV-Kamera), die SVG-Ebene bleibt bis auf den Stempel leer.
const leer = () => '';
const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const KESCHER = [[10, 8], [60, -60]]; // rechte Hand vorn auf Brusthöhe: hält den Kescherstiel
export default (Z) => ({
  sprites: {
    kumpel_starrt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'hoch', blick: 1 })),
    kumpel_grins: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_kescher: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: KESCHER, mund: 'lachen', brauen: 'hoch' })),
    kumpel_fischt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: KESCHER, mund: 'skeptisch', brauen: 'normal', blick: 1 })),
    kumpel_winkt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'winken', mund: 'lachen', brauen: 'hoch' })),
    kumpel_jubelt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })),
    kumpel_erwischt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hoch', mund: 'oh', brauen: 'besorgt', schweiss: true })),
    kumpel_sorge: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'besorgt' })),
    kumpel_wunsch: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'winken', mund: 'laecheln', brauen: 'besorgt', blick: -1 })),
    anwohner: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'zeigt', mund: 'skeptisch', brauen: 'boese' })),
    anwohner_grins: svg(Z.figurD('nachbar', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'boese' })),
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  stimme: { stability: 0.38, style: 0.45 },
  titelbild: {
    zeile1: 'Geld aus dem Stadtbrunnen',
    zeile2: '63 € – oder Anzeige?',
    strich: '63 €',
    gross1: 72, gross2: 100,
    bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
  },
  szenen: [
    { kapitel: 'DER BRUNNEN', hook: true, text: 'In den *Trevi-Brunnen* in Rom fliegen jeden Tag *4.000 Euro*.', preis: '4.000 €', preisBei: '4.000', bild: leer, toene: [{ name: 'platsch', bei: 'fliegen' }, { name: 'glitzer', bei: '4.000' }] },
    { text: 'Dein *Kumpel* starrt auf euren *Stadtbrunnen*. Und holt einen *Kescher*.', bild: leer, toene: [{ name: 'pop', bei: 'Kescher' }] },
    { kapitel: 'DIE IDEE', text: '*Zwei Uhr* nachts. Hosen *hoch*, rein ins *Wasser*.', bild: leer, toene: [{ name: 'gloeckchen', bei: 'Zwei' }, { name: 'platsch', bei: 'Wasser' }] },
    { text: '*Markier* den, der *sofort* mitkommen würde.', bild: leer, toene: [{ name: 'quietsch', bei: 'Markier' }] },
    { kapitel: 'DER FANG', text: 'Kescher *rein*, Kescher *raus*. *Cent*, *Cent*, ein *Euro*.', bild: leer, toene: [{ name: 'platsch', bei: 'rein' }, { name: 'ding', bei: 'Cent' }, { name: 'ding', bei: 'Cent', versatz: 0.35 }, { name: 'kasse', bei: 'Euro' }] },
    { text: 'Nach einer Stunde: *63 Euro*. Und ein *Ehering*.', preis: '63 €', preisBei: '63', bild: leer, toene: [{ name: 'kasse', bei: '63' }, { name: 'glitzer', bei: 'Ehering' }] },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: Wer eine Münze *wirft*, gibt sie *her*. Sie gehört dann dem *Brunnen-Besitzer*. Meistens der *Stadt*.', bild: leer, toene: [{ name: 'handy', bei: 'wirft' }, { name: 'ding', bei: 'Brunnen' }, { name: 'ding', bei: 'Stadt' }] },
    { text: 'Rausfischen kann also *Diebstahl* sein. Der *Ring* ist eine *Fundsache*. Ab ins *Fundbüro*.', bild: leer, toene: [{ name: 'fehler', bei: 'Diebstahl' }, { name: 'pop', bei: 'Fundbüro' }] },
    { kapitel: 'DER HAKEN', text: 'Dann: *Blaulicht*. Ein *Anwohner* hat euch *gefilmt*.', preis: '0 €', preisBei: 'Blaulicht', bild: leer, toene: [{ name: 'handschellen', bei: 'Blaulicht' }, { name: 'handy', bei: 'gefilmt' }] },
    { text: 'Die *63 Euro* kippt ihr *zurück*. Dazu eine *Anzeige*.', bild: leer, toene: [{ name: 'platsch', bei: 'zurück' }, { name: 'stempel', bei: 'Anzeige' }] },
    { text: '*Flop*. Für 63 Euro eine *Anzeige*.', bild: () => Z.stempel(540, 1480, 'FLOP', { gross: 128, farbe: '#d0202a', rot: -8, id: 'st11', versteckt: true }), anim: [{ id: 'st11', typ: 'pop', bei: 'Flop', von: 2, ton: 'stempel' }, { id: 'st11', typ: 'weg', bei: 2.2 }] },
    { kapitel: 'DIE POINTE', text: 'Dein Kumpel wirft einen *Euro* zurück. Und *wünscht* sich, dass es *keiner* sieht.', bild: leer, toene: [{ name: 'platsch', bei: 'zurück', versatz: 0.2 }, { name: 'handy', bei: 'keiner', versatz: 0.3 }] },
  ],
});
