#!/usr/bin/env node
// Erzeugt fehlende Soundeffekte aus sounds/katalog.json mit ElevenLabs: node sounds.mjs [--neu name]
// Vorhandene Dateien werden nie neu erzeugt (kein Guthaben verschwenden), außer mit --neu <name>.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ordner = path.join(path.dirname(fileURLToPath(import.meta.url)), '../sounds');
const katalog = JSON.parse(fs.readFileSync(path.join(ordner, 'katalog.json'), 'utf8'));
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('ELEVENLABS_API_KEY fehlt');
const neuIndex = process.argv.indexOf('--neu');
const neu = neuIndex > 0 ? process.argv[neuIndex + 1] : null;

for (const [name, s] of Object.entries(katalog)) {
  const datei = path.join(ordner, `${name}.mp3`);
  if (fs.existsSync(datei) && name !== neu) continue;
  const body = { text: s.prompt, duration_seconds: Math.min(22, Math.max(0.5, s.dauer)), prompt_influence: 0.6 };
  if (s.loop) { body.loop = true; body.model_id = 'eleven_text_to_sound_v2'; }
  const antwort = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!antwort.ok) throw new Error(`${name}: ElevenLabs ${antwort.status}: ${(await antwort.text()).replaceAll(key, '[KEY]')}`);
  fs.writeFileSync(datei, Buffer.from(await antwort.arrayBuffer()));
  console.log(`Sound erzeugt: ${name}`);
}
console.log('Sounds fertig.');
