// Drei Vorschläge für die Hauptfigur, je eine Szene im Video-Look mit Profilbild.
export default (Z) => {
  const { L } = Z;
  const varianten = [
    { name: 'A', titel: 'Der Sommer-Typ', text: '*Variante A*: gelbe Kappe, grünes Polo, Shorts.', farbe: '#e4f5fb',
      o: { haut: '#e7b088', haare: 'kappe', kappe: '#ffc83d', haarfarbe: '#2a221c', shirt: '#1f9d6b', hose: 'shorts', hosenfarbe: '#d8c09a', schuhe: '#ffffff' } },
    { name: 'B', titel: 'Der Tüftler', text: '*Variante B*: blonde Haare, Brille, orangefarbenes Shirt.', farbe: '#fdebd8',
      o: { haut: '#f3c9a6', haare: 'kurz', haarfarbe: '#e9b949', shirt: '#f2711c', hose: 'lang', hosenfarbe: '#33415c', schuhe: '#2a2622', brille: true } },
    { name: 'C', titel: 'Die Macherin', text: '*Variante C*: Pferdeschwanz, lila Shirt, Jeans.', farbe: '#efe6fb',
      o: { haut: '#b97a52', haare: 'zopf', haarfarbe: '#1e1410', shirt: '#7b4fd6', hose: 'lang', hosenfarbe: '#4f6db8', schuhe: '#ffffff' } },
  ];
  return {
    nachlauf: 0.3,
    szenen: varianten.map((v) => ({
      kapitel: `HAUPTFIGUR ${v.name}`,
      text: v.text,
      zoom: 1.03,
      bild: () => `<rect width="1080" height="1450" fill="${v.farbe}"/><rect y="1180" width="1080" height="270" fill="#9ed47c"/><line x1="0" y1="1180" x2="1080" y2="1180" stroke="${L}" stroke-width="6"/>
${Z.figur(v.o, { x: 360, y: 1250, s: 1.45, blick: 0.5, mund: 'lachen' })}
${Z.figur(v.o, { x: 860, y: 1250, s: 0.75, arme: 'hoch', mund: 'lachen' })}
<defs><clipPath id="pb${v.name}"><circle cx="860" cy="250" r="150"/></clipPath></defs>
<circle cx="860" cy="250" r="158" fill="#fff" stroke="${L}" stroke-width="8"/>
<g clip-path="url(#pb${v.name})"><circle cx="860" cy="250" r="150" fill="#ffd9c2"/>${Z.figur(v.o, { x: 860, y: 1040, s: 1.55, mund: 'lachen' })}</g>
${Z.etikett(860, 450, 'PROFILBILD', { gross: 30 })}
${Z.etikett(860, 620, v.titel.toUpperCase(), { gross: 36, farbe: Z.AKZENT, schrift: '#fff', rot: -3 })}`,
    })),
  };
};
