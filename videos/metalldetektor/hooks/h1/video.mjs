import basis, { DEFS, hud, SERIF } from '../../video.mjs';

// Hook-Test 1: Flashforward, Handy-Story füllt das Bild. Nur die ersten 7 s werden gerendert (bis), Rest wie Folge 15.
export default (Z) => {
  const v = basis(Z);
  v.szenen = [
    { kapitel: 'DER FUND', hook: true, text: '„Das ist *meine*!“ Eine Fremde unter seiner *Story*.', bild: () => '', toene: [{ name: 'klingel', bei: 'meine' }, { name: 'handy', bei: 'Story' }] },
    { text: 'Zwei Stunden vorher: Dein Kumpel gräbt eine *Uhr* aus. *6.000 Euro*.', bild: () => DEFS + hud('GESCHÄTZT', '6.000 €', 'goldene Uhr', { id: 'hg', versteckt: true }), anim: [{ id: 'hg', typ: 'zeige', bei: '6.000' }], toene: [{ name: 'scratch', bei: 0 }, { name: 'glitzer', bei: 'Uhr' }, { name: 'kasse', bei: '6.000' }] },
    ...v.szenen.slice(2),
  ];
  v.bis = 7; v.dreiOpt = { hook: 'h1' };
  return v;
};
