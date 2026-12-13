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
    arm_kim: svg(Z.armD(0, 0, { o: 'macherin', lang: 420 }), ARM_VB),
  },
  layout: 'vollbild',
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  szenen: [
    { kapitel: 'DER MÜLL', hook: true, text: 'Frau *Schmitz* wirft *400 Euro* in den *Müll*.', bild: leer },
    { text: 'Lauter *Gutscheine*. „Alle *abgelaufen*. Von *2023*.“ Dein *Kumpel* taucht *hinterher*.', bild: leer },
    { kapitel: 'DIE IDEE', text: 'Du und dein *Kumpel* kaufen *alte Gutscheine* auf. *20 Euro* für einen *Hunderter*.', preis: '20 €', bild: leer },
    { text: '*Markier* den, bei dem im *Nachtkästchen* noch ein alter *Amazon-Gutschein* liegt.', bild: leer },
    { kapitel: 'DER CLUB', text: 'Frau *Schmitz* erzählt es ihrem *Bridge-Club*. Jede bringt ihre *Schublade* mit.', bild: leer },
    { text: 'Nach einer Woche: *30 Gutscheine*. *3.000 Euro* wert. Bezahlt: *600*.', preis: '3.000 €', bild: leer },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: *Gekaufte* Gutscheine gelten meist *drei Jahre* bis *Jahresende*. Egal, was *draufsteht*.', bild: leer },
    { text: 'Die von *2023* gelten also bis *Silvester*. Ältere sind wirklich *weg*.', bild: leer },
    { kapitel: 'DER HAKEN', text: 'Der Haken: Wer verschweigt, dass er noch *gilt*, riskiert *Betrug*. Sagt ihr es, verkauft *keiner* für *20 Euro*.', preis: '0 €', bild: leer },
    { text: 'Und *Bargeld* gibt es nicht. Nur *Ware*.', bild: leer },
    { text: 'Ehrlich geht nur: Ihr löst für andere ein, gegen *20 Prozent*. *20* Gutscheine: *400 Euro*.', preis: '400 €', bild: leer },
    { text: '*Geht so*. Viel *Lauferei*, aber *ehrlich*.', bild: leer },
    { kapitel: 'DIE RETTUNG', text: 'Frau *Schmitz* fischt ihre Gutscheine aus dem *Müll*. Und löst sie *selbst* ein.', bild: leer },
  ],
});
