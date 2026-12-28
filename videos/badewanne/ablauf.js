// Ablauf: Sprechtext, Schnitte (Zeile, Wort) und Geräusche. Alle Zeiten hängen an Wörtern, mit Stimme rutschen sie von selbst mit.
import { woerter } from '../../skill/lib/knete/zeit.js';
export const TEXT = [
  'Dein Kumpel vermietet eure Badewanne. Vierhundert Euro warm.',
  'Sechzig Leute stehen Schlange. Und einer wohnt schon heimlich hier.',
  'Der Balkon: dreihundert Euro. Frischluft inklusive.',
  'Der Kleiderschrank: zweihundertfünfzig. Möbliert.',
  'Unterm Esstisch wohnt ein Student. Krümel gratis.',
  'Macht zwölfhundert Euro im Monat. Die Hälfte kriegst du.',
  'Aber auf dem Konto landen zweitausend.',
  '„Wofür sind die achthundert?“ Dein Kumpel pfeift.',
  'Im Bad steht eine Zahnbürste zu viel. Darauf steht: Krause.',
  'Dein Kumpel kennt keinen Krause.',
  'Du suchst in der Waschmaschine: nur Socken.',
  'Deutschland-Check: Wohnungsnot ausgenutzt, über zwanzig Prozent zu teuer? Bis fünfzigtausend Euro.',
  'Alle raus. Nur Krause fehlt.',
  'Mittags liegt er in deinem Bett. Für achthundert Euro.',
  '„Für dich ist noch die Badewanne frei.“',
  'Flop. Markier den, der dein Bett vermietet.',
];
// Wortzeiten aus stimme/woerter.json: [Anfang, Ende]; null = stumme Fassung
export const STIMME = [[0, 0.24], [0.24, 0.64], [0.64, 1.04], [1.04, 1.28], [1.28, 1.92], [2.08, 2.64], [2.64, 2.88], [2.96, 3.36], [3.52, 3.92], [3.92, 4.24], [4.24, 4.56], [4.56, 5.12], [5.2, 5.44], [5.52, 5.76], [5.76, 6.08], [6.08, 6.32], [6.32, 6.72], [6.72, 6.96], [7.04, 7.2], [7.2, 7.68], [7.84, 8.32], [8.32, 8.56], [8.64, 9.28], [9.28, 9.84], [9.92, 10], [10, 10.8], [10.8, 11.68], [11.76, 12.56], [12.56, 12.72], [12.72, 13.2], [13.2, 13.44], [13.44, 13.52], [13.52, 13.92], [13.92, 14.48], [14.48, 15.04], [15.12, 15.36], [15.36, 15.92], [15.92, 16.16], [16.16, 16.32], [16.32, 16.64], [16.64, 16.8], [16.8, 17.12], [17.12, 17.44], [17.44, 17.68], [17.68, 17.84], [17.84, 17.92], [17.92, 18.08], [18.08, 18.56], [18.56, 18.88], [18.88, 19.52], [19.6, 19.92], [19.92, 20.08], [20.08, 20.24], [20.24, 20.72], [20.8, 21.04], [21.04, 21.44], [21.44, 22], [22, 22.16], [22.16, 22.48], [22.48, 22.64], [22.64, 22.8], [22.8, 23.6], [23.6, 23.76], [23.76, 24], [24.08, 24.4], [24.4, 24.64], [24.64, 25.2], [25.36, 25.6], [25.6, 26], [26, 26.24], [26.24, 26.48], [26.48, 27.04], [27.12, 27.2], [27.2, 27.44], [27.44, 27.6], [27.6, 27.68], [27.68, 28.4], [28.4, 28.56], [28.56, 29.12], [29.12, 30], [30.08, 30.72], [30.72, 31.28], [31.28, 31.52], [31.52, 31.86], [31.86, 32], [32.24, 32.4], [32.4, 32.8], [32.88, 33.12], [33.12, 34], [34, 34.24], [34.4, 34.72], [34.72, 35.04], [35.12, 35.36], [35.36, 35.84], [35.84, 36.32], [36.48, 37.04], [37.04, 37.28], [37.28, 37.44], [37.44, 37.6], [37.6, 38], [38, 38.4], [38.4, 38.64], [38.64, 39.28], [39.28, 39.52], [39.68, 39.84], [39.84, 40.08], [40.08, 40.24], [40.24, 40.4], [40.4, 40.48], [40.48, 41.12], [41.12, 41.44], [41.44, 41.92], [41.92, 42.4], [42.4, 42.64], [42.64, 42.88], [42.88, 43.12], [43.12, 43.36], [43.36, 44]].map(([t0, t1]) => ({ t0, t1 }));
const Z = woerter(TEXT, STIMME), PAUSE = 0.45; // Stille vor der Auflösung: ohne Stimme hier, mit Stimme muss sie in der Aufnahme sein
if (!STIMME) { Z.alle.forEach((x) => x.r >= 13 && (x.ab += PAUSE)); Z.ende += PAUSE; }
export const WORT = Z.alle, DAUER = Math.round(Z.ende * 30) / 30, ab = Z.ab;
// [Name, Zeile, Wort, wischen?, Geräusche: [Name, Sekunde ab Schnitt, Lautstärke]]
export const SCHNITTE = [
  ['schild', 0, 0, 0, [['stempel', 0.16, 0.7], ['boing', 0.2, 0.5], ['quietsch', 0.62, 0.3]]],
  ['mieter', 0, 4, 0, [['whoosh', 0, 0.25], ['pop', 0.3, 0.4]]],
  ['warm', 0, 5, 0, [['quietsch', 0.05, 0.3], ['hochdruck', 0.2, 0.25], ['ding', 0.3, 0.35]]],
  ['schlange', 1, 0, 1, [['klingel', 0, 0.4], ['matsch', 0.6, 0.2], ['jubel', 0.35, 0.18]]],
  ['finger', 1, 4, 0, [['pop', 0.12, 0.45], ['pop', 0.4, 0.45], ['scratch', 0.75, 0.3]]],
  ['schatten', 1, 7, 0, [['boom', 0.02, 0.4], ['zelle', 0.1, 0.2]]],
  ['balkon', 2, 0, 1, [['stempel', 0.3, 0.6], ['kasse', 0.75, 0.35]]],
  ['wind', 2, 4, 0, [['hochdruck', 0, 0.35], ['pop', 0.25, 0.4]]],
  ['schrank', 3, 0, 1, [['deckel', 0, 0.4], ['kasse', 0.6, 0.3]]],
  ['buegel', 3, 2, 0, [['ding', 0.22, 0.4]]],
  ['tischdecke', 4, 0, 0, [['whoosh', 0.05, 0.4], ['kasse', 0.8, 0.3]]],
  ['krume', 4, 5, 0, [['pop', 0.3, 0.6]]],
  ['geld', 5, 0, 1, [['stempel', 0.1, 0.4], ['kasse', 0.35, 0.6]]],
  ['haelfte', 5, 5, 0, [['whoosh', 0.1, 0.4], ['quietsch', 0.75, 0.2]]],
  ['konto', 6, 0, 1, [['handy', 0.02, 0.6]]],
  ['daumen', 6, 4, 0, [['quietsch', 0.15, 0.2], ['scratch', 0.42, 0.35]], 0.25],
  ['vorhalten', 7, 0, 0, [['whoosh', 0, 0.35], ['fehler', 0.5, 0.35]]],
  ['pfeift', 7, 4, 0, [['zirpen', 0.05, 0.4], ['platsch', 0.3, 0.3]]],
  ['putzen', 8, 0, 1, [['kritzel', 0.05, 0.3], ['kritzel', 0.55, 0.3]]],
  ['buerste', 8, 3, 0, [['pop', 0.35, 0.6]]],
  ['krause', 8, 7, 0, [['riser', 0, 0.12], ['boom', 0.75, 0.5]]],
  ['kopfschuetteln', 9, 0, 0, [['whoosh', 0.05, 0.3], ['whoosh', 0.35, 0.3], ['whoosh', 0.65, 0.3]]],
  ['klingelschild', 9, 3, 0, [['schluessel', 0.05, 0.35], ['pop', 0.45, 0.4]]],
  ['trommel', 10, 0, 1, [['deckel', 0.15, 0.5]]],
  ['socken', 10, 4, 0, [['whoosh', 0, 0.5], ['boing', 0.45, 0.3], ['matsch', 0.78, 0.4], ['zirpen', 1.0, 0.35]], -0.2],
  ['brief', 11, 0, 1, [['stempel', 0, 0.8], ['boom', 0.05, 0.5], ['whoosh', 0.4, 0.4]]],
  ['latte', 11, 3, 0, [['pop', 0.15, 0.4], ['pop', 0.45, 0.4], ['pop', 0.75, 0.4], ['fehler', 1.15, 0.45]], 0.28],
  ['stempel', 11, 8, 0, [['whoosh', 0.08, 0.4], ['stempel', 0.36, 0.9], ['boom', 0.36, 0.5]]],
  ['auszug', 12, 0, 1, [['matsch', 0.05, 0.2], ['matsch', 0.3, 0.2]]],
  ['leer', 12, 2, 0, [['quietsch', 0.2, 0.12], ['quietsch', 0.8, 0.12]]],
  ['bett', 13, 0, 0, [['whoosh', 0.46, 0.55], ['boing', 0.64, 0.55], ['scratch', 0.74, 0.35]], PAUSE],
  ['winken', 13, 3, 0, [['whoosh', 0, 0.35], ['pop', 0.1, 0.3], ['schluessel', 0.45, 0.25]]],
  ['achthundert', 13, 6, 0, [['kasse', 0.15, 0.5]]],
  ['tuer', 14, 0, 1, [['quietsch', 0.45, 0.45], ['schluessel', 0.1, 0.35]]],
  ['wanne', 14, 4, 0, [['platsch', 0.05, 0.4], ['whoosh', 0.35, 0.3], ['platsch', 0.72, 0.6], ['quietsch', 0.8, 0.3]]],
  ['flop', 15, 0, 0, [['stempel', 0.12, 0.9], ['platsch', 0.18, 0.4]]],
  ['nochmal', 15, 2, 0, [['whoosh', 0.1, 0.3], ['stempel', 0.62, 0.6], ['boing', 0.66, 0.35]]],
].map(([name, z, w, wisch, ton, vor = 0]) => ({ name, von: ab(z, w) - vor, wisch: !!wisch, ton }));
SCHNITTE.forEach((s, i) => (s.bis = SCHNITTE[i + 1]?.von ?? DAUER));
// [Klang, von, bis, Lautstärke]: heiter, Spannung ab Deutschland-Check, heiter ab der Auflösung
const w = (n) => SCHNITTE.find((s) => s.name === n).von;
export const MUSIK = [['teppich', 0, w('brief'), STIMME ? 0.12 : 0.24], ['spannung', w('brief'), w('bett'), STIMME ? 0.12 : 0.24], ['teppich', w('winken'), DAUER, STIMME ? 0.12 : 0.24]];
