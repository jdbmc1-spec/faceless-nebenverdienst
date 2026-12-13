// Folge 13: Nachgerechnet – Abgelaufene Gutscheine (Duo). Skript: skript.md
// 3D-Test (2026-12-13): Bilder kommen aus drei.mjs (Three.js, POV-Kamera), die SVG-Ebene bleibt leer.
const leer = () => '';
export default () => ({
  layout: 'vollbild',
  drei: new URL('./drei.mjs', import.meta.url).pathname,
  tempo: 1.15,
  teppich: 'spannung',
  szenen: [
    { kapitel: 'DER GUTSCHEIN', hook: true, text: '*Ratsch*. Frau *Schmitz* zerreißt einen *100-Euro-Gutschein*.', bild: leer },
    { text: '„*Abgelaufen*. Der ist von *2023*.“ Dein *Kumpel* schreit: *Stopp!*', bild: leer },
    { kapitel: 'DIE IDEE', text: 'Du und dein *Kumpel* kaufen *alte Gutscheine* auf. *20 Euro* für einen *Hunderter*.', preis: '20 €', bild: leer },
    { text: '*Markier* den, bei dem Gutscheine immer in der *Schublade* sterben.', bild: leer },
    { kapitel: 'DER CLUB', text: 'Frau *Schmitz* erzählt es ihrem *Bridge-Club*. Jede bringt ihre *Schublade* mit.', bild: leer },
    { text: 'Nach einer Woche: *30 Gutscheine*. *3.000 Euro* wert. Bezahlt: *600*.', preis: '3.000 €', bild: leer },
    { kapitel: 'DER CHECK', text: '*Deutschland-Check*: *Gekaufte* Gutscheine gelten meist *drei Jahre* bis *Jahresende*. Egal, was *draufsteht*.', bild: leer },
    { text: 'Die von *2023* gelten also bis *Silvester*. Ältere sind wirklich *weg*.', bild: leer },
    { kapitel: 'DER HAKEN', text: 'Der Haken: Wer verschweigt, dass er noch *gilt*, riskiert *Betrug*. Sagt ihr es, verkauft *keiner* für *20 Euro*.', preis: '0 €', bild: leer },
    { text: 'Und *Bargeld* gibt es nicht. Nur *Ware*.', bild: leer },
    { text: 'Ehrlich geht nur: Ihr löst für andere ein, gegen *20 Prozent*. *20* Gutscheine: *400 Euro*.', preis: '400 €', bild: leer },
    { text: '*Geht so*. Viel *Lauferei*, aber *ehrlich*.', bild: leer },
    { kapitel: 'DER KLEBER', text: 'Frau *Schmitz* klebt ihren Gutschein wieder *zusammen*. Mit *Tesa*. Und löst ihn *selbst* ein.', bild: leer },
  ],
});
