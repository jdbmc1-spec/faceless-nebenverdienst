// Vorschaubild (TikTok-Titelbild) 1080×1920 als PNG.
// Aufruf: node <skill>/scripts/titelbild.mjs <videoordner>
// Erwartet in video.mjs: titelbild: { zeile1, zeile2, strich, stempel?, bild: () => svg }
//   zeile1  schwarze Zeile (Job, 2–3 Wörter)
//   zeile2  farbige Zeile (Geld), strich = Teil von zeile2 mit Unterstrich-Schwung
//   bild    SVG-Inhalt für den Bildbereich, Koordinaten 1080 × 1320 (beginnt bei y = 600)
// Sicherer Bereich: Das Profilraster zeigt nur die Mitte (3:4, y 240–1680). Text und Hauptsache dort.
// Ergebnis: <videoordner>/titelbild.png (+ Projekt in <videoordner>/titelbild/)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Z from '../lib/zeichnung.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
const ordner = path.resolve(process.argv[2] || '.');
const video = (await import(pathToFileURL(path.join(ordner, 'video.mjs')).href)).default(Z);
const tb = video.titelbild;
if (!tb) { console.error('video.mjs hat kein "titelbild".'); process.exit(1); }

const BAND = 600; // Höhe des hellen Textstreifens
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const zeile2 = tb.strich && tb.zeile2.includes(tb.strich)
  ? esc(tb.zeile2).replace(esc(tb.strich), `<span class="strich">${esc(tb.strich)}<svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M6 26 C90 10 220 8 394 18" stroke="currentColor" stroke-width="11" fill="none" stroke-linecap="round"/></svg></span>`)
  : esc(tb.zeile2);

const projekt = path.join(ordner, 'titelbild');
fs.mkdirSync(projekt, { recursive: true });
const html = `<!doctype html>
<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="gsap.min.js"></script>
<style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@800;900&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { width: 1080px; height: 1920px; overflow: hidden; background: #fbf4ea; }
#root { position: relative; font-family: 'Inter', Arial, sans-serif; }
.band { position: absolute; left: 0; top: 0; width: 1080px; height: ${BAND}px; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 52px; gap: 10px; text-align: center; }
.z1 { font-weight: 900; font-size: ${tb.gross1 ?? 108}px; line-height: 1.05; letter-spacing: -2px; color: #1d1b26; }
.z2 { font-weight: 900; font-size: ${tb.gross2 ?? 112}px; line-height: 1.05; letter-spacing: -2px; color: ${tb.farbe ?? Z.AKZENT}; }
.strich { position: relative; display: inline-block; }
.strich svg { position: absolute; left: -2%; width: 104%; bottom: -26px; height: 34px; color: ${tb.farbe ?? Z.AKZENT}; }
.bild { position: absolute; left: 0; top: ${BAND}px; width: 1080px; height: ${1920 - BAND}px; border-top: 6px solid ${Z.K}; overflow: hidden; }
</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="1080" data-height="1920" data-fps="30">
<div class="band"><div class="z1">${esc(tb.zeile1)}</div><div class="z2">${zeile2}</div></div>
<div class="bild"><svg viewBox="0 0 1080 ${1920 - BAND}" width="1080" height="${1920 - BAND}">${tb.bild()}</svg></div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.set('#root', { opacity: 1 }, 1);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script></body></html>`;
fs.writeFileSync(path.join(projekt, 'index.html'), html);
fs.copyFileSync(path.join(hier, '../lib/gsap.min.js'), path.join(projekt, 'gsap.min.js')); // lokal, CDN ist im Render-Browser evtl. gesperrt
if (!fs.existsSync(path.join(projekt, 'hyperframes.json'))) fs.writeFileSync(path.join(projekt, 'hyperframes.json'), '{}\n');

const aus = path.join(projekt, 'snap');
fs.rmSync(aus, { recursive: true, force: true });
execSync(`npx --yes hyperframes@0.8.223 snapshot . --at 0.5 -o snap`, { cwd: projekt, stdio: 'inherit' });
const png = fs.readdirSync(aus).filter((d) => d.endsWith('.png')).sort();
if (!png.length) { console.error('Kein PNG erzeugt.'); process.exit(1); }
fs.copyFileSync(path.join(aus, png[0]), path.join(ordner, 'titelbild.png'));
console.log(`Titelbild: ${path.join(ordner, 'titelbild.png')}`);
