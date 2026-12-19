// 3D-Szene Folge 16 (Falschparker): Wohnstraße am Morgen mit rotem Radweg, Grundschule mit Elterntaxis (x≈32),
// New York als Glas-Sprung-Insert (x≈-70). Basis: videos/metalldetektor/drei.mjs (Helfer, Handy, Nachbearbeitung).
// Alles ist eine reine Funktion der Zeit t (zeichne(t)). Kennzeichen sind bewusst unlesbar (Fakten im Skript).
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
let saat = 16;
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
const asphaltTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5b5d62'; g.fillRect(0, 0, w, h);
  rausch(g, w, h, 70000, () => { const v = 70 + zufall() * 70; return `rgba(${v},${v},${v + 4},0.5)`; }, 1.6);
  g.strokeStyle = 'rgba(30,30,34,0.35)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); let x = zufall() * w, y = zufall() * h; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (zufall() - 0.5) * 80; y += zufall() * 40; g.lineTo(x, y); } g.stroke(); }
}, [40, 20]);
const radwegTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#b8453a'; g.fillRect(0, 0, w, h); rausch(g, w, h, 30000, () => { const v = 140 + zufall() * 70; return `rgba(${v},${v * 0.42},${v * 0.36},0.5)`; }, 1.6); }, [30, 1]);
const pflasterTex = tex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 168 + zufall() * 22; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x * 64 + (y % 2) * 32, y * 64, 62, 62); } g.fillStyle = '#8a857c'; for (let y = 0; y < 8; y++) g.fillRect(0, y * 64 - 1, w, 3); }, [60, 3]);
const rasenTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#5f8f3e'; g.fillRect(0, 0, w, h); rausch(g, w, h, 9000, () => `rgba(${60 + zufall() * 60},${110 + zufall() * 60},${40 + zufall() * 30},0.6)`, 2); }, [40, 1]);
const himmelTag = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f86d2'); gr.addColorStop(0.42, '#8fc3ec'); gr.addColorStop(0.5, '#f4e3c8'); gr.addColorStop(1, '#a9a49a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const fahrradTex = tex(256, 256, (g) => {
  g.strokeStyle = '#f4f1ea'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.arc(70, 160, 44, 0, 7); g.stroke(); g.beginPath(); g.arc(186, 160, 44, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(70, 160); g.lineTo(112, 96); g.lineTo(166, 96); g.lineTo(186, 160); g.moveTo(112, 96); g.lineTo(130, 160); g.lineTo(166, 96); g.moveTo(100, 82); g.lineTo(126, 82); g.moveTo(160, 96); g.lineTo(156, 74); g.lineTo(176, 72); g.stroke();
});

// ---------- Figuren ----------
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
  m.scale.set(1, 1 + Math.sin(zeit * 2.6) * 0.012, 1);
}

// ---------- Orte ----------
// Straße läuft entlang x. z: Häuser −6,5 | Vorgarten | Gehweg −5,2…−3,0 (Bordstein) | Radweg −3,0…−1,8 | Fahrbahn bis 5 | Gehweg gegenüber
const GEH_Y = 0.12;
const K0 = V(2.9, 0, -0.85); // Kumpel beim ersten Foto (neben dem SUV)
const KG = V(-4.2, GEH_Y, -4.0); // Kumpel auf dem Gehweg
const KS = V(30.2, 0, -0.9); // Kumpel vor der Grundschule
const KR = V(-10.1, GEH_Y, -4.4); // Krause an seinem SUV
const KR2 = V(-1.9, GEH_Y, -4.2); // Krause am nächsten Morgen
const KP = V(3.3, 0, -0.75); // Kumpel mit Brötchentüte
const BRIEF = V(-11.0, GEH_Y + 0.025, -6.05); // Brief auf Krauses Fußmatte
const SX = 32; // Grundschule
const NX = -70; // New York

// ---------- Auto ----------
function auto(szene, farbe, { suv = false, l = suv ? 4.7 : 3.9 } = {}) {
  const grp = new THREE.Group(); szene.add(grp); G = grp;
  const lack = std(farbe, { roughness: 0.28, metalness: 0.35 }), glas = std('#1b2430', { roughness: 0.08, metalness: 0.7 });
  const rad = suv ? 0.38 : 0.32, hb = suv ? 0.72 : 0.58, hc = suv ? 0.62 : 0.52;
  kiste(l, hb, 1.78, lack, 0, rad + hb / 2 - 0.08, 0, 0, 0.14);
  kiste(l * (suv ? 0.62 : 0.52), hc, 1.6, lack, -l * 0.06, rad + hb - 0.08 + hc / 2, 0, 0, 0.12);
  for (const s of [-1, 1]) kiste(l * (suv ? 0.56 : 0.46), hc * 0.62, 0.02, glas, -l * 0.06, rad + hb - 0.08 + hc * 0.52, s * 0.812, 0, 0.01);
  for (const s of [-1, 1]) kiste(0.02, hc * 0.6, 1.36, glas, -l * 0.06 + s * (l * (suv ? 0.31 : 0.26) + 0.012), rad + hb - 0.08 + hc * 0.5, 0, 0, 0.01);
  const reifen = std('#1c1c1f', { roughness: 0.9 }), felge = std('#c6c9ce', { metalness: 0.8, roughness: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    netz(new THREE.CylinderGeometry(rad, rad, 0.26, 24), reifen, sx * l * 0.32, rad, sz * 0.8, Math.PI / 2);
    netz(new THREE.CylinderGeometry(rad * 0.55, rad * 0.55, 0.27, 16), felge, sx * l * 0.32, rad, sz * 0.8, Math.PI / 2);
  }
  const vorn = new THREE.MeshStandardMaterial({ color: '#fff8e8', emissive: '#fff4d8', emissiveIntensity: 0.6 });
  const hinten = new THREE.MeshStandardMaterial({ color: '#b0201c', emissive: '#ff2a1a', emissiveIntensity: 0.4 });
  const blinker = new THREE.MeshStandardMaterial({ color: '#d97b14', emissive: '#ff9a1a', emissiveIntensity: 0 });
  for (const sz of [-1, 1]) {
    kiste(0.04, 0.1, 0.28, vorn, l / 2, rad + hb * 0.55, sz * 0.62);
    kiste(0.04, 0.1, 0.28, hinten, -l / 2, rad + hb * 0.55, sz * 0.62);
    kiste(0.05, 0.06, 0.12, blinker, l / 2 - 0.01, rad + hb * 0.38, sz * 0.75); kiste(0.05, 0.06, 0.12, blinker, -l / 2 + 0.01, rad + hb * 0.38, sz * 0.75);
  }
  for (const sx of [-1, 1]) kiste(0.02, 0.11, 0.46, std('#f2f2ee', { roughness: 0.5 }), sx * (l / 2 + 0.005), rad + hb * 0.25, 0); // Kennzeichen, leer
  G = szene; return { grp, blinker };
}

function welt(szene) {
  G = szene;
  flaeche(200, 60, new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9 }), -20, 0, 0, -Math.PI / 2).receiveShadow = true;
  // Mittellinie gestrichelt
  for (let x = -100; x < 60; x += 6) flaeche(3, 0.12, std('#ecebe4', { roughness: 0.8 }), x, 0.004, 1.6, -Math.PI / 2);
  const STRASSE = [-30, 45];
  const lang = STRASSE[1] - STRASSE[0], mx = (STRASSE[0] + STRASSE[1]) / 2;
  // Radweg mit weißer Linie und Fahrrad-Piktogrammen
  flaeche(lang, 1.2, new THREE.MeshStandardMaterial({ map: radwegTex, roughness: 0.85 }), mx, 0.005, -2.4, -Math.PI / 2);
  flaeche(lang, 0.1, std('#f4f1ea', { roughness: 0.8 }), mx, 0.006, -1.82, -Math.PI / 2);
  const pikt = new THREE.MeshStandardMaterial({ map: fahrradTex, transparent: true, roughness: 0.8 });
  for (let x = -26; x < 44; x += 7.5) flaeche(1.0, 1.0, pikt, x + 0.9, 0.007, -2.4, -Math.PI / 2);
  // Bordstein, Gehweg, Vorgärten
  kiste(lang, GEH_Y, 0.16, std('#a8a59e', { roughness: 0.8 }), mx, GEH_Y / 2, -3.0, 0, 0.02);
  netz(new THREE.BoxGeometry(lang, GEH_Y, 2.1), new THREE.MeshStandardMaterial({ map: pflasterTex, roughness: 0.85 }), mx, GEH_Y / 2, -4.12);
  netz(new THREE.BoxGeometry(lang, GEH_Y + 0.02, 1.3), new THREE.MeshStandardMaterial({ map: rasenTex, roughness: 1 }), mx, (GEH_Y + 0.02) / 2, -5.85);
  netz(new THREE.BoxGeometry(lang, GEH_Y, 2.4), new THREE.MeshStandardMaterial({ map: pflasterTex, roughness: 0.85 }), mx, GEH_Y / 2, 6.2);
  kiste(lang, GEH_Y, 0.16, std('#a8a59e', { roughness: 0.8 }), mx, GEH_Y / 2, 5.0, 0, 0.02);
  // Reihenhäuser auf beiden Seiten
  const PASTELL = ['#e8d6b8', '#d9e2e6', '#f0c9a8', '#cfdcc4', '#ead2d2', '#f3e6c4', '#c9d3e8'];
  const fassade = (farbe, tuer) => tex(512, 512, (g, w, h) => {
    g.fillStyle = farbe; g.fillRect(0, 0, w, h); rausch(g, w, h, 3000, () => `rgba(0,0,0,${zufall() * 0.04})`);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { if (y === 1 && x === 1) continue; const fx = 50 + x * 155, fy = 70 + (1 - y) * 0; const yy = y === 0 ? 70 : 300;
      g.fillStyle = '#f4f2ec'; g.fillRect(fx - 8, yy - 8, 106, 136); g.fillStyle = zufall() < 0.3 ? '#ffd99a' : '#3c4a5c'; g.fillRect(fx, yy, 90, 120); g.fillStyle = '#f4f2ec'; g.fillRect(fx + 42, yy, 6, 120); g.fillRect(fx, yy + 56, 90, 6); }
    g.fillStyle = tuer; g.fillRect(208, 300, 96, 212); g.fillStyle = '#f4f2ec'; g.fillRect(214, 306, 84, 6); g.fillStyle = '#d9b04a'; g.beginPath(); g.arc(286, 410, 6, 0, 7); g.fill();
  });
  const haus = (x, z, seite, i) => {
    const w = 5.8, h = 6.2 + (i % 3) * 0.6, farbe = PASTELL[i % PASTELL.length];
    const m = new THREE.MeshStandardMaterial({ map: fassade(farbe, ['#7a3b2e', '#2f4f6e', '#3b5e3b', '#5a4a6e'][i % 4]), roughness: 0.9 });
    const seitenM = std(farbe, { roughness: 0.9 });
    netz(new THREE.BoxGeometry(w, h, 6), seite < 0 ? [seitenM, seitenM, seitenM, seitenM, m, seitenM] : [seitenM, seitenM, seitenM, seitenM, seitenM, m], x, h / 2, z + seite * 3);
    const dach = netz(new THREE.CylinderGeometry(0.01, 3.4, 2.2, 4, 1), std(['#8a3b2a', '#5a5f66', '#7a4a32'][i % 3], { roughness: 0.8 }), x, h + 1.1, z + seite * 3, 0, Math.PI / 4);
    dach.scale.set(1.2, 1, 1.25);
    kiste(1.2, 0.03, 0.7, std('#6b4a32', { roughness: 1 }), x, GEH_Y + 0.02, z + seite * -0.45, 0, 0.005); // Fußmatte
  };
  for (let i = 0, x = -28; x < 22; x += 6, i++) { haus(x, -6.5, -1, i); haus(x + 3, 7.6, 1, i + 3); }
  // Bäume und Laternen am Gehweg
  const stamm = std('#5a4632', { roughness: 0.9 }), laub = [std('#4f7f33', { roughness: 0.9 }), std('#6a9a3c', { roughness: 0.9 })];
  for (let x = -27; x < 44; x += 9) { zyl(0.11, 0.14, 2.6, stamm, x, 1.3 + GEH_Y, -4.75, 10); kugel(1.05, laub[0], x, 3.2, -4.75).scale.set(1, 0.9, 1); kugel(0.8, laub[1], x + 0.5, 3.7, -4.5); }
  for (let x = -22; x < 44; x += 13) { zyl(0.05, 0.06, 4.2, '#3a3d44', x, 2.1, -3.3, 8); kiste(0.5, 0.12, 0.25, std('#3a3d44'), x, 4.2, -3.1); }
}

function grundschule(szene) {
  G = szene;
  const schild = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, w, h); rausch(g, w, h, 4000, () => `rgba(0,0,0,${zufall() * 0.04})`);
    const BILD = ['#e23d4d', '#f2c230', '#2f8fd8', '#3caa5a', '#8e5ea2'];
    for (let r = 0; r < 2; r++) for (let x = 0; x < 6; x++) { const fx = 40 + x * 164, fy = r ? 300 : 120; g.fillStyle = '#f4f2ec'; g.fillRect(fx - 6, fy - 6, 132, 136); g.fillStyle = '#3c4a5c'; g.fillRect(fx, fy, 120, 124);
      g.fillStyle = BILD[(x + r) % 5]; g.beginPath(); g.arc(fx + 40, fy + 50, 18, 0, 7); g.fill(); g.fillRect(fx + 66, fy + 70, 30, 30); }
    g.fillStyle = '#2f6fb3'; g.fillRect(260, 20, 504, 78); g.fillStyle = '#fff'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('GRUNDSCHULE', w / 2, 76);
  });
  const sm = new THREE.MeshStandardMaterial({ map: schild, roughness: 0.9 }), wandM = std('#e9dcc0', { roughness: 0.9 });
  netz(new THREE.BoxGeometry(16, 7, 6), [wandM, wandM, wandM, wandM, sm, wandM], SX, 3.5, -10.6);
  netz(new THREE.BoxGeometry(16.6, 0.4, 6.6), std('#7a7f87', { roughness: 0.7 }), SX, 7.2, -10.6);
  // Zaun mit Tor
  const zaunM = std('#2f5d3a', { metalness: 0.4, roughness: 0.5 });
  for (let x = SX - 8; x <= SX + 8; x += 0.18) if (Math.abs(x - SX) > 1.3) zyl(0.015, 0.015, 1.2, zaunM, x, 0.6 + GEH_Y, -5.3, 6);
  for (const y of [0.35, 1.1]) for (const s of [-1, 1]) kiste(6.7, 0.04, 0.04, zaunM, SX + s * 4.65, y + GEH_Y, -5.3);
  // Schulweg-Schild „Achtung Kinder“
  zyl(0.04, 0.04, 2.4, '#9aa0a8', SX - 3, 1.2 + GEH_Y, -3.35, 8);
  const warn = tex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 18); g.lineTo(240, 222); g.lineTo(16, 222); g.closePath(); g.fill(); g.lineWidth = 22; g.strokeStyle = '#d0202a'; g.stroke(); g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(108, 120, 14, 0, 7); g.arc(150, 112, 12, 0, 7); g.fill(); g.fillRect(98, 136, 20, 50); g.fillRect(142, 128, 16, 46); });
  flaeche(0.62, 0.62, new THREE.MeshStandardMaterial({ map: warn, transparent: true, side: THREE.DoubleSide }), SX - 3, 2.3, -3.3);
}

function newYork(szene) {
  G = szene;
  const fenster = tex(256, 512, (g, w, h) => { g.fillStyle = '#6d7a8a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { g.fillStyle = zufall() < 0.25 ? '#ffe2a8' : '#2a3442'; g.fillRect(10 + x * 41, 10 + y * 31, 30, 22); } });
  const back = tex(256, 512, (g, w, h) => { g.fillStyle = '#a5643e'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 5; x++) { g.fillStyle = '#2a2420'; g.fillRect(16 + x * 48, 14 + y * 31, 28, 20); } });
  for (let i = 0; i < 9; i++) {
    const x = NX - 16 + i * 4.2 + zufall(), h = 14 + zufall() * 26, t = i % 3 === 1 ? back : fenster;
    netz(new THREE.BoxGeometry(4, h, 5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), x, h / 2, -12 - zufall() * 3);
  }
  netz(new THREE.BoxGeometry(40, GEH_Y, 3), std('#9a958c', { roughness: 0.9 }), NX, GEH_Y / 2, -4.2);
  // Lkw mit laufendem Motor: Führerhaus, Koffer, Auspuff
  const lkw = new THREE.Group(); lkw.position.set(NX + 1.5, 0, -1.4); szene.add(lkw); G = lkw;
  const rot = std('#c8322a', { roughness: 0.35, metalness: 0.3 });
  kiste(2.0, 2.0, 2.3, rot, 3.2, 1.45, 0, 0, 0.12);
  kiste(0.03, 0.8, 1.9, std('#1b2430', { roughness: 0.08, metalness: 0.7 }), 4.21, 1.9, 0, 0, 0.01);
  const koffer = tex(512, 256, (g, w, h) => { g.fillStyle = '#eeeae2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3a5f'; g.font = `900 64px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('DELIVERY', w / 2, 150); });
  const km = new THREE.MeshStandardMaterial({ map: koffer, roughness: 0.7 }), kw = std('#eeeae2', { roughness: 0.7 });
  netz(new THREE.BoxGeometry(5.2, 2.8, 2.4), [kw, kw, kw, kw, km, kw], -0.9, 1.95, 0);
  for (const x of [-2.4, -1.2, 3.2]) for (const s of [-1, 1]) netz(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 24), std('#1c1c1f', { roughness: 0.9 }), x, 0.45, s * 1.0, Math.PI / 2);
  zyl(0.08, 0.08, 2.4, std('#b9bec6', { metalness: 0.9, roughness: 0.25 }), 1.95, 2.9, 0.9, 12);
  G = szene;
  const rauch = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: weich, color: '#4a4e55', transparent: true, depthWrite: false })); szene.add(s); return s; });
  const AUSPUFF = V(NX + 3.45, 4.1, -0.5);
  // Hydrant und Straßenschild
  zyl(0.14, 0.16, 0.6, std('#c8322a', { roughness: 0.4 }), NX + 6.5, 0.3 + GEH_Y, -3.2, 14); kugel(0.15, std('#c8322a', { roughness: 0.4 }), NX + 6.5, 0.62 + GEH_Y, -3.2);
  zyl(0.04, 0.04, 3, '#3a3d44', NX + 7.5, 1.5, -3.0, 8);
  const ny = tex(256, 64, (g, w, h) => { g.fillStyle = '#1f6b3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `800 36px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('W 34 St', w / 2, 46); });
  flaeche(1.1, 0.27, new THREE.MeshStandardMaterial({ map: ny, side: THREE.DoubleSide }), NX + 7.5, 2.9, -2.95);
  return { rauch, AUSPUFF };
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#9fc6e6');
  szene.fog = new THREE.FogExp2('#cfdbe4', 0.018);
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 160); szene.add(cam);

  const himmel = new THREE.HemisphereLight('#d6e8ff', '#8a7a62', 1.1); szene.add(himmel);
  // Morgensonne flach von rechts hinten (lange Schatten); Schattenkamera folgt dem Blick
  const sonne = new THREE.DirectionalLight('#ffe6c2', 2.6); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  szene.add(sonne, sonne.target);
  const kuppel = new THREE.Group(); szene.add(kuppel); G = kuppel;
  netz(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({ map: himmelTag, side: THREE.BackSide, fog: false }), 0, 0, 0, 0, 0, 0, false).castShadow = false;
  G = szene;
  welt(szene); grundschule(szene); const NY = newYork(szene);
  G = szene;

  const pmrem = new THREE.PMREMGenerator(r), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: himmelTag, side: THREE.BackSide })));
  const envMap = pmrem.fromScene(env, 0.03).texture; szene.environment = envMap;

  // Autos: [Farbe, suv, x, z, Drehung, Neigung (Bordstein)]
  const A = (farbe, o, x, z, ry = 0, rz = 0, rx = 0) => { const a = auto(szene, farbe, o); a.grp.position.set(x, rz ? 0.06 : 0, z); a.grp.rotation.set(rx, ry, 0); return a; };
  const suv0 = A('#4a505a', { suv: true }, 0, -2.45); // Bild 0: SUV auf dem Radweg
  const kumpelAuto = A('#e2b13c', {}, 0.2, -1.95, 0.06); // Pointe: Kumpels kleines Auto, halb auf dem Radweg
  A('#2f6fb3', {}, -6.2, -2.4); A('#b8352b', {}, 5.6, -2.45, -0.04); A('#d8d9de', {}, -3, 3.9, Math.PI); A('#3b5e3b', {}, 10.5, 3.9, Math.PI);
  const krauseSuv = A('#f2f2ee', { suv: true }, -12.6, -3.35, 0, 1, 0.05); // halb auf dem Gehweg
  const taxis = [['#c9ccd1', 26, -2.5, 0.05], ['#2a2d33', 29.4, -2.45, -0.03], ['#d23a7a', 32.6, -3.3, 0.02, true], ['#2f6fb3', 36, -2.5, 0], ['#e8743a', 39.3, -2.4, 0.06]]
    .map(([f, x, z, ry, auf]) => A(f, { suv: f === '#2a2d33' }, x, z, ry, auf ? 1 : 0, auf ? 0.05 : 0));

  // Figuren
  const kumpel = figur(1.72), krause = figur(1.72), kinder = [figur(1.72), figur(1.72)];
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;

  // Brief „Anhörung“ auf Krauses Fußmatte
  const briefTex = tex(420, 594, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, w, 64); g.fillStyle = '#fff'; g.font = `800 26px ${SCHRIFT}`; g.textAlign = 'left'; g.fillText('Stadt · Bußgeldstelle', 24, 42);
    g.fillStyle = '#2a2622'; g.font = `900 40px ${SCHRIFT}`; g.fillText('ANHÖRUNG', 24, 128);
    g.font = `600 20px ${SCHRIFT}`; g.fillText('Parken auf dem Gehweg · 55 €', 24, 168);
    g.fillStyle = '#c9c4b8'; for (let i = 0; i < 5; i++) g.fillRect(24, 200 + i * 22, w - 48 - (i % 2) * 60, 5);
    g.fillStyle = '#ffe14d'; g.fillRect(16, 330, w - 32, 96);
    g.fillStyle = '#2a2622'; g.font = `700 22px ${SCHRIFT}`; g.fillText('Anzeige erstattet von:', 28, 364);
    g.fillStyle = '#2a2622'; for (const [x, b] of [[28, 92], [128, 150], [286, 80]]) g.fillRect(x, 384, b, 26);
    g.fillStyle = '#c9c4b8'; for (let i = 0; i < 5; i++) g.fillRect(24, 456 + i * 22, w - 48 - (i % 3) * 40, 5);
  });
  const brief = flaeche(0.21, 0.297, new THREE.MeshStandardMaterial({ map: briefTex, roughness: 0.9 }), BRIEF.x, BRIEF.y, BRIEF.z, -Math.PI / 2);
  brief.rotation.z = 0.25;

  // Kims Handy
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'app', n: 0 };
  const KOPF_H = { check: ['DEUTSCHLAND-', 'CHECK', 'Anzeige per App'], r1: ['KOPFGELD?', 'NACHGERECHNET', 'heute Morgen'], r2: ['ABRECHNUNG', '100 ANZEIGEN', 'zu zweit'] };
  const zeilen = {
    r1: [['30 Autos', '#2a2622'], ['× 55 € Bußgeld', '#2a2622'], ['= 1.650 €', '#1f9d55']],
    check: [['Anzeige per App: erlaubt', '#1f9d55'], ['Bußgeld geht an: die Stadt', '#2f6fb3'], ['Ihr bekommt: 0 €', '#c0392b']],
    r2: [['100 Anzeigen', '#2a2622'], ['5 Stunden Arbeit', '#2a2622'], ['Kopfgeld  0 €', '#c0392b'], ['= 0 €', '#2d2a3e']],
  };
  const app = (g, w, h) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f9d55'; g.fillRect(0, 0, w, 150);
    g.fillStyle = '#fff'; g.font = `900 40px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('Falschparker', w / 2, 72); g.font = `700 28px ${SCHRIFT}`; g.fillText('melden', w / 2, 116);
    // Foto: SUV auf rotem Radweg, Kennzeichen verpixelt
    g.fillStyle = '#9fc6e6'; g.fillRect(30, 180, w - 60, 330); g.fillStyle = '#b8453a'; g.fillRect(30, 420, w - 60, 90); g.fillStyle = '#5b5d62'; g.fillRect(30, 470, w - 60, 40);
    g.fillStyle = '#2a2d33'; g.beginPath(); g.roundRect(90, 300, 360, 130, 30); g.fill(); g.beginPath(); g.roundRect(150, 230, 230, 100, 24); g.fill();
    g.fillStyle = '#6d8aa8'; g.fillRect(170, 248, 90, 60); g.fillRect(272, 248, 90, 60);
    g.fillStyle = '#1c1c1f'; g.beginPath(); g.arc(160, 440, 40, 0, 7); g.arc(380, 440, 40, 0, 7); g.fill();
    g.fillStyle = '#f2f2ee'; g.fillRect(220, 380, 100, 26); g.fillStyle = '#9a958c'; for (let i = 0; i < 6; i++) g.fillRect(226 + i * 15, 384, 12, 18);
    g.textAlign = 'left'; g.fillStyle = '#7a746c'; g.font = `700 24px ${SCHRIFT}`;
    [['Ort', 'Lindenstraße'], ['Verstoß', 'Parken auf Radweg'], ['Uhrzeit', '07:12']].forEach(([a, b], i) => { g.fillStyle = '#7a746c'; g.fillText(a, 40, 570 + i * 70); g.fillStyle = '#1b1b1f'; g.font = `800 30px ${SCHRIFT}`; g.fillText(b, 40, 604 + i * 70); g.font = `700 24px ${SCHRIFT}`; });
    const ok = hZ.n >= 1;
    g.fillStyle = ok ? '#1f9d55' : '#2d2a3e'; g.beginPath(); g.roundRect(30, 820, w - 60, 120, 30); g.fill();
    g.fillStyle = '#fff'; g.font = `900 44px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(ok ? '✓ GESENDET' : 'ANZEIGE SENDEN', w / 2, 896);
    g.fillStyle = '#7a746c'; g.font = `700 26px ${SCHRIFT}`; g.fillText('Anzeige Nr. 30', w / 2, 1000);
  };
  const markier = (g, w, h) => {
    g.fillStyle = '#16141c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.font = `900 360px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('@', w / 2, 560);
    g.fillStyle = '#fff'; g.font = `900 44px ${SCHRIFT}`; g.fillText('Markier den,', w / 2, 720); g.fillText('der in zweiter', w / 2, 776); g.fillText('Reihe parkt', w / 2, 832);
  };
  const chat = (g, w, h) => {
    g.fillStyle = '#ece5dd'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f6b5a'; g.fillRect(0, 0, w, 150);
    g.fillStyle = '#fff'; g.font = `900 36px ${SCHRIFT}`; g.textAlign = 'left'; g.fillText('Lindenstraße', 40, 78); g.font = `600 24px ${SCHRIFT}`; g.fillText('47 Mitglieder', 40, 118);
    const NACHR = [['Gerda', 'Schon wieder ein Knöllchen!!', '#d23a7a'], ['Mike', 'Ich auch. Radweg. 55 €', '#2f6fb3'], ['Sabine', 'Wer ist dieser Anzeigen-hauptmeister?', '#e8743a']];
    NACHR.slice(0, hZ.n).forEach(([wer, text, f], i) => {
      const gross = i === 2, y = 200 + i * 230, hb = gross ? 260 : 170;
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, y, w - 90, hb, 26); g.fill();
      g.fillStyle = f; g.font = `800 26px ${SCHRIFT}`; g.fillText(wer, 56, y + 44);
      g.fillStyle = '#1b1b1f'; g.font = `${gross ? 900 : 700} ${gross ? 44 : 34}px ${SCHRIFT}`;
      const teile = gross ? ['Wer ist dieser', 'Anzeigen-', 'hauptmeister?'] : [text];
      teile.forEach((z, k) => g.fillText(z, 56, y + 96 + k * 52));
    });
  };
  const hTex = tex(540, 1100, (g, w, h) => {
    if (hZ.modus === 'app') return app(g, w, h);
    if (hZ.modus === 'markier') return markier(g, w, h);
    if (hZ.modus === 'chat') return chat(g, w, h);
    const [k1, k2, unter] = KOPF_H[hZ.modus];
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(k1, w / 2, 92); g.fillText(k2, w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 32px ${SCHRIFT}`; g.fillText(unter, w / 2, 250);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = 360 + i * 165;
      g.fillStyle = f; g.fillRect(30, y - 70, w - 60, 130);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 22 ? 32 : z.length > 15 ? 40 : 52}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 14);
    });
    g.textAlign = 'left';
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false, color: '#b4b4b4' }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);

  // Nachbearbeitung wie Folge 15, Look für Tag abgeschwächt
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 3, aperture: 0.002, maxblur: 0.006 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.18, 0.5, 0.9));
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
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        vec3 g = c.rgb + mix(vec3(-0.01, 0.0, 0.025), vec3(0.03, 0.012, -0.02), smoothstep(0.1, 0.7, l)) * 0.6;
        g = mix(vec3(l), g, 1.08);
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        g *= mix(0.72, 1.0, v);
        g += (rnd(vUv * 900.0) - 0.5) * 0.03;
        gl_FragColor = vec4(g, 1.0);
      }`,
  });
  comp.addPass(finish);
  document.fonts?.ready.then(() => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); });

  // ---------- Drehbuch ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort, n = 0) => { const w = SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start;
  const T = {
    radweg0: wt(0, 'Radweg'), app: wt(1, 'App'), sek: wt(1, 'Sekunden'),
    r30: wt(3, 'dreißig'), r55: wt(3, '55'), r1650: wt(3, '1650'),
    kopfgeld: wt(4, 'Kopfgeld'),
    grundschule: wt(7, 'Grundschule'), taxis: wt(7, 'Elterntaxis'),
    zehn: wt(8, 'Zehn'), dreissig: wt(8, 'Dreißig'), hundert: wt(8, 'Hundert'),
    wer: wt(9, 'Wer'),
    stadt: wt(10, 'Stadt'), null10: wt(10, 'null'),
    n25: wt(11, '25'), lkw: wt(11, 'Lkw'),
    name: wt(12, 'Name'),
    h13: wt(13, 'Hundert'), arbeit: wt(13, 'Arbeit'), null13: wt(13, 'Null'),
    klick15: wt(15, 'Klick'), kumpels: wt(16, 'Kumpels'), radweg16: wt(16, 'Radweg'),
    junge: wt(17, 'Junge'),
  };
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const nah = (ab, p, seite, name, wisch = 0) => [ab, plus(p, seite, 1.55, 1.75), plus(p, seite * 0.85, 1.55, 1.6), plus(p, 0, 1.52, 0), plus(p, 0, 1.52, 0), 38, plus(p, 0, 1.6, 0), wisch, name];
  const halb = (ab, p, seite, name, wisch = 0) => [ab, plus(p, seite, 1.4, 2.4), plus(p, seite * 0.9, 1.4, 2.2), plus(p, 0, 1.38, 0), plus(p, 0, 1.38, 0), 42, plus(p, 0, 1.4, 0), wisch, name];
  const nahDing = (ab, p, name, d = 0.42, h = 0.2, seite = 0.15, fov = 36, wisch = 0) => [ab, plus(p, seite, h, d), plus(p, seite * 0.85, h * 0.88, d * 0.86), plus(p, 0, 0.025, 0), plus(p, 0, 0.03, 0), fov, plus(p, 0, 0.03, 0), wisch, name];
  // Handy aus Kims Sicht vor einer Kulisse (Figur dahinter)
  const handyBild = (ab, p, name, seite = 0.1, wisch = 1) => [ab, plus(p, seite, 1.45, 2.3), plus(p, seite, 1.45, 2.22), plus(p, 0, 1.2, 0), plus(p, 0, 1.2, 0), 45, 'handy', wisch, name];
  const PIKT = V(3.55, 0.01, -2.4), REIFEN = V(-1.25, 0.25, -1.55);

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name]
  const EIN = [
    [0, V(4.9, 1.45, 3.1), V(4.6, 1.42, 2.8), V(1.6, 1.0, -1.6), V(1.75, 1.0, -1.6), 50, plus(K0, 0, 1.2, 0), 0, 'klick'],
    [T.radweg0, V(4.6, 0.75, -0.55), V(4.45, 0.7, -0.65), plus(PIKT, -0.6, 0.15, 0), plus(PIKT, -0.75, 0.2, 0), 44, PIKT, 0, 'piktogramm'],
    halb(S(1), K0, -0.7, 'foto', 1),
    handyBild(T.app, K0, 'handyapp'),
    [S(2), V(-10, 1.1, 1.4), V(-7, 1.05, 1.2), V(-3, 0.75, -2.5), V(0.5, 0.75, -2.5), 40, V(-3, 0.8, -2.5), 1, 'reihe'],
    handyBild(S(3), K0, 'handyr1', 0.3),
    [S(4), V(-7.9, 1.55, 1.7), V(-8.3, 1.5, 1.4), V(-11.1, 1.0, -3.9), V(-10.9, 1.0, -3.9), 44, plus(KR, 0, 1.2, 0), 1, 'krauseTotal'],
    nah(T.kopfgeld, KR, 0.35, 'krause'),
    handyBild(S(5), K0, 'handym', -0.25),
    [S(6), plus(KG, -1.6, 1.4, 2.6), plus(KG, -0.6, 1.4, 2.4), plus(KG, -0.4, 1.3, 0), plus(KG, 0.2, 1.3, 0), 42, plus(KG, 0, 1.3, 0), 1, 'geh'],
    halb(S(7), KG, 0.6, 'idee'),
    [T.grundschule, V(SX - 1.5, 2.2, 6.5), V(SX - 1, 2.0, 5.6), V(SX, 2.6, -8), V(SX, 2.4, -8), 50, V(SX, 1.5, -5.5), 1, 'schule'],
    [T.taxis, V(SX - 9.5, 1.15, 0.6), V(SX - 8, 1.1, 0.4), V(SX - 3, 0.8, -2.9), V(SX, 0.8, -2.9), 42, V(SX - 4, 0.8, -2.8), 0, 'taxis'],
    halb(T.zehn, KS, -0.6, 'kfoto'),
    [T.dreissig, plus(KS, 1.6, 1.25, 2.4), plus(KS, 1.4, 1.25, 2.2), plus(KS, -0.6, 1.0, -1.2), plus(KS, -0.6, 1.0, -1.2), 44, plus(KS, 0, 1.2, 0), 0, 'kfoto2'],
    [T.hundert, V(SX - 1, 3.2, 5.5), V(SX - 1, 6.5, 7.8), V(SX + 1, 0.6, -3), V(SX + 1, 0.3, -3.2), 46, V(SX + 1, 0.5, -3), 0, 'kran'],
    handyBild(S(9), KG, 'handychat'),
    handyBild(S(10), K0, 'handycheck', -0.2),
    [S(11), V(NX + 8.5, 0.9, 6.2), V(NX + 7.8, 1.0, 5.4), V(NX + 1.5, 3.4, -2.5), V(NX + 1.5, 2.9, -2.5), 52, V(NX + 2, 2, -1.4), 0, 'ny'],
    [T.lkw, V(NX + 5.5, 1.8, 12.5), V(NX + 5.0, 1.9, 11.5), V(NX + 2.6, 3.0, -0.8), V(NX + 2.6, 3.3, -0.8), 40, V(NX + 3.6, 2.2, -0.4), 0, 'auspuff'],
    nahDing(S(12), BRIEF, 'brief', 0.5, 0.55, 0.12, 40, 1),
    nahDing(T.name, plus(BRIEF, 0.01, 0, 0.02), 'name', 0.26, 0.3, 0.05, 32),
    handyBild(S(13), K0, 'handyr2', 0.25),
    [S(15), V(3.8, 1.35, 4.3), V(3.4, 1.32, 4.0), V(0.4, 0.95, -1.9), V(0.25, 0.95, -1.9), 46, V(0.2, 0.8, -1.9), 0, 'klick2'],
    halb(T.kumpels, KP, -0.6, 'tuete'),
    [T.radweg16, V(4.6, 0.75, -1.0), V(4.3, 0.7, -1.1), V(0.2, 0.35, -2.1), V(0.2, 0.35, -2.1), 40, V(1.6, 0.4, -1.95), 0, 'reifen'],
    halb(S(17), KR2, 0.55, 'krausefoto', 1),
    nah(T.junge + 0.35, KP, 0.25, 'schock'),
  ].sort((a, b) => a[0] - b[0]);

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1][0]) e++;
    const [a0, cv, cb, lv, lb, fov, fok0, wisch, nm] = EIN[e];
    const a1 = e + 1 < EIN.length ? EIN[e + 1][0] : gesamt;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.15);
    cam.position.copy(cv).lerp(cb, k);
    const blick = lv.clone().lerp(lb, k);
    let w = 0;
    if (wisch) { const q = clamp((t - a0) / 0.22); blick.add(V(-wisch * (1 - raus(q)) * 1.4, 0, 0)); w = (1 - q) * 0.06; }
    const naechste = EIN[e + 1];
    if (naechste && naechste[7]) { const q = clamp((a1 - t) / 0.12); if (q < 1) { blick.add(V(naechste[7] * (1 - q) * 0.8, 0, 0)); w = Math.max(w, (1 - q) * 0.06); } }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    cam.position.add(V(n(1.3) * 0.007, n(1.7, 2) * 0.007, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    kuppel.position.copy(cam.position);
    const handyAn = nm.startsWith('handy');
    const fokAbstand = fok0 === 'handy' ? 0.3 : cam.position.distanceTo(fok0);
    bokeh.uniforms.focus.value = fokAbstand;
    bokeh.uniforms.aperture.value = fokAbstand < 1 ? 0.004 : 0.0015;
    // Sonne und Schattenkamera folgen dem Bildausschnitt
    sonne.target.position.set(blick.x, 0, blick.z); sonne.position.copy(sonne.target.position).add(V(9, 11, 7)); sonne.target.updateMatrixWorld();
    szene.fog.density = cam.position.x < NX + 20 ? 0.008 : 0.018;

    // Autos: SUV im ersten Teil, Kumpels Auto in der Pointe am selben Platz
    suv0.grp.visible = t < S(15); kumpelAuto.grp.visible = t >= S(15);
    const blink = Math.sin(t * 9) > 0 ? 2.2 : 0;
    taxis.forEach((a) => { a.blinker.emissiveIntensity = blink; });
    krauseSuv.blinker.emissiveIntensity = 0;

    // Kumpel
    let kName = null, kPos = K0;
    if (t < S(4)) kName = t < S(1) || (t >= S(1) && t < T.app) ? 'kumpel_foto' : 'kumpel_handy';
    else if (t < S(6)) kName = 'kumpel_stolz';
    else if (t < T.grundschule) { kPos = KG; kName = t < S(7) ? 'kumpel_sorge' : 'kumpel_idee'; }
    else if (t < S(9)) { kPos = KS; kName = 'kumpel_foto'; }
    else if (t < S(10)) { kPos = KG; kName = 'kumpel_handy'; }
    else if (t < S(11)) kName = 'kumpel_sorge';
    else if (t >= S(13) && t < S(15)) kName = 'kumpel_sorge';
    else if (t >= T.kumpels) { kPos = KP; kName = t < T.radweg16 ? 'kumpel_tuete' : 'kumpel_schock'; }
    if (['piktogramm', 'reihe', 'reifen'].includes(nm)) kName = nm === 'reihe' ? kName : null;
    kumpel.visible = !!kName;
    if (kName) { zeigeFigur(kumpel, kName, kPos, cam, { zeit: t }); kumpel.material.color.set('#f2eee8'); }
    // Krause: lacht an seinem SUV, am Ende fotografiert er
    const kAn = (t >= S(4) && t < S(5)) || t >= S(17);
    krause.visible = kAn;
    if (kAn) { zeigeFigur(krause, t >= S(17) ? 'krause_foto' : 'krause', t >= S(17) ? KR2 : KR, cam, { zeit: t + 2 }); krause.material.color.set('#f2eee8'); }
    // Kinder am Schultor
    const anSchule = cam.position.x > 20 && cam.position.x < 45;
    kinder.forEach((m, i) => { m.visible = anSchule; if (anSchule) { zeigeFigur(m, i ? 'kind_b' : 'kind_a', V(SX - 0.7 + i * 1.6, GEH_Y, -4.3 + i * 0.3), cam, { zeit: t + i, wippen: 0.015 }); m.material.color.set('#f4f0ea'); } });

    // Auspuffrauch in New York
    NY.rauch.forEach((s, i) => {
      const q = ((t * 0.7 + i / NY.rauch.length) % 1);
      s.position.copy(NY.AUSPUFF).add(V(q * 0.6 + Math.sin(i * 3 + t) * 0.1, q * 2.2, q * 0.3));
      s.scale.setScalar(0.4 + q * 2.0); s.material.opacity = 0.8 * (1 - q);
    });

    // Kims Hand mit Handy
    handy.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = { handyapp: 'app', handyr1: 'r1', handym: 'markier', handychat: 'chat', handycheck: 'check', handyr2: 'r2' }[nm];
      const zeiten = { app: [T.sek], r1: [T.r30, T.r55, T.r1650], markier: [], chat: [S(9) + 0.1, S(9) + 0.7, T.wer], check: [S(10) + 0.15, T.stadt, T.null10], r2: [T.h13, T.arbeit, T.null13, T.null13 + 0.5] }[modus];
      const anz = zeiten.filter((x) => t >= x).length;
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = -0.03 + Math.sin(t * 2.1) * 0.002;
      zeigeFigur(arm, 'arm_kim', V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set('#ece6e0');
    }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
