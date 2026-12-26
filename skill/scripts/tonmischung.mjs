#!/usr/bin/env node
// Mischt alle <audio>-Spuren aus projekt/index.html zu einer Datei (für render-teile.sh): node tonmischung.mjs <videoordner> <ausgabe.m4a>
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [ordner, aus] = process.argv.slice(2), pj = path.join(ordner, 'projekt'), html = fs.readFileSync(path.join(pj, 'index.html'), 'utf8');
const gesamt = html.match(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/)[1];
const spuren = [...html.matchAll(/<audio [^>]*>/g)].map(([t]) => Object.fromEntries([...t.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]])));
if (!spuren.length) throw new Error('keine Tonspuren gefunden');
const filter = spuren.map((s, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${s['data-duration']},volume=${s['data-volume']},adelay=${Math.round(s['data-start'] * 1000)}:all=1[a${i}]`).join(';') + ';' + spuren.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${spuren.length}:normalize=0:duration=longest,apad,atrim=0:${gesamt},alimiter=limit=0.84:level=0[m]`;
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...spuren.flatMap((s) => ['-i', path.join(pj, s.src)]), '-filter_complex', filter, '-map', '[m]', '-c:a', 'aac', '-b:a', '192k', aus], { stdio: 'inherit' });
if (r.status) process.exit(r.status);
console.log(`${spuren.length} Spuren, ${gesamt} s → ${aus}`);
