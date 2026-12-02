// Video: Poolreinigung, Fassung 3 (Stil-Stufe 2: Detailstil nach dem Rasenmäher-Video).
// Bauen: node <skill>/scripts/build.mjs <dieser Ordner>
export default (Z) => {
  const { K, AKZENT } = Z;
  const text = (x, y, t, { gross = 64, farbe = K, anker = 'start', gewicht = 900, id, versteckt } = {}) =>
    `<text ${id ? `id="${id}"` : ''} ${versteckt ? 'style="visibility:hidden"' : ''} x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const nachtRasen = { hell: '#4f7d52', dunkel: '#467349' };
  const garten = ({ nacht = false, horizont = 520, haus = true, seed = 4 } = {}) =>
    `${Z.himmelD(horizont + 10, { nacht })}${nacht ? Z.mondD(150, 130) : `${Z.sonneD(940, 120, 58)}${Z.wolkeD(170, 110, 0.8)}${Z.wolkeD(620, 70, 0.6)}`}
${Z.rasen(horizont, 1450, { r: Z.zufall(seed), dicht: nacht ? 0 : 26, ...(nacht ? nachtRasen : {}) })}
${haus ? Z.hausD(560, horizont + 30, { breite: 520, hoehe: 250, nacht }) : ''}`;
  const blumen = (n, y0, y1, seed = 21) => {
    const r = Z.zufall(seed); let s = '';
    for (let i = 0; i < n; i++) s += Z.loewenzahn(Math.round(40 + r() * 1000), Math.round(y0 + r() * (y1 - y0)), 0.8);
    return s;
  };
  // Hook-Einstellung: Pool ganz nah, Macherin schaut über die Hecke
  const ueberHecke = ({ wasser = 'gruen', randAlgen = false, frosch = true, mund = 'oh', brauen = 'hoch', fid } = {}) =>
    `${Z.terrasse(0, 210)}${Z.rasen(210, 1450, { dicht: 30 })}
${Z.zwergD(960, 200, 0.5)}
${Z.poolD(80, 270, 920, 660, { wasser, laub: 7, randAlgen })}
${frosch ? `${Z.matratzeD(570, 640, 1.3)}${Z.froschD(560, 560, 1.15, { id: fid })}${Z.fliegeD(420, 400, 1.2)}${Z.fliegeD(720, 380, 1, false)}${Z.fliegeD(380, 470, 0.9, false)}` : ''}
${blumen(4, 990, 1040)}
${Z.figurD('macherin', { x: 220, y: 1630, s: 1.05, blick: 1, mund, brauen, nurOben: true })}
${Z.hecke2(1090)}
${Z.handProp(140, 1012, undefined, { rot: 0, s: 1.1 })}${Z.handProp(310, 1012, undefined, { rot: 0, s: 1.1, spiegel: true })}`;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;

  return {
    // Vorschaubild: node <skill>/scripts/titelbild.mjs <dieser Ordner>
    titelbild: {
      zeile1: 'Grüne Pools putzen',
      zeile2: '12.000 € im Monat?',
      strich: '12.000 €',
      gross1: 98, gross2: 100,
      bild: () => `${Z.terrasse(0, 150)}${Z.rasen(150, 1320, { dicht: 30 })}
${Z.zwergD(985, 190, 0.5)}
${Z.poolD(80, 220, 920, 540, { wasser: 'gruen', laub: 6, randAlgen: true, r: Z.zufall(23) })}
${Z.matratzeD(770, 560, 1.15)}${Z.froschD(770, 474, 1.15)}
${Z.fliegeD(600, 330, 1.3)}${Z.fliegeD(920, 300, 1.1, false)}${Z.fliegeD(560, 440, 1, false)}
${Z.figurD('macherin', { x: 280, y: 1600, s: 1.45, pose: [[10, 8], [128, 0]], blick: 0, mund: 'lachen', brauen: 'hoch', nurOben: true })}
<g transform="translate(0 -130)">${Z.hecke2(1090)}</g>
${Z.deutschlandband(590, 1010, 'DEUTSCHLAND-CHECK', { w: 860 })}`,
    },
    szenen: [
      {
        kapitel: 'DER FROSCH', preis: '–',
        text: '*Du* schaust über die Hecke in den *Pool* deines Nachbarn. *Grün* wie Erbsensuppe. Auf der Luftmatratze sitzt ein *Frosch*.',
        zoomPunkt: [560, 700], zoom: 1.07,
        bild: () => `${ueberHecke({ fid: 'f1' })}
${Z.zeiger(250, 380, 'ALGEN', 330, 520, { id: 'z1', versteckt: true })}`,
        toene: [{ name: 'fliegen', bei: 'schaust' }],
        anim: [{ id: 'z1', typ: 'pop', bei: 'Grün', ton: 'matsch' }, { id: 'f1', typ: 'wackel', bei: 'Frosch', dauer: 0.7, grad: 6, ton: 'quaken' }],
      },
      {
        kapitel: 'DER DEAL', preis: '20 €', preisBei: '20',
        text: '„*20 Euro*, wenn du das wegmachst“, sagt er.',
        bild: () => `${garten({ horizont: 420 })}
${Z.poolD(170, 560, 740, 230, { wasser: 'gruen', laub: 3 })}${Z.matratzeD(640, 680, 0.55)}${Z.froschD(636, 646, 0.45)}
${Z.figurD('nachbar', { x: 290, y: 1430, s: 0.86, pose: 'zeigt', blick: 1, mund: 'flach', brauen: 'hoch' })}
${Z.figurD('macherin', { x: 800, y: 1430, s: 0.86, pose: 'hueften', blick: -1, mund: 'lachen', brauen: 'hoch' })}
${blumen(3, 1380, 1420, 5)}
${Z.geldscheinD(545, 930, '20 €', { id: 'g2', versteckt: true, rot: -10, s: 1.05 })}`,
        anim: [{ id: 'g2', typ: 'pop', bei: '„20', ton: 'kasse' }],
      },
      {
        kapitel: 'DER KESCHER',
        text: 'Am Samstag fischst du *Laub* raus, eine *Badeente* und einen *Flip-Flop*. Den *Frosch* setzt du über die Hecke.',
        bild: () => `${Z.terrasse(0, 120)}${Z.rasen(120, 1450, { dicht: 30, r: Z.zufall(12) })}
${Z.poolD(70, 170, 940, 560, { wasser: 'gruen', laub: 9, r: Z.zufall(14) })}
${Z.gruppe(Z.froschD(0, 0, 0.75), { x: 860, y: 140, id: 'f3' })}
${Z.kescherD(470, 560, 1.15, 22)}
${Z.figurD('macherin', { x: 170, y: 1640, s: 1.0, pose: 'halten', blick: 1, mund: 'laecheln', nurOben: true })}
${Z.gruppe(`${Z.blattD(0, 0, 20)}${Z.blattD(40, 14, -30, '#b9712a')}${Z.blattD(-30, 24, 70)}${Z.blattD(18, 36, 120, '#c9a23a')}`, { x: 520, y: 1000, id: 'i3a', versteckt: true })}
${Z.zeiger(520, 880, 'LAUB', 520, 980, { id: 'e3a', versteckt: true, gross: 32 })}
${Z.gruppe(Z.enteD(0, 0, 1), { x: 740, y: 1150, id: 'i3b', versteckt: true })}
${Z.zeiger(740, 960, 'BADEENTE', 720, 1060, { id: 'e3b', versteckt: true, gross: 32 })}
${Z.gruppe(Z.flipflopD(0, 0, 0.9, 25), { x: 940, y: 1020, id: 'i3c', versteckt: true })}
${Z.zeiger(880, 830, 'FLIP-FLOP', 930, 930, { id: 'e3c', versteckt: true, gross: 32 })}`,
        toene: [{ name: 'platsch', bei: 'fischst' }],
        anim: [
          { id: 'i3a', typ: 'pop', bei: 'Laub' }, { id: 'e3a', typ: 'pop', bei: 'Laub', ton: false },
          { id: 'i3b', typ: 'pop', bei: 'Badeente', ton: 'quietsch' }, { id: 'e3b', typ: 'pop', bei: 'Badeente', ton: false },
          { id: 'i3c', typ: 'pop', bei: 'Flip-Flop' }, { id: 'e3c', typ: 'pop', bei: 'Flip-Flop', ton: false },
          { id: 'f3', typ: 'flug', bei: 'Frosch', x: 320, y: -300, hoehe: 200, dauer: 0.9, ton: 'quaken' },
        ],
      },
      {
        kapitel: 'DREI TAGE',
        text: 'Drei Tage *Chlor*, dann ist das Wasser *blau*.',
        zoomPunkt: [540, 460],
        bild: () => `${Z.terrasse(0, 120)}${Z.rasen(120, 1450, { dicht: 30, r: Z.zufall(16) })}
${Z.poolD(80, 170, 920, 560, { wasser: 'gruen', laub: 5, r: Z.zufall(17) })}
${Z.gruppe(Z.poolD(0, 0, 920, 560, { wasser: 'blau', laub: 0, r: Z.zufall(18) }), { x: 80, y: 170, id: 'p4', versteckt: true })}
${Z.gruppe(Z.eimerD(0, 0, 'CHLOR', 1.15), { x: 180, y: 1290, id: 'c4', versteckt: true })}
${[1, 2, 3].map((n) => Z.kalenderD(470 + (n - 1) * 205, 1050, { titel: `TAG ${n}`, s: 0.68, rot: n === 2 ? 3 : -3, id: `k4${n}`, versteckt: true })).join('')}
${Z.knall(540, 450, 'SAUBER!', { id: 'x4', versteckt: true, farbe: '#fff', w: 460, h: 220 })}`,
        anim: [
          { id: 'k41', typ: 'pop', bei: 'Drei' }, { id: 'k42', typ: 'pop', bei: 'Tage' }, { id: 'k43', typ: 'pop', bei: 'Chlor' },
          { id: 'c4', typ: 'pop', bei: 'Chlor', ton: 'platsch' }, { id: 'p4', typ: 'blende', bei: 'blau', dauer: 0.5, ton: 'glitzer' }, { id: 'x4', typ: 'pop', bei: 'blau', ton: 'ding' },
        ],
      },
      {
        kapitel: 'DIE GRUPPE',
        text: 'Dein Nachbar postet ein *Foto* in die *WhatsApp-Gruppe* der Straße. Am nächsten Morgen: *neun* Nachrichten.',
        zoomPunkt: [540, 560],
        bild: () => {
          const miniPool = (x, gruen) => `<g transform="translate(${x} -160)"><rect width="124" height="150" rx="10" fill="#e8dfd0" stroke="${K}" stroke-width="3.5"/><rect x="12" y="14" width="100" height="122" rx="6" fill="${gruen ? '#7fa23f' : '#4fc0ea'}" stroke="${K}" stroke-width="3"/>${gruen ? '<ellipse cx="44" cy="50" rx="24" ry="9" fill="#587f22"/><ellipse cx="76" cy="100" rx="22" ry="8" fill="#587f22"/><circle cx="70" cy="66" r="9" fill="#5cbf45" stroke="#2d2a3e" stroke-width="2"/>' : '<path d="M24 50 q14 -9 28 0 q14 9 28 0 M30 96 q14 -9 28 0 q14 9 28 0" stroke="#e8fbff" stroke-width="5" fill="none" stroke-linecap="round"/>'}</g>`;
          const blase = (id, y, wer, farbe, inhalt, rechts = false) => z(id, `<g transform="translate(${rechts ? -10 : -170} ${y})"><rect width="180" height="0" /><rect width="${rechts ? 190 : 330}" height="84" rx="14" fill="${rechts ? '#dcf8c6' : '#fff'}" stroke="${K}" stroke-width="3"/>${text(16, 30, wer, { gross: 20, farbe })}${text(16, 66, inhalt, { gross: 24, gewicht: 800 })}</g>`);
          const chat = `<rect x="-186" y="-374" width="372" height="120" fill="#1f9d6b"/><circle cx="-130" cy="-300" r="30" fill="#9fd3f0" stroke="#fff" stroke-width="3"/>${text(-86, -306, 'AMSELWEG 1–20', { gross: 26, farbe: '#fff' })}${text(-86, -276, '23 Mitglieder', { gross: 18, farbe: '#d6f5e7', gewicht: 700 })}
<rect x="-186" y="-254" width="372" height="640" fill="#ece5dc"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${-150 + i * 64}" cy="${-200 + (i % 2) * 300}" r="18" fill="#e2d8cb"/>`).join('')}
${z('vn5', `<g transform="translate(-170 -226)"><rect width="300" height="300" rx="16" fill="#fff" stroke="${K}" stroke-width="3.5"/>${text(16, 34, 'Nachbar Klaus', { gross: 22, farbe: '#1f9d6b' })}<g transform="translate(-6 210)">${miniPool(22, true)}${miniPool(156, false)}</g>${text(40, 238, 'VORHER', { gross: 17 })}${text(170, 238, 'NACHHER', { gross: 17 })}${text(16, 278, 'Unsere Retterin! 🙌', { gross: 22, gewicht: 800 })}</g>`)}
${blase('b51', 94, 'Frau Berg', '#c0504d', 'Machst du meinen auch?')}
${blase('b52', 192, 'Herr Öz', '#7b4fd6', 'Ich auch! Was kostet das?')}
${blase('b53', 290, 'Familie Krause', '#e08a1f', 'Unser Pool ist auch grün 🐸')}`;
          let tisch = `<rect width="1080" height="1450" fill="#f4e3cc"/>`;
          for (let x = 0; x < 1080; x += 120) for (let y = 0; y < 900; y += 120) tisch += `<rect x="${x + 4}" y="${y + 4}" width="112" height="112" rx="6" fill="#f9eedd" stroke="#e6d2b6" stroke-width="3"/>`;
          tisch += `<rect y="900" width="1080" height="550" fill="#c88b55" stroke="${K}" stroke-width="5"/>`;
          for (let y = 940; y < 1450; y += 70) tisch += `<path d="M0 ${y} Q300 ${y - 14} 540 ${y} T1080 ${y}" stroke="#b37645" stroke-width="5" fill="none"/>`;
          tisch += `<g transform="translate(900 1060)"><path d="M-60 -90 L-50 40 Q0 56 50 40 L60 -90 Z" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M60 -60 C110 -60 110 10 54 10" fill="none" stroke="${K}" stroke-width="16"/><path d="M60 -60 C110 -60 110 10 54 10" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="0" cy="-90" rx="60" ry="14" fill="#6b3f22" stroke="${K}" stroke-width="4"/><path d="M-20 -120 q-10 -20 0 -40 M14 -124 q-10 -20 0 -40" stroke="#c9c2b6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-30 -40 h40" stroke="#7b4fd6" stroke-width="12"/></g>`;
          return `${tisch}
${Z.handyD(500, 640, chat, { s: 1.12, rot: -3 })}
${Z.handProp(290, 1080, undefined, { rot: 60, s: 1.4 })}${Z.handProp(720, 1060, undefined, { rot: -60, s: 1.4, spiegel: true })}
${z('n5', `<circle cx="760" cy="150" r="64" fill="#e23d4d" stroke="${K}" stroke-width="6"/>${text(760, 178, '9', { gross: 78, farbe: '#fff', anker: 'middle' })}`)}`;
        },
        anim: [
          { id: 'vn5', typ: 'pop', bei: 'Foto', ton: 'handy' }, { id: 'b51', typ: 'pop', bei: 'Morgen', ton: 'handy' }, { id: 'b52', typ: 'pop', bei: 'neun', ton: 'handy' },
          { id: 'n5', typ: 'pop', bei: 'neun', ton: false }, { id: 'b53', typ: 'pop', bei: 'Nachrichten', ton: 'handy' },
        ],
      },
      {
        kapitel: 'EINE WOCHE SPÄTER',
        text: 'Eine Woche später schaust du nochmal rüber. Der Rand ist schon wieder *grün*.',
        zoomPunkt: [560, 640], zoom: 1.08,
        bild: () => `${ueberHecke({ wasser: 'blau', randAlgen: true, frosch: false, mund: 'oh', brauen: 'besorgt' })}
${Z.zeiger(720, 200, 'WIEDER GRÜN', 880, 320, { id: 'e6', versteckt: true, farbe: '#4f7a1e' })}
${Z.knall(800, 1260, '?!', { id: 'x6', versteckt: true, w: 220, h: 170, gross: 80 })}`,
        anim: [{ id: 'e6', typ: 'pop', bei: 'Rand' }, { id: 'x6', typ: 'pop', bei: 'grün', ton: 'fehler' }],
      },
      {
        kapitel: 'DIE ALGEN',
        text: 'Da verstehst du\'s. Ein Pool wird *nie fertig*. *Sonne*, *Laub* und *Algen* arbeiten *jede Woche* für dich.',
        bild: () => `${Z.himmelD(330)}${Z.wolkeD(560, 120, 0.7)}${Z.rasen(320, 1450, { dicht: 26, r: Z.zufall(22) })}
${Z.poolD(110, 480, 860, 480, { wasser: 'blau', laub: 0, r: Z.zufall(23) })}
${Z.knall(330, 170, 'NIE FERTIG', { id: 'x7', versteckt: true, farbe: AKZENT, schrift: '#fff', w: 520, h: 210, gross: 60 })}
${Z.gruppe(Z.sonneD(0, 0, 72), { x: 900, y: 150, id: 's7', versteckt: true })}
${Z.gruppe(`${Z.baumD(0, 0, 0.75, { herbst: true })}${Z.blattD(150, -60, 30)}${Z.blattD(230, 40, -40, '#b9712a')}${Z.blattD(110, 110, 80)}`, { x: 120, y: 520, id: 't7', versteckt: true })}
${Z.algenMann(380, 650, 1, { id: 'a71', versteckt: true })}${Z.algenMann(640, 820, 1.1, { id: 'a72', versteckt: true })}${Z.algenMann(840, 620, 0.9, { id: 'a73', versteckt: true })}
${Z.etikett(540, 1180, 'JEDE WOCHE ↻', { id: 'w7', versteckt: true, gross: 64, farbe: AKZENT, schrift: '#fff' })}`,
        anim: [
          { id: 'x7', typ: 'pop', bei: 'nie', ton: 'boing' }, { id: 's7', typ: 'pop', bei: 'Sonne', ton: 'glitzer' }, { id: 't7', typ: 'pop', bei: 'Laub' },
          { id: 'a71', typ: 'pop', bei: 'Algen', ton: 'matsch' }, { id: 'a72', typ: 'pop', bei: 'arbeiten', ton: 'matsch' }, { id: 'a73', typ: 'pop', bei: 'jede', ton: 'matsch' },
          { id: 'w7', typ: 'pop', bei: 'Woche', ton: 'ding' },
        ],
      },
      {
        kapitel: 'DAS ABO', preis: '35 €/WOCHE', preisBei: '35',
        text: 'Also verkaufst du ein *Abo*: *35 Euro* pro Woche.',
        bild: () => `${Z.terrasse(0, 330)}${Z.rasen(330, 1450, { dicht: 24, r: Z.zufall(31) })}
${Z.figurD('macherin', { x: 250, y: 1400, s: 1.0, pose: 'zeigt', blick: 1, mund: 'lachen', brauen: 'hoch' })}
${blumen(3, 1380, 1430, 8)}
${Z.knall(720, 170, 'ABO', { id: 'x8', versteckt: true, farbe: AKZENT, schrift: '#fff', w: 300, h: 180, gross: 72 })}
${[0, 1, 2, 3].map((i) => Z.kalenderD(640 + (i % 2) * 230, 500 + Math.floor(i / 2) * 330, { titel: `WOCHE ${i + 1}`, stempel: '35 €', s: 0.85, rot: (i % 2 ? 4 : -4), id: `k8${i}`, versteckt: true })).join('')}`,
        anim: [{ id: 'x8', typ: 'pop', bei: 'Abo' }, { id: 'k80', typ: 'pop', bei: '35', ton: 'kasse' }, { id: 'k81', typ: 'pop', bei: 'Euro' }, { id: 'k82', typ: 'pop', bei: 'pro' }, { id: 'k83', typ: 'pop', bei: 'Woche' }],
      },
      {
        kapitel: 'DIE PUMPE',
        text: 'Dann stirbt bei einer Kundin die *Pumpe*. Die Poolfirma will *1.200 Euro*.',
        bild: () => `${garten({ nacht: true, horizont: 620, seed: 41 })}
${Z.laterne(1000, 1300, 1.1)}
${Z.figurD('kundin', { x: 260, y: 1420, s: 0.92, pose: 'ratlos', blick: 1, mund: 'oh', brauen: 'besorgt', schweiss: true })}
${Z.pumpeD(730, 1300, 1.15, { kaputt: true, id: 'u9' })}
${Z.knall(760, 860, 'KAPUTT!', { id: 'x9', versteckt: true, w: 400, h: 200 })}
<g id="a9" style="visibility:hidden" transform="rotate(5 760 300)"><rect x="608" y="148" width="320" height="340" rx="12" fill="#000" opacity=".2"/><rect x="600" y="140" width="320" height="340" rx="12" fill="#fff" stroke="${K}" stroke-width="5"/><rect x="600" y="140" width="320" height="60" rx="12" fill="#2f8fd6" stroke="${K}" stroke-width="5"/>${text(760, 184, 'POOLFIRMA', { gross: 32, anker: 'middle', farbe: '#fff' })}${text(760, 250, 'ANGEBOT', { gross: 30, anker: 'middle' })}
<line x1="640" y1="285" x2="880" y2="285" stroke="#ccc" stroke-width="8"/><line x1="640" y1="320" x2="840" y2="320" stroke="#ccc" stroke-width="8"/>${text(760, 430, '1.200 €', { gross: 76, farbe: '#e23d4d', anker: 'middle' })}</g>`,
        anim: [{ id: 'x9', typ: 'pop', bei: 'Pumpe', ton: 'fehler' }, { id: 'u9', typ: 'wackel', bei: 'Pumpe', dauer: 1.2, grad: 3 }, { id: 'a9', typ: 'pop', bei: '1.200', ton: 'kasse' }],
      },
      {
        kapitel: 'DER EINBAU',
        text: 'Du baust eine neue für *400* ein. Sie zahlt dir *800*.',
        bild: () => `${garten({ horizont: 560, seed: 51 })}
${Z.figurD('macherin', { x: 220, y: 1420, s: 0.9, pose: 'halten', blick: 1, mund: 'laecheln', extraR: Z.schluessel(0.9, 0) })}
${Z.pumpeD(560, 1290, 1.0)}
${Z.zeiger(470, 960, 'PUMPE 400 €', 540, 1060, { id: 'e10', versteckt: true, gross: 34, farbe: '#2f8fd6' })}
${Z.figurD('kundin', { x: 880, y: 1420, s: 0.86, pose: 'winken', spiegel: true, mund: 'lachen', brauen: 'hoch' })}
${blumen(3, 1390, 1430, 9)}
${Z.geldscheinD(720, 700, '800 €', { id: 'g10', versteckt: true, rot: 8, s: 1.1 })}`,
        anim: [{ id: 'e10', typ: 'pop', bei: '400' }, { id: 'g10', typ: 'pop', bei: '800', ton: 'kasse' }],
      },
      {
        kapitel: 'DIE TOUR',
        text: 'Jetzt fährst du feste *Touren*. *20 Pools* am Tag, *5 Tage* die Woche, *4 Wochen*, je *35 Euro*. Minus *Chlor* und *Sprit*: *Glückwunsch*, *12.000 Euro* im Monat.',
        zoom: 1.04,
        bild: () => {
          const r = Z.zufall(61);
          let karte = '<rect width="1080" height="1450" fill="#cfe5b4"/>';
          for (let i = 0; i < 60; i++) karte += Z.grasBueschel(Math.round(r() * 1080), Math.round(r() * 1450), 0.8, '#a9cf8a');
          for (const y of [250, 600, 950]) karte += `<rect x="0" y="${y - 34}" width="1080" height="68" fill="#8e95a6" stroke="${K}" stroke-width="4"/><line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#fff" stroke-width="5" stroke-dasharray="26 22"/>`;
          for (const x of [200, 540, 880]) karte += `<rect x="${x - 34}" y="0" width="68" height="1450" fill="#8e95a6" stroke="${K}" stroke-width="4"/><line x1="${x}" y1="0" x2="${x}" y2="1450" stroke="#fff" stroke-width="5" stroke-dasharray="26 22"/>`;
          for (const y of [250, 600, 950]) for (const x of [200, 540, 880]) karte += `<rect x="${x - 34}" y="${y - 34}" width="68" height="68" fill="#8e95a6"/>`;
          const dach = ['#c8553d', '#7b4fd6', '#2f8fd6', '#e08a1f'];
          let n = 0;
          for (const [x, y] of [[90, 110], [360, 110], [710, 120], [990, 420], [370, 430], [710, 440], [90, 780], [370, 780], [710, 790], [990, 1110], [370, 1120], [710, 1130]]) {
            karte += `<rect x="${x - 66}" y="${y - 60}" width="132" height="120" rx="10" fill="#e8dfd0" stroke="${K}" stroke-width="4"/><path d="M${x - 66} ${y - 60} H${x + 66} V${y - 16} H${x - 66} Z" fill="${dach[n++ % 4]}" stroke="${K}" stroke-width="4"/><line x1="${x - 66}" y1="${y - 38}" x2="${x + 66}" y2="${y - 38}" stroke="${K}" stroke-width="2.5" opacity=".5"/>`;
            karte += `<rect x="${x - 40}" y="${y}" width="80" height="44" rx="8" fill="#4fc0ea" stroke="${K}" stroke-width="3.5"/><path d="M${x - 28} ${y + 22} q10 -7 20 0 q10 7 20 0" stroke="#e8fbff" stroke-width="4" fill="none"/>`;
          }
          for (const [x, y] of [[290, 330], [620, 330], [960, 330], [100, 520], [290, 700], [960, 700], [100, 1050], [620, 1050], [960, 860]]) karte += `<circle cx="${x}" cy="${y}" r="30" fill="#5aaa44" stroke="${K}" stroke-width="4"/><circle cx="${x - 8}" cy="${y - 8}" r="10" fill="#7cc45e"/>`;
          karte += `<path d="M200 1320 V250 H540 V600 H880 V950 H540" fill="none" stroke="${AKZENT}" stroke-width="18" stroke-dasharray="30 22" stroke-linecap="round"/>`;
          karte += `${Z.zeiger(330, 330, 'MO', 330, 250, { gross: 32, farbe: AKZENT })}${Z.zeiger(710, 690, 'DI', 710, 600, { gross: 32, farbe: AKZENT })}${Z.zeiger(710, 1040, 'MI', 710, 950, { gross: 32, farbe: AKZENT })}`;
          karte += Z.gruppe(Z.pickupD(0, 0, 0.36), { x: 200, y: 1260, id: 't11' });
          let blatt = Z.blockD(60, 60, 960, 1080);
          blatt += z('r1', text(200, 230, '20 Pools × 5 Tage', { gross: 58 }));
          blatt += z('r2', text(200, 314, '× 4 Wochen = 400 Besuche', { gross: 54 }));
          blatt += z('r3', `${text(200, 398, '× 35 €', { gross: 58 })}${text(500, 398, '= 14.000 €', { gross: 58, farbe: '#1f9d55' })}`);
          blatt += z('r5', `${text(200, 500, '− 1.200 €', { gross: 62, farbe: '#e23d4d' })}${Z.etikett(700, 480, 'CHLOR', { gross: 32, farbe: '#e23d4d', schrift: '#fff' })}`);
          blatt += z('r6', `${text(200, 584, '− 800 €', { gross: 62, farbe: '#e23d4d' })}${Z.etikett(700, 564, 'SPRIT', { gross: 32, farbe: '#e23d4d', schrift: '#fff' })}`);
          blatt += z('r7', `<line x1="190" y1="650" x2="960" y2="650" stroke="${K}" stroke-width="8"/><text x="540" y="820" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">12.000 €</text>${text(540, 900, 'IM MONAT', { gross: 44, anker: 'middle', farbe: '#5b544c' })}`);
          return `${karte}<g id="n11" style="visibility:hidden">${blatt}${Z.wimpelkette(1000)}</g>${Z.knall(540, 1060, 'GLÜCKWUNSCH!', { id: 'x11', versteckt: true, w: 620, h: 210, gross: 60 })}`;
        },
        anim: [
          { id: 't11', typ: 'schieb', bei: 'Touren', y: -1010, dauer: 1.2 },
          { id: 'n11', typ: 'pop', bei: '20', von: 0.85, ton: false }, { id: 'r1', typ: 'pop', bei: '20', von: 0.8, ton: 'kritzel' }, { id: 'r2', typ: 'pop', bei: '4', von: 0.8, ton: 'kritzel' },
          { id: 'r3', typ: 'pop', bei: '35', von: 0.8, ton: 'kritzel' }, { id: 'r5', typ: 'pop', bei: 'Chlor', von: 0.8, ton: 'kritzel' }, { id: 'r6', typ: 'pop', bei: 'Sprit', von: 0.8, ton: 'kritzel' },
          { id: 'x11', typ: 'pop', bei: 'Glückwunsch', ton: 'jubel' }, { id: 'r7', typ: 'pop', bei: '12.000', von: 0.4, ton: 'kasse' },
        ],
      },
      {
        kapitel: 'DEUTSCHLAND-CHECK',
        text: 'Moment. *Deutschland-Check*. Poolsaison ist nur von *Mai bis September*. Dann kommen *Steuern*, *Krankenkasse* und *Versicherung*. Übers Jahr bleiben grob *3.000 Euro* im Monat.',
        zoom: 1.04,
        bild: () => `<rect width="1080" height="1450" fill="#e9dccb"/>${Z.blockD(60, 220, 960, 1000, { zeilen: 11, oben: 80 })}${Z.deutschlandband(540, 110, 'DEUTSCHLAND-CHECK')}
${text(200, 370, '12.000 € im Monat', { gross: 56, farbe: '#9a938a' })}
${z('d0', `<line x1="190" y1="352" x2="720" y2="352" stroke="#e23d4d" stroke-width="10" stroke-linecap="round"/>`)}
${z('d1', `${text(200, 460, '× 5 Monate = 60.000 €', { gross: 54 })}${Z.etikett(880, 350, 'MAI–SEP', { gross: 30, farbe: '#ffd23f' })}`)}
${z('d2', `${text(200, 560, '− 11.000 €', { gross: 58, farbe: '#e23d4d' })}${Z.etikett(700, 540, 'STEUERN', { gross: 30, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('d3', `${text(200, 650, '− 12.000 €', { gross: 58, farbe: '#e23d4d' })}${Z.etikett(745, 630, 'KRANKENKASSE', { gross: 30, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('d4', `${text(200, 740, '− 300 €', { gross: 58, farbe: '#e23d4d' })}${Z.etikett(720, 720, 'VERSICHERUNG', { gross: 30, farbe: '#e23d4d', schrift: '#fff' })}`)}
${z('d5', `<line x1="190" y1="800" x2="960" y2="800" stroke="${K}" stroke-width="8"/><text x="540" y="960" text-anchor="middle" font-family="Inter" font-weight="900" font-size="140" fill="${AKZENT}" stroke="${K}" stroke-width="10" paint-order="stroke">≈ 3.000 €</text>${text(540, 1040, 'IM MONAT, ÜBERS JAHR', { gross: 40, anker: 'middle', farbe: '#5b544c' })}${text(540, 1120, 'GROB GESCHÄTZT · KEINE STEUERBERATUNG', { gross: 26, anker: 'middle', farbe: '#9a938a', gewicht: 800 })}`)}
${Z.rotstift(930, 700, 1, 30, 'p12', true)}
${Z.figurD('macherin', { x: 140, y: 1640, s: 0.62, blick: 1, mund: 'skeptisch', brauen: 'boese', nurOben: true })}`,
        anim: [
          { id: 'p12', typ: 'pop', bei: 'Moment', ton: 'scratch' }, { id: 'd0', typ: 'zeige', bei: 'Moment' },
          { id: 'd1', typ: 'pop', bei: 'Mai', von: 0.8, ton: 'kritzel' }, { id: 'd2', typ: 'pop', bei: 'Steuern', von: 0.8, ton: 'kritzel' },
          { id: 'd3', typ: 'pop', bei: 'Krankenkasse', von: 0.8, ton: 'kritzel' }, { id: 'd4', typ: 'pop', bei: 'Versicherung', von: 0.8, ton: 'kritzel' },
          { id: 'd5', typ: 'pop', bei: '3.000', von: 0.5, ton: 'ding' },
        ],
      },
      {
        kapitel: 'DAS URTEIL',
        text: 'Mein Urteil: *Geht so*. Fünf Monate *Goldgrube*, sieben Monate *Frosch*.',
        zoomPunkt: [540, 600], zoom: 1.06,
        bild: () => `<rect width="1080" height="560" fill="#b9c9da"/>${Z.hausD(560, 560, { breite: 520, hoehe: 230, farbe: '#e9ded0', schatten: '#d4c6b4', dach: '#8a8f9e', dachS: '#727786' })}<path d="M260 314 L560 168 L860 314" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/>
<rect y="560" width="1080" height="890" fill="#f4f7fa"/><path d="M0 560 H1080" stroke="${K}" stroke-width="5"/>${[[120, 700], [420, 1300], [880, 1200], [300, 620], [980, 900]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="70" ry="12" fill="#dfe7ef"/>`).join('')}
${Z.schneeD(40)}
${Z.poolWinterD(140, 680, 800, 360)}
${Z.froschD(560, 700, 1.2, { mund: 'flach' })}${Z.schalD(560, 720, 1.2)}
${Z.zwergD(990, 660, 0.55)}
${Z.figurD('macherin', { x: 200, y: 1440, s: 0.62, pose: 'hueften', blick: 1, mund: 'flach' })}
${Z.stempel(540, 300, 'GEHT SO', { id: 'st13', versteckt: true, farbe: '#e0531a', gross: 120 })}
${Z.etikett(640, 1180, '5 MONATE GOLDGRUBE', { id: 'e13a', versteckt: true, gross: 38, farbe: '#ffd23f' })}
${Z.etikett(660, 1290, '7 MONATE FROSCH', { id: 'e13b', versteckt: true, gross: 38, farbe: '#5dbb3f', schrift: '#fff' })}`,
        anim: [{ id: 'st13', typ: 'pop', bei: 'Geht', von: 2.2, ton: 'stempel' }, { id: 'e13a', typ: 'pop', bei: 'Goldgrube', ton: 'kasse' }, { id: 'e13b', typ: 'pop', bei: 'Frosch', ton: 'quaken' }],
      },
    ],
  };
};
