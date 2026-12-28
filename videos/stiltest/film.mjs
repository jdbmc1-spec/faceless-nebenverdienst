// node film.mjs <stil> <ausgabe.mp4> [ton.m4a]   oder   node film.mjs <stil> <blatt.jpg> 0,0.3,1.2
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync, execSync } from 'child_process'; import os from 'os';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const dir = path.dirname(new URL(import.meta.url).pathname), [, , stil, aus, extra] = process.argv, blatt = /\.jpe?g$/.test(aus), DAUER = 5.7, FPS = 30;
const typ = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, a) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': typ[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(a); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const zeiten = blatt ? extra.split(',').map(Number) : Array.from({ length: Math.round(DAUER * FPS) }, (_, i) => i / FPS), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stil-')), N = blatt ? 3 : 2, t0 = Date.now();
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.log('FEHLER', e.stack.slice(0, 600)); process.exit(1); }); p.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/?stil=${stil}`); await p.waitForFunction(() => window.bereit, null, { timeout: 90000 });
  for (let i = k; i < zeiten.length; i += N) { const u = await p.evaluate(async (t) => { await window.zeichne(t); return document.getElementById('c').toDataURL('image/jpeg', 0.96); }, zeiten[i]); fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); if (!blatt && i % 40 === 0) console.log(stil, i, '/', zeiten.length, Math.round((Date.now() - t0) / 1000) + ' s'); }
  await b.close();
}));
srv.close();
if (blatt) execFileSync('montage', [...zeiten.map((_, i) => path.join(tmp, `${String(i).padStart(4, '0')}.jpg`)), '-resize', '430x', '-tile', '6x', '-geometry', '+6+6', aus]);
else execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), ...(extra ? ['-i', extra, '-c:a', 'aac', '-b:a', '192k'] : []), '-t', String(DAUER), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', aus]);
fs.rmSync(tmp, { recursive: true }); console.log(aus, Math.round((Date.now() - t0) / 1000) + ' s');
