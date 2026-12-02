// Probeszene Stil-Stufe 2: Hook des Pool-Videos
export default (Z) => {
  const r = Z.zufall(21);
  let deko = '';
  for (let i = 0; i < 4; i++) deko += Z.loewenzahn(60 + i * 260 + r() * 80, 1000 + r() * 40, 0.8);
  return {
    nachlauf: 0.6,
    szenen: [
      {
        kapitel: 'DER FROSCH', preis: '–',
        text: '*Du* schaust über die Hecke in den *Pool* deines Nachbarn. *Grün* wie Erbsensuppe. Auf der Luftmatratze sitzt ein *Frosch*.',
        zoomPunkt: [560, 700], zoom: 1.07,
        bild: () => `${Z.terrasse(0, 210)}${Z.rasen(210, 1450, { dicht: 30 })}
${Z.zwergD(960, 200, 0.5)}
${Z.poolD(80, 270, 920, 660, { wasser: 'gruen', laub: 7 })}
${Z.matratzeD(570, 640, 1.3)}${Z.froschD(560, 560, 1.15, { id: 'f1' })}
${Z.fliegeD(420, 400, 1.2)}${Z.fliegeD(720, 380, 1, false)}${Z.fliegeD(380, 470, 0.9, false)}
${deko}
${Z.zeiger(250, 380, 'ALGEN', 330, 520, { id: 'z1', versteckt: true })}
${Z.figurD('macherin', { x: 220, y: 1630, s: 1.05, blick: 1, mund: 'oh', brauen: 'hoch', nurOben: true })}
${Z.hecke2(1090)}
${Z.handProp(140, 1012, undefined, { rot: 0, s: 1.1 })}${Z.handProp(310, 1012, undefined, { rot: 0, s: 1.1, spiegel: true })}`,
        anim: [{ id: 'z1', typ: 'pop', bei: 'Grün' }, { id: 'f1', typ: 'wackel', bei: 'Frosch', dauer: 0.7, grad: 6 }],
      },
      {
        kapitel: 'DIE MACHERIN',
        text: 'Figurencheck: stehen, zeigen, *jubeln*.',
        zoom: 1.0,
        bild: () => `${Z.terrasse(0, 420)}${Z.rasen(420, 1450, { dicht: 26 })}
${Z.figurD('macherin', { x: 200, y: 1220, s: 0.95, mund: 'laecheln', blick: 1 })}
${Z.figurD('macherin', { x: 560, y: 1220, s: 0.95, pose: 'hueften', mund: 'skeptisch', brauen: 'boese' })}
${Z.figurD('macherin', { x: 900, y: 1220, s: 0.95, pose: 'hoch', mund: 'lachen', brauen: 'hoch' })}`,
      },
    ],
  };
};
