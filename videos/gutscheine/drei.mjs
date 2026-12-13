// 3D-Szene Folge 13 (Stil wie im POV-Chat: echte 3D-Räume, flache Cartoon-Figuren als Ausschnitte, neues Bild alle ~1,1 s).
// Wird von build.mjs als projekt/drei.mjs eingebunden. Alles ist eine reine Funktion der Zeit t (zeichne(t)).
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
const glatt = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const raus = (x) => 1 - (1 - clamp(x)) ** 3; // easeOutCubic: schnell rein, weich aus
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => { const c = 2.2; x = clamp(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let saat = 11;
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);

// ---------- Bauhelfer ----------
let G; // aktuelle Gruppe
const mats = {};
const std = (farbe, o = {}) => (mats[farbe + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, ...o }));
const leucht = (farbe, k = 2) => new THREE.MeshStandardMaterial({ color: farbe, emissive: farbe, emissiveIntensity: k });
function netz(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, schatten = true) {
  const n = new THREE.Mesh(geo, typeof m === 'string' ? std(m) : m);
  n.position.set(x, y, z); n.rotation.set(rx, ry, rz);
  n.castShadow = schatten; n.receiveShadow = true; G.add(n); return n;
}
const rbox = (w, h, d, r = 0.015) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const kiste = (w, h, d, m, x, y, z, ry = 0, r = 0.01) => netz(rbox(w, h, d, r), m, x, y, z, 0, ry);
const zyl = (r1, r2, h, m, x, y, z, n = 28) => netz(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const kugel = (r, m, x, y, z) => netz(new THREE.SphereGeometry(r, 24, 16), m, x, y, z);
const flaeche = (w, h, m, x, y, z, rx = 0, ry = 0) => netz(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry, 0, false);

// ---------- Texturen per Canvas ----------
const nachSchrift = [];
function tex(w, h, malen, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  const neu = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); malen(g, w, h); t.needsUpdate = true; };
  neu(); nachSchrift.push(neu); return t;
}
const SCHRIFT = "'Inter', 'DejaVu Sans', Arial, sans-serif";
const dielen = tex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 8; i++) {
    const b = 150 + zufall() * 45;
    g.fillStyle = `rgb(${b},${b * 0.68},${b * 0.44})`; g.fillRect(i * 128, 0, 128, h);
    for (let k = 0; k < 70; k++) {
      g.strokeStyle = `rgba(90,50,25,${0.05 + zufall() * 0.12})`; g.lineWidth = 1 + zufall() * 2.5;
      const x = i * 128 + zufall() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, h / 3, x - 10, h * 2 / 3, x + 4, h); g.stroke();
    }
    g.fillStyle = 'rgba(40,20,10,0.6)'; g.fillRect(i * 128, 0, 3, h);
    const s = zufall() * h; g.fillRect(i * 128, s, 128, 3);
    g.fillStyle = 'rgba(60,30,15,0.5)'; g.beginPath(); g.ellipse(i * 128 + 40 + zufall() * 50, zufall() * h, 6, 12, 0, 0, 7); g.fill();
  }
}, [3, 3]);
const tapete = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(190,150,100,0.12)'; g.fillRect(x, 0, 22, h); }
  for (let y = 32; y < h; y += 64) for (let x = 43; x < w; x += 64) { g.fillStyle = 'rgba(170,110,80,0.18)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(80,60,40,${zufall() * 0.04})`; g.fillRect(zufall() * w, zufall() * h, 2, 2); }
}, [5, 2]);
const fliesen = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) {
    const x = c * 64 + (r % 2) * 32, y = r * 32, v = 238 + zufall() * 12;
    const gr = g.createLinearGradient(x, y, x, y + 30); gr.addColorStop(0, `rgb(${v},${v},${v - 4})`); gr.addColorStop(1, `rgb(${v - 18},${v - 18},${v - 22})`);
    g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 28);
  }
}, [4, 2]);
const karo = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(200,50,50,0.55)'; g.fillRect(i * 64, 0, 32, h); g.fillRect(0, i * 64, w, 32); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${zufall() * 0.04})`; g.fillRect(zufall() * w, zufall() * h, 1, 1); }
}, [2, 1.4]);
const draussen = tex(1024, 768, (g, w, h) => {
  const hi = g.createLinearGradient(0, 0, 0, h); hi.addColorStop(0, '#2b3f6e'); hi.addColorStop(0.55, '#6e86b8'); hi.addColorStop(1, '#d9c7c0');
  g.fillStyle = hi; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { // Häuser gegenüber
    const x = i * 160 - 30, top = 180 + (i % 3) * 50, farbe = ['#8a6f5f', '#a98f74', '#7c6a66', '#9b7b62'][i % 4];
    g.fillStyle = farbe; g.fillRect(x, top, 150, h - top);
    g.fillStyle = '#f4f6fb'; g.beginPath(); g.moveTo(x - 6, top); g.lineTo(x + 75, top - 50); g.lineTo(x + 156, top); g.fill(); // Schnee aufs Dach
    for (let y = top + 30; y < h - 120; y += 80) for (let k = 0; k < 3; k++) {
      g.fillStyle = zufall() < 0.55 ? '#ffd88a' : '#3a4560'; g.fillRect(x + 18 + k * 44, y, 28, 44);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 16 + k * 44, y + 44, 32, 5);
    }
  }
  g.fillStyle = '#e9edf5'; g.fillRect(0, h - 110, w, 110); // verschneite Straße
  for (let i = 0; i < 4; i++) { const x = 120 + i * 260; g.fillStyle = '#2a2a33'; g.fillRect(x, h - 330, 8, 230); const gl = g.createRadialGradient(x + 4, h - 335, 2, x + 4, h - 335, 60); gl.addColorStop(0, 'rgba(255,220,150,1)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(x - 60, h - 395, 128, 128); }
}, [1, 1]);
const weich = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function gutscheinBild(g, w, h, { farbe = '#fff3d6', akzent = '#c0392b', wert = '100 €', laden = 'KAUFHAUS KRANZ', datum = 'gültig bis 31.12.2023' } = {}) {
  g.fillStyle = farbe; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d4a017'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeRect(34, 34, w - 68, h - 68); g.setLineDash([]);
  g.fillStyle = akzent; g.fillRect(w * 0.08, 0, 34, h);
  g.fillStyle = '#2a2622'; g.font = `800 ${h * 0.07}px ${SCHRIFT}`; g.fillText(laden, w * 0.16, h * 0.17);
  g.fillStyle = akzent; g.font = `900 ${h * 0.16}px ${SCHRIFT}`; g.fillText('GUTSCHEIN', w * 0.16, h * 0.36);
  g.fillStyle = '#2a2622'; g.font = `900 ${h * 0.32}px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(wert, w * 0.55, h * 0.72);
  g.font = `800 ${h * 0.085}px ${SCHRIFT}`; g.textAlign = 'right'; g.fillStyle = '#b3261e'; g.fillText(datum, w * 0.94, h * 0.9); g.textAlign = 'left';
}
const schrift = (txt, w, h, bg, fg, px) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${px}px ${SCHRIFT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); });

// ---------- Figuren: Ausschnitte (Billboards) mit echtem Schatten ----------
const FIG_EINHEITEN = 770, VB = { x: -300, y: -900, w: 600, h: 930 };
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
  m.scale.set(1, 1 + Math.sin(zeit * 2.6) * 0.012, 1); // atmen
}

// ---------- Küche ----------
function kueche(szene) {
  G = szene;
  // Boden, Decke, Wände (hinten mit Fensterloch x -1.3..0.1, y 0.95..2.15)
  flaeche(5, 4.6, new THREE.MeshStandardMaterial({ map: dielen, roughness: 0.55 }), 0, 0, -0.1, -Math.PI / 2).receiveShadow = true;
  flaeche(5, 4.6, std('#f4ede2', { roughness: 1 }), 0, 2.6, -0.1, Math.PI / 2);
  const wand = new THREE.MeshStandardMaterial({ map: tapete, roughness: 0.95 });
  const WZ = -2.3;
  for (const [x, y, w, h] of [[-1.85, 1.3, 1.1, 2.6], [1.3, 1.3, 2.4, 2.6], [-0.6, 0.475, 1.4, 0.95], [-0.6, 2.375, 1.4, 0.45]]) flaeche(w, h, wand, x, y, WZ);
  flaeche(4.6, 2.6, wand, -2.4, 1.3, -0.1, 0, Math.PI / 2);
  flaeche(4.6, 2.6, wand, 2.4, 1.3, -0.1, 0, -Math.PI / 2);
  flaeche(5, 2.6, wand, 0, 1.3, 2.2, 0, Math.PI);
  for (const [x, w] of [[-0.6, 5]]) kiste(w, 0.12, 0.03, '#f6f1e8', x + 0.6, 0.06, WZ + 0.015); // Fußleiste hinten
  // Fenster: Rahmen, Sprossen, Bank, draußen Straße + Schnee
  flaeche(4.2, 3.0, new THREE.MeshBasicMaterial({ map: draussen, toneMapped: false }), -0.6, 1.4, -4.2);
  for (const [x, y, w, h] of [[-0.6, 2.13, 1.46, 0.07], [-0.6, 0.97, 1.46, 0.07], [-1.31, 1.55, 0.07, 1.25], [0.11, 1.55, 0.07, 1.25], [-0.6, 1.55, 0.05, 1.2], [-0.6, 1.7, 1.4, 0.04]]) kiste(w, h, 0.09, '#fbfbf8', x, y, WZ + 0.02);
  kiste(1.7, 0.05, 0.3, '#fbfbf8', -0.6, 0.94, WZ + 0.12);
  for (let i = 0; i < 3; i++) { zyl(0.07, 0.055, 0.13, '#b8562e', -1.15 + i * 0.5, 1.03, WZ + 0.14); for (let b = 0; b < 7; b++) kugel(0.045, std(['#3f7d43', '#4f9a52', '#2f6a3a'][b % 3]), -1.15 + i * 0.5 + Math.cos(b) * 0.05, 1.13 + (b % 3) * 0.04, WZ + 0.14 + Math.sin(b * 2) * 0.05); }
  // Vorhänge mit Falten
  const falten = (w) => { const geo = new THREE.PlaneGeometry(w, 1.55, 40, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 38) * 0.03); geo.computeVertexNormals(); return geo; };
  for (const s of [-1, 1]) netz(falten(0.42), std('#c9503f', { roughness: 0.95, side: THREE.DoubleSide }), -0.6 + s * 0.86, 1.5, WZ + 0.1);
  netz(new THREE.CylinderGeometry(0.015, 0.015, 2.1, 12), '#8a6a4a', -0.6, 2.3, WZ + 0.1, 0, 0, Math.PI / 2);
  // Lichterkette übers Fenster
  const birnen = [];
  for (let i = 0; i < 18; i++) { const x = -1.4 + i * 0.094; birnen.push(netz(new THREE.SphereGeometry(0.014, 10, 8), leucht(['#ffcf6b', '#ff9f5a', '#ffe3a0'][i % 3], 6), x, 2.24 - 0.07 * Math.sin((i / 17) * Math.PI), WZ + 0.16, 0, 0, 0, false)); }
  // Heizkörper unter dem Fenster
  for (let i = 0; i < 12; i++) kiste(0.05, 0.5, 0.08, '#f1f0ec', -1.15 + i * 0.1, 0.5, WZ + 0.1, 0, 0.02);
  // Küchenzeile rechts: Unterschränke, Platte, Spüle, Herd, Oberschränke, Fliesen
  const ZX = 2.08;
  flaeche(2.6, 0.62, new THREE.MeshStandardMaterial({ map: fliesen, roughness: 0.25 }), 2.39, 1.22, -0.7, 0, -Math.PI / 2);
  kiste(0.6, 0.84, 2.6, '#6f9690', ZX, 0.42, -0.7);
  for (let i = 0; i < 5; i++) { const z = -1.8 + i * 0.52; kiste(0.02, 0.38, 0.48, '#7fa7a0', ZX - 0.305, 0.27, z); kiste(0.02, 0.18, 0.48, '#7fa7a0', ZX - 0.305, 0.65, z); kiste(0.03, 0.02, 0.16, '#d8cdb8', ZX - 0.325, 0.68, z); kiste(0.03, 0.12, 0.02, '#d8cdb8', ZX - 0.325, 0.36, z + 0.18); }
  kiste(0.66, 0.045, 2.7, std('#e9e3d8', { roughness: 0.3 }), ZX - 0.02, 0.865, -0.7);
  kiste(0.4, 0.02, 0.5, std('#c8ccd2', { metalness: 0.8, roughness: 0.25 }), ZX, 0.88, -1.5); // Spüle
  zyl(0.015, 0.015, 0.3, std('#d8dce2', { metalness: 0.9, roughness: 0.2 }), ZX + 0.2, 1.03, -1.5);
  netz(new THREE.TorusGeometry(0.08, 0.014, 10, 24, Math.PI), std('#d8dce2', { metalness: 0.9, roughness: 0.2 }), ZX + 0.12, 1.18, -1.5, 0, Math.PI / 2, 0);
  kiste(0.55, 0.02, 0.55, '#1f1f22', ZX, 0.89, 0.05); // Kochfeld
  for (const [dz, dx] of [[-0.13, -0.1], [0.13, -0.1], [-0.13, 0.12], [0.13, 0.12]]) netz(new THREE.TorusGeometry(0.07, 0.006, 8, 24), '#555', ZX + dx, 0.903, 0.05 + dz, Math.PI / 2);
  zyl(0.11, 0.1, 0.12, std('#c0392b', { roughness: 0.4 }), ZX - 0.1, 0.96, 0.18); // Topf
  kiste(0.18, 0.2, 0.12, std('#d6d9de', { metalness: 0.6, roughness: 0.3 }), ZX, 0.98, -0.95); // Toaster
  for (let i = 0; i < 4; i++) zyl(0.025, 0.025, 0.09, std(['#7a3e1f', '#c9a227', '#3e6b2f', '#a0281e'][i]), ZX + 0.2, 0.94, -0.3 - i * 0.07); // Gewürze
  netz(rbox(0.3, 0.02, 0.2, 0.01), '#c89a63', ZX - 0.05, 0.9, -0.55, 0, 0.3, 0); // Brett
  zyl(0.12, 0.08, 0.08, '#ece4d8', ZX - 0.02, 0.92, -0.25); for (let i = 0; i < 5; i++) kugel(0.04, i % 2 ? '#f39a1e' : '#c8312a', ZX - 0.02 + Math.cos(i * 1.3) * 0.05, 0.98, -0.25 + Math.sin(i * 1.3) * 0.05);
  kiste(0.36, 0.72, 2.6, '#7fa7a0', 2.22, 2.0, -0.7);
  for (let i = 0; i < 5; i++) kiste(0.02, 0.66, 0.48, i === 2 ? std('#cfe6ee', { transparent: true, opacity: 0.5, roughness: 0.1 }) : '#8fb7b0', 2.03, 2.0, -1.8 + i * 0.52);
  for (let i = 0; i < 4; i++) zyl(0.09, 0.09, 0.015, '#f4f4f4', 2.2, 1.78 + (i % 2) * 0.25, -0.76 + (i > 1 ? 0.15 : 0)); // Teller hinterm Glas
  kiste(0.3, 0.03, 2.5, leucht('#fff1d0', 1.5), 2.05, 1.62, -0.7); // Unterbauleuchte
  // Kühlschrank vorne rechts mit Magneten, Kalender, Fotos
  kiste(0.66, 1.85, 0.66, std('#eef0f2', { roughness: 0.35 }), 2.05, 0.925, 1.15, 0, 0.04);
  kiste(0.03, 0.5, 0.03, '#b9bdc4', 1.7, 1.2, 0.88);
  const kal = schrift('DEZEMBER', 256, 340, '#ffffff', '#c0392b', 40);
  flaeche(0.24, 0.32, new THREE.MeshStandardMaterial({ map: kal }), 1.715, 1.35, 1.2, 0, -Math.PI / 2);
  for (let i = 0; i < 6; i++) flaeche(0.09, 0.07, std(['#f2c94c', '#6fcf97', '#56ccf2', '#eb5757', '#bb6bd9', '#ffffff'][i]), 1.716, 0.9 + (i % 3) * 0.13, 0.95 + Math.floor(i / 3) * 0.22, 0, -Math.PI / 2);
  // Regal links mit Büchern, Radio, Bilderrahmen; Tür links
  kiste(0.25, 0.03, 1.1, '#8a5a3a', -2.27, 1.55, -1.2);
  for (let i = 0; i < 9; i++) kiste(0.18, 0.2 + zufall() * 0.08, 0.04, std(['#a0281e', '#2f5f8a', '#d9b44a', '#3e6b2f', '#6a3d7a'][i % 5]), -2.27, 1.68, -1.6 + i * 0.05);
  kiste(0.16, 0.12, 0.26, '#c9a46a', -2.27, 1.63, -0.9); zyl(0.035, 0.035, 0.005, '#333', -2.18, 1.64, -0.95);
  for (const [z, y] of [[-1.5, 1.95], [-1.05, 2.0]]) { kiste(0.02, 0.26, 0.2, '#3b2f2a', -2.39, y, z); flaeche(0.16, 0.22, std(['#9fc5e8', '#f6b26b'][z < -1.2 ? 0 : 1]), -2.375, y, z, 0, Math.PI / 2); }
  kiste(0.06, 2.05, 0.9, '#a2774f', -2.37, 1.025, 0.65); kiste(0.06, 0.04, 0.14, '#d4af37', -2.32, 1.0, 0.32);
  // Wanduhr hinten rechts (Sekundenzeiger läuft)
  zyl(0.2, 0.2, 0.04, '#ffffff', 0.75, 2.05, WZ + 0.03).rotation.x = Math.PI / 2;
  netz(new THREE.TorusGeometry(0.2, 0.022, 10, 40), '#2a2622', 0.75, 2.05, WZ + 0.05);
  for (let i = 0; i < 12; i++) kiste(0.012, 0.035, 0.005, '#2a2622', 0.75 + Math.sin(i / 12 * Math.PI * 2) * 0.16, 2.05 + Math.cos(i / 12 * Math.PI * 2) * 0.16, WZ + 0.06).rotation.z = -i / 12 * Math.PI * 2;
  const sek = new THREE.Group(); sek.position.set(0.75, 2.05, WZ + 0.07); szene.add(sek);
  G = sek; kiste(0.006, 0.17, 0.004, '#c0392b', 0, 0.06, 0); G = szene;
  // Tisch mit karierter Decke, Adventskranz, Tassen, Plätzchen, Zeitung, Brillenetui
  kiste(1.3, 0.05, 0.85, '#8a5a3a', 0, 0.725, -0.35);
  for (const [x, z] of [[-0.58, -0.72], [0.58, -0.72], [-0.58, 0.02], [0.58, 0.02]]) zyl(0.03, 0.025, 0.7, '#7a4e30', x, 0.35, z);
  const decke = new THREE.MeshStandardMaterial({ map: karo, roughness: 0.95 });
  netz(new THREE.BoxGeometry(1.36, 0.008, 0.91), decke, 0, 0.753, -0.35);
  for (const s of [-1, 1]) netz(new THREE.PlaneGeometry(1.36, 0.22), decke, 0, 0.645, -0.35 + s * 0.455, 0, s > 0 ? 0 : Math.PI, 0, false);
  const kranz = new THREE.Group(); kranz.position.set(-0.42, 0.757, -0.55); szene.add(kranz); G = kranz;
  netz(new THREE.TorusGeometry(0.14, 0.05, 12, 32), std('#2d5f35', { roughness: 1 }), 0, 0.02, 0, Math.PI / 2);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; netz(new THREE.ConeGeometry(0.012, 0.07, 5), '#3b7a43', Math.cos(a) * (0.14 + (i % 3 - 1) * 0.03), 0.04, Math.sin(a) * (0.14 + (i % 2) * 0.02), Math.sin(i) * 1.2, a, 1.2); }
  for (let i = 0; i < 7; i++) kugel(0.018, std('#c62828', { roughness: 0.2 }), Math.cos(i * 0.9) * 0.16, 0.05, Math.sin(i * 0.9) * 0.16);
  const flammen = [], kerzenLicht = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4, x = Math.cos(a) * 0.14, z = Math.sin(a) * 0.14;
    zyl(0.022, 0.022, 0.12 - i * 0.015, std('#d23b3b', { roughness: 0.5 }), x, 0.09 - i * 0.0075, z);
    if (i < 3) {
      flammen.push(netz(new THREE.SphereGeometry(0.011, 10, 8), leucht('#ffc061', 8), x, 0.17 - i * 0.015, z, 0, 0, 0, false));
      const l = new THREE.PointLight('#ffa64a', 0.25, 1.4, 1.6); l.position.set(x, 0.22, z); kranz.add(l); kerzenLicht.push(l);
    }
  }
  G = szene;
  const tasse = (x, z, farbe) => { zyl(0.042, 0.036, 0.095, std(farbe, { roughness: 0.25 }), x, 0.805, z); netz(new THREE.TorusGeometry(0.026, 0.008, 8, 16), std(farbe, { roughness: 0.25 }), x + 0.048, 0.805, z); zyl(0.038, 0.038, 0.004, '#4a2c18', x, 0.846, z); };
  tasse(0.38, -0.62, '#ffffff'); tasse(-0.28, 0.0, '#e0531a');
  zyl(0.12, 0.1, 0.014, '#ffffff', 0.36, 0.762, -0.25);
  for (let i = 0; i < 7; i++) zyl(0.028, 0.028, 0.011, i % 2 ? '#e3b25e' : '#8a5a2b', 0.36 + Math.cos(i) * 0.06, 0.774 + (i % 3) * 0.006, -0.25 + Math.sin(i) * 0.06, 6);
  const zeitung = schrift('ZEITUNG', 300, 400, '#f1efe8', '#555', 46);
  netz(new THREE.BoxGeometry(0.28, 0.004, 0.36), [std('#eee'), std('#eee'), new THREE.MeshStandardMaterial({ map: zeitung }), std('#eee'), std('#eee'), std('#eee')], 0.48, 0.76, -0.6, 0, -0.4, 0);
  // Stuhl hinter Frau Schmitz
  kiste(0.46, 0.04, 0.42, '#7a4e30', 0, 0.46, -1.12); kiste(0.46, 0.55, 0.04, '#7a4e30', 0, 0.76, -1.33);
  // Lampe über dem Tisch
  zyl(0.004, 0.004, 0.75, '#2a2622', 0, 2.22, -0.35, 6);
  netz(new THREE.ConeGeometry(0.24, 0.2, 40, 1, true), std('#e0531a', { side: THREE.DoubleSide }), 0, 1.78, -0.35);
  kugel(0.045, leucht('#fff4d0', 5), 0, 1.71, -0.35);
  return { flammen, kerzenLicht, birnen, sek };
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#1c2236');
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.03, 30); szene.add(cam);

  // Licht: kühles Fensterlicht, warme Lampe, Kerzen, Lichterkette
  szene.add(new THREE.HemisphereLight('#ffe9d2', '#5a4030', 0.55));
  const fenster = new THREE.DirectionalLight('#cfe0ff', 1.6); fenster.position.set(-0.8, 2.6, -4.5); fenster.target.position.set(0.2, 0.6, 0);
  fenster.castShadow = true; fenster.shadow.mapSize.set(2048, 2048); Object.assign(fenster.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); fenster.shadow.bias = -0.0004; fenster.shadow.radius = 5;
  szene.add(fenster, fenster.target);
  const lampe = new THREE.SpotLight('#ffcf8f', 5, 6, 0.95, 0.65, 1.6); lampe.position.set(0, 1.7, -0.35); lampe.target.position.set(0, 0, -0.35);
  lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.0005; lampe.shadow.radius = 6; szene.add(lampe, lampe.target);
  const fuell = new THREE.PointLight('#ffd8b0', 1.2, 5, 1.5); fuell.position.set(0.4, 1.8, 1.2); szene.add(fuell);
  const kette = new THREE.PointLight('#ffb867', 0.6, 2.5, 1.6); kette.position.set(-0.6, 2.1, -2.05); szene.add(kette);

  const K = kueche(szene);
  G = szene;
  const schmitz = figur(1.6), kumpel = figur(1.72);
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;

  // Gutschein (zwei Hälften) und Geldschein
  const W = 0.34, H = 0.194;
  const gTex = tex(1024, 586, (g, w, h) => gutscheinBild(g, w, h));
  const haelfte = (s) => {
    const t = gTex.clone(); t.repeat.set(0.5, 1); t.offset.set(s < 0 ? 0 : 0.5, 0); t.needsUpdate = true; nachSchrift.push(() => { t.needsUpdate = true; });
    const papier = std('#fff3d6', { roughness: 0.9 });
    const dreh = new THREE.Group(); szene.add(dreh);
    const m = new THREE.Mesh(new THREE.BoxGeometry(W / 2, H, 0.002), [papier, papier, papier, papier, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), papier]);
    m.castShadow = true; m.position.set(s * W / 4, -H / 2, 0); dreh.add(m);
    return dreh;
  };
  const L = haelfte(-1), R = haelfte(1);
  const sTex = tex(600, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9ccfc0'); gr.addColorStop(1, '#4f9a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8fff8'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#fff'; g.font = `900 ${h * 0.55}px ${SCHRIFT}`; g.fillText('20', w * 0.06, h * 0.62); g.font = `800 ${h * 0.14}px ${SCHRIFT}`; g.fillText('EURO', w * 0.07, h * 0.86);
    g.beginPath(); g.arc(w * 0.72, h * 0.5, h * 0.3, 0, 7); g.fillStyle = '#d9f2ea'; g.fill();
  });
  const schein = netz(new THREE.BoxGeometry(0.27, 0.003, 0.144), [std('#6fae9e'), std('#6fae9e'), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.8 }), std('#6fae9e'), std('#6fae9e'), std('#6fae9e')]);

  // Schublade in der Küchenzeile (z = -0.76), fliegt auf
  const lade = new THREE.Group(); szene.add(lade); G = lade;
  kiste(0.5, 0.02, 0.44, '#e9dfcf', 0, -0.08, 0);
  for (const [x, z, w, d] of [[0.24, 0, 0.02, 0.44], [0, 0.21, 0.48, 0.02], [0, -0.21, 0.48, 0.02]]) kiste(w, 0.16, d, '#d8ccb8', x, 0, z);
  kiste(0.02, 0.2, 0.5, '#7fa7a0', -0.26, 0.01, 0); kiste(0.03, 0.02, 0.16, '#d8cdb8', -0.285, 0.05, 0);
  const ARTEN = [
    { farbe: '#fff3d6', akzent: '#c0392b', wert: '50 €', laden: 'BUCHLADEN', datum: 'gültig bis 30.06.2023' },
    { farbe: '#e6f4ff', akzent: '#2f6fb3', wert: '25 €', laden: 'WELLNESS', datum: 'gültig bis 31.12.2023' },
    { farbe: '#fde8f1', akzent: '#c2185b', wert: '100 €', laden: 'PARFÜMERIE', datum: 'gültig bis 31.03.2023' },
    { farbe: '#eaf7e6', akzent: '#1f9d55', wert: '30 €', laden: 'BAUMARKT', datum: 'gültig bis 31.12.2023' },
  ].map((a) => new THREE.MeshStandardMaterial({ map: tex(700, 400, (g, w, h) => gutscheinBild(g, w, h, a)), roughness: 0.85 }));
  const karten = Array.from({ length: 34 }, (_, i) => {
    const k = netz(new THREE.BoxGeometry(0.17, 0.002, 0.097), [std('#fff'), std('#fff'), ARTEN[i % 4], std('#fff'), std('#fff'), std('#fff')]);
    k.userData = { p: V((zufall() - 0.5) * 0.3, -0.065 + i * 0.0035, (zufall() - 0.5) * 0.28), r: V((zufall() - 0.5) * 0.25, zufall() * Math.PI * 2, (zufall() - 0.5) * 0.25), v: i > 22 ? V((zufall() - 0.5) * 0.6, 1.4 + zufall() * 0.8, (zufall() - 0.5) * 0.6) : null, w: zufall() * 14 };
    return k;
  });
  G = szene;

  // Partikel: Papierfetzen, Staub im Fensterlicht, Schnee draußen, Dampf
  const fetzen = Array.from({ length: 22 }, () => ({ m: netz(new THREE.PlaneGeometry(0.018, 0.012), std('#fff3d6', { side: THREE.DoubleSide }), 0, 0, 0, 0, 0, 0, false), v: V((zufall() - 0.5) * 1.4, 0.5 + zufall() * 1.0, 0.2 + zufall() * 0.9), w: zufall() * 24 }));
  const staubGeo = new THREE.BufferGeometry(), staubN = 260, staubBasis = new Float32Array(staubN * 3);
  for (let i = 0; i < staubN; i++) staubBasis.set([-1.3 + zufall() * 2.4, 0.4 + zufall() * 1.9, -2.1 + zufall() * 2.6], i * 3);
  staubGeo.setAttribute('position', new THREE.BufferAttribute(staubBasis.slice(), 3));
  szene.add(new THREE.Points(staubGeo, new THREE.PointsMaterial({ map: weich, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false, color: '#fff3dc' })));
  const schneeGeo = new THREE.BufferGeometry(), schneeN = 400, schneeBasis = new Float32Array(schneeN * 3);
  for (let i = 0; i < schneeN; i++) schneeBasis.set([-2.2 + zufall() * 3.2, zufall() * 3, -2.5 - zufall() * 1.5], i * 3);
  schneeGeo.setAttribute('position', new THREE.BufferAttribute(schneeBasis.slice(), 3));
  szene.add(new THREE.Points(schneeGeo, new THREE.PointsMaterial({ map: weich, size: 0.03, transparent: true, depthWrite: false, color: '#ffffff' })));
  const dampf = [[0.38, -0.62], [-0.28, 0.0]].flatMap(([x, z]) => Array.from({ length: 5 }, (_, i) => ({ m: netz(new THREE.PlaneGeometry(0.09, 0.09), new THREE.MeshBasicMaterial({ map: weich, transparent: true, depthWrite: false, opacity: 0.3 }), x, 0.86, z, 0, 0, 0, false), x, z, ph: i / 5 })));

  // Nachbearbeitung: Tiefenunschärfe, Glühen, Wisch-Unschärfe + Vignette + Korn
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 1.5, aperture: 0.004, maxblur: 0.008 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.35, 0.6, 0.93));
  comp.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, wisch: { value: 0 }, zeit: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float wisch; uniform float zeit; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + zeit*7.0) * 43758.5453); }
      void main(){
        vec4 c = vec4(0.0);
        for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, vUv + vec2(o, 0.0)); }
        c /= 24.0;
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        c.rgb *= mix(0.72, 1.0, v);
        c.rgb += (rnd(vUv * 900.0) - 0.5) * 0.035;
        gl_FragColor = c;
      }`,
  });
  comp.addPass(finish);

  document.fonts?.ready.then(() => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); });

  // ---------- Drehbuch: Wortzeiten → Einstellungen ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort) => { const w = SZ[i].w.find(([t]) => norm(t).startsWith(norm(wort))); if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start, E = (i) => SZ[i].ende;
  const SCH = V(0, 0.12, -1.02), KOPF_S = V(0, 1.5, -1.02); // Frau Schmitz: Füße, Kopf
  const C = V(0, 0.98, -0.9); // Gutschein in ihren Händen
  const RUHE_R = [V(0.06, 0.758, -0.42), 0.3], RUHE_L = [V(-0.1, 0.758, -0.46), -0.25];
  const LADE = V(1.6, 0.62, -0.76);
  const T = {
    riss: 0.32, frau: wt(0, 'Frau'), zerreisst: wt(0, 'zerreißt'),
    der: wt(1, 'Der'), dein: wt(1, 'Dein'), stopp: wt(1, 'Stopp'),
    kaufen: wt(2, 'kaufen'), zwanzig: wt(2, '20'), hunderter: wt(2, 'Hunderter'),
    gutscheine3: wt(3, 'Gutscheine'), schublade: wt(3, 'Schublade'),
  };
  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokuspunkt, Reißschwenk-Richtung (0 = harter Schnitt)]
  const EIN = [
    [0, V(0.06, 1.06, -0.42), V(0.03, 1.0, -0.55), C, C, 40, C, 0], // Insert: Gutschein reißt
    [T.frau, V(0.55, 0.85, 0.15), V(0.38, 0.9, 0.0), KOPF_S.clone().add(V(0, -0.2, 0)), KOPF_S.clone().add(V(0, -0.15, 0)), 42, KOPF_S, 0], // Untersicht: Frau Schmitz
    [T.zerreisst, V(-0.12, 1.62, 0.12), V(-0.05, 1.48, 0.0), V(0, 0.95, -0.6), V(-0.02, 0.76, -0.43), 58, RUHE_L[0], 0], // Hälften fallen
    [S(1), V(0.18, 1.45, -0.3), V(0.12, 1.47, -0.42), KOPF_S, KOPF_S, 36, KOPF_S, 0], // Gesicht: „Abgelaufen.“
    [T.der, V(0.28, 0.95, -0.1), V(0.22, 0.9, -0.2), RUHE_R[0], RUHE_R[0], 38, RUHE_R[0], 0], // Datum auf dem Tisch
    [T.dein, V(0.1, 1.3, 0.7), V(0.0, 1.3, 0.75), V(-1.6, 1.2, 0.4), V(-1.5, 1.25, 0.4), 50, V(-1.5, 1.2, 0.45), -1], // Reißschwenk zur Tür
    [T.stopp, V(-0.45, 1.5, 0.95), V(-0.6, 1.52, 0.85), V(-1.25, 1.5, 0.35), V(-1.25, 1.52, 0.35), 40, V(-1.25, 1.5, 0.35), 0], // Kumpel: „Stopp!“
    [S(2), V(1.25, 1.75, 1.35), V(1.0, 1.7, 1.15), V(0, 0.85, -0.45), V(0.05, 0.85, -0.45), 48, V(0.2, 0.9, -0.2), 1], // Totale von hinten rechts
    [T.kaufen, V(0.05, 1.55, 0.05), V(-0.03, 1.45, -0.05), V(-0.03, 0.76, -0.42), V(-0.03, 0.76, -0.44), 58, V(-0.03, 0.76, -0.42), 0], // Hälften auf dem Tisch
    [T.zwanzig, V(0, 1.28, 0.55), V(0, 1.24, 0.45), V(0.08, 0.74, -0.15), V(0.08, 0.76, -0.2), 50, V(0.08, 0.76, -0.12), 0], // POV: Schein klatscht
    [T.hunderter, V(-0.35, 1.38, -0.15), V(-0.22, 1.42, -0.28), KOPF_S, KOPF_S, 38, KOPF_S, 0], // Frau Schmitz lacht
    [S(3), V(0.85, 1.35, -0.35), V(1.0, 1.25, -0.5), LADE, LADE, 48, LADE, 1], // Reißschwenk: Schublade fliegt auf
    [T.gutscheine3, V(1.5, 1.6, -0.76), V(1.52, 1.35, -0.74), V(1.56, 0.6, -0.77), V(1.56, 0.6, -0.75), 44, V(1.56, 0.6, -0.76), 0], // von oben hinein
    [T.schublade, V(0.85, 1.1, -0.2), V(1.0, 1.0, -0.38), V(1.58, 0.62, -0.78), V(1.6, 0.62, -0.78), 42, V(1.56, 0.62, -0.76), 0], // flach in die Schublade
  ];

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1][0]) e++;
    const [a0, cv, cb, lv, lb, fov, fok, wisch] = EIN[e];
    const a1 = e + 1 < EIN.length ? EIN[e + 1][0] : gesamt;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.15);
    cam.position.copy(cv).lerp(cb, k);
    const blick = lv.clone().lerp(lb, k);
    // Reißschwenk: die ersten 0,22 s kommt der Blick von der Seite, mit Wisch-Unschärfe
    let w = 0;
    if (wisch) { const q = clamp((t - a0) / 0.22); blick.add(V(-wisch * (1 - raus(q)) * 1.4, 0, 0)); w = (1 - q) * 0.06; }
    const naechste = EIN[e + 1];
    if (naechste && naechste[7]) { const q = clamp((a1 - t) / 0.12); if (q < 1) { blick.add(V(naechste[7] * (1 - q) * 0.8, 0, 0)); w = Math.max(w, (1 - q) * 0.06); } }
    // Handkamera + Wackler bei Aktionen
    const stoss = Math.max(0, 1 - Math.abs(t - T.riss) / 0.3) * 0.02 + Math.max(0, 1 - Math.abs(t - T.stopp) / 0.3) * 0.02 + Math.max(0, 1 - Math.abs(t - T.zwanzig - 0.12) / 0.25) * 0.015 + Math.max(0, 1 - Math.abs(t - S(3) - 0.15) / 0.3) * 0.015;
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    cam.position.add(V(n(1.3) * 0.008 + n(31) * stoss, n(1.7, 2) * 0.008 + n(27) * stoss, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    bokeh.uniforms.focus.value = cam.position.distanceTo(fok);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;

    // Gutschein: reißt (Insert), Hälften in den Händen, dann auf dem Tisch
    const p1 = glatt(0.05, T.riss, t), p2 = backOut((t - T.riss) / 0.4);
    const ablegen = (h, [p, rz]) => { h.position.copy(p); h.rotation.set(-Math.PI / 2, 0, rz); };
    if (t < T.zerreisst) {
      for (const [h, s] of [[L, -1], [R, 1]]) { h.position.copy(C).add(V(s * 0.12 * p2, H / 2 - 0.04 * p2, 0.02 * p2)); h.rotation.set(0, s * 0.3 * p2, s * (0.06 * p1 + 0.35 * p2)); }
    } else {
      const f = clamp((t - T.zerreisst) / 0.45);
      for (const [h, s, ruhe] of [[L, -1, RUHE_L], [R, 1, RUHE_R]]) {
        const von = C.clone().add(V(s * 0.12, H / 2 - 0.04, 0.02));
        h.position.copy(von).lerp(ruhe[0], f); h.position.y += Math.sin(f * Math.PI) * 0.12;
        h.rotation.set(lerp(0, -Math.PI / 2, f) + Math.sin(f * 9) * 0.2 * (1 - f), lerp(s * 0.3, 0, f), lerp(s * 0.41, ruhe[1], f));
      }
      if (t > S(2)) { const g = raus((t - T.hunderter) / 0.4); for (const [h, ruhe] of [[L, RUHE_L], [R, RUHE_R]]) { if (t > T.hunderter) { h.position.copy(ruhe[0]).add(V(0, 0, 0.32 * g)); } else ablegen(h, ruhe); } }
    }
    fetzen.forEach((f) => { const d = t - T.riss; f.m.visible = d > 0 && d < 2.5; if (!f.m.visible) return; f.m.position.copy(C).add(V(0, 0.03, 0.03)).addScaledVector(f.v, d * 0.7).add(V(0, -1.6 * d * d, 0)); f.m.position.y = Math.max(0.76, f.m.position.y); f.m.rotation.set(f.w * d, f.w * d * 0.6, f.w * d * 0.3); });

    // Geldschein: klatscht auf „20“ auf den Tisch, Kims Arm kommt von unten ins Bild
    schein.visible = t > T.zwanzig - 0.15;
    const klatsch = clamp((t - T.zwanzig + 0.15) / 0.2);
    schein.position.set(0.08, lerp(0.95, 0.758, klatsch * klatsch), lerp(0.15, -0.12, klatsch) + (t > T.hunderter ? -0.25 * raus((t - T.hunderter) / 0.4) : 0)); schein.rotation.set(0, 0.2, 0);
    arm.visible = t > T.zwanzig - 0.25 && t < T.hunderter;
    if (arm.visible) { const vor = raus((t - T.zwanzig + 0.25) / 0.3) - glatt(T.hunderter - 0.35, T.hunderter, t); zeigeFigur(arm, 'arm_kim', V(0.1, lerp(-0.75, -0.38, vor), -0.55), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.15); }

    // Frau Schmitz
    let sName = 'schmitz_halten';
    if (t >= T.zerreisst) sName = 'schmitz_wirft';
    if (t >= S(1)) sName = (t < T.der && Math.floor(t * 8) % 2) ? 'schmitz_spricht' : 'schmitz_zu';
    if (t >= T.der) sName = 'schmitz_zu';
    if (t >= S(2)) sName = t < T.zwanzig ? 'schmitz_staunt' : 'schmitz_lacht';
    zeigeFigur(schmitz, sName, SCH, cam, { zeit: t, wippen: t > T.hunderter ? 0.015 : 0 });

    // Kumpel: rennt rein, „Stopp!“, sitzt dann neben dir
    kumpel.visible = t > T.dein - 0.1;
    if (kumpel.visible) {
      if (t < S(2)) {
        const lauf = raus((t - T.dein) / 0.55);
        zeigeFigur(kumpel, t < T.stopp ? 'kumpel_rennt' : 'kumpel_stopp', V(lerp(-2.7, -1.25, lauf), 0, lerp(0.6, 0.35, lauf)), cam, { zeit: t, wippen: t < T.stopp ? 0.05 : 0.02 });
      } else {
        const sprung = raus((t - S(2)) / 0.35);
        zeigeFigur(kumpel, Math.floor(t * 3) % 2 ? 'kumpel_grins' : 'kumpel_grins2', V(0.72, lerp(0.3, -0.05, sprung), 0.25), cam, { zeit: t });
      }
    }

    // Schublade fliegt auf, Gutscheine springen hoch
    const auf = backOut((t - S(3) - 0.05) / 0.35);
    lade.position.copy(LADE).add(V(t > S(3) ? lerp(0.48, 0, auf) : 0.48, 0, 0));
    karten.forEach((kk) => {
      const u = kk.userData, d = t - S(3) - 0.1;
      kk.position.copy(u.p); kk.rotation.set(u.r.x, u.r.y, u.r.z);
      if (u.v && d > 0) { kk.position.addScaledVector(u.v, d * 0.5).add(V(0, -2.4 * d * d * 0.5, 0)); kk.position.y = Math.max(u.p.y, kk.position.y); kk.rotation.x += u.w * Math.min(d, 0.8); }
      
    });

    // Leben im Raum: Kerzen, Lichterkette, Sekundenzeiger, Staub, Schnee, Dampf
    K.flammen.forEach((f, i) => { const fl = 1 + 0.25 * Math.sin(t * 17 + i * 2) * Math.sin(t * 6.3 + i); f.scale.set(1, 1.5 * fl, 1); K.kerzenLicht[i].intensity = 0.25 * fl; });
    K.birnen.forEach((b, i) => { b.material.emissiveIntensity = 4 + 3 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)); });
    K.sek.rotation.z = -Math.floor(t) * Math.PI / 30;
    const sp = staubGeo.attributes.position;
    for (let i = 0; i < staubN; i++) { sp.setXYZ(i, staubBasis[i * 3] + Math.sin(t * 0.3 + i) * 0.05, staubBasis[i * 3 + 1] + Math.sin(t * 0.2 + i * 1.7) * 0.05, staubBasis[i * 3 + 2]); }
    sp.needsUpdate = true;
    const sn = schneeGeo.attributes.position;
    for (let i = 0; i < schneeN; i++) { sn.setXYZ(i, schneeBasis[i * 3] + Math.sin(t + i) * 0.05, ((schneeBasis[i * 3 + 1] - t * 0.35) % 3 + 3) % 3, schneeBasis[i * 3 + 2]); }
    sn.needsUpdate = true;
    dampf.forEach((d) => { const q = ((t * 0.45 + d.ph) % 1); d.m.position.set(d.x + Math.sin(q * 6 + d.ph * 9) * 0.02, 0.86 + q * 0.3, d.z); d.m.scale.setScalar(0.6 + q * 1.4); d.m.material.opacity = 0.28 * Math.sin(q * Math.PI); d.m.quaternion.copy(cam.quaternion); });

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
