// Folge 28 „Eine Schachtel Nichts“, erste Folge mit der orangekappe-Engine. Skript: skript.md, Bildstil: ../../engine-orangekappe/STIL.md
// Die Bilder zeichnet drei.mjs (= tusche.js + szenen.js) auf ein Canvas, der Rest läuft wie immer über skill/scripts/build.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const hier = new URL('.', import.meta.url).pathname, lies = (f) => fs.readFileSync(path.join(hier, f), 'utf8');
const drei = path.join(os.tmpdir(), 'nichts-drei.mjs'); fs.writeFileSync(drei, lies('tusche.js') + lies('szenen.js'));
const schrift = (name, datei) => `@font-face{font-family:'${name}';font-weight:400;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(hier, 'schrift', datei)).toString('base64')}) format('woff2')}`;
// Sätze kommen aus skript.md, damit Text und Bild nie auseinanderlaufen
const saetze = lies('skript.md').split('## Sprechtext')[1].split('\n## ')[0].trim().split('\n').map((z) => z.trim().replace(/\*\*([^*]+)\*\*/g, (_, x) => x.split(' ').map((y) => `*${y}*`).join(' ')));
const T = (name, bei, versatz = 0) => ({ name, bei, versatz });
const TOENE = [
  [T('deckel', 0), T('fliegen', 0.25), T('kasse', 'zehn')],
  [T('boing', 'trotzdem'), T('kasse', 'keiner', 0.35)],
  [T('pop', 'Pappe'), T('ding', 'einen', 0.15)],
  [T('whoosh', 'Schachtel'), T('deckel', 'Schachtel', 0.78), T('boing', 'Schachtel', 1.06)],
  [T('sessel', 'Regal', -0.1), T('glitzer', 'Regal')],
  [T('pop', 'anders'), T('pop', 'anders', 0.17)],
  [T('whoosh', 'Schleife'), T('pop', 'Schleife', 0.4), T('fehler', 'nicht')],
  [T('fliegen', 'nicht'), T('quietsch', 'Zettel')],
  [T('kritzel', 'vier'), T('kritzel', 'Wörter'), T('kritzel', 'auf'), T('kritzel', 'Deckel')],
  [T('kasse', 'neun'), T('ding', 'neun', 0.3)],
  [T('kritzel', 'Du#2'), T('kritzel', 'wolltest'), T('kritzel', 'ja'), T('kritzel', 'nichts'), T('boom', 'nichts', 0.3)],
  [T('pop', 'denkst'), T('boing', 'Papa')],
  [T('kritzel', 'zehn'), T('kritzel', 'Jahren'), T('pop', 'fragst')],
  [T('boing', 'Nichts')],
  [T('whoosh', 'Jahr'), T('sessel', 'Socken'), T('fehler', 'Socken', 0.15)],
  [T('riser', 'Diesmal'), T('deckel', 'genau', 0.15), T('glitzer', 'genau', 0.3)],
  [T('pop', 'Ein', 0.3), T('deckel', 'rein'), T('kasse', 'zehn')],
  [...[0, 0.17, 0.34, 0.51].map((v) => T('pop', 'zwanzig', v - 0.2)), T('kasse', 'hundertachtzig'), T('scratch', 'Gebühren'), T('boom', 'Steuer')],
  [T('handy', 'bezahlt'), T('pop', 'bezahlt', 0.1)],
  [T('scooter', 'Zweitausendfünfzehn'), T('ding', 'Zweitausendfünfzehn', 0.1), T('boing', 'Amerika')],
  [T('kasse', 'fünf', 0.4), T('boing', 'Schachtel', -0.2)],
  [T('riser', 'Nach'), T('jubel', 'einundsiebzigtausend', 0.3), T('kasse', 'einundsiebzigtausend', 0.35)],
  [T('pop', 'hundert'), T('glitzer', 'hundert', 0.3)],
  [T('jubel', 'Witz', -0.15)],
  [T('glitzer', 'Ein')],
  [T('gloeckchen', 'Gesicht', -0.1)],
  [T('whoosh', 'Markier'), T('boing', 'Ich'), T('deckel', 'nichts', 0.42), T('boom', 'nichts', 0.45)],
];
if (saetze.length !== TOENE.length) throw new Error(`${saetze.length} Sätze, aber ${TOENE.length} Tonlisten`);

export default () => ({
  layout: 'vollbild', preis: false, drei, teppich: 'teppich', nachlauf: 1.9, tempo: 0.97, mitStimme: { alle: 0.6, boom: 0.17, riser: 0.35, jubel: 0.4 },
  css: `${schrift('Anton', 'anton.woff2')}${schrift('Patrick Hand', 'patrick-hand.woff2')}
.vollbild .kopf{display:none}
.vollbild .ut,.vollbild .ut.hook{top:1300px;left:70px;right:150px;font-family:'Anton';font-weight:400;font-size:112px;line-height:1.1;letter-spacing:1px;text-transform:uppercase;color:#fff;-webkit-text-stroke:0;transform:rotate(-1.2deg)}
.vollbild .ut.hook{font-size:104px}
.vollbild .ut span{opacity:1;color:#fff}
.vollbild .ut span.an{color:#fff}.vollbild .ut span.jetzt{color:#ffd23f}.vollbild .ut span.wichtig{color:#ffd23f;text-decoration:none}`,
  szenen: saetze.map((text, i) => ({ text, hook: i === 0 ? 'ganz' : undefined, whoosh: false, bild: () => '', toene: TOENE[i], pause: i === 25 ? 0.25 : undefined })),
});
