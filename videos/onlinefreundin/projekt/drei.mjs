// 3D-Szene Folge 23 „Dein Kumpel ist online eine Frau“: Wohnzimmer, Küche, Fotowand und zwei Schlafzimmer nebeneinander auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/fuesse/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const raus = (x) => 1 - (1 - clamp(x)) ** 3;
const backOut = (x) => { const c = 2.2; x = clamp(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let saat = 21;
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);

// ---------- Bauhelfer ----------
let G;
const mats = {};
const std = (farbe, o = {}) => (mats[farbe + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, ...o }));
function netz(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, schatten = true) {
  const n = new THREE.Mesh(geo, typeof m === 'string' ? std(m) : m);
  n.position.set(x, y, z); n.rotation.set(rx, ry, rz);
  n.castShadow = schatten; n.receiveShadow = true; G.add(n); return n;
}
const rbox = (w, h, d, r = 0.015) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const kiste = (w, h, d, m, x, y, z, ry = 0, r = 0.01) => netz(rbox(w, h, d, r), m, x, y, z, 0, ry);
const zyl = (r1, r2, h, m, x, y, z, n = 24) => netz(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const kugel = (r, m, x, y, z) => netz(new THREE.SphereGeometry(r, 20, 14), m, x, y, z);
const flaeche = (w, h, m, x, y, z, rx = 0, ry = 0) => netz(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry, 0, false);

// ---------- Texturen ----------
const nachSchrift = [];
function tex(w, h, malen, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  const neu = () => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); malen(g, w, h); t.needsUpdate = true; };
  neu(); nachSchrift.push(neu); t.userData.neu = neu; return t;
}
const SCHRIFT = "'Inter', 'DejaVu Sans', Arial, sans-serif";
const weich = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const rausch = (g, w, h, n, f, gr = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = f(); const s = 1 + zufall() * gr; g.fillRect(zufall() * w, zufall() * h, s, s); } };

// ---------- Figuren ----------
const FIG_EINHEITEN = 770, VB = { x: -380, y: -900, w: 760, h: 930 };
const spriteTex = {};
function sprTex(name) {
  if (spriteTex[name]) return spriteTex[name];
  const img = document.getElementById(`spr_${name}`);
  if (!img) throw new Error(`Sprite ${name} fehlt`);
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const fertig = () => { t.needsUpdate = true; };
  if (img.complete && img.naturalWidth) fertig(); else img.addEventListener('load', fertig);
  return (spriteTex[name] = t);
}
function figur(hoehe, vb = VB) {
  const k = hoehe / FIG_EINHEITEN, w = vb.w * k, h = vb.h * k;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate((vb.x + vb.w / 2) * k, -(vb.y + vb.h / 2) * k, 0);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, color: '#f4ece4' });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  G.add(m); return m;
}
function zeigeFigur(m, name, pos, cam, { zeit = 0, wippen = 0 } = {}) {
  m.visible = true;
  const t = sprTex(name); m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true;
  m.position.copy(pos); m.position.y += Math.abs(Math.sin(zeit * 9)) * wippen;
  m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), Math.sin(zeit * 1.7) * 0.012);
  m.scale.set(1, 1 + Math.sin(zeit * 2.6) * 0.012, 1);
}

const SETS = {};
function ort(szene, name, bau) { const g = new THREE.Group(); g.position.x = OX[name]; szene.add(g); G = g; bau(); SETS[name] = g; G = szene; }
const holz = (f) => phys({ color: f, roughness: 0.55, clearcoat: 0.25 });
const text = (g, t, x, y, gr, f, ge = 900) => { g.fillStyle = f; g.font = `${ge} ${gr}px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(t, x, y); };
const tafelBild = (w, h, malen) => new THREE.MeshStandardMaterial({ map: tex(w, h, malen), roughness: 0.7 });
const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.4, ...o });
const STAHL = phys({ color: '#d8dce0', metalness: 0.9, roughness: 0.3 });
const LAMPE = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff2dc', emissiveIntensity: 1.5 });
const leinwand = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, ...o });
const innen = (m) => { m.castShadow = false; return m; };
// Wand aus vier Teilen um eine Öffnung [x, y, w, h] (Mitte x, Unterkante y), Ebene z
function wandLoch(W, H, [lx, ly, lw, lh], z, mat, d = 0.08) {
  const l = -W / 2, r = W / 2, a = lx - lw / 2, b = lx + lw / 2;
  innen(kiste(a - l, H, d, mat, (l + a) / 2, H / 2, z, 0, 0.002)); innen(kiste(r - b, H, d, mat, (r + b) / 2, H / 2, z, 0, 0.002));
  if (ly > 0) innen(kiste(lw, ly, d, mat, lx, ly / 2, z, 0, 0.002));
  innen(kiste(lw, H - ly - lh, d, mat, lx, (H + ly + lh) / 2, z, 0, 0.002));
}
const dielen = (hell, dunkel, rep) => tex(512, 512, (g, w, h) => { g.fillStyle = hell; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${i % 2 ? '255,235,200' : '80,45,20'},${0.05 + (i % 3) * 0.04})`; g.fillRect(i * 64, 0, 64, h); g.fillStyle = dunkel; g.fillRect(i * 64, 0, 3, h); g.fillRect(i * 64, (i * 173) % 512, 64, 3); } rausch(g, w, h, 900, () => 'rgba(90,50,20,0.18)', 2); }, rep);
const streifen = (a, b, rep) => tex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 30, h); }, rep);
const beid = (t, f = '#c4c4c4') => new THREE.MeshStandardMaterial({ map: t, color: f, roughness: 0.8, side: THREE.DoubleSide });
const gruppe = (bau, eltern = G) => { const g = new THREE.Group(), alt = G; eltern.add(g); G = g; bau(g); G = alt; return g; };
const bildEl = (n) => document.getElementById(`spr_${n}`);
// Sprite in eine Textur malen (Mitte x, y; Höhe h)
const male = (g, n, x, y, h, dreh = 0, spiegel = 1) => { const i = bildEl(n); if (!i?.complete || !i.naturalWidth) return; const b = h * i.naturalWidth / i.naturalHeight; g.save(); g.translate(x, y); g.rotate(dreh); g.scale(spiegel, 1); g.drawImage(i, -b / 2, -h / 2, b, h); g.restore(); };
const rund = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const PINK = '#ff4f8b', LILA = '#8a3ff0', ROT = '#d8352b', INK = '#2d2a3e';
// ---------- Orte ----------
const OX = { studio: 0, kueche: 60, foto: 120, zimmer: 180 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile
const SY = -0.34; // Fußpunkt einer sitzenden Figur (nur Oberkörper)
const TY = 0.63; // Tischplatte im Wohnzimmer

// ---------- Handy: eine Textur, der Zustand sagt, was darauf steht ----------
const hz = { m: 'lena', n: 0 };
const herz2 = (g, x, y, s, f, rand = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-46, 0, -36, -34, -14, -34); g.bezierCurveTo(-4, -34, 0, -24, 0, -18); g.bezierCurveTo(0, -24, 4, -34, 14, -34); g.bezierCurveTo(36, -34, 46, 0, 0, 30); g.closePath(); if (rand) { g.lineWidth = rand; g.strokeStyle = INK; g.stroke(); } g.fillStyle = f; g.fill(); g.restore(); };
const kopfz = (g, w, t, f) => { g.fillStyle = f; g.fillRect(0, 0, w, 170); text(g, t, w / 2, 122, t.length > 12 ? 54 : 66, '#fff'); };
const PROFIL = { lena: ['LENA, 24', 'l_kuss', ['#ff9fc4', '#ffd9a8']], sophie: ['SOPHIE, 25', 'r_kuss', ['#9fe0b4', '#fff0b0']] };
const kopfBild = (g, n, cx, cy, h) => male(g, n, cx, cy + 0.247 * h, h); // Gesicht der Figur liegt bei cx, cy
const blase = (g, x, y, w, h, f, li) => { rund(g, x, y, w, h, 42, f); g.beginPath(); if (li) { g.moveTo(x + 40, y + h - 20); g.lineTo(x + 8, y + h + 62); g.lineTo(x + 120, y + h - 6); } else { g.moveTo(x + w - 40, y + h - 20); g.lineTo(x + w - 8, y + h + 62); g.lineTo(x + w - 120, y + h - 6); } g.fill(); };
const punkte = (g, x, y) => { rund(g, x, y, 270, 130, 44, '#fff'); g.fillStyle = '#8fa39a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 70 + i * 64, y + 65, 19, 0, 7); g.fill(); } };
const kreisBild = (g, n, x, y, r, f) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); g.clip(); kopfBild(g, n, x, y + r * 0.12, r * 7.4); g.restore(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const sonnenbild = (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#5b3fa8'); v.addColorStop(0.35, '#f0567a'); v.addColorStop(0.62, '#ffb347'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#fff0a6'; g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.2, 0, 7); g.fill(); g.fillStyle = '#2f6fa8'; g.fillRect(0, h * 0.6, w, h); g.fillStyle = '#ffd98a'; for (let i = 0; i < 7; i++) g.fillRect(w / 2 - w * (0.17 - i * 0.02), h * (0.63 + i * 0.035), w * (0.34 - i * 0.04), h * 0.012); g.fillStyle = '#e8c98a'; g.beginPath(); g.ellipse(w / 2, h * 1.02, w * 0.8, h * 0.16, 0, 0, 7); g.fill(); g.strokeStyle = '#241b3a'; g.lineCap = 'round'; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(w * 0.9, h); g.quadraticCurveTo(w * 0.84, h * 0.5, w * 0.93, h * 0.24); g.stroke(); g.lineWidth = w * 0.022; for (const a of [2.5, 3.1, 3.7, 4.4, 5.2, 6.0]) { g.beginPath(); g.moveTo(w * 0.93, h * 0.24); g.quadraticCurveTo(w * 0.93 + Math.cos(a) * w * 0.16, h * 0.24 + Math.sin(a) * w * 0.16 - 10, w * 0.93 + Math.cos(a) * w * 0.26, h * 0.24 + Math.sin(a) * w * 0.2 + w * 0.09); g.stroke(); } };
const mia = (g, w, mitte) => { g.fillStyle = '#e4dcfa'; g.fillRect(0, 0, w, 1160); g.fillStyle = LILA; g.fillRect(0, 0, w, 200); kreisBild(g, 'm_kuss', 104, 102, 78, '#ffd3e6'); text(g, 'MIA, 23', 358, 126, 74, '#fff'); mitte(); };
const MAL = {
  lena: (g, w, h, n, art = 'lena') => { const [name, bild, [a, b]] = PROFIL[art]; const v = g.createLinearGradient(0, 0, 0, 760); v.addColorStop(0, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, 0, w, 760); g.save(); g.beginPath(); g.rect(0, 0, w, 760); g.clip(); kopfBild(g, bild, w / 2 - 10, 370, 2050); g.restore(); g.fillStyle = '#fff'; g.fillRect(0, 740, w, 420); text(g, name, w / 2, 846, name.length > 8 ? 82 : 98, INK); g.fillStyle = '#25b85f'; g.beginPath(); g.arc(178, 900, 15, 0, 7); g.fill(); text(g, 'online', 294, 918, 52, '#25b85f'); g.fillStyle = '#e9e5ee'; g.beginPath(); g.arc(160, 1042, 84, 0, 7); g.fill(); text(g, '✕', 160, 1076, 96, '#8f889c'); g.fillStyle = PINK; g.beginPath(); g.arc(400, 1042, 92, 0, 7); g.fill(); herz2(g, 400, 1048, 1.75, '#fff'); },
  sophie: (g, w, h, n) => MAL.lena(g, w, h, n, 'sophie'),
  chat: (g, w, h, n) => { g.fillStyle = '#ffe6ef'; g.fillRect(0, 0, w, h); kopfz(g, w, 'KUNDE 7', PINK); const Z = ['Na, wie geht’s? ♥', 'Du bist süß! ♥', 'Erzähl mehr! ♥']; for (let i = 0; i < Math.min(3, n); i++) { const y = 215 + i * 300; blase(g, 34, y, 492, 140, PINK, false); text(g, Z[i], 280, y + 92, 52, '#fff'); rund(g, 34, y + 160, 210, 94, 40, '#1f9d55'); text(g, '+5 €', 139, y + 230, 66, '#fff'); } },
  stapel: (g, w, h, n) => { g.fillStyle = '#ffe6ef'; g.fillRect(0, 0, w, h); kopfz(g, w, 'GESENDET', PINK); for (let i = 0; i < n; i++) { const x = 24 + (i % 4) * 131, y = 200 + Math.floor(i / 4) * 134; blase(g, x, y, 118, 82, i % 3 ? PINK : LILA, i % 2); herz2(g, x + 59, y + 44, 0.72, '#fff'); } rund(g, 24, 900, 512, 220, 44, '#1f9d55'); text(g, `${n} × 5 €`, w / 2, 1046, 108, '#fff'); },
  echt: (g, w, h, n) => { g.fillStyle = '#dff0e6'; g.fillRect(0, 0, w, h); kopfz(g, w, 'KUNDE 12', '#1f7a5c'); g.fillStyle = '#9fb7ab'; g.beginPath(); g.arc(w / 2, 330, 92, 0, 7); g.fill(); text(g, '?', w / 2, 378, 140, '#fff'); if (!n) punkte(g, 40, 560); else { blase(g, 26, 500, 508, 340, '#fff', true); text(g, 'Bist du', w / 2, 636, 108, INK); text(g, 'echt?', w / 2, 768, 142, ROT); } },
  sucher: (g, w, h) => { g.save(); g.beginPath(); g.rect(0, 90, w, 860); g.clip(); g.translate(0, 90); sonnenbild(g, w, 860); male(g, 'l_hinten', w / 2, 760, 1500); g.restore(); g.fillStyle = '#17151d'; g.fillRect(0, 0, w, 90); g.fillRect(0, 950, w, 210); g.fillStyle = ROT; g.beginPath(); g.arc(60, 46, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 1054, 74, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#17151d'; g.beginPath(); g.arc(w / 2, 1054, 58, 0, 7); g.stroke(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.strokeRect(150, 250, 260, 300); },
  foto: (g, w, h) => { g.fillStyle = '#dff0e6'; g.fillRect(0, 0, w, h); kopfz(g, w, 'KUNDE 12', '#1f7a5c'); rund(g, 56, 206, 478, 700, 40, '#fff'); g.save(); g.beginPath(); g.roundRect(76, 226, 438, 660, 28); g.clip(); g.translate(76, 226); sonnenbild(g, 438, 660); male(g, 'l_hinten', 219, 560, 1080); g.restore(); blase(g, 150, 940, 384, 130, PINK, false); text(g, 'Klar! ♥', 342, 1030, 78, '#fff'); },
  anruf: (g, w, h, n) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#3b2f63'); v.addColorStop(1, '#16122b'); g.fillStyle = v; g.fillRect(0, 0, w, h); for (let i = 3; i > 0; i--) { g.fillStyle = `rgba(255,255,255,${0.09 + (n % 3 === i % 3) * 0.1})`; g.beginPath(); g.arc(w / 2, 400, 120 + i * 44, 0, 7); g.fill(); } g.fillStyle = '#c9bfe6'; g.beginPath(); g.arc(w / 2, 400, 126, 0, 7); g.fill(); text(g, '?', w / 2, 466, 190, '#3b2f63'); text(g, 'KUNDE 18', w / 2, 730, 84, '#fff'); text(g, 'ruft an …', w / 2, 812, 58, '#cfc5ee', 700); for (const [x, f, d] of [[150, '#e23d4d', 2.35], [410, '#2fc26a', 0]]) { g.fillStyle = f; g.beginPath(); g.arc(x, 990, 92, 0, 7); g.fill(); g.save(); g.translate(x, 990); g.rotate(d); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-42, -34); g.bezierCurveTo(-40, 16, -14, 42, 36, 44); g.lineTo(46, 22); g.lineTo(20, 6); g.lineTo(8, 16); g.bezierCurveTo(-6, 8, -14, 0, -18, -12); g.lineTo(-8, -24); g.lineTo(-22, -48); g.closePath(); g.fill(); g.restore(); } },
  loesch: (g, w, h, n) => { MAL.lena(g, w, h, 0); if (!n) { g.fillStyle = 'rgba(20,16,34,0.55)'; g.fillRect(0, 0, w, h); rund(g, 30, 380, 500, 440, 44, '#fff'); text(g, 'Profil', w / 2, 480, 74, INK); text(g, 'löschen?', w / 2, 566, 88, INK); rund(g, 70, 630, 420, 150, 44, ROT); text(g, 'LÖSCHEN', w / 2, 730, 76, '#fff'); } else { g.fillStyle = 'rgba(235,232,240,0.86)'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, 560); g.rotate(-0.2); g.lineWidth = 20; g.strokeStyle = ROT; g.strokeRect(-256, -92, 512, 184); text(g, 'GELÖSCHT', 0, 34, 88, ROT); g.restore(); } },
  geheim: (g, w, h, n) => { const a = 'Schlaf gut,', b = 'Schatz. ♥'; g.fillStyle = '#fbe3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5f9b'; g.fillRect(0, 0, w, 200); text(g, 'AN:', 100, 128, 66, '#fff'); g.save(); g.translate(560, 40); g.rotate(-0.42); rund(g, -400, 40, 520, 150, 75, '#e9b994'); g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.roundRect(-400, 40, 520, 150, 75); g.stroke(); rund(g, -384, 66, 84, 92, 34, '#f7d9c4'); g.restore(); blase(g, 26, 420, 508, 330, '#ff5f9b', false); text(g, a.slice(0, n), w / 2, 556, 84, '#fff'); text(g, b.slice(0, Math.max(0, n - a.length)), w / 2, 680, 92, '#fff'); if (n > 20) { text(g, 'gesendet ✓✓', 370, 890, 50, '#a0547a'); } rund(g, 26, 960, 508, 150, 60, n > 20 ? '#1f9d55' : '#d9c4d0'); text(g, 'SENDEN', w / 2, 1062, 78, '#fff'); },
  mia: (g, w) => mia(g, w, () => { blase(g, 26, 330, 508, 330, '#fff', true); text(g, 'Schlaf gut,', w / 2, 466, 84, INK); text(g, 'Schatz. ♥', w / 2, 590, 92, PINK); herz2(g, 150, 900, 1.9, LILA); herz2(g, 290, 950, 2.7, PINK); herz2(g, 430, 880, 1.6, LILA); }),
  rech: (g, w, h, n) => mia(g, w, () => { blase(g, 26, 240, 440, 130, '#fff', true); text(g, 'Schlaf gut, Schatz. ♥', 246, 322, 37, INK); if (!n) punkte(g, 40, 480); else { blase(g, 26, 480, 508, 380, '#fff', true); text(g, 'Macht', w / 2, 612, 104, INK); text(g, '5 €.', w / 2, 792, 190, ROT); rund(g, 26, 970, 508, 150, 60, '#1f9d55'); text(g, 'BEZAHLEN', w / 2, 1070, 72, '#fff'); } }),
  konto: (g, w, h, n) => { g.fillStyle = '#eef1f6'; g.fillRect(0, 0, w, h); kopfz(g, w, 'MEIN KONTO', '#2b3a67'); rund(g, 30, 210, 500, 300, 40, n > 0 ? '#fff' : '#ffdcd8'); text(g, 'Kontostand', w / 2, 292, 50, '#6b6f80', 700); text(g, `${n} €`, w / 2, 442, 150, n > 0 ? INK : ROT); rund(g, 30, 550, 500, 380, 40, '#fff'); kreisBild(g, 'm_kuss', 130, 660, 74, '#ffd3e6'); text(g, 'an Mia', 360, 684, 82, INK); text(g, `−${700 - n} €`, w / 2 - 14, 872, 120, ROT); },
  bruch: (g, w, h, n) => mia(g, w, () => { g.fillStyle = '#2a2140'; g.fillRect(0, 200, w, 960); for (const li of [-1, 1]) { g.save(); g.translate(w / 2 + li * n * 7, 660 + n * 5); g.rotate(li * n * 0.035); g.beginPath(); const z = [[0, -330], [-34, -190], [30, -90], [-26, 20], [28, 120], [0, 330]]; g.moveTo(li * 420, -400); z.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(li * 420, 400); g.closePath(); g.clip(); herz2(g, 0, 10, 6.4, '#ff3d6e'); g.restore(); } }),
};
const handyTex = tex(560, 1160, (g, w, h) => { g.fillStyle = '#f3efe8'; g.fillRect(0, 0, w, h); MAL[hz.m](g, w, h, hz.n); });
const scheinTex = (n, f, d) => tex(256, 128, (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = d; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); text(g, `${n} €`, w / 2, 90, n > 9 ? 64 : 76, d); });
const s100 = scheinTex(100, '#8cc98f', '#23502a');
const stapelMat = (t) => { const s = new THREE.MeshStandardMaterial({ map: tex(16, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = '#d5ded9'; g.fillRect(0, y, w, 5); g.fillStyle = '#6f8f80'; g.fillRect(0, y + 5, w, 3); } }), roughness: 0.8 }), o = beid(t); return [s, s, o, o, s, s]; };
const plakatRahmen = (name, x, y, z, w, h) => gruppe((g) => { g.position.set(x, y, z); kiste(w + 0.05, h + 0.05, 0.03, holz('#6d4426'), 0, 0, 0); innen(flaeche(w, h, new THREE.MeshBasicMaterial({ map: sprTex(name), toneMapped: false, color: '#e0dbd2' }), 0, 0, 0.018)); });
const herzForm = (() => { const f = new THREE.Shape(), s = 0.001; f.moveTo(0, -30 * s); f.bezierCurveTo(-46 * s, 0, -36 * s, 34 * s, -14 * s, 34 * s); f.bezierCurveTo(-4 * s, 34 * s, 0, 24 * s, 0, 18 * s); f.bezierCurveTo(0, 24 * s, 4 * s, 34 * s, 14 * s, 34 * s); f.bezierCurveTo(36 * s, 34 * s, 46 * s, 0, 0, -30 * s); const g = new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 16 }); g.center(); return g; })();
const HERZROT = phys({ color: '#ff3d6e', roughness: 0.25, clearcoat: 0.8, emissive: '#ff2f63', emissiveIntensity: 0.25 }), HERZLILA = phys({ color: '#8a3ff0', roughness: 0.3, emissive: '#8a3ff0', emissiveIntensity: 1.4 });
// Rosa Zweithandy mit leuchtendem Herz und Fragezeichen
const rosaHandy = () => gruppe((g) => { kiste(0.1, 0.2, 0.014, phys({ color: '#ff5f9b', roughness: 0.3, clearcoat: 0.6 }), 0, 0, 0, 0, 0.014); g.userData.s = innen(flaeche(0.086, 0.18, new THREE.MeshBasicMaterial({ map: tex(280, 580, (c, w, h) => { c.fillStyle = '#ffd9e8'; c.fillRect(0, 0, w, h); herz2(c, w / 2, 180, 2.6, '#ff3d6e'); text(c, '???', w / 2, 420, 120, INK); }), toneMapped: false }), 0, 0, 0.008)); });
const strauss = (x, z, f, y0 = 0, gr = 1) => gruppe((g) => { g.position.set(x, y0, z); g.scale.setScalar(gr); innen(netz(new THREE.CylinderGeometry(0.13, 0.035, 0.34, 20, 1, true), std('#fff6e6', { side: THREE.DoubleSide }), 0, 0.17, 0)); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = Math.sqrt(i / 11) * 0.13; const b = kugel(0.052, i % 4 === 3 ? '#fff3f7' : f, Math.sin(a) * q, 0.42 - q * 0.5 + (i % 3) * 0.02, Math.cos(a) * q); b.scale.set(1, 0.82, 1); kugel(0.02, '#ffd23f', Math.sin(a) * q * 1.12, 0.455 - q * 0.5 + (i % 3) * 0.02, Math.cos(a) * q * 1.12 + 0.02); } for (let i = 0; i < 6; i++) { const b = kugel(0.05, '#3f8f45', Math.sin(i * 1.05) * 0.14, 0.33, Math.cos(i * 1.05) * 0.14); b.scale.set(0.5, 1.4, 0.5); } innen(kiste(0.12, 0.04, 0.09, std('#ff4f8b'), 0, 0.1, 0.02, 0, 0.01)); });

function baueOrte(szene) {
  // ---- WG-Wohnzimmer aus Folge 22, jetzt mit Schminktisch
  ort(szene, 'studio', () => {
    flaeche(8, 7, leinwand(dielen('#c99561', '#8a5a32', [4, 3])), 0, 0, 0.6, -Math.PI / 2);
    netz(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 60), leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#f2e3cf'; g.fillRect(0, 0, w, h); rausch(g, w, h, 2600, () => 'rgba(180,140,100,0.35)', 3); }, [3, 3])), 0, 0.01, 0.45);
    flaeche(8, 3.4, leinwand(streifen('#2f8a86', '#2a7e7b', [9, 1])), 0, 1.7, -1.75); innen(kiste(8, 0.14, 0.04, '#f6efe2', 0, 0.07, -1.73));
    for (const s of [-1, 1]) flaeche(7, 3.4, std('#2c817d'), s * 2.6, 1.7, 1, 0, -s * Math.PI / 2);
    const sofa = std('#f0b32e', { roughness: 0.95 }), sofaD = std('#dd9f1f', { roughness: 0.95 });
    kiste(2.1, 0.3, 0.85, sofaD, 0, 0.24, -1.15, 0, 0.07); for (const s of [-1, 1]) { kiste(0.88, 0.17, 0.74, sofa, s * 0.45, 0.42, -1.08, 0, 0.07); kiste(0.9, 0.52, 0.24, sofa, s * 0.46, 0.74, -1.45, 0, 0.1); kiste(0.24, 0.52, 0.86, sofaD, s * 1.08, 0.36, -1.14, 0, 0.1); }
    const ki = netz(herzForm, std('#ff5f9b', { roughness: 0.95 }), 0.66, 0.78, -1.22, 0, -0.3, 0.2); ki.scale.set(5.2, 5.2, 7);
    // Schminktisch mit rosa Tuch: Lippenstift, Parfüm, Pinsel, Puderdose
    const tuch = std('#f59ab9', { roughness: 0.95 }); kiste(1.34, TY - 0.04, 0.5, tuch, 0, (TY - 0.04) / 2, -0.08, 0, 0.03); for (let i = 0; i < 17; i++) netz(new THREE.CylinderGeometry(0.036, 0.05, TY - 0.05, 12), tuch, -0.63 + i * 0.079, (TY - 0.05) / 2, 0.16);
    kiste(1.42, 0.045, 0.58, phys({ color: '#fff6ee', roughness: 0.3, clearcoat: 0.6 }), 0, TY - 0.022, -0.08, 0, 0.02);
    const gold = phys({ color: '#ffc83d', metalness: 0.6, roughness: 0.3 }); zyl(0.017, 0.017, 0.06, gold, -0.5, TY + 0.03, 0.08); zyl(0.012, 0.012, 0.035, phys({ color: '#e3274f', roughness: 0.3 }), -0.5, TY + 0.075, 0.08);
    kiste(0.07, 0.085, 0.045, phys({ color: '#c9a8ff', roughness: 0.1, transparent: true, opacity: 0.85 }), -0.6, TY + 0.043, -0.02, 0.3); kiste(0.03, 0.03, 0.03, gold, -0.6, TY + 0.1, -0.02, 0.3);
    zyl(0.035, 0.03, 0.09, '#39c6d6', 0.6, TY + 0.045, -0.12); for (let i = 0; i < 4; i++) { const b = zyl(0.005, 0.005, 0.15, holz('#6d4426'), 0.585 + i * 0.011, TY + 0.13, -0.12 + (i % 2) * 0.01, 8); b.rotation.z = (i - 1.5) * -0.16; const q = kugel(0.017, ['#ff5f86', '#8fc6f5', '#ff5f86', '#33283f'][i], 0.56 + i * 0.029, TY + 0.21, -0.12); q.scale.y = 1.4; }
    // Ringlicht auf Stativ
    D.ring = gruppe((g) => { innen(netz(new THREE.TorusGeometry(0.25, 0.026, 16, 72), LAMPE, 0, 1.5, 0)); netz(new THREE.TorusGeometry(0.25, 0.037, 12, 72), '#23202a', 0, 1.5, -0.02); zyl(0.014, 0.014, 1.2, '#23202a', 0, 0.64, 0, 12); });
    // Leuchtherz
    D.neon = gruppe((g) => { g.position.set(-0.02, 1.86, -1.7); innen(flaeche(0.74, 0.62, new THREE.MeshBasicMaterial({ map: tex(592, 496, (c, w, h) => { c.lineJoin = 'round'; for (const [b, f] of [[46, 'rgba(255,79,139,0.22)'], [26, 'rgba(255,79,139,0.55)'], [11, '#ffd9e8']]) { c.save(); c.translate(w / 2, h / 2 + 10); c.scale(5.4, 5.4); c.lineWidth = b / 5.4; c.strokeStyle = f; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-46, 0, -36, -34, -14, -34); c.bezierCurveTo(-4, -34, 0, -24, 0, -18); c.bezierCurveTo(0, -24, 4, -34, 14, -34); c.bezierCurveTo(36, -34, 46, 0, 0, 30); c.closePath(); c.stroke(); c.restore(); } }), transparent: true, toneMapped: false }), 0, 0, 0)); });
    D.plakat = plakatRahmen('plakat', 0.76, 1.42, -1.72, 0.46, 0.69); D.plakatTop = plakatRahmen('plakat_top', 0.76, 1.42, -1.72, 0.46, 0.69);
    zyl(0.15, 0.11, 0.26, '#f6efe2', 1.6, 0.13, -1.3); for (let i = 0; i < 9; i++) { const b = kugel(0.15, i % 2 ? '#3f8f45' : '#57a852', 1.6 + Math.cos(i * 2.3) * 0.17, 0.5 + i * 0.08, -1.3 + Math.sin(i * 2.3) * 0.13); b.scale.set(0.7, 1.25, 0.45); b.rotation.z = Math.cos(i * 2.3) * -0.6; }
    // Regal links mit Sträußen der Verehrer
    kiste(0.9, 0.035, 0.24, holz('#a9683a'), -0.95, 1.18, -1.62); for (const s of [-1, 1]) kiste(0.03, 0.14, 0.18, holz('#6d4426'), -0.95 + s * 0.34, 1.1, -1.63);
    D.blumen = [strauss(-0.72, -1.6, '#ff5f86', 1.2, 0.8), strauss(-1.12, -1.6, '#b06bff', 1.2, 0.8), strauss(1.02, -0.55, '#ff8a3d', 0, 1.35), strauss(-1.0, -0.4, '#ff5f86', 0, 1.35), strauss(-1.4, -0.75, '#ffd23f', 0, 1.35), strauss(1.36, -0.2, '#ff5f86', 0, 1.35), strauss(-0.5, -0.24, '#ff5f86', TY, 0.72)];
    // Suchspiel: dein eigenes Handy mit lila Herz auf der Sofalehne
    D.suche = gruppe((g) => { g.position.set(0.98, 0.72, -0.9); g.rotation.set(-0.35, -0.25, 0); kiste(0.095, 0.19, 0.012, '#1b1b1f', 0, 0, 0, 0, 0.01); innen(flaeche(0.083, 0.172, new THREE.MeshBasicMaterial({ color: '#2a1f4a', toneMapped: false }), 0, 0, 0.007)); innen(netz(herzForm, HERZLILA, 0, 0.01, 0.012)).scale.set(0.8, 0.8, 0.4); });
    D.stapel100 = Array.from({ length: 7 }, () => netz(new THREE.BoxGeometry(0.19, 1, 0.1), stapelMat(s100), 0, -5, 0));
    D.frage = gruppe(() => { kiste(0.24, 0.17, 0.008, std('#ff5f9b'), 0, 0, 0, 0, 0.004); innen(flaeche(0.225, 0.155, new THREE.MeshStandardMaterial({ map: tex(450, 310, (g, w, h) => { g.fillStyle = '#ff5f9b'; g.fillRect(0, 0, w, h); text(g, '???', w / 2, 226, 210, '#fff'); }), roughness: 0.8 }), 0, 0, 0.006)); });
    D.block = gruppe(() => { kiste(0.56, 0.34, 0.26, std('#b3261e', { roughness: 0.55 }), 0, 0.17, 0, 0, 0.03); innen(flaeche(0.52, 0.3, new THREE.MeshStandardMaterial({ map: tex(520, 300, (g, w, h) => { g.fillStyle = '#c22f26'; g.fillRect(0, 0, w, h); text(g, 'BIS ZU', w / 2, 72, 54, '#ffd9d2'); text(g, '5 JAHRE', w / 2, 188, 116, '#fff'); text(g, 'KNAST', w / 2, 270, 66, '#fff'); }), roughness: 0.7 }), 0, 0.17, 0.132)); });
    D.gitter = gruppe(() => { for (let i = 0; i < 7; i++) zyl(0.019, 0.019, 2.6, STAHL, -0.6 + i * 0.2, 1.3, 0, 16); for (const y of [0.35, 2.05]) kiste(1.5, 0.05, 0.03, STAHL, 0, y, 0, 0, 0.005); });
  });
  // ---- Küche: Oma strickt und telefoniert
  ort(szene, 'kueche', () => {
    flaeche(6, 6, leinwand(tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e3d6' : '#c7b89c'; g.fillRect(i * 64, j * 64, 64, 64); } }, [3, 3])), 0, 0, 0, -Math.PI / 2);
    flaeche(6, 2.9, std('#f3c9a8'), 0, 1.45, -2.1); for (const s of [-1, 1]) flaeche(6, 2.9, std('#e9bb97'), s * 2.4, 1.45, 0, 0, -s * Math.PI / 2);
    kiste(4.4, 0.86, 0.6, phys({ color: '#3f9c94', roughness: 0.45 }), 0, 0.43, -1.78, 0, 0.02); kiste(4.44, 0.05, 0.64, holz('#d9b07a'), 0, 0.885, -1.77, 0, 0.012); for (let i = 0; i < 5; i++) { kiste(0.76, 0.66, 0.02, phys({ color: '#4fb0a7', roughness: 0.4 }), -1.68 + i * 0.84, 0.42, -1.475, 0, 0.02); kiste(0.2, 0.02, 0.03, STAHL, -1.68 + i * 0.84, 0.68, -1.455); }
    innen(kiste(1.2, 0.95, 0.05, '#ffffff', -0.75, 1.72, -2.07)); innen(flaeche(1.08, 0.83, new THREE.MeshBasicMaterial({ map: tex(276, 212, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#9fd4f5'); v.addColorStop(1, '#fdf0cf'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb56a'; g.beginPath(); g.ellipse(80, 220, 140, 60, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(134, 0, 8, h); }), toneMapped: false }), -0.75, 1.72, -2.03));
    zyl(0.1, 0.09, 0.17, phys({ color: '#d8453b', roughness: 0.3, clearcoat: 0.7 }), 0.62, 0.995, -1.75); zyl(0.07, 0.07, 0.2, '#ffd23f', -1.0, 1.01, -1.72);
    innen(netz(new THREE.ConeGeometry(0.3, 0.22, 32, 1, true), std('#e0412f', { side: THREE.DoubleSide }), 0, 2.36, -0.4)); innen(kugel(0.08, LAMPE, 0, 2.28, -0.4)); innen(zyl(0.008, 0.008, 0.5, '#333', 0, 2.7, -0.4, 8));
    kiste(0.52, 0.62, 0.06, holz('#c98f52'), 0, 0.92, -1.0, 0, 0.03);
    kiste(1.6, 0.05, 0.72, holz('#b57a45'), 0, 0.7, -0.1, 0, 0.02); for (const x of [-0.72, 0.72]) for (const z of [-0.4, 0.2]) kiste(0.06, 0.68, 0.06, holz('#8a5a32'), x, 0.34, z);
    // Herzschal: liegt auf dem Tisch und hängt vorn herunter, wird immer länger
    const strick = tex(256, 256, (g, w, h) => { g.fillStyle = '#e23d4d'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,10,30,0.35)'; g.lineWidth = 3; for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 10); g.lineTo(x + 16, y); g.stroke(); } herz2(g, 128, 132, 2.1, '#fff'); });
    D.schalT = strick.clone(); D.schalT.needsUpdate = true; nachSchrift.push(() => { D.schalT.needsUpdate = true; });
    const schalM = new THREE.MeshStandardMaterial({ map: D.schalT, roughness: 0.95, side: THREE.DoubleSide }), sl = std('#e23d4d', { roughness: 0.95 }); kiste(0.3, 0.02, 0.5, sl, 0, 0.735, 0.02, 0, 0.008); D.schal = gruppe((g) => { g.position.set(0, 0.735, 0.27); const m = innen(flaeche(0.3, 1, schalM, 0, -0.5, 0.004)); m.castShadow = true; kiste(0.3, 1, 0.012, sl, 0, -0.5, -0.004, 0, 0.004); });
    // Wollkorb mit Geld
    gruppe((g) => { g.position.set(0.5, 0.725, 0.05); netz(new THREE.CylinderGeometry(0.2, 0.15, 0.17, 28, 1, true), leinwand(tex(256, 128, (c, w, h) => { c.fillStyle = '#c99a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#a87a3e'; for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) c.fillRect(x * 16, y * 16, 16, 16); }, [2, 1]), { side: THREE.DoubleSide }), 0, 0.085, 0); [['#e23d4d', -0.07, 0.03], ['#8a3ff0', 0.08, 0.02], ['#39c6d6', 0.0, -0.08], ['#ffd23f', 0.02, 0.1]].forEach(([f, x, z]) => { kugel(0.085, std(f, { roughness: 0.95 }), x, 0.17, z); for (let i = 0; i < 4; i++) innen(netz(new THREE.TorusGeometry(0.086, 0.004, 6, 30), std(f, { roughness: 1 }), x, 0.17, z, i * 0.8, i * 0.5, 0)); }); });
    D.korbGeld = [-1, 1].map(() => flaeche(0.26, 0.13, beid(s100), 0, -5, 0));
  });
  // ---- Fotowand: Sonnenuntergang aus Pappe, Ventilator
  ort(szene, 'foto', () => {
    flaeche(7, 7, leinwand(dielen('#c99561', '#8a5a32', [4, 3])), 0, 0, 0, -Math.PI / 2); flaeche(7, 3.4, leinwand(streifen('#2f8a86', '#2a7e7b', [9, 1])), 0, 1.7, -1.75); innen(kiste(7, 0.14, 0.04, '#f6efe2', 0, 0.07, -1.73));
    const papp = std('#c79a5e', { roughness: 0.95 }); kiste(1.86, 2.0, 0.03, papp, 0, 1.12, -1.2, 0, 0.004); innen(flaeche(1.78, 1.92, new THREE.MeshStandardMaterial({ map: tex(890, 960, (g, w, h) => sonnenbild(g, w, h)), roughness: 0.9, emissive: '#ffffff', emissiveMap: tex(890, 960, (g, w, h) => sonnenbild(g, w, h)), emissiveIntensity: 0.3 }), 0, 1.12, -1.183));
    for (const s of [-1, 1]) { const b = kiste(0.07, 2.1, 0.03, papp, s * 0.75, 1.0, -1.4); b.rotation.x = -0.2; const kl = innen(flaeche(0.26, 0.08, std('#e8e2d2'), s * 0.86, 2.06, -1.17)); kl.rotation.z = s * 0.7; const k2 = innen(flaeche(0.26, 0.08, std('#e8e2d2'), s * 0.86, 0.18, -1.17)); k2.rotation.z = -s * 0.7; }
    D.venti = gruppe((g) => { g.position.set(-0.78, 0, -0.25); g.rotation.y = 0.9; zyl(0.17, 0.19, 0.04, '#eef1f6', 0, 0.02, 0); zyl(0.018, 0.018, 0.95, '#eef1f6', 0, 0.5, 0); for (const q of [0.24, 0.16, 0.08]) innen(netz(new THREE.TorusGeometry(q, 0.007, 8, 40), '#dfe5ee', 0, 1.1, 0.07)); for (let i = 0; i < 8; i++) { const b = innen(kiste(0.005, 0.48, 0.005, '#dfe5ee', 0, 1.1, 0.075)); b.rotation.z = i * Math.PI / 8; } g.userData.b = gruppe((q) => { q.position.set(0, 1.1, 0.03); for (let i = 0; i < 3; i++) gruppe((e) => { e.rotation.z = i * 2.094; const b = kiste(0.1, 0.19, 0.012, '#39c6d6', 0, 0.11, 0, 0, 0.005); b.rotation.y = 0.4; }); }); });
  });
  // ---- Zwei Schlafzimmer Wand an Wand: vorn deins, hinter der Wand (z = -0.9) seins
  ort(szene, 'zimmer', () => {
    flaeche(5, 7, leinwand(dielen('#8f6a4c', '#5d4028', [3, 4])), 0, 0, -1, -Math.PI / 2); flaeche(5, 3, std('#2f7f86'), 0, 1.5, -3.2); for (const s of [-1, 1]) flaeche(7, 3, std(s < 0 ? '#6a59a8' : '#6351a0'), s * 1.55, 1.5, -1, 0, -s * Math.PI / 2);
    // seine Seite: Bett, Fenster mit Mond, Lichterkette
    kiste(1.55, 0.95, 0.08, holz('#a9683a'), 0, 0.62, -3.05, 0, 0.03); kiste(1.5, 0.4, 1.9, holz('#8a5a32'), 0, 0.2, -2.1, 0, 0.03); kiste(1.4, 0.18, 0.4, std('#fffaf0', { roughness: 0.95 }), 0, 0.68, -2.78, 0, 0.08); const kp = kiste(0.8, 0.42, 0.16, std('#ffffff', { roughness: 0.95 }), 0, 0.88, -2.86, 0, 0.08); kp.rotation.x = -0.2;
    const decke = leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#e0668f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) herz2(g, 32 + i * 64, 32 + j * 64, 0.5, (i + j) % 2 ? '#ffd3e2' : '#b8476e'); }, [2, 2])); kiste(1.52, 0.3, 1.35, decke, 0, 0.5, -1.78, 0, 0.1); kiste(1.54, 0.56, 0.02, std('#c9527c', { roughness: 0.95 }), 0, 0.33, -1.09, 0, 0.01);
    innen(kiste(0.62, 0.72, 0.04, '#ffffff', 0.92, 1.78, -3.17)); innen(flaeche(0.54, 0.64, new THREE.MeshBasicMaterial({ map: tex(270, 320, (g, w, h) => { g.fillStyle = '#16204a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(170, 110, 46, 0, 7); g.fill(); g.fillStyle = '#16204a'; g.beginPath(); g.arc(192, 98, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % w, (i * 61) % h, 3, 3); }), toneMapped: false }), 0.92, 1.78, -3.14));
    const L = ['#ffd23f', '#ff5f9b', '#39c6d6', '#7be08a']; for (let i = 0; i < 17; i++) { const x = -1.45 + i * 0.18; innen(kugel(0.026, new THREE.MeshBasicMaterial({ color: L[i % 4], toneMapped: false }), x, 2.25 - Math.abs(Math.sin(i * 0.39)) * 0.16, -3.12)); }
    // Trennwand aus Platten, bricht beim Payoff in der Mitte auf
    const wm = std('#8672c8', { roughness: 0.9 }); D.wand = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) { const m = kiste(0.312, 0.335, 0.08, wm, -1.395 + i * 0.31, 0.166 + j * 0.333, -0.9, 0, 0.002); m.userData.r = Math.hypot((m.position.x - 0.02) * 1.12, m.position.y - 1.12); D.wand.push(m); }
    // deine Seite: Nachttisch mit Handy, Lampe, deine Decke mit Füßen
    D.nacht = gruppe(() => { kiste(0.56, 0.6, 0.42, holz('#7a4b8a'), 0.95, 0.3, -0.62, 0, 0.02); kiste(0.4, 0.18, 0.02, holz('#8f5da0'), 0.95, 0.42, -0.4, 0, 0.01); innen(kugel(0.02, STAHL, 0.95, 0.42, -0.38)); zyl(0.07, 0.08, 0.03, '#ffd23f', 1.1, 0.615, -0.68); zyl(0.012, 0.012, 0.2, '#ffd23f', 1.1, 0.72, -0.68); innen(netz(new THREE.CylinderGeometry(0.07, 0.12, 0.15, 28, 1, true), std('#f3e6cf', { side: THREE.DoubleSide }), 1.1, 0.87, -0.68)); kiste(0.17, 0.085, 0.06, '#d8352b', 0.77, 0.645, -0.52, 0.25, 0.015); innen(flaeche(0.14, 0.06, new THREE.MeshBasicMaterial({ map: tex(280, 120, (g, w, h) => { g.fillStyle = '#1a0f12'; g.fillRect(0, 0, w, h); text(g, '02:00', w / 2, 92, 92, '#ff6a4a'); }), toneMapped: false }), 0.778, 0.645, -0.4885, 0, 0.25)); });
    D.meins = gruppe((g) => { g.position.set(0.95, 0.7, -0.5); kiste(0.1, 0.2, 0.012, '#1b1b1f', 0, 0, 0, 0, 0.01); g.userData.s = innen(flaeche(0.09, 0.186, new THREE.MeshBasicMaterial({ map: handyTex, toneMapped: false }), 0, 0, 0.007)); });
    const meineD = leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#4a67b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b7ac8'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 28, h); }, [2, 2])); D.bett = gruppe(() => { kiste(1.25, 0.34, 1.7, meineD, -0.05, 0.36, 0.25, 0, 0.12); });
  });
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#2a2622');
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 60); szene.add(cam);
  const hemi = new THREE.HemisphereLight('#fff8ec', '#c9c0b2', 1.35); szene.add(hemi);
  const sonne = new THREE.DirectionalLight('#fff0d8', 1.9); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  const punkt = new THREE.PointLight('#7fb8ff', 0, 4, 1.6); szene.add(sonne, sonne.target, punkt);
  baueOrte(szene); G = szene;
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e8e0d4'); gr.addColorStop(0.55, '#8a7c70'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture; szene.environmentIntensity = 0.7;

  // Figuren und bewegte Teile, die in mehreren Orten vorkommen
  const kumpel = figur(1.72), oma = figur(1.58);
  const ARM = { x: -90, y: -140, w: 180, h: 580 };
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.castShadow = false; return m; };
  const tippf = vorKam(figur(0.5, { x: -90, y: -180, w: 180, h: 620 }));
  const HAUTDU = std('#b97a52', { roughness: 0.6 }); let halter;
  const hand = gruppe(() => {
    kiste(0.15, 0.306, 0.014, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.012); innen(flaeche(0.138, 0.286, new THREE.MeshBasicMaterial({ map: handyTex, toneMapped: false, color: '#dcdcdc' }), 0, 0, 0.008));
    halter = figur(0.5, ARM); halter.castShadow = false; halter.position.set(0.02, -0.2, -0.03); halter.rotation.z = 0.12; halter.scale.setScalar(0.62);
    [0.075, 0.05, 0.05, 0.05].forEach((l, i) => { const f = innen(netz(new THREE.CapsuleGeometry(i ? 0.011 : 0.014, l * 0.7, 6, 14), HAUTDU)); f.position.copy(i ? V(0.09, -0.055 - (i - 1) * 0.026, 0.005) : V(-0.086, -0.1, 0.008)); f.rotation.z = i ? Math.PI / 2 : 0.5; });
  }, szene);
  const rosa = gruppe((g) => { const h = rosaHandy(); g.userData = h.userData; }, szene);
  const herzen = Array.from({ length: 14 }, (_, i) => innen(netz(herzForm, i % 4 === 3 ? phys({ color: '#ffd3e2', roughness: 0.3, clearcoat: 0.6 }) : HERZROT)));
  D.regen = Array.from({ length: 16 }, () => flaeche(0.2, 0.1, beid(s100), 0, -5, 0));
  const zeigeBild = (m, name) => { m.visible = true; const t = sprTex(name); if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; } };

  // Nachbearbeitung wie Folge 18, Innenlicht
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 3, aperture: 0.002, maxblur: 0.006 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.3, 0.5, 0.85));
  comp.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, wisch: { value: 0 }, blitz: { value: 0 }, zeit: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float wisch; uniform float blitz; uniform float zeit; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + zeit*7.0) * 43758.5453); }
      void main(){
        vec4 c = vec4(0.0);
        for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, vUv + vec2(o, 0.0)); }
        c /= 24.0;
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        vec3 g = c.rgb + mix(vec3(-0.01, 0.0, 0.02), vec3(0.035, 0.015, -0.02), smoothstep(0.1, 0.7, l)) * 0.6;
        g = mix(vec3(l), g, 1.08);
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        g *= mix(0.74, 1.0, v);
        g += (rnd(vUv * 900.0) - 0.5) * 0.03;
        g = mix(g, vec3(1.0, 0.98, 0.94), blitz * 0.6);
        gl_FragColor = vec4(g, 1.0);
      }`,
  });
  comp.addPass(finish);
  document.fonts?.ready.then(() => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); });

  // ---------- Drehbuch ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort, n = 0) => { const w = SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start;
  const W = (i, wort, n) => wt(i, wort, n) - 0.05; // Schnitt kurz vor dem Wort
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  // Einstellung: k = Figur des Kumpels, k2 = zweite Figur zum Zwinkern, sonstige Schalter in o
  const E = (ab, set, cv, cb, lv, lb, fov, o = {}) => ({ ab, set, cv, cb, lv, lb, fov, fok: lb, wisch: 1, ...o });
  const nah = (ab, set, p, a, o = {}) => { const { d = 1.0, h = 1.5, lo = 0, dx = 0, fov = 42, zu = 1.1, ...rest } = o; const um = (dd) => plus(p, Math.sin(a) * dd, h + 0.03, Math.cos(a) * dd); const b = plus(p, dx, h - lo, 0); return E(ab, set, um(d * zu), um(d), b, b, fov, { fok: plus(p, 0, h, 0), ...rest }); };
  const det = (ab, set, z, v, o = {}) => { const { fov = 38, ...rest } = o; return E(ab, set, z.clone().add(v.clone().multiplyScalar(1.14)), z.clone().add(v), z, z, fov, rest); };
  const st = (x, y, z) => P('studio', x, y, z), ku = (x, y, z) => P('kueche', x, y, z), fo = (x, y, z) => P('foto', x, y, z), zi = (x, y, z) => P('zimmer', x, y, z);
  const KS = st(0, SY, -0.86), KO = ku(0, -0.2, -0.68), KF = fo(0.05, 0, -0.55), KZ = zi(0, -0.24, -2.4);
  const HP = { studio: st(0.1, 1.05, 0.75), zimmer: zi(0.05, 1.12, 0.35), foto: fo(0.05, 1.15, 0.75) };
  // Handy groß im Bild
  const HD = (ab, m, o = {}) => { const set = o.set ?? 'studio'; return det(ab, set, HP[set].clone().add(V(0, 0.05, 0)), V(0.03, 0.02, o.d ?? 0.56), { handy: m, fov: 44, ...o }); };
  const RI = [st(0, 1.17, 1.74), st(0, 1.17, 1.56), st(0, 1.1, -0.8), st(0, 1.11, -0.8)]; // Blick durch das Ringlicht
  const HOOK = { ring: 1, handy: 'lena', hp: st(0.1, 0.975, 1.0), hs: 0.5, herz: st(0.1, 0.92, 0.75), fok: st(0, 1.15, -0.8) };
  const TI = st(0, TY, -0.06);
  const EIN = [
    E(0, 'studio', ...RI, 48, { wisch: 0, k: 'l_kuss', k2: 'l_kuss_zu', ...HOOK }),
    nah(W(0, 'online'), 'studio', KS, 0.1, { k: 'l_kuss', k2: 'l_kuss_zu', h: 1.5, d: 0.92, fov: 50, wisch: 0, herz: st(0, 0.85, -0.5) }),
    HD(W(0, 'Frau'), 'lena', { d: 0.5, wisch: 0, k: 'l_kuss', herz: st(0.1, 0.9, 0.8) }),
    E(S(1), 'studio', st(-0.05, 1.32, 1.75), st(-0.03, 1.3, 1.55), st(0.03, 1.08, -0.3), st(0.03, 1.08, -0.3), 52, { k: 'l_kuss_zu', k2: 'l_kuss', handy: 'chat', hp: st(0.05, 0.98, 0.78), hs: 0.78, tipp: 1, herz: st(0.05, 1.05, 0.5), wisch: 0 }),

    HD(S(2), 'chat', { d: 0.56, k: 'l_jubel', tipp: 1 }),
    E(W(2, 'pro'), 'studio', st(-0.2, 1.25, 1.35), st(-0.12, 1.25, 1.12), st(0.1, 1.14, -0.9), st(0.1, 1.16, -0.9), 54, { k: 'l_schein', wisch: 0 }),

    det(S(3), 'studio', st(0.3, TY + 0.11, 0.02), V(-0.3, 0.08, 0.55), { rosa: 't', fov: 46 }),
    E(W(3, 'hält') - 0.06, 'studio', st(0.15, 1.2, 1.35), st(0.1, 1.2, 1.15), st(0.03, 1.02, -0.8), st(0.03, 1.02, -0.8), 54, { k: 'l_deckt', wisch: 0 }),
    nah(W(3, 'geheim'), 'studio', KS, 0.05, { k: 'l_handy', h: 1.46, d: 1.3, dx: 0.13, fov: 50, wisch: 0, zu: 1.3 }),

    HD(S(4), 'stapel', { d: 0.56, k: 'l_jubel', tipp: 1 }),
    E(W(4, 'hundert'), 'studio', st(-0.22, 1.2, 1.4), st(-0.14, 1.15, 1.15), st(0.02, 0.98, -0.4), st(0.02, 0.98, -0.4), 56, { k: 'l_jubel', stapel: 1, wisch: 0 }),

    E(S(5), 'studio', st(0.1, 1.3, 2.0), st(0.14, 1.28, 1.8), st(0.27, 1.02, -0.6), st(0.3, 1.02, -0.6), 54, { k: 'l_pfeif', handy: 'echt', hp: st(0.06, 0.92, 0.95), hs: 0.62, suche: 1, stapel: 1 }),
    HD(W(5, 'Bist'), 'echt', { d: 0.46, wisch: 0 }),
    E(S(6), 'foto', fo(0.32, 1.45, 2.35), fo(0.2, 1.42, 2.1), fo(0, 1.12, -0.8), fo(0, 1.14, -0.8), 56, { k: 'l_hinten', kP: KF, voll: 1 }),
    E(W(6, 'Foto'), 'foto', fo(0.05, 1.35, 1.65), fo(0.05, 1.33, 1.5), fo(0.0, 1.18, -0.8), fo(0.0, 1.18, -0.8), 52, { k: 'l_hinten', kP: KF, voll: 1, handy: 'sucher', hp: fo(0.1, 1.06, 0.8), hs: 0.78, tipp: 1, wisch: 0 }),
    HD(S(7), 'foto', { d: 0.5 }),

    HD(S(8), 'anruf', { d: 0.56 }),
    E(W(8, 'telefonieren'), 'studio', st(-0.2, 1.22, 1.35), st(-0.14, 1.2, 1.1), st(0, 1.1, -0.9), st(0, 1.12, -0.9), 54, { k: 'l_oh', stapel: 1, wisch: 0 }),

    E(S(9), 'kueche', ku(0.35, 1.45, 2.05), ku(0.22, 1.4, 1.75), ku(0.05, 0.92, -0.4), ku(0.05, 0.94, -0.4), 54, { oma: 1 }),
    nah(W(9, 'Oma'), 'kueche', KO, 0.02, { oma: 1, h: 1.26, lo: 0.06, d: 1.12, fov: 52, wisch: 0, herz: ku(0, 0.8, -0.4) }),
    det(S(10), 'kueche', ku(0.36, 0.86, 0.05), V(-0.16, 0.3, 1.1), { oma: 1, fov: 52, korb: 1 }),

    E(S(11), 'studio', st(0.55, 1.42, 2.55), st(0.38, 1.36, 2.2), st(0.02, 0.95, -0.4), st(0.02, 0.97, -0.4), 56, { k: 'l_jubel', stapel: 7, regen: 1 }),
    nah(W(11, 'tausend'), 'studio', KS, -0.05, { k: 'l_stolz', h: 1.4, d: 1.45, fov: 54, stapel: 7, regen: 1, wisch: 0 }),
    E(S(12), 'studio', st(-0.1, 1.25, 1.55), st(-0.02, 1.22, 1.35), st(0.1, 0.98, -0.4), st(0.12, 0.98, -0.4), 56, { k: 'l_pfeif', teil: 1 }),
    det(W(12, 'davon'), 'studio', TI.clone().add(V(0.27, 0.17, 0.02)), V(-0.36, 0.1, 0.8), { teil: 1, fov: 46, wisch: 0 }),
    E(W(12, 'geheimen'), 'studio', st(-0.1, 1.2, 1.4), st(0, 1.2, 1.1), st(0.08, 1.12, -0.86), st(0.1, 1.14, -0.86), 50, { k: 'l_handy', teil: 1, wisch: 0 }),

    E(S(13), 'studio', st(0.05, 1.3, 1.6), st(0.04, 1.28, 1.4), st(0.03, 1.08, -0.8), st(0.03, 1.08, -0.8), 54, { k: 'l_deckt', zeig: 1, teil: 1 }),
    nah(W(13, 'wer'), 'studio', KS, -0.12, { k: 'l_pfeif', h: 1.48, d: 0.95, fov: 52, wisch: 0 }),
    nah(S(14), 'studio', KS, 0, { k: 'l_rot', h: 1.44, lo: 0.04, d: 1.25, fov: 54, wisch: 0 }),
    nah(W(14, 'rot'), 'studio', KS, 0.06, { k: 'l_rot2', h: 1.54, d: 0.98, fov: 54, dx: 0.03, wisch: 0, zu: 1.25 }),

    E(S(15), 'studio', st(-0.3, 1.35, 2.2), st(-0.2, 1.32, 1.95), st(0, 1.0, -0.4), st(0, 1.0, -0.4), 56, { k: 'l_oh', stapel: 7 }),
    nah(W(15, 'Liebe'), 'studio', KS, 0.05, { k: 'l_kuss', k2: 'l_kuss_zu', h: 1.38, lo: 0.12, d: 1.3, fov: 56, wisch: 0, herz: st(0, 0.8, -0.4) }),
    E(W(15, 'kassiert'), 'studio', st(0.25, 1.15, 1.35), st(0.18, 1.12, 1.15), st(0, 0.9, -0.5), st(0, 0.92, -0.5), 56, { k: 'l_jubel', stapel: 7, regen: 1, wisch: 0 }),
    E(W(15, 'begeht'), 'studio', st(0, 1.25, 1.9), st(0, 1.22, 1.7), st(0, 0.95, -0.4), st(0, 0.95, -0.4), 56, { k: 'l_oh', stapel: 7, gitter: 1, wisch: 0 }),
    E(S(16), 'studio', st(0.35, 1.3, 2.1), st(0.25, 1.25, 1.85), st(0, 0.98, -0.2), st(0, 0.98, -0.2), 54, { k: 'l_oh', block: 1, stapel: 7, gitter: 1 }),
    det(W(16, 'fünf') + 0.08, 'studio', st(0, TY + 0.19, 0), V(0.14, 0.2, 1.15), { k: 'l_oh', block: 1, stapel: 7, fov: 50, wisch: 0 }),
    nah(W(16, 'Gefängnis'), 'studio', KS, 0.0, { k: 'l_oh', h: 1.48, d: 1.35, fov: 46, gitter: 2, wisch: 0 }),

    HD(S(17), 'loesch', { d: 0.54, tipp: 1 }),
    nah(W(17, 'alles') - 0.06, 'studio', KS, 0.05, { k: 'k_ab', h: 1.4, d: 1.4, dx: 0.12, fov: 54, wisch: 0 }),
    nah(S(18), 'studio', KS, -0.05, { k: 'k_pfeif', h: 1.42, d: 1.45, dx: 0.12, fov: 54 }),
    det(W(18, 'Chat'), 'studio', st(0.3, 0.86, -0.86), V(0.02, 0.05, 0.95), { k: 'k_pfeif', fov: 46, wisch: 0 }),

    E(S(19), 'zimmer', zi(0.35, 1.6, 0.0), zi(0.22, 1.5, -0.35), zi(0, 1.0, -2.4), zi(0, 1.02, -2.4), 54, { k: 'm_tippt', kP: KZ, offen: 2 }),
    nah(W(19, 'geheimen'), 'zimmer', KZ, -0.08, { k: 'm_tippt', k2: 'm_tippt_zu', kP: KZ, h: 1.46, d: 1.2, dx: -0.1, fov: 54, offen: 2, wisch: 0 }),
    HD(W(19, 'Schlaf'), 'geheim', { set: 'zimmer', d: 0.54, wisch: 0, tippK: 1, offen: 1 }),
    nah(W(19, 'Schatz') + 0.12, 'zimmer', KZ, 0.1, { k: 'm_kuss', kP: KZ, h: 1.5, d: 1.0, fov: 50, offen: 2, wisch: 0, herz: zi(0, 0.85, -2.1) }),

    E(S(20), 'zimmer', zi(0.72, 1.0, 0.62), zi(0.86, 0.95, 0.42), zi(0.93, 0.72, -0.55), zi(0.95, 0.73, -0.55), 48, { liegt: 1 }),
    HD(W(20, 'Pling'), 'mia', { set: 'zimmer', d: 0.52, wisch: 0 }),

    E(S(21), 'zimmer', zi(0.0, 1.3, 1.15), zi(0.0, 1.27, 0.95), zi(0, 1.12, -1.4), zi(0, 1.14, -1.4), 48, { k: 'm_tippt', kP: KZ, handy: 'mia', hp: zi(0.13, 0.97, 0.1), hs: 0.72, bett: 1, wisch: 0 }),
    E(W(21, 'bist'), 'zimmer', zi(0.0, 1.28, 0.2), zi(0.0, 1.26, -0.35), zi(0.04, 1.18, -2.4), zi(0.05, 1.2, -2.4), 44, { k: 'm_dich', kP: KZ, offen: 1, wisch: 0 }),
    HD(S(22), 'konto', { set: 'zimmer', d: 0.54, offen: 1 }),
    nah(S(23), 'zimmer', KZ, 0.04, { k: 'm_geld', kP: KZ, h: 1.46, d: 1.45, fov: 56, offen: 2, wisch: 0 }),
    E(S(24), 'zimmer', zi(-0.12, 1.32, 0.75), zi(-0.06, 1.28, 0.45), zi(0, 1.12, -2.4), zi(0, 1.14, -2.4), 44, { k: 'm_ratlos', kP: KZ, offen: 1, bett: 1 }),
    HD(S(25), 'rech', { set: 'zimmer', d: 0.56, offen: 1, wisch: 0 }),
    HD(W(25, 'fünf'), 'rech', { set: 'zimmer', d: 0.42, offen: 1, wisch: 0 }),

    HD(S(26), 'bruch', { set: 'zimmer', d: 0.52, offen: 1 }),
    HD(S(27), 'konto', { set: 'zimmer', d: 0.46, offen: 1, wisch: 0 }),
    E(S(28), 'zimmer', zi(0.1, 1.35, 1.0), zi(0.06, 1.3, 0.7), zi(0, 1.05, -2.4), zi(0, 1.05, -2.4), 46, { k: 'm_geld', kP: KZ, offen: 1, bett: 1 }),

    E(S(29), 'studio', ...RI, 48, { k: 'r_kuss', k2: 'r_kuss_zu', ...HOOK, handy: 'sophie', top: 1 }),
    HD(W(29, 'der'), 'sophie', { d: 0.5, wisch: 0, top: 1, herz: st(0.1, 0.9, 0.8) }),
    nah(W(29, 'reinfällt'), 'studio', KS, 0, { k: 'r_kuss_zu', k2: 'r_kuss', h: 1.5, d: 0.86, zu: 1.3, fov: 50, top: 1, wisch: 0, herz: st(0, 0.85, -0.5) }),
  ].sort((a, b) => a.ab - b.ab);

  // Leuchtherz nur, wenn es ganz unter dem Untertitel steht
  for (const s of EIN) s.neon = !s.ring && s.set === 'studio' && [[s.cv, s.lv], [s.cb, s.lb]].every(([c, l]) => { cam.position.copy(c); cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(l); cam.updateMatrixWorld(true); const y = 960 - 960 * st(0, 2.12, -1.7).project(cam).y; return y > 350; });
  const BL = [W(6, 'Foto') + 0.12, S(6) + 0.3]; // Fotoblitze
  const T = { kunde: wt(5, 'Bist'), gitter: W(15, 'begeht') + 0.02, block: wt(16, 'fünf') - 0.16, weg: wt(17, 'löscht') + 0.22, pling: wt(20, 'Pling') - 0.3, wand: wt(21, 'geheime') + 0.12, macht: wt(25, 'Macht'), bruch: wt(26, 'gebrochen'), schreib: wt(19, 'Schlaf'), hundert: wt(4, 'hundert') };
  const neu = (z, werte, t2) => { let a = false; for (const [q, v] of Object.entries(werte)) if (z[q] !== v) { z[q] = v; a = true; } if (a) t2.userData.neu(); };
  const amKopf = (m, x, y, z, gr, dreh = 0) => { m.position.set(x, y, z); m.rotation.set(0, 0, dreh); m.scale.setScalar(gr); };
  const STOSS = [[T.kunde, 0.02], [W(3, 'geheim'), 0.012], [W(14, 'rot'), 0.025], [T.gitter + 0.14, 0.04], [T.block + 0.16, 0.045], [T.weg, 0.018], [T.wand, 0.03], [W(21, 'du'), 0.035], [T.bruch, 0.03], [S(28), 0.03], [W(9, 'Oma'), 0.012]];

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt, dt = t - a0;
    const { set } = s, nacht = set === 'zimmer';
    for (const [n, g] of Object.entries(SETS)) g.visible = n === set;
    const k = raus(dt / Math.max(0.3, a1 - a0) * 1.05);
    cam.position.copy(s.cv).lerp(s.cb, k);
    const blick = s.lv.clone().lerp(s.lb, k);
    let w = 0; const nahF = Math.min(1, cam.position.distanceTo(blick));
    if (s.wisch) { const q = clamp(dt / 0.2); blick.add(V(-(1 - raus(q)) * 0.5 * nahF, 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - blick.x, cam.position.z - blick.z))); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF, 0));
    for (const [b, a] of STOSS) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * a * nahF * (1 - (t - b) / 0.3), Math.cos(t * 77) * a * nahF * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    finish.uniforms.blitz.value = BL.reduce((a, b) => (t >= b ? Math.max(a, Math.exp(-(t - b) * 12)) : a), 0);
    const fokAbstand = cam.position.distanceTo(s.fok);
    bokeh.uniforms.focus.value = fokAbstand; bokeh.uniforms.aperture.value = s.ring ? 0.0004 : s.handy && !s.hp ? 0.006 : fokAbstand < 1 ? 0.0022 : 0.0008;
    hemi.intensity = nacht ? 0.42 : 1.05; hemi.color.set(nacht ? '#a9b6ff' : '#fff8ec'); sonne.intensity = nacht ? 0.5 : 1.9; sonne.color.set(nacht ? '#9fb0ff' : '#fff0d8'); szene.environmentIntensity = nacht ? 0.22 : 0.7;
    punkt.intensity = nacht ? 2.6 : 0; if (nacht) punkt.position.copy(zi(-0.35, 1.35, -1.75));
    const grau = (m, f = 1) => m.material.color.set(nacht ? '#c3caf2' : '#f2eee8').multiplyScalar(f);
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.4)); sonne.target.updateMatrixWorld();
    kumpel.visible = oma.visible = false;

    // Figuren
    if (s.k) {
      const p = (s.kP ?? KS).clone(), zw = s.k2 && (dt + 0.12) % 0.62 < 0.2;
      if (s.k === 'l_jubel') p.y += Math.abs(Math.sin(t * 9)) * 0.05;
      zeigeFigur(kumpel, zw ? s.k2 : s.k, p, cam, { zeit: t }); grau(kumpel, s.ring ? 1.05 : 1);
      if (/_oh$/.test(s.k)) kumpel.position.x += Math.sin(t * 47) * 0.006;
      if (/kuss/.test(s.k)) kumpel.rotation.z += Math.sin(t * 6) * 0.035;
      if (/_dich$|_rot2?$|_ab$/.test(s.k)) { const q = backOut(dt / 0.25); kumpel.scale.multiplyScalar(0.92 + q * 0.08); }
      if (s.k === 'l_hinten') kumpel.rotation.z += Math.sin(t * 5) * 0.03;
      if (s.k === 'm_ratlos') kumpel.position.y += Math.sin(clamp(dt / 0.35) * Math.PI) * 0.05;
    }
    if (s.oma) { zeigeFigur(oma, Math.sin(t * 19) + Math.sin(t * 12.7) * 0.6 > 0 ? 'oma_red' : 'oma', KO, cam, { zeit: t * 1.8, wippen: 0.01 }); grau(oma); }

    // Wohnzimmer
    if (set === 'studio') {
      D.plakat.visible = !s.top; D.plakatTop.visible = !!s.top;
      const ta = Math.floor(t * 9) % 31; D.neon.children[0].material.color.setScalar(ta === 3 ? 0.55 : 0.94 + Math.sin(t * 5) * 0.06); D.neon.visible = s.neon;
      if (s.ring) D.ring.position.copy(V(0, -0.33 + Math.sin(t * 1.4) * 0.003, 0.42)); else D.ring.position.set(-0.98, 0, -0.45);
      D.ring.scale.setScalar(1);
      const zahl = s.top ? 3 : a0 < S(5) ? 0 : a0 < S(11) ? 2 : a0 < S(17) ? 7 : 3; D.blumen.forEach((b, i) => { b.visible = i < zahl && !(i === 6 && (s.teil || s.block)); b.rotation.z = Math.sin(t * 2 + i) * 0.03; });
      D.suche.visible = !!s.suche; if (s.suche) HERZLILA.emissiveIntensity = 1.2 + Math.sin(t * 12) * 0.8;
      const hops = Math.max(0, Math.sin(clamp((t - T.block - 0.16) / 0.35) * Math.PI)) * 0.1, waechst = s.stapel === 1 && t < S(5) ? backOut((t - T.hundert) / 0.3) : s.regen ? raus(dt / 0.5) : 1;
      const LAGE = s.teil ? [[-0.36, 0.08, 0.02, 0], [0.2, 0.24, -0.06, 0.1], [0.4, 0.2, 0.0, -0.2], [0.3, 0.13, 0.1, 0.35]] : s.stapel === 1 ? [[0.17, 0.12, 0.06, 0.15]] : s.stapel ? [[-0.33, 0.2, -0.05, 0.2], [-0.12, 0.13, 0.08, -0.15], [0.14, 0.24, -0.08, 0.05], [0.36, 0.17, 0.02, -0.25], [0.24, 0.09, 0.12, 0.4], [-0.44, 0.1, 0.1, -0.4], [0.02, 0.18, -0.16, 0.3]] : [];
      D.stapel100.forEach((m, i) => { const L = LAGE[i]; m.visible = !!L && !(s.block && Math.abs(L[0]) < 0.3); if (!m.visible) return; const h = Math.max(0.01, L[1] * waechst); m.scale.y = h; m.position.copy(st(L[0], TY + h / 2 + (s.block ? hops : 0), L[2])); m.rotation.y = L[3]; });
      D.frage.visible = !!s.teil; if (s.teil) { D.frage.position.copy(st(0.3, TY + 0.3 + Math.sin(t * 7) * 0.006, 0.05)); D.frage.rotation.set(0, 0, Math.sin(t * 8) * 0.06); }
      D.block.visible = !!s.block && t > T.block - 0.02; if (D.block.visible) { const q = clamp((t - T.block) / 0.16); D.block.position.copy(st(0, TY + (1 - q * q) * 1.3, 0)); D.block.rotation.set(0, 0, (1 - q) * 0.3); D.block.scale.set(1, 1 - Math.exp(-Math.max(0, t - T.block - 0.16) * 12) * 0.15 * (q >= 1), 1); }
      D.gitter.visible = !!s.gitter; if (s.gitter) { const q = clamp((t - T.gitter) / 0.15), f = t - T.gitter - 0.15; D.gitter.position.copy(st(0.1, (1 - q * q) * 2.6 + (f > 0 ? Math.abs(Math.sin(f * 16)) * 0.05 * Math.exp(-f * 7) : 0), s.gitter === 2 ? 0.05 : 0.32)); }
      rosa.visible = !!s.rosa;
      if (s.rosa === 't') { rosa.position.copy(st(0.3 + Math.sin(t * 75) * 0.005, TY + 0.105, 0.02)); rosa.rotation.set(-0.16, -0.05, Math.sin(t * 68) * 0.05); rosa.scale.setScalar(1); }
    } else rosa.visible = false;
    if (set === 'foto') D.venti.userData.b.rotation.z = t * 23;
    if (set === 'kueche') {
      const l = 0.22 + clamp((t - S(9)) / 2.4) * 0.42; D.schal.scale.y = l; D.schalT.repeat.set(1, l / 0.3); D.schalT.offset.y = -l / 0.3;
      D.korbGeld.forEach((m, i) => { const q = clamp((t - S(10) - 0.12 - i * 0.16) / 0.28), b = 1 - q; m.visible = !!s.korb && q > 0; m.position.copy(V(0.42 + i * 0.16 + Math.sin(q * 5) * b * 0.15, 1.0 + b * 0.6, 0.1 + i * 0.04)); m.rotation.set(-0.35 - b * 2, 0.2 - i * 0.5, (i ? -0.35 : 0.4) + b * 2); });
    }
    if (nacht) {
      D.wand.forEach((m) => { const r = m.userData.r, q = s.offen ? 1 : clamp((t - T.wand - r * 0.32) / 0.4); const loch = r < 0.74; m.visible = s.offen === 2 ? false : !(loch && q >= 1); if (!m.visible) return; const f = loch ? q : 0; if (!m.userData.p) m.userData.p = m.position.clone(); m.position.copy(m.userData.p).add(V(m.userData.p.x * f * 0.8, f * 0.15 - f * f * 0.7, f * 0.7)); m.rotation.set(f * 3, f * 2, f * m.userData.p.x * 3); m.scale.setScalar(1 - f * 0.75); });
      D.bett.visible = !!s.bett || !!s.liegt; D.nacht.visible = s.offen !== 2; D.meins.visible = !!s.liegt;
      if (s.liegt) { const an = t >= T.pling; D.meins.userData.s.visible = an; if (an) { punkt.position.copy(zi(0.85, 0.85, -0.2)); punkt.intensity = 1.6; } D.meins.rotation.set(-0.18, -0.03, an ? Math.sin(t * 70) * 0.05 * Math.exp(-(t - T.pling) * 4) : 0); neu(hz, { m: 'mia', n: 0 }, handyTex); }
    }
    // Handy in deiner Hand, immer zur Kamera gedreht
    hand.visible = !!s.handy;
    if (s.handy) {
      const m = s.handy, konto = t < S(27) ? Math.max(0, 700 - Math.max(0, Math.floor((t - S(22) - 0.1) / 0.028)) * 50) : Math.max(0, 50 - Math.floor((t - S(27)) / 0.05) * 25);
      const c = { chat: () => (t < S(2) ? clamp(Math.floor((t - S(1)) / 0.22) + 1, 1, 3) : clamp(Math.floor((t - S(2)) / 0.22) + 1, 1, 3)), stapel: () => clamp(Math.floor((t - S(4)) / 0.042) + 1, 1, 20), echt: () => (t >= T.kunde ? 1 : 0), anruf: () => Math.floor(t * 8) % 3, loesch: () => (t >= T.weg ? 1 : 0), geheim: () => clamp(Math.floor((t - T.schreib) / 0.03), 0, 24), konto: () => konto, rech: () => (t >= T.macht ? 1 : 0), bruch: () => Math.round(raus((t - T.bruch) / 0.35) * 8) }[m]?.() ?? 0;
      neu(hz, { m, n: c }, handyTex);
      const b0 = { echt: T.kunde, loesch: T.weg, rech: T.macht, bruch: T.bruch }[m], stoss = b0 && t >= b0 ? Math.exp(-(t - b0) * 8) : m === 'anruf' ? 0.8 : m === 'mia' && s.ab < S(21) ? Math.exp(-dt * 6) : 0;
      hand.position.copy(s.hp ?? HP[set]); hand.lookAt(cam.position); hand.rotateX(-0.05); hand.rotateY(Math.sin(t * 1.5) * 0.05); hand.rotateZ((s.hp ? -0.1 : 0.02) + Math.sin(t * 60) * 0.02 * stoss + Math.sin(t * 2.3) * 0.015); hand.scale.setScalar((s.hs ?? 1) * (1 + stoss * 0.06)); if (s.hp) hand.position.y += Math.sin(t * 3) * 0.004;
      zeigeBild(halter, 'arm'); halter.material.color.set(nacht ? '#b9bfe8' : '#f2eee8'); const seins = m === 'geheim'; halter.visible = !seins; HAUTDU.color.set(seins ? '#e9b994' : '#b97a52').multiplyScalar(seins ? 1.7 : nacht ? 1.5 : 0.52); // dieses Handy hält der Kumpel
    }
    // Herzen steigen auf, Geldregen
    herzen.forEach((m, i) => { m.visible = !!s.herz; if (!m.visible) return; const q = (t * 0.62 + i * 0.0719) % 1, a = i * 2.4; m.position.copy(s.herz).add(V(Math.sin(a) * (0.05 + q * 0.42) + Math.sin(t * 3 + i) * 0.02 + (s.ring ? 0.13 : s.handy ? 0 : 0.15) * Math.sign(Math.sin(a)), q * 0.85, Math.cos(a) * 0.1 - q * 0.25)); m.rotation.set(0, Math.sin(t * 2.4 + i) * 0.6, Math.sin(t * 2 + i * 2) * 0.3); m.scale.setScalar(Math.sin(Math.min(1, q * 1.15) * Math.PI) * (0.55 + (i % 3) * 0.3) * (s.handy && !s.hp ? 0.45 : 1)); });
    D.regen.forEach((m, i) => { m.visible = !!s.regen; if (!m.visible) return; const y = 2.0 - ((t * 1.3 + i * 0.37) % 1.5); m.position.copy(st((i % 2 ? 1 : -1) * (0.3 + Math.abs(Math.sin(i * 2.1)) * 0.45), y, -0.2 + Math.cos(i * 1.7) * 0.45)); m.rotation.set(t * 4 + i, t * 3 + i * 2, i); });

    // Vor der Linse: dein tippender oder zeigender Finger
    tippf.visible = !!(s.tipp || s.tippK || s.zeig);
    if (s.tipp || s.tippK) { zeigeBild(tippf, 'zeig'); grau(tippf); const sc = s.hp ? 0.26 : 0.32, lo = s.handy === 'loesch'; amKopf(tippf, (s.hp ? 0.075 : lo ? 0.045 : 0.06) + Math.sin(t * 9) * 0.02, (s.hp ? -0.185 : lo ? -0.115 : -0.17) + Math.abs(Math.sin(t * 17)) * 0.014, -0.44, sc, 0.35); }
    if (s.tippK) tippf.visible = false;
    if (s.zeig) { zeigeBild(tippf, 'zeig'); grau(tippf); const q = backOut(dt / 0.25); amKopf(tippf, 0.115, -0.32 + q * 0.13 + Math.sin(t * 9) * 0.006, -0.5, 0.42, 0.5); }
    comp.render();
  }

  const zustand = { t: 0 };
  addEventListener('load', () => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); }); // Bilder in den Texturen brauchen die geladenen Sprites
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
