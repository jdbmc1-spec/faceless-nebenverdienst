// Folge 12: Nachgerechnet – Böller aus Polen (Duo). Skript: skript.md (Variante C)
// Vollbild (Vorlage: videos/kiosk/video.mjs). Szenischer Einstieg (2026-12-12), Haken bei ca. 60 %, Pointe wiederholt Bild 0.
export default (Z) => {
  const { K } = Z;
  const z = (id, inhalt) => `<g id="${id}" style="visibility:hidden">${inhalt}</g>`;
  const text = (x, y, t, { gross = 44, farbe = K, anker = 'middle', gewicht = 900 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anker}" font-family="Inter" font-weight="${gewicht}" font-size="${gross}" fill="${farbe}">${t}</text>`;
  const voll = (farbe) => `<rect width="1080" height="1920" fill="${farbe}"/>`;
  const ROT = '#e23d4d', GOLD = '#ffd23f', GRUEN = '#1f9d55', BLAU = '#2f6fb3', NACHT = '#1e2a4a';

  // Gartenzaun am Abend: dunkler Himmel, Hecke, Holzzaun bei y 1300–1580, Rasen darunter
  const garten = ({ nacht = true } = {}) => `${voll(nacht ? NACHT : '#d6ecf8')}
${nacht ? Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 197) % 1060 + 10}" cy="${620 + (i * 89) % 420}" r="${2 + (i % 3)}" fill="#fff" opacity=".7"/>`).join('') : ''}
<rect x="0" y="1060" width="1080" height="260" fill="${nacht ? '#233d2c' : '#4e9a3c'}"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${i * 100}" cy="1070" r="70" fill="${nacht ? '#233d2c' : '#4e9a3c'}"/>`).join('')}
<rect x="0" y="1580" width="1080" height="340" fill="${nacht ? '#2e4a34' : '#7cc25a'}"/>
${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 92 + 6} 1580 V1330 l36 -36 l36 36 V1580 Z" fill="${nacht ? '#8a6a4a' : '#d9a66a'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`).join('')}
<rect x="0" y="1380" width="1080" height="28" fill="${nacht ? '#755a3e' : '#c4945a'}" stroke="${K}" stroke-width="4"/><rect x="0" y="1500" width="1080" height="28" fill="${nacht ? '#755a3e' : '#c4945a'}" stroke="${K}" stroke-width="4"/>`;
  // Böller-Batterie: Karton mit Röhren oben. Ursprung = Mitte unten.
  const batterie = (x, y, s = 1, { farbe = ROT, rauch = false, rot = 0 } = {}) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-90" y="-150" width="180" height="150" rx="6" fill="${farbe}" stroke="${K}" stroke-width="6"/>
<path d="M-90 -150 L-60 -180 L120 -180 L90 -150 Z" fill="${GOLD}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M90 -150 L120 -180 L120 -30 L90 0 Z" fill="#a82a38" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<ellipse cx="${-62 + c * 40 + r * 10}" cy="${-170 + r * 9}" rx="13" ry="5" fill="${K}"/>`).join('')).join('')}
<path d="M-70 -60 l20 -40 l10 24 l16 -32 l10 30 l18 -36 l12 34" fill="none" stroke="${GOLD}" stroke-width="8" stroke-linejoin="round"/>${text(0, -16, 'BOOM', { gross: 34, farbe: '#fff' })}
${rauch ? `<circle cx="-20" cy="-230" r="34" fill="#c9ccd6" opacity=".8"/><circle cx="20" cy="-270" r="44" fill="#c9ccd6" opacity=".6"/><circle cx="-10" cy="-320" r="30" fill="#c9ccd6" opacity=".5"/>` : ''}</g>`;
  const rakete = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M0 -200 L24 -150 L24 0 L-24 0 L-24 -150 Z" fill="${ROT}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-24 -150 L0 -200 L24 -150 Z" fill="${GOLD}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
<line x1="0" y1="0" x2="0" y2="220" stroke="#c99a5e" stroke-width="8"/></g>`;
  const funken = (x, y, r = 140, farbe = GOLD) => `<g transform="translate(${x} ${y})">${Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<line x1="${(Math.cos(a) * r * 0.3).toFixed(1)}" y1="${(Math.sin(a) * r * 0.3).toFixed(1)}" x2="${(Math.cos(a) * r).toFixed(1)}" y2="${(Math.sin(a) * r).toFixed(1)}" stroke="${farbe}" stroke-width="9" stroke-linecap="round"/><circle cx="${(Math.cos(a) * r * 1.12).toFixed(1)}" cy="${(Math.sin(a) * r * 1.12).toFixed(1)}" r="7" fill="${farbe}"/>`; }).join('')}</g>`;
  const wunderkerze = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><line x1="0" y1="0" x2="0" y2="-160" stroke="#8a8f9e" stroke-width="6"/><line x1="0" y1="-60" x2="0" y2="-160" stroke="#555" stroke-width="12" stroke-linecap="round"/>
${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<line x1="0" y1="-160" x2="${(Math.cos(a) * 40).toFixed(1)}" y2="${(-160 + Math.sin(a) * 40).toFixed(1)}" stroke="${GOLD}" stroke-width="4"/>`; }).join('')}<circle cx="0" cy="-160" r="12" fill="#fff6c8"/></g>`;
  // Auto von hinten mit offenem Kofferraum voller Kartons
  const kofferraum = (x, y, s = 1, { voll: istVoll = true } = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="10" rx="380" ry="26" fill="#000" opacity=".2"/>
<path d="M-340 -40 L-330 -330 Q-320 -380 -260 -390 L260 -390 Q320 -380 330 -330 L340 -40 Z" fill="#4f86c6" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
<rect x="-280" y="-360" width="560" height="250" rx="16" fill="#1d2233" stroke="${K}" stroke-width="5"/>
${istVoll ? `${[[-200, -140], [-60, -150], [80, -140], [200, -150], [-130, -250], [10, -260], [150, -250], [-60, -350], [80, -360]].map(([bx, by], i) => batterie(bx, by + 30, 0.7, { farbe: [ROT, BLAU, ROT, '#7b4fd6'][i % 4], rot: (i % 3 - 1) * 6 })).join('')}` : ''}
<path d="M-300 -390 L-260 -640 L260 -640 L300 -390" fill="#4f86c6" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M-240 -600 L240 -600 L270 -420 L-270 -420 Z" fill="#9fd3ff" stroke="${K}" stroke-width="5" stroke-linejoin="round" opacity=".8"/>
<rect x="-360" y="-90" width="720" height="70" rx="20" fill="#3b4a6b" stroke="${K}" stroke-width="5"/><rect x="-80" y="-80" width="160" height="50" rx="6" fill="#fff" stroke="${K}" stroke-width="4"/>${text(0, -44, 'K-KR 31', { gross: 30 })}
${[-300, 300].map((rx) => `<rect x="${rx - 40}" y="-200" width="80" height="60" rx="10" fill="${ROT}" stroke="${K}" stroke-width="5"/>`).join('')}
${[-250, 250].map((rx) => `<rect x="${rx - 50}" y="-30" width="100" height="70" rx="14" fill="#1d1d24"/>`).join('')}</g>`;

  const handyHand = (inhalt, o = 'macherin') => `${Z.handyD(540, 1080, inhalt, { s: 1.15 })}${Z.armD(600, 1650, { rot: -8, s: 1.1, lang: 600, o, aermel: o === 'kumpel' ? '#f4f4f6' : null })}`;
  const kopfzeile = (t, farbe = GRUEN) => `<rect x="-186" y="-374" width="372" height="96" fill="${farbe}"/>${text(0, -312, t, { gross: 30, farbe: '#fff' })}`;
  const screen = (titel, farbe, inhalt, grund = '#fff', hinten = '#e8f1f7') => `${voll(hinten)}${handyHand(`${kopfzeile(titel, farbe)}<rect x="-186" y="-278" width="372" height="664" fill="${grund}"/>${inhalt}`)}`;
  const zeile = (y, links, rechts, { farbe = K, gross = 30 } = {}) => `${text(-160, y, links, { gross: 26, anker: 'start', gewicht: 700 })}${text(160, y, rechts, { gross, anker: 'end', farbe })}`;

  const CHECK = [['Polen-Böller F3/F4', 'c1', K], ['ohne Erlaubnis:', 'c2', K], ['Straftat (§ 40 SprengG)', 'c3', ROT], ['auch der Verkauf', 'c4', ROT]];
  const checkZeilen = (an) => CHECK.map(([t, id, f], i) => (an ? (x) => x : (x) => z(id, x))(text(0, -130 + i * 62, t, { gross: 28, farbe: f }))).join('');
  const checkHandy = (inhalt) => screen('DEUTSCHLAND-CHECK', '#2d2a3e', `${text(0, -200, '1.560 € zu zweit?', { gross: 30, farbe: '#9a938a' })}${inhalt}`);

  const krause = (x, s = 1.0, { pose = 'hoch', mund = 'lachen', extraR = '' } = {}) => Z.figurD('nachbar', { x, y: 1720, s, pose, mund, brauen: 'hoch', blick: -1, extraR });
  // Bild 0 / Schlussbild: Gartenzaun, links Kumpel und Kim, rechts Krause
  const zaunDuo = (mund = 'oh') => `${Z.figurD('kumpel', { x: 200, y: 1720, s: 0.95, pose: 'unten', mund, brauen: 'hoch', blick: 1 })}
${Z.figurD('macherin', { x: 440, y: 1720, s: 0.95, pose: 'unten', mund, brauen: 'hoch', blick: 1 })}`;

  return {
    layout: 'vollbild',
    tempo: 1.15,
    teppich: 'spannung',
    stimme: { stability: 0.38, style: 0.45 },
    titelbild: {
      zeile1: 'Böller aus Polen',
      zeile2: '1.560 € bis Silvester?',
      strich: '1.560 €',
      gross1: 80, gross2: 76,
      bild: () => `<g transform="translate(-135 -1000) scale(1.25)">${garten()}${funken(820, 800, 150, GOLD)}${funken(300, 700, 110, '#ff6fb1')}
${zaunDuo('lachen')}${krause(820, 1.0, { pose: 'halten' })}${batterie(905, 1330, 0.7, { rauch: true })}${Z.etikett(990, 1150, 'F4', { gross: 44, farbe: GOLD, rot: 8 })}
${Z.deutschlandband(540, 1650, 'DEUTSCHLAND-CHECK', { w: 860 })}</g>`,
    },
    szenen: [
      // ---------- 01 DER NACHBAR ----------
      {
        kapitel: 'DER NACHBAR', hook: true,
        text: '*Peng!* Herr *Krause* zeigt euch seinen *Polen-Böller*.',
        zoomPunkt: [700, 1200],
        toene: [{ name: 'boom', bei: 0 }],
        bild: () => `${garten()}<g id="f1">${funken(820, 760, 160, GOLD)}</g>
${zaunDuo('oh')}${krause(820, 1.0, { pose: 'halten' })}${batterie(905, 1330, 0.7, { rauch: true })}${Z.etikett(990, 1150, 'F4', { gross: 44, farbe: GOLD, rot: 8 })}`,
        anim: [{ id: 'f1', typ: 'wackel', bei: 0, dauer: 1.2, grad: 8 }],
      },
      {
        text: '„Bringt ihr mir welche mit? Ich zahl das *Dreifache*.“',
        bild: () => `${garten()}${krause(620, 1.25, { pose: 'halten', mund: 'lachen' })}
${Z.geldscheinD(820, 1120, '50 €', { rot: -10, s: 1.0 })}
${z('d2', Z.knall(380, 760, '×3', { w: 300, h: 200, gross: 96 }))}`,
        anim: [{ id: 'd2', typ: 'pop', bei: 'Dreifache', ton: 'kasse' }],
      },
      // ---------- 02 DIE FAHRT ----------
      {
        kapitel: 'DIE FAHRT', preis: '300 €', preisBei: '300',
        text: 'Du und dein *Kumpel* fahren nach *Polen*. *300 Euro* für die starken.',
        bild: () => `${voll('#d6ecf8')}<rect x="0" y="1380" width="1080" height="540" fill="#7cc25a"/><path d="M380 1920 L500 1380 L580 1380 L700 1920 Z" fill="#8a8f9e"/><path d="M540 1400 V1900" stroke="#fff" stroke-width="10" stroke-dasharray="50 40"/>
<g transform="translate(830 1380)"><rect x="-6" y="0" width="12" height="-0" /><line x1="0" y1="0" x2="0" y2="-300" stroke="#8a8f9e" stroke-width="14"/><rect x="-150" y="-520" width="300" height="200" rx="14" fill="${BLAU}" stroke="#fff" stroke-width="10"/><circle cx="0" cy="-470" r="40" fill="none" stroke="${GOLD}" stroke-width="6" stroke-dasharray="6 10"/>${text(0, -360, 'POLSKA', { gross: 50, farbe: '#fff' })}</g>
${Z.autoD(400, 1700, { s: 1.0, farbe: '#4f86c6', schatten: '#3b6aa3' })}
${z('e3', Z.etikett(300, 800, '300 € EINKAUF', { gross: 50, farbe: GOLD, rot: -5 }))}`,
        anim: [{ id: 'e3', typ: 'pop', bei: '300', ton: 'kasse' }],
      },
      {
        text: '*Rumms*. Der *Kofferraum* geht nicht mehr zu.',
        bild: () => `${voll('#c9c4bb')}<rect x="0" y="0" width="1080" height="1100" fill="#d6ecf8"/>
${kofferraum(540, 1700, 1.15)}
${Z.knall(540, 720, 'RUMMS!', { w: 480, h: 240, gross: 76, id: 'r4' })}`,
        toene: [{ name: 'boom', bei: 'Rumms' }],
        anim: [{ id: 'r4', typ: 'wackel', bei: 'Rumms', dauer: 1.0, grad: 6 }],
      },
      {
        text: '*Markier* den, mit dem du an *Silvester* übertreiben willst.',
        bild: () => `${voll('#e3eef6')}${Z.markierD({ y: 1700 })}
${z('u5', `${rakete(860, 760, 0.7, 20)}${funken(900, 620, 70, GOLD)}`)}`,
        anim: [{ id: 'u5', typ: 'pop', bei: 'Silvester', ton: 'zirpen' }],
      },
      // ---------- 03 DER VERKAUF ----------
      {
        kapitel: 'DER VERKAUF',
        text: 'Herr *Krause* nimmt *zehn*. Und bestellt für seinen *Kegelverein* mit.',
        bild: () => `${garten({ nacht: false })}${krause(320, 1.05, { pose: 'halten', mund: 'lachen' })}
${z('k6a', `${[0, 1, 2].map((i) => batterie(560 + i * 50, 1640 - i * 150, 0.7, { farbe: [ROT, BLAU, '#7b4fd6'][i] })).join('')}${Z.mengeD(640, 1080, '×10', { s: 0.8 })}`)}
${z('k6b', Z.vertragD(820, 1200, 0.85, { titel: 'KEGELVEREIN', zeilen: ['×20', 'Batterien', 'Abholung 30.12.'], rot: 6 }))}`,
        anim: [{ id: 'k6a', typ: 'pop', bei: 'zehn', ton: 'kasse' }, { id: 'k6b', typ: 'pop', bei: 'Kegelverein', ton: 'kritzel' }],
      },
      {
        text: 'Euer Trick: eine *Sammelliste* für den ganzen *Verein*.',
        bild: () => `${voll('#e6e1d6')}<rect x="140" y="640" width="800" height="1000" rx="20" fill="#c99a5e" stroke="${K}" stroke-width="8"/>
${z('t7a', `${Z.vertragD(540, 1130, 1.25, { titel: 'SAMMELLISTE', zeilen: ['Kegelverein', 'Name · Batterien', 'Abholung 30.12.'], rot: -3 })}<circle cx="540" cy="760" r="18" fill="${ROT}" stroke="${K}" stroke-width="4"/>`)}
${z('t7b', Z.mengeD(820, 1560, '+20', { s: 0.8 }))}`,
        anim: [{ id: 't7a', typ: 'pop', bei: 'Sammelliste', ton: 'kritzel' }, { id: 't7b', typ: 'pop', bei: 'ganzen', ton: 'kasse' }],
      },
      {
        text: 'Weg an *einem Abend*. Der Verein will *Nachschub*.',
        bild: () => `${voll('#fff4d6')}${kofferraum(540, 1700, 1.0, { voll: false })}
${Z.balkenD(140, 820, 800, 30, 30, { text: '30 / 30' })}
${z('w8', Z.stempel(560, 1050, 'WEG', { gross: 110, farbe: GRUEN, rot: -12 }))}
${z('n8', Z.etikett(540, 1260, 'NOCHMAL 30?', { gross: 50, farbe: GOLD, rot: 4 }))}`,
        anim: [{ id: 'w8', typ: 'pop', bei: 'einem', ton: 'stempel' }, { id: 'n8', typ: 'pop', bei: 'Verein', ton: 'handy' }],
      },
      // ---------- 04 DIE RECHNUNG ----------
      {
        kapitel: 'DIE RECHNUNG', preis: '520 €', preisBei: '520',
        text: '*30 Batterien* für je *30 Euro*. Minus Einkauf und Sprit: *520 Euro*.',
        bild: () => screen('RECHNUNG', BLAU, `${text(0, -220, 'pro Fahrt', { gross: 28, gewicht: 700, farbe: '#7a746c' })}
${zeile(-150, 'Verkauf 30×30', '900 €')}
${z('r9a', zeile(-90, 'Einkauf 30×10', '− 300 €', { farbe: ROT }))}
${z('r9b', zeile(-30, 'Sprit 2×40', '− 80 €', { farbe: ROT }))}
<line x1="-160" y1="10" x2="160" y2="10" stroke="${K}" stroke-width="5"/>
${z('r9c', text(0, 110, '= 520 €', { gross: 80, farbe: GRUEN }))}`),
        anim: [{ id: 'r9a', typ: 'pop', bei: 'Einkauf', ton: 'kritzel' }, { id: 'r9b', typ: 'pop', bei: 'Sprit', ton: 'kritzel' }, { id: 'r9c', typ: 'pop', bei: '520', ton: 'kasse' }],
      },
      {
        text: 'Drei *Fahrten* bis *Silvester*: *1.560 Euro*.', preis: '1.560 €', preisBei: '1.560',
        bild: () => `${screen('RECHNUNG', BLAU, `${text(0, -220, 'bis Silvester', { gross: 28, gewicht: 700, farbe: '#7a746c' })}
${text(0, -140, '3 × 520 €', { gross: 56 })}<line x1="-150" y1="-100" x2="150" y2="-100" stroke="${K}" stroke-width="5"/>
${z('r10', `${text(0, 0, '= 1.560 €', { gross: 72, farbe: GRUEN })}${text(0, 56, 'zu zweit', { gross: 28, gewicht: 700, farbe: '#5b544c' })}`)}`)}
${z('geld10', [[150, 700, -20], [930, 680, 15], [140, 1450, 10], [920, 1420, -12]].map(([x, y, r]) => Z.geldscheinD(x, y, '50 €', { rot: r, s: 0.8 })).join(''))}`,
        anim: [{ id: 'r10', typ: 'pop', bei: '1.560', ton: 'kasse' }, { id: 'r10', typ: 'zeige', bei: 'Silvester', ton: 'riser' }, { id: 'geld10', typ: 'pop', bei: '1.560', ton: false }],
      },
      // ---------- 05 DER HAKEN ----------
      {
        kapitel: 'DER HAKEN',
        text: '*Deutschland-Check*: Die starken Polen-Böller sind *F3* und *F4*. Ohne *Erlaubnis*: *Straftat*. Auch der *Verkauf*.',
        bild: () => checkHandy(checkZeilen(false)),
        anim: [
          { id: 'c1', typ: 'pop', bei: 'F3', ton: 'schluessel' },
          { id: 'c2', typ: 'pop', bei: 'Erlaubnis', ton: 'boom' },
          { id: 'c3', typ: 'pop', bei: 'Straftat', ton: 'handschellen' },
          { id: 'c4', typ: 'pop', bei: 'Auch', ton: 'kritzel' },
        ],
      },
      {
        text: 'Bleiben *0 Euro*. Und bis zu *drei Jahre* Haft.', preis: '0 €', preisBei: '0',
        bild: () => `${checkHandy(`${checkZeilen(true)}<line x1="-150" y1="150" x2="150" y2="150" stroke="${K}" stroke-width="5"/>
${z('r12', `${text(0, 236, '= 0 €', { gross: 80, farbe: ROT })}${text(0, 290, 'bis 3 Jahre Haft', { gross: 28, gewicht: 800, farbe: '#5b544c' })}`)}`)}
${Z.stempel(560, 1680, 'FINGER WEG', { gross: 84, farbe: ROT, rot: -10, id: 'st12', versteckt: true })}`,
        toene: [{ name: 'zelle', bei: 'Haft' }],
        anim: [{ id: 'r12', typ: 'pop', bei: '0' }, { id: 'st12', typ: 'pop', bei: 'Und', von: 2, ton: 'stempel' }],
      },
      // ---------- 06 SILVESTER ----------
      {
        kapitel: 'SILVESTER',
        text: 'Herr *Krause* kriegt sein Geld *zurück*. Der *Kegelverein* auch.',
        bild: () => `${screen('ÜBERWEISUNGEN', BLAU, Array.from({ length: 7 }, (_, i) => `<rect x="-170" y="${-262 + i * 86}" width="340" height="74" rx="10" fill="${i % 2 ? '#f4f6fa' : '#fff'}"/>
${text(-150, -216 + i * 86, ['an Krause', 'an Kegelverein', 'an Kegelverein', 'an Kegelverein', 'an Krause', 'an Kegelverein', 'an Kegelverein'][i], { gross: 26, gewicht: 700, anker: 'start' })}${text(150, -216 + i * 86, ['− 300 €', '− 30 €', '− 30 €', '− 30 €', '− 30 €', '− 30 €', '− 30 €'][i], { gross: 28, anker: 'end', farbe: ROT })}`).join(''))}
${z('m13', Z.mengeD(870, 1320, '×30', { s: 0.75, farbe: '#ff8a8a' }))}`,
        anim: [{ id: 'm13', typ: 'pop', bei: 'Kegelverein', ton: 'fehler' }],
      },
      {
        text: '*Mitternacht*. *Peng!* Bei *Krause*. Ihr zwei: eine *Wunderkerze*.',
        zoom: 1.05,
        bild: () => `${garten()}
${z('f14', `${funken(820, 760, 170, GOLD)}${funken(620, 640, 110, '#ff6fb1')}${funken(960, 600, 90, '#7dd3ff')}`)}
${krause(820, 1.0, { pose: 'hoch', mund: 'lachen' })}
${Z.figurD('kumpel', { x: 200, y: 1720, s: 0.95, pose: 'halten', mund: 'skeptisch', blick: 1 })}
${Z.figurD('macherin', { x: 440, y: 1720, s: 0.95, pose: 'unten', mund: 'flach', blick: 1 })}
${z('w14', wunderkerze(290, 1260, 1.3, 10))}`,
        anim: [{ id: 'f14', typ: 'pop', bei: 'Peng!', ton: 'boom' }, { id: 'w14', typ: 'pop', bei: 'Wunderkerze', ton: 'glitzer' }],
      },
    ],
  };
};
