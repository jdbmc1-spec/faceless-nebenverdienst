import basis, { DEFS, hud, SERIF } from '../../video.mjs';

// Hook-Test 3: Gegenpol-Zitat in der Nahaufnahme, dann harter Schnitt. Nur die ersten 7 s werden gerendert (bis), Rest wie Folge 15.
export default (Z) => {
  const v = basis(Z);
  v.szenen = [
    { kapitel: 'DER FUND', hook: true, text: 'Der Kioskwirt: „Hier findet ihr nur *Kronkorken*.“', bild: () => '', toene: [{ name: 'zirpen', bei: 0 }, { name: 'scratch', bei: 'Kronkorken' }] },
    { text: '*Zwei Nächte* später: eine goldene *Uhr*. *6.000 Euro*.', bild: () => DEFS + hud('ZWEI NÄCHTE SPÄTER', '6.000 €', 'goldene Uhr', { id: 'hg', versteckt: true }), anim: [{ id: 'hg', typ: 'zeige', bei: '6.000' }], toene: [{ name: 'boom', bei: 0 }, { name: 'glitzer', bei: 'Uhr' }] },
    ...v.szenen.slice(2),
  ];
  v.bis = 7; v.dreiOpt = { hook: 'h3' };
  return v;
};
