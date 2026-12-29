// Ablauf: Sprechtext, Schnitte (Zeile, Wort) und Geräusche. Alle Zeiten hängen an Wörtern, mit Stimme rutschen sie von selbst mit.
import { woerter } from '../../skill/lib/knete/zeit.js';
export const TEXT = [
  'Dein Kumpel verkauft getragene Socken. Du packst ein.',
  'Fünf Euro pro Stück. Kunde eins schreibt dir: „Frieren deine Füße?“',
  'Gruselig. Aber er kauft sofort zehn.',
  'Alle einzeln. Dein Kumpel sagt: „Paare sind was für Reiche.“',
  '„Da fehlt eine“, schreibt Kunde eins. Und bietet fünfzig.',
  'Fünfzig Euro für eine Socke? Dein Kumpel rennt zur Waschmaschine.',
  'Freitag: tausend Euro. Nur du hast plötzlich kalte Füße.',
  'Woher wusste Kunde eins das?',
  'Du schreibst zurück: „Wer bist du?“ Antwort: „Zieh dich warm an.“',
  'Deutschland-Check: Ab dreißig Verkäufen im Jahr meldet dich die Plattform ans Finanzamt.',
  'Dein Geburtstag. Ein Paket von Oma. Du packst aus: deine Socken.',
  'Bezahlt mit deinem Geburtstagsgeld.',
  '„Frieren deine Füße?“',
  'Flop. Markier den, der nie zwei gleiche Socken trägt.',
];
export const STIMME = null; // Wortzeiten [{ t0, t1 }], sobald die Aufnahme da ist
const Z = woerter(TEXT, STIMME), PAUSE = 0.45; // Stille vor der Auflösung: ohne Stimme hier, mit Stimme muss sie in der Aufnahme sein
if (!STIMME) { Z.alle.forEach((x) => x.r >= 10 && (x.ab += PAUSE)); Z.ende += PAUSE; }
export const WORT = Z.alle, DAUER = Math.round(Z.ende * 30) / 30, ab = Z.ab;
// [Name, Zeile, Wort, wischen?, Geräusche: [Name, Sekunde ab Schnitt, Lautstärke], Vorlauf]
export const SCHNITTE = [
  ['stand', 0, 0, 0, [['whoosh', 0, 0.35], ['whoosh', 0.4, 0.35], ['fliegen', 0.8, 0.4], ['boing', 1.25, 0.4]]],
  ['packen', 0, 5, 0, [['pop', 0.05, 0.4], ['deckel', 0.6, 0.5]]],
  ['muenzen', 1, 0, 1, [['kasse', 0.1, 0.5], ['ding', 0.55, 0.35], ['ding', 0.8, 0.3]]],
  ['nachricht', 1, 4, 0, [['handy', 0.02, 0.55]]],
  ['frieren', 1, 8, 0, [['pop', 0.02, 0.5], ['boom', 0.05, 0.35]]],
  ['fuesse', 1, 10, 0, [['zelle', 0, 0.2], ['zirpen', 0.1, 0.3]]],
  ['zucken', 2, 0, 0, [['scratch', 0.05, 0.3], ['boing', 0.45, 0.35]]],
  ['zehn', 2, 1, 1, [['pop', 0.1, 0.4], ['pop', 0.3, 0.4], ['pop', 0.5, 0.4], ['pop', 0.7, 0.4], ['kasse', 0.95, 0.5]]],
  ['einzeln', 3, 0, 0, [['whoosh', 0.05, 0.3], ['quietsch', 0.35, 0.25]]],
  ['sagt', 3, 2, 0, [['ding', 0.3, 0.45]]],
  ['paar', 3, 5, 1, [['glitzer', 0.05, 0.45], ['jubel', 0.5, 0.15]]],
  ['fehlt', 4, 0, 0, [['handy', 0, 0.55], ['boom', 0.08, 0.35]]],
  ['sucht', 4, 3, 0, [['scratch', 0.1, 0.25], ['boing', 0.6, 0.3]]],
  ['fuenfzig', 4, 6, 0, [['whoosh', 0.1, 0.4], ['kasse', 0.42, 0.55], ['platsch', 0.85, 0.4]]],
  ['kuss', 5, 0, 0, [['quietsch', 0.3, 0.25], ['pop', 0.6, 0.4], ['pop', 1.1, 0.4]]],
  ['rennt', 5, 5, 1, [['whoosh', 0.1, 0.45], ['quietsch', 0.45, 0.3]]],
  ['maschine', 5, 8, 0, [['deckel', 0, 0.5], ['whoosh', 0.15, 0.4], ['boing', 0.5, 0.3]]],
  ['glas', 6, 0, 1, [['kasse', 0.1, 0.55], ['ding', 0.4, 0.4], ['kasse', 0.7, 0.4]]],
  ['schublade', 6, 3, 0, [['whoosh', 0.05, 0.35], ['fliegen', 0.4, 0.35]]],
  ['zehen', 6, 6, 0, [['hochdruck', 0.05, 0.3], ['zirpen', 0.2, 0.3]]],
  ['woher', 7, 0, 0, [['boom', 0.02, 0.45], ['scratch', 0.35, 0.25], ['scratch', 0.8, 0.25], ['scratch', 1.25, 0.25]]],
  ['tippen', 8, 0, 0, [['kritzel', 0.1, 0.2], ['pop', 1.1, 0.4]]],
  ['antwort', 8, 6, 0, [['riser', 0, 0.12], ['handy', 0.5, 0.5], ['boom', 0.52, 0.55]]],
  ['decke', 8, 9, 0, [['whoosh', 0.12, 0.5], ['boing', 0.35, 0.3]]],
  ['dreissig', 9, 0, 1, [['stempel', 0, 0.8], ['stempel', 0.75, 0.5], ['stempel', 1.15, 0.5], ['stempel', 1.5, 0.7]]],
  ['amt', 9, 6, 0, [['whoosh', 0.05, 0.45], ['stempel', 0.75, 0.6], ['fehler', 1.1, 0.4]]],
  ['paket', 10, 0, 0, [['glitzer', 0.5, 0.35]], PAUSE],
  ['schildchen', 10, 2, 0, [['whoosh', 0.02, 0.3], ['pop', 0.5, 0.35]]],
  ['auspacken', 10, 6, 0, [['deckel', 0.2, 0.5], ['whoosh', 0.42, 0.55], ['boing', 0.6, 0.35]]],
  ['erkannt', 10, 9, 0, [['boom', 0.05, 0.45]]],
  ['karte', 11, 0, 0, [['whoosh', 0, 0.3], ['fehler', 0.55, 0.4], ['ding', 1.0, 0.3]]],
  ['oma', 12, 0, 0, [['handy', 0, 0.3], ['glitzer', 0.1, 0.35]]],
  ['flop', 13, 0, 0, [['stempel', 0.12, 0.9], ['kasse', 0.3, 0.3]]],
  ['nochmal', 13, 3, 0, [['whoosh', 0.1, 0.35], ['fliegen', 0.75, 0.35], ['boing', 1.2, 0.35]]],
].map(([name, z, w, wisch, ton, vor = 0]) => ({ name, von: ab(z, w) - vor, wisch: !!wisch, ton }));
SCHNITTE.forEach((s, i) => (s.bis = SCHNITTE[i + 1]?.von ?? DAUER));
const w = (n) => SCHNITTE.find((s) => s.name === n).von, LAUT = STIMME ? 0.12 : 0.24;
// heiter bis zu den kalten Füßen, dann Spannung, Stille vor dem Paket, heiter ab dem Auspacken
export const MUSIK = [['teppich', 0, w('zehen'), LAUT], ['spannung', w('zehen'), w('paket'), LAUT], ['teppich', w('auspacken'), DAUER, LAUT]];
