#!/usr/bin/env node
// Erzeugt die Erzählerstimme EINMAL mit ElevenLabs: node stimme.mjs <video-ordner>
// Regel (Feedback 2026-12-02): nur eine Generation. Liegt stimme/voice.mp3 schon vor, bricht das Skript ab.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as Z from '../lib/zeichnung.mjs';

const STIMME = 'O0xZYZUFZoddgVElYTQ7'; // Barney – Dynamic & Expressive (deutsch)
const MODELL = 'eleven_multilingual_v2';
const ordner = path.resolve(process.argv[2] || '.');
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('ELEVENLABS_API_KEY fehlt');

const ziel = path.join(ordner, 'stimme');
if (fs.existsSync(path.join(ziel, 'voice.mp3'))) {
  console.log('Stimme liegt schon vor (stimme/voice.mp3). Es wird nicht erneut generiert.');
  process.exit(0);
}
const video = (await import(pathToFileURL(path.join(ordner, 'video.mjs')).href)).default(Z);

// Zahlen für die Aussprache ausschreiben
const EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
function zahlwort(n) {
  if (n >= 1000) { const t = Math.floor(n / 1000), r = n % 1000; return (t === 1 ? 'ein' : zahlwort(t)) + 'tausend' + (r ? zahlwort(r) : ''); }
  if (n >= 100) { const h = Math.floor(n / 100), r = n % 100; return EINER[h] + 'hundert' + (r ? zahlwort(r) : ''); }
  const fest = { 0: 'null', 1: 'eins', 10: 'zehn', 11: 'elf', 12: 'zwölf', 16: 'sechzehn', 17: 'siebzehn' };
  if (fest[n]) return fest[n];
  if (n < 10) return EINER[n];
  if (n < 20) return EINER[n % 10] + 'zehn';
  const ZEHN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  return (n % 10 ? EINER[n % 10] + 'und' : '') + ZEHN[Math.floor(n / 10)];
}
const ausschreiben = (t) => t.replace(/\b\d{1,3}(\.\d{3})+\b|\b\d{4,}\b/g, (m) => zahlwort(+m.replace(/\./g, '')));

let text = video.szenen.map((s) => s.text.replace(/\*/g, '')).join(' ');
for (const [von, nach] of Object.entries(video.aussprache || {})) text = text.split(von).join(nach);
text = ausschreiben(text);
if (process.argv.includes('--probe')) { console.log(text); process.exit(0); } // nur Text zeigen, nichts generieren

const antwort = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${STIMME}?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text, model_id: MODELL, voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.3, ...(video.stimme || {}), speed: video.tempo ?? 1.08 } }),
});
if (!antwort.ok) throw new Error(`ElevenLabs ${antwort.status}: ${(await antwort.text()).replaceAll(key, '[KEY]')}`);
fs.mkdirSync(ziel, { recursive: true });
fs.writeFileSync(path.join(ziel, 'voice.mp3'), Buffer.from(await antwort.arrayBuffer()));
fs.writeFileSync(path.join(ziel, 'text.txt'), text);
console.log(`Stimme erzeugt (einmalig): ${text.length} Zeichen`);
