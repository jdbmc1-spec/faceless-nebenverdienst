import basis, { DEFS, hud, SERIF } from '../../video.mjs';

// Hook-Test 2: Schnellschnitt im Piep-Takt aus der Detektor-Sicht. Nur die ersten 7 s werden gerendert (bis), Rest wie Folge 15.
export default (Z) => {
  const v = basis(Z);
  v.szenen = [
    { kapitel: 'DER FUND', hook: true, text: 'Piep: *Kronkorken*. Piep: *Alufolie*. Piep: *Gold*.', bild: () => DEFS + hud('BADESEE', '00:12', 'Nacht 2'), toene: [{ name: 'ding', bei: 'Piep' }, { name: 'ding', bei: 'Piep#2' }, { name: 'ding', bei: 'Piep#3' }, { name: 'glitzer', bei: 'Gold' }] },
    { text: 'Eine *Uhr* für locker *6.000 Euro*. Nachts am *Badesee*.', bild: () => DEFS + hud('GESCHÄTZT', '6.000 €', 'goldene Uhr', { id: 'hg', versteckt: true }), anim: [{ id: 'hg', typ: 'zeige', bei: '6.000' }], toene: [{ name: 'kasse', bei: '6.000' }] },
    ...v.szenen.slice(2),
  ];
  v.bis = 7; v.dreiOpt = { hook: 'h2' };
  return v;
};
