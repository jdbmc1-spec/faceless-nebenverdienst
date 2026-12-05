// Folge 4: Lichterketten aufhängen (Fassung 3: 50–60 s, mit Interaktions-Paket). Skript, Hooks und Rechnung: skript.md
// Bauen: node <skill>/scripts/build.mjs <dieser Ordner>
export default (Z) => {
  const { K, AKZENT } = Z;
  const text = (x, y, t, { gross = 64, farbe = K, anker = 'start', gewicht = 900, id, versteckt } = {}) =>
    `<text ${id ? `id="${id}"` : ''} ${versteckt ? 'style="visibility:hidden"' : ''} x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;

  // Lichter am Haus (hausD 540/650, Breite 560, Höhe 260): Dachkante + Unterkante
  const dachLichter = (o = {}) => `${Z.lichterD([[226, 402], [540, 246], [854, 402]], { durchhang: 4, ...o })}${Z.lichterD([[270, 420], [810, 420]], { durchhang: 10, ...o })}`;
  // Straße vor einem Haus, Abend oder Tag
  const strasse = ({ nacht = false, abend = false, schnee = false, haus = {}, lichter = null } = {}) => `${Z.himmelD(560, { nacht: nacht || abend })}
${nacht || abend ? Z.mondD(150, 120) : `${Z.sonneD(930, 120, 56)}${Z.wolkeD(200, 110, 0.8)}`}
${schnee ? Z.schneeDecke(540) : Z.rasen(520, 1000, { dicht: 24, r: Z.zufall(5), ...(nacht || abend ? { hell: '#4f7d52', dunkel: '#467349' } : {}) })}
${Z.hausD(540, 650, { breite: 560, hoehe: 260, nacht: nacht || abend, farbe: '#e9dcc8', schatten: '#d4c3aa', dach: '#7a5236', dachS: '#5e3e28', ...haus })}
${lichter ?? ''}
${Z.zaunD(990, nacht || abend ? { farbe: '#c9cdd8', schatten: '#9aa0b0' } : {})}
${Z.strasseD(1000)}
${nacht ? Z.laterne(950, 1000, 1.1) : ''}
${abend ? '<rect width="1080" height="1450" fill="#1a2350" opacity=".18"/>' : ''}`;
  // Kim auf der Leiter am linken Hausrand, Arme hoch zur Dachkante
  const kimLeiter = ({ mund = 'lachen', id } = {}) => `${Z.leiterD(250, 1090, 700, { rot: 4 })}
${Z.figurD('macherin', { x: 222, y: 840, s: 0.62, pose: 'hoch', blick: 1, mund, brauen: 'hoch', id })}`;

  const schluss = (extra = '') => `${strasse({ abend: true, lichter: dachLichter() })}${kimLeiter()}${extra}`;

  return {
    tempo: 1.08,
    titelbild: {
      zeile1: 'Lichterketten aufhängen',
      zeile2: '2.700 € im Dezember?',
      strich: '2.700 €',
      gross1: 78, gross2: 86,
      bild: () => `${Z.himmelD(400, { nacht: true })}${Z.mondD(140, 110, 50)}${Z.schneeDecke(380, { y1: 1320 })}
<g transform="translate(0 -190)">${Z.hausD(540, 650, { breite: 560, hoehe: 260, nacht: true, farbe: '#e9dcc8', schatten: '#d4c3aa', dach: '#7a5236', dachS: '#5e3e28' })}${dachLichter()}</g>
${Z.figurD('macherin', { x: 300, y: 1600, s: 1.45, pose: [[10, 8], [128, 0]], blick: 0, mund: 'lachen', brauen: 'hoch', nurOben: true, extraR: '' })}
${Z.lichterD([[420, 900], [620, 840], [820, 900], [1000, 820]], { durchhang: 30, s: 1.5, abstand: 60 })}
${Z.schneeD(24, { y1: 700 })}
<g transform="translate(0 -130)">${Z.hecke2(1090)}</g>
${Z.deutschlandband(590, 1010, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
    },
    szenen: [
      {
        kapitel: 'DER TRICK', preis: '–', hook: true,
        text: 'Du verdienst an *Lichterketten* erst im *Januar*. Den *Trick* verrate ich dir ganz am *Ende*.',
        zoomPunkt: [400, 600], zoom: 1.06,
        bild: () => schluss(`${Z.kalenderD(880, 300, { titel: 'JANUAR', stempel: '?', s: 0.85, rot: 6 })}
${Z.etikett(880, 470, 'GEHEIM', { gross: 40, id: 'e1', versteckt: true, farbe: '#e23d4d', schrift: '#fff', rot: -6 })}`),
        toene: [{ name: 'glitzer', bei: 0.1 }],
        anim: [{ id: 'e1', typ: 'pop', bei: 'Trick', ton: 'stempel' }],
      },
      {
        kapitel: 'DIE LEITER',
        text: 'Ende November wackelt Herr *Becker* auf der *Leiter*, *300 Lämpchen* um den Hals.',
        zoomPunkt: [560, 600], zoom: 1.08,
        bild: () => `${strasse({ abend: true })}
<g id="wk2">${Z.leiterD(560, 1100, 640, { rot: -3 })}
${Z.figurD('becker', { x: 560, y: 780, s: 0.62, pose: 'ratlos', blick: 0, mund: 'oh', brauen: 'besorgt', schweiss: true })}
${Z.lichterD([[490, 470], [520, 520], [600, 520], [630, 470]], { durchhang: 14, s: 0.8, abstand: 22 })}${Z.lichterD([[600, 520], [640, 640], [620, 760], [660, 900]], { durchhang: 10, s: 0.8, abstand: 30 })}</g>
${Z.zeiger(860, 330, '300 LÄMPCHEN', 640, 520, { id: 'z2', versteckt: true })}`,
        anim: [
          { id: 'wk2', typ: 'wackel', bei: 'wackelt', dauer: 1.6, grad: 3, ton: 'quietsch' },
          { id: 'z2', typ: 'pop', bei: '300' },
        ],
      },
      {
        kapitel: 'DER DEAL', preis: '40 €', preisBei: '40',
        text: '„Mach du das“, keucht er. „*40 Euro*.“',
        bild: () => `${strasse({ abend: true })}
${Z.leiterD(470, 1100, 640, { rot: -3 })}
${Z.figurD('becker', { x: 470, y: 780, s: 0.62, pose: 'zeigt', blick: 1, mund: 'oh', brauen: 'besorgt', schweiss: true })}
${Z.figurD('macherin', { x: 720, y: 1150, s: 0.86, pose: [[10, 8], [60, -20]], blick: -1, mund: 'laecheln', brauen: 'hoch' })}
${Z.blase(300, 250, 'MACH DU DAS!', { gross: 50, id: 'b3', versteckt: true })}
${Z.geldscheinD(820, 520, '40 €', { rot: 8, s: 0.9, id: 'g3', versteckt: true })}`,
        anim: [
          { id: 'b3', typ: 'pop', bei: 'Mach' },
          { id: 'g3', typ: 'pop', bei: '40', ton: 'kasse' },
        ],
      },
      {
        kapitel: 'KABELSALAT',
        text: 'Erst eine *Stunde* *Kabelsalat*. Dann bleibt die *halbe* Kette *dunkel*.',
        zoomPunkt: [540, 560], zoom: 1.1,
        bild: () => `<rect width="1080" height="1450" fill="#2f3a66"/>${Z.schneeD(30, { y1: 1450 })}
${Z.knotenD(540, 520, 1.7, { id: 'kn4' })}
${Z.stoppuhr(860, 230, '1 STUNDE', { id: 'u4', versteckt: true, s: 0.85 })}
${Z.lichterD([[60, 1000], [360, 1000], [700, 1000], [1020, 1000]], { durchhang: 30, s: 1.4, abstand: 70, dunkelAb: 0.5, id: 'halb', versteckt: true })}
${Z.figurD('macherin', { x: 170, y: 1790, s: 1.05, pose: 'ratlos', blick: 1, mund: 'flach', brauen: 'besorgt', nurOben: true })}`,
        anim: [
          { id: 'u4', typ: 'pop', bei: 'Stunde' },
          { id: 'kn4', typ: 'wackel', bei: 'Kabelsalat', dauer: 1, grad: 4, ton: 'boing' },
          { id: 'kn4', typ: 'weg', bei: 'halbe' },
          { id: 'halb', typ: 'pop', bei: 'halbe', ton: 'fehler' },
        ],
      },
      {
        kapitel: 'DER PRÜFER',
        text: 'Ein *Prüfer* für *15 Euro* rettet dich.',
        zoomPunkt: [540, 700], zoom: 1.08,
        bild: () => `<rect width="1080" height="1450" fill="#2f3a66"/>
${Z.lichterD([[40, 760], [360, 760], [700, 760], [1040, 760]], { durchhang: 30, s: 1.4, abstand: 70, dunkelAb: 0.5 })}
${Z.lichterD([[40, 760], [360, 760], [700, 760], [1040, 760]], { durchhang: 30, s: 1.4, abstand: 70, id: 'alle', versteckt: true })}
${Z.pruefD(720, 470, 1.1, { id: 'p5', versteckt: true, rot: 12 })}
${Z.etikett(330, 360, '15 €', { gross: 80, id: 'e5', versteckt: true, farbe: '#ffc83d' })}
${Z.figurD('macherin', { x: 170, y: 1790, s: 1.05, pose: 'unten', blick: 1, mund: 'lachen', brauen: 'hoch', nurOben: true })}`,
        anim: [
          { id: 'p5', typ: 'pop', bei: 'Prüfer' },
          { id: 'e5', typ: 'pop', bei: '15', ton: 'kasse' },
          { id: 'alle', typ: 'zeige', bei: 'rettet', ton: 'glitzer' },
        ],
      },
      {
        kapitel: 'SIEBEN NACHBARN',
        text: 'Am nächsten Morgen klingeln *sieben* Nachbarn.',
        bild: () => `${strasse({ lichter: dachLichter() })}
${[['nachbar', 90], ['kundin', 230], ['beamter', 370], ['kundin', 640], ['nachbar', 780], ['beamter', 920], ['kundin', 510]].map(([f, x], i) => `<g id="n6${i}" style="visibility:hidden">${Z.figurD(f, { x, y: 1150, s: 0.55, pose: i % 2 ? 'winken' : 'unten', blick: 0, mund: 'lachen', brauen: 'hoch', spiegel: i > 3 })}</g>`).join('')}
${Z.knall(860, 250, '7', { w: 220, h: 180, gross: 110, id: 'k6', versteckt: true })}`,
        anim: [
          ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ id: `n6${i}`, typ: 'pop', bei: ['Am', 'nächsten', 'Morgen', 'klingeln', 'klingeln', 'sieben', 'Nachbarn'][i] })),
          { id: 'k6', typ: 'pop', bei: 'sieben', ton: 'klingel' },
        ],
      },
      {
        kapitel: 'DIE SICHERUNG',
        text: 'Bei Familie Wolf fliegt die *Sicherung*. Ab jetzt nur noch *Außensteckdose*.',
        bild: () => `${strasse({ nacht: true, haus: { farbe: '#cfe6e2', schatten: '#a9cbc6', dach: '#5a6b8c', dachS: '#465573' }, lichter: dachLichter() })}
${Z.etikett(540, 180, 'FAMILIE WOLF', { gross: 44 })}
${z('aus', `<rect width="1080" height="1450" fill="#0d1230" opacity=".78"/>${Z.steckdoseD(300, 820, 1, { funken: true })}${Z.knall(560, 560, 'PENG!', { w: 380, h: 200, gross: 80, farbe: '#ffc83d' })}`)}
${Z.steckdoseD(200, 850, 1.1, { id: 'sd7', versteckt: true })}${Z.zeiger(330, 1080, 'AUSSEN-STECKDOSE', 200, 920, { id: 'z7', versteckt: true, gross: 32 })}`,
        anim: [
          { id: 'aus', typ: 'zeige', bei: 'Sicherung', ton: 'fehler' },
          { id: 'aus', typ: 'weg', bei: 'Außensteckdose' },
          { id: 'sd7', typ: 'pop', bei: 'Außensteckdose' },
          { id: 'z7', typ: 'pop', bei: 'Außensteckdose' },
        ],
      },
      {
        kapitel: 'DIE FIRMEN', preis: '300 €/FIRMA', preisBei: '300',
        text: 'Dann ruft der *Bäcker* an. *Rate mal*, was er pro Fassade zahlt. *300 Euro*!',
        bild: () => `${Z.himmelD(560, { nacht: true })}${Z.mondD(540, 110, 46)}${Z.rasen(520, 1000, { dicht: 0, hell: '#4f7d52', dunkel: '#467349' })}
${Z.ladenD(285, 980, { breite: 470, hoehe: 520, name: 'BÄCKEREI', nacht: true })}
${Z.lichterD([[60, 470], [510, 470]], { durchhang: 14 })}${Z.lichterD([[60, 470], [60, 980]], { durchhang: 0 })}${Z.lichterD([[510, 470], [510, 980]], { durchhang: 0 })}
<g id="ah8" style="visibility:hidden">${Z.ladenD(800, 980, { breite: 470, hoehe: 560, name: 'AUTOHAUS', farbe: '#dfe6ee', markise: '#2f6fb3', nacht: true })}${Z.lichterD([[575, 430], [1025, 430]], { durchhang: 14 })}${Z.lichterD([[575, 430], [575, 980]], { durchhang: 0 })}${Z.lichterD([[1025, 430], [1025, 980]], { durchhang: 0 })}</g>
${Z.strasseD(1000)}
${Z.etikett(540, 220, '300 € PRO FASSADE', { gross: 54, id: 'e8', versteckt: true, farbe: '#ffc83d' })}
${z('rate8', `<circle cx="540" cy="250" r="150" fill="#ffc83d" stroke="${K}" stroke-width="10"/><text x="540" y="300" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${K}">? €</text>${Z.etikett(540, 450, 'RATE MAL!', { gross: 44, farbe: '#fff' })}`)}`,
        toene: [{ name: 'handy', bei: 'Bäcker' }],
        anim: [
          { id: 'rate8', typ: 'pop', bei: 'Rate', ton: 'ding' },
          { id: 'rate8', typ: 'weg', bei: '300' },
          { id: 'e8', typ: 'pop', bei: '300', ton: 'kasse' },
          { id: 'ah8', typ: 'pop', bei: 'Euro', ton: 'glitzer' },
        ],
      },
      {
        kapitel: 'BIS JANUAR',
        text: 'Alle sagen: „*Bis Januar!*“',
        bild: () => `${strasse({ lichter: dachLichter() })}
${[['becker', 140], ['kundin', 330], ['nachbar', 520], ['beamter', 710], ['kundin', 900]].map(([f, x], i) => Z.figurD(f, { x, y: 1150, s: 0.6, pose: 'winken', blick: 0, mund: 'lachen', brauen: 'hoch', spiegel: i % 2 === 1 })).join('')}
${z('bj', [140, 520, 900].map((x, i) => Z.blase(x + 40, 330 + (i % 2) * 120, 'BIS JANUAR!', { gross: 36, spitze: i === 2 ? 'rechts' : 'links' })).join(''))}`,
        anim: [{ id: 'bj', typ: 'pop', bei: 'Bis', ton: 'boing' }],
      },
      {
        kapitel: 'GLÜCKWUNSCH',
        text: '*30 Häuser*, *fünf Firmen*. *Glückwunsch*: *2.700 Euro* im Dezember.',
        bild: () => `<rect width="1080" height="1450" fill="#f3ead9"/>${Z.wimpelkette(60)}
${Z.blockD(110, 180, 860, 860, { zeilen: 9 })}
${z('q1', `${text(250, 360, '30 × 40 €', { gross: 66 })}${text(920, 360, '1.200 €', { gross: 54, anker: 'end', farbe: '#1f9d55' })}`)}
${z('q2', `${text(250, 470, '5 × 300 €', { gross: 66 })}${text(920, 470, '1.500 €', { gross: 54, anker: 'end', farbe: '#1f9d55' })}`)}
${z('q3', `<line x1="240" y1="530" x2="930" y2="530" stroke="${K}" stroke-width="8"/><text x="560" y="730" text-anchor="middle" font-family="Inter" font-weight="900" font-size="180" fill="#1f9d55" stroke="${K}" stroke-width="10" paint-order="stroke">2.700 €</text>${text(560, 830, 'IM DEZEMBER', { gross: 54, anker: 'middle', farbe: '#5b544c' })}`)}
${Z.figurD('macherin', { x: 880, y: 1440, s: 0.72, pose: 'hoch', blick: -1, mund: 'lachen', brauen: 'hoch' })}`,
        anim: [
          { id: 'q1', typ: 'pop', bei: '30' },
          { id: 'q2', typ: 'pop', bei: 'fünf' },
          { id: 'q3', typ: 'pop', bei: '2.700', ton: 'kasse' },
        ],
        toene: [{ name: 'jubel', bei: 'Glückwunsch' }],
      },
      {
        kapitel: 'DEUTSCHLAND-CHECK', preis: '≈130 €/MONAT', preisBei: 'grob',
        text: 'Moment. *Deutschland-Check*. Nur *ein Monat* im Jahr. Minus *Leiter*, *Versicherung*, *Steuern*. Bleiben grob *130 Euro* im Monat.',
        bild: () => `<rect width="1080" height="1450" fill="#f3ead9"/>
${Z.blockD(90, 230, 900, 1060, { zeilen: 12, abstand: 80, oben: 120 })}
${text(220, 330, '2.700 € im Dezember', { gross: 52, farbe: '#9a938a' })}
${z('c1', `${Z.etikett(760, 420, 'NUR 1 MONAT IM JAHR', { gross: 30, farbe: '#9fd3f0' })}`)}
${z('c2', `${text(220, 540, '− 300 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 522, 'LEITER + PRÜFER', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c3', `${text(220, 620, '− 150 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 602, 'VERSICHERUNG', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c4', `${text(220, 700, '− 675 €', { gross: 56, farbe: '#e23d4d' })}${Z.etikett(720, 682, 'STEUERN', { gross: 28, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('c5', `<line x1="210" y1="750" x2="960" y2="750" stroke="${K}" stroke-width="8"/>${text(220, 830, '= 1.575 € im Jahr', { gross: 50 })}<text x="560" y="1010" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">≈ 130 €</text>${text(560, 1080, 'IM MONAT, ÜBERS JAHR', { gross: 40, anker: 'middle', farbe: '#5b544c' })}${text(560, 1150, 'GROB GESCHÄTZT · KEINE STEUERBERATUNG', { gross: 26, anker: 'middle', farbe: '#9a938a', gewicht: 800 })}`)}
${Z.deutschlandband(540, 120, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
        anim: [
          { id: 'c1', typ: 'pop', bei: 'Monat', ton: 'kritzel' },
          { id: 'c2', typ: 'pop', bei: 'Leiter', ton: 'kritzel' },
          { id: 'c3', typ: 'pop', bei: 'Versicherung', ton: 'kritzel' },
          { id: 'c4', typ: 'pop', bei: 'Steuern', ton: 'kritzel' },
          { id: 'c5', typ: 'pop', bei: 'grob', ton: 'fehler' },
        ],
        toene: [{ name: 'scratch', bei: 'Moment' }],
      },
      {
        kapitel: 'DAS URTEIL', preis: '+40 € +20 €', preisBei: 'Abhängen',
        text: 'Mein Urteil: *Geht so*. Und der *Trick*? Im *Januar* zahlen alle *nochmal*. Fürs *Abhängen* und fürs *Einlagern*. Nächsten Advent kommen alle von *allein* wieder.',
        bild: () => `${strasse({ schnee: true, lichter: dachLichter({ an: false }) })}
${Z.leiterD(250, 1090, 700, { rot: 4 })}${Z.figurD('macherin', { x: 222, y: 840, s: 0.62, pose: 'hoch', blick: 1, mund: 'lachen', brauen: 'hoch' })}
${Z.kalenderD(860, 300, { titel: 'JANUAR', s: 0.85, rot: 6, id: 'kal12', versteckt: true })}
${Z.etikett(760, 520, '+40 € ABHÄNGEN', { gross: 40, id: 'e12a', versteckt: true, farbe: '#5fd068' })}
${Z.etikett(760, 620, '+20 € EINLAGERN', { gross: 40, id: 'e12b', versteckt: true, farbe: '#5fd068' })}
${Z.stempel(540, 230, 'GEHT SO', { id: 'st12', versteckt: true, gross: 110, farbe: '#e0a21a' })}
${z('garage', `<rect width="1080" height="1450" fill="#c9c2b6"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="0" y1="${i * 200}" x2="1080" y2="${i * 200}" stroke="#b5ad9f" stroke-width="4"/>`).join('')}
<rect x="60" y="400" width="960" height="20" fill="#8a5a3a" stroke="${K}" stroke-width="4"/><rect x="60" y="700" width="960" height="20" fill="#8a5a3a" stroke="${K}" stroke-width="4"/>
${['BECKER', 'WOLF', 'BÄCKEREI', 'AUTOHAUS'].map((t, i) => Z.kisteD(180 + i * 240, 400, 0.95, t)).join('')}${['MÜLLER', 'SCHMIDT', 'NR. 12', 'NR. 7'].map((t, i) => Z.kisteD(180 + i * 240, 700, 0.95, t)).join('')}
${Z.etikett(540, 120, 'DEINE GARAGE', { gross: 54 })}`)}
${z('zettel', `<g transform="translate(0 -200)"><g transform="rotate(-3 540 1120)"><rect x="150" y="960" width="780" height="330" rx="14" fill="#fffdf6" stroke="${K}" stroke-width="8"/><rect x="150" y="960" width="780" height="70" rx="14" fill="#ffc83d" stroke="${K}" stroke-width="8"/>${text(540, 1010, 'SPICKZETTEL', { gross: 40, anker: 'middle' })}${text(200, 1095, 'Aufhängen', { gross: 44 })}${text(880, 1095, '40 €', { gross: 44, anker: 'end', farbe: '#1f9d55' })}${text(200, 1160, 'Abhängen', { gross: 44 })}${text(880, 1160, '40 €', { gross: 44, anker: 'end', farbe: '#1f9d55' })}${text(200, 1225, 'Einlagern', { gross: 44 })}${text(880, 1225, '20 €', { gross: 44, anker: 'end', farbe: '#1f9d55' })}</g>${Z.etikett(540, 1350, 'SPEICHERN FÜR NOVEMBER', { gross: 40, farbe: '#e23d4d', schrift: '#fff', rot: -3 })}</g>`)}`,
        anim: [
          { id: 'st12', typ: 'pop', bei: 'Geht', ton: 'stempel' },
          { id: 'st12', typ: 'weg', bei: 'Januar' },
          { id: 'kal12', typ: 'pop', bei: 'Januar' },
          { id: 'e12a', typ: 'pop', bei: 'Abhängen', ton: 'kasse' },
          { id: 'e12b', typ: 'pop', bei: 'Einlagern', ton: 'kasse' },
          { id: 'garage', typ: 'zeige', bei: 'Advent', ton: 'whoosh' },
          { id: 'zettel', typ: 'pop', bei: 'Advent', ton: 'ding' },
        ],
      },
      {
        kapitel: 'DEINE MEINUNG',
        text: 'Würdest du für *40 Euro* auf die *Leiter*? *Ja* oder *Nein*, ein Wort reicht. Und denk dran:',
        zoomPunkt: [400, 600], zoom: 1.06,
        bild: () => schluss(`<g id="ende13">${Z.stempel(800, 250, 'GEHT SO', { gross: 70, farbe: '#e0a21a', rot: 8 })}
${Z.etikett(820, 470, '40 €', { gross: 70, id: 'e13', versteckt: true, farbe: '#ffc83d' })}
${Z.blase(620, 720, 'JA ODER NEIN?', { gross: 56, id: 'b13', versteckt: true })}
${z('s13', `<g transform="rotate(-2 690 1000)"><rect x="370" y="910" width="660" height="170" rx="30" fill="#ffc83d" stroke="${K}" stroke-width="8"/>${text(700, 985, 'SCHICK DAS DEM NACHBARN', { gross: 42, anker: 'middle' })}${text(700, 1045, 'MIT DER WACKELIGEN LEITER', { gross: 42, anker: 'middle' })}</g>`)}</g>
${Z.kalenderD(880, 300, { titel: 'JANUAR', stempel: '?', s: 0.85, rot: 6, id: 'kal13', versteckt: true })}`),
        anim: [
          { id: 'e13', typ: 'pop', bei: '40', ton: 'kasse' },
          { id: 'b13', typ: 'pop', bei: 'Ja' },
          { id: 's13', typ: 'pop', bei: 'Wort', ton: 'handy' },
          { id: 'ende13', typ: 'weg', bei: 'denk' },
          { id: 'e13', typ: 'weg', bei: 'denk', ton: false },
          { id: 'b13', typ: 'weg', bei: 'denk', ton: false },
          { id: 's13', typ: 'weg', bei: 'denk', ton: false },
          { id: 'kal13', typ: 'zeige', bei: 'denk', ton: 'whoosh' },
        ],
      },
    ],
  };
};
