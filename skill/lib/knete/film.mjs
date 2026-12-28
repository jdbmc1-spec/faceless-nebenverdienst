// Prüfblatt: node film.mjs <video> blatt.jpg 0,0.5,1.2   |   Einzelbild in voller Größe: node film.mjs <video> titelbild.png -1 (T < 0 = Vorschaubild)   |   Film: node film.mjs <video> aus.mp4 <bilderordner> [ton.m4a] [von-bis,von-bis in Sekunden neu rendern]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync, execSync } from 'child_process'; import os from 'os';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [, , video, aus, extra, ton, nur] = process.argv, blatt = /\.(jpe?g|png)$/.test(aus), FPS = 30, wurzel = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const typ = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, a) => { const f = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': typ[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(a); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const { DAUER } = await import(path.join(wurzel, 'videos', video, 'ablauf.js')), n = Math.round(DAUER * FPS);
const ordner = blatt ? fs.mkdtempSync(path.join(os.tmpdir(), 'knete-')) : extra; fs.mkdirSync(ordner, { recursive: true });
const name = (i) => path.join(ordner, `${String(i).padStart(5, '0')}.jpg`), spannen = nur?.split(',').map((s) => s.split('-').map(Number));
const zeiten = blatt ? extra.split(',').map(Number) : Array.from({ length: n }, (_, i) => i / FPS);
// vorhandene Bilder bleiben, außer sie liegen in einer der angegebenen Spannen
const offen = zeiten.map((_, i) => i).filter((i) => blatt || !fs.existsSync(name(i)) || spannen?.some(([a, b]) => i / FPS >= a - 0.17 && i / FPS <= b + 0.17)), t0 = Date.now(), N = Math.min(3, offen.length); let fertig = 0;
await Promise.all(Array.from({ length: N }, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.log('FEHLER', e.stack.slice(0, 700)); process.exit(1); }); p.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/skill/lib/knete/index.html?video=${video}`); await p.waitForFunction(() => window.bereit, null, { timeout: 120000 });
  while (offen.length) { const i = offen.shift(), u = await p.evaluate(async (t) => { await window.zeichne(t); return document.getElementById('c').toDataURL('image/jpeg', 0.96); }, zeiten[i]); fs.writeFileSync(name(i), Buffer.from(u.split(',')[1], 'base64')); if (++fertig % 60 === 0) { const s = (Date.now() - t0) / 1000; console.log(`${fertig} Bilder, ${Math.round(s)} s, Rest ca. ${Math.round((s / fertig) * offen.length / 60)} min`); } }
  await b.close();
}));
srv.close();
if (blatt) { if (aus.endsWith('.png')) execFileSync('convert', [name(0), aus]); else execFileSync('montage', [...zeiten.map((_, i) => name(i)), '-resize', '400x', '-tile', '6x', '-geometry', '+5+5', aus]); fs.rmSync(ordner, { recursive: true }); }
else { const mitTon = ton && ton !== '-'; execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(ordner, '%05d.jpg'), ...(mitTon ? ['-i', ton, '-c:a', 'copy'] : []), '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', aus]); }
console.log(aus, Math.round((Date.now() - t0) / 1000) + ' s');
