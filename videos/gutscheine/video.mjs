// Folge 13: Nachgerechnet – Abgelaufene Gutscheine (Duo). Skript: skript.md
// 3D-Test (2026-12-13): Bilder kommen aus drei.mjs (Three.js, POV-Kamera), die SVG-Ebene bleibt leer.
const leer = () => '';
// Figuren-Ausschnitte für die 3D-Räume (Stil wie im POV-Chat: echte Räume, flache Cartoon-Figuren).
// Ursprung = Füße; viewBox in Figur-Einheiten (Figur ca. 770 hoch).
const FIG_VB = '-300 -900 600 930', ARM_VB = '-90 -140 180 580';
const svg = (inhalt, vb = FIG_VB) => { const [, , w, h] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}">${inhalt}</svg>`; };
const SCHMITZ = {
  haut: '#f1c9a9', hautS: '#d9a98a', haar: '#d8d2ca', haarL: '#f1eee9', frisur: 'bob', brille: true, ohrring: '#ffffff',
  shirt: '#b5658f', shirtS: '#94507a', shirtL: '#cf86ab', hose: '#6f6a64', hoseS: '#59554f', hoseL: '#8a857e', schuh: '#5a3a26', schuhAkzent: '#3e2818',
};
const BEIDE = [[35, -40], [35, -40]]; // Arme nach unten außen (nach dem Wurf)
// Bridge-Club: drei Freundinnen von Frau Schmitz
const DAMEN = {
  ruth: { ...SCHMITZ, haar: '#b84a2e', haarL: '#d9774f', frisur: undefined, brille: false, shirt: '#3f7d6b', shirtS: '#326456', shirtL: '#5a9a86' },
  inge: { ...SCHMITZ, haar: '#efe9e0', haarL: '#ffffff', shirt: '#e0a23a', shirtS: '#b9832b', shirtL: '#f2c26a', ohrring: '#d4af37' },
  helga: { ...SCHMITZ, haar: '#4a3a30', haarL: '#6e5a4c', frisur: 'kurz', brille: false, shirt: '#5a6fb0', shirtS: '#47598f', shirtL: '#7d90cc' },
};
export default (Z) => ({
  sprites: {
    schmitz_halten: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: 'hueften', mund: 'flach', brauen: 'boese' })),
    schmitz_wirft: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: BEIDE, mund: 'skeptisch', brauen: 'boese' })),
    schmitz_spricht: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'boese' })),
    schmitz_zu: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: 'unten', mund: 'flach', brauen: 'boese' })),
    schmitz_staunt: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'hoch' })),
    schmitz_lacht: svg(Z.figurD(SCHMITZ, { x: 0, y: 0, pose: 'hueften', mund: 'lachen', brauen: 'hoch' })),
    kumpel_stopp: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'hoch', mund: 'oh', brauen: 'boese' })),
    kumpel_rennt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'winken', mund: 'oh', brauen: 'boese' })),
    kumpel_grins: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'lachen', brauen: 'hoch', blick: -1 })),
    kumpel_grins2: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'zeigt', mund: 'laecheln', brauen: 'hoch', blick: -1 })),
    ...Object.fromEntries(Object.entries(DAMEN).flatMap(([n, o]) => [
      [`${n}_lacht`, svg(Z.figurD(o, { x: 0, y: 0, pose: 'unten', mund: 'lachen', brauen: 'hoch' }))],
      [`${n}_spricht`, svg(Z.figurD(o, { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'normal' }))],
      [`${n}_boese`, svg(Z.figurD(o, { x: 0, y: 0, pose: 'unten', mund: 'flach', brauen: 'boese' }))],
    ])),
    kumpel_sorge: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'besorgt' })),
    kumpel_lauf: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'lachen', brauen: 'hoch' })),
    kumpel_platt: svg(Z.figurD('kumpel', { x: 0, y: 0, pose: 'unten', mund: 'oh', brauen: 'besorgt', schweiss: true })),
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  stimme: { stability: 0.38, style: 0.45 },
  titelbild: {
      zeile1: 'Abgelaufene Gutscheine',
      zeile2: '400 € im Müll?',
      strich: '400 €',
      gross1: 84, gross2: 100,
      bild: () => `<image href="szene.png" x="0" y="0" width="1080" height="1320"/>`,
    },
    szenen: [
    { kapitel: 'DER MÜLL', hook: true, text: 'Frau *Schmitz* wirft *400 Euro* in den *Müll*.', bild: leer, toene: [{ name: 'deckel', bei: 'Müll', versatz: -0.05 }] },
    { text: 'Lauter *Gutscheine*. „Alle *abgelaufen*. Von *2023*.“ Dein *Kumpel* taucht *hinterher*.', bild: leer, toene: [{ name: 'platsch', bei: 'taucht' }] },
    { kapitel: 'DIE IDEE', text: 'Du und dein *Kumpel* kaufen *alte Gutscheine* auf. *20 Euro* für einen *Hunderter*.', preis: '20 €', bild: leer, toene: [{ name: 'pop', bei: '20' }] },
    { text: '*Markier* den, bei dem im *Nachtkästchen* noch ein alter *Amazon-Gutschein* liegt.', bild: leer, toene: [{ name: 'quietsch', bei: 'Markier' }] },
    { kapitel: 'DER CLUB', text: 'Frau *Schmitz* erzählt es ihrem *Bridge-Club*. Jede bringt ihre *Schublade* mit.', bild: leer, toene: [0, 0.22, 0.44].map((v) => ({ name: 'stempel', bei: 'Jede', versatz: v + 0.2 })) },
    { text: 'Nach einer Woche: *30 Gutscheine*. *3.000 Euro* wert. Bezahlt: *600*.', preis: '3.000 €', preisBei: '3.000', bild: leer, toene: [{ name: 'glitzer', bei: '30' }, { name: 'kasse', bei: 'Bezahlt' }] },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: *Gekaufte* Gutscheine gelten meist *drei Jahre* bis *Jahresende*. Egal, was *draufsteht*.', bild: leer, toene: [{ name: 'handy', bei: 'Gekaufte' }, { name: 'ding', bei: 'drei' }, { name: 'kritzel', bei: 'Egal', versatz: 0.15 }] },
    { text: 'Die von *2023* gelten also bis *Silvester*. Ältere sind wirklich *weg*.', bild: leer, toene: [{ name: 'boom', bei: 'Silvester' }, { name: 'deckel', bei: 'weg', versatz: -0.1 }] },
    { kapitel: 'DER HAKEN', text: 'Der Haken: Wer verschweigt, dass er noch *gilt*, riskiert *Betrug*. Sagt ihr es, verkauft *keiner* für *20 Euro*.', preis: '0 €', preisBei: 'keiner', bild: leer, toene: [{ name: 'handschellen', bei: 'Betrug' }, { name: 'fehler', bei: 'keiner' }] },
    { text: 'Und *Bargeld* gibt es nicht. Nur *Ware*.', bild: leer, toene: [{ name: 'fehler', bei: 'nicht' }, { name: 'pop', bei: 'Nur', versatz: 0.1 }] },
    { text: 'Ehrlich geht nur: Ihr löst für andere ein, gegen *20 Prozent*. *20* Gutscheine: *400 Euro*.', preis: '400 €', preisBei: '400', bild: leer, toene: [{ name: 'kasse', bei: '400' }] },
    { text: '*Geht so*. Viel *Lauferei*, aber *ehrlich*.', bild: () => Z.stempel(540, 1480, 'GEHT SO', { gross: 104, farbe: '#e0a23a', rot: -8, id: 'st12', versteckt: true }), anim: [{ id: 'st12', typ: 'pop', bei: 'Geht', von: 2, ton: 'stempel' }, { id: 'st12', typ: 'weg', bei: 2.55 }] },
    { kapitel: 'DIE RETTUNG', text: 'Frau *Schmitz* fischt ihre Gutscheine aus dem *Müll*. Und löst sie *selbst* ein.', bild: leer, toene: [{ name: 'matsch', bei: 'fischt' }, { name: 'kasse', bei: 'selbst' }] },
  ],
});
