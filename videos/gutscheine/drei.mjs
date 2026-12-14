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
  neu(); nachSchrift.push(neu); t.userData.neu = neu; return t;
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
  const kalZ = { kopf: 'DEZEMBER', zahl: '14' }; // Kalender am Kühlschrank, blättert in Szene 6 und 8
  const kal = tex(256, 340, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 80); g.fillStyle = '#fff'; g.font = `900 38px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(kalZ.kopf, w / 2, 54); g.fillStyle = '#2a2622'; g.font = `900 ${kalZ.zahl.length > 2 ? 92 : 150}px ${SCHRIFT}`; g.fillText(kalZ.zahl, w / 2, 250); g.textAlign = 'left'; });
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
  const holz = dielen.clone(); holz.repeat.set(1.2, 0.8); nachSchrift.push(() => { holz.needsUpdate = true; });
  kiste(1.3, 0.05, 0.85, new THREE.MeshStandardMaterial({ map: holz, color: '#8d6a52', roughness: 0.42 }), 0, 0.725, -0.35); // dunkles Holz statt greller Karodecke
  for (const [x, z] of [[-0.58, -0.72], [0.58, -0.72], [-0.58, 0.02], [0.58, 0.02]]) zyl(0.03, 0.025, 0.7, '#7a4e30', x, 0.35, z);
  netz(new THREE.BoxGeometry(0.34, 0.004, 0.8), std('#d9cdb8', { roughness: 1 }), -0.38, 0.752, -0.35); // Leinenläufer unterm Kranz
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
  const kram = new THREE.Group(); szene.add(kram); G = kram; // Tassen, Teller, Zeitung: weg, sobald der Tisch voller Gutscheine liegt
  const tasse = (x, z, farbe) => { zyl(0.042, 0.036, 0.095, std(farbe, { roughness: 0.25 }), x, 0.805, z); netz(new THREE.TorusGeometry(0.026, 0.008, 8, 16), std(farbe, { roughness: 0.25 }), x + 0.048, 0.805, z); zyl(0.038, 0.038, 0.004, '#4a2c18', x, 0.846, z); };
  tasse(0.38, -0.62, '#ffffff'); tasse(-0.28, 0.0, '#e0531a');
  zyl(0.12, 0.1, 0.014, '#ffffff', 0.36, 0.762, -0.25);
  for (let i = 0; i < 7; i++) zyl(0.028, 0.028, 0.011, i % 2 ? '#e3b25e' : '#8a5a2b', 0.36 + Math.cos(i) * 0.06, 0.774 + (i % 3) * 0.006, -0.25 + Math.sin(i) * 0.06, 6);
  const zeitung = schrift('ZEITUNG', 300, 400, '#f1efe8', '#555', 46);
  netz(new THREE.BoxGeometry(0.28, 0.004, 0.36), [std('#eee'), std('#eee'), new THREE.MeshStandardMaterial({ map: zeitung }), std('#eee'), std('#eee'), std('#eee')], 0.48, 0.76, -0.6, 0, -0.4, 0);
  G = szene;
  // Stuhl hinter Frau Schmitz
  kiste(0.46, 0.04, 0.42, '#7a4e30', 0, 0.46, -1.12); kiste(0.46, 0.55, 0.04, '#7a4e30', 0, 0.76, -1.33);
  // Lampe über dem Tisch
  zyl(0.004, 0.004, 0.75, '#2a2622', 0, 2.22, -0.35, 6);
  netz(new THREE.ConeGeometry(0.24, 0.2, 40, 1, true), std('#e0531a', { side: THREE.DoubleSide }), 0, 1.78, -0.35);
  kugel(0.045, leucht('#fff4d0', 5), 0, 1.71, -0.35);
  // zweiter Stuhl vorne rechts (Kumpel sackt in Szene 12 drauf zusammen)
  kiste(0.46, 0.04, 0.42, '#7a4e30', 1.2, 0.46, 0.5); kiste(0.46, 0.55, 0.04, '#7a4e30', 1.2, 0.76, 0.29); for (const [x, z] of [[-0.2, 0.69], [0.2, 0.69], [-0.2, 0.31], [0.2, 0.31]]) zyl(0.02, 0.02, 0.46, '#6a4128', 1.2 + x, 0.23, z, 8);
  return { flammen, kerzenLicht, birnen, sek, kal, kalZ, kram };
}

// ---------- Mülleimer (Treteimer) neben dem Tisch ----------
const B = V(-0.62, 0, -1.15), BR = 0.175, BH = 0.46;
function eimer(szene) {
  G = szene;
  const blech = std('#d5d8dd', { metalness: 0.35, roughness: 0.3 });
  netz(new THREE.CylinderGeometry(BR, BR * 0.92, BH, 48, 1, true), blech, B.x, BH / 2, B.z);
  netz(new THREE.CylinderGeometry(BR - 0.006, BR * 0.92 - 0.006, BH - 0.01, 48, 1, true), std('#141416', { roughness: 0.35, side: THREE.BackSide }), B.x, BH / 2, B.z, 0, 0, 0, false); // Müllbeutel innen
  zyl(BR * 0.92, BR * 0.92, 0.01, '#141416', B.x, 0.006, B.z, 32);
  netz(new THREE.TorusGeometry(BR, 0.008, 8, 48), blech, B.x, BH, B.z, Math.PI / 2);
  kiste(0.12, 0.02, 0.06, '#2a2a2e', B.x, 0.03, B.z + BR + 0.02); // Pedal
  // Beutelrand hängt über
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; netz(new THREE.BoxGeometry(0.08, 0.05, 0.004), std('#1b1b1e', { roughness: 0.4, side: THREE.DoubleSide }), B.x + Math.cos(a) * (BR + 0.004), BH - 0.02, B.z + Math.sin(a) * (BR + 0.004), 0, -a + Math.PI / 2, 0, false); }
  // Deckel: Scharnier hinten
  const deckel = new THREE.Group(); deckel.position.set(B.x, BH + 0.01, B.z - BR); szene.add(deckel); G = deckel;
  zyl(BR + 0.006, BR + 0.006, 0.018, blech, 0, 0, BR, 48);
  zyl(BR * 0.6, BR * 0.6, 0.006, std('#b5b8be', { metalness: 0.85, roughness: 0.35 }), 0, 0.011, BR, 40);
  G = szene;
  // Müll unten: Bananenschale, Eierschalen, Teebeutel, zerknülltes Papier, Kaffeesatz
  zyl(BR * 0.88, BR * 0.9, 0.05, '#3a2a1e', B.x, 0.03, B.z, 24);
  for (let i = 0; i < 3; i++) netz(new THREE.TorusGeometry(0.06, 0.014, 6, 12, 2.2), std('#e2c13b', { roughness: 0.6 }), B.x + 0.04, 0.07, B.z - 0.02, Math.PI / 2 + 0.2, 0, i * 0.7).scale.set(1, 1, 0.4);
  for (let i = 0; i < 3; i++) netz(new THREE.SphereGeometry(0.022, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#f3ece0', { side: THREE.DoubleSide }), B.x - 0.07 + i * 0.03, 0.065, B.z + 0.06 - i * 0.02, 0.4 + i, i, 0);
  for (let i = 0; i < 4; i++) netz(new THREE.IcosahedronGeometry(0.03, 0), std(i % 2 ? '#e8e4dc' : '#cfd4d9', { flatShading: true }), B.x + Math.cos(i * 1.7) * 0.1, 0.08, B.z + Math.sin(i * 1.7) * 0.1, i, i * 2, 0);
  kiste(0.05, 0.008, 0.06, '#8a5a2b', B.x - 0.02, 0.075, B.z - 0.08);
  const innen = new THREE.PointLight('#ffd7a0', 0, 0.8, 1.5); innen.position.set(B.x, 0.4, B.z + 0.12); szene.add(innen);
  return { deckel, innen };
}

// ---------- Schlafzimmer mit Nachtkästchen (eigener Ort, weit weg von der Küche) ----------
const N = V(20, 0, 0);
function schlafzimmer(szene) {
  G = szene;
  const tep = tex(512, 512, (g, w, h) => { g.fillStyle = '#6d6a72'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 80 + zufall() * 60; g.fillStyle = `rgba(${v},${v},${v + 8},0.35)`; g.fillRect(zufall() * w, zufall() * h, 2, 2); } }, [4, 4]);
  const tap = tex(512, 512, (g, w, h) => { g.fillStyle = '#2f4a52'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 42) { g.fillStyle = 'rgba(210,190,140,0.16)'; g.fillRect(x, 0, 3, h); } for (let y = 20; y < h; y += 56) for (let x = 21; x < w; x += 42) { g.fillStyle = 'rgba(220,200,150,0.22)'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 5, y); g.lineTo(x, y + 7); g.lineTo(x - 5, y); g.fill(); } }, [5, 2]);
  flaeche(4, 4, new THREE.MeshStandardMaterial({ map: tep, roughness: 1 }), N.x, 0.001, N.z, -Math.PI / 2).receiveShadow = true;
  flaeche(4, 2.6, new THREE.MeshStandardMaterial({ map: tap, roughness: 0.95 }), N.x, 1.3, N.z - 0.3);
  flaeche(4, 2.6, new THREE.MeshStandardMaterial({ map: tap, roughness: 0.95 }), N.x + 1.2, 1.3, N.z + 1, 0, -Math.PI / 2);
  kiste(4, 0.1, 0.02, '#e9e2d6', N.x, 0.05, N.z - 0.29);
  // Bild an der Wand
  kiste(0.5, 0.38, 0.02, '#c9a46a', N.x - 0.15, 1.35, N.z - 0.28); flaeche(0.42, 0.3, std('#8fa9b8'), N.x - 0.15, 1.35, N.z - 0.268);
  // Bett links: Rahmen, Matratze, Decke mit Falten, Kissen
  kiste(1.5, 0.3, 2.1, '#5b3c2a', N.x - 1.05, 0.15, N.z + 0.75);
  kiste(1.42, 0.2, 2.0, '#f1ede6', N.x - 1.05, 0.4, N.z + 0.75, 0, 0.06);
  const dg = new THREE.PlaneGeometry(1.5, 1.6, 60, 60); const dp = dg.attributes.position;
  for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i); dp.setZ(i, Math.sin(x * 9 + y * 3) * 0.025 + Math.sin(y * 13) * 0.012 + (Math.abs(x) > 0.66 ? -(Math.abs(x) - 0.66) * 3 : 0)); }
  dg.computeVertexNormals();
  netz(dg, std('#b9c6d8', { roughness: 0.95, side: THREE.DoubleSide }), N.x - 1.05, 0.53, N.z + 1.0, -Math.PI / 2);
  kiste(0.6, 0.14, 0.4, std('#f7f4ee', { roughness: 1 }), N.x - 0.7, 0.58, N.z - 0.02, 0.1, 0.06);
  // Nachtkästchen: Korpus offen nach vorn, Schublade fährt raus
  const ka = std('#a77b52', { roughness: 0.5 });
  kiste(0.46, 0.025, 0.4, ka, N.x, 0.56, N.z); kiste(0.46, 0.025, 0.4, ka, N.x, 0.05, N.z);
  for (const s of [-1, 1]) kiste(0.025, 0.53, 0.4, ka, N.x + s * 0.2175, 0.3, N.z);
  kiste(0.43, 0.53, 0.02, ka, N.x, 0.3, N.z - 0.19);
  kiste(0.41, 0.3, 0.02, std('#966c46', { roughness: 0.5 }), N.x, 0.2, N.z + 0.19); // untere Tür
  zyl(0.012, 0.012, 0.02, '#c8a24a', N.x + 0.15, 0.25, N.z + 0.205).rotation.x = Math.PI / 2;
  const lade = new THREE.Group(); lade.position.set(N.x, 0.455, N.z); szene.add(lade); G = lade;
  kiste(0.41, 0.15, 0.02, std('#b48659', { roughness: 0.45 }), 0, 0, 0.19); // Front
  kiste(0.1, 0.018, 0.02, std('#c8a24a', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0.212); // Griff
  kiste(0.38, 0.01, 0.36, '#d9c4a3', 0, -0.065, 0); for (const s of [-1, 1]) kiste(0.01, 0.11, 0.36, '#d9c4a3', s * 0.185, -0.02, 0); kiste(0.38, 0.11, 0.01, '#d9c4a3', 0, -0.02, -0.18);
  // Inhalt: Kabelsalat, Handcreme, Taschentücher, Kleingeld, Kassenzettel, Brille – und die Karte
  const kurve = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => V(Math.sin(i * 1.9) * 0.13, -0.05 + (i % 3) * 0.006, Math.cos(i * 1.3) * 0.12)));
  netz(new THREE.TubeGeometry(kurve, 160, 0.004, 6, false), std('#f4f4f4', { roughness: 0.4 }), 0, 0, 0);
  kiste(0.05, 0.02, 0.03, '#f4f4f4', 0.12, -0.048, -0.1);
  netz(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 16), std('#e9a8b6', { roughness: 0.35 }), -0.11, -0.042, -0.08, 0, 0.5, Math.PI / 2);
  kiste(0.11, 0.03, 0.06, std('#dfe9f2', { roughness: 0.9 }), -0.1, -0.045, 0.11, 0.3);
  for (let i = 0; i < 7; i++) netz(new THREE.CylinderGeometry(0.011, 0.011, 0.002, 20), std(i % 3 ? '#c9a24a' : '#b87333', { metalness: 0.8, roughness: 0.35 }), 0.1 + Math.cos(i * 2.3) * 0.03, -0.057 + i * 0.0006, 0.1 + Math.sin(i * 2.3) * 0.03, 0.2 * Math.sin(i), 0, 0);
  for (let i = 0; i < 3; i++) netz(new THREE.PlaneGeometry(0.05, 0.11), std('#f6f3ea', { side: THREE.DoubleSide }), -0.02 + i * 0.03, -0.055 + i * 0.001, -0.06 + i * 0.02, -Math.PI / 2, 0, 0.4 + i * 0.5, false);
  for (const s of [-1, 1]) netz(new THREE.TorusGeometry(0.022, 0.003, 8, 24), '#2a2622', 0.1 + s * 0.026, -0.05, -0.02, Math.PI / 2 - 0.2);
  const kTex = tex(856, 540, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2b3b4f'); gr.addColorStop(1, '#172231'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * 0.85, h * 0.2, 60 + i * 50, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.07)'; g.stroke(); }
    g.fillStyle = '#e8c56a'; g.fillRect(0, h * 0.78, w, 10);
    g.fillStyle = '#ffffff'; g.font = `700 ${h * 0.09}px ${SCHRIFT}`; g.fillText('GESCHENKKARTE', w * 0.07, h * 0.18);
    g.font = `900 ${h * 0.38}px ${SCHRIFT}`; g.fillText('50 €', w * 0.07, h * 0.62);
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.font = `600 ${h * 0.065}px ${SCHRIFT}`; g.fillText('gekauft 2019', w * 0.07, h * 0.92);
  });
  const karte = netz(rbox(0.0856, 0.0016, 0.054, 0.004), [std('#172231'), std('#172231'), new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.3, metalness: 0.1 }), std('#172231'), std('#172231'), std('#172231')], 0.02, -0.035, 0.02, 0, 0.35, 0.06);
  G = szene;
  // Lampe, Wecker, Buch, Glas Wasser
  zyl(0.06, 0.07, 0.03, '#d9cbb0', N.x - 0.1, 0.588, N.z - 0.08); zyl(0.008, 0.008, 0.26, '#c8a24a', N.x - 0.1, 0.72, N.z - 0.08);
  netz(new THREE.CylinderGeometry(0.08, 0.13, 0.17, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#f2dfb8', emissive: '#ffcf7a', emissiveIntensity: 0.9, side: THREE.DoubleSide }), N.x - 0.1, 0.88, N.z - 0.08, 0, 0, 0, false);
  const lampe = new THREE.PointLight('#ffc874', 1.2, 3, 1.4); lampe.position.set(N.x - 0.1, 0.82, N.z - 0.05); lampe.castShadow = true; lampe.shadow.mapSize.set(512, 512); lampe.shadow.bias = -0.002; szene.add(lampe);
  kiste(0.12, 0.07, 0.05, '#2a2a2e', N.x + 0.12, 0.61, N.z - 0.05, -0.3);
  flaeche(0.09, 0.035, new THREE.MeshBasicMaterial({ map: schrift('03:14', 256, 100, '#111', '#ff3b30', 80), toneMapped: false }), N.x + 0.12 + Math.sin(-0.3) * 0.026, 0.615, N.z - 0.05 + Math.cos(-0.3) * 0.026, 0, -0.3);
  kiste(0.16, 0.03, 0.22, '#7a2e2e', N.x + 0.08, 0.588, N.z + 0.08, 0.2);
  zyl(0.03, 0.028, 0.1, std('#dfeff5', { transparent: true, opacity: 0.45, roughness: 0.05 }), N.x - 0.15, 0.623, N.z + 0.1);
  const staubGeo = new THREE.BufferGeometry(), sN = 120, sB = new Float32Array(sN * 3);
  for (let i = 0; i < sN; i++) sB.set([N.x - 0.3 + zufall() * 0.6, 0.45 + zufall() * 0.6, N.z - 0.1 + zufall() * 0.7], i * 3);
  staubGeo.setAttribute('position', new THREE.BufferAttribute(sB.slice(), 3));
  szene.add(new THREE.Points(staubGeo, new THREE.PointsMaterial({ map: weich, size: 0.01, transparent: true, opacity: 0.7, depthWrite: false, color: '#ffe3b0' })));
  return { lade, karte, staubGeo, sN, sB };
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
  const himmel = new THREE.HemisphereLight('#ffe9d2', '#5a4030', 0.55); szene.add(himmel);
  const fenster = new THREE.DirectionalLight('#cfe0ff', 1.6); fenster.position.set(-0.8, 2.6, -4.5); fenster.target.position.set(0.2, 0.6, 0);
  fenster.castShadow = true; fenster.shadow.mapSize.set(2048, 2048); Object.assign(fenster.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); fenster.shadow.bias = -0.0004; fenster.shadow.radius = 5;
  szene.add(fenster, fenster.target);
  const lampe = new THREE.SpotLight('#ffcf8f', 2.6, 6, 1.15, 1.0, 1.6); lampe.position.set(0, 1.7, -0.35); lampe.target.position.set(0, 0, -0.35);
  lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.0005; lampe.shadow.radius = 6; szene.add(lampe, lampe.target);
  const fuell = new THREE.PointLight('#ffd8b0', 1.2, 5, 1.5); fuell.position.set(0.4, 1.8, 1.2); szene.add(fuell);
  const kette = new THREE.PointLight('#ffb867', 0.6, 2.5, 1.6); kette.position.set(-0.6, 2.1, -2.05); szene.add(kette);

  const K = kueche(szene);
  const E2 = eimer(szene), SZI = schlafzimmer(szene);
  G = szene;
  const schmitz = figur(1.6), kumpel = figur(1.72);
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;

  // Gutscheine: 14 fallen in den Eimer, 6 liegen später gefächert auf dem Tisch
  const ARTEN = [
    { farbe: '#fff3d6', akzent: '#c0392b', wert: '100 €', laden: 'KAUFHAUS KRANZ', datum: 'gültig bis 31.12.2023' },
    { farbe: '#e6f4ff', akzent: '#2f6fb3', wert: '25 €', laden: 'WELLNESS', datum: 'gültig bis 31.12.2023' },
    { farbe: '#fde8f1', akzent: '#c2185b', wert: '50 €', laden: 'PARFÜMERIE', datum: 'gültig bis 31.12.2023' },
    { farbe: '#eaf7e6', akzent: '#1f9d55', wert: '30 €', laden: 'BAUMARKT', datum: 'gültig bis 31.12.2023' },
  ].map((a) => new THREE.MeshStandardMaterial({ map: tex(700, 400, (g, w, h) => gutscheinBild(g, w, h, a)), roughness: 0.85 }));
  const karte = (i) => netz(new THREE.BoxGeometry(0.17, 0.002, 0.097), [std('#fff'), std('#fff'), ARTEN[i % 4], std('#fff'), std('#fff'), std('#fff')]);
  const HAND = V(B.x + 0.06, 1.02, B.z + 0.06);
  const fallend = Array.from({ length: 14 }, (_, i) => ({
    m: karte(i), t0: 0.02 + i * 0.075,
    a: HAND.clone().add(V((zufall() - 0.5) * 0.06, i * 0.003, (zufall() - 0.5) * 0.04)),
    b: V(B.x + (zufall() - 0.5) * 0.14, 0.085 + i * 0.004, B.z + (zufall() - 0.5) * 0.12),
    r: V((zufall() - 0.5) * 0.4, zufall() * 6, (zufall() - 0.5) * 0.4), w: V(4 + zufall() * 8, zufall() * 5, 3 + zufall() * 6),
  }));
  const FACH = V(-0.05, 0.752, -0.42);
  const facher = Array.from({ length: 6 }, (_, i) => ({ m: karte(i + 1), i }));

  // Geldschein
  const sTex = tex(600, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9ccfc0'); gr.addColorStop(1, '#4f9a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8fff8'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#fff'; g.font = `900 ${h * 0.55}px ${SCHRIFT}`; g.fillText('20', w * 0.06, h * 0.62); g.font = `800 ${h * 0.14}px ${SCHRIFT}`; g.fillText('EURO', w * 0.07, h * 0.86);
    g.beginPath(); g.arc(w * 0.72, h * 0.5, h * 0.3, 0, 7); g.fillStyle = '#d9f2ea'; g.fill();
  });
  const schein = netz(new THREE.BoxGeometry(0.27, 0.003, 0.144), [std('#6fae9e'), std('#6fae9e'), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.8 }), std('#6fae9e'), std('#6fae9e'), std('#6fae9e')]);

  // ---------- ab Szene 5: Bridge-Club, Gutscheinberg, Handy-Check, Feuerwerk, Blaulicht, Ware, Taschen ----------
  const damen = ['ruth', 'inge', 'helga'].map((n) => ({ n, m: figur(1.58) }));
  const SITZ = { schmitz: V(0.3, -0.33, -1.08), helga: V(-0.3, -0.33, -1.1), ruth: V(-0.95, -0.33, -0.3), inge: V(0.95, -0.33, -0.3) }; // sitzen: Beine unterm Tisch
  // Schubladen der Damen mit Gutscheinen
  const LADEN = [[-0.12, -0.25, 0.25], [0.3, -0.52, -0.2], [0.36, -0.06, 0.4]].map(([x, z, ry], j) => {
    const gr = new THREE.Group(); szene.add(gr); G = gr;
    kiste(0.36, 0.012, 0.3, '#d9c4a3', 0, 0.006, 0);
    for (const sx of [-1, 1]) kiste(0.012, 0.09, 0.3, '#d9c4a3', sx * 0.174, 0.045, 0);
    kiste(0.36, 0.09, 0.012, '#d9c4a3', 0, 0.045, -0.144); kiste(0.38, 0.11, 0.02, ['#6f9690', '#a77b52', '#e8e2d6'][j], 0, 0.055, 0.155);
    for (let i = 0; i < 6; i++) { const k = karte(i + j); k.position.set((zufall() - 0.5) * 0.12, 0.02 + i * 0.008, (zufall() - 0.5) * 0.1); k.rotation.set((zufall() - 0.5) * 0.3, zufall() * 3, (zufall() - 0.5) * 0.3); }
    G = szene; return { gr, x, z, ry, j };
  });
  // 30 Gutscheine regnen auf den Tisch
  const berg = Array.from({ length: 30 }, (_, i) => ({ m: karte(i), p: V(-0.15 + zufall() * 0.62, 0.756 + i * 0.0022, -0.72 + zufall() * 0.68), ry: zufall() * 6.28, i }));
  // 30 Scheine (600 €), später 20 davon als Fächer (400 €)
  const scheine = Array.from({ length: 30 }, () => { const m = schein.clone(); szene.add(m); return m; });
  // Handy in Kims Hand (hängt an der Kamera), Bildschirm als Canvas
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'check', n: 0 };
  const zeilen = { check: [['Gekaufter Gutschein?', '#2a2622'], ['gilt 3 Jahre', '#1f9d55'], ['bis Jahresende', '#1f9d55'], ['egal, was draufsteht', '#c0392b']], bar: [['Bargeld auszahlen?', '#2a2622'], ['Nein. Nur Ware.', '#c0392b']] };
  const hTex = tex(540, 1100, (g, w, h) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('DEUTSCHLAND-', w / 2, 92); g.fillText('CHECK', w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 34px ${SCHRIFT}`; g.fillText('Gutscheine 2023', w / 2, 260);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = 360 + i * 170; g.fillStyle = f; g.fillRect(30, y - 70, w - 60, 130);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 16 ? 36 : 46}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 12);
    });
    g.textAlign = 'left';
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);
  // großer Gutschein fürs Datum + roter Strich
  const W = 0.34, H = 0.194, DK = V(-0.08, 0.754, -0.2), PZ_K = V(0.2, 0.757, -0.15);
  const datumKarte = netz(new THREE.BoxGeometry(W, 0.003, H), [std('#fff'), std('#fff'), new THREE.MeshStandardMaterial({ map: tex(1024, 586, (g, w, h) => gutscheinBild(g, w, h)), roughness: 0.85 }), std('#fff'), std('#fff'), std('#fff')], DK.x, DK.y, DK.z);
  const strich = netz(new THREE.BoxGeometry(0.15, 0.003, 0.016), new THREE.MeshStandardMaterial({ color: '#d0202a', roughness: 0.6 }), DK.x + 0.09, DK.y + 0.003, DK.z + 0.078, 0, 0, 0, false);
  // alter Gutschein von 2022: wirklich weg
  const altKarte = netz(new THREE.BoxGeometry(0.17, 0.002, 0.097), [std('#fff'), std('#fff'), new THREE.MeshStandardMaterial({ map: tex(700, 400, (g, w, h) => gutscheinBild(g, w, h, { farbe: '#efe6d6', akzent: '#7a5c3a', wert: '50 €', laden: 'BUCHLADEN', datum: 'gültig bis 31.12.2022' })), roughness: 0.9 }), std('#fff'), std('#fff'), std('#fff')]);
  // Feuerwerk hinterm Fenster
  const FW = 6, FWN = 60, fwGeo = new THREE.BufferGeometry();
  fwGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FW * FWN * 3), 3)); fwGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(FW * FWN * 3), 3));
  const fwPunkte = new THREE.Points(fwGeo, new THREE.PointsMaterial({ map: weich, size: 0.07, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); szene.add(fwPunkte);
  const fwFarben = ['#ff4d6d', '#ffd23f', '#5ee6ff', '#b388ff', '#7dff8a', '#ff9f43'].map((c) => new THREE.Color(c));
  const fwBurst = Array.from({ length: FW }, (_, b) => ({ c: V(-1.25 + zufall() * 1.3, 1.65 + zufall() * 0.7, -3.1 - zufall() * 0.6), dirs: Array.from({ length: FWN }, () => V(zufall() - 0.5, zufall() - 0.5, zufall() - 0.5).normalize().multiplyScalar(0.5 + zufall() * 0.35)), farbe: fwFarben[b] }));
  const fwLicht = new THREE.PointLight('#ffffff', 0, 4, 1.5); fwLicht.position.set(-0.6, 1.6, -2.5); szene.add(fwLicht);
  // Blaulicht durchs Fenster
  const blau = new THREE.PointLight('#2f6bff', 0, 5, 1.2), rot = new THREE.PointLight('#ff2a3a', 0, 5, 1.2);
  blau.position.set(-1.0, 1.4, -2.0); rot.position.set(-0.2, 1.4, -2.0); szene.add(blau, rot);
  // Ware: Parfüm, Buch, Hammer, Teedose – je auf ihrem Gutschein
  const WARE = [];
  const ware = (x, z, bau) => { const gr = new THREE.Group(); gr.position.set(x, 0.756, z); szene.add(gr); G = gr; const k = karte(WARE.length); k.position.set(0, 0, 0); k.rotation.y = (zufall() - 0.5) * 0.6; bau(); G = szene; WARE.push(gr); };
  ware(-0.1, -0.32, () => { kiste(0.07, 0.11, 0.05, std('#f3a6c0', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0.06, 0); zyl(0.018, 0.018, 0.03, std('#d4af37', { metalness: 0.8, roughness: 0.3 }), 0, 0.13, 0); });
  ware(0.18, -0.48, () => { kiste(0.15, 0.035, 0.21, '#2f5f8a', 0, 0.02, 0, 0.3); kiste(0.14, 0.03, 0.2, '#f4efe4', 0.006, 0.02, 0, 0.3); });
  ware(0.34, -0.16, () => { zyl(0.012, 0.012, 0.25, '#b07a45', 0, 0.015, 0).rotation.z = Math.PI / 2; kiste(0.035, 0.035, 0.1, std('#5a5f66', { metalness: 0.8, roughness: 0.35 }), 0.12, 0.02, 0); });
  ware(0.06, -0.08, () => { zyl(0.045, 0.045, 0.12, std('#2e7d4f', { roughness: 0.4 }), 0, 0.06, 0); zyl(0.047, 0.047, 0.02, std('#d4af37', { metalness: 0.8, roughness: 0.3 }), 0, 0.125, 0); });
  // Einkaufstaschen
  const taschen = Array.from({ length: 3 }, (_, i) => { const gr = new THREE.Group(); szene.add(gr); G = gr; kiste(0.24, 0.28, 0.12, ['#c9a46a', '#e8e2d6', '#c0392b'][i], 0, 0.14, 0, 0, 0.006); netz(new THREE.TorusGeometry(0.05, 0.006, 6, 16, Math.PI), '#7a5a3a', 0, 0.28, 0); G = szene; return gr; });
  // Fächer in Frau Schmitz' Hand am Schluss
  const handFach = Array.from({ length: 5 }, (_, i) => karte(i));
  const prozentKarte = karte(0); prozentKarte.position.copy(PZ_K); prozentKarte.rotation.set(0, 0.15, 0);

  // Partikel: Staub im Fensterlicht, Schnee draußen, Dampf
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
  const S = (i) => SZ[i].start;
  const SCH = V(-0.22, 0.12, -1.3), KOPF_S = SCH.clone().add(V(0, 1.38, 0)); // Frau Schmitz neben dem Eimer
  const T = {
    vier: wt(0, '400'), muell: wt(0, 'Müll'), alle: wt(1, 'Alle'), dein: wt(1, 'Dein'), taucht: wt(1, 'taucht'),
    kaufen: wt(2, 'kaufen'), zwanzig: wt(2, '20'), hunderter: wt(2, 'Hunderter'), amazon: wt(3, 'Amazon'), liegt: wt(3, 'liegt'), jahr: wt(1, '2023'), nacht: wt(3, 'Nachtkästchen'),
  };
  const IN = V(B.x, 0.2, B.z - 0.02), RAUF = V(B.x, 1.6, B.z + 0.32); // Kamera im Eimer, Blick nach oben
  const OBEN = V(B.x, 0.42, B.z); // Eimerrand
  const LADE = V(N.x, 0.4, N.z + 0.3);
  const KARTE = () => SZI.karte.getWorldPosition(new THREE.Vector3());
  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokuspunkt, Reißschwenk (0 = harter Schnitt), Extra]
  const EIN = [
    [0, IN, IN.clone().add(V(0, -0.04, 0)), RAUF, RAUF.clone().add(V(0.05, 0, 0)), 78, HAND, 0], // im Eimer: Gutscheine regnen aufs Objektiv
    [T.vier, V(-1.15, 0.9, -0.62), V(-1.05, 0.86, -0.7), V(B.x, 0.72, B.z), V(B.x, 0.62, B.z), 40, V(B.x, 0.7, B.z), 0], // seitlich: Gutscheine fallen
    [T.muell, V(-1.3, 0.75, -0.45), V(-1.2, 0.68, -0.55), OBEN, OBEN, 40, OBEN, 0], // Deckel knallt zu
    [S(1), V(B.x + 0.07, 0.36, B.z + 0.08), V(B.x + 0.05, 0.3, B.z + 0.06), V(B.x - 0.02, 0.08, B.z - 0.02), V(B.x - 0.02, 0.08, B.z - 0.03), 62, V(B.x, 0.1, B.z), 0], // im dunklen Eimer: Gutscheine auf Müll
    [T.alle, KOPF_S.clone().add(V(0.35, -0.02, 0.75)), KOPF_S.clone().add(V(0.28, -0.02, 0.62)), KOPF_S, KOPF_S, 36, KOPF_S, 0], // Frau Schmitz nah
    [T.jahr, KOPF_S.clone().add(V(-0.3, -0.55, 0.55)), KOPF_S.clone().add(V(-0.25, -0.5, 0.45)), KOPF_S.clone().add(V(0, -0.1, 0)), KOPF_S, 44, KOPF_S, 0], // Untersicht: „Von 2023.“
    [T.dein, V(0.1, 1.3, 0.7), V(0.0, 1.3, 0.75), V(-1.6, 1.2, 0.4), V(-1.5, 1.25, 0.4), 50, V(-1.5, 1.2, 0.45), -1], // Reißschwenk zur Tür
    [T.taucht, IN, IN.clone().add(V(0, -0.05, 0)), RAUF, RAUF, 78, V(B.x, 1.0, B.z), 0], // im Eimer: Kumpel taucht rein
    [S(2), V(-1.75, 1.15, 0.05), V(-1.6, 1.1, -0.1), V(-0.55, 0.65, -1.15), V(-0.55, 0.6, -1.15), 46, V(B.x, 0.6, B.z), 1], // Totale: Beine aus dem Eimer
    [T.kaufen, V(0.05, 1.42, -0.05), V(0.0, 1.32, -0.12), FACH, FACH.clone().add(V(0, 0, -0.02)), 50, FACH, 0], // Gutscheine gefächert auf dem Tisch
    [T.zwanzig, V(0, 1.28, 0.55), V(0, 1.24, 0.45), V(0.08, 0.74, -0.15), V(0.08, 0.76, -0.2), 50, V(0.08, 0.76, -0.12), 0], // POV: Schein klatscht
    [T.hunderter, KOPF_S.clone().add(V(0.45, -0.05, 0.85)), KOPF_S.clone().add(V(0.35, -0.03, 0.7)), KOPF_S, KOPF_S, 38, KOPF_S, 0], // Frau Schmitz lacht
    [S(3), V(N.x + 0.45, 0.42, N.z + 1.0), V(N.x + 0.3, 0.5, N.z + 0.85), LADE, LADE, 50, LADE, 1], // Reißschwenk: Nachtkästchen springt auf
    [T.nacht, V(N.x - 0.55, 0.75, N.z + 0.75), V(N.x - 0.42, 0.68, N.z + 0.62), LADE, LADE.clone().add(V(0.02, 0, 0)), 42, LADE, 0], // seitlich: offene Lade
    [T.amazon, V(N.x + 0.02, 1.0, N.z + 0.36), V(N.x + 0.02, 0.82, N.z + 0.33), V(N.x + 0.02, 0.38, N.z + 0.3), V(N.x + 0.02, 0.38, N.z + 0.31), 48, V(N.x, 0.4, N.z + 0.3), 0], // von oben in die Lade
    [T.liegt, V(N.x + 0.1, 0.66, N.z + 0.52), V(N.x + 0.08, 0.6, N.z + 0.46), 'karte', 'karte', 34, 'karte', 0], // Makro: die Karte
  ];
  const wt2 = (i, wort, n = 0) => SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n][1];
  Object.assign(T, {
    bridge: wt(4, 'Bridge'), jede: wt(4, 'Jede'), schublade4: wt(4, 'Schublade'),
    dreissig: wt(5, '30'), dreitausend: wt(5, '3.000'), bezahlt: wt(5, 'Bezahlt'),
    gekaufte: wt(6, 'Gekaufte'), drei: wt(6, 'drei'), jahresende: wt(6, 'Jahresende'), egal: wt(6, 'Egal'),
    jahr7: wt(7, '2023'), silvester: wt(7, 'Silvester'), aeltere: wt(7, 'Ältere'), weg: wt(7, 'weg'),
    betrug: wt(8, 'Betrug'), sagt: wt(8, 'Sagt'), keiner: wt(8, 'keiner'),
    nicht: wt(9, 'nicht'), nur: wt(9, 'Nur'),
    gegen: wt(10, 'gegen'), zwanzigG: wt2(10, '20', 1), vierhundert: wt(10, '400'),
    geht: wt(11, 'Geht'), ehrlich: wt(11, 'ehrlich'),
    und: wt(12, 'Und'), selbst: wt(12, 'selbst'),
  });
  const KOPF = (p) => p.clone().add(V(0, 1.36, 0));
  const KU = V(0.6, 0, 0.45), KAL = V(1.715, 1.35, 1.2), TISCH = V(0.08, 0.76, -0.38), PZ = V(0.2, 0.756, -0.15);
  const KS = V(1.2, -0.36, 0.56); // Kumpel zusammengesackt auf dem Stuhl
  EIN.push(
    [S(4), V(0, 1.35, 0.95), V(0, 1.3, 0.8), V(0, 0.95, -0.55), V(0, 0.95, -0.6), 46, V(0, 1.0, -0.8), 1, 'club'],
    [T.bridge, KOPF(SITZ.inge).add(V(-0.42, -0.02, 0.6)), KOPF(SITZ.inge).add(V(-0.36, -0.02, 0.5)), KOPF(SITZ.inge), KOPF(SITZ.inge), 38, KOPF(SITZ.inge), 0, 'inge'],
    [T.jede, V(0.05, 1.75, 0.35), V(0.02, 1.62, 0.22), V(0.1, 0.78, -0.3), V(0.1, 0.78, -0.32), 52, V(0.1, 0.8, -0.3), 0, 'laden'],
    [T.schublade4, V(-0.2, 1.12, 0.45), V(-0.12, 1.06, 0.36), V(0.1, 0.84, -0.4), V(0.12, 0.84, -0.42), 42, V(0.05, 0.82, -0.25), 0, 'laden2'],
    [S(5), KAL.clone().add(V(-0.85, 0.06, -0.15)), KAL.clone().add(V(-0.72, 0.04, -0.1)), KAL, KAL, 40, KAL, 1, 'kal'],
    [T.dreissig, V(0.3, 1.5, -0.02), V(0.28, 1.4, -0.1), V(0.16, 0.75, -0.38), V(0.16, 0.75, -0.39), 50, V(0.16, 0.76, -0.38), 0, 'berg'],
    [T.dreitausend, V(0.62, 0.9, 0.3), V(0.55, 0.88, 0.2), V(0.0, 0.76, -0.5), V(0.02, 0.76, -0.52), 40, V(0.2, 0.77, -0.3), 0, 'berg2'],
    [T.bezahlt, V(0, 1.28, 0.55), V(0, 1.24, 0.45), V(0.05, 0.76, -0.12), V(0.05, 0.76, -0.16), 50, V(0.05, 0.78, -0.05), 0, 'zahlen'],
    [S(6), V(0.3, 1.25, 0.62), V(0.28, 1.24, 0.56), V(0, 0.9, -0.5), V(0, 0.9, -0.52), 45, 'handy', 1, 'handy'],
    [T.drei, V(0.28, 1.24, 0.56), V(0.27, 1.24, 0.54), V(0, 0.9, -0.52), V(0, 0.9, -0.52), 30, 'handy', 0, 'handy2'],
    [T.egal, DK.clone().add(V(0.14, 0.24, 0.26)), DK.clone().add(V(0.12, 0.2, 0.2)), DK.clone().add(V(0.06, 0, 0.04)), DK.clone().add(V(0.08, 0, 0.05)), 36, DK.clone().add(V(0.08, 0, 0.06)), 0, 'datum'],
    [S(7), KAL.clone().add(V(-0.8, 0.04, -0.12)), KAL.clone().add(V(-0.68, 0.02, -0.08)), KAL, KAL, 38, KAL, 1, 'kal2'],
    [T.silvester, V(0.35, 1.2, 0.35), V(0.22, 1.26, 0.12), V(-0.6, 1.6, -2.3), V(-0.6, 1.62, -2.3), 44, V(-0.6, 1.55, -2.3), 1, 'feuerwerk'],
    [T.aeltere, V(-1.3, 0.95, -1.55), V(-1.18, 0.88, -1.48), V(B.x, 0.55, B.z), V(B.x, 0.5, B.z), 40, V(B.x, 0.55, B.z), 0, 'alt'],
    [S(8), KOPF(KU).add(V(-0.34, 0.15, 0.62)), KOPF(KU).add(V(-0.28, 0.15, 0.52)), KOPF(KU).add(V(0, 0.15, 0)), KOPF(KU).add(V(0, 0.15, 0)), 38, KOPF(KU).add(V(0, 0.15, 0)), 0, 'sorge'],
    [T.betrug, V(0.95, 1.45, 1.25), V(0.85, 1.4, 1.1), V(-0.4, 1.1, -1.4), V(-0.38, 1.1, -1.4), 50, V(0, 1.0, -0.9), 0, 'blaulicht'],
    [T.sagt, KOPF(SITZ.schmitz).add(V(0.22, 0, 0.62)), KOPF(SITZ.schmitz).add(V(0.17, 0, 0.5)), KOPF(SITZ.schmitz), KOPF(SITZ.schmitz), 38, KOPF(SITZ.schmitz), 0, 'boese'],
    [T.keiner, V(0.3, 1.5, 0.1), V(0.28, 1.42, 0.0), V(0.16, 0.75, -0.42), V(0.16, 0.75, -0.5), 54, V(0.16, 0.76, -0.38), 0, 'weg'],
    [S(9), V(0.3, 1.25, 0.62), V(0.28, 1.24, 0.56), V(0, 0.9, -0.5), V(0, 0.9, -0.52), 38, 'handy', 1, 'handy3'],
    [T.nur, V(0.1, 1.45, 0.2), V(0.1, 1.36, 0.1), TISCH, TISCH.clone().add(V(0, 0, -0.02)), 48, TISCH, 0, 'ware'],
    [S(10), V(0.3, 1.35, 0.75), V(0.2, 1.35, 0.68), V(-1.3, 1.05, 0.3), V(-0.75, 1.05, 0.25), 48, V(-0.9, 1.0, 0.35), -1, 'taschen'],
    [T.gegen, PZ.clone().add(V(0.06, 0.3, 0.26)), PZ.clone().add(V(0.04, 0.25, 0.2)), PZ, PZ.clone().add(V(-0.02, 0, 0)), 38, PZ, 0, 'prozent'],
    [T.zwanzigG, V(0.08, 1.6, -0.1), V(0.08, 1.48, -0.2), TISCH, TISCH, 50, TISCH, 0, 'fach400'],
    [S(11), V(0.85, 1.2, 1.75), V(0.92, 1.14, 1.6), V(1.15, 0.75, 0.45), V(1.15, 0.72, 0.45), 44, V(1.2, 0.8, 0.47), 1, 'platt'],
    [T.ehrlich, V(0.7, 1.15, 1.35), V(0.74, 1.13, 1.25), V(1.02, 0.98, 0.5), V(1.02, 0.98, 0.5), 40, V(1.02, 0.98, 0.5), 0, 'platt2'],
    [S(12), IN, IN.clone().add(V(0, -0.04, 0)), RAUF, RAUF, 78, HAND, 0, 'fisch'],
    [T.und, KOPF_S.clone().add(V(0.32, -0.3, 0.85)), KOPF_S.clone().add(V(0.26, -0.28, 0.72)), KOPF_S.clone().add(V(0, -0.25, 0)), KOPF_S.clone().add(V(0, -0.22, 0)), 40, KOPF_S.clone().add(V(0, -0.3, 0.1)), 0, 'facherS'],
    [T.selbst, V(0.7, 1.4, 0.7), V(0.55, 1.35, 0.5), V(-0.35, 0.95, -1.2), V(-0.35, 0.95, -1.2), 46, V(-0.3, 1.0, -1.2), 0, 'schluss'],
  );

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1][0]) e++;
    const [a0, cv, cb, lv0, lb0, fov, fok0, wisch, nm = ''] = EIN[e];
    SZI.lade.position.z = N.z + (t > S(3) ? lerp(0, 0.27, backOut((t - S(3) - 0.05) / 0.35)) : 0); SZI.lade.updateMatrixWorld(true);
    const kp = KARTE();
    const lv = lv0 === 'karte' ? kp : lv0, lb = lb0 === 'karte' ? kp : lb0, fok = fok0 === 'karte' ? kp : fok0 === 'handy' ? null : fok0;
    const a1 = e + 1 < EIN.length ? EIN[e + 1][0] : gesamt;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.15);
    cam.position.copy(cv).lerp(cb, k);
    const blick = lv.clone().lerp(lb, k);
    let w = 0;
    if (wisch) { const q = clamp((t - a0) / 0.22); blick.add(V(-wisch * (1 - raus(q)) * 1.4, 0, 0)); w = (1 - q) * 0.06; }
    const naechste = EIN[e + 1];
    if (naechste && naechste[7]) { const q = clamp((a1 - t) / 0.12); if (q < 1) { blick.add(V(naechste[7] * (1 - q) * 0.8, 0, 0)); w = Math.max(w, (1 - q) * 0.06); } }
    const puls = (t0, d, s) => Math.max(0, 1 - Math.abs(t - t0) / d) * s;
    const stoss = puls(T.muell + 0.05, 0.3, 0.03) + puls(T.taucht + 0.1, 0.3, 0.025) + puls(T.zwanzig + 0.12, 0.25, 0.015) + puls(S(3) + 0.15, 0.3, 0.015)
      + [0, 1, 2].reduce((a, j) => a + puls(T.jede + j * 0.22 + 0.22, 0.2, 0.018), 0) + puls(T.weg + 0.05, 0.25, 0.02) + puls(T.betrug, 0.3, 0.012) + puls(T.keiner + 0.1, 0.3, 0.015);
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    const imEimer = [0, 3, 7].includes(e) || nm === 'fisch';
    const hand = imEimer ? 0.003 : 0.008;
    cam.position.add(V(n(1.3) * hand + n(31) * stoss, n(1.7, 2) * hand + n(27) * stoss, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    bokeh.uniforms.focus.value = fok ? cam.position.distanceTo(fok) : 0.3;
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    const camHoch = V(0, 1, 0).applyQuaternion(cam.quaternion), camVor = V(0, 0, -1).applyQuaternion(cam.quaternion);

    // Deckel: offen, knallt auf „Müll“ zu, federt einen Spalt auf, fliegt bei „taucht“ auf
    let winkel = 1.9;
    if (t > T.muell - 0.12) winkel = lerp(1.9, 0, clamp((t - T.muell + 0.12) / 0.12)) + (t > T.muell ? 0.2 * Math.abs(Math.sin((t - T.muell) * 14)) * Math.exp(-(t - T.muell) * 6) + 0.12 * clamp((t - T.muell) / 0.3) : 0);
    if (t > T.taucht - 0.1) winkel = lerp(0.12, 2.0, backOut((t - T.taucht + 0.1) / 0.25));
    if (t > T.weg - 0.1) winkel = lerp(2.0, 0, clamp((t - T.weg + 0.1) / 0.12)) + (t > T.weg ? 0.15 * Math.abs(Math.sin((t - T.weg) * 14)) * Math.exp(-(t - T.weg) * 6) : 0);
    if (t > S(12) - 0.05) winkel = lerp(0, 2.0, backOut((t - S(12) + 0.05) / 0.3));
    E2.deckel.rotation.x = -winkel;
    E2.innen.intensity = e === 3 ? 0.5 : 0;

    // Gutscheine fallen in den Eimer
    fallend.forEach((c) => {
      let f = clamp((t - c.t0) / 1.05);
      if (t >= S(12)) f = 1 - clamp((t - S(12) - 0.2 - (13 - fallend.indexOf(c)) * 0.04) / 0.8); // Frau Schmitz fischt sie wieder raus
      const g = f * f;
      c.m.position.copy(c.a).lerp(c.b, g); c.m.position.x += Math.sin(f * 6 + c.w.y) * 0.03 * (1 - f); c.m.position.z += Math.cos(f * 5 + c.w.x) * 0.03 * (1 - f);
      c.m.rotation.set(c.r.x + c.w.x * f * (1 - f) * 1.4, c.r.y + c.w.y * f, c.r.z + c.w.z * f * (1 - f) * 1.4);
      c.m.visible = t < S(12) || (f > 0.03 && t < T.und);
    });
    // Ab „kaufen“ liegen gerettete Gutscheine gefächert auf dem Tisch
    facher.forEach(({ m, i }) => {
      m.visible = t > S(2) && t < S(4);
      const q = raus((t - T.kaufen - i * 0.06) / 0.35);
      m.position.copy(FACH).add(V(Math.sin((i - 2.5) * 0.28 * q) * 0.12, 0.002 + i * 0.0025, -Math.cos((i - 2.5) * 0.28 * q) * 0.12 + 0.12));
      m.rotation.set(0, -(i - 2.5) * 0.28 * q + 0.1, 0);
    });

    // Geldschein: klatscht auf „20“ auf den Tisch, Kims Arm kommt von unten ins Bild
    schein.visible = (t > T.zwanzig - 0.15 && t < S(4)) || nm === 'prozent';
    const klatsch = clamp((t - T.zwanzig + 0.15) / 0.2);
    schein.position.set(0.12, lerp(0.95, 0.772, klatsch * klatsch), lerp(0.15, -0.14, klatsch) + (t > T.hunderter ? -0.2 * raus((t - T.hunderter) / 0.4) : 0)); schein.rotation.set(0, 0.2, 0);
    if (nm === 'prozent') { const q = raus((t - wt(10, 'Prozent')) / 0.4); schein.position.set(PZ.x + lerp(0.35, 0.12, q), 0.76, PZ.z + 0.04); schein.rotation.set(0, -0.3, 0); prozentKarte.visible = true; } else prozentKarte.visible = false;
    arm.visible = t > T.zwanzig - 0.25 && t < T.hunderter;
    if (nm === 'zahlen' || nm.startsWith('handy')) { arm.visible = true; zeigeFigur(arm, 'arm_kim', nm === 'zahlen' ? V(0.1, lerp(-0.75, -0.4, raus((t - T.bezahlt + 0.1) / 0.4)), -0.55) : V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, nm === 'zahlen' ? -0.15 : -0.05); }
    else if (arm.visible) { const vor = raus((t - T.zwanzig + 0.25) / 0.3) - glatt(T.hunderter - 0.35, T.hunderter, t); zeigeFigur(arm, 'arm_kim', V(0.1, lerp(-0.75, -0.38, vor), -0.55), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.15); }

    // Frau Schmitz: wirft, schimpft, staunt, lacht. Im Eimer schaut sie von oben rein.
    let sName = t < T.muell ? 'schmitz_wirft' : 'schmitz_zu';
    if (t >= T.alle && t < T.dein) sName = Math.floor(t * 8) % 2 ? 'schmitz_spricht' : 'schmitz_zu';
    if (t >= S(2)) sName = t < T.zwanzig ? 'schmitz_staunt' : 'schmitz_lacht';
    let sPos = SCH;
    if (t >= S(4) && t < S(12)) { sPos = SITZ.schmitz; sName = t < T.bridge ? (Math.floor(t * 8) % 2 ? 'schmitz_spricht' : 'schmitz_zu') : t >= S(8) && t < S(10) ? 'schmitz_zu' : 'schmitz_lacht'; }
    if (t >= S(12)) sName = t < T.und ? 'schmitz_staunt' : 'schmitz_lacht';
    zeigeFigur(schmitz, sName, sPos, cam, { zeit: t, wippen: t > T.hunderter && t < S(4) ? 0.015 : 0 });
    if (e === 0 || nm === 'fisch') { // von unten gesehen: Ausschnitt parallel zum Bild, Gesicht über der Öffnung
      schmitz.quaternion.copy(cam.quaternion);
      schmitz.position.copy(cam.position).addScaledVector(camVor, 1.35).addScaledVector(camHoch, -0.95 - 0.1 * raus(t / 1.0));
    }

    // Kumpel: rennt rein, taucht kopfüber in den Eimer, Beine strampeln raus
    kumpel.visible = (t > T.dein - 0.1 && t < S(3)) || t >= S(8);
    if (t >= S(8)) {
      kumpel.scale.x = 1;
      if (t < S(10)) zeigeFigur(kumpel, t >= T.betrug && t < T.sagt ? 'kumpel_stopp' : 'kumpel_sorge', KU, cam, { zeit: t });
      else if (t < S(11)) zeigeFigur(kumpel, 'kumpel_lauf', V(lerp(-2.5, -0.95, raus((t - S(10)) / 1.3)), 0, lerp(0.5, 0.3, raus((t - S(10)) / 1.3))), cam, { zeit: t, wippen: t < S(10) + 1.2 ? 0.04 : 0 });
      else if (t < S(12)) { zeigeFigur(kumpel, t < T.ehrlich ? 'kumpel_platt' : 'kumpel_grins2', KS, cam, { zeit: t }); kumpel.rotation.z = 0.18; }
      else zeigeFigur(kumpel, 'kumpel_grins', KU, cam, { zeit: t });
    } else if (kumpel.visible) {
      if (t < T.taucht) {
        const lauf = raus((t - T.dein) / 0.55);
        zeigeFigur(kumpel, 'kumpel_rennt', V(lerp(-2.7, -1.25, lauf), 0, lerp(0.6, 0.35, lauf)), cam, { zeit: t, wippen: 0.05 });
      } else if (t < S(2)) { // aus dem Eimer gesehen: kopfüber auf die Kamera zu
        zeigeFigur(kumpel, 'kumpel_stopp', V(0, 0, 0), cam, { zeit: t });
        const d = lerp(1.7, 0.75, raus((t - T.taucht) / 0.4));
        kumpel.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI));
        kumpel.position.copy(cam.position).addScaledVector(camVor, d).addScaledVector(camHoch, 1.5);
      } else { // Beine ragen aus dem Eimer und strampeln
        zeigeFigur(kumpel, 'kumpel_stopp', V(B.x, 1.18 + Math.abs(Math.sin(t * 11)) * 0.02, B.z), cam, { zeit: t });
        kumpel.rotation.z = Math.PI + Math.sin(t * 9) * 0.06; kumpel.scale.x = 0.72; // schmaler, damit der Oberkörper im Eimer verschwindet
      }
    }


    // ---------- ab Szene 5 ----------
    K.kram.visible = t < S(4);
    dampf.forEach((d) => { d.m.visible = t < S(4); });
    // Kalender: Woche vergeht (Szene 6), Jahre zählen bis 2026 (Szene 8)
    const kalNeu = nm === 'kal' ? ['DEZEMBER', String(Math.min(21, 14 + Math.floor((t - S(5)) / 0.11)))]
      : nm === 'kal2' ? ['GILT BIS', String(2023 + clamp(Math.floor((t - T.jahr7 - 0.25) / 0.28), 0, 3))] : ['DEZEMBER', t > S(5) ? '21' : '14'];
    if (kalNeu[0] !== K.kalZ.kopf || kalNeu[1] !== K.kalZ.zahl) { K.kalZ.kopf = kalNeu[0]; K.kalZ.zahl = kalNeu[1]; K.kal.userData.neu(); }
    // Damen sitzen am Tisch
    const club = t >= S(4) && t < S(12);
    damen.forEach(({ n, m }, i) => {
      m.visible = club;
      if (!club) return;
      let ausdruck = 'lacht';
      if (t < T.jede) ausdruck = Math.floor(t * 7 + i * 2) % 3 ? 'lacht' : 'spricht';
      if (t >= T.sagt && t < S(10)) ausdruck = 'boese';
      zeigeFigur(m, `${n}_${ausdruck}`, SITZ[n], cam, { zeit: t + i * 1.3, wippen: ausdruck === 'lacht' && t < S(5) ? 0.012 : 0 });
    });
    // Schubladen knallen auf den Tisch
    LADEN.forEach(({ gr, x, z, ry, j }) => {
      const t0 = T.jede + j * 0.22, f = backOut((t - t0) / 0.3);
      gr.visible = t >= t0 - 0.05 && t < S(5);
      gr.position.set(x, lerp(1.3, 0.752, clamp((t - t0) / 0.22) ** 2), z); gr.rotation.set(0, ry + (1 - f) * 0.4, 0);
    });
    // Gutscheinberg: regnet auf „30“, wird auf „keiner“ zurückgeschoben
    berg.forEach(({ m, p, ry, i }) => {
      const t0 = T.dreissig - 0.25 + i * 0.022, f = clamp((t - t0) / 0.28);
      const zurueck = raus((t - T.keiner - i * 0.01) / 0.5);
      m.visible = t >= t0 && t < S(9);
      m.position.set(p.x, lerp(1.25, p.y, f * f), p.z - zurueck * 1.3); m.position.y = Math.max(p.y, m.position.y) - (zurueck > 0.55 ? (zurueck - 0.55) * 0.8 : 0);
      m.rotation.set((1 - f) * 2.5, ry + (1 - f) * 3, (1 - f) * 1.2);
    });
    // Scheine: 600 € werden rübergeschoben, später 400 € als Fächer
    scheine.forEach((m, i) => {
      if (t >= T.bezahlt - 0.2 && t < S(6)) {
        m.visible = true; const q = raus((t - T.bezahlt + 0.1) / 0.45), f = raus((t - wt(5, '600')) / 0.4);
        m.position.set(0.05 + Math.sin(i * 0.12 * f) * 0.08, 0.758 + i * 0.0032, lerp(0.22, -0.08, q) - Math.cos(i * 0.12 * f) * 0.0); m.rotation.set(0, 0.1 + (i - 15) * 0.035 * f, 0);
      } else if (i < 20 && t >= T.zwanzigG - 0.1 && t < S(11)) {
        m.visible = true; const q = raus((t - T.zwanzigG - i * 0.03) / 0.5);
        const a = (i / 20) * Math.PI * 2 * q; m.position.set(TISCH.x + Math.sin(a) * 0.13 * q, 0.758 + i * 0.0025, TISCH.z + Math.cos(a) * 0.13 * q); m.rotation.set(0, a + Math.PI / 2, 0);
      } else m.visible = false;
    });
    // Handy-Check
    const handyAn = nm.startsWith('handy');
    handy.visible = handyAn;
    if (handyAn) {
      const modus = nm === 'handy3' ? 'bar' : 'check';
      const anz = modus === 'bar' ? (t >= T.nicht ? 2 : t >= wt(9, 'Bargeld') ? 1 : 0) : [T.gekaufte, T.drei, T.jahresende, T.egal].filter((x) => t >= x).length;
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = -0.03 + Math.sin(t * 2.1) * 0.002;
    }
    // Datum wird rot durchgestrichen
    datumKarte.visible = strich.visible = nm === 'datum';
    strich.scale.x = Math.max(0.001, raus((t - T.egal - 0.15) / 0.3));
    // alter Gutschein fällt in den Eimer
    altKarte.visible = t >= T.aeltere - 0.1 && t < S(8);
    { const f = clamp((t - T.aeltere) / 0.55); altKarte.position.set(B.x + 0.02, lerp(1.05, 0.13, f * f), B.z + 0.02); altKarte.rotation.set(f * 0.35, f * 2.4, f * 0.2); }
    // Feuerwerk
    fwPunkte.visible = t > T.silvester - 0.05 && t < T.aeltere;
    if (fwPunkte.visible) {
      const pos = fwGeo.attributes.position, col = fwGeo.attributes.color; let blitz = 0, blitzFarbe = fwFarben[0];
      fwBurst.forEach((b, bi) => {
        const alter = t - (T.silvester + bi * 0.12);
        b.dirs.forEach((d, k) => {
          const j = bi * FWN + k;
          if (alter < 0) { pos.setXYZ(j, 0, -50, 0); return; }
          pos.setXYZ(j, b.c.x + d.x * alter * 1.6, b.c.y + d.y * alter * 1.6 - 0.4 * alter * alter, b.c.z + d.z * alter * 1.6);
          const hell = Math.max(0, 1 - alter / 1.1); col.setXYZ(j, b.farbe.r * hell, b.farbe.g * hell, b.farbe.b * hell);
        });
        const bl = alter >= 0 ? Math.exp(-alter * 6) : 0; if (bl > blitz) { blitz = bl; blitzFarbe = b.farbe; }
      });
      pos.needsUpdate = col.needsUpdate = true; fwLicht.color.copy(blitzFarbe); fwLicht.intensity = blitz * 6;
    } else fwLicht.intensity = 0;
    // Haken: Licht wird dunkler, Blaulicht ab „Betrug“
    const haken = t >= S(8) && t < S(10);
    himmel.intensity = haken ? 0.32 : 0.55; lampe.intensity = haken ? 1.5 : 2.6;
    const blink = t >= T.betrug - 0.05 && t < S(9) ? Math.floor((t - T.betrug) / 0.18) % 2 : -1;
    blau.intensity = blink === 0 ? 4 : 0; rot.intensity = blink === 1 ? 4 : 0;
    // Ware ploppt auf den Tisch
    WARE.forEach((gr, i) => { const q = backOut((t - T.nur - i * 0.1) / 0.3); gr.visible = t >= T.nur + i * 0.1 && t < S(10); gr.scale.setScalar(Math.max(0.001, q)); });
    // Taschen: Kumpel trägt sie rein, später stehen sie am Stuhl
    taschen.forEach((gr, i) => {
      gr.visible = t >= S(10) && t < S(12);
      if (t < S(11)) {
        const rechts = V(1, 0, 0).applyQuaternion(cam.quaternion); rechts.y = 0; rechts.normalize();
        gr.position.copy(kumpel.position).addScaledVector(rechts, [-0.3, 0.3, 0.36][i]).add(V(0, 0.42 + (i === 2 ? -0.06 : 0) + Math.abs(Math.sin(t * 9 + i)) * 0.02, 0.02 + i * 0.01));
        gr.rotation.set(0, 0, Math.sin(t * 9 + i) * 0.08);
      } else { gr.position.set([0.85, 1.55, 1.0][i], 0, [0.75, 0.7, 0.95][i]); gr.rotation.set(0, i * 0.7, i === 2 ? 1.45 : 0); }
    });
    // Fächer in Frau Schmitz' Hand
    handFach.forEach((m, i) => {
      m.visible = t >= T.und;
      if (!m.visible) return;
      const zurCam = cam.position.clone().sub(SCH).setY(0).normalize();
      m.position.copy(SCH).add(V(0, 0.95, 0)).addScaledVector(zurCam, 0.1 + i * 0.003);
      m.lookAt(m.position.clone().add(zurCam)); m.rotateX(Math.PI / 2); m.rotateOnAxis(V(0, 1, 0), (i - 2) * 0.28 * raus((t - T.und) / 0.35));
      m.translateX(0.06);
    });

    // Nachtkästchen: Lade springt auf, Staub tanzt im Lampenlicht
    const sp2 = SZI.staubGeo.attributes.position;
    for (let i = 0; i < SZI.sN; i++) sp2.setXYZ(i, SZI.sB[i * 3] + Math.sin(t * 0.4 + i) * 0.04, SZI.sB[i * 3 + 1] + Math.sin(t * 0.3 + i * 1.3) * 0.05, SZI.sB[i * 3 + 2]);
    sp2.needsUpdate = true;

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
