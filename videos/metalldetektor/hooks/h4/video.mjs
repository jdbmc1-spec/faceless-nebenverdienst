import basis, { DEFS, hud, SERIF } from '../../video.mjs';

// Hook-Test 4: Kino: Kranfahrt mit Letterbox. Nur die ersten 7 s werden gerendert (bis), Rest wie Folge 15.
export default (Z) => {
  const v = basis(Z);
  v.szenen = [
    { kapitel: 'DER FUND', hook: true, text: 'Badesee, ein Uhr *nachts*. Dann: *Piep*.', bild: () => '<rect x="0" y="0" width="1080" height="210" fill="#000"/><rect x="0" y="1710" width="1080" height="210" fill="#000"/>' + DEFS + hud('BADESEE', '01:00', 'Nacht 2'), toene: [{ name: 'zirpen', bei: 0 }, { name: 'ding', bei: 'Piep' }] },
    { text: 'Dein Kumpel gräbt eine *Uhr* aus. Locker *6.000 Euro*.', bild: () => '<rect x="0" y="0" width="1080" height="210" fill="#000"/><rect x="0" y="1710" width="1080" height="210" fill="#000"/>' + DEFS + hud('GESCHÄTZT', '6.000 €', 'goldene Uhr', { id: 'hg', versteckt: true }), anim: [{ id: 'hg', typ: 'zeige', bei: '6.000' }], toene: [{ name: 'glitzer', bei: 'Uhr' }, { name: 'kasse', bei: '6.000' }] },
    ...v.szenen.slice(2),
  ];
  v.bis = 7; v.dreiOpt = { hook: 'h4' };
  return v;
};
