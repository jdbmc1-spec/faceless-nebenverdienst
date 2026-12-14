// 3D-Szene Folge 14 (Brunnen): Marktplatz bei Nacht, Brunnen mit Wasser und Münzen, flache Cartoon-Figuren als Ausschnitte.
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
const weich = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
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


// ---------- Texturen ----------
const rausch = (g, w, h, n, f) => { for (let i = 0; i < n; i++) { g.fillStyle = f(); g.fillRect(zufall() * w, zufall() * h, 2 + zufall() * 3, 2 + zufall() * 3); } };
const pflaster = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#1e1b19'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 17; c++) {
    const x = c * 64 - (r % 2) * 32 + (zufall() - 0.5) * 6, y = r * 64 + (zufall() - 0.5) * 6, v = 70 + zufall() * 45;
    const gr = g.createRadialGradient(x + 26, y + 22, 4, x + 30, y + 30, 40); gr.addColorStop(0, `rgb(${v + 25},${v + 20},${v + 16})`); gr.addColorStop(1, `rgb(${v - 15},${v - 18},${v - 20})`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + 30, y + 30, 27 + zufall() * 3, 26 + zufall() * 3, zufall(), 0, 7); g.fill();
  }
}, [18, 18]);
const sandstein = tex(512, 512, (g, w, h) => { g.fillStyle = '#a39888'; g.fillRect(0, 0, w, h); rausch(g, w, h, 9000, () => { const v = 110 + zufall() * 80; return `rgba(${v},${v * 0.95},${v * 0.85},0.35)`; }); g.fillStyle = 'rgba(60,45,30,0.35)'; for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 3); }, [2, 1]);
const mosaik = tex(512, 512, (g, w, h) => { g.fillStyle = '#16302f'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { const v = zufall(); g.fillStyle = v < 0.85 ? `rgb(${25 + v * 25},${80 + v * 45},${90 + v * 40})` : `rgb(${150 + v * 30},${140 + v * 30},${110})`; g.fillRect(x + 1, y + 1, 14, 14); } }, [9, 9]);
const himmelTex = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(0.45, '#0d1530'); gr.addColorStop(0.52, '#1e2a4a'); gr.addColorStop(1, '#141a2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function fassade(farbe, schild) {
  const fenster = [];
  const malen = (licht) => (g, w, h) => {
    g.fillStyle = licht ? '#000' : farbe; g.fillRect(0, 0, w, h);
    if (!licht) rausch(g, w, h, 2500, () => `rgba(0,0,0,${zufall() * 0.12})`);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = 40 + c * 118, y = 70 + r * 108, an = fenster[r * 4 + c] ??= zufall() < 0.3;
      if (schild && r === 0) continue;
      g.fillStyle = licht ? (an ? '#ffd9a0' : '#000') : (an ? '#f7d49a' : '#20283a'); g.fillRect(x, y, 70, 82);
      if (!licht) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x + 33, y, 4, 82); g.fillRect(x, y + 38, 70, 4); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - 4, y + 82, 78, 6); }
    }
    if (schild && !licht) { g.fillStyle = '#2b2620'; g.fillRect(70, 40, w - 140, 70); g.fillStyle = '#e8c56a'; g.font = `900 52px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(schild, w / 2, 94); g.textAlign = 'left'; }
    if (schild && licht) { g.fillStyle = '#5a4520'; g.font = `900 52px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(schild, w / 2, 94); g.textAlign = 'left'; }
  };
  return new THREE.MeshStandardMaterial({ map: tex(512, 512, malen(false)), emissiveMap: tex(512, 512, malen(true)), emissive: '#ffffff', emissiveIntensity: 1.1, roughness: 0.9 });
}
const muenzTex = (gold) => tex(128, 128, (g, w, h) => {
  g.fillStyle = gold ? '#d8b24a' : '#b8733a'; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill();
  if (gold) { g.fillStyle = '#c9c9c9'; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.font = `900 44px ${SCHRIFT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(gold ? '1' : '2', 64, 66);
});

// ---------- Maße ----------
const WY = 0.36, BODEN = 0.04, R = 1.62, WD = 0.22, RAND = 0.52; // Wasserspiegel, Beckenboden, Wandmitte, Wanddicke, Randhöhe
const AP = R - WD / 2; // innerer Abstand Mitte→Wand
const KP = V(1.5, 0, 3.1), KW = V(0.45, BODEN, 1.0), EB = V(0.95, RAND, 1.6);
const NW = V(0.62, 0.14, 0.55), NR = V(0.78, 1.0, 1.36), RR = V(0.62, RAND + 0.042, 1.53);
const BAL = V(-4.6, 3.05, -6.75), UHR = V(2.8, 9.0, -7.98), RATH = V(-7.78, 4.1, 0.5), POL = V(-4.6, 0, 4.6);
const PI = V(-0.2, WY, 0.45); // dort landet die Münze am Schluss

function welt(szene) {
  G = szene;
  // Himmel, Sterne, Mond
  netz(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ map: himmelTex, side: THREE.BackSide, fog: false }), 0, 0, 0, 0, 0, 0, false).castShadow = false;
  const sg = new THREE.BufferGeometry(), sb = [];
  for (let i = 0; i < 700; i++) { const a = zufall() * 6.28, h = 0.15 + zufall() * 0.85; sb.push(Math.cos(a) * 35 * Math.sqrt(1 - h * h), h * 35, Math.sin(a) * 35 * Math.sqrt(1 - h * h)); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sb, 3));
  szene.add(new THREE.Points(sg, new THREE.PointsMaterial({ map: weich, size: 0.18, transparent: true, depthWrite: false, fog: false, color: '#dfe6ff' })));
  netz(new THREE.SphereGeometry(1.1, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f1e2', fog: false }), -12, 22, -28, 0, 0, 0, false);
  // Boden
  flaeche(60, 60, new THREE.MeshStandardMaterial({ map: pflaster, roughness: 0.45, metalness: 0.15 }), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  // Häuser rund um den Platz: [x, z, Breite, Höhe, Tiefe, Drehung, Farbe, Schild]
  const HAEUSER = [
    [-9.2, -8.5, 4.2, 7.5, 3, 0, '#8a6f5f'], [-4.6, -8.5, 4.6, 9, 3, 0, '#a98f74'], [6.6, -8.5, 4.6, 8, 3, 0, '#7c6a66'], [11, -8.5, 4.2, 7, 3, 0, '#9b7b62'],
    [-9.3, -3.8, 4.2, 8, 3, Math.PI / 2, '#7d6f8a'], [-9.3, 0.5, 6, 10.5, 3, Math.PI / 2, '#c9b48a', 'RATHAUS'], [-9.3, 5.8, 4.2, 7.5, 3, Math.PI / 2, '#8f7860'],
    [9.4, -3.2, 4.2, 8, 3, -Math.PI / 2, '#7d8a6a'], [9.4, 1.8, 4.6, 9, 3, -Math.PI / 2, '#b07a5a'], [9.4, 6.8, 4.2, 7, 3, -Math.PI / 2, '#8a7d9a'],
    [-6, 11.5, 5, 8, 3, Math.PI, '#94806c'], [0, 11.5, 5, 9, 3, Math.PI, '#7a6a5e'], [6, 11.5, 5, 7.5, 3, Math.PI, '#a3896e'],
  ];
  for (const [x, z, w, h, d, ry, f, schild] of HAEUSER) {
    const m = fassade(f, schild), dunkel = std('#2a2420', { roughness: 0.9 });
    const n = netz(new THREE.BoxGeometry(w, h, d), [dunkel, dunkel, dunkel, dunkel, m, dunkel], x, h / 2, z, 0, ry); n.castShadow = false;
    netz(new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3), '#3a2f2a', x, h + 0.17, z, 0, ry).castShadow = false;
    const dach = netz(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.2, 4), '#3b2a26', x, h + 1.45, z, 0, ry + Math.PI / 4); dach.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); dach.castShadow = false;
  }
  // Kirchturm mit Uhr
  netz(new THREE.BoxGeometry(3, 13, 3), new THREE.MeshStandardMaterial({ map: sandstein, roughness: 0.9, color: '#8f8578' }), 2.8, 6.5, -9.5).castShadow = false;
  netz(new THREE.ConeGeometry(2.3, 6, 4), '#2f4a44', 2.8, 16, -9.5, 0, Math.PI / 4).castShadow = false;
  const uhrZ = { min: 120 };
  const uhrTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#f3ead2'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#2a2622'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#2a2622'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.save(); g.translate(256 + Math.sin(a) * 205, 256 - Math.cos(a) * 205); g.rotate(a); g.fillRect(-6, -22, 12, 44); g.restore(); }
    const zeiger = (a, l, b) => { g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(-b / 2, -l, b, l + 20); g.restore(); };
    zeiger(uhrZ.min / 720 * 6.283, 130, 20); zeiger((uhrZ.min % 60) / 60 * 6.283, 195, 12);
    g.beginPath(); g.arc(256, 256, 16, 0, 7); g.fill();
  });
  flaeche(1.7, 1.7, new THREE.MeshStandardMaterial({ map: uhrTex, emissive: '#fff1c8', emissiveMap: uhrTex, emissiveIntensity: 0.7 }), UHR.x, UHR.y, UHR.z);
  // Rathaus: Fahnen
  for (const dz of [-1.6, 2.6]) { zyl(0.03, 0.03, 2.4, '#888', RATH.x + 0.5, 3.6, RATH.z + dz, 8).rotation.z = -0.9; netz(new THREE.PlaneGeometry(0.9, 0.55), std('#c0392b', { side: THREE.DoubleSide }), RATH.x + 1.45, 4.0, RATH.z + dz, 0, Math.PI / 2, 0, false); }
  // Balkon mit Licht dahinter
  kiste(1.8, 0.12, 0.8, '#6a625a', BAL.x, BAL.y - 0.06, -6.6);
  for (let i = 0; i < 10; i++) zyl(0.012, 0.012, 0.9, '#1d1d22', BAL.x - 0.85 + i * 0.19, BAL.y + 0.45, -6.22, 6);
  kiste(1.8, 0.04, 0.04, '#1d1d22', BAL.x, BAL.y + 0.9, -6.22);
  flaeche(0.9, 2.0, new THREE.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ffb860', emissiveIntensity: 0.6 }), BAL.x, BAL.y + 1.0, -6.99);
  const balkonLicht = new THREE.PointLight('#ffbf7a', 1.2, 4, 1.5); balkonLicht.position.set(BAL.x, BAL.y + 1.4, -6.5); szene.add(balkonLicht);
  // Laternen
  const laternen = [];
  for (const [x, z, schatten] of [[2.6, 3.4, true], [-2.8, 2.8, false], [-2.6, -3.2, false], [3.0, -3.0, true]]) {
    zyl(0.05, 0.08, 3.2, '#1d1f24', x, 1.6, z, 10); kiste(0.3, 0.42, 0.3, new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffcf7a', emissiveIntensity: 3 }), x, 3.35, z);
    const s = new THREE.SpotLight('#ffcf8a', 14, 12, 1.15, 0.8, 1.4); s.position.set(x, 3.2, z); s.target.position.set(x * 0.6, 0, z * 0.6);
    if (schatten) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.radius = 4; }
    szene.add(s, s.target); laternen.push(s);
  }
  return { uhrZ, uhrTex, laternen, balkonLicht };
}

// ---------- Brunnen ----------
function brunnen(szene) {
  G = szene;
  const stein = new THREE.MeshStandardMaterial({ map: sandstein, roughness: 0.75 }), hell = new THREE.MeshStandardMaterial({ map: sandstein, roughness: 0.6, color: '#efe3cf' });
  const L = 2 * (R + WD / 2) * Math.tan(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    kiste(L, RAND, WD, stein, Math.sin(a) * R, RAND / 2, Math.cos(a) * R, a, 0.02);
    kiste(L + 0.12, 0.07, WD + 0.1, hell, Math.sin(a) * R, RAND + 0.005, Math.cos(a) * R, a, 0.025);
  }
  const boden = netz(new THREE.CylinderGeometry(AP / Math.cos(Math.PI / 8), AP / Math.cos(Math.PI / 8), 0.04, 8), new THREE.MeshStandardMaterial({ map: mosaik, roughness: 0.5 }), 0, 0.02, 0, 0, Math.PI / 8);
  boden.castShadow = false;
  // Säule, Schale, Kugel
  zyl(0.32, 0.4, 0.2, stein, 0, 0.1, 0, 32); zyl(0.16, 0.22, 1.05, hell, 0, 0.65, 0, 32);
  const profil = [[0.06, 0], [0.3, 0.03], [0.52, 0.1], [0.62, 0.2], [0.64, 0.23], [0.6, 0.23], [0.5, 0.15], [0.06, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
  netz(new THREE.LatheGeometry(profil, 48), hell, 0, 1.12, 0);
  netz(new THREE.CircleGeometry(0.5, 40), new THREE.MeshStandardMaterial({ color: '#3d8fa3', roughness: 0.05, emissive: '#2a7f95', emissiveIntensity: 0.4 }), 0, 1.33, 0, -Math.PI / 2, 0, 0, false);
  zyl(0.07, 0.1, 0.35, hell, 0, 1.45, 0, 24);
  kugel(0.13, std('#d4af37', { metalness: 0.9, roughness: 0.25 }), 0, 1.72, 0);
  // Licht im Becken (türkis) und Strahler auf die Säule
  const unterLicht = [0, 2.1, 4.2].map((a) => { const p = new THREE.PointLight('#5fe0ff', 2.2, 2.4, 1.4); p.position.set(Math.cos(a) * 0.9, 0.16, Math.sin(a) * 0.9); szene.add(p); return p; });
  for (const a of [0.6, 2.7, 4.8]) { const s = new THREE.SpotLight('#ffd9a0', 6, 4, 0.5, 0.6, 1.2); s.position.set(Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6); s.target.position.set(0, 1.6, 0); szene.add(s, s.target); }
  return { unterLicht };
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#0b1022');
  const NEBEL = new THREE.Color('#141a2e'), NEBEL_U = new THREE.Color('#0c4652');
  szene.fog = new THREE.FogExp2(NEBEL.clone(), 0.035);
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 80); szene.add(cam);

  const himmel = new THREE.HemisphereLight('#5a6a9a', '#2a2018', 0.6); szene.add(himmel);
  const mond = new THREE.DirectionalLight('#9fb4ff', 0.7); mond.position.set(-6, 12, -8); mond.target.position.set(0, 0, 0);
  mond.castShadow = true; mond.shadow.mapSize.set(2048, 2048); Object.assign(mond.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); mond.shadow.bias = -0.0005; mond.shadow.radius = 4;
  szene.add(mond, mond.target);
  const W = welt(szene), BR = brunnen(szene);
  G = szene;

  // Umgebung für Spiegelungen (Wasser, Münzen)
  const pmrem = new THREE.PMREMGenerator(r), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: himmelTex, side: THREE.BackSide })));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffcf8a' : '#ffe9c8' })); l.position.set(Math.cos(a) * 8, 1 + (i % 4) * 0.8, Math.sin(a) * 8); env.add(l); }
  const envMap = pmrem.fromScene(env, 0.03).texture;

  // Wasser: Fläche mit Wellen, auf das Achteck zugeschnitten
  const schnitt = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return new THREE.Plane(V(-Math.sin(a), 0, -Math.cos(a)), AP - 0.005); });
  const wGeo = new THREE.PlaneGeometry(3.2, 3.2, 110, 110); wGeo.rotateX(-Math.PI / 2);
  const wBasis = wGeo.attributes.position.array.slice();
  const wasser = netz(wGeo, new THREE.MeshStandardMaterial({ color: '#1d6273', roughness: 0.05, metalness: 0.25, transparent: true, opacity: 0.62, side: THREE.DoubleSide, emissive: '#0c3a44', emissiveIntensity: 0.35, envMap, envMapIntensity: 1.3, clippingPlanes: schnitt }), 0, WY, 0, 0, 0, 0, false);
  wasser.castShadow = false; wasser.receiveShadow = false;

  // Münzen am Beckenboden (Instanzen) + Glitzern
  const mGeo = new THREE.CylinderGeometry(0.0135, 0.0135, 0.0028, 20);
  const goldM = new THREE.MeshStandardMaterial({ color: '#e0bd55', metalness: 0.9, roughness: 0.3, envMap, envMapIntensity: 2.6 });
  const kupferM = new THREE.MeshStandardMaterial({ color: '#d98d50', metalness: 0.9, roughness: 0.32, envMap, envMapIntensity: 2.6 });
  const muenzMat = (gold) => [new THREE.MeshStandardMaterial({ color: gold ? '#e0bd55' : '#c97f45', metalness: 0.95, roughness: 0.25, envMap, envMapIntensity: 1.6 }), new THREE.MeshStandardMaterial({ map: muenzTex(gold), metalness: 0.85, roughness: 0.25, envMap, envMapIntensity: 1.6 }), new THREE.MeshStandardMaterial({ map: muenzTex(gold), metalness: 0.85, roughness: 0.25, envMap, envMapIntensity: 1.6 })];
  const glitzerPunkte = [];
  const dummy = new THREE.Object3D();
  for (const [mat, n] of [[goldM, 650], [kupferM, 850]]) {
    const im = new THREE.InstancedMesh(mGeo, mat, n); im.receiveShadow = true; szene.add(im);
    for (let i = 0; i < n; i++) {
      let x, z; do { x = (zufall() - 0.5) * 2.8; z = (zufall() - 0.5) * 2.8; } while (Math.hypot(x, z) > 1.38 || Math.hypot(x, z) < 0.42);
      if (zufall() < 0.4) { const k = 0.6 + zufall() * 0.3; x *= k; z *= k; if (Math.hypot(x, z) < 0.42) x += 0.5; } // dichter in der Mitte
      dummy.position.set(x, BODEN + 0.002 + zufall() * 0.004, z); dummy.rotation.set((zufall() - 0.5) * 0.3, zufall() * 6.28, (zufall() - 0.5) * 0.3); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      if (glitzerPunkte.length < 160 && zufall() < 0.25) glitzerPunkte.push(x, BODEN + 0.01, z);
    }
  }
  const glGeo = new THREE.BufferGeometry(); glGeo.setAttribute('position', new THREE.Float32BufferAttribute(glitzerPunkte, 3));
  glGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(glitzerPunkte.length), 3));
  szene.add(new THREE.Points(glGeo, new THREE.PointsMaterial({ map: weich, size: 0.02, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));

  // Fontäne: Wasserschleier von der Schale + Strahl oben
  const FN = 1400, fGeo = new THREE.BufferGeometry(), fPos = new Float32Array(FN * 3), fPar = Array.from({ length: FN }, (_, i) => ({ a: zufall() * 6.283, p: zufall(), oben: i < 260 }));
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  szene.add(new THREE.Points(fGeo, new THREE.PointsMaterial({ map: weich, size: 0.03, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, color: '#bfeaff' })));

  // Figuren
  const kumpel = figur(1.72), anwohner = figur(1.7);
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;

  // Kescher: Stiel + Ring + Netz (Kegel) mit Münzen und Ring drin
  const kescher = new THREE.Group(); szene.add(kescher); G = kescher;
  const stiel = zyl(0.013, 0.013, 1, '#7a5a3a', 0, 0, 0, 10);
  const netzKopf = new THREE.Group(); kescher.add(netzKopf); G = netzKopf;
  netz(new THREE.TorusGeometry(0.15, 0.008, 8, 40), std('#9aa0a8', { metalness: 0.8, roughness: 0.35 }), 0, 0, 0, Math.PI / 2);
  const netzTex = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,240,245,0.9)'; g.lineWidth = 3; for (let i = -w; i < w * 2; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } }, [3, 2]);
  const netzM = new THREE.MeshStandardMaterial({ map: netzTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 });
  const kegel = netz(new THREE.ConeGeometry(0.15, 0.3, 24, 1, true), netzM, 0, -0.15, 0, Math.PI, 0, 0); kegel.castShadow = false;
  const netzMuenzen = Array.from({ length: 14 }, (_, i) => { const m = netz(mGeo, i % 3 ? kupferM : goldM, Math.cos(i * 2.4) * 0.05 * (1 + (i % 3) * 0.4), -0.24 + (i % 4) * 0.012, Math.sin(i * 2.4) * 0.05, zufall(), zufall() * 6, zufall()); m.scale.setScalar(1.3); return m; });
  // Ehering
  const ringM = std('#f2c94c', { metalness: 1, roughness: 0.12, envMap, envMapIntensity: 2.2 });
  const ehering = netz(new THREE.TorusGeometry(0.022, 0.0055, 14, 40), ringM, 0.01, -0.165, 0.0, 1.35, 0.3, 0);
  G = szene;
  const ringRand = netz(new THREE.TorusGeometry(0.014, 0.0035, 14, 40), ringM, RR.x, RR.y + 0.0035, RR.z, Math.PI / 2 - 0.12, 0, 0);
  const ringFunkel = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { g.translate(64, 64); for (const [l, b] of [[62, 5], [30, 3]]) for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4 * (k ? 2 : 1)); const gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-l, -b / 2, l * 2, b); } }), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  szene.add(ringFunkel);

  // Eimer auf dem Rand
  const eimer = new THREE.Group(); eimer.position.copy(EB); szene.add(eimer); G = eimer;
  const zink = std('#b9bec5', { metalness: 0.7, roughness: 0.35, envMap, envMapIntensity: 1 });
  netz(new THREE.CylinderGeometry(0.13, 0.105, 0.24, 32, 1, true), std('#b9bec5', { metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }), 0, 0.12, 0);
  zyl(0.105, 0.105, 0.01, zink, 0, 0.005, 0, 32);
  netz(new THREE.TorusGeometry(0.13, 0.006, 6, 32), zink, 0, 0.24, 0, Math.PI / 2);
  netz(new THREE.TorusGeometry(0.13, 0.004, 6, 24, Math.PI), '#555a60', 0, 0.24, 0, 0, 0, 0);
  const fuellTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#5a3a20'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = zufall() * w, y = zufall() * h, gold = zufall() < 0.45; g.fillStyle = gold ? '#e5c35c' : '#c27a40'; g.beginPath(); g.ellipse(x, y, 20, 16 + zufall() * 4, zufall() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; g.stroke(); if (gold) { g.fillStyle = '#cfcfcf'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } } });
  const fuell = netz(new THREE.CircleGeometry(0.12, 32), new THREE.MeshStandardMaterial({ map: fuellTex, metalness: 0.8, roughness: 0.3, envMap, envMapIntensity: 1.5 }), 0, 0.02, 0, -Math.PI / 2, 0, 0, false);
  G = szene;

  // Fliegende Münzen (Hook, Zurückkippen, Schlusswurf) und einzelne Münzen (Cent, Cent, Euro)
  const flug = []; // {t0, d, a, b, boden, gold, spin}
  const einzel = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(mGeo, muenzMat(i === 2)); m.scale.setScalar(1.6); m.castShadow = true; szene.add(m); return m; });
  const schluss = new THREE.Mesh(mGeo, muenzMat(true)); schluss.scale.setScalar(1.6); szene.add(schluss);

  // Polizei: Auto am Platzrand, Blaulicht, Taschenlampe
  const polizei = new THREE.Group(); polizei.position.copy(POL); polizei.rotation.y = 0.75; szene.add(polizei); G = polizei;
  kiste(1.8, 0.7, 4.4, std('#e9edf2', { metalness: 0.4, roughness: 0.35 }), 0, 0.6, 0, 0, 0.12);
  kiste(1.82, 0.18, 4.42, std('#1f4fa8', { metalness: 0.3, roughness: 0.4 }), 0, 0.62, 0, 0, 0.05);
  kiste(1.6, 0.55, 2.2, std('#1d2733', { metalness: 0.6, roughness: 0.15 }), 0, 1.2, -0.2, 0, 0.12);
  for (const [x, z] of [[-0.85, 1.4], [0.85, 1.4], [-0.85, -1.4], [0.85, -1.4]]) zyl(0.34, 0.34, 0.24, '#151515', x, 0.34, z, 20).rotation.z = Math.PI / 2;
  const balkenB = kiste(0.55, 0.12, 0.25, new THREE.MeshStandardMaterial({ color: '#2f6bff', emissive: '#2f6bff', emissiveIntensity: 0 }), -0.3, 1.55, -0.2);
  const balkenR = kiste(0.55, 0.12, 0.25, new THREE.MeshStandardMaterial({ color: '#ff2a3a', emissive: '#ff2a3a', emissiveIntensity: 0 }), 0.3, 1.55, -0.2);
  for (const z of [2.2]) for (const x of [-0.6, 0.6]) kiste(0.3, 0.12, 0.04, new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff6dd', emissiveIntensity: 3 }), x, 0.7, z);
  G = szene;
  const blau = new THREE.PointLight('#2f6bff', 0, 16, 1.2), rot = new THREE.PointLight('#ff2a3a', 0, 16, 1.2); szene.add(blau, rot);
  const lampe = new THREE.SpotLight('#fff3da', 0, 14, 0.13, 0.45, 1); lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); szene.add(lampe, lampe.target);
  const kegelGeo = new THREE.ConeGeometry(0.75, 6, 32, 1, true); kegelGeo.translate(0, -3, 0); kegelGeo.rotateX(-Math.PI / 2);
  const strahl = new THREE.Mesh(kegelGeo, new THREE.MeshBasicMaterial({ color: '#fff2cf', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); szene.add(strahl);

  // Handy des Anwohners (REC)
  const recZ = { an: true };
  const recTex = tex(256, 460, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a3f'); gr.addColorStop(1, '#0c1420'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5fe0ff'; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(w / 2, h * 0.62, 70, 26, 0, 0, 7); g.fill(); g.globalAlpha = 1; // Brunnen klein im Bild
    g.fillStyle = '#f4f4f6'; g.fillRect(w / 2 + 10, h * 0.45, 14, 48);
    if (recZ.an) { g.fillStyle = '#ff2a3a'; g.beginPath(); g.arc(34, 36, 13, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.font = `800 30px ${SCHRIFT}`; g.fillText('REC', 56, 47);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.strokeRect(14, 80, w - 28, h - 110);
  });
  const anwHandy = new THREE.Group(); szene.add(anwHandy); G = anwHandy;
  kiste(0.08, 0.16, 0.01, std('#151518'), 0, 0, 0, 0, 0.01);
  flaeche(0.07, 0.142, new THREE.MeshBasicMaterial({ map: recTex, toneMapped: false }), 0, 0, -0.0055, 0, Math.PI);
  const handyGlow = new THREE.PointLight('#9fd8ff', 0.6, 1.2, 1.5); handyGlow.position.set(0, 0, -0.15); anwHandy.add(handyGlow);
  G = szene;

  // Kims Handy (Deutschland-Check)
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'a', n: 0 };
  const zeilen = {
    a: [['Münze geworfen?', '#2a2622'], ['= hergegeben', '#c0392b'], ['gehört dem Brunnen-Besitzer', '#2f6fb3'], ['meist: der Stadt', '#2f6fb3']],
    b: [['Rausfischen?', '#2a2622'], ['kann Diebstahl sein', '#c0392b'], ['Ring = Fundsache', '#1f9d55'], ['ab ins Fundbüro', '#1f9d55']],
  };
  const hTex = tex(540, 1100, (g, w, h) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('DEUTSCHLAND-', w / 2, 92); g.fillText('CHECK', w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 34px ${SCHRIFT}`; g.fillText('Münzen im Brunnen', w / 2, 260);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = 360 + i * 170; g.fillStyle = f; g.fillRect(30, y - 70, w - 60, 130);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 20 ? 32 : z.length > 15 ? 38 : 46}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 12);
    });
    g.textAlign = 'left';
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false, color: '#a2a2a2' }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);

  // Spritzer
  const SPN = 14, spritzer = []; // Einschläge: {t, x, z, k}
  let spGeo, spPos;

  // Nachbearbeitung
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 1.5, aperture: 0.004, maxblur: 0.008 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.55, 0.6, 0.82));
  comp.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, wisch: { value: 0 }, zeit: { value: 0 }, unter: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float wisch; uniform float zeit; uniform float unter; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + zeit*7.0) * 43758.5453); }
      void main(){
        vec2 uv = vUv + unter * vec2(sin(vUv.y * 40.0 + zeit * 3.0), cos(vUv.x * 30.0 + zeit * 2.5)) * 0.004;
        vec4 c = vec4(0.0);
        for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, uv + vec2(o, 0.0)); }
        c /= 24.0;
        c.rgb = mix(c.rgb, c.rgb * vec3(0.55, 0.95, 1.05) + vec3(0.0, 0.05, 0.07), unter);
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        c.rgb *= mix(0.65, 1.0, v);
        c.rgb += (rnd(vUv * 900.0) - 0.5) * 0.035;
        gl_FragColor = c;
      }`,
  });
  comp.addPass(finish);
  document.fonts?.ready.then(() => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); });

  // ---------- Drehbuch: Wortzeiten → Einstellungen ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort, n = 0) => { const w = SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start;
  const T = {
    fliegen: wt(0, 'fliegen'), viertausend: wt(0, '4.000'),
    starrt: wt(1, 'starrt'), stadtbrunnen: wt(1, 'Stadtbrunnen'), kescher: wt(1, 'Kescher'),
    hosen: wt(2, 'Hosen'), wasser: wt(2, 'Wasser'), sofort: wt(3, 'sofort'),
    rein: wt(4, 'rein'), raus: wt(4, 'raus'), cent1: wt(4, 'Cent'), cent2: wt(4, 'Cent', 1), euro: wt(4, 'Euro'),
    stunde: wt(5, 'Stunde'), n63: wt(5, '63'), ehering: wt(5, 'Ehering'),
    wirft: wt(6, 'wirft'), her: wt(6, 'her'), besitzer: wt(6, 'Brunnen'), stadt: wt(6, 'Stadt'),
    diebstahl: wt(7, 'Diebstahl'), ring: wt(7, 'Ring'), fundbuero: wt(7, 'Fundbüro'),
    blaulicht: wt(8, 'Blaulicht'), anwohner: wt(8, 'Anwohner'), gefilmt: wt(8, 'gefilmt'),
    kippt: wt(9, 'kippt'), zurueck: wt(9, 'zurück'), anzeige: wt(9, 'Anzeige'),
    flop: wt(10, 'Flop'),
    pwirft: wt(11, 'wirft'), pzurueck: wt(11, 'zurück'), wuenscht: wt(11, 'wünscht'), keiner: wt(11, 'keiner'),
  };
  const KOPF = (p) => p.clone().add(V(0, 1.55, 0));
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const ANW_H = plus(BAL, 0.5, 1.22, -0.1); // Handy des Anwohners (ungefähr, für die Kamera)

  // Ablauf der Münzflüge (rein aus t berechnet)
  for (let i = 0; i < 36; i++) flug.push({ t0: -0.35 + i * 0.065, d: 0.55, a: V(0.45 + (zufall() - 0.5) * 0.9, 2.8 + zufall() * 0.6, 1.0 + (zufall() - 0.5) * 0.6), b: V(i < 24 ? 0.45 + (zufall() - 0.5) * 0.5 : 0.3 + (zufall() - 0.5) * 1.0, WY, i < 24 ? 0.98 + (zufall() - 0.5) * 0.4 : 0.7 + (zufall() - 0.5) * 0.8), gold: zufall() < 0.5, spin: 6 + zufall() * 10 });
  const KIPP = T.zurueck - 0.15;
  for (let i = 0; i < 40; i++) flug.push({ t0: KIPP + i * 0.012, d: 0.3 + zufall() * 0.12, a: plus(EB, -0.06 + (zufall() - 0.5) * 0.06, 0.2, -0.12), b: V(EB.x - 0.25 - zufall() * 0.4, WY, EB.z - 0.35 - zufall() * 0.35), gold: zufall() < 0.45, spin: 8 + zufall() * 8 });
  for (const f of flug) { f.b = f.b.clone(); f.ziel = V(f.b.x + (zufall() - 0.5) * 0.1, BODEN + 0.004, f.b.z + (zufall() - 0.5) * 0.1); }
  const flugIM = [true, false].map((gold) => { const im = new THREE.InstancedMesh(mGeo, gold ? goldM : kupferM, flug.length); im.castShadow = true; szene.add(im); im.frustumCulled = false; return { im, gold }; });
  const SCHLUSS_A = plus(KW, 0.25, 1.25, 0.05), SCHLUSS_T0 = T.pwirft + 0.15, SCHLUSS_T1 = T.pzurueck + 0.2;
  // Einschläge fürs Wasser
  for (const f of flug) spritzer.push({ t: f.t0 + f.d, x: f.b.x, z: f.b.z, k: 0.6 });
  spritzer.push({ t: T.wasser + 0.1, x: KW.x, z: KW.z, k: 3.5 }, { t: T.rein + 0.12, x: NW.x, z: NW.z, k: 1.8 }, { t: SCHLUSS_T1, x: PI.x, z: PI.z, k: 1.4 });
  for (let t0 = T.wasser + 0.8; t0 < gesamt; t0 += 0.9) spritzer.push({ t: t0, x: KW.x + 0.05, z: KW.z + 0.04, k: 0.35, still: true }); // Beine im Wasser
  spGeo = new THREE.BufferGeometry(); spPos = new Float32Array(spritzer.length * SPN * 3);
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  szene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: weich, size: 0.015, transparent: true, depthWrite: false, color: '#a9d2e0', opacity: 0.35 })));
  const spRicht = spritzer.map(() => Array.from({ length: SPN }, () => V((zufall() - 0.5) * 0.8, 0.8 + zufall() * 1.2, (zufall() - 0.5) * 0.8)));

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokuspunkt, Reißschwenk, Name]
  const EIN = [
    [0, V(1.05, 1.15, 1.95), V(0.95, 0.95, 1.75), V(0.45, 0.4, 0.95), V(0.45, 0.38, 0.95), 52, V(0.45, 0.4, 0.95), 0, 'unten'],
    [T.fliegen, V(1.1, 1.05, 2.05), V(0.95, 0.98, 1.85), V(0.15, 0.36, 0.6), V(0.15, 0.34, 0.55), 42, V(0.2, 0.36, 0.6), 0, 'wurf'],
    [T.viertausend, V(0.5, 0.62, 1.1), V(0.45, 0.56, 0.98), V(0.1, 0.05, 0.45), V(0.08, 0.05, 0.42), 44, V(0.15, 0.06, 0.5), 0, 'boden'],
    [S(1), V(-1.4, 1.8, 7.6), V(-1.1, 1.7, 7.0), V(0.4, 0.9, 0.5), V(0.5, 0.9, 0.6), 40, V(1.3, 1.0, 2.7), 1, 'platz'],
    [T.starrt, plus(KOPF(KP), -0.35, 0.02, -0.65), plus(KOPF(KP), -0.3, 0.02, -0.55), KOPF(KP), KOPF(KP), 36, KOPF(KP), 0, 'starrt'],
    [T.stadtbrunnen, plus(KOPF(KP), -0.1, 0, -0.1), V(1.15, 1.45, 2.55), V(0, 0.45, 0.3), V(0, 0.45, 0.25), 40, V(0, 0.4, 0.3), 0, 'blick'],
    [T.kescher, V(1.0, 1.3, 4.5), V(1.1, 1.26, 4.2), plus(KP, 0, 1.35, 0), plus(KP, 0, 1.35, 0), 40, plus(KP, 0, 1.2, 0), 0, 'kescher'],
    [S(2), plus(UHR, 0.6, -1.8, 6.0), plus(UHR, 0.4, -1.1, 3.8), UHR, UHR, 26, UHR, 1, 'uhr'],
    [T.hosen, V(2.0, 0.35, 3.0), V(1.85, 0.4, 2.8), V(0.6, 0.6, 1.9), V(0.55, 0.65, 1.75), 42, V(0.6, 0.6, 1.8), 0, 'rand'],
    [T.wasser, V(1.25, 0.5, 2.25), V(1.15, 0.46, 2.1), plus(KW, 0, 0.5, 0), plus(KW, 0, 0.45, 0), 46, plus(KW, 0, 0.5, 0), 0, 'platsch'],
    [S(3), V(0.75, 1.55, 2.7), V(0.7, 1.5, 2.45), plus(KW, 0, 1.15, 0), plus(KW, 0, 1.15, 0), 44, plus(KW, 0, 1.2, 0), 1, 'winkt'],
    [T.sofort, plus(KOPF(KW), 0.2, -0.1, 0.95), plus(KOPF(KW), 0.15, -0.1, 0.8), plus(KOPF(KW), 0, -0.15, 0), plus(KOPF(KW), 0, -0.15, 0), 36, KOPF(KW), 0, 'winkt2'],
    [S(4), V(-0.3, 0.65, 1.2), V(-0.2, 0.6, 1.1), plus(NW, 0, 0.25, 0), plus(NW, 0, 0.2, 0), 46, plus(NW, 0, 0.22, 0), 1, 'rein'],
    [T.raus, V(1.15, 0.7, 0.35), V(1.12, 0.7, 0.4), plus(NR, -0.05, -0.15, 0), plus(NR, -0.05, -0.1, 0), 44, NR, 0, 'raus'],
    [T.cent1, plus(EB, 0.08, 0.55, 0.38), plus(EB, 0.06, 0.5, 0.32), plus(EB, -0.08, 0.08, -0.08), plus(EB, -0.08, 0.06, -0.08), 44, plus(EB, 0, 0.1, 0), 0, 'cent'],
    [T.euro, plus(EB, 0.22, 0.26, 0.32), plus(EB, 0.18, 0.24, 0.27), plus(EB, 0, 0.13, 0), plus(EB, 0, 0.12, 0), 34, plus(EB, 0, 0.15, 0), 0, 'euro'],
    [S(5), plus(UHR, 0.3, -0.6, 3.4), plus(UHR, 0.3, -0.6, 3.0), UHR, UHR, 26, UHR, 1, 'zeitraffer'],
    [T.n63, plus(EB, 0.02, 0.62, 0.14), plus(EB, 0.02, 0.52, 0.1), EB, EB, 42, plus(EB, 0, 0.1, 0), 0, 'eimer'],
    [T.ehering, plus(NR, 0.06, 0.32, 0.14), plus(NR, 0.05, 0.26, 0.11), plus(NR, 0, -0.14, 0), plus(NR, 0, -0.15, 0), 34, 'ring', 0, 'ring'],
    [S(6), V(0.95, 1.5, 3.05), V(0.93, 1.5, 3.0), V(0.2, 0.8, 0.5), V(0.2, 0.8, 0.48), 45, 'handy', 1, 'handy'],
    [T.besitzer, V(-2.6, 2.5, 4.8), V(-2.25, 2.3, 4.35), V(0, 0.7, 0), V(0, 0.75, 0), 38, V(0, 0.8, 0), 0, 'brunnen'],
    [T.stadt, plus(RATH, 5.8, -2.2, 0.7), plus(RATH, 4.8, -1.8, 0.5), RATH, plus(RATH, 0, 0.1, 0), 36, RATH, 0, 'rathaus'],
    [S(7), V(0.95, 1.5, 3.05), V(0.93, 1.5, 3.0), V(0.2, 0.8, 0.5), V(0.2, 0.8, 0.48), 45, 'handy', 1, 'handy2'],
    [T.ring, plus(RR, 0.13, 0.1, 0.2), plus(RR, 0.1, 0.075, 0.15), RR, RR, 30, RR, 0, 'ringrand'],
    [T.fundbuero, V(0.93, 1.5, 3.0), V(0.92, 1.5, 2.97), V(0.2, 0.8, 0.48), V(0.2, 0.8, 0.47), 45, 'handy', 0, 'handy3'],
    [S(8), plus(KOPF(KW), 0.3, -0.2, 1.0), plus(KOPF(KW), 0.25, -0.2, 0.85), plus(KOPF(KW), 0, -0.3, 0), plus(KOPF(KW), 0, -0.3, 0), 40, KOPF(KW), 1, 'dann'],
    [T.blaulicht, V(2.9, 1.55, -1.3), V(2.7, 1.5, -1.0), V(-1.5, 0.9, 2.6), V(-1.4, 0.9, 2.5), 48, plus(KW, 0, 1.0, 0), 0, 'blaulicht'],
    [T.anwohner, plus(BAL, 1.6, 0.1, 3.6), plus(BAL, 1.3, 0.15, 3.0), plus(BAL, 0, 1.25, 0), plus(BAL, 0, 1.25, 0), 32, plus(BAL, 0, 1.2, 0), -1, 'balkon'],
    [T.gefilmt, plus(ANW_H, 0.22, 0.06, 0.55), plus(ANW_H, 0.17, 0.05, 0.42), ANW_H, ANW_H, 30, ANW_H, 0, 'rec'],
    [S(9), plus(EB, 0.65, 0.38, 0.65), plus(EB, 0.55, 0.32, 0.55), plus(EB, -0.3, -0.05, -0.4), plus(EB, -0.35, -0.1, -0.45), 42, plus(EB, -0.1, 0, -0.1), 0, 'kippen'],
    [T.zurueck, V(1.35, 1.1, 0.2), V(1.3, 1.05, 0.25), V(0.6, 0.36, 1.1), V(0.6, 0.36, 1.1), 44, V(0.65, 0.4, 1.1), 0, 'kippwasser'],
    [T.anzeige, plus(KOPF(KW), -0.25, -0.05, 0.72), plus(KOPF(KW), -0.2, -0.05, 0.6), KOPF(KW), KOPF(KW), 34, KOPF(KW), 0, 'anzeige'],
    [S(10), V(3.8, 4.8, 5.9), V(3.2, 4.2, 5.1), V(-0.6, 0.4, 1.4), V(-0.5, 0.4, 1.3), 42, V(0.4, 0.6, 1.0), 0, 'flop'],
    [S(11), plus(KOPF(KW), 0.5, -0.2, 0.95), plus(KOPF(KW), 0.42, -0.2, 0.82), plus(KOPF(KW), 0, -0.3, 0), plus(KOPF(KW), 0, -0.3, 0), 38, KOPF(KW), 1, 'pwurf'],
    [SCHLUSS_T0 + 0.3, null, null, null, null, 34, 'muenze', 0, 'muenze'],
    [SCHLUSS_T1 - 0.08, plus(PI, 0.4, 0.12, 0.6), plus(PI, 0.36, 0.1, 0.52), PI, PI, 40, PI, 0, 'platsch2'],
    [T.wuenscht, plus(KOPF(KW), -0.2, -0.05, 0.75), plus(KOPF(KW), -0.17, -0.05, 0.65), KOPF(KW), KOPF(KW), 34, KOPF(KW), 0, 'wunsch'],
    [T.keiner, plus(BAL, 1.2, 0.2, 3.3), plus(BAL, 1.05, 0.2, 2.9), plus(BAL, 0.15, 1.2, 0), plus(BAL, 0.15, 1.2, 0), 34, plus(BAL, 0, 1.25, 0), -1, 'ende'],
  ].sort((a, b) => a[0] - b[0]);

  const schlussPos = (t) => { const f = clamp((t - SCHLUSS_T0) / (SCHLUSS_T1 - SCHLUSS_T0)); const p = SCHLUSS_A.clone().lerp(PI, f); p.y = lerp(SCHLUSS_A.y, WY, f) + Math.sin(f * Math.PI) * 0.75; return { p, f }; };

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1][0]) e++;
    const [a0, cv, cb, lv, lb, fov, fok0, wisch, nm] = EIN[e];
    const a1 = e + 1 < EIN.length ? EIN[e + 1][0] : gesamt;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.15);
    let blick, fok = fok0;
    if (nm === 'muenze') { const { p } = schlussPos(t); cam.position.copy(p).add(V(-0.25, 0.12, 0.38)); blick = p.clone(); fok = p; }
    else { cam.position.copy(cv).lerp(cb, k); blick = lv.clone().lerp(lb, k); }
    if (fok === 'ring') fok = ehering.getWorldPosition(new THREE.Vector3());
    let w = 0;
    if (wisch) { const q = clamp((t - a0) / 0.22); blick.add(V(-wisch * (1 - raus(q)) * 1.4, 0, 0)); w = (1 - q) * 0.06; }
    const naechste = EIN[e + 1];
    if (naechste && naechste[7]) { const q = clamp((a1 - t) / 0.12); if (q < 1) { blick.add(V(naechste[7] * (1 - q) * 0.8, 0, 0)); w = Math.max(w, (1 - q) * 0.06); } }
    const puls = (t0, d, s) => Math.max(0, 1 - Math.abs(t - t0) / d) * s;
    const stoss = puls(T.wasser + 0.1, 0.35, 0.03) + puls(T.rein + 0.1, 0.25, 0.015) + puls(T.blaulicht, 0.35, 0.03) + puls(T.anzeige + 0.1, 0.25, 0.015) + puls(SCHLUSS_T1, 0.25, 0.012);
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    const hand = nm === 'unten' || nm === 'unten2' ? 0.004 : 0.008;
    cam.position.add(V(n(1.3) * hand + n(31) * stoss, n(1.7, 2) * hand + n(27) * stoss, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    bokeh.uniforms.focus.value = fok === 'handy' ? 0.3 : cam.position.distanceTo(fok);
    const unter = cam.position.y < WY && Math.hypot(cam.position.x, cam.position.z) < AP ? 1 : 0;
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t; finish.uniforms.unter.value = unter;
    szene.fog.color.copy(unter ? NEBEL_U : NEBEL); szene.fog.density = unter ? 0.18 : 0.035;
    const rechts = V(1, 0, 0).applyQuaternion(cam.quaternion); rechts.y = 0; rechts.normalize();

    // Licht: Haken wird dunkler, Blaulicht
    const haken = t >= S(8) && t < S(11);
    himmel.intensity = haken ? 0.4 : 0.6;
    polizei.visible = t >= T.blaulicht - 0.05;
    const blink = polizei.visible ? Math.floor((t - T.blaulicht) / 0.16) % 2 : -1;
    const barPos = polizei.localToWorld(V(0, 1.6, -0.2));
    blau.position.copy(barPos).add(V(0, 0.3, 0)); rot.position.copy(barPos).add(V(0.2, 0.3, 0));
    blau.intensity = blink === 0 ? 26 : 0; rot.intensity = blink === 1 ? 26 : 0;
    balkenB.material.emissiveIntensity = blink === 0 ? 6 : 0.3; balkenR.material.emissiveIntensity = blink === 1 ? 6 : 0.3;
    const lampeAn = t >= T.blaulicht && t < S(10);
    lampe.intensity = lampeAn ? 40 : 0; strahl.visible = lampeAn;
    lampe.position.copy(polizei.localToWorld(V(-0.9, 1.4, 1.6))); lampe.target.position.copy(KW).add(V(0, 1.0, 0)); lampe.target.updateMatrixWorld();
    strahl.position.copy(lampe.position); strahl.lookAt(lampe.target.position); strahl.scale.setScalar(1);

    // Uhr: 2:00, im Zeitraffer bis 3:00
    const min = t < S(5) ? 120 : 120 + Math.round(60 * clamp((t - S(5) - 0.1) / Math.max(0.4, T.n63 - S(5) - 0.3)));
    if (min !== W.uhrZ.min) { W.uhrZ.min = min; W.uhrTex.userData.neu(); }

    // Kumpel
    let kName = 'kumpel_starrt', kPos = KP.clone(), imWasser = false;
    kumpel.visible = t >= S(1);
    if (t >= T.kescher) kName = 'kumpel_kescher';
    if (t >= S(2)) {
      const RANDP = V(0.62, RAND + 0.03, 1.66), VOR = V(0.75, 0, 2.15);
      if (t < T.hosen) kPos = KP.clone().lerp(VOR, glatt(S(2), T.hosen, t));
      else if (t < T.wasser - 0.25) { const q = raus((t - T.hosen) / 0.45); kPos = VOR.clone().lerp(RANDP, q); kPos.y += Math.sin(q * Math.PI) * 0.15; }
      else if (t < T.wasser + 0.1) { const q = clamp((t - T.wasser + 0.25) / 0.35); kPos = RANDP.clone().lerp(KW, q); kPos.y += Math.sin(q * Math.PI) * 0.35; kName = 'kumpel_jubelt'; }
      else { kPos = KW.clone(); imWasser = true; kName = 'kumpel_fischt'; }
    }
    if (imWasser) {
      if (t >= S(3) && t < S(4)) kName = 'kumpel_winkt';
      if (t >= T.n63 && t < T.ehering) kName = 'kumpel_jubelt';
      if (t >= T.ehering && t < S(6)) kName = 'kumpel_starrt';
      if (t >= S(7) && t < S(8)) kName = 'kumpel_sorge';
      if (t >= T.blaulicht && t < S(9)) kName = 'kumpel_erwischt';
      if (t >= S(9) && t < S(11)) kName = 'kumpel_sorge';
      if (t >= S(11)) kName = t < T.wuenscht ? 'kumpel_winkt' : 'kumpel_wunsch';
      kPos.y += Math.sin(t * 1.3) * 0.006;
    }
    zeigeFigur(kumpel, kName, kPos, cam, { zeit: t, wippen: kName === 'kumpel_jubelt' && imWasser ? 0.03 : 0 });
    // Nachtfarbe, Taschenlampe macht hell, Blaulicht färbt
    const tint = new THREE.Color(lampeAn ? '#ffffff' : '#cfd0e2');
    if (blink === 0) tint.lerp(new THREE.Color('#8fa8ff'), 0.45); if (blink === 1) tint.lerp(new THREE.Color('#ff9a9a'), 0.45);
    kumpel.material.color.copy(tint);

    // Anwohner auf dem Balkon
    anwohner.visible = anwHandy.visible = t >= S(8);
    zeigeFigur(anwohner, t >= T.keiner ? 'anwohner_grins' : 'anwohner', BAL, cam, { zeit: t });
    anwohner.material.color.set(blink === 0 ? '#c4ccff' : blink === 1 ? '#ffd0d0' : '#f0e4d4');
    anwHandy.position.copy(ANW_H); anwHandy.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI));
    if (recZ.an !== (Math.floor(t * 2) % 2 === 0)) { recZ.an = !recZ.an; recTex.userData.neu(); }

    // Kescher: Netzkopf-Position je nach Zeit, Stiel vom Griff zum Netz
    kescher.visible = t >= T.kescher - 0.05;
    const griff = kumpel.position.clone().addScaledVector(rechts, 0.2).add(V(0, imWasser ? 1.0 : 1.02, 0.03));
    let kopfP = griff.clone().add(V(0, 0.95, 0)).addScaledVector(rechts, 0.18), kopfKipp = 0;
    if (imWasser && t >= S(4)) {
      if (t < T.raus) kopfP = griff.clone().add(V(0, 0.9, 0)).lerp(NW, raus((t - S(4)) / 0.3));
      else if (t < S(5)) kopfP = NW.clone().lerp(NR, raus((t - T.raus) / 0.7));
      else if (t < T.ehering - 0.4) { const s = (t - S(5)) * 3; kopfP = V(0.1 + Math.sin(s) * 0.35, 0.16, 0.55 + Math.cos(s * 0.7) * 0.15); }
      else if (t < S(6)) kopfP = V(0.1, 0.16, 0.6).lerp(NR, raus((t - T.ehering + 0.4) / 0.4));
      else if (t < T.blaulicht) kopfP = V(0.05, 0.2, 0.55);
      else { const q = raus((t - T.blaulicht) / 0.5); kopfP = V(0.05, 0.2, 0.55).lerp(V(-0.1, WY + 0.02, 0.7), q); kopfKipp = q * 1.4; } // fallen gelassen
    }
    netzKopf.position.copy(kopfP); netzKopf.rotation.set(kopfKipp, 0, 0);
    const losgelassen = imWasser && t >= T.blaulicht;
    const g0 = losgelassen ? kopfP.clone().add(V(0.9, 0, 0.35)).setY(WY + 0.02) : griff;
    const dir = g0.clone().sub(kopfP), len = dir.length() + (losgelassen ? 0 : 0.35);
    stiel.position.copy(kopfP).addScaledVector(dir.normalize(), len / 2); stiel.scale.set(1, len, 1);
    stiel.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    kescher.scale.setScalar(t < T.kescher + 0.3 ? Math.max(0.001, backOut((t - T.kescher + 0.05) / 0.3)) : 1);
    netzMuenzen.forEach((m, i) => { m.visible = imWasser && ((t >= T.raus && t < S(6)) || (t >= T.ehering - 0.4 && t < S(6))) && !(t > T.cent1 && t < S(5) && i < 3); });
    ehering.visible = t >= T.ehering - 0.4 && t < S(7);
    ringRand.visible = t >= S(7) && t < S(8);
    const ringW = ehering.visible ? ehering.getWorldPosition(new THREE.Vector3()) : RR.clone().add(V(0, 0.01, 0));
    ringFunkel.visible = (nm === 'ring' || nm === 'ringrand');
    ringFunkel.position.copy(ringW).add(V(0.008, 0.012, 0.01)); ringFunkel.scale.setScalar(0.03 + 0.03 * Math.max(0, Math.sin(t * 5)) ** 4); ringFunkel.material.rotation = t * 0.8;

    // Cent, Cent, Euro: fliegen vom Netz in den Eimer
    [T.cent1, T.cent2, T.euro].forEach((t0, i) => {
      const m = einzel[i], f = clamp((t - t0 + 0.05) / 0.45);
      m.visible = t >= t0 - 0.05 && t < S(5) && f < 1;
      const von = NR.clone().add(V(0, -0.2, 0)), nach = EB.clone().add(V(0, 0.1, 0));
      m.position.copy(von).lerp(nach, f); m.position.y += Math.sin(f * Math.PI) * 0.22;
      m.rotation.set(f * 9 + i, f * 3, 0.3);
    });
    // Eimer füllt sich, kippt aus
    const fuellung = t < T.cent1 ? 0 : t < S(5) ? 0.15 : t < T.n63 ? lerp(0.15, 0.9, clamp((t - S(5)) / (T.n63 - S(5)))) : t < KIPP + 0.1 ? 0.9 : Math.max(0, 0.9 - clamp((t - KIPP) / 0.5) * 0.9);
    fuell.position.y = 0.015 + fuellung * 0.2; fuell.scale.setScalar(0.88 + fuellung * 0.12); fuell.visible = fuellung > 0.01;
    const kipp = t < KIPP - 0.25 ? 0 : t < KIPP + 0.6 ? raus((t - KIPP + 0.25) / 0.3) * 1.9 : lerp(1.9, 0, clamp((t - KIPP - 0.6) / 0.4));
    eimer.rotation.set(-kipp * 0.75, 0, kipp * 0.25);
    eimer.visible = t >= S(4) - 0.05;

    // Fliegende Münzen
    flugIM.forEach(({ im, gold }) => {
      let j = 0;
      flug.forEach((f) => {
        if (f.gold !== gold) return;
        let p, rx = 0;
        if (t < f.t0) p = V(0, -50, 0);
        else if (t < f.t0 + f.d) { const q = (t - f.t0) / f.d; p = f.a.clone().lerp(f.b, q); p.y = lerp(f.a.y, f.b.y, q * q); rx = (t - f.t0) * f.spin; }
        else { const q = raus((t - f.t0 - f.d) / 0.9); p = f.b.clone().lerp(f.ziel, q); p.x += Math.sin(q * 7 + f.spin) * 0.03 * (1 - q); rx = f.spin * f.d + q * 1.5; }
        dummy.position.copy(p); dummy.rotation.set(rx, f.spin, rx * 0.6); dummy.scale.setScalar(2); dummy.updateMatrix(); im.setMatrixAt(j++, dummy.matrix);
      });
      im.count = j; im.instanceMatrix.needsUpdate = true;
    });
    // Schlussmünze in Zeitlupe
    { const { p, f } = schlussPos(t); schluss.visible = t >= SCHLUSS_T0 && t < SCHLUSS_T1 + 0.6; if (t >= SCHLUSS_T1) { p.copy(PI).add(V(0, -raus((t - SCHLUSS_T1) / 0.6) * (WY - BODEN - 0.01), 0)); } schluss.position.copy(p); schluss.rotation.set(f * 14, 0.4, f * 3); }

    // Wasser: Grundwellen, Fontänenring, Einschlagringe
    const wp = wGeo.attributes.position, wa = wp.array;
    const aktiv = spritzer.filter((s) => t >= s.t && t - s.t < 2.8);
    for (let i = 0; i < wa.length; i += 3) {
      const x = wBasis[i], z = wBasis[i + 2];
      let h = Math.sin(x * 7 + t * 1.6) * 0.0025 + Math.sin(z * 9 - t * 1.9 + x * 2) * 0.002;
      const d0 = Math.hypot(x, z); h += Math.sin(d0 * 34 - t * 9) * 0.004 * Math.exp(-Math.abs(d0 - 0.78) * 4);
      for (const s of aktiv) { const dt = t - s.t, d = Math.hypot(x - s.x, z - s.z), r0 = dt * (s.still ? 0.35 : 0.7), dd = d - r0; if (dd > 0.25 || dd < -0.6) continue; h += s.k * 0.012 * Math.exp(-dt * 1.6) * Math.sin(dd * 45) * Math.exp(-dd * dd * 40); }
      wa[i + 1] = h;
    }
    wp.needsUpdate = true; wGeo.computeVertexNormals();
    // Spritzer
    spritzer.forEach((s, si) => {
      const dt = t - s.t;
      spRicht[si].forEach((v, j) => {
        const o = (si * SPN + j) * 3;
        if (s.still || dt < 0 || dt > 0.6) { spPos[o + 1] = -50; return; }
        spPos[o] = s.x + v.x * dt * s.k * 0.4; spPos[o + 1] = WY + v.y * dt * Math.sqrt(s.k) * 0.9 - 4.9 * dt * dt; spPos[o + 2] = s.z + v.z * dt * s.k * 0.4;
        if (spPos[o + 1] < WY) spPos[o + 1] = -50;
      });
    });
    spGeo.attributes.position.needsUpdate = true;
    // Fontäne
    fPar.forEach((q, i) => {
      if (q.oben) { const s = (t * 1.1 + q.p) % 1; const rr = 0.02 + s * 0.42; fPos.set([Math.cos(q.a) * rr, 1.8 + s * 0.9 - 1.6 * s * s * 1.1, Math.sin(q.a) * rr], i * 3); if (fPos[i * 3 + 1] < 1.34) fPos[i * 3 + 1] = -50; }
      else { const s = (t * 0.95 + q.p) % 1; const rr = 0.64 + s * 0.16; fPos.set([Math.cos(q.a) * rr, 1.33 - 0.97 * s * s, Math.sin(q.a) * rr], i * 3); }
    });
    fGeo.attributes.position.needsUpdate = true;
    // Glitzern am Beckenboden
    const gc = glGeo.attributes.color;
    for (let i = 0; i < gc.count; i++) { const b = Math.max(0, Math.sin(t * (2 + (i % 7) * 0.6) + i * 1.7)) ** 10 * 0.55; gc.setXYZ(i, b, b * 0.9, b * 0.6); }
    gc.needsUpdate = true;
    BR.unterLicht.forEach((l, i) => { l.intensity = 2.2 + Math.sin(t * 3 + i) * 0.3; });

    // Kims Hand: Handy beim Check
    const handyAn = nm.startsWith('handy');
    handy.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = nm === 'handy' ? 'a' : 'b';
      const anz = modus === 'a' ? [T.wirft, T.her, T.besitzer, T.stadt].filter((x) => t >= x).length : (nm === 'handy3' ? 4 : [S(7), T.diebstahl, T.ring, T.fundbuero].filter((x) => t >= x).length);
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = -0.03 + Math.sin(t * 2.1) * 0.002;
      zeigeFigur(arm, 'arm_kim', V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set('#d8d4e4');
    }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
