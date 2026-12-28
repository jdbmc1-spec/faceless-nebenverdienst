#!/usr/bin/env node
// Transkribiert stimme/voice.mp3 mit ElevenLabs Scribe und ordnet jedem Skriptwort seine Zeit zu:
// node transkript.mjs <video-ordner>  →  stimme/transkript.json (roh), stimme/woerter.json (pro Skriptwort t0/t1)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as Z from '../lib/zeichnung.mjs';

const ordner = path.resolve(process.argv[2] || '.');
const key = process.env.ELEVENLABS_API_KEY;
const ziel = path.join(ordner, 'stimme');
const rohDatei = path.join(ziel, 'transkript.json');

if (!fs.existsSync(rohDatei) || process.argv.includes('--neu')) {
  if (!key) throw new Error('ELEVENLABS_API_KEY fehlt');
  const form = new FormData();
  form.append('model_id', 'scribe_v1');
  form.append('language_code', 'deu');
  form.append('timestamps_granularity', 'word');
  form.append('tag_audio_events', 'false');
  form.append('file', new Blob([fs.readFileSync(path.join(ziel, 'voice.mp3'))], { type: 'audio/mpeg' }), 'voice.mp3');
  const antwort = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: form });
  if (!antwort.ok) throw new Error(`Scribe ${antwort.status}: ${(await antwort.text()).replaceAll(key, '[KEY]')}`);
  fs.writeFileSync(rohDatei, JSON.stringify(await antwort.json(), null, 1));
}
const roh = JSON.parse(fs.readFileSync(rohDatei, 'utf8'));
const gehoert = roh.words.filter((w) => w.type === 'word').map((w) => ({ text: w.text, t0: w.start, t1: w.end }));

// Knete-Videos haben statt video.mjs eine ablauf.js mit TEXT
const saetze = fs.existsSync(path.join(ordner, 'video.mjs')) ? (await import(pathToFileURL(path.join(ordner, 'video.mjs')).href)).default(Z).szenen.map((s) => s.text) : (await import(pathToFileURL(path.join(ordner, 'ablauf.js')).href)).TEXT;
const skript = saetze.flatMap((s, si) => s.trim().split(/\s+/).map((r) => ({ text: r.replace(/\*/g, ''), szene: si + 1 })));

// Normalform: Kleinbuchstaben, nur Buchstaben/Ziffern, Zahlen ohne Punkte
const norm = (t) => t.toLowerCase().replace(/(\d)\.(?=\d)/g, '$1').replace(/[^\p{L}\p{N}]/gu, '');
const zahlNorm = (t) => {
  const m = norm(t);
  return m;
};
function aehnlich(a, b) {
  const x = zahlNorm(a), y = zahlNorm(b);
  if (!x || !y) return 0;
  if (x === y) return 3;
  if (x.startsWith(y) || y.startsWith(x)) return 2;
  // Levenshtein-Ähnlichkeit
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  const q = 1 - d[x.length][y.length] / Math.max(x.length, y.length);
  return q >= 0.6 ? 1.5 : q >= 0.4 ? 0.5 : -1;
}
// Globale Ausrichtung (Needleman-Wunsch), Lücken kosten 1
const n = skript.length, m = gehoert.length, L = -1;
const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
const W = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
for (let i = 1; i <= n; i++) { S[i][0] = i * L; W[i][0] = 1; }
for (let j = 1; j <= m; j++) { S[0][j] = j * L; W[0][j] = 2; }
for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
  const diag = S[i - 1][j - 1] + aehnlich(skript[i - 1].text, gehoert[j - 1].text), hoch = S[i - 1][j] + L, links = S[i][j - 1] + L;
  if (diag >= hoch && diag >= links) { S[i][j] = diag; W[i][j] = 0; } else if (hoch >= links) { S[i][j] = hoch; W[i][j] = 1; } else { S[i][j] = links; W[i][j] = 2; }
}
const paar = Array(n).fill(null);
const extra = Array.from({ length: n }, () => []);
for (let i = n, j = m; i > 0 || j > 0;) {
  if (i > 0 && j > 0 && W[i][j] === 0) { paar[i - 1] = j - 1; i--; j--; }
  else if (i > 0 && (j === 0 || W[i][j] === 1)) i--;
  else { if (i > 0) extra[i - 1].push(j - 1); j--; } // gehörtes Wort ohne Partner hängt am vorigen Skriptwort
}
// Zeiten setzen; ausgeschriebene Zahlen (mehrere gehörte Wörter) verlängern das Skriptwort
const meldung = [];
const out = skript.map((w, i) => {
  if (paar[i] == null) return { ...w, t0: null, t1: null };
  const g = gehoert[paar[i]];
  let t1 = g.t1;
  for (const e of extra[i]) t1 = Math.max(t1, gehoert[e].t1);
  if (norm(g.text) !== norm(w.text)) meldung.push(`„${w.text}“ ↔ gehört „${g.text}“`);
  return { ...w, t0: g.t0, t1 };
});
// Fehlende interpolieren
for (let i = 0; i < n; i++) if (out[i].t0 == null) {
  const vor = out.slice(0, i).reverse().find((x) => x.t1 != null), nach = out.slice(i + 1).find((x) => x.t0 != null);
  const a = vor ? vor.t1 : 0, b = nach ? nach.t0 : a + 0.4;
  out[i].t0 = a; out[i].t1 = Math.max(a + 0.05, b);
  meldung.push(`„${out[i].text}“ nicht gehört, Zeit geschätzt`);
}
fs.writeFileSync(path.join(ziel, 'woerter.json'), JSON.stringify(out.map((w) => ({ ...w, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3) })), null, 1));
console.log(`Transkript: ${gehoert.length} gehörte Wörter, ${n} Skriptwörter, Ende ${gehoert.at(-1).t1.toFixed(2)} s`);
console.log(`Erkannter Text: ${roh.text}`);
if (meldung.length) console.log('Abweichungen:\n  ' + meldung.join('\n  '));
