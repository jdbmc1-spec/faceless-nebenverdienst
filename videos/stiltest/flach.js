// Flache Stile: 'papier' (Bastelpapier-Stopmotion) und 'comic' (gedrucktes Heft mit Panels). Beide zeichnen dasselbe Schauspiel aus spiel.js.
import { spiel, einstellung, ellenbogen, clamp, ram, feder, nachschwung, WORTE, NOTEN, NACHRICHTEN, SCHNITT } from './spiel.js';
const W = 1080, H = 1920, TAU = Math.PI * 2;
let g, P = false, tt = 0; // g = Ziel, P = Papier
const TINTE = '#1b1330';
const F = {
  papier: { haut: '#efc19a', hautS: '#dda47a', duhaut: '#96613c', shirt: '#fbf8f0', haar: '#f6c93b', haarS: '#e2a91f', band: '#f0457f', eigen: '#6b4226', lippe: '#d8213f', lid: '#6db6e0', aermel: '#7a3fd0', gruen: '#2f8f76', gruen2: '#2a8069', sofa: '#f3a93c', sofa2: '#e08f22', tisch: '#f59bb4', tisch2: '#e87c9b', schein: '#8cc79a' },
  comic: { haut: '#ffd9b0', hautS: '#ff9d6e', duhaut: '#a8683f', shirt: '#ffffff', haar: '#ffe03a', haarS: '#ff9f1c', band: '#ff2d78', eigen: '#5a2d1a', lippe: '#ff1744', lid: '#35c4ff', aermel: '#7b2ff7', gruen: '#19c3b0', gruen2: '#12a899', sofa: '#ff8a1f', sofa2: '#f26a00', tisch: '#ff6fa3', tisch2: '#ff3f82', schein: '#8ff0a4' },
};
let C;
const zuf = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let KORN, WELLE, PUNKTE;
function muster() {
  const k = new OffscreenCanvas(512, 512), a = k.getContext('2d'); a.fillStyle = '#808080'; a.fillRect(0, 0, 512, 512);
  const d = a.getImageData(0, 0, 512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (zuf(i) - 0.5) * 34; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } a.putImageData(d, 0, 0);
  for (let i = 0; i < 260; i++) { a.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '40,30,20'},${0.05 + zuf(i) * 0.12})`; a.lineWidth = 0.8 + zuf(i + 9); const x = zuf(i + 1) * 512, y = zuf(i + 2) * 512, w = zuf(i + 3) * 6; a.beginPath(); a.moveTo(x, y); a.quadraticCurveTo(x + Math.cos(w) * 14, y + Math.sin(w) * 14, x + Math.cos(w + 1) * 30, y + Math.sin(w + 1) * 30); a.stroke(); }
  KORN = k;
  const p = new OffscreenCanvas(26, 26), b = p.getContext('2d'); b.fillStyle = '#000'; for (const [x, y] of [[0, 0], [26, 0], [0, 26], [26, 26], [13, 13]]) { b.beginPath(); b.arc(x, y, 5.6, 0, TAU); b.fill(); } PUNKTE = p;
}
// ---------- Grundformen ----------
const pf = (f) => { const p = new Path2D(); f(p); return p; };
const kreis = (x, y, rx, ry = rx, d = 0) => pf((p) => p.ellipse(x, y, rx, ry, d, 0, TAU));
const rr = (x, y, w, h, r) => pf((p) => p.roundRect(x, y, w, h, r));
const strang = (pts, b) => ({ strang: pts, b }); // dicke Linie als Körperteil
const linie = (pts) => pf((p) => { p.moveTo(...pts[0]); if (pts.length === 3) p.quadraticCurveTo(...pts[1], ...pts[2]); else for (const q of pts.slice(1)) p.lineTo(...q); });
// Ein Bauteil aus mehreren Formen: Rand um alle zusammen, dann Füllung
function teil(formen, farbe, o = {}) {
  const { rand = P ? 13 : 15, hoch = 1, schatten = 0, korn = 1 } = o; const fs = Array.isArray(formen) ? formen : [formen];
  g.lineJoin = g.lineCap = 'round';
  const mal = (stil, extra) => { for (const f of fs) { g.strokeStyle = g.fillStyle = stil; if (f.strang) { g.lineWidth = f.b + extra * 2; g.stroke(linie(f.strang)); } else { g.fill(f); if (extra) { g.lineWidth = extra * 2; g.stroke(f); } } } };
  if (P) {
    g.save(); const m = g.getTransform(), k = Math.hypot(m.a, m.b);
    g.shadowColor = 'rgba(30,14,20,0.42)'; g.shadowBlur = 16 * hoch * k; g.shadowOffsetX = 9 * hoch * k; g.shadowOffsetY = 13 * hoch * k;
    mal(o.weiss ?? '#fffdf6', rand * 0.5); g.restore();
    mal(farbe, 0);
  } else { if (rand) mal(TINTE, rand * 0.5); mal(farbe, 0); }
  if (!P && schatten) { // Rasterpunkte auf der Schattenseite
    g.save(); const c = new Path2D(); for (const f of fs) if (!f.strang) c.addPath(f); g.clip(c); g.globalAlpha = 0.9; g.fillStyle = raster(o.punkt ?? C.hautS); g.fill(o.wo ?? rr(20, -2000, 2000, 4000, 0)); g.restore();
  }
}
const rasterC = {};
function raster(f) { if (!rasterC[f]) { const c = new OffscreenCanvas(26, 26), a = c.getContext('2d'); a.drawImage(PUNKTE, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = f; a.fillRect(0, 0, 26, 26); rasterC[f] = g.createPattern(c, 'repeat'); } return rasterC[f]; }
const strich = (pts, b, f = TINTE) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = f; g.lineWidth = b; g.stroke(linie(pts)); };
const herz = (x, y, r) => pf((p) => { p.moveTo(x, y + r); p.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.42); p.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r); });
const bei = (x, y, d, s, f) => { g.save(); g.translate(x, y); g.rotate(d); if (Array.isArray(s)) g.scale(...s); else g.scale(s, s); f(); g.restore(); };

// ---------- Hände und Requisiten ----------
function hand(haut, art = 'offen', sp = 1) {
  g.save(); g.scale(sp, 1);
  const f = art === 'greif' ? [strang([[-26, -14], [-30, -44], [-8, -56]], 27), strang([[4, -20], [6, -52], [22, -58]], 27), strang([[28, -10], [40, -36], [46, -44]], 25)] : [strang([[-28, -18], [-38, -74]], 25), strang([[-6, -26], [-8, -92]], 26), strang([[18, -22], [24, -84]], 25), strang([[38, -8], [54, -58]], 23)];
  teil([kreis(0, 0, 47, 44), ...f, strang([[-34, 14], [-66, -8], [-70, -30]], 27)], haut, { hoch: 0.8, rand: P ? 10 : 13 }); g.restore();
}
function schein(x, y, d, s = 1, zahl = '5€') { bei(x, y, d, s, () => { teil(rr(-105, -58, 210, 116, 10), C.schein, { rand: P ? 9 : 13 }); g.strokeStyle = P ? '#4c8b60' : TINTE; g.lineWidth = 5; g.stroke(rr(-90, -43, 180, 86, 6)); schrift(zahl, 0, 25, 74, P ? '#1f5a37' : TINTE); }); }
function stift() { teil(rr(-19, -8, 38, 74, 6), P ? '#2b2340' : '#2b1fff', { hoch: 0.6 }); teil(rr(-15, -38, 30, 34, 4), '#f0c04a', { hoch: 0.4 }); teil(pf((p) => { p.moveTo(-13, -36); p.lineTo(-13, -72); p.quadraticCurveTo(8, -84, 13, -56); p.lineTo(13, -36); p.closePath(); }), C.lippe, { hoch: 0.4 }); }
function rosaHandy(s = 1) { bei(0, 0, 0, s, () => { teil(rr(-62, -120, 124, 240, 24), C.band); teil(rr(-50, -104, 100, 208, 14), '#fff', { rand: 0, hoch: 0 }); teil(herz(0, -14, 34), C.lippe, { rand: P ? 6 : 9, hoch: 0.4 }); g.fillStyle = TINTE; for (const x of [-22, 0, 22]) { g.beginPath(); g.arc(x, 62, 7, 0, TAU); g.fill(); } }); }
function schrift(t, x, y, gr, f, o = {}) { g.textAlign = o.links ? 'left' : 'center'; g.font = `${o.fett ?? 900} ${gr}px ${o.art ?? 'Inter'}`; if (o.rand) { g.lineJoin = 'round'; g.lineWidth = o.rand; g.strokeStyle = o.rf ?? TINTE; g.strokeText(t, x, y); } g.fillStyle = f; g.fillText(t, x, y); }

// ---------- Kumpel ----------
function mund(z) {
  const y = 98, l = z.lippen; // relativ zur Kopfmitte
  const rot = (k) => (k > 0.02 ? C.lippe : '#a8573f');
  if (z.mund === 'lach' || z.mund === 'zahn') {
    const h = z.mund === 'zahn' ? 34 : 62 * z.auf, b = 72;
    const p = pf((q) => { q.moveTo(-b, y - 20); q.quadraticCurveTo(0, y - 4, b, y - 20); q.quadraticCurveTo(b * 0.75, y + h, 0, y + h); q.quadraticCurveTo(-b * 0.75, y + h, -b, y - 20); });
    if (l > 0.02) { g.strokeStyle = TINTE; g.lineWidth = 30; g.lineJoin = 'round'; if (!P) g.stroke(p); g.strokeStyle = C.lippe; g.lineWidth = 19; g.stroke(p); } else { g.strokeStyle = TINTE; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke(p); }
    g.fillStyle = '#4d0f22'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#fff'; g.fillRect(-90, y - 26, 180, 30); if (h > 40) { g.fillStyle = '#f0647e'; g.beginPath(); g.ellipse(6, y + h + 4, 40, 26, 0, 0, TAU); g.fill(); } g.restore();
  } else if (z.mund === 'kuss') {
    const s = 0.72 + 0.28 * l + 0.1 * Math.sin(z.t * 15);
    bei(0, y + 2, 0, s, () => { const p = pf((q) => { q.moveTo(-46, 0); q.quadraticCurveTo(-26, -36, 0, -20); q.quadraticCurveTo(26, -36, 46, 0); q.quadraticCurveTo(28, 40, 0, 40); q.quadraticCurveTo(-28, 40, -46, 0); });
      if (l < 1) teil(p, '#c9775c', { rand: P ? 0 : 10, hoch: 0 });
      if (l > 0.02) { g.save(); if (l < 1) { g.beginPath(); g.rect(60 - 120 * l, -60, 200, 120); g.clip(); } teil(p, rot(l), { rand: P ? 5 : 11, hoch: 0.35 }); g.restore(); }
      strich([[-24, 3], [0, 9], [24, 3]], 7, P ? '#7c0f24' : TINTE); if (l > 0.5) strich([[-22, -14], [-14, -19]], 7, '#ffc3d0'); });
  } else { bei(16, y + 4, 0, 1 + 0.12 * Math.sin(z.t * 30), () => { teil(kreis(0, 0, 25, 29), C.lippe, { rand: P ? 5 : 10, hoch: 0.4 }); g.fillStyle = '#3a0a18'; g.beginPath(); g.ellipse(0, 1, 10, 13, 0, 0, TAU); g.fill(); }); }
}
function auge(z, s) {
  const x = 62 * s, y = -14, rx = 43, ry = 49;
  teil(kreis(x, y, rx, ry), '#fff', { rand: P ? 0 : 11, hoch: P ? 0.35 : 0 }); if (P) { g.strokeStyle = TINTE; g.lineWidth = 6; g.stroke(kreis(x, y, rx, ry)); }
  if (z.euro > 0.02) { bei(x, y, 0, z.euro, () => schrift('€', 0, 30, 88, P ? '#1f7a43' : '#00a344', { rand: 10, rf: '#fff' })); }
  else { const px = x + z.blick[0] * 19, py = y + z.blick[1] * 21; g.fillStyle = TINTE; g.beginPath(); g.ellipse(px, py, 21, 24, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 7, py - 8, 7.5, 0, TAU); g.fill(); }
  // Lid: Lidschatten oben, beim Blinzeln ganz zu
  const zu = Math.max(z.blinzel, z.lid * 0.26);
  if (zu > 0.02) { g.save(); g.clip(kreis(x, y, rx + 1, ry + 1)); g.fillStyle = z.lid ? C.lid : C.haut; const k = y - ry + zu * ry * 2; g.beginPath(); g.moveTo(x - 60, y - 70); g.lineTo(x + 60, y - 70); g.lineTo(x + 60, k - 8); g.quadraticCurveTo(x, k + 14, x - 60, k - 8); g.fill(); strich([[x - 60, k - 8], [x, k + 14], [x + 60, k - 8]], 8); g.restore(); }
  if (z.lid) for (let i = 0; i < 4; i++) { const a = (-0.34 - i * 0.3), u = z.blinzel > 0.6 ? -1 : 1, q = [x + s * Math.cos(a) * rx, y + Math.sin(a) * ry * u]; strich([q, [x + s * Math.cos(a) * (rx + 27), y + Math.sin(a) * (ry + 27) * u]], 8.5); }
  strich([[x - 36, y - 74 - z.brauen + s * 5], [x, y - 92 - z.brauen], [x + 36, y - 74 - z.brauen - s * 5]], P ? 15 : 17, C.eigen);
}
const HY = -205; // Kopfmitte
function kumpel(z, o = {}) {
  const S = [[-168, 52], [168, 52]], k = z.kopf, sq = z.druck;
  const mitKopf = (f) => { g.save(); g.translate(0, -40); g.rotate(k.dreh); g.translate(k.x * 0.4, k.y + 40); g.translate(0, -30); g.scale(1 + sq * 0.11, 1 - sq * 0.13); g.translate(0, 30); f(); g.restore(); };
  const mitPer = (f) => mitKopf(() => { g.translate(0, z.per.y + HY); g.rotate(z.per.dreh); f(); });
  const h = z.haar;
  const arm = (seite, H0) => { const i = seite < 0 ? 0 : 1, e = ellenbogen(S[i], H0.h, seite).slice(0, 2); const w = [H0.h[0], H0.h[1]], m = Math.atan2(w[1] - e[1], w[0] - e[0]), v = [w[0] - Math.cos(m) * 26, w[1] - Math.sin(m) * 26];
    teil([strang([e, v], 56)], C.haut, { hoch: 0.8 }); const mi = [e[0] + (v[0] - e[0]) * 0.16, e[1] + (v[1] - e[1]) * 0.16]; teil([strang([S[i], e], 84), strang([e, mi], 78)], C.shirt, { hoch: 0.9 });
    if (!P) { g.save(); g.lineCap = 'butt'; strich([[S[i][0] + seite * 6, S[i][1] + 22], [e[0], e[1] + 14]], 9, '#c9d6ff'); g.restore(); }
    const inn = seite < 0 ? z.inL : z.inR, greif = inn || (z.i === 0 && z.t < 0.4);
    bei(w[0], w[1], H0.dreh, 1, () => { if (inn === 'scheine') for (let n = 0; n < z.scheine; n++) { const q = feder(z.t, NOTEN[n], 3, 10); schein(-30 + n * 46, -128 + Math.abs(n - 1) * 12, -0.5 + n * 0.42 + Math.sin(z.t * 11 + n) * 0.03, 0.9 * clamp(q, 0.01, 1.3)); } if (inn === 'rosa') bei(0, -78, 0, 1, () => rosaHandy(0.95)); if (inn === 'stift') bei(-14, -62, -0.3, 1.05, stift); hand(C.haut, greif ? 'greif' : 'offen', -seite); }); };
  if (z.Rhinten) arm(1, z.R);
  // Hinterhaar
  mitPer(() => teil(pf((p) => { p.moveTo(-160, -70); p.bezierCurveTo(-215, 90, -205 + h * 0.4, 260, -196 + h, 400); p.quadraticCurveTo(-120 + h, 436, -70 + h * 0.7, 380); p.lineTo(70 + h * 0.7, 380); p.quadraticCurveTo(120 + h, 436, 196 + h, 400); p.bezierCurveTo(205 + h * 0.4, 260, 215, 90, 160, -70); p.closePath(); }), C.haarS));
  teil([strang([[0, -90], [0, 40]], 84)], C.hautS, { hoch: 0.4 });
  // Rumpf
  bei(0, z.atem, 0, [1 + sq * 0.05, 1 - sq * 0.05], () => {
    teil(pf((p) => { p.moveTo(-62, -6); p.quadraticCurveTo(-150, 0, -205, 50); p.quadraticCurveTo(-190, 300, -196, 660); p.lineTo(196, 660); p.quadraticCurveTo(190, 300, 205, 50); p.quadraticCurveTo(150, 0, 62, -6); p.quadraticCurveTo(0, 62, -62, -6); p.closePath(); }), C.shirt, { schatten: 1, punkt: '#b9c8ff', wo: pf((p) => { p.moveTo(110, 0); p.quadraticCurveTo(60, 300, 100, 700); p.lineTo(400, 700); p.lineTo(400, 0); }) });
    strich([[-64, 2], [0, 74], [64, 2]], 9, P ? '#d8d2c4' : TINTE); strich([[-70, 330], [-20, 350], [40, 322]], 7, P ? '#e2dccf' : '#8d9ee0'); strich([[60, 440], [110, 455], [150, 430]], 7, P ? '#e2dccf' : '#8d9ee0');
  });
  // Kopf
  mitKopf(() => { g.translate(0, HY);
    teil([kreis(-146, 14, 27, 36), kreis(146, 14, 27, 36)], C.hautS, { hoch: 0.5 });
    teil(pf((p) => { p.moveTo(-142, -60); p.bezierCurveTo(-150, -190, 150, -190, 142, -60); p.bezierCurveTo(146, 60, 128, 172, 0, 176); p.bezierCurveTo(-128, 172, -146, 60, -142, -60); }), C.haut, { schatten: 1, wo: pf((p) => { p.moveTo(150, -80); p.quadraticCurveTo(90, 100, 0, 180); p.lineTo(170, 190); p.closePath(); }) });
    // eigene Haare unter der Perücke
    teil(pf((p) => { p.moveTo(-146, -40); p.bezierCurveTo(-170, -215, 170, -215, 146, -40); p.quadraticCurveTo(128, -84, 96, -108); p.quadraticCurveTo(40, -86, 0, -112); p.quadraticCurveTo(-50, -84, -96, -108); p.quadraticCurveTo(-128, -84, -146, -40); }), C.eigen, { hoch: 0.4 });
    g.fillStyle = P ? 'rgba(90,50,30,0.75)' : TINTE; for (let i = 0; i < 26; i++) { const a = 0.32 + (i / 25) * 2.5, r = 0.8 + zuf(i) * 0.13; g.beginPath(); g.arc(Math.cos(a) * 134 * r, 20 + Math.sin(a) * 142 * r, 3.6, 0, TAU); g.fill(); }
    if (z.lid) { const r = ram(z.t, 0.5, 0.7); g.fillStyle = P ? 'rgba(240,80,120,0.5)' : raster('#ff5c93'); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(100 * s, 60, 34 * r, 25 * r, 0, 0, TAU); g.fill(); } }
    auge(z, -1); auge(z, 1);
    strich([[2, 12], [26, 50], [-8, 50]], P ? 9 : 11, P ? '#b5713f' : TINTE);
    mund(z);
    if (z.schweiss) bei(128, -96 + z.schweiss * 80, 0, 1, () => teil(pf((p) => { p.moveTo(0, -34); p.quadraticCurveTo(28, 10, 0, 22); p.quadraticCurveTo(-28, 10, 0, -34); }), '#7fd4ff', { hoch: 0.4, rand: P ? 7 : 9 }));
  });
  // Pony, Strähnen, Haarreif
  mitPer(() => {
    for (const s of [-1, 1]) teil(pf((p) => { p.moveTo(s * 118, -120); p.bezierCurveTo(s * 196, -40, s * 178 + h * 0.4, 160, s * 172 + h, 330); p.quadraticCurveTo(s * 142 + h, 372, s * 116 + h, 322); p.bezierCurveTo(s * 118 + h * 0.4, 160, s * 138, 40, s * 122, -34); p.closePath(); }), C.haar, { hoch: 0.8 });
    teil(pf((p) => { p.moveTo(-158, -22); p.bezierCurveTo(-190, -250, 190, -250, 158, -22); p.quadraticCurveTo(140, -58, 128, -84); p.lineTo(100, -54); p.lineTo(66, -94); p.lineTo(32, -58); p.lineTo(-4, -98); p.lineTo(-38, -58); p.lineTo(-72, -94); p.lineTo(-104, -54); p.lineTo(-130, -84); p.quadraticCurveTo(-142, -58, -158, -22); }), C.haar, { schatten: 1, punkt: C.haarS, wo: pf((p) => { p.moveTo(60, -240); p.quadraticCurveTo(110, -140, 70, -60); p.lineTo(200, 0); p.lineTo(200, -240); }) });
    strich([[-84, -150], [-58, -176], [-22, -186]], 12, P ? '#ffe58f' : '#fff'); for (const x of [-50, 0, 52]) strich([[x, -140], [x * 1.05, -112]], 7, P ? '#dba01c' : TINTE);
    teil({ strang: [[-160, -62], [0, -330], [160, -62]], b: 26 }, C.band, { hoch: 0.6 });
    bei(70, -190, 0.25 + 0.3 * nachschwung(z.t, 0.3, 4, 5) + 0.02 * Math.sin(z.t * 9), 1.1, () => { for (const s of [-1, 1]) teil(pf((p) => { p.moveTo(0, 0); p.bezierCurveTo(s * 40, -70, s * 100, -58, s * 84, 0); p.bezierCurveTo(s * 100, 52, s * 40, 58, 0, 0); }), C.band, { hoch: 0.6 }); teil(kreis(0, 0, 21), P ? '#ff7ba6' : '#ff7ba6', { hoch: 0.5, rand: P ? 8 : 11 }); });
  });
  arm(-1, z.L); if (!z.Rhinten) arm(1, z.R);
}

// ---------- Kulisse ----------
function papierflaeche(p, f, o = {}) { teil(p, f, { rand: o.rand ?? 0, hoch: o.hoch ?? 1.6 }); }
function raum(verschub = 0) { g.save(); g.translate(0, -40); g.scale(0.74, 0.74);
  if (P) {
    g.fillStyle = C.gruen; g.fillRect(-1400, -1800, 2800, 3600);
    for (let i = -7; i < 8; i++) teil(pf((p) => { const x = i * 190 + verschub * 0.4; p.moveTo(x - 44 + zuf(i) * 10, -1800); for (let k = 0; k < 13; k++) p.lineTo(x + 44 + zuf(i * 7 + k) * 7, -1800 + k * 260); for (let k = 12; k >= 0; k--) p.lineTo(x - 44 - zuf(i * 5 + k) * 7, -1800 + k * 260); }), C.gruen2, { rand: 0, hoch: 0.7 });
  } else { g.fillStyle = C.gruen; g.fillRect(-1400, -1800, 2800, 3600); g.fillStyle = raster(C.gruen2); g.fillRect(-1400, -1800, 2800, 3600); }
  bei(430 + verschub * 0.6, -560, 0.05, 1, () => { teil(rr(-170, -230, 340, 460, 6), '#fff3d6', { rand: P ? 10 : 16, hoch: 1.4 }); g.save(); g.clip(rr(-150, -210, 300, 420, 0)); g.fillStyle = '#54c4e8'; g.fillRect(-150, -210, 300, 420); teil(kreis(-60, -90, 48), '#ffd23c', { hoch: 0.6, rand: P ? 6 : 10 }); teil(rr(-200, 40, 400, 90, 0), '#1f86c9', { hoch: 0.5, rand: P ? 6 : 10 }); teil(kreis(0, 250, 280, 130), '#ffdf93', { hoch: 0.6, rand: P ? 6 : 10 }); teil(strang([[80, 170], [60, 40], [96, -60]], 20), '#8a5427', { hoch: 0.5, rand: P ? 6 : 10 }); for (const a of [-2.7, -2.1, -0.9, -0.3, 0.35, 2.7]) teil(strang([[96, -60], [96 + Math.cos(a) * 50, -76 + Math.sin(a) * 40], [96 + Math.cos(a) * 92, -52 + Math.sin(a) * 46]], 22), '#2aa35a', { hoch: 0.4, rand: P ? 5 : 9 }); g.restore(); teil(rr(-150, -210, 300, 62, 0), '#ffd23c', { hoch: 0.4, rand: P ? 0 : 10 }); schrift('AB NACH MALLE', 0, -167, 35, TINTE); });
  const hx = -420 + verschub * 0.6, puls = 1 + 0.05 * Math.sin(tt * 9);
  teil(herz(hx, -540, 118 * puls), C.band, { rand: P ? 14 : 18, hoch: 1.3 }); if (!P) strich([[hx - 74, -590], [hx - 60, -622], [hx - 34, -626]], 14, '#fff');
  // Sofa
  const x = verschub;
  teil(pf((p) => { p.moveTo(-560 + x, 1000); p.lineTo(-560 + x, 40); p.quadraticCurveTo(-540 + x, -130, -380 + x, -140); p.quadraticCurveTo(x, -170, 380 + x, -140); p.quadraticCurveTo(540 + x, -130, 560 + x, 40); p.lineTo(560 + x, 1500); p.lineTo(-560 + x, 1500); }), C.sofa, { rand: P ? 14 : 18, hoch: 1.8 });
  strich([[x - 190, -140], [x - 196, 120], [x - 190, 500]], P ? 10 : 12, P ? C.sofa2 : TINTE); strich([[x + 190, -140], [x + 196, 120], [x + 190, 500]], P ? 10 : 12, P ? C.sofa2 : TINTE);
  for (const s of [-1, 1]) teil(rr(s * 600 + x - 110, 60, 220, 1400, 90), C.sofa2, { rand: P ? 14 : 18, hoch: 1.6 });
  g.restore();
}
function tisch(y = 520) { teil(rr(-900, y, 1800, 900, 0), C.tisch, { rand: P ? 14 : 18, hoch: 2 }); teil(rr(-900, y, 1800, 46, 0), C.tisch2, { rand: P ? 0 : 12, hoch: 0.5 }); if (P) for (let i = -6; i < 7; i++) teil(kreis(i * 150 + 60, y + 170 + (i & 1) * 70, 24), '#fbd3dd', { rand: 0, hoch: 0.3 }); }
function strahlen(f1, f2, n = 22, mx = 540, my = 980) { g.fillStyle = f1; g.fillRect(0, 0, W, H); g.fillStyle = f2; const d = tt * 0.35; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + d, b = a + TAU / n / 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * 1900, my + Math.sin(a) * 1900); g.lineTo(mx + Math.cos(b) * 1900, my + Math.sin(b) * 1900); g.fill(); } }
function knall(x, y, r, f, n = 13, d = 0) { return teil(pf((p) => { for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI + d, q = (i & 1 ? 0.66 : 1) * r * (0.9 + zuf(i + n) * 0.2); p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q); } p.closePath(); }), f, { rand: P ? 12 : 16 }); }
function wort(t, ab, x, y, gr, f, d = -0.08, kn = null) { if (tt < ab) return; const s = clamp(feder(tt, ab, 3.4, 9), 0.05, 1.4); bei(x, y, d + 0.02 * Math.sin(tt * 17), s, () => { if (kn) knall(0, -gr * 0.33, gr * (0.42 + t.length * 0.17), kn); schrift(t, 0, 0, gr, f, { art: P ? 'Lucky' : 'Bangers', fett: 400, rand: P ? 22 : 20, rf: P ? '#fffdf6' : TINTE }); }); }

// ---------- Handy in deiner Hand ----------
function meinHandy(x, y, s, d, inhalt, daumen) {
  bei(x, y, d, s, () => {
    teil([strang([[-250, 1500], [-300, 900]], 210)], C.aermel, { hoch: 1.4 }); if (daumen) teil([strang([[250, 1500], [300, 900]], 210)], C.aermel, { hoch: 1.4 });
    teil([strang([[-296, 860], [-285, 700]], 150), kreis(-262, 600, 110, 150)], C.duhaut, { hoch: 1.2 }); if (daumen) teil([strang([[296, 860], [285, 700]], 150), kreis(262, 600, 110, 150)], C.duhaut, { hoch: 1.2 });
    teil(rr(-300, -540, 600, 1140, 64), '#1c1630', { hoch: 1.8, rand: P ? 14 : 18 }); const b = rr(-270, -508, 540, 1076, 40); g.save(); g.clip(b); inhalt(); g.restore();
    const dau = (s, w) => teil([strang([[s * 296, 520], [s * (262 - w * 30), 470 + w * 10], [s * ((daumen ? 180 : 232) - w * 60), (daumen ? 380 : 440) + w * 46]], 76)], C.duhaut, { hoch: 1, rand: P ? 10 : 14 });
    if (daumen) { dau(-1, Math.max(0, Math.sin(tt * 26))); dau(1, Math.max(0, -Math.sin(tt * 26))); } else dau(-1, 0);
  });
}
function profil(z) { return () => { g.fillStyle = P ? '#ffc3d6' : '#ffd1e3'; g.fillRect(-300, -540, 600, 1140); if (!P) { g.fillStyle = raster('#ff8fb8'); g.fillRect(-300, -540, 600, 500); } bei(0, 170, 0, 0.98, () => kumpel(z)); g.fillStyle = '#fff'; g.fillRect(-300, 260, 600, 340); if (!P) strich([[-300, 260], [300, 260]], 12); schrift('LENA, 24', 20, 368, 92, TINTE); g.fillStyle = '#19b54a'; g.beginPath(); g.arc(-92, 424, 14 + 3 * Math.sin(tt * 14), 0, TAU); g.fill(); schrift('online', 14, 442, 58, '#19b54a', { fett: 800 }); }; }
function chat() { g.fillStyle = P ? '#fff6ea' : '#fff'; g.fillRect(-300, -540, 600, 1140); teil(rr(-300, -540, 600, 150, 0), C.band, { rand: P ? 0 : 12, hoch: 0.6 }); schrift('KUNDE 7', 0, -436, 66, '#fff'); [['Na, wie geht’s? ♥', -300], ['Du bist süß! ♥', -110], ['Erzähl mehr! ♥', 80]].forEach(([t, y], i) => { if (tt < NACHRICHTEN[i]) return; const s = clamp(feder(tt, NACHRICHTEN[i], 3, 10), 0.05, 1.3); bei(230, y, 0, s, () => { teil(rr(-452, -62, 462, 124, 40), P ? '#ff8fb1' : '#ff5c93', { hoch: 0.7, rand: P ? 8 : 11 }); schrift(t, -221, 18, 49, '#fff', { fett: 800 }); }); }); }

// ---------- Szenen ----------
function figurbild(z, x, y, s, o = {}) { bei(x, y, o.dreh ?? 0, s, () => { raum(o.v ?? 0); if (o.mitte) o.mitte(); kumpel(z); if (o.tisch) tisch(o.tisch); }); }
function ganz(z) {
  const { i, dt, q } = einstellung(tt); const zu = 1 + 0.07 * ram(q, 0, 1), b = Math.sin(tt * 2.2) * 6;
  if (i === 0) { figurbild(z, 540 + b, 1290, 1.3 * zu, { v: b, tisch: 400 }); }
  else if (i === 1) figurbild(z, 540, 1400 - q * 20, 2.35 * zu, { v: -q * 40, dreh: -0.03 });
  else if (i === 2) { figurbild(z, 540, 1040, 1.3, { tisch: 430 }); const e = feder(tt, 1.33, 2.4, 8); meinHandy(540, 2100 - 1000 * e, 1.2, 0.05 * (1 - e) - 0.03, profil(z)); }
  else if (i === 3) { figurbild(z, 540, 860, 1.22 * zu, { v: b }); const e = feder(tt, 1.82, 2.4, 9); meinHandy(540, 2000 - 480 * e, 0.88, -0.02 + 0.015 * Math.sin(tt * 26), chat, true); }
  else if (i === 4) { figurbild(z, 510 + b, 1190, 1.17 * zu, { v: b, tisch: 560 }); }
  else if (i === 5) figurbild(z, 540, 1330, 2.05 * zu * (1 + 0.012 * Math.sin(tt * 30)), { dreh: 0.03 });
  else if (i === 6) tischnah();
  else figurbild(z, 540 + z.kopf.x, 1180, 1.34 * (1 + 0.14 * ram(tt, 5.14, 5.3)), { v: -z.kopf.x, tisch: 640 });
}
function tischnah() {
  const zi = Math.sin(tt * 88) * (tt < 4.56 ? 1 : 0.3), griff = ram(tt, 4.42, 4.56), weg = ram(tt, 4.6, 4.86);
  bei(540, 960, 0.03, 1, () => { raum(-60); teil(rr(-1000, -80, 2000, 1800, 0), C.tisch, { rand: P ? 14 : 18, hoch: 2 }); if (P) for (let k = 0; k < 40; k++) teil(kreis(-560 + (k % 8) * 160 + ((k >> 3) & 1) * 80, 60 + (k >> 3) * 170, 26), '#fbd3dd', { rand: 0, hoch: 0.3 }); else { g.fillStyle = raster(C.tisch2); g.fillRect(-600, 330, 1200, 700); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = (tt * 2.6 + k / 3) % 1; if (tt < 4.56) { g.globalAlpha = 1 - q; strich([[s * (230 + q * 170), 40 - 40 - q * 60], [s * (262 + q * 190), 150], [s * (230 + q * 170), 260 + q * 60]], 16, P ? '#fffdf6' : TINTE); g.globalAlpha = 1; } }
    bei(zi * 9 + weg * 700, 160 - weg * 640, 0.12 + zi * 0.03 + weg * 0.5, 2.05, () => { rosaHandy(); });
    if (griff > 0) { const hx = 760 - griff * 640 + weg * 700, hy = -340 + griff * 400 - weg * 640; teil([strang([[hx + 760, hy - 420], [hx + 40, hy - 30]], 130)], C.haut, { hoch: 1.4 }); bei(hx, hy, -0.95, 2.2, () => hand(C.haut, 'greif', -1)); }
  });
}
// Heft: jede Einstellung ist eine Seite aus Panels, die ineinander rutschen
const panel = (ecken, f) => { const p = pf((q) => { ecken.forEach((e, i) => q[i ? 'lineTo' : 'moveTo'](...e)); q.closePath(); }); g.save(); g.clip(p); f(); g.restore(); g.lineJoin = 'miter'; g.strokeStyle = TINTE; g.lineWidth = 18; g.stroke(p); };
function heft(z) {
  const { i, dt, q } = einstellung(tt), rein = 1 - feder(tt, SCHNITT[i], 1.6, 13), zu = 1 + 0.08 * ram(q, 0, 1);
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H);
  if (i === 0) { panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => { figurbild(z, 540, 1290, 1.3 * zu, { tisch: 400 }); }); wort('PLOPP!', 0.3, 290, 620, 150, '#ffe03a', -0.1); }
  else if (i === 1) { panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => { strahlen('#ff8fb8', '#ffb3d0'); bei(540, 1390, -0.04, 2.3 * zu, () => kumpel(z)); }); wort('SCHMATZ!', 1.1, 560, 1740, 190, '#fff', -0.07); }
  else if (i === 2) { panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => { strahlen('#19c3b0', '#4fe0cf'); const e = feder(tt, 1.33, 2.4, 8); meinHandy(540, 2100 - 1000 * e, 1.2, -0.03, profil(z)); }); }
  else if (i === 3) {
    panel([[30, 30], [1050, 30], [1050, 1010], [30, 1130]], () => { g.fillStyle = C.gruen; g.fillRect(0, 0, W, 1200); g.translate(rein * -900, 0); figurbild(z, 540, 860, 1.34 * zu, {}); });
    panel([[30, 1160], [1050, 1040], [1050, 1890], [30, 1890]], () => { strahlen('#7b2ff7', '#9a5bff', 22, 540, 1900); g.translate(rein * 900, 0); meinHandy(540, 1720, 1.0, -0.03 + 0.012 * Math.sin(tt * 26), chat, true); });
    wort('TIPP!', 2.12, 210, 1230, 130, '#ffe03a', -0.18); wort('TIPP!', 2.36, 880, 1160, 130, '#ffe03a', 0.12);
  } else if (i === 4) { panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => { strahlen('#ffe03a', '#fff07a'); g.fillStyle = raster('#ffb300'); g.fillRect(0, 1300, W, 700); bei(510, 1190, 0, 1.17 * zu, () => kumpel(z)); }); NOTEN.forEach((n, k) => wort(`+5 €`, n, [230, 330, 560][k], [1500, 1650, 1780][k], 150, '#8ff0a4', -0.1 + k * 0.08)); }
  else if (i === 5) {
    panel([[30, 30], [1050, 30], [1050, 1380], [30, 1500]], () => { strahlen('#19c36a', '#4fe08f', 22, 540, 820); g.translate(0, rein * -900); bei(540, 1290, 0.03, 1.95 * zu, () => kumpel(z)); });
    panel([[30, 1530], [1050, 1410], [1050, 1890], [30, 1890]], () => { g.fillStyle = '#ff2d78'; g.fillRect(0, 1400, W, 500); g.fillStyle = raster('#d4004f'); g.fillRect(0, 1650, W, 300); });
    wort('15 €!', 3.36, 540, 1760, 290, '#ffe03a', -0.07);
  } else if (i === 6) { panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => tischnah()); wort('BRRR!', 4.12, 300, 760, 180, '#ffe03a', -0.12); }
  else {
    panel([[30, 30], [1050, 30], [1050, 1890], [30, 1890]], () => { const n = ram(tt, 5.14, 5.3); if (n > 0.5) strahlen('#5a1fd0', '#7b2ff7', 22, 540, 1000); if (n > 0.5) bei(540 + z.kopf.x, 1210, 0, 1.52, () => kumpel(z)); else figurbild(z, 540 + z.kopf.x, 1180, 1.34, { v: -z.kopf.x }); });
    wort('PSST!', 5.16, 270, 1700, 190, '#fff', -0.12);
  }
}
function papierExtras(z) {
  const { i } = z; if (i === 0) wort('PLOPP!', 0.3, 280, 620, 120, C.lippe, -0.1); if (i === 1) wort('SCHMATZ!', 1.1, 560, 1720, 160, C.band, -0.06);
  if (i === 3) NACHRICHTEN.forEach((n, k) => { const q = clamp((tt - n) / 0.8); if (q <= 0) return; bei([150, 930, 170][k] + Math.sin(q * 5) * 20, 1230 - q * 420, (k - 1) * 0.2 + q * 0.2, clamp(feder(tt, n, 3, 9), 0.05, 1.3), () => teil(herz(0, 0, 62), C.lippe)); });
  if (i === 4 || i === 5) wort(`${Math.max(5, z.scheine * 5)} €`, i === 4 ? NOTEN[Math.max(0, z.scheine - 1)] : 3.36, 540, i === 4 ? 1660 : 1750, i === 4 ? 250 : 270, '#2f9e5b', -0.05);
  if (i === 6) wort('BRRR!', 4.12, 300, 800, 170, C.lippe, -0.12); if (i === 7) wort('PSST!', 5.16, 260, 1680, 170, C.aermel, -0.1);
}
function untertitel() {
  const u = WORTE.findLast((x) => tt >= x.ab) ?? WORTE[0], n0 = u.hook ? 4 : u.w.length > 3 ? 2 : 9, zeilen = [u.w.slice(0, n0), u.w.slice(n0)].filter((x) => x.length), gr = u.hook ? (P ? 80 : 88) : zeilen.length > 1 ? 104 : 118, art = P ? 'Lucky' : 'Bangers', ge = P ? 1 : 1.18;
  zeilen.forEach((zl, zi) => { g.font = `400 ${gr * ge}px ${art}`; const lu = gr * 0.24, br = zl.map(([w]) => g.measureText(w).width), ges = br.reduce((a, b) => a + b, 0) + lu * (zl.length - 1); let x = 540 - ges / 2; const y = (u.hook ? 260 : zeilen.length > 1 ? 262 : 300) + zi * gr * 1.22;
    if (!P && zi === 0) { const n = zeilen.length, wm = Math.max(...zeilen.map((l) => l.reduce((a, [w]) => a + g.measureText(w).width, 0) + lu * (l.length - 1))) + 90; teil(rr(540 - wm / 2, y - gr * 1.08, wm, gr * 1.22 * n + 34, 10), '#fff', { rand: 14 }); }
    zl.forEach(([w, ab], k) => { const nx = u.w[u.w.findIndex((q) => q[0] === w) + 1]?.[1] ?? 99, an = tt >= ab && tt < nx, da = tt >= ab; bei(x + br[k] / 2, y, P ? (zuf(ab * 9 + k) - 0.5) * 0.07 : 0, an ? 1 + 0.12 * Math.exp(-(tt - ab) * 9) : 1, () => {
      if (P) { teil(rr(-br[k] / 2 - 12, -gr * 0.82, br[k] + 24, gr * 1.02, 6), an ? '#ffd23c' : '#fffdf6', { rand: 0, hoch: 0.7 }); schrift(w, 0, 0, gr, da || u.hook ? TINTE : '#a49c93', { art, fett: 400 }); }
      else schrift(w, 0, 0, gr * ge, an ? '#ff2d78' : da || u.hook ? TINTE : '#b3adc0', { art, fett: 400 }); }); x += br[k] + lu; }); });
}
export async function start(c, stil) {
  g = c.getContext('2d'); P = stil === 'papier'; C = F[stil]; muster();
  return async (t) => {
    tt = P ? Math.floor(t * 15 + 0.001) / 15 : t; // Papier: 15 Bilder pro Sekunde wie Stopmotion
    const z = spiel(tt); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (P) {
      const n = Math.floor(t * 15 + 0.001); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); g.translate((zuf(n) - 0.5) * 5, (zuf(n + 50) - 0.5) * 5);
      ganz(z); papierExtras(z); g.restore(); untertitel();
      g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.75; g.translate(-zuf(n + 7) * 500, -zuf(n + 8) * 500); g.fillStyle = g.createPattern(KORN, 'repeat'); g.fillRect(0, 0, W + 512, H + 512); g.restore();
      const v = g.createRadialGradient(440, 760, 500, 540, 960, 1350); v.addColorStop(0, 'rgba(255,236,200,0.10)'); v.addColorStop(1, 'rgba(40,10,40,0.42)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    } else { heft(z); untertitel(); }
    const b = Math.exp(-Math.max(0, tt - 1.33) * 16); if (tt >= 1.33 && b > 0.02) { g.fillStyle = `rgba(255,255,255,${b * 0.85})`; g.fillRect(0, 0, W, H); }
  };
}
