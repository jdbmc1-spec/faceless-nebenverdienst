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
  'Du suchst hinterm Sofa: nur Chips. In der Waschmaschine: nur Socken.',
  'Deutschland-Check: Wer Wohnungsnot ausnutzt und über zwanzig Prozent zu viel nimmt, riskiert fünfzigtausend Euro.',
  'Alle raus. Nur Krause findest du nicht.',
  'Abends liegt er in deinem Bett. Für achthundert Euro.',
  '„Für dich ist noch die Badewanne frei.“',
  'Flop. Markier den, der sowas bringt.',
];
export const STIMME = null; // mit Stimme: Wortzeiten aus stimme/woerter.json hier eintragen
const Z = woerter(TEXT, STIMME); export const WORT = Z.alle, DAUER = Math.round(Z.ende * 30) / 30, ab = Z.ab;
// [Name, Zeile, Wort, wischen?, Geräusche: [Name, Sekunde ab Schnitt, Lautstärke]]
export const SCHNITTE = [
  ['schild', 0, 0, 0, [['stempel', 0.16, 0.7], ['boing', 0.2, 0.5], ['quietsch', 0.62, 0.3]]],
  ['mieter', 0, 3, 0, [['whoosh', 0, 0.25], ['pop', 0.3, 0.4]]],
  ['warm', 0, 5, 0, [['quietsch', 0.05, 0.3], ['hochdruck', 0.2, 0.25], ['ding', 0.3, 0.35]]],
  ['schlange', 1, 0, 1, [['klingel', 0, 0.4], ['matsch', 0.6, 0.2], ['jubel', 0.35, 0.18]]],
  ['finger', 1, 4, 1, [['pop', 0.12, 0.45], ['pop', 0.4, 0.45], ['scratch', 0.75, 0.3]]],
  ['schatten', 1, 7, 0, [['boom', 0.02, 0.4], ['zelle', 0.1, 0.2]]],
  ['balkon', 2, 0, 1, [['stempel', 0.3, 0.6], ['kasse', 0.75, 0.35]]],
  ['wind', 2, 4, 0, [['hochdruck', 0, 0.35], ['pop', 0.25, 0.4]]],
  ['schrank', 3, 0, 1, [['deckel', 0, 0.4], ['kasse', 0.6, 0.3]]],
  ['buegel', 3, 2, 0, [['ding', 0.22, 0.4]]],
  ['tischdecke', 4, 0, 1, [['whoosh', 0.05, 0.4], ['kasse', 0.8, 0.3]]],
  ['krume', 4, 5, 0, [['pop', 0.3, 0.6]]],
  ['geld', 5, 0, 1, [['stempel', 0.1, 0.4], ['kasse', 0.35, 0.6]]],
  ['haelfte', 5, 5, 1, [['whoosh', 0.1, 0.4], ['quietsch', 0.75, 0.2]]],
  ['konto', 6, 0, 1, [['handy', 0.02, 0.6]]],
  ['daumen', 6, 3, 0, [['quietsch', 0.15, 0.2], ['quietsch', 0.55, 0.2], ['scratch', 0.85, 0.35]]],
  ['vorhalten', 7, 0, 1, [['whoosh', 0, 0.35], ['fehler', 0.5, 0.35]]],
  ['pfeift', 7, 4, 1, [['zirpen', 0.05, 0.4], ['platsch', 0.3, 0.3]]],
  ['putzen', 8, 0, 1, [['kritzel', 0.05, 0.3], ['kritzel', 0.55, 0.3]]],
  ['buerste', 8, 3, 0, [['pop', 0.35, 0.6]]],
  ['krause', 8, 7, 0, [['riser', 0, 0.12], ['boom', 0.75, 0.5]]],
  ['kopfschuetteln', 9, 0, 1, [['whoosh', 0.05, 0.3], ['whoosh', 0.35, 0.3], ['whoosh', 0.65, 0.3]]],
  ['klingelschild', 9, 3, 1, [['schluessel', 0.05, 0.35], ['pop', 0.45, 0.4]]],
  ['sofa', 10, 0, 1, [['sessel', 0.1, 0.5]]],
  ['chips', 10, 4, 0, [['pop', 0.08, 0.8], ['lego', 0.12, 0.25]]],
  ['trommel', 10, 6, 1, [['deckel', 0.15, 0.5]]],
  ['socken', 10, 9, 0, [['whoosh', 0, 0.5], ['matsch', 0.3, 0.35], ['boing', 0.45, 0.3]]],
  ['brief', 11, 0, 1, [['stempel', 0, 0.8], ['boom', 0.05, 0.5], ['whoosh', 0.4, 0.4]]],
  ['latte', 11, 4, 1, [['pop', 0.15, 0.4], ['pop', 0.45, 0.4], ['pop', 0.75, 0.4], ['fehler', 1.15, 0.45]]],
  ['stempel', 11, 10, 1, [['whoosh', 0.35, 0.4], ['stempel', 0.62, 0.9], ['boom', 0.62, 0.5]]],
  ['auszug', 12, 0, 1, [['matsch', 0.05, 0.2], ['matsch', 0.3, 0.2]]],
  ['leer', 12, 2, 1, [['quietsch', 0.2, 0.12], ['quietsch', 0.8, 0.12]]],
  ['bett', 13, 0, 1, [['whoosh', 0.18, 0.5], ['boing', 0.34, 0.5], ['scratch', 0.5, 0.35]]],
  ['winken', 13, 3, 0, [['pop', 0.1, 0.3], ['schluessel', 0.45, 0.25]]],
  ['achthundert', 13, 6, 1, [['kasse', 0.15, 0.5]]],
  ['tuer', 14, 0, 1, [['quietsch', 0.45, 0.45], ['schluessel', 0.1, 0.35]]],
  ['wanne', 14, 4, 1, [['platsch', 0.05, 0.6], ['quietsch', 0.5, 0.3]]],
  ['flop', 15, 0, 0, [['stempel', 0.12, 0.9], ['platsch', 0.18, 0.4]]],
  ['nochmal', 15, 2, 0, [['whoosh', 0.1, 0.3], ['stempel', 0.62, 0.6], ['boing', 0.66, 0.35]]],
].map(([name, z, w, wisch, ton]) => ({ name, von: ab(z, w), wisch: !!wisch, ton }));
SCHNITTE.forEach((s, i) => (s.bis = SCHNITTE[i + 1]?.von ?? DAUER));
// [Klang, von, bis, Lautstärke]: heiter, Spannung ab Deutschland-Check, heiter ab der Auflösung
const w = (n) => SCHNITTE.find((s) => s.name === n).von;
export const MUSIK = [['teppich', 0, w('brief'), STIMME ? 0.12 : 0.24], ['spannung', w('brief'), w('bett'), STIMME ? 0.12 : 0.24], ['teppich', w('winken'), DAUER, STIMME ? 0.12 : 0.24]];
