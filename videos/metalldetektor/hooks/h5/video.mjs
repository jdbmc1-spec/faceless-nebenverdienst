import basis, { DEFS, hud, SERIF } from '../../video.mjs';

// Hook-Test 5: Zahl zuerst: Serifen-Schwarzkarte, dann Schrott gegen Gold. Nur die ersten 7 s werden gerendert (bis), Rest wie Folge 15.
export default (Z) => {
  const v = basis(Z);
  v.szenen = [
    { kapitel: 'DER FUND', hook: true, text: '*150 Euro* Detektor. Zwei *Nächte*. Was kommt *raus*?', bild: () => `<g id="k5"><rect width="1080" height="1920" fill="#000"/><text x="540" y="1000" text-anchor="middle" font-family="${SERIF}" font-size="300" fill="#f4efe6">150 €</text><text x="540" y="1110" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="64" fill="#f4efe6" fill-opacity="0.8">Detektor · zwei Nächte</text></g>`, anim: [{ id: 'k5', typ: 'weg', bei: 'Was' }], toene: [{ name: 'kasse', bei: 0 }, { name: 'whoosh', bei: 'Was' }] },
    { text: 'Nacht eins: *Kronkorken*. Nacht zwei: *Gold*.', bild: () => DEFS + hud('NACHT 2', '6.000 €', 'goldene Uhr', { id: 'hg', versteckt: true }), anim: [{ id: 'hg', typ: 'zeige', bei: 'Gold' }], toene: [{ name: 'ding', bei: 'Kronkorken' }, { name: 'glitzer', bei: 'Gold' }] },
    ...v.szenen.slice(2),
  ];
  v.bis = 7; v.dreiOpt = { hook: 'h5' };
  return v;
};
