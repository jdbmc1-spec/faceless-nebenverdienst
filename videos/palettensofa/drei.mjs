// 3D-Szene Folge 27 „Dein Kumpel findet Paletten“: Garage, Rosis Café, Nacht mit Hinterhof, Einfahrt, Straße und Schlafzimmer auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/drucker/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
const ROT = '#d8352b', INK = '#2d2a3e';
// ---------- Orte ----------
const OX = { garage: 0, cafe: 60, nacht: 120, hof: 180, strasse: 240, schlaf: 300 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile

// ---------- Möbel aus Kästen: ein Netz mit Eckenfarben, dazu eine Tuschekontur aus größeren Rückseiten ----------
// Teil: [Breite, Höhe, Tiefe, [x, y, z], Farbe, Rundung = 0, Matrix]
function kasten(teile, d = 0.011) {
  const mach = (q) => {
    const p = [], n = [], c = [], f = new THREE.Color();
    for (const [w, h, t, [x, y, z], farbe, rd = 0, M] of teile) {
      const g0 = rd ? new RoundedBoxGeometry(w + 2 * q, h + 2 * q, t + 2 * q, 2, rd + q) : new THREE.BoxGeometry(w + 2 * q, h + 2 * q, t + 2 * q), g = g0.index ? g0.toNonIndexed() : g0;
      g.translate(x, y, z); if (M) g.applyMatrix4(M); f.set(farbe); const a = g.attributes;
      for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); c.push(f.r, f.g, f.b); }
    }
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g;
  };
  return { koerper: mach(0), kontur: mach(d) };
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s));
const BLAU = ['#2f74d6', '#2765c0', '#3b82e2', '#2a6bca', '#3479da'], KLOTZ = '#1f55a6';
const PH = 0.144;
const palette = (M) => [
  ...[-0.35, -0.175, 0, 0.175, 0.35].map((z, i) => [1.2, 0.022, i % 2 ? 0.1 : 0.13, [0, 0.133, z], BLAU[i], 0, M]),
  ...[-0.52, 0, 0.52].map((x, i) => [0.13, 0.02, 0.8, [x, 0.111, 0], BLAU[(i + 2) % 5], 0, M]),
  ...[-0.52, 0, 0.52].flatMap((x) => [-0.34, 0, 0.34].map((z) => [0.13, 0.078, 0.12, [x, 0.062, z], KLOTZ, 0, M])),
  ...[-0.34, 0, 0.34].map((z, i) => [1.2, 0.022, 0.11, [0, 0.011, z], BLAU[(i + 1) % 5], 0, M]),
];
const CREME = '#f0dfc0', KORALLE = '#ff8a5c';
const GESTELL = [...palette(M4(0, 0, 0)), ...palette(M4(0, PH, 0)), ...palette(M4(0, 0.6, -0.33, -Math.PI / 2 + 0.1, 0, 0)), ...[-1, 1].flatMap((s) => [[0.09, 0.05, 0.8, [s * 0.555, 0.6, 0.02], BLAU[2]], [0.08, 0.3, 0.09, [s * 0.555, 0.43, 0.36], KLOTZ], [0.08, 0.3, 0.09, [s * 0.555, 0.43, -0.2], KLOTZ]])];
const POLSTER = [[1.0, 0.16, 0.72, [0, 0.37, 0.05], CREME, 0.05], ...[-1, 1].map((s) => [0.49, 0.44, 0.15, [s * 0.25, 0.65, -0.17], CREME, 0.06]), ...[-1, 1].map((s) => [0.3, 0.28, 0.11, [0, 0, 0], KORALLE, 0.05, M4(s * 0.34, 0.58, -0.04, -0.2, 0, s * 0.25)])];
const BETTG = [...[-0.41, 0.41].flatMap((x) => [-0.61, 0.61].flatMap((z) => palette(M4(x, 0, z, 0, Math.PI / 2, 0)))), [0.96, 0.2, 2.1, [0, 0.245, 0], '#f3efe8', 0.07], [1.04, 0.17, 1.2, [0, 0.37, 0.42], '#ffb067', 0.07]];
const kunststoff = (o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5, ...o });
const kontur = (o = {}) => new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, ...o });
const einzeln = (g) => gruppe(() => { netz(g.koerper, kunststoff()); innen(netz(g.kontur, kontur())); });
// Viele gleiche Teile: Liste aus { p, s, r }
const schar = (g, max) => { const mk = [new THREE.InstancedMesh(g.koerper, kunststoff(), max), new THREE.InstancedMesh(g.kontur, kontur(), max)]; mk[0].castShadow = mk[0].receiveShadow = true; for (const m of mk) { m.frustumCulled = false; m.count = 0; G.add(m); } return (lagen) => mk.forEach((m) => { m.count = Math.min(max, lagen.length); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); lagen.slice(0, max).forEach(({ p, s = 1, r = [0, 0, 0] }, i) => m.setMatrixAt(i, M.compose(p, q.setFromEuler(e.set(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)))); m.instanceMatrix.needsUpdate = true; }); };

// ---------- Handy: Rosi ruft an ----------
const kreisBild = (g, n, x, y, r, f) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); g.clip(); male(g, n, x, y + r * 0.2 + 0.235 * r * 7.4, r * 7.4); g.restore(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const anruf = (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#1f8f7a'); v.addColorStop(1, '#0f4d5c'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  text(g, 'ROSI', w / 2, 170, 130, '#fff'); text(g, 'ruft an …', w / 2, 245, 56, '#c9f2e6', 700); kreisBild(g, 'r_steht', w / 2, 520, 200, '#ffd9a8');
  for (const [x, f, dreh] of [[140, ROT, 2.35], [w - 140, '#35c759', 0]]) { g.fillStyle = f; g.beginPath(); g.arc(x, 950, 88, 0, 7); g.fill(); g.save(); g.translate(x, 950); g.rotate(dreh); g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.arc(24, -24, 56, 1.75, 2.95); g.stroke(); g.restore(); }
};
let handyTex;

const tafel = (w, h, malen, d = 0.02) => gruppe(() => { kiste(w + 0.012, h + 0.012, d, INK, 0, 0, 0, 0, 0.006); innen(flaeche(w, h, new THREE.MeshStandardMaterial({ map: tex(Math.round(w * 1400), Math.round(h * 1400), malen), roughness: 0.8 }), 0, 0, d / 2 + 0.002)); });
const schild = (t, f = '#ffd21f', c = INK) => (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = w * 0.02; g.strokeRect(0, 0, w, h); text(g, t, w / 2, h * 0.7, h * 0.56, c); };
const cafeSchild = (unten) => (g, w, h) => { g.fillStyle = '#7d2438'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd27a'; g.lineWidth = h * 0.04; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); text(g, 'ROSIS CAFÉ', w / 2, h * (unten ? 0.5 : 0.65), h * (unten ? 0.34 : 0.42), '#fff3dc'); if (unten) text(g, unten, w / 2, h * 0.82, h * 0.22, '#ffd27a'); };

function baueOrte(szene) {
  G = szene;
  handyTex = tex(560, 1160, anruf);
  const putz = (a, b, rep) => tex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); rausch(g, w, h, 260, () => b, 9); }, rep);
  const himmel = (z, malen, w = 12, h = 7, y = 2.2) => innen(flaeche(w, h, new THREE.MeshBasicMaterial({ map: tex(1024, 600, malen), color: '#d8dce0', fog: false }), 0, y, z));
  const tagHimmel = (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#8fd0f5'); v.addColorStop(0.7, '#fdf3d6'); g.fillStyle = v; g.fillRect(0, 0, w, h); };
  const haeuser = (g, w, h, f = ['#f3cfa0', '#f0b9a0', '#cfe0c0', '#f6dfa6', '#d9c7e6']) => { for (let i = 0; i < 9; i++) { const x = i * 122 - 20, hh = 150 + (i * 53) % 70; g.fillStyle = f[i % 5]; g.fillRect(x, 460 - hh, 118, hh); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x - 6, 460 - hh); g.lineTo(x + 59, 396 - hh); g.lineTo(x + 124, 460 - hh); g.fill(); g.fillStyle = '#8fc4de'; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) g.fillRect(x + 22 + a * 46, 480 - hh + b * 56, 28, 34); } };
  // ---- Deine Garage: Werkzeugwand, offenes Tor
  ort(szene, 'garage', () => {
    flaeche(8, 8, leinwand(putz('#b9b4ac', 'rgba(90,84,80,0.10)', [4, 4])), 0, 0, 0, -Math.PI / 2);
    wandLoch(8, 3.4, [0.75, 0, 1.9, 2.15], -1.95, std('#f1dfbf')); innen(kiste(2.06, 0.1, 0.14, '#ffffff', 0.75, 2.2, -1.9)); for (const s of [-1, 1]) innen(kiste(0.09, 2.2, 0.14, '#ffffff', 0.75 + s * 0.99, 1.1, -1.9));
    himmel(-6, (g, w, h) => { tagHimmel(g, w, h); haeuser(g, w, h); g.fillStyle = '#86bd6c'; g.fillRect(0, 455, w, 30); g.fillStyle = '#cfc6b6'; g.fillRect(0, 480, w, h); });
    flaeche(9, 4, std('#cfc6b6'), 0, -0.01, -4, -Math.PI / 2);
    // Lochwand mit Werkzeug
    gruppe((g) => { g.position.set(-0.95, 1.62, -1.88); kiste(1.3, 0.95, 0.03, '#d9a35f', 0, 0, 0, 0, 0.006); const S = STAHL, H = '#e23d4d';
      kiste(0.5, 0.09, 0.02, S, -0.3, 0.28, 0.03); kiste(0.13, 0.13, 0.03, '#ff8a2f', -0.56, 0.28, 0.035); // Säge
      for (const [x, f] of [[0.15, H], [0.3, '#ffd23f'], [0.45, '#2bb3a3']]) { zyl(0.02, 0.02, 0.16, f, x, 0.2, 0.04, 12); zyl(0.007, 0.007, 0.16, S, x, 0.05, 0.04, 8); }
      kiste(0.05, 0.42, 0.03, S, -0.45, -0.18, 0.03).rotation.z = 0.3; const r = innen(netz(new THREE.TorusGeometry(0.05, 0.018, 8, 20), S, -0.52, 0.04, 0.03)); r.castShadow = true;
      netz(new THREE.TorusGeometry(0.14, 0.022, 10, 30), '#ffd23f', 0.15, -0.22, 0.04); kiste(0.1, 0.12, 0.05, '#3c3950', 0.46, -0.2, 0.04); });
    kiste(1.3, 0.05, 0.4, holz('#c98f52'), -0.95, 0.95, -1.7); for (const x of [-1.5, -0.4]) kiste(0.07, 0.93, 0.34, holz('#a87038'), x, 0.47, -1.7); [['#e23d4d', -1.3], ['#ffd23f', -1.1], ['#2bb3a3', -0.62]].forEach(([f, x]) => { zyl(0.075, 0.075, 0.15, STAHL, x, 1.05, -1.68); zyl(0.077, 0.077, 0.08, f, x, 1.05, -1.68); });
    D.preis = gruppe(() => { const q = tafel(0.36, 0.17, schild('150 €')); q.position.y = -0.17; for (const s of [-1, 1]) innen(kiste(0.006, 0.11, 0.006, INK, s * 0.12, -0.04, 0)); });
    D.null = tafel(0.42, 0.22, schild('0 €'));
  });
  // ---- Rosis Café mit großem Fenster zur Straße
  ort(szene, 'cafe', () => {
    flaeche(9, 8, leinwand(tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f6e8d2' : '#d8a078'; g.fillRect(i * 64, j * 64, 64, 64); } }, [4, 4])), 0, 0, 0, -Math.PI / 2);
    wandLoch(9, 3.5, [0.25, 0.75, 2.7, 1.75], -2.9, std('#f2b7a0')); innen(kiste(9, 0.75, 0.05, holz('#8a4b3a'), 0, 0.375, -2.83));
    for (const x of [-1.1, 0.25, 1.6]) innen(kiste(0.07, 1.8, 0.1, '#fff6e6', x, 1.62, -2.86)); for (const y of [0.75, 2.5]) innen(kiste(2.8, 0.08, 0.14, '#fff6e6', 0.25, y, -2.84));
    const s = tafel(1.7, 0.36, cafeSchild()); s.position.set(0.25, 2.82, -2.82);
    himmel(-9, (g, w, h) => { tagHimmel(g, w, h); haeuser(g, w, h); g.fillStyle = '#d9cdb8'; g.fillRect(0, 455, w, h); }, 14, 8, 2.4); flaeche(14, 6, std('#8f8b92'), 0, -0.02, -6, -Math.PI / 2);
    // Theke links, Lampen, Pflanzen, Tischchen mit leeren Stühlen
    kiste(1.1, 1.0, 1.9, holz('#a9653f'), -2.0, 0.5, -1.5); kiste(1.2, 0.05, 2.0, holz('#f3dcb4'), -2.0, 1.03, -1.5); kiste(0.5, 0.42, 0.55, phys({ color: '#e23d4d', roughness: 0.25, clearcoat: 1 }), -1.85, 1.27, -1.9, 0.5, 0.05); kiste(0.4, 0.1, 0.4, STAHL, -1.85, 1.52, -1.9, 0.5);
    for (const [x, z] of [[-0.75, -1.3], [0.85, -1.5], [0.1, -0.4]]) { zyl(0.006, 0.006, 1.0, INK, x, 3.1, z, 6); netz(new THREE.ConeGeometry(0.2, 0.18, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#ffc83d', side: THREE.DoubleSide, roughness: 0.4 }), x, 2.6, z); innen(kugel(0.07, LAMPE, x, 2.54, z)); }
    for (const [x, z] of [[1.75, -2.45], [-1.3, -2.5]]) { zyl(0.15, 0.11, 0.26, '#fff6e6', x, 0.13, z); for (let i = 0; i < 9; i++) { const b = netz(new THREE.SphereGeometry(0.1, 10, 8), i % 2 ? '#4f9d58' : '#6fbb62', x + Math.sin(i * 2.4) * 0.13, 0.45 + i * 0.055, z + Math.cos(i * 2.4) * 0.1); b.scale.set(0.8, 1.5, 0.5); b.rotation.z = Math.sin(i * 2.4) * 0.7; } }
    D.stuehle = gruppe(() => { for (const [x, z, ry] of [[-0.98, 0.15, 0.5], [0.98, 0.15, -0.5]]) gruppe((g) => { g.position.set(x, 0, z); g.rotation.y = ry; const h = holz('#c98f52'); kiste(0.36, 0.04, 0.36, h, 0, 0.44, 0); kiste(0.36, 0.3, 0.035, h, 0, 0.74, -0.17); for (const a of [-1, 1]) for (const b of [-1, 1]) kiste(0.035, 0.44, 0.035, h, a * 0.155, 0.22, b * 0.155); for (const a of [-1, 1]) kiste(0.035, 0.36, 0.035, h, a * 0.155, 0.62, -0.17); }); });
    D.stempel = Array.from({ length: 6 }, () => tafel(0.6, 0.17, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ROT; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28); g.letterSpacing = '-3px'; text(g, 'NUR GEMIETET', w / 2, h * 0.63, h * 0.36, ROT); }, 0.012));
    D.wagen = gruppe(() => { const f = phys({ color: '#ffc21f', roughness: 0.35, clearcoat: 0.7 }); for (const q of [-0.2, 0.2]) kiste(1.15, 0.06, 0.14, f, 0, 0.1, q); kiste(0.14, 0.34, 0.55, f, 0.64, 0.22, 0, 0, 0.03); for (const q of [-0.2, 0.2]) { zyl(0.05, 0.05, 0.1, INK, -0.45, 0.05, q).rotation.x = Math.PI / 2; zyl(0.09, 0.09, 0.08, INK, 0.68, 0.09, q).rotation.x = Math.PI / 2; } const b = zyl(0.022, 0.022, 0.72, f, 0.72, 0.66, 0.12, 14); b.rotation.z = -0.1; });
  });
  // ---- Nacht: Bretterzaun, rechts daneben (erst in der Rückblende zu sehen) der Hinterhof vom Café
  ort(szene, 'nacht', () => {
    flaeche(14, 8, leinwand(putz('#5d607a', 'rgba(30,30,60,0.25)', [6, 4])), 1, 0, 0, -Math.PI / 2);
    himmel(-6, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#0f1640'); v.addColorStop(1, '#33458f'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect((i * 197) % w, (i * 83) % 380, 3 + i % 3, 3 + i % 3); haeuser(g, w, h, ['#2a3468', '#25305f', '#313c74', '#28336a', '#2d386f']); g.fillStyle = '#ffd97a'; for (const [x, y] of [[125, 350], [420, 330], [700, 356], [830, 330]]) g.fillRect(x, y, 26, 32); }, 16, 9.4, 2.2);
    innen(kugel(0.42, new THREE.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false }), -1.35, 2.72, -5));
    for (let i = 0; i < 24; i++) { const x = -4 + i * 0.2; kiste(0.18, 1.42 + (i * 7 % 3) * 0.03, 0.03, holz(i % 2 ? '#7a6a8e' : '#6d5f82'), x, 0.72, -1.15, 0, 0.004); } for (const y of [0.4, 1.15]) kiste(4.8, 0.08, 0.03, holz('#5a4e70'), -1.6, y, -1.18);
    D.karre = gruppe(() => { const f = phys({ color: '#ff5a4a', roughness: 0.4 }); for (const q of [-0.13, 0.13]) zyl(0.016, 0.016, 1.05, f, q, 0.62, 0, 10); for (const y of [0.35, 0.65, 0.95]) kiste(0.27, 0.03, 0.03, f, 0, y, 0); kiste(0.36, 0.025, 0.2, STAHL, 0, 0.1, 0.1); for (const q of [-0.2, 0.2]) { zyl(0.1, 0.1, 0.05, INK, q, 0.1, -0.04).rotation.z = Math.PI / 2; } });
    // Hinterhof
    const zi2 = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a4a5e'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = ['#a8604f', '#9a5548', '#b36a56'][(x * 5 + y * 3 + 6) % 3]; g.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26); } }, [3, 2.2]);
    innen(kiste(4.4, 3.6, 0.1, leinwand(zi2), 3.05, 1.8, -1.25, 0, 0.002));
    D.hofSchild = tafel(1.0, 0.4, cafeSchild('Hinterhof')); D.hofSchild.position.set(2.12, 2.12, -1.12);
    kiste(0.86, 1.95, 0.06, holz('#3a8f6c'), 3.5, 0.98, -1.18); kugel(0.03, STAHL, 3.2, 0.95, -1.12);
    for (const [x, f] of [[1.22, '#3c3950'], [1.0, '#4a6a4a']].slice(0, 1)) { kiste(0.42, 0.82, 0.42, f, x, 0.46, -0.85, 0, 0.03); kiste(0.46, 0.07, 0.48, '#2b2940', x, 0.9, -0.84, 0, 0.02); }
  });
  // ---- Einfahrt: Garagentor von außen
  ort(szene, 'hof', () => {
    flaeche(12, 8, leinwand(putz('#cfc6b6', 'rgba(110,96,80,0.12)', [6, 4])), 0, 0, 1, -Math.PI / 2);
    wandLoch(8, 4.2, [0, 0, 2.5, 2.3], -0.9, leinwand(putz('#fbeed3', 'rgba(170,130,90,0.08)', [5, 3]))); for (const s of [-1, 1]) kiste(0.12, 2.4, 0.14, '#ffffff', s * 1.31, 1.2, -0.84); kiste(2.74, 0.14, 0.14, '#ffffff', 0, 2.37, -0.84);
    innen(kiste(3.0, 0.02, 2.4, '#8d877f', 0, 0.0, -2.1)); innen(kiste(3.2, 2.7, 0.05, std('#6d5a48'), 0, 1.3, -3.2)); for (const s of [-1, 1]) innen(kiste(0.05, 2.6, 2.3, std('#7a6652'), s * 1.45, 1.3, -2.1));
    D.tor = gruppe(() => { for (let i = 0; i < 7; i++) kiste(2.6, 0.32, 0.05, holz(i % 2 ? '#e8e3da' : '#f7f2e8'), 0, 0.17 + i * 0.33, -1.03, 0, 0.012); kiste(0.3, 0.05, 0.05, STAHL, 0, 0.42, -0.98); });
    for (const x of [-1.75, 1.75]) { zyl(0.2, 0.15, 0.34, '#c8653f', x, 0.17, -0.5); for (let i = 0; i < 7; i++) kugel(0.14, i % 2 ? '#4f9d58' : '#6fbb62', x + Math.sin(i * 2.4) * 0.12, 0.5 + (i % 3) * 0.1, -0.5 + Math.cos(i * 2.4) * 0.1); }
  });
  // ---- Straße: der Laster fährt weg
  ort(szene, 'strasse', () => {
    flaeche(5, 40, std('#8f8b96'), 0, 0, -14, -Math.PI / 2); for (const s of [-1, 1]) { flaeche(9, 40, std('#a6cf86'), s * 7, -0.01, -14, -Math.PI / 2); kiste(0.5, 0.1, 40, '#e6dfd2', s * 2.7, 0.03, -14); }
    for (let i = 0; i < 9; i++) innen(flaeche(0.14, 1.4, std('#ffffff'), 0, 0.006, 2 - i * 3, -Math.PI / 2));
    himmel(-34, (g, w, h) => { tagHimmel(g, w, h); g.fillStyle = '#7fb765'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(i * 70, 410, 60 + (i % 3) * 14, 0, 7); g.fill(); } g.fillStyle = '#a6cf86'; g.fillRect(0, 430, w, h); }, 40, 24, 6);
    [['#f3cfa0', -4.6, -6], ['#f0b9a0', 4.7, -7], ['#cfe0c0', -4.8, -13], ['#f6dfa6', 4.8, -14], ['#d9c7e6', -4.8, -20], ['#f3cfa0', 4.8, -21]].forEach(([f, x, z]) => { kiste(2.8, 3.2, 3.6, f, x, 1.6, z, 0, 0.02); const d = netz(new THREE.ConeGeometry(2.7, 1.5, 4), '#c8553d', x, 3.95, z, 0, Math.PI / 4); d.scale.z = 1.2; for (const q of [-0.9, 0.9]) innen(kiste(0.04, 0.8, 0.7, '#8fc4de', x - Math.sign(x) * 1.42, 1.9, z + q)); });
  });
  // ---- Dein Schlafzimmer, Blick aus dem Bett
  ort(szene, 'schlaf', () => {
    flaeche(7, 8, leinwand(dielen('#d9a873', '#a87446', [3, 4])), 0, 0, -1, -Math.PI / 2); wandLoch(7, 5, [0.3, 0, 0.98, 2.1], -2.5, std('#a9c8e6')); for (const s of [-1, 1]) flaeche(8, 5, std('#9bbbdc'), s * 1.9, 2.5, -1, 0, -s * Math.PI / 2);
    for (const s of [-1, 1]) kiste(0.09, 2.18, 0.14, '#ffffff', 0.3 + s * 0.53, 1.09, -2.47); kiste(1.15, 0.09, 0.14, '#ffffff', 0.3, 2.14, -2.47);
    innen(kiste(2.4, 2.8, 0.05, std('#ffe2ad'), 0.3, 1.4, -3.9)); innen(flaeche(3, 2, std('#d9a873'), 0.3, -0.005, -3.4, -Math.PI / 2));
    D.tuer = gruppe((g) => { g.position.set(-0.19, 0, -2.44); kiste(0.96, 2.06, 0.05, holz('#ffffff'), 0.48, 1.04, 0, 0, 0.012); for (const y of [0.55, 1.5]) innen(kiste(0.66, 0.7, 0.02, holz('#eef3f8'), 0.48, y, 0.024, 0, 0.02)); kugel(0.035, STAHL, 0.88, 1.0, 0.05); });
    kiste(0.6, 0.76, 0.03, '#8a5a32', -0.85, 1.75, -2.44); innen(flaeche(0.52, 0.68, leinwand(tex(400, 520, (g, w, h) => { tagHimmel(g, w, h); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(290, 130, 50, 0, 7); g.fill(); g.fillStyle = '#5c8fd6'; g.beginPath(); g.moveTo(0, 420); g.lineTo(150, 200); g.lineTo(270, 380); g.lineTo(340, 290); g.lineTo(400, 400); g.lineTo(400, 520); g.lineTo(0, 520); g.fill(); })), -0.85, 1.75, -2.42));
    D.bett = gruppe((g) => { g.position.set(0, 0, 0.75); einzeln(kasten(BETTG)).position.z = -0.45; }); // Drehpunkt am Kopfende
  });
}

// Blauer Laster ohne Schriftzug, Länge entlang x, hinten (bei -x) offen
function laster() {
  return gruppe(() => {
    const B = phys({ color: '#2f74d6', roughness: 0.35, clearcoat: 0.6 }), W = '#f4f6fa', L = 4.6;
    for (const s of [-1, 1]) { kiste(L, 2.35, 0.06, B, -0.6, 2.05, s * 1.12, 0, 0.02); innen(kiste(L, 0.22, 0.02, W, -0.6, 1.35, s * 1.155)); innen(kiste(L, 0.08, 0.02, W, -0.6, 2.9, s * 1.155)); }
    kiste(L, 0.06, 2.3, B, -0.6, 3.22, 0); kiste(L, 0.12, 2.3, '#3c3950', -0.6, 0.86, 0); kiste(0.06, 2.3, 2.2, '#24508f', 1.66, 2.05, 0);
    for (const s of [-1, 1]) kiste(0.08, 2.4, 0.1, W, -2.9, 2.05, s * 1.1); kiste(0.08, 0.1, 2.3, W, -2.9, 3.22, 0);
    kiste(1.45, 1.75, 2.15, phys({ color: W, roughness: 0.3, clearcoat: 0.8 }), 2.55, 1.35, 0, 0, 0.18); for (const s of [-1, 1]) innen(kiste(0.8, 0.7, 0.03, '#2b3a55', 2.7, 1.7, s * 1.08, 0, 0.05)); innen(kiste(0.03, 0.75, 1.8, '#2b3a55', 3.27, 1.7, 0, 0, 0.05));
    for (const x of [-2.0, -1.0, 2.5]) for (const s of [-1, 1]) { zyl(0.45, 0.45, 0.28, INK, x, 0.45, s * 0.95, 32).rotation.x = Math.PI / 2; innen(zyl(0.22, 0.22, 0.3, STAHL, x, 0.45, s * 0.95, 24)).rotation.x = Math.PI / 2; }
    for (const s of [-1, 1]) innen(kiste(0.05, 0.14, 0.28, new THREE.MeshBasicMaterial({ color: '#ff4a3d' }), -2.95, 0.88, s * 0.9));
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
  const lampe = new THREE.SpotLight('#ffe9a8', 0, 9, 0.24, 0.45, 0.6); szene.add(lampe, lampe.target);
  const ARM = { x: -90, y: -140, w: 180, h: 1160 };
  const eins = figur(1.72), leute = Array.from({ length: 5 }, () => figur(1.72)), sitzer = Array.from({ length: 6 }, () => figur(1.72)), fuesse = figur(0.5, { x: -200, y: -180, w: 400, h: 220 }), zzz = figur(0.5, { x: -120, y: -240, w: 280, h: 320 });
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.traverse((c) => { c.castShadow = false; }); return m; };
  const armL = vorKam(figur(0.5, ARM)), armR = vorKam(figur(0.5, ARM)); for (const m of [armL, armR]) { m.material.depthTest = false; m.renderOrder = 5; }
  const geld = vorKam(figur(0.5, { x: -110, y: -110, w: 220, h: 200 })); geld.material.depthTest = false; geld.renderOrder = 4;
  const hammer = vorKam(gruppe(() => { zyl(0.014, 0.017, 0.34, holz('#d9a35f'), 0, 0.1, 0, 16); kiste(0.15, 0.055, 0.055, STAHL, -0.01, 0.27, 0, 0, 0.012); kiste(0.03, 0.066, 0.066, '#3c3950', -0.09, 0.27, 0, 0, 0.01); }));
  const HAUTDU = new THREE.MeshBasicMaterial({ color: '#b97a52', toneMapped: false }); let halter;
  const hand = gruppe(() => {
    kiste(0.15, 0.306, 0.014, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.012); innen(flaeche(0.138, 0.286, new THREE.MeshBasicMaterial({ map: handyTex, toneMapped: false, color: '#dcdcdc' }), 0, 0, 0.008));
    halter = figur(0.5, ARM); halter.castShadow = false; halter.position.set(0.012, -0.1, -0.03); halter.rotation.z = 0.12; halter.scale.setScalar(0.95);
    [0, 0.0022].forEach((d) => { const f = innen(netz(new THREE.CapsuleGeometry(0.021 + d, 0.05, 8, 18), d ? kontur() : HAUTDU)); f.position.set(-0.058, -0.128, -0.03); f.rotation.z = 0.3; }); // Handballen
    [0.05, 0.022, 0.024, 0.02].forEach((l, i) => [0, 0.0022].forEach((d) => { const f = innen(netz(new THREE.CapsuleGeometry((i ? 0.0105 : 0.013) + d, l, 6, 14), d ? kontur() : HAUTDU)); f.position.copy(i ? V(0.069, -0.078 - (i - 1) * 0.023, 0.024) : V(-0.071, -0.112, 0.026)); f.rotation.z = i ? Math.PI / 2 : -0.35; }));
  }, szene);
  const legP = schar(kasten(palette()), 60), legG = schar(kasten(GESTELL), 14), legK = schar(kasten(POLSTER), 14);
  const NOTE = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: tex(400, 200, (g, w, h) => { g.fillStyle = INK; g.fillRect(0, 0, w, h); g.fillStyle = '#7cc48a'; g.fillRect(10, 10, w - 20, h - 20); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(28, 28, w - 56, h - 56); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 62, 0, 7); g.fill(); text(g, '€', w / 2, 142, 118, '#1f7d42'); }), side: THREE.DoubleSide }), 40); NOTE.frustumCulled = false; szene.add(NOTE);
  const noten = (L) => { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); NOTE.count = L.length; L.forEach(({ p, r, s = 1 }, i) => NOTE.setMatrixAt(i, M.compose(p, q.setFromEuler(e.set(...r)), V(s, s, s)))); NOTE.instanceMatrix.needsUpdate = true; };
  const lkw = laster(); lkw.traverse((c) => { c.receiveShadow = false; });
  const fremdBett = gruppe(() => einzeln(kasten(BETTG)));
  const kegel = innen(netz(new THREE.CylinderGeometry(0.03, 0.5, 1, 40, 1, true).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))); kegel.receiveShadow = false;
  const schein = innen(flaeche(1, 1, new THREE.MeshBasicMaterial({ map: weich, color: '#fff2b8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0, 0)); schein.renderOrder = 6;
  const klemm = gruppe(() => { const q = tafel(0.34, 0.44, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); text(g, 'VERMIETET', w * 0.5, 120, 60, INK); text(g, '44', w * 0.5, 262, 150, INK); g.fillStyle = INK; g.fillRect(40, 296, w - 80, 6); text(g, 'WIEDER DA', w * 0.5, 376, 60, INK); text(g, '40', w * 0.5, 530, 150, ROT); g.strokeStyle = ROT; g.lineWidth = 14; g.beginPath(); g.ellipse(w * 0.5, 480, 130, 84, -0.06, 0, 7); g.stroke(); }, 0.018); q.position.y = 0.01; kiste(0.38, 0.52, 0.014, holz('#a9683a'), 0, 0.01, -0.012, 0, 0.01); kiste(0.14, 0.05, 0.03, STAHL, 0, 0.26, 0.014, 0, 0.01); }, szene);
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
        if (wisch == 0.0) c = texture2D(tDiffuse, vUv) * 24.0; else for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, vUv + vec2(o, 0.0)); }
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
  const S = (i) => SZ[i].start, W = (i, wort, n) => wt(i, wort, n) - 0.05; // Schnitt kurz vor dem Wort
  const E = (ab, set, cv, cb, lv, lb, fov, o = {}) => ({ ab, set, cv, cb, lv, lb, fov, fok: lb, wisch: 0, ...o });
  const [ga, ca, na, ho, sr, sc] = ['garage', 'cafe', 'nacht', 'hof', 'strasse', 'schlaf'].map((o) => (x, y, z) => P(o, x, y, z));
  const SOFA = [{ p: ga(0, 0, 0) }], CS = ca(0, 0, -0.45);
  // Zehn blaue Sofas im Café, zwei davon gestapelt an der Wand
  const ZEHN = [[-0.72, -0.75, 0.12], [0.72, -0.75, -0.12], [-0.05, -1.75, 0], [1.35, -1.75, -0.1], [-1.25, -1.9, 0.1], [-2.1, 0.1, 0.8], [2.1, 0.2, -0.8], [2.4, -1.4, -0.5], [-2.2, -0.6, 0.9], [2.2, -2.3, 0]].map(([x, z, r]) => ({ p: ca(x, 0, z), r: [0, r, 0] }));
  const FUENF = [-0.46, -0.23, 0, 0.23, 0.46].map((x, i) => [`s${i}`, ca(x, 0, [0.0, 0.08, 0.16, 0.08, 0.0][i])]);
  const auf = (i, n, dx = 0) => [n, ZEHN[i].p.clone().add(V(dx, 0, 0.48))];
  const GAESTE = [auf(0, 's0', -0.2), auf(0, 's3', 0.22), auf(1, 's1', 0.2), auf(1, 's2', -0.22), auf(2, 's4', 0)], SCHAUT = GAESTE.map(([n, p]) => [n.replace('s', 'o'), p]);
  const STEHT = [[5, ca(-0.75, 0, -1.7)], [7, ca(0.95, 0, -1.8)], [6, ca(0.15, 0, -2.3)]];
  const LEHNT = { p: ga(0.62, 0.42, -0.72), r: [Math.PI / 2 - 0.12, 0, Math.PI / 2] }; // Palette lehnt hochkant
  const haelt = (p, y = 0.98) => ({ p: p.clone().add(V(0, y, 0.09)), r: [Math.PI / 2, 0, 0], s: 0.7 });
  const VORRAT = (n) => Array.from({ length: n }, (_, i) => ({ p: ga(1.15, (i % 12) * PH, -1.1 - Math.floor(i / 12) * 0.9), r: [0, Math.sin(i * 7) * 0.05, 0] }));
  const STAPEL = [[-0.62, -1.62, 10], [0.62, -1.62, 10], [-0.62, -2.5, 12], [0.62, -2.5, 12]].flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => ({ p: ho(x + Math.sin(i * 5 + x) * 0.02, i * PH, z), r: [0, Math.sin(i * 3.7 + x * 4) * 0.04, 0] })));
  const HOFST = (n) => Array.from({ length: n }, (_, i) => ({ p: na(2.45, i * PH, -0.75), r: [0, Math.sin(i * 5) * 0.05, 0] }));
  const T = { hau: [0.72, wt(0, 'baust') + 0.14, wt(0, 'Sofas') + 0.12], kissen: W(1, 'Sofa') + 0.12, plumps: S(3) + 0.16, tor: S(8) + 0.12, werfen: W(9, 'Vier', 1), parkt: wt(11, 'Laster') + 0.1, stempel: wt(13, 'gehören') - 0.05, schwenk: wt(14, 'hinter') - 0.05, zurueck: wt(15, 'Geld') - 0.05, zeigt: wt(17, 'zeigt') - 0.02, tuer: wt(18, 'steht') - 0.1, kippt: wt(19, 'gefunden') + 0.42 };
  const EIN = [
    // Hook: Er schleppt an, du haust den letzten Nagel rein
    E(0, 'garage', ga(0.12, 1.85, 3.1), ga(0.08, 1.8, 2.85), ga(0.08, 1.12, -0.2), ga(0.08, 1.12, -0.2), 50, { sofa: SOFA, preis: 1, k: 'k_schleppt', kV: ga(0.75, 0, -1.8), kP: ga(0.3, 0, -0.75), traegt: 1, laeuft: 1, ham: 1 }),
    E(W(0, 'Du'), 'garage', ga(-0.12, 1.55, 2.4), ga(-0.08, 1.48, 2.15), ga(0, 0.86, 0), ga(0, 0.88, 0), 48, { sofa: SOFA, preis: 1, ham: 1 }),

    E(S(1), 'garage', ga(-0.15, 1.2, 2.35), ga(-0.08, 1.1, 2.05), ga(0, 0.72, 0), ga(0, 0.72, 0), 46, { pal: [{ p: ga(0, 0.42, 0), r: [Math.PI / 2 - 0.1, 0, 0], faellt: 1 }], null0: 1 }),
    E(W(1, 'Sofa'), 'garage', ga(0.15, 1.5, 2.3), ga(0.08, 1.4, 2.0), ga(0, 0.76, 0), ga(0, 0.76, 0), 46, { sofa: SOFA, polstert: 1, preis: 1 }),

    E(S(2), 'garage', ga(0.02, 1.52, 1.35), ga(0.0, 1.5, 1.15), ga(0.02, 1.32, -0.6), ga(0.02, 1.32, -0.6), 48, { k: 'k_schleppt2', kP: ga(0.05, 0, -0.65), traegt: 1, finger: 1 }),
    E(W(2, 'Gefunden'), 'garage', ga(0.05, 1.56, 2.0), ga(0.04, 1.55, 1.75), ga(0.0, 1.3, -0.6), ga(0.0, 1.32, -0.6), 48, { k: 'k_zuckt', kP: ga(0, 0, -0.62), pal: [LEHNT] }),

    E(S(3), 'garage', ga(0.1, 1.55, 2.6), ga(0.06, 1.48, 2.3), ga(0, 0.92, 0), ga(0, 0.92, 0), 48, { sofa: SOFA, sitzt: [['r_sitzt', ga(0, 0, 0.47)]], plumpst: T.plumps, wisch: 1 }),
    E(W(3, 'Für'), 'garage', ga(0.02, 1.55, 1.7), ga(0, 1.52, 1.45), ga(0, 1.3, -0.2), ga(0, 1.3, -0.2), 48, { k: 'r_gibt', kP: ga(-0.12, 0, 0.0), sofa: [{ p: ga(0, 0, -0.75) }], gibt: 'geld' }),

    E(S(4), 'cafe', ca(0.1, 1.6, 2.75), ca(0.06, 1.52, 2.4), ca(0, 0.98, -0.3), ca(0, 0.98, -0.3), 50, { sofa: [{ p: CS }], sitzt: FUENF, draengelt: 1, stuehle: 1, leut: [[5, ca(-0.66, 0, -1.5)], [7, ca(0.7, 0, -1.6)]], wisch: 1 }),
    E(W(4, 'Gäste'), 'cafe', ca(0.05, 1.45, 2.05), ca(0.03, 1.4, 1.75), ca(0, 1.02, -0.3), ca(0, 1.02, -0.3), 48, { sofa: [{ p: CS }], sitzt: [['schlaf', ca(0, 0, 0.1)], ['s1', ca(-0.37, 0, 0.0)], ['s3', ca(0.37, 0, 0.0)]], draengelt: 1, zzz: ca(0.13, 1.33, 0.12), leut: [[6, ca(-0.6, 0, -1.5)], [5, ca(0.62, 0, -1.6)]] }),

    E(S(5), 'garage', ga(0.1, 1.5, 1.25), ga(0.06, 1.42, 1.05), ga(0.02, 1.1, 0), ga(0.02, 1.1, 0), 44, { handy: 1, hp: ga(0.07, 1.13, 0.42), pal: [{ p: ga(-0.1, 0.42, -0.9), r: [Math.PI / 2 - 0.1, 0, 0] }], wisch: 1 }),
    E(W(5, 'Ich'), 'cafe', ca(0.0, 1.56, 1.35), ca(0, 1.55, 1.05), ca(0.02, 1.38, -0.4), ca(0.02, 1.39, -0.4), 50, { k: 'r_ruft', kP: ca(0.05, 0, -0.35), sofa: [{ p: ca(0, 0, -1.5) }], sitzt: [['s2', ca(-0.42, 0, -1.02)], ['s0', ca(0.42, 0, -1.02)]], leut: [[6, ca(-0.62, 0, -1.9)], [7, ca(0.62, 0, -1.9)]], ruettelt: W(5, 'zehn') }),
    E(S(6), 'garage', ga(0.1, 1.5, 1.95), ga(0.06, 1.46, 1.7), ga(0.03, 1.24, -0.4), ga(0.03, 1.26, -0.4), 50, { k: 'k_jubel', kP: ga(0.03, 0, -0.55), huepft: 1, regen: 1, pal: [LEHNT] }),

    // Nacht: nur Zaun und Mond, nie das Ziel
    E(S(7), 'nacht', na(-1.15, 1.5, 2.1), na(-1.2, 1.46, 1.8), na(-1.22, 1.2, -0.6), na(-1.22, 1.22, -0.6), 50, { k: 'k_psst', kP: na(-1.5, 0, -0.5), licht: 1, karre: 1, wisch: 1 }),
    E(W(7, 'Mit'), 'nacht', na(-1.75, 1.5, 2.35), na(-1.7, 1.48, 2.2), na(-1.62, 1.1, -0.6), na(-1.6, 1.1, -0.6), 50, { k: 'k_nacht', kV: na(-1.95, 0, -0.5), kP: na(-0.45, 0, -0.5), gerade: 1, laeuft: 1, licht: 1, karre: 1 }),

    E(S(8), 'hof', ho(0.05, 1.6, 3.6), ho(0.02, 1.55, 2.7), ho(0, 1.15, -1), ho(0, 1.2, -1), 50, { pal: STAPEL, tor: 1, k: 'k_schlaf', liegt: ho(0.78, 1.69, -1.4), wisch: 1 }),
    E(W(8, 'Alle'), 'hof', ho(-0.5, 1.95, 1.15), ho(-0.45, 1.92, 0.85), ho(-0.4, 1.55, -1.5), ho(-0.38, 1.55, -1.5), 46, { pal: STAPEL, offen: 1, k: 'k_schlaf', liegt: ho(0.78, 1.69, -1.4), zzz: ho(-0.66, 1.93, -1.3) }),
    E(S(9), 'garage', ga(0.1, 1.6, 2.7), ga(0.06, 1.56, 2.5), ga(0.02, 0.9, 0), ga(0.02, 0.9, 0), 48, { fliessband: 1, ham: 1, vorrat: 24, k: 'k_schleppt', kP: ga(0.25, 0, -0.95), traegt: 1, laeuft: 1, wisch: 1 }),
    E(T.werfen, 'schlaf', sc(0.0, 2.1, 1.5), sc(0.02, 1.38, 1.35), sc(0.0, 0.3, -0.4), sc(0.0, 0.62, -0.8), 58, { bett: 1, plumpsBett: 1 }),

    E(S(10), 'cafe', ca(0.05, 1.58, 1.75), ca(0.02, 1.55, 1.45), ca(0.0, 1.25, -0.4), ca(0, 1.27, -0.4), 52, { k: 'r_gibt', kP: ca(-0.1, 0, 0), gibt: 'geld5', sofa: ZEHN, sitzt: GAESTE, leut: STEHT.slice(0, 2), wisch: 1 }),
    E(S(11), 'cafe', ca(0.15, 1.62, 1.6), ca(0.2, 1.6, 1.1), ca(0.25, 1.05, -2.9), ca(0.25, 1.05, -2.9), 52, { sofa: ZEHN, sitzt: GAESTE, parkt: 1 }),
    E(S(12), 'cafe', ca(0.08, 1.5, 2.15), ca(0.08, 1.5, 2.15), ca(0.08, 1.12, -0.6), ca(0.08, 1.12, -0.6), 50, { still: 1, k: 'f_zeigt', kP: ca(-0.33, 0, 0.0), sofa: [{ p: ca(0.5, 0, -0.95), r: [0, -0.1, 0] }, ZEHN[4], ZEHN[2]], sitzt: [['o2', ca(0.4, 0, -0.42)], ['o1', ca(0.74, 0, -0.5)], ['o4', ZEHN[2].p.clone().add(V(0.1, 0, 0.48))]], steht: 1 }),

    E(S(13), 'cafe', ca(0.12, 1.6, 2.75), ca(0.12, 1.55, 2.55), ca(0.12, 0.98, -0.3), ca(0.12, 0.98, -0.3), 52, { wagen: 1, k: 'f_zieht', kP: ca(0.75, 0, -0.1), laeuft: 1, sofa: [], steht: 1, leut: STEHT, wisch: 1 }),
    E(W(13, 'Mietpaletten') + 0.35, 'cafe', ca(-0.15, 1.15, 2.1), ca(-0.05, 1.05, 1.8), ca(0, 0.62, -0.5), ca(0, 0.62, -0.5), 48, { stempel: 1, sofa: [{ p: ca(0, 0, -0.3) }, { p: ca(-0.85, 0, -1.5) }, { p: ca(0.75, 0, -1.55) }], steht: 1 }),

    // Auflösung: derselbe Zaun, diesmal geht der Lichtkegel weiter
    E(S(14), 'nacht', na(-0.5, 1.5, 2.25), na(1.4, 1.5, 2.25), na(-0.45, 1.12, -0.6), na(1.45, 1.12, -0.6), 50, { k: 'k_nacht', kV: na(-0.9, 0, -0.1), kP: na(1.0, 0, -0.1), gerade: 1, laeuft: 1, licht: 1, karre: 1, pal: HOFST(8), wisch: 1 }),
    E(T.schwenk, 'nacht', na(1.98, 1.5, 2.45), na(1.98, 1.52, 2.25), na(1.98, 1.12, -0.9), na(1.98, 1.55, -0.9), 50, { k: 'k_nacht', kP: na(1.45, 0, -0.1), licht: 2, pal: HOFST(8) }),
    E(S(15), 'cafe', ca(0.02, 1.56, 1.45), ca(0, 1.54, 1.2), ca(0, 1.3, -0.4), ca(0, 1.3, -0.4), 50, { k: 'r_will', kP: ca(-0.1, 0, -0.05), zurueck: 1, sofa: [], steht: 1, leut: STEHT, wisch: 1 }),

    E(S(16), 'cafe', ca(0.05, 1.52, 1.55), ca(0.03, 1.48, 1.2), ca(0, 1.32, -0.4), ca(0, 1.32, -0.4), 48, { k: 'f_klemm', kP: ca(0, 0, -0.3), klemm: 1, steht: 1, leut: [[5, ca(-0.6, 0, -1.6)], [7, ca(0.65, 0, -1.6)]] }),
    E(S(17), 'cafe', ca(0, 1.5, 1.2), ca(0, 1.5, 1.2), ca(0, 1.3, -0.4), ca(0, 1.3, -0.4), 50, { still: 1, k: 'k_unschuld', kP: ca(0, 0, -0.3), zeigtDich: 1, steht: 1, leut: [[6, ca(-0.62, 0, -1.7)], [5, ca(0.66, 0, -1.6)]] }),

    E(S(18), 'schlaf', sc(0.05, 1.38, 1.7), sc(0.08, 1.34, 1.5), sc(0.15, 0.92, -1.2), sc(0.18, 0.95, -1.2), 54, { bett: 1, tuer: 1, k: 'f_lampe', kV: sc(0.45, 0, -3.3), kP: sc(0.3, 0, -1.75), laeuftAb: T.tuer, nacht: 1, wisch: 1 }),
    E(S(19), 'schlaf', sc(0.08, 1.34, 1.35), sc(0.08, 1.34, 1.35), sc(0.2, 1.02, -1.2), sc(0.2, 1.02, -1.2), 50, { still: 1, bett: 1, tuer: 2, k: 'f_lampe', kP: sc(0.3, 0, -1.6), nacht: 1, kippt: 1 }),

    E(S(20) - 0.4, 'strasse', sr(0.08, 1.62, 2.5), sr(0.05, 1.58, 2.2), sr(0.05, 1.25, -1), sr(0.05, 1.25, -1), 50, { faehrt: 1, k: 'k_winkt', kP: sr(0.32, 0, -0.35), hebt: wt(20, 'immer') - 0.1, wisch: 1 }),
  ].sort((a, b) => a.ab - b.ab);

  const STOSS = [...T.hau.map((h) => [h, 0.012]), [T.kissen + 0.2, 0.012], [T.plumps + 0.2, 0.02], [T.parkt, 0.025], [T.werfen + 0.3, 0.03], ...[0, 0.2, 0.4].map((d) => [T.stempel + d, 0.014]), [T.kippt, 0.03]];
  const amKopf = (m, x, y, z, gr, dreh = 0) => { m.visible = true; m.position.set(x, y, z); m.rotation.set(0, 0, dreh); m.scale.set(gr, Math.abs(gr), 1); };
  // Hammerwinkel: ausholen, zuschlagen, kurz nachfedern
  const hieb = (t, Z) => { let w = 0.55; for (const h of Z) { const d = t - h; if (d > -0.34 && d < 0) { const q = (d + 0.34) / 0.34; w = q < 0.6 ? 0.55 - raus(q / 0.6) * 0.95 : -0.4 + ((q - 0.6) / 0.4) ** 2 * 1.35; } else if (d >= 0 && d < 0.35) w = 0.95 - raus(d / 0.35) * 0.4 + Math.sin(d * 40) * 0.05 * Math.exp(-d * 14); } return w; };
  const welt = (v) => v.applyMatrix4(cam.matrixWorld);

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt, dt = t - a0, dauer = Math.max(0.3, a1 - a0), { set } = s;
    const draussenNacht = set === 'nacht', nacht = draussenNacht || !!s.nacht;
    for (const [n, g] of Object.entries(SETS)) g.visible = n === set;
    const k = s.gerade ? clamp(dt / dauer) : raus(dt / dauer * 1.05);
    cam.position.copy(s.cv).lerp(s.cb, k); const blick = s.lv.clone().lerp(s.lb, s.licht === 2 ? raus((dt - 0.1) / 0.6) : k);
    if (s.plumpsBett) { const q = clamp(dt / 0.3); cam.position.copy(s.cv).lerp(s.cb, q * q); cam.position.y += dt > 0.3 ? Math.abs(Math.sin((dt - 0.3) * 13)) * 0.09 * Math.exp(-(dt - 0.3) * 4) : 0; blick.copy(s.lv).lerp(s.lb, q); }
    const kipp = s.kippt ? raus((t - T.kippt) / 0.5) : 0; if (kipp) { blick.y += kipp * 0.55; cam.position.y -= kipp * 0.12; }
    let w = 0; const nahF = Math.min(1, cam.position.distanceTo(blick));
    if (s.wisch) { const q = clamp(dt / 0.2); blick.add(V(-(1 - raus(q)) * 0.5 * nahF, 0, 0)); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    if (!s.still) cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF, 0));
    for (const [b, a] of STOSS) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * a * nahF * (1 - (t - b) / 0.3), Math.cos(t * 77) * a * nahF * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); if (kipp) cam.rotateZ(kipp * 0.12); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    bokeh.uniforms.focus.value = cam.position.distanceTo(s.hp ?? s.fok); bokeh.uniforms.aperture.value = s.gibt || s.finger || s.zurueck || s.ham ? 0 : s.handy ? 0.004 : 0.0005;
    const steht = s.steht || s.parkt ? (s.parkt ? raus(dt / (T.parkt - a0)) : 1) : 0; // der Laster nimmt dem Café Licht
    hemi.intensity = nacht ? 0.55 : 1.05 - steht * 0.12; hemi.color.set(nacht ? '#a9b6ff' : '#fff8ec'); sonne.intensity = nacht ? 0.5 : 1.9 - steht * 0.35; sonne.color.set(nacht ? '#9fb0ff' : '#fff0d8'); szene.environmentIntensity = nacht ? 0.25 : 0.7;
    const grau = (m) => m.material.color.set(nacht ? '#b4bdec' : '#f2eee8');
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.4)); sonne.target.updateMatrixWorld();
    for (const m of [eins, armL, armR, geld, hammer, hand, lkw, fremdBett, kegel, schein, klemm, fuesse, zzz, ...leute, ...sitzer]) m.visible = false;
    lampe.intensity = 0; punkt.intensity = 0;
    const SOF = [], POL = [], NO = [...(s.pal ?? [])]; // Paletten, Gestelle, Polster

    // Hauptfigur
    let p = null;
    if (s.k) {
      const laufQ = s.laeuftAb ? raus((t - s.laeuftAb) / 0.55) : s.gerade ? clamp(dt / dauer) : raus(dt / dauer);
      p = s.liegt ? s.liegt.clone() : s.kV ? s.kV.clone().lerp(s.kP, laufQ) : s.kP.clone();
      const geht = s.laeuft || (s.laeuftAb && laufQ > 0 && laufQ < 0.98);
      if (s.wagen) p.x += (dt / dauer - 0.35) * 0.55;
      if (geht) p.y += Math.abs(Math.sin(t * 10)) * 0.03; if (s.huepft) p.y += Math.abs(Math.sin(t * 9)) * 0.07;
      const name = s.zeigtDich && t > T.zeigt ? 'k_dich' : s.hebt ? 'k_schleppt' : s.k;
      zeigeFigur(eins, name, p, cam, { zeit: t }); grau(eins);
      if (geht) eins.rotation.z += Math.sin(t * 10) * 0.035;
      if (/^f_/.test(s.k)) eins.scale.multiplyScalar(1.05);
      if (s.ruettelt && t > s.ruettelt) { const q = Math.exp(-(t - s.ruettelt) * 4); eins.position.x += Math.sin(t * 50) * 0.012 * q; eins.scale.multiplyScalar(1 + 0.05 * q); }
      if (s.zeigtDich) { const q = t > T.zeigt ? backOut((t - T.zeigt) / 0.45) : 0; eins.scale.multiplyScalar(1 + q * 0.06); eins.position.z += q * 0.12; }
      if (s.liegt) { eins.rotation.set(0, 0, Math.PI / 2); eins.scale.y = 1; eins.scale.x = 1 + Math.sin(t * 2.4) * 0.05; }
      if (s.traegt) NO.push(haelt(eins.position));
      if (s.hebt) { const q = raus((t - s.hebt) / 0.4); NO.push({ p: p.clone().add(V(0, 0.62 + q * 0.48, 0.1)), r: [Math.PI / 2, 0, Math.sin(t * 4) * 0.02], s: 0.7 }); }
    }

    // Gäste und Leute im Hintergrund
    (s.leut ?? []).forEach(([i, q], j) => { zeigeFigur(leute[j], `g${i}`, q.clone().add(V(Math.sin(t * 0.9 + j * 2) * 0.03, 0, 0)), cam, { zeit: t + j, wippen: 0.012 }); leute[j].material.color.set('#d5dbe0'); });
    const plF = s.plumpst ? clamp((t - s.plumpst) / 0.2) : 1, stauch = s.plumpst && t > s.plumpst + 0.2 ? Math.sin((t - s.plumpst - 0.2) * 22) * 0.12 * Math.exp(-(t - s.plumpst - 0.2) * 7) : 0;
    (s.sitzt ?? []).forEach(([name, q], i) => {
      const o = q.clone(); if (s.plumpst) o.y += (1 - plF * plF) * 0.5;
      if (s.draengelt && name !== 'schlaf') { o.x += Math.sin(t * 9 + i * 1.9) * 0.022; o.y += Math.abs(Math.sin(t * 7 + i * 2.3)) * 0.02; }
      zeigeFigur(sitzer[i], name, o.add(V(0, 0, i * 0.012)), cam, { zeit: t + i * 1.3 }); grau(sitzer[i]); if (s.draengelt) sitzer[i].rotation.z += name === 'schlaf' ? 0.05 + Math.sin(t * 2) * 0.03 : Math.sin(t * 9 + i * 1.9) * 0.05; sitzer[i].scale.y *= 1 - stauch;
    });
    if (s.wagen) { const o = p.clone().add(V(-1.02, 0, 0.0)); o.y = 0; D.wagen.position.set(o.x - OX.cafe, 0, o.z); SOF.push({ p: o.clone().add(V(0, 0.13, 0)) }); POL.push(SOF.at(-1)); zeigeFigur(sitzer[0], 'schlaf', o.clone().add(V(0, 0.13 + Math.abs(Math.sin(t * 10)) * 0.012, 0.49)), cam, { zeit: t }); grau(sitzer[0]); sitzer[0].rotation.z += Math.sin(t * 5) * 0.04; }
    if (s.zzz || s.wagen) { const o = s.zzz ?? SOF.at(-1).p.clone().add(V(0.12, 1.3, 0.52)); zzz.visible = true; zeigeFigur(zzz, 'zzz', o.clone().add(V(Math.sin(t * 2) * 0.02, ((t * 0.5) % 1) * 0.06, 0)), cam, { zeit: t }); zzz.scale.multiplyScalar(1.1); grau(zzz); }

    // Sofas
    (s.sofa ?? []).forEach((f, i) => { SOF.push({ ...f, s: [1, 1 - stauch * 0.35, 1] }); if (!s.polstert) POL.push(SOF.at(-1)); else { const q = clamp((t - T.kissen) / 0.2), f2 = t - T.kissen - 0.2; if (t > T.kissen - 0.15) POL.push({ p: f.p.clone().add(V(0, (1 - q * q) * 1.0 + (f2 > 0 ? Math.abs(Math.sin(f2 * 16)) * 0.05 * Math.exp(-f2 * 7) : 0), 0)), r: [(1 - q) * 0.4, 0, (1 - q) * 0.3] }); } });
    if (s.fliessband) { const TAKT = 0.4, ph = (dt / TAKT) % 1, x = ph < 0.28 ? (1 - raus(ph / 0.28)) * 1.5 : ph > 0.8 ? -(((ph - 0.8) / 0.2) ** 2) * 1.5 : 0; SOF.push({ p: ga(x, 0, 0) }); POL.push({ p: ga(x, ph < 0.28 ? 0 : Math.abs(Math.sin((ph - 0.28) * 12)) * 0.03, 0) }); }
    if (s.vorrat) NO.push(...VORRAT(Math.max(4, s.vorrat - Math.floor(dt / dauer * 18))));
    legG(SOF); legK(POL);
    legP(NO.map((f) => (f.faellt ? { ...f, p: f.p.clone().add(V(0, (1 - clamp(dt / 0.16) ** 2) * 0.4, 0)), r: [f.r[0], 0, (1 - clamp(dt / 0.16)) * 0.15] } : f)));

    // Geldregen und Geld, das zurückfliegt
    noten(s.regen ? Array.from({ length: 26 }, (_, i) => ({ p: ga((i % 2 ? 1 : -1) * (0.18 + Math.abs(Math.sin(i * 2.1)) * 0.6), 2.4 - ((t * 1.1 + i * 0.31) % 1.9), -0.3 + Math.cos(i * 1.7) * 0.5), r: [t * 3 + i, t * 2 + i * 2, i] })) : s.zurueck && t > T.zurueck ? Array.from({ length: 11 }, (_, i) => { const q = clamp((t - T.zurueck - i * 0.05) / 0.35); return { p: welt(V(0.1, -0.22, -0.6)).lerp(p.clone().add(V(0.13, 0.72, 0.16)), q).add(V(0, Math.sin(q * Math.PI) * 0.16, 0)), r: [q * 5 + i, q * 4, i], s: q > 0 && q < 1 ? 0.75 : 0.001 }; }) : []);
    if (s.gibt) { // Rosi reicht das Geld herüber, deine Hand nimmt es
      const q = raus((dt - 0.12) / 0.32), zi = V(0.085, -0.19, -0.7), von = p.clone().add(V(0.13, 0.72, 0.12)).applyMatrix4(cam.matrixWorldInverse);
      zeigeBild(geld, s.gibt); grau(geld); geld.position.copy(von).lerp(zi, q); geld.rotation.set(0, 0, -0.1 + Math.sin(t * 8) * 0.05); geld.scale.setScalar(1.25 - q * 0.55);
      zeigeBild(armR, 'arm'); grau(armR); const da = raus(dt / 0.22); amKopf(armR, 0.1, -0.235 - (1 - da) * 0.25, -0.68, -0.42, 0.22);
    }
    if (s.zurueck) { const q = clamp((t - T.zurueck) / 0.5), da = raus(dt / 0.25); zeigeBild(armR, 'arm'); grau(armR); if (q < 1) { zeigeBild(geld, 'geld5'); grau(geld); geld.position.set(0.085, -0.19 - (1 - da) * 0.2, -0.7); geld.rotation.set(0, 0, -0.1 + Math.sin(t * 30) * 0.05 * (q > 0)); geld.scale.setScalar(0.7 * (1 - q * 0.8)); } amKopf(armR, 0.1, -0.235 - (1 - da) * 0.25, -0.68, -0.42, 0.22 + Math.sin(t * 25) * 0.03 * (q > 0 && q < 1)); }
    if (s.finger) { const q = raus(dt / 0.25), st = Math.sin(clamp((dt - 0.25) / 0.7) * Math.PI * 3) * 0.02; zeigeBild(armR, 'finger'); grau(armR); amKopf(armR, 0.12 - st * 0.5, -0.24 - (1 - q) * 0.25 + st, -0.7, 0.5, 0.42); }
    if (s.ham) {
      const w2 = s.fliessband ? hieb(t, Array.from({ length: 9 }, (_, i) => a0 + 0.4 * i + 0.24)) : hieb(t, T.hau);
      hammer.visible = true; hammer.position.set(0.14, -0.27, -0.78); hammer.rotation.set(0, 0, w2); zeigeBild(armR, 'arm'); grau(armR); amKopf(armR, 0.14, -0.275, -0.78, -0.46, 0.12 + w2 * 0.25);
      zeigeBild(armL, 'arm'); grau(armL); amKopf(armL, -0.17, -0.3, -0.78, 0.46, -0.3);
    }

    // Café
    if (set === 'cafe') { D.stuehle.visible = !!s.stuehle; D.wagen.visible = !!s.wagen; D.stempel.forEach((m, i) => { const q = (t - T.stempel - (i % 3) * 0.2) / 0.16; m.visible = !!s.stempel && q > 0; if (m.visible) { const [x, z] = [[0, -0.3], [-0.85, -1.5], [0.75, -1.55]][i % 3]; m.position.copy(V(x, i < 3 ? 0.145 : 0.99, z + (i < 3 ? 0.425 : -0.19))); m.rotation.set(i < 3 ? 0 : -0.1, 0, i % 2 ? 0.07 : -0.06); m.scale.setScalar(1.9 - Math.min(1, q) * 0.9); } }); }
    if (set === 'cafe' && steht) { lkw.visible = true; lkw.position.copy(ca(0.9 - (1 - steht) * 9, -0.1, -4.7)); lkw.rotation.set(0, 0, s.parkt && t > T.parkt ? Math.sin((t - T.parkt) * 14) * 0.012 * Math.exp(-(t - T.parkt) * 5) : 0); }
    if (s.klemm) { klemm.visible = true; klemm.position.copy(p).add(V(0.0, 1.06, 0.2)); klemm.rotation.set(-0.12, 0, 0.03 + Math.sin(t * 3) * 0.015); klemm.scale.setScalar(1.0); }

    // Garage und Einfahrt
    if (set === 'garage') { D.preis.visible = !!s.preis && !(s.polstert && t < T.kissen + 0.3); D.preis.position.copy(ga(0.0, 0.33, 0.47)); D.preis.rotation.z = Math.sin(t * 6) * 0.09; D.null.visible = !!s.null0 && dt > 0.1; D.null.position.copy(ga(0.02, 0.62, 0.13)); D.null.rotation.set(-0.1, 0, -0.06); D.null.scale.setScalar(1.15 * backOut((dt - 0.1) / 0.22)); }
    if (set === 'nacht') D.hofSchild.visible = s.licht === 2; // vorher nie zu sehen
    if (set === 'hof') D.tor.position.y = s.offen ? 2.32 : raus((t - T.tor) / 0.55) * 2.32;

    // Licht der Taschenlampe
    if (s.licht && p) {
      D.karre.visible = !!s.karre; D.karre.position.copy(na(0, 0, 0)).setX(p.x - 0.36).sub(V(OX.nacht, 0, 0)).setZ(p.z + 0.02); D.karre.rotation.z = 0.12;
      const von = p.clone().add(V(0.78, 0.92, 0.06)), hoch = s.licht === 2 ? raus((t - T.schwenk) / 0.5) : 0, ziel = s.licht === 2 ? na(2.3, 0.7 + hoch * 1.42, -1.1) : von.clone().add(V(1.0, -0.5 + Math.sin(t * 5) * 0.12, -0.65));
      lampe.position.copy(von).add(V(0, 0, 0.75)); lampe.target.position.copy(ziel); lampe.target.updateMatrixWorld(); lampe.intensity = s.licht === 2 ? 6 : 20; lampe.angle = s.licht === 2 ? 0.42 : 0.3;
      kegel.visible = true; kegel.position.copy(von); const v = ziel.clone().sub(von), l = v.length(); kegel.scale.set(0.9, l, 0.9); kegel.quaternion.setFromUnitVectors(V(0, -1, 0), v.normalize());
    } else if (set === 'nacht') D.karre.visible = false;

    // Bett und Straße
    if (set === 'schlaf') {
      D.tuer.rotation.y = s.tuer === 2 ? -1.75 : s.tuer ? -raus((t - T.tuer) / 0.35) * 1.75 : 0; const federt = s.plumpsBett && dt > 0.3 ? Math.sin((dt - 0.3) * 13) * 0.03 * Math.exp(-(dt - 0.3) * 4) : 0;
      D.bett.rotation.x = kipp * 0.42; D.bett.position.y = federt * 0.4; D.bett.updateMatrixWorld(true);
      const f = D.bett.localToWorld(V(0, 0.44, -1.05)); f.y += federt; zeigeFigur(fuesse, 'fuesse', f, cam, {}); fuesse.scale.multiplyScalar(2.2); fuesse.rotation.z += Math.sin(t * (nacht ? 3 : 8)) * (nacht ? 0.02 : 0.07); grau(fuesse);
      if (s.k && t > (s.laeuftAb ?? 0)) { const o = p.clone().add(V(0.6, 0.68, 0.08)); schein.visible = true; schein.position.copy(o); schein.quaternion.copy(cam.quaternion); schein.scale.setScalar(0.75 + Math.sin(t * 3) * 0.05); punkt.color.set('#ffe9a8'); punkt.intensity = 3; punkt.position.copy(o).add(V(0, 0.1, 0.5)); }
      eins.visible = eins.visible && t > (s.laeuftAb ?? 0);
    }
    if (s.faehrt) { const z = -5.4 - dt * 1.5; lkw.visible = fremdBett.visible = true; lkw.position.copy(sr(-0.62, 0, z)); lkw.rotation.set(0, Math.PI / 2, Math.sin(t * 9) * 0.004); fremdBett.position.copy(sr(-0.62, 0.95 + Math.abs(Math.sin(t * 9)) * 0.03, z + 1.8)); zeigeFigur(fuesse, 'fuesse', sr(-0.62, 1.42 + Math.abs(Math.sin(t * 9)) * 0.03, z + 3.0), cam, {}); fuesse.scale.multiplyScalar(2.1); fuesse.rotation.z += Math.sin(t * 7) * 0.08; grau(fuesse); }

    // Handy in deiner Hand
    hand.visible = !!s.handy;
    if (s.handy) { const st = Math.sin(t * 6) > -0.2 ? 1 : 0; hand.position.copy(s.hp); hand.lookAt(cam.position); hand.rotateX(-0.05); hand.rotateZ(0.02 + Math.sin(t * 60) * 0.025 * st); zeigeBild(halter, 'arm'); grau(halter); HAUTDU.color.set('#b97a52').multiply(halter.material.color); }
    comp.render();
  }

  const zustand = { t: 0 };
  addEventListener('load', () => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); }); // Bilder in den Texturen brauchen die geladenen Sprites
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
