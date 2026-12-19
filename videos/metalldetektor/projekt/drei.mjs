// 3D-Szene Folge 15 (Metalldetektor): Badesee bei Nacht, Strand mit Steg, Rettungsturm und Kiosk,
// Rückblende am Tag (Handtücher), Fundbüro als eigenes Set bei x=40. Basis: videos/brunnen/drei.mjs.
// Alles ist eine reine Funktion der Zeit t (zeichne(t)).
// Bildregeln (nach Runde 1): Figur nie näher als 1,2 m, Kopf immer ganz im Bild, Kamera etwa auf Augenhöhe;
// in Detektor-Sicht (POV) ist der Kumpel nicht im Bild; Lampenlicht wird bei Nahaufnahmen gedimmt.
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
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => { const c = 2.2; x = clamp(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let saat = 15;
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
// Sand: feines Korn, leichte Windrippel, kaum Flecken
const sandTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c9b48f'; g.fillRect(0, 0, w, h);
  rausch(g, w, h, 90000, () => { const v = 150 + zufall() * 80; return `rgba(${v},${v * 0.9},${v * 0.74},0.45)`; }, 1.5);
  rausch(g, w, h, 6000, () => `rgba(70,55,35,${0.15 + zufall() * 0.2})`, 1.2);
  g.strokeStyle = 'rgba(90,70,45,0.07)'; g.lineWidth = 3;
  for (let y = 0; y < h; y += 22) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.02 + y) * 5); g.stroke(); }
}, [55, 55]);
const himmelNacht = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03050c'); gr.addColorStop(0.4, '#0b1430'); gr.addColorStop(0.5, '#2a3a6a'); gr.addColorStop(0.56, '#141c38'); gr.addColorStop(1, '#0b1020'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const himmelTag = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d86d6'); gr.addColorStop(0.45, '#8cc4ef'); gr.addColorStop(0.5, '#d9eefa'); gr.addColorStop(1, '#c9b48a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const funkelTex = tex(128, 128, (g) => { g.translate(64, 64); for (const [l, b] of [[62, 5], [30, 3]]) for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4 * (k ? 2 : 1)); const gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-l, -b / 2, l * 2, b); } });
const streifen = (a, b, n = 8) => tex(128, 256, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * h / n, w, h / n); } g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });
const nebelTex = tex(256, 64, (g, w, h) => { for (let i = 0; i < 40; i++) { const x = zufall() * w, y = h / 2 + (zufall() - 0.5) * h * 0.4, r = 20 + zufall() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'destination-in';
  for (const [x1, y1] of [[w, 0], [0, h]]) { const m = g.createLinearGradient(0, 0, x1, y1); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'source-over';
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
const KD = V(0.95, 0, 0.5); // Kumpel beim Graben (steht)
const FP = V(0.62, 0, 0.84); // Fundstelle der Uhr (= Handtuchplatz)
const SP = V(0.84, 0, 0.62); // dort sticht der Spaten ein (hinter der Uhr)
const PK = V(5.4, 0, 2.2), BOX = V(4.85, 0, 2.75), KI = V(7.4, 0, 1.6); // Kiosk-Ecke (Kauf)
const KS = V(1.7, 0, -0.2); // Kumpel stehend bei der Suche
const KW = V(5.15, 0, 0.95); // Kumpel neben dem Kiosk-Tresen
const WIRT = V(6.08, 0, 1.6), BRILLE = V(5.86, 1.08, 1.55); // Kioskwirt hinter dem Tresen, Sonnenbrillen darauf
const F1 = V(-0.45, 0, 1.55), F2 = V(0.25, 0, 2.05), F3 = V(1.25, 0, 0.55), F4 = V(-0.15, 0, 1.25), F5 = V(1.05, 0, 1.6);
const FB = V(40, 0, 0), UB = V(40.12, 1.07, -0.42); // Fundbüro, Uhr auf der Theke
const MOND = V(-9, 8, -44);
const WASSER_Y = -0.06;
const sandY = (x, z) => (z < -0.8 ? (z + 0.8) * 0.1 : 0) + Math.sin(x * 1.3) * Math.sin(z * 1.7) * 0.008;

function welt(szene) {
  G = szene;
  const sGeo = new THREE.PlaneGeometry(60, 60, 120, 120); sGeo.rotateX(-Math.PI / 2);
  const sp = sGeo.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sandY(sp.getX(i), sp.getZ(i))); sGeo.computeVertexNormals();
  netz(sGeo, new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 }), 0, 0, 0, 0, 0, 0, false).receiveShadow = true;
  // Ufer gegenüber
  const baumM = std('#08110e', { roughness: 1 });
  for (let i = 0; i < 70; i++) { const x = -45 + i * 1.3 + zufall() * 0.8, h = 3 + zufall() * 4; netz(new THREE.ConeGeometry(0.9 + zufall() * 0.6, h, 7), baumM, x, h / 2 + 0.2, -36 - zufall() * 3, 0, 0, 0, false); }
  netz(new THREE.BoxGeometry(100, 1.2, 8), baumM, 0, 0.1, -38, 0, 0, 0, false);
  for (let i = 0; i < 9; i++) kugel(0.08, new THREE.MeshBasicMaterial({ color: '#ffc27a', fog: false }), -30 + i * 7 + zufall() * 3, 0.5 + zufall() * 0.6, -33.5).castShadow = false; // Lichter am anderen Ufer
  // Steg
  const holz = std('#6b5238', { roughness: 0.85 });
  kiste(1.2, 0.07, 10, holz, -4.5, 0.32, -5.2, 0, 0.01);
  for (let z = -0.6; z > -10; z -= 1.5) for (const dx of [-0.55, 0.55]) zyl(0.06, 0.06, 1.2, '#4a3826', -4.5 + dx, -0.25, z, 8);
  // Rettungsturm
  const RT = V(4.3, 0, -0.8);
  for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) zyl(0.05, 0.05, 2.1, '#e8e2d6', RT.x + dx, 1.05, RT.z + dz, 8);
  kiste(1.5, 0.08, 1.5, holz, RT.x, 2.1, RT.z);
  const turmTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#d23a2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2efe8'; g.fillRect(0, h * 0.35, w, h * 0.3); g.fillStyle = '#d23a2e'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('DLRG', w / 2, h * 0.58); });
  netz(new THREE.BoxGeometry(1.1, 0.9, 1.1), new THREE.MeshStandardMaterial({ map: turmTex, roughness: 0.8 }), RT.x, 2.6, RT.z);
  netz(new THREE.ConeGeometry(0.95, 0.4, 4), '#7a1f18', RT.x, 3.25, RT.z, 0, Math.PI / 4);
  // Kiosk
  const kioskTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd38a'; g.fillRect(60, 170, w - 120, 200); g.fillStyle = '#c0392b'; g.fillRect(0, 40, w, 90); g.fillStyle = '#fff'; g.font = `900 70px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('KIOSK', w / 2, 110); g.fillStyle = '#5a3a20'; for (let i = 0; i < 6; i++) g.fillRect(90 + i * 60, 300, 40, 60); });
  const kioskLicht = tex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf8a'; g.fillRect(60, 170, w - 120, 200); g.fillStyle = '#ff6a5a'; g.fillRect(0, 40, w, 90); });
  const kioskM = new THREE.MeshStandardMaterial({ map: kioskTex, emissiveMap: kioskLicht, emissive: '#ffffff', emissiveIntensity: 1.0, roughness: 0.8 });
  const dunkel = std('#3a332c');
  netz(new THREE.BoxGeometry(1.8, 2.3, 2.4), [kioskM, dunkel, dunkel, dunkel, dunkel, kioskM], KI.x, 1.15, KI.z, 0, -Math.PI / 2);
  netz(new THREE.BoxGeometry(0.9, 0.05, 2.6), new THREE.MeshStandardMaterial({ map: streifen('#c0392b', '#f2efe8', 10), roughness: 0.8 }), KI.x - 1.35, 2.0, KI.z, 0, 0, -0.35);
  const kLicht = new THREE.PointLight('#ffb36b', 2.5, 7, 1.4); kLicht.position.set(KI.x - 1.4, 1.6, KI.z); szene.add(kLicht);
  zyl(0.22, 0.2, 0.75, '#2f6a3a', KI.x - 1.3, 0.375, KI.z + 1.6, 16);
  // Tresen vor dem Kioskfenster mit drei vergessenen Sonnenbrillen
  kiste(0.34, 1.05, 1.7, std('#7a5a3c', { roughness: 0.7 }), BRILLE.x + 0.02, 0.525, KI.z, 0, 0.02);
  kiste(0.42, 0.05, 1.8, std('#4a3424', { roughness: 0.5 }), BRILLE.x, 1.05, KI.z, 0, 0.01);
  const brillen = [['#1d1d22', -0.28, 0.4], ['#d23a7a', 0.02, -0.3], ['#f2c230', 0.3, 0.15]].map(([f, dz, ry]) => {
    const g = new THREE.Group(); g.position.set(BRILLE.x, BRILLE.y, BRILLE.z + dz); g.rotation.y = Math.PI / 2 + ry; szene.add(g); G = g;
    const glas = std('#14161c', { roughness: 0.05, metalness: 0.6 }), rahmen = std(f, { roughness: 0.35 });
    for (const sx of [-1, 1]) { netz(new THREE.CylinderGeometry(0.026, 0.026, 0.006, 24), glas, sx * 0.034, 0.02, 0, Math.PI / 2); netz(new THREE.TorusGeometry(0.027, 0.004, 8, 24), rahmen, sx * 0.034, 0.02, 0.003); kiste(0.005, 0.005, 0.12, rahmen, sx * 0.064, 0.022, -0.06); }
    kiste(0.02, 0.005, 0.005, rahmen, 0, 0.03, 0.003);
    G = szene; return g;
  });
  // Lichterkette: Kiosk → Rettungsturm → Mast, warme Birnen (leuchten über Bloom)
  const birneM = [new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.7), toneMapped: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.0, 0.55), toneMapped: false })];
  const kabelM = std('#1a1a1a');
  const kette = (a, b, n, sag) => {
    const pts = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return a.clone().lerp(b, k).add(V(0, -Math.sin(k * Math.PI) * sag, 0)); });
    netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.005, 4), kabelM, 0, 0, 0, 0, 0, 0, false);
    pts.forEach((q, i) => { if (i % 2) netz(new THREE.SphereGeometry(0.028, 10, 8), birneM[(i >> 1) % 2], q.x, q.y - 0.04, q.z, 0, 0, 0, false); });
  };
  const MAST = V(2.2, 0, 3.2);
  zyl(0.04, 0.05, 2.6, '#3a3430', MAST.x, 1.3, MAST.z, 8);
  kette(V(KI.x - 1.75, 2.12, KI.z - 1.2), V(RT.x + 0.55, 2.15, RT.z + 0.55), 22, 0.35);
  kette(V(KI.x - 1.75, 2.12, KI.z + 1.2), V(MAST.x, 2.55, MAST.z), 26, 0.45);
  kette(V(RT.x - 0.55, 2.15, RT.z + 0.55), V(-0.8, 2.4, -1.4), 30, 0.5);
  zyl(0.04, 0.05, 2.4, '#3a3430', -0.8, 1.2, -1.4, 8);
  const ketteLicht = new THREE.PointLight('#ffc27a', 1.4, 6, 1.6); ketteLicht.position.set(2.6, 1.9, 0.6); szene.add(ketteLicht);
  // Rettungsring am Turm
  netz(new THREE.TorusGeometry(0.24, 0.07, 12, 32), new THREE.MeshStandardMaterial({ map: streifen('#d23a2e', '#f2efe8', 8), roughness: 0.6 }), RT.x - 0.56, 1.35, RT.z + 0.58, 0, Math.PI / 2);
  // Liegestühle gestapelt, zwei geschlossene Schirme
  const stoff = [streifen('#1f6fb3', '#f2efe8', 6), streifen('#e8743a', '#f2efe8', 6)];
  for (let i = 0; i < 4; i++) { const y = 0.12 + i * 0.07; kiste(0.62, 0.04, 1.5, holz, 3.05, y, 0.55, 0.2 + i * 0.05); flaeche(0.52, 1.4, new THREE.MeshStandardMaterial({ map: stoff[i % 2], roughness: 0.9 }), 3.05, y + 0.025, 0.55, -Math.PI / 2, 0).rotation.z = 0.2 + i * 0.05; }
  for (const [x, z, f] of [[2.55, -0.35, '#1f6fb3'], [3.4, -0.25, '#e8743a'], [-2.4, 0.9, '#3caea3']]) { zyl(0.02, 0.02, 2.1, '#ddd', x, 1.05, z, 8); netz(new THREE.CylinderGeometry(0.05, 0.12, 1.1, 10), std(f, { roughness: 0.8 }), x, 1.5, z); }
  // Ruderboot kieloben am Ufer
  const boot = netz(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#2a4d6e', { roughness: 0.6, side: THREE.DoubleSide }), -2.1, 0.0, -1.15, 0, 0.35);
  boot.scale.set(0.55, 0.32, 1.45); kiste(0.06, 0.04, 2.8, '#e8e2d6', -2.1, 0.33, -1.15, 0.35);
  // Nasser Uferstreifen (spiegelt Licht)
  const nGeo = new THREE.PlaneGeometry(60, 0.9, 120, 6); nGeo.rotateX(-Math.PI / 2);
  const np = nGeo.attributes.position; for (let i = 0; i < np.count; i++) np.setY(i, sandY(np.getX(i), np.getZ(i) - 1.15) + 0.004);
  nGeo.computeVertexNormals();
  netz(nGeo, new THREE.MeshStandardMaterial({ color: '#7d6a52', roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.85 }), 0, 0, -1.15, 0, 0, 0, false);
  // Bojenleine mit zwei Lichtbojen
  const bojen = [];
  for (let i = 0; i < 26; i++) { const lampe = i % 9 === 4; const b = kugel(lampe ? 0.07 : 0.05, lampe ? new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.6, 0.4), toneMapped: false }) : std(i % 2 ? '#d23a2e' : '#f2efe8', { roughness: 0.4 }), -10 + i * 0.8, WASSER_Y, -7.5 - Math.sin(i * 0.4) * 0.6); b.castShadow = false; bojen.push(b); }
  // Häuser am anderen Ufer mit Fenstern
  const fenster = tex(128, 128, (g, w, h) => { g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if (zufall() < 0.45) { g.fillStyle = zufall() < 0.7 ? '#ffcb7a' : '#bcd4ff'; g.fillRect(10 + x * 30, 14 + y * 38, 16, 20); } });
  for (let i = 0; i < 8; i++) { const w = 2 + zufall() * 2, h = 1.5 + zufall() * 2; netz(new THREE.BoxGeometry(w, h, 1.5), new THREE.MeshBasicMaterial({ map: fenster, color: '#9aa0b0' }), -28 + i * 7.5 + zufall() * 2, h / 2 + 0.3, -33.8, 0, 0, 0, false); }
  // Schilf
  const schilfM = std('#2c3b22', { roughness: 1 });
  for (let i = 0; i < 60; i++) { const x = -9 + zufall() * 4.5, z = -1.2 - zufall() * 1.2, h = 0.6 + zufall() * 0.8; netz(new THREE.ConeGeometry(0.012, h, 4), schilfM, x, h / 2 + sandY(x, z), z, (zufall() - 0.5) * 0.3, 0, (zufall() - 0.5) * 0.3, false); }
  return { kLicht, kioskM, ketteLicht, bojen, brillen };
}

// ---------- Tagsüber: Handtücher und Schirme ----------
function liegewiese(szene) {
  const grp = new THREE.Group(); szene.add(grp); G = grp;
  const TUECHER = [[0.35, 0.5, 0.75, 1.6, 0.1, '#e84a5f', '#f6d55c'], [-1.2, 0.9, 0.8, 1.7, -0.2, '#3caea3', '#f2efe8'], [1.9, 1.3, 0.75, 1.6, 0.3, '#f6a04d', '#f2efe8'], [-0.4, 2.6, 0.8, 1.7, 0.05, '#20639b', '#f6d55c'], [2.6, -0.3, 0.7, 1.5, -0.15, '#8e5ea2', '#f2efe8'], [-2.6, 0.0, 0.8, 1.6, 0.25, '#ed553b', '#173f5f'], [1.2, 3.2, 0.8, 1.6, -0.3, '#3caea3', '#f6d55c'], [-2.2, 2.4, 0.75, 1.6, 0.4, '#f6d55c', '#20639b']];
  for (const [x, z, w, h, r, a, b] of TUECHER) flaeche(w, h, new THREE.MeshStandardMaterial({ map: streifen(a, b), roughness: 0.95 }), x, 0.006 + sandY(x, z), z, -Math.PI / 2, 0).rotation.z = r;
  for (const [x, z, f] of [[-0.6, 0.2, '#e84a5f'], [2.3, 0.6, '#20639b'], [-1.9, 1.7, '#f6d55c'], [1.6, 2.6, '#3caea3']]) {
    zyl(0.02, 0.02, 2.0, '#ddd', x, 1.0, z, 8);
    netz(new THREE.ConeGeometry(1.0, 0.35, 12), std(f, { side: THREE.DoubleSide }), x, 2.0, z);
  }
  kiste(0.35, 0.3, 0.25, '#2a6fdb', -1.0, 0.15, 1.6); kiste(0.5, 0.25, 0.3, '#f2efe8', 2.2, 0.12, 1.9);
  return grp;
}

// ---------- Fundbüro: echte Regale mit Fundsachen ----------
function fundbuero(szene) {
  G = szene;
  const boden = tex(512, 512, (g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 150 + zufall() * 14; g.fillStyle = `rgb(${v - 10},${v},${v - 8})`; g.fillRect(x * 32, y * 32, 31, 31); } }, [6, 6]);
  flaeche(8, 8, new THREE.MeshStandardMaterial({ map: boden, roughness: 0.35 }), FB.x, 0.002, FB.z, -Math.PI / 2).receiveShadow = true;
  const wand = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#d6dacd'; g.fillRect(0, 0, w, h); rausch(g, w, h, 4000, () => `rgba(0,0,0,${zufall() * 0.05})`);
    g.fillStyle = '#b9bfae'; g.fillRect(0, h * 0.62, w, h * 0.38);
    g.fillStyle = '#1f3a5f'; g.fillRect(352, 30, 320, 92); g.fillStyle = '#fff'; g.font = `900 52px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('FUNDBÜRO', w / 2, 92);
    g.font = `600 18px ${SCHRIFT}`; g.fillStyle = '#c9d6e8'; g.fillText('Bürgeramt · Zimmer 004', w / 2, 114);
    g.fillStyle = '#fbfaf5'; g.fillRect(430, 160, 170, 210); g.fillStyle = '#c0392b'; g.fillRect(430, 160, 170, 34);
    g.fillStyle = '#fff'; g.font = `800 20px ${SCHRIFT}`; g.fillText('FINDERLOHN', 515, 184);
    g.fillStyle = '#2a2622'; g.font = `700 17px ${SCHRIFT}`; g.fillText('§ 971 BGB', 515, 216); g.fillText('5 % bis 500 €', 515, 250); g.fillText('3 % darüber', 515, 276);
    g.fillStyle = '#9a948a'; for (let i = 0; i < 4; i++) g.fillRect(452, 300 + i * 16, 126 - (i % 2) * 30, 6);
  });
  flaeche(8, 4, new THREE.MeshStandardMaterial({ map: wand, roughness: 0.9 }), FB.x, 2, FB.z - 2.2);
  const uhrW = tex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#222'; g.stroke(); g.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 9, 8, 18); } });
  netz(new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({ map: uhrW }), FB.x + 0.1, 2.95, FB.z - 2.19, 0, 0, 0, false);
  const zeiger = [[0.008, 0.1], [0.005, 0.15]].map(([b, l]) => { const g = new THREE.Group(); g.position.set(FB.x + 0.1, 2.95, FB.z - 2.18); szene.add(g); G = g; kiste(b, l, 0.004, '#222', 0, l / 2 - 0.015, 0, 0, 0.002); G = szene; return g; });
  const seite = std('#c9cfbf', { roughness: 0.9, side: THREE.DoubleSide });
  flaeche(6, 4, seite, FB.x - 3, 2, FB.z + 0.6, 0, Math.PI / 2); flaeche(6, 4, seite, FB.x + 3, 2, FB.z + 0.6, 0, -Math.PI / 2);
  flaeche(8, 6, std('#eceae4', { side: THREE.DoubleSide }), FB.x, 3.6, FB.z + 0.6, Math.PI / 2);
  // Regale links und rechts, voller Fundsachen mit Zetteln
  const metall = std('#8d939b', { metalness: 0.5, roughness: 0.45 });
  const FARBEN = ['#1f3a5f', '#b8352b', '#5f6b3a', '#d0a030', '#2a2a2e', '#7a7f87', '#8e5ea2', '#2f6fb3', '#c46a2a'];
  const zettel = std('#f6f3e8', { roughness: 0.9 });
  for (const rx of [-1.75, 1.75]) {
    const x0 = FB.x + rx, z0 = FB.z - 1.92;
    for (const dx of [-0.78, 0.78]) kiste(0.04, 2.3, 0.45, metall, x0 + dx, 1.15, z0);
    for (const y of [0.12, 0.66, 1.2, 1.74, 2.28]) kiste(1.6, 0.03, 0.45, metall, x0, y, z0);
    for (const y of [0.135, 0.675, 1.215, 1.755]) {
      let x = x0 - 0.7;
      while (x < x0 + 0.62) {
        const art = Math.floor(zufall() * 5), f = FARBEN[Math.floor(zufall() * FARBEN.length)];
        let breite;
        if (art === 0) { breite = 0.32; kiste(0.3, 0.36, 0.2, std(f, { roughness: 0.8 }), x + 0.15, y + 0.18, z0 + 0.02, 0, 0.06); } // Rucksack
        else if (art === 1) { breite = 0.44; kiste(0.42, 0.3, 0.14, std(f, { roughness: 0.5 }), x + 0.21, y + 0.15, z0, 0, 0.03); } // Koffer
        else if (art === 2) { breite = 0.5; netz(new THREE.CylinderGeometry(0.035, 0.012, 0.48, 10), std(f, { roughness: 0.6 }), x + 0.25, y + 0.04, z0 + 0.06, 0, 0, Math.PI / 2); } // Schirm
        else if (art === 3) { breite = 0.26; const bm = std(['#9a6a3a', '#c8b08a', '#6a4a3a'][Math.floor(zufall() * 3)], { roughness: 1 }); kugel(0.1, bm, x + 0.13, y + 0.1, z0 + 0.03); kugel(0.075, bm, x + 0.13, y + 0.26, z0 + 0.05); kugel(0.03, bm, x + 0.07, y + 0.32, z0 + 0.05); kugel(0.03, bm, x + 0.19, y + 0.32, z0 + 0.05); } // Teddy
        else { breite = 0.3; netz(new THREE.SphereGeometry(0.13, 20, 10, 0, 6.283, 0, Math.PI / 2), std(f, { roughness: 0.3, metalness: 0.2 }), x + 0.15, y, z0 + 0.02); } // Helm
        kiste(0.06, 0.04, 0.004, zettel, x + 0.08, y + 0.06, z0 + 0.2);
        x += breite + 0.04;
      }
    }
  }
  // Theke mit Klingel und Formularen
  kiste(2.6, 1.0, 0.6, std('#8a6f55', { roughness: 0.7 }), FB.x, 0.5, FB.z - 0.55, 0, 0.02);
  kiste(2.7, 0.06, 0.7, std('#5a4634', { roughness: 0.4 }), FB.x, 1.03, FB.z - 0.55, 0, 0.01);
  netz(new THREE.SphereGeometry(0.045, 20, 10, 0, 6.283, 0, Math.PI / 2), std('#c9ccd1', { metalness: 0.9, roughness: 0.2 }), FB.x + 0.75, 1.065, FB.z - 0.42);
  for (let i = 0; i < 6; i++) flaeche(0.21, 0.297, zettel, FB.x - 0.45 + i * 0.004, 1.064 + i * 0.002, FB.z - 0.55, -Math.PI / 2, 0).rotation.z = 0.2 + i * 0.05;
  const tel = new THREE.Group(); tel.position.set(FB.x - 0.85, 1.06, FB.z - 0.5); szene.add(tel); G = tel;
  kiste(0.22, 0.08, 0.17, std('#2a2a2e', { roughness: 0.4 }), 0, 0.04, 0, 0, 0.02);
  const hoerer = kiste(0.26, 0.05, 0.06, std('#202024', { roughness: 0.4 }), 0, 0.105, 0, 0, 0.02);
  G = szene;
  for (const x of [-1.2, 1.2]) kiste(1.3, 0.05, 0.16, new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#eef4ff', emissiveIntensity: 2.2 }), FB.x + x, 3.55, FB.z - 0.4);
  const licht = new THREE.PointLight('#eef3ff', 4.5, 9, 1.2); licht.position.set(FB.x, 3.0, FB.z - 0.1); szene.add(licht);
  const spot = new THREE.SpotLight('#fff3e2', 4.5, 6, 0.6, 0.6, 1.2); spot.position.set(FB.x + 0.4, 3.2, FB.z + 0.8); spot.target.position.set(FB.x, 1, FB.z - 0.5); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); szene.add(spot, spot.target);
  // Formular, das der Beamte über die Theke schiebt; die Unterschrift wächst mit
  const formZ = { k: -1 };
  const formTex = tex(256, 362, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, w, 46);
    g.fillStyle = '#fff'; g.font = `800 22px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('FUNDANZEIGE', w / 2, 31);
    g.fillStyle = '#2a2622'; g.textAlign = 'left'; g.font = `600 14px ${SCHRIFT}`;
    ['Fundsache: Armbanduhr, gold', 'Fundort: Badesee, Liegewiese', 'Datum: Nacht 2'].forEach((z, i) => g.fillText(z, 18, 84 + i * 26));
    g.fillStyle = '#c9c4b8'; for (let i = 0; i < 7; i++) g.fillRect(18, 170 + i * 18, w - 36 - (i % 3) * 30, 3);
    g.fillStyle = '#2a2622'; g.fillRect(18, 320, w - 36, 2); g.font = `600 11px ${SCHRIFT}`; g.fillText('Unterschrift Finder', 18, 338);
    if (formZ.k > 0) { g.strokeStyle = '#1b3f9a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40 * formZ.k; i++) { const x = 30 + i * 4.5, y = 308 - Math.sin(i * 0.9) * 10 - Math.cos(i * 0.37) * 5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  });
  const formular = flaeche(0.21, 0.297, new THREE.MeshStandardMaterial({ map: formTex, roughness: 0.9 }), FB.x, 1.066, FB.z - 0.7, -Math.PI / 2, 0);
  return { hoerer, zeiger, formular, formTex, formZ };
}

// ---------- Detektor und Spaten ----------
function detektor(szene) {
  const grp = new THREE.Group(); szene.add(grp); G = grp;
  const stiel = zyl(0.011, 0.011, 1, std('#2b2d33', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, 10);
  const spule = new THREE.Group(); grp.add(spule); G = spule;
  netz(new THREE.TorusGeometry(0.11, 0.014, 10, 40), std('#1d1f24', { roughness: 0.5 }), 0, 0, 0, Math.PI / 2);
  netz(new THREE.CircleGeometry(0.1, 32), std('#e2b13c', { roughness: 0.5, side: THREE.DoubleSide }), 0, 0.002, 0, -Math.PI / 2);
  const box = new THREE.Group(); grp.add(box); G = box;
  kiste(0.075, 0.13, 0.05, std('#202226', { roughness: 0.4 }), 0, 0, 0.03, 0, 0.01);
  const schirm = new THREE.MeshStandardMaterial({ color: '#1a3a1a', emissive: '#5dff7a', emissiveIntensity: 0.4 });
  netz(new THREE.PlaneGeometry(0.05, 0.05), schirm, 0, 0.02, 0.0555, 0, 0, 0, false);
  G = szene;
  const setze = (griff, sp) => {
    const dir = sp.clone().sub(griff), len = dir.length(); dir.normalize();
    stiel.position.copy(griff).addScaledVector(dir, len / 2); stiel.scale.set(1, len, 1); stiel.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    spule.position.copy(sp);
    box.position.copy(griff).addScaledVector(dir, 0.18); box.quaternion.copy(stiel.quaternion);
  };
  return { grp, setze, schirm };
}
function spaten(szene) {
  const grp = new THREE.Group(); szene.add(grp); G = grp;
  const stiel = zyl(0.014, 0.014, 1, std('#7a5a3a', { roughness: 0.7 }), 0, 0, 0, 10);
  const blatt = new THREE.Group(); grp.add(blatt); G = blatt;
  kiste(0.15, 0.19, 0.008, std('#5d636b', { metalness: 0.8, roughness: 0.35 }), 0, 0.095, 0, 0, 0.004);
  const griff = new THREE.Group(); grp.add(griff); G = griff;
  kiste(0.12, 0.028, 0.028, std('#1d1f24', { roughness: 0.4 }), 0, 0, 0, 0, 0.01);
  G = szene;
  // oben = Griff, spitze = Blattspitze; das Blatt (0,19 m) sitzt unten am Stiel
  const setze = (oben, spitze) => {
    const dir = spitze.clone().sub(oben), len = dir.length(); dir.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), dir);
    stiel.position.copy(oben).addScaledVector(dir, (len - 0.19) / 2); stiel.scale.set(1, len - 0.19, 1); stiel.quaternion.copy(q);
    blatt.position.copy(spitze); blatt.quaternion.copy(q);
    griff.position.copy(oben); griff.quaternion.copy(q);
  };
  return { grp, setze };
}

// ---------- Fundstücke ----------
function fundstuecke(szene, envMap) {
  const gold = std('#d9b04a', { metalness: 1, roughness: 0.3, envMap, envMapIntensity: 0.9 });
  const silber = std('#c8ccd2', { metalness: 1, roughness: 0.3, envMap, envMapIntensity: 1.2 });
  const neu = () => { const g = new THREE.Group(); szene.add(g); G = g; return g; };
  const uhr = neu();
  zyl(0.032, 0.032, 0.012, gold, 0, 0, 0, 40).rotation.x = Math.PI / 2;
  netz(new THREE.TorusGeometry(0.031, 0.004, 10, 40), gold, 0, 0, 0.006);
  const blatt = tex(256, 256, (g) => { g.fillStyle = '#1d2a44'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = '#e8d9a8'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } g.save(); g.translate(128, 128); g.rotate(1.9); g.fillRect(-5, -70, 10, 80); g.rotate(2.6); g.fillRect(-3, -100, 6, 110); g.restore(); g.font = `800 20px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('AUTOMATIC', 128, 180); });
  netz(new THREE.CircleGeometry(0.028, 40), new THREE.MeshStandardMaterial({ map: blatt, roughness: 0.25, metalness: 0.2 }), 0, 0, 0.0065, 0, 0, 0, false);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kiste(0.03, 0.012, 0.008, gold, 0, s * (0.04 + i * 0.013), -0.002 - i * 0.002 * i);
  uhr.scale.setScalar(1.25);
  // Kronkorken mit Zackenrand und Aufdruck
  const kron = neu();
  const kronTex = tex(128, 128, (g) => { g.fillStyle = '#b8261c'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#f2efe6'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); g.fillStyle = '#f2efe6'; g.font = `900 26px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('PILS', 64, 74); });
  const kronSeite = std('#c9ccd1', { metalness: 0.9, roughness: 0.35 });
  const kGeo = new THREE.CylinderGeometry(0.0165, 0.0175, 0.006, 42); const kp = kGeo.attributes.position;
  for (let i = 0; i < kp.count; i++) { const a = Math.atan2(kp.getZ(i), kp.getX(i)), rr = Math.hypot(kp.getX(i), kp.getZ(i)); if (rr > 0.015) { const k = 1 + Math.cos(a * 21) * 0.06; kp.setX(i, kp.getX(i) * k); kp.setZ(i, kp.getZ(i) * k); } }
  kGeo.computeVertexNormals();
  netz(kGeo, [kronSeite, new THREE.MeshStandardMaterial({ map: kronTex, metalness: 0.4, roughness: 0.4 }), kronSeite]);
  // Alufolie: Verformung hängt nur von der Position ab, damit keine Risse entstehen
  const alu = neu(); const aGeo = new THREE.IcosahedronGeometry(0.035, 2); const ap = aGeo.attributes.position;
  for (let i = 0; i < ap.count; i++) { const x = ap.getX(i), y = ap.getY(i), z = ap.getZ(i), k = 0.72 + 0.28 * Math.sin(x * 160 + y * 90) * Math.cos(z * 140 + x * 60); ap.setXYZ(i, x * k, y * k * 0.75, z * k); }
  aGeo.computeVertexNormals();
  netz(aGeo, std('#e4e8ee', { metalness: 0.6, roughness: 0.3, flatShading: true, envMap, envMapIntensity: 2 }));
  const kleingeld = Array.from({ length: 7 }, (_, i) => { const g = neu(); zyl(0.013, 0.013, 0.003, i % 3 ? std('#c97f45', { metalness: 0.95, roughness: 0.3, envMap, envMapIntensity: 1.2 }) : gold, 0, 0, 0, 20); return g; });
  const ohrring = neu(); netz(new THREE.TorusGeometry(0.012, 0.0025, 10, 30), gold); const perle = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), std('#f6f1e6', { roughness: 0.2, envMap })); perle.position.set(0, -0.016, 0); ohrring.add(perle);
  const ring = neu(); netz(new THREE.TorusGeometry(0.014, 0.0035, 14, 40), gold, 0, 0, 0, Math.PI / 2);
  G = szene;
  return { uhr, kron, alu, kleingeld, ohrring, ring };
}

export function start(tl, SZ, gesamt, opt = {}) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#0b1022');
  const NEBEL_N = new THREE.Color('#0e1630'), NEBEL_T = new THREE.Color('#bcd8ee');
  szene.fog = new THREE.FogExp2(NEBEL_N.clone(), 0.03);
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 140); szene.add(cam);

  const himmel = new THREE.HemisphereLight('#6a7cb4', '#2a2018', 0.6); szene.add(himmel);
  const mond = new THREE.DirectionalLight('#a9bcff', 0.85); mond.position.set(-6, 10, -12); mond.target.position.set(0.5, 0, 0.8);
  mond.castShadow = true; mond.shadow.mapSize.set(2048, 2048); Object.assign(mond.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); mond.shadow.bias = -0.0005; mond.shadow.radius = 4;
  szene.add(mond, mond.target);
  const sonne = new THREE.DirectionalLight('#fff1d6', 0); sonne.position.set(5, 12, 6); sonne.target.position.set(0.5, 0, 0.8);
  sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); sonne.shadow.bias = -0.0005;
  szene.add(sonne, sonne.target);

  // Himmelskuppel folgt der Kamera
  const kuppel = new THREE.Group(); szene.add(kuppel); G = kuppel;
  const kuppelM = new THREE.MeshBasicMaterial({ map: himmelNacht, side: THREE.BackSide, fog: false });
  netz(new THREE.SphereGeometry(60, 32, 16), kuppelM, 0, 0, 0, 0, 0, 0, false).castShadow = false;
  const sg = new THREE.BufferGeometry(), sb = [];
  for (let i = 0; i < 900; i++) { const a = zufall() * 6.28, h = 0.1 + zufall() * 0.9; sb.push(Math.cos(a) * 55 * Math.sqrt(1 - h * h), h * 55, Math.sin(a) * 55 * Math.sqrt(1 - h * h)); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sb, 3));
  const sterne = new THREE.Points(sg, new THREE.PointsMaterial({ map: weich, size: 0.28, transparent: true, depthWrite: false, fog: false, color: '#dfe6ff' })); kuppel.add(sterne);
  G = szene;
  const mondKugel = netz(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#f6f2e0', fog: false }), MOND.x, MOND.y, MOND.z, 0, 0, 0, false);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: weich, color: '#8ea4e8', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.position.copy(MOND); halo.scale.setScalar(16); szene.add(halo);
  const W = welt(szene), tag = liegewiese(szene), FBX = fundbuero(szene);
  G = szene;

  const pmrem = new THREE.PMREMGenerator(r), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: himmelNacht, side: THREE.BackSide })));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffd9a0' : '#e9f0ff' })); l.position.set(Math.cos(a) * 8, 1 + (i % 4) * 0.8, Math.sin(a) * 8); env.add(l); }
  const envMap = pmrem.fromScene(env, 0.03).texture;

  // Wasser, Mondstraße, Nebel
  const wGeo = new THREE.PlaneGeometry(90, 44, 90, 44); wGeo.rotateX(-Math.PI / 2);
  const wBasis = wGeo.attributes.position.array.slice();
  const wasserM = new THREE.MeshStandardMaterial({ color: '#0d2236', roughness: 0.06, metalness: 0.45, envMap, envMapIntensity: 1.3 });
  netz(wGeo, wasserM, 0, WASSER_Y, -23.4, 0, 0, 0, false);
  const mondStrasse = tex(128, 512, (g, w, h) => { for (let i = 0; i < 180; i++) { const y = zufall() * h, br = 10 + zufall() * 60 * (y / h); g.fillStyle = `rgba(255,248,220,${0.25 + zufall() * 0.6})`; g.fillRect(w / 2 - br / 2 + (zufall() - 0.5) * 30 * (y / h), y, br, 2 + zufall() * 3); } });
  const strasse = flaeche(5, 40, new THREE.MeshBasicMaterial({ map: mondStrasse, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.6 }), -5.2, WASSER_Y + 0.01, -23, -Math.PI / 2, 0);
  strasse.rotation.z = -0.17;
  const nebel = Array.from({ length: 9 }, (_, i) => { const m = flaeche(14, 1.4, new THREE.MeshBasicMaterial({ map: nebelTex, color: '#9fb2dc', transparent: true, opacity: 0.22, depthWrite: false }), -12 + i * 3.2, 0.35, -2.2 - i * 1.3); m.userData.x0 = m.position.x; return m; });

  const fund = fundstuecke(szene, envMap);
  const funkel = new THREE.Sprite(new THREE.SpriteMaterial({ map: funkelTex, blending: THREE.AdditiveBlending, depthWrite: true, alphaTest: 0.03, toneMapped: false })); szene.add(funkel);

  // Figuren, Werkzeug, Paket
  const kumpel = figur(1.72), beamter = figur(1.7), wirt = figur(1.62);
  const gaeste = [['gast_a', V(-2.3, 0, -0.3)], ['gast_b', V(2.9, 0, 1.1)], ['gast_c', V(-1.4, 0, 3.3)], ['gast_b', V(-3.6, 0, 1.6)]].map(([n, p]) => ({ m: figur(1.68), n, p }));
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;
  const detK = detektor(szene), detP = detektor(szene), spa = spaten(szene);
  const kopfLampe = new THREE.SpotLight('#fff3da', 0, 8, 0.38, 0.55, 1.3); szene.add(kopfLampe, kopfLampe.target);
  const kopfPunkt = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })); szene.add(kopfPunkt);
  const kimLampe = new THREE.SpotLight('#fff1d6', 0, 10, 0.5, 0.6, 1.2); kimLampe.castShadow = true; kimLampe.shadow.mapSize.set(1024, 1024); kimLampe.shadow.bias = -0.0008;
  cam.add(kimLampe); kimLampe.position.set(0.05, 0.08, 0); const kimZiel = new THREE.Object3D(); cam.add(kimZiel); kimZiel.position.set(0, -0.35, -2); kimLampe.target = kimZiel;
  const paket = new THREE.Group(); paket.position.copy(BOX); szene.add(paket); G = paket;
  const pappe = std('#a98258', { roughness: 0.95 });
  const etikett = tex(512, 320, (g, w, h) => { g.fillStyle = '#a98258'; g.fillRect(0, 0, w, h); g.fillStyle = '#ece6da'; g.fillRect(30, 30, w - 60, h - 60); g.fillStyle = '#2a2622'; g.textAlign = 'center'; g.font = `900 46px ${SCHRIFT}`; g.fillText('METALL-DETEKTOR', w / 2, 100); g.font = `700 30px ${SCHRIFT}`; g.fillText('Modell Goldgräber 3000', w / 2, 150); g.fillStyle = '#c0392b'; g.font = `900 96px ${SCHRIFT}`; g.fillText('150 €', w / 2, 260); });
  netz(new THREE.BoxGeometry(0.62, 0.36, 0.42), [pappe, pappe, pappe, pappe, new THREE.MeshStandardMaterial({ map: etikett, roughness: 0.9 }), pappe], 0, 0.18, 0);
  const klappen = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(0, 0.36, s * 0.21); paket.add(p); G = p; kiste(0.6, 0.01, 0.21, pappe, 0, 0, -s * 0.105, 0, 0.003); G = paket; p.userData.s = s; return p; });
  G = szene;
  const paketLicht = new THREE.PointLight('#ffd7a8', 0, 3.5, 1.5); paketLicht.position.copy(BOX).add(V(-0.3, 1.1, 1.1)); szene.add(paketLicht);

  // Kims Handy
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'a', n: 0 };
  const KOPF_H = { a: ['DEUTSCHLAND-', 'CHECK', 'Fund am Badesee'], c: ['ABRECHNUNG', 'ZWEI NÄCHTE', 'zu zweit'] };
  const zeilen = {
    a: [['Fund über 10 €?', '#2a2622'], ['= Fundsache', '#2f6fb3'], ['behalten = Unterschlagung', '#c0392b'], ['ab ins Fundbüro', '#1f9d55']],
    c: [['5 % von 500 = 25 €', '#2a2622'], ['3 % von 5.500 = 165 €', '#2a2622'], ['Finderlohn  190 €', '#1f9d55'], ['Detektor  −150 €', '#c0392b'], ['Kleingeld  +14 €', '#1f9d55'], ['= 54 €', '#2d2a3e']],
  };
  // Story des Kumpels: dunkles Vollbild, Fortschrittsbalken, die Uhr, später die Antwort der Besitzerin
  const story = (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#2a2140'); v.addColorStop(1, '#0d0b14'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { g.fillStyle = i < 2 ? '#fff' : 'rgba(255,255,255,0.35)'; g.fillRect(24 + i * 166, 26, 158, 6); }
    g.fillStyle = '#e2b13c'; g.beginPath(); g.arc(62, 86, 30, 0, 7); g.fill(); g.fillStyle = '#2a2140'; g.font = `900 30px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('K', 62, 97);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 28px ${SCHRIFT}`; g.fillText('dein.kumpel', 106, 82); g.fillStyle = '#bdb6cc'; g.font = `600 22px ${SCHRIFT}`; g.fillText('vor 3 Min.', 106, 110);
    // Uhr: Armband, Gehäuse, Blatt, Zeiger
    const cx = w / 2, cy = 430;
    g.fillStyle = '#b8892e'; for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) g.fillRect(cx - 54, cy + i * 34 - 14, 108, 28);
    g.fillStyle = '#e2b13c'; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill(); g.fillStyle = '#f6d77a'; g.beginPath(); g.arc(cx - 20, cy - 24, 96, 0, 7); g.fill();
    g.fillStyle = '#e2b13c'; g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.fill(); g.fillStyle = '#1d2a44'; g.beginPath(); g.arc(cx, cy, 92, 0, 7); g.fill();
    g.fillStyle = '#e8d9a8'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(cx + Math.sin(a) * 76 - 4, cy - Math.cos(a) * 76 - 4, 8, 8); }
    g.strokeStyle = '#e8d9a8'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 40, cy - 30); g.moveTo(cx, cy); g.lineTo(cx - 10, cy - 66); g.stroke();
    g.fillStyle = '#fff'; g.font = `900 64px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('JACKPOT', cx, 680); g.font = `800 40px ${SCHRIFT}`; g.fillText('am Badesee!', cx, 732);
    g.fillStyle = '#bdb6cc'; g.font = `700 26px ${SCHRIFT}`; g.fillText(hZ.n >= 1 ? '1.204 Aufrufe' : '87 Aufrufe', cx, 790);
    if (hZ.n >= 1) {
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, 860, w - 80, 150, 36); g.fill();
      g.fillStyle = '#d23a7a'; g.beginPath(); g.arc(104, 935, 34, 0, 7); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#7a746c'; g.font = `700 24px ${SCHRIFT}`; g.fillText('sandra_b antwortet:', 156, 912);
      g.fillStyle = '#1b1b1f'; g.font = `900 46px ${SCHRIFT}`; g.fillText('Das ist meine!', 156, 968);
    }
    g.textAlign = 'left';
  };
  const hTex = tex(540, 1100, (g, w, h) => {
    if (hZ.modus === 'story') return story(g, w, h);
    const [k1, k2, unter] = KOPF_H[hZ.modus], c = hZ.modus === 'c';
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(k1, w / 2, 92); g.fillText(k2, w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 32px ${SCHRIFT}`; g.fillText(unter, w / 2, 250);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = c ? 330 + i * 125 : 360 + i * 170, hb = c ? 105 : 130;
      g.fillStyle = f; g.fillRect(30, y - hb / 2 - 5, w - 60, hb);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 20 ? 32 : z.length > 15 ? 40 : 52}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 14);
    });
    g.textAlign = 'left';
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false, color: '#a2a2a2' }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);

  // Nachbearbeitung: Tiefenschärfe, Bloom, dann Farblook (kühle Schatten, warme Lichter), Vignette, Korn
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 1.5, aperture: 0.004, maxblur: 0.008 });
  comp.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), 0.5, 0.6, 0.85); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, wisch: { value: 0 }, zeit: { value: 0 }, look: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float wisch; uniform float zeit; uniform float look; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + zeit*7.0) * 43758.5453); }
      void main(){
        vec4 c = vec4(0.0);
        for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, vUv + vec2(o, 0.0)); }
        c /= 24.0;
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        vec3 g = c.rgb + mix(vec3(-0.015, 0.0, 0.04), vec3(0.035, 0.012, -0.03), smoothstep(0.1, 0.7, l)) * look;
        g = mix(vec3(l), g, 1.0 + 0.12 * look);
        g = (g - 0.5) * (1.0 + 0.1 * look) + 0.5;
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        g *= mix(0.6, 1.0, v);
        g += (rnd(vUv * 900.0) - 0.5) * 0.035;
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
    kauft: wt(2, 'kauft'), detektor: wt(2, 'Metalldetektor'), n150: wt(2, '150'),
    hier: wt(3, 'Hier'), tresen: wt(3, 'Tresen'),
    p1: wt(5, 'Piep'), kron: wt(5, 'Kronkorken'), p2: wt(5, 'Piep', 1), alu: wt(5, 'Alufolie'), p3: wt(5, 'Piep', 2),
    ihr: wt(6, 'Ihr'), tags: wt(6, 'tagsüber'), handtuch: wt(6, 'Handtücher'),
    kleingeld: wt(7, 'Kleingeld'), ohrring: wt(7, 'Ohrring'), uhr2: wt(7, 'Uhr'),
    meine: wt(8, 'meine'),
    unter: wt(9, 'Unterschlagung'), fundbuero: wt(9, 'Fundbüro'),
    formular: wt(10, 'Formular'), unterschrift: wt(10, 'Unterschrift'), warten: wt(10, 'Warten'),
    n25: wt(12, '25'), n165: wt(12, '165'), n190: wt(12, '190'), minus: wt(12, 'Minus'), detC: wt(12, 'Detektor'), klg: wt(12, 'Kleingeld'),
    n54: wt(13, '54'),
    graebtE: wt(14, 'gräbt'), schluessel: wt(14, 'Autoschlüssel'),
  };
  const TAG_A = T.tags - 0.02, TAG_B = S(7) - 0.05, RING_T = T.handtuch + 0.5;
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const RING_A = V(0.45, 0.012, 0.72), RING_B = V(0.66, 0.004, 0.86);
  const UHR_WAND = V(FB.x + 0.1, 2.95, FB.z - 2.18);
  // Einstellungsgrößen für eine stehende Figur (Kopf oben ≈ 2,0 m); seite = seitlicher Versatz der Kamera
  const nah = (ab, p, seite, name, wisch = 0) => [ab, plus(p, seite, 1.55, 1.75), plus(p, seite * 0.85, 1.55, 1.6), plus(p, 0, 1.52, 0), plus(p, 0, 1.52, 0), 38, plus(p, 0, 1.6, 0), wisch, name];
  const halb = (ab, p, seite, name, wisch = 0) => [ab, plus(p, seite, 1.4, 2.4), plus(p, seite * 0.9, 1.4, 2.2), plus(p, 0, 1.38, 0), plus(p, 0, 1.38, 0), 42, plus(p, 0, 1.4, 0), wisch, name];
  const total = (ab, p, seite, name, wisch = 0) => [ab, plus(p, seite, 1.15, 3.4), plus(p, seite * 0.9, 1.12, 3.1), plus(p, seite * 0.25, 1.0, 0), plus(p, seite * 0.25, 1.0, 0), 44, plus(p, 0, 1.0, 0), wisch, name];
  // Detektor-Sicht: Spule unten im Bild, See und Mond oben
  const pov = (ab, ziel, name = 'pov') => [ab, plus(ziel, 0.05, 1.45, 1.45), plus(ziel, 0.04, 1.42, 1.32), plus(ziel, 0, 0.25, -1.2), plus(ziel, 0, 0.22, -1.2), 52, ziel, 0, name];
  const nahDing = (ab, p, name, d = 0.42, h = 0.2, seite = 0.15, fov = 36, wisch = 0) => [ab, plus(p, seite, h, d), plus(p, seite * 0.85, h * 0.88, d * 0.86), plus(p, 0, 0.025, 0), plus(p, 0, 0.03, 0), fov, ['uhrnah', 'uhrsand', 'uhr2'].includes(name) ? 'uhr' : plus(p, 0, 0.03, 0), wisch, name];
  // Sonnenbrillen auf dem Tresen: Kamera vom Strand her (−x), leicht von oben
  const brillenBild = (ab, wisch) => [ab, plus(BRILLE, -0.4, 0.6, 1.05), plus(BRILLE, -0.34, 0.52, 0.92), plus(BRILLE, 0, 0, 0), plus(BRILLE, 0, 0, -0.03), 40, plus(BRILLE, 0, 0.02, 0), wisch, 'brillen'];
  const FORM_B = V(FB.x - 0.2, 1.067, FB.z - 0.33);

  // Hook (Szene 1–2): Standard oder eine der Test-Varianten aus hooks/ (opt.hook)
  const w0 = (wort, n) => wt(0, wort, n), w1 = (wort, n) => wt(1, wort, n);
  const graebt = (uhr) => (t) => [t < uhr ? 'kumpel_graebt' : 'kumpel_staunt', KD, 'spaten'];
  const HOOKS = {
    standard: () => ({ uhr: w0('Gold'), graben: [0, w0('Gold') + 0.2], kumpel: graebt(w0('Gold')),
      ein: [total(0, KD, -0.7, 'graben'), nahDing(w0('Gold'), FP, 'uhrnah', 0.5, 0.22, 0.18), nah(S(1), KD, 0.2, 'starrt', 1), nahDing(w1('Locker'), FP, 'uhrsand', 0.36, 0.28, -0.18, 34)] }),
    // Flashforward: die Story mit der Antwort, Handy füllt das Bild
    h1: () => ({ uhr: w1('Uhr'), graben: [S(1), w1('Uhr') + 0.2], kumpel: (t) => t < S(1) ? ['kumpel_sorge', KD, null] : graebt(w1('Uhr'))(t),
      ein: [[0, plus(KD, 0.1, 1.45, 2.3), plus(KD, 0.1, 1.45, 2.2), plus(KD, 0, 1.2, 0), plus(KD, 0, 1.2, 0), 34, 'handy', 0, 'handys1'],
        total(S(1), KD, -0.7, 'graben', 1), nahDing(w1('Uhr'), FP, 'uhrnah', 0.5, 0.22, 0.18), nah(w1('6000'), KD, 0.2, 'starrt', 1)] }),
    // Schnellschnitt im Piep-Takt aus der Detektor-Sicht
    h2: () => ({ uhr: w0('Gold'), kumpel: () => ['kumpel_staunt', KD, 'spaten'],
      junk: [[fund.kron, F1, w0('Kronkorken') - 0.06, w0('Piep', 1), 0.25], [fund.alu, F2, w0('Alufolie') - 0.06, w0('Piep', 2), 0]],
      ein: [pov(0, F1), nahDing(w0('Kronkorken'), F1, 'fund', 0.3, 0.16), pov(w0('Piep', 1), F2), nahDing(w0('Alufolie'), F2, 'fund', 0.3, 0.16), pov(w0('Piep', 2), FP),
        nahDing(w0('Gold'), FP, 'uhrnah', 0.5, 0.22, 0.18), nah(S(1), KD, 0.2, 'starrt', 1), nahDing(w1('Locker'), FP, 'uhrsand', 0.36, 0.28, -0.18, 34)] }),
    // Gegenpol-Zitat: Kioskwirt groß, dann harter Schnitt auf die Uhr
    h3: () => ({ uhr: S(1) + 0.05, kumpel: (t) => t < S(1) ? ['kumpel_detektor', KW, 'detektor'] : ['kumpel_staunt', KD, 'spaten'],
      ein: [[0, V(4.55, 1.62, 2.15), V(4.75, 1.6, 2.0), plus(WIRT, 0, 1.45, 0), plus(WIRT, 0, 1.47, 0), 38, plus(WIRT, 0, 1.5, 0), 0, 'wirt'],
        nahDing(S(1), FP, 'uhrnah', 0.5, 0.22, 0.18), nah(w1('6000'), KD, 0.2, 'starrt', 1)] }),
    // Kino: Kranfahrt vom See herunter auf den grabenden Kumpel
    h4: () => ({ uhr: w1('Uhr'), graben: [0, w1('Uhr') + 0.2], kumpel: graebt(w1('Uhr')),
      ein: [[0, V(-1.6, 5.2, 8.5), plus(KD, -0.6, 1.2, 3.3), plus(KD, 0, 0, -1.5), plus(KD, -0.2, 1.0, 0), 40, plus(KD, 0, 1.0, 0), 0, 'kran'],
        nahDing(w1('Uhr'), FP, 'uhrnah', 0.5, 0.22, 0.18), nah(w1('6000'), KD, 0.2, 'starrt', 1)] }),
    // Zahl zuerst: Schwarzkarte (SVG), dann Nacht eins Schrott, Nacht zwei Gold
    h5: () => ({ uhr: w1('Gold'), kumpel: () => ['kumpel_detektor', KS, 'detektor'],
      junk: [[fund.kron, F1, w1('Kronkorken') - 0.06, w1('Nacht', 1), 0.25]],
      ein: [halb(0, KS, -0.6, 'such'), halb(w0('Was'), KS, -0.9, 'such'), pov(S(1), F1), nahDing(w1('Kronkorken'), F1, 'fund', 0.3, 0.16), pov(w1('Nacht', 1), FP),
        nahDing(w1('Gold'), FP, 'uhrnah', 0.5, 0.22, 0.18)] }),
  };
  const H = HOOKS[opt.hook ?? 'standard']();

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name]
  const EIN = [
    ...H.ein,
    [S(2), V(3.2, 1.45, 3.75), V(3.4, 1.4, 3.55), V(5.3, 0.9, 2.3), V(5.3, 0.9, 2.3), 42, plus(PK, 0, 1, 0), 1, 'kiosk'],
    [T.kauft, plus(BOX, -0.3, 0.8, 1.15), plus(BOX, -0.25, 0.72, 1.0), plus(BOX, 0, 0.25, 0), plus(BOX, 0, 0.25, 0), 42, plus(BOX, 0, 0.3, 0), 0, 'paket'],
    halb(T.detektor, PK, -0.9, 'grins'),
    [T.n150, plus(BOX, 0.06, 0.22, 0.62), plus(BOX, 0.05, 0.2, 0.52), plus(BOX, 0, 0.18, 0.2), plus(BOX, 0, 0.18, 0.2), 38, plus(BOX, 0, 0.18, 0.21), 0, 'etikett'],
    [S(3), V(3.7, 1.6, 4.1), V(3.9, 1.55, 3.85), V(5.6, 1.15, 1.25), V(5.6, 1.15, 1.3), 50, plus(KW, 0, 1.2, 0), 1, 'tresen'],
    [T.hier, V(4.55, 1.62, 2.15), V(4.7, 1.6, 2.05), plus(WIRT, 0, 1.45, 0), plus(WIRT, 0, 1.45, 0), 38, plus(WIRT, 0, 1.5, 0), 0, 'wirt'],
    brillenBild(T.tresen, 0),
    halb(S(4), PK, -1.3, 'winkt', 1),
    [S(5), V(-3.3, 0.6, 3.6), V(-2.4, 0.6, 3.7), V(2, 0.5, -1), V(2.7, 0.5, -1), 44, V(0.5, 0.5, 0), 1, 'leer'],
    pov(T.p1, F1),
    nahDing(T.kron, F1, 'fund', 0.3, 0.16),
    pov(T.p2, F2),
    nahDing(T.alu, F2, 'fund', 0.3, 0.16),
    halb(T.p3, KS, 0.45, 'guertel'),
    brillenBild(S(6), 1),
    halb(T.ihr, KS, -0.6, 'idee'),
    [TAG_A, V(-2.6, 2.5, 5.6), V(-1.7, 2.25, 5.0), V(0.8, 0.2, 0.4), V(0.9, 0.2, 0.3), 44, V(0.5, 0.3, 0.8), 1, 'tag'],
    [T.handtuch, V(1.45, 0.95, 2.35), V(1.3, 0.82, 2.12), V(0.5, 0.05, 0.62), V(0.52, 0.05, 0.66), 42, V(0.5, 0.05, 0.7), 0, 'tuecher'],
    [RING_T, plus(RING_B, 0.2, 0.16, 0.36), plus(RING_B, 0.16, 0.13, 0.3), V(0.56, 0.01, 0.79), V(0.62, 0.0, 0.83), 34, 'ring', 0, 'ring'],
    pov(S(7), FP),
    nahDing(T.kleingeld, F4, 'muenzen', 0.5, 0.26, 0.2, 38),
    nahDing(T.ohrring, F5, 'ohrring', 0.36, 0.15, 0.1, 34),
    nahDing(T.uhr2, FP, 'uhr2', 0.48, 0.24, -0.2),
    [S(8), plus(KD, 0.1, 1.45, 2.3), plus(KD, 0.1, 1.45, 2.25), plus(KD, 0, 1.2, 0), plus(KD, 0, 1.2, 0), 45, 'handy', 1, 'handys'],
    [S(9), plus(KD, -0.35, 1.45, 2.2), plus(KD, -0.33, 1.45, 2.15), plus(KD, 0, 1.15, 0), plus(KD, 0, 1.15, 0), 45, 'handy', 1, 'handya'],
    [S(10), plus(FB, 0.7, 1.5, 1.6), plus(FB, 0.6, 1.5, 1.4), plus(FB, 0.05, 1.3, -1.1), plus(FB, 0.05, 1.3, -1.1), 42, plus(FB, 0.15, 1.4, -1.3), 1, 'amt'],
    [T.unterschrift, plus(FORM_B, 0.05, 0.42, 0.3), plus(FORM_B, 0.04, 0.38, 0.26), FORM_B, FORM_B, 38, FORM_B, 0, 'form'],
    [T.warten, plus(UHR_WAND, 0.05, -0.1, 0.9), plus(UHR_WAND, 0.04, -0.08, 0.8), UHR_WAND, UHR_WAND, 36, UHR_WAND, 0, 'wanduhr'],
    nah(S(11), plus(FB, 0.15, 0, -1.3), 0.15, 'beamter', 1),
    [S(12), plus(FB, -0.3, 1.5, 1.1), plus(FB, -0.28, 1.5, 1.05), plus(FB, 0.1, 1.15, -1), plus(FB, 0.1, 1.15, -1), 45, 'handy', 1, 'handyc'],
    pov(S(14), FP),
    total(T.graebtE, KD, -0.7, 'graben'),
    halb(T.schluessel, KD, 0.5, 'sucht'),
    total(gesamt - 0.9, KD, -0.7, 'graben'),
  ].sort((a, b) => a[0] - b[0]);

  // Graben: Spaten sticht im Takt, jeder Stich wirft Sand
  const GRABEN = [...(H.graben ? [H.graben] : []), [T.graebtE, T.schluessel], [gesamt - 0.9, gesamt + 1]];
  const TAKT = Math.PI / 7.1;
  const grabZeit = (t) => GRABEN.find(([a, b]) => t >= a && t < b);
  // Fundstücke: [Objekt, Stelle, ab, weg, Neigung]
  const junk = [...(H.junk ?? []), [fund.kron, F1, T.kron - 0.06, T.p2, 0.25], [fund.alu, F2, T.alu - 0.06, S(6), 0]];
  const wolken = [];
  for (const [, p, t0] of junk) wolken.push({ t: t0, p, k: 1 });
  wolken.push({ t: H.uhr, p: FP, k: 1.3 }, { t: T.uhr2 + 0.1, p: FP, k: 1.3 }, { t: T.kleingeld - 0.05, p: F4, k: 1.5 }, { t: T.ohrring - 0.05, p: F5, k: 0.7 });
  for (const [a, b] of GRABEN) for (let t0 = a + TAKT * 0.15; t0 < Math.min(b, gesamt); t0 += TAKT) wolken.push({ t: t0, p: SP.clone(), k: 0.8, wurf: true });
  const SPN = 18, spGeo = new THREE.BufferGeometry(), spPos = new Float32Array(wolken.length * SPN * 3);
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  szene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: weich, size: 0.02, transparent: true, depthWrite: false, color: '#cdb995', opacity: 0.9 })));
  const spRicht = wolken.map((w) => Array.from({ length: SPN }, () => w.wurf ? V(-0.5 - zufall() * 0.5, 0.9 + zufall() * 0.9, -0.2 - zufall() * 0.4) : V((zufall() - 0.5) * 0.9, 0.7 + zufall() * 1.1, (zufall() - 0.5) * 0.9)));

  // Uhr: Position je nach Zeit (null = unsichtbar); im Sand liegt sie schräg mit dem Blatt nach oben
  const uhrAus = (t0, t) => plus(FP, 0, lerp(-0.045, 0.012, backOut((t - t0) / 0.55)), 0);
  const uhrPos = (t) => {
    if (t >= H.uhr - 0.05 && t < S(2)) return uhrAus(H.uhr, t);
    if (t >= T.uhr2 && t < S(10)) return uhrAus(T.uhr2 + 0.1, t);
    if (t >= S(10) && t < S(14)) return UB;
    return null;
  };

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
    const puls = (t0, d, s) => Math.max(0, 1 - Math.abs(t - t0) / d) * s;
    const stoss = puls(H.uhr, 0.3, 0.01) + puls(T.uhr2 + 0.1, 0.3, 0.01) + puls(T.meine, 0.35, 0.03);
    cam.position.add(V(n(1.3) * 0.007 + n(31) * stoss, n(1.7, 2) * 0.007 + n(27) * stoss, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    kuppel.position.copy(cam.position);
    const rechts = V(1, 0, 0).applyQuaternion(cam.quaternion); rechts.y = 0; rechts.normalize();
    const zuCam = cam.position.clone().setY(0);
    const istPov = nm === 'pov', handyAn = nm.startsWith('handy');

    // Uhr zuerst (Fokus und Licht hängen daran)
    const up = uhrPos(t);
    let fok = fok0;
    if (fok === 'uhr') fok = up ?? FP;
    if (fok === 'ring') fok = fund.ring.position;
    const fokAbstand = fok === 'handy' ? 0.3 : cam.position.distanceTo(fok);
    bokeh.uniforms.focus.value = fokAbstand;

    // Tag / Nacht / Fundbüro
    const istTag = t >= TAG_A && t < TAG_B, imAmt = cam.position.x > 30;
    tag.visible = istTag;
    kuppelM.map = istTag ? himmelTag : himmelNacht; sterne.visible = !istTag; mondKugel.visible = halo.visible = !istTag;
    szene.fog.color.copy(istTag ? NEBEL_T : NEBEL_N); szene.fog.density = istTag ? 0.012 : imAmt ? 0.004 : 0.03;
    himmel.color.set(istTag ? '#cfe6ff' : imAmt ? '#eef2f8' : '#6a7cb4'); himmel.groundColor.set(istTag ? '#b89a6a' : imAmt ? '#8a8478' : '#2a2018'); himmel.intensity = istTag ? 1.3 : imAmt ? 0.9 : 0.6;
    sonne.intensity = istTag ? 2.6 : 0; mond.intensity = istTag ? 0 : 0.85; mond.castShadow = !istTag;
    wasserM.color.set(istTag ? '#2f7fa8' : '#0d2236'); strasse.visible = !istTag;
    nebel.forEach((m, i) => { m.visible = !istTag; m.position.x = m.userData.x0 + Math.sin(t * 0.15 + i) * 0.8; });
    W.kLicht.intensity = istTag ? 0 : 2.5; W.kioskM.emissiveIntensity = istTag ? 0 : 1.0;
    // Kims Stirnlampe: nachts draußen, bei Nahaufnahmen stark gedimmt (sonst brennt alles weiß aus)
    const amKiosk = (t >= S(2) && t < S(5) && !istPov) || ['brillen', 'wirt', 'tresen'].includes(nm);
    kimLampe.intensity = istTag || imAmt || handyAn || amKiosk ? 0 : 3.2 * clamp((fokAbstand / 1.8) ** 2, 0.08, 1);
    bloom.strength = istTag ? 0.2 : fokAbstand < 0.8 ? 0.25 : 0.5;
    r.toneMappingExposure = istTag ? 1.0 : imAmt ? 0.95 : 1.15;
    finish.uniforms.look.value = istTag ? 0.4 : 1;

    // Kumpel: nicht in der Detektor-Sicht
    let kName = null, kPos = KD.clone(), hand = null; // hand: 'spaten' | 'detektor' | 'winken' | 'guertel'
    if (istPov || istTag || imAmt || nm === 'brillen') kName = null;
    else if (t < S(2)) { [kName, kPos, hand] = H.kumpel(t); kPos = kPos.clone(); }
    else if (t < S(3)) { kPos = PK.clone(); kName = t < T.detektor ? 'kumpel_grins' : 'kumpel_detektor'; hand = t < T.detektor ? null : 'detektor'; }
    else if (t < S(4)) { kPos = KW.clone(); kName = 'kumpel_detektor'; hand = 'detektor'; }
    else if (t < S(5)) { kPos = PK.clone(); kName = 'kumpel_winkt'; hand = 'winken'; }
    else if (t < S(7)) { kPos = KS.clone(); kName = t >= S(6) ? 'kumpel_idee' : t >= T.p3 ? 'kumpel_verlegen' : 'kumpel_detektor'; hand = t >= S(6) ? null : t >= T.p3 ? 'guertel' : 'detektor'; }
    else if (t < S(8)) { kName = 'kumpel_graebt'; hand = 'spaten'; }
    else if (t < S(10)) { kName = t < T.meine ? 'kumpel_jubelt' : 'kumpel_sorge'; }
    else if (t >= S(14)) { kName = t >= T.schluessel && t < gesamt - 0.9 ? 'kumpel_sucht' : t >= T.graebtE ? 'kumpel_graebt2' : 'kumpel_graebt'; hand = kName === 'kumpel_sucht' ? null : 'spaten'; }
    kumpel.visible = !!kName;
    const grab = grabZeit(t);
    if (kName) {
      zeigeFigur(kumpel, kName, kPos, cam, { zeit: t, wippen: grab && hand === 'spaten' ? 0.01 : kName === 'kumpel_jubelt' ? 0.03 : 0 });
      kumpel.material.color.set('#d6d6e8');
    }
    const vorn = zuCam.clone().sub(kPos.clone().setY(0)).normalize();
    // Stirnlampe des Kumpels
    const lampeAn = !!kName && !istTag && !imAmt;
    kopfLampe.intensity = lampeAn ? 1.6 : 0; kopfPunkt.visible = lampeAn;
    if (lampeAn) {
      const kopf = kPos.clone().add(V(0, 1.62, 0)).addScaledVector(vorn, 0.06);
      kopfPunkt.position.copy(kopf); kopfLampe.position.copy(kopf);
      kopfLampe.target.position.copy(kPos.equals(KD) ? FP : kPos.clone().addScaledVector(vorn, 1.5)); kopfLampe.target.updateMatrixWorld();
    }

    // Spaten: in der Hand beim Graben, sonst neben dem Loch im Sand
    const amLoch = !istTag && !imAmt && (t < S(2) || (t >= S(7) && t < S(10)) || t >= S(14));
    spa.grp.visible = amLoch;
    if (amLoch) {
      if (hand === 'spaten') {
        if (grab) {
          const stich = -0.07 + 0.13 * Math.abs(Math.sin((t - grab[0]) * 7.1));
          const oben = kPos.clone().add(V(0, 1.0 + stich * 0.8, 0)).addScaledVector(vorn, 0.12).addScaledVector(rechts, 0.04);
          spa.setze(oben, SP.clone().add(V(0, stich, 0)));
        } else {
          const spitze = kPos.clone().addScaledVector(rechts, 0.3).addScaledVector(vorn, 0.25).setY(-0.04);
          spa.setze(spitze.clone().add(V(0, 0.95, 0)).addScaledVector(rechts, -0.08), spitze);
        }
      } else spa.setze(plus(SP, 0.55, 0.02, -0.2), plus(SP, -0.35, 0.02, 0.05));
    }
    // Detektor des Kumpels
    detK.grp.visible = !istTag && !imAmt && !istPov && ((t < S(2)) || (t >= T.detektor && t < S(10)) || t >= S(14));
    if (detK.grp.visible) {
      if (hand === 'guertel') {
        // die Spule klebt am eigenen Gürtel
        detK.grp.scale.setScalar(1);
        detK.setze(kPos.clone().add(V(0, 0.98, 0)).addScaledVector(vorn, 0.05).addScaledVector(rechts, 0.2), kPos.clone().add(V(0, 0.95, 0)).addScaledVector(vorn, 0.14));
      } else if (hand === 'detektor' || hand === 'winken') {
        const links = hand === 'winken' ? -1 : 1;
        const griff = kPos.clone().addScaledVector(rechts, 0.2 * links).add(V(0, hand === 'winken' ? 0.72 : 0.98, 0)).addScaledVector(vorn, 0.05);
        const sp = kPos.clone().addScaledVector(rechts, 0.32 * links).addScaledVector(vorn, 0.75).setY(0.06 + Math.sin(t * 3) * 0.01);
        detK.setze(griff, sp);
        detK.grp.scale.setScalar(t < T.detektor + 0.35 ? Math.max(0.001, backOut((t - T.detektor) / 0.35)) : 1);
      } else { detK.grp.scale.setScalar(1); detK.setze(V(kPos.x - 0.75, 0.06, kPos.z + 0.6), V(kPos.x - 1.05, 0.02, kPos.z - 0.05)); }
    }
    // Kims Detektor (POV)
    detP.grp.visible = istPov;
    if (istPov) {
      const vor = V(0, 0, -1).applyQuaternion(cam.quaternion), hoch = V(0, 1, 0).applyQuaternion(cam.quaternion);
      const griff = cam.position.clone().addScaledVector(rechts, -0.17).addScaledVector(hoch, -0.3).addScaledVector(vor, 0.32);
      const ziel = fok0.clone().addScaledVector(rechts, Math.sin((t - a0) * 5) * 0.07).add(V(0, 0.05, 0));
      detP.setze(griff, ziel);
      detP.schirm.emissiveIntensity = t - a0 < 0.45 ? 4 * (Math.floor((t - a0) * 10) % 2) + 0.6 : 0.6;
    }

    // Paket an der Kiosk-Ecke
    paket.visible = t >= S(2) && t < S(3); paketLicht.intensity = paket.visible ? 2.2 : 0;
    klappen.forEach((p) => { p.rotation.x = p.userData.s * raus((t - T.kauft) / 0.35) * 2.2; });

    // Beamter, Wanduhr, Formular
    beamter.visible = imAmt && t >= S(10) && t < S(14);
    if (beamter.visible) { zeigeFigur(beamter, t >= S(11) ? 'beamter_zeigt' : 'beamter', plus(FB, 0.15, 0, -1.3), cam, { zeit: t }); beamter.material.color.set('#f6f0ea'); }
    const zt = clamp(t - T.warten, 0, S(11) - T.warten);
    FBX.zeiger[0].rotation.z = -(4.1 + zt * 0.8); FBX.zeiger[1].rotation.z = -(1.3 + zt * 9.5);
    FBX.formular.position.copy(plus(FB, 0.1, 1.066, -0.7)).lerp(FORM_B, raus((t - T.formular) / 0.4)); FBX.formular.rotation.z = lerp(0.1, -0.15, raus((t - T.formular) / 0.4));
    const fk = Math.round(clamp((t - T.unterschrift - 0.1) / 0.9) * 20) / 20;
    if (fk !== FBX.formZ.k) { FBX.formZ.k = fk; FBX.formTex.userData.neu(); }
    // Kioskwirt hinter dem Tresen, Badegäste am Tag
    wirt.visible = !istTag && !imAmt && !istPov && nm !== 'brillen' && t < S(7);
    if (wirt.visible) { zeigeFigur(wirt, 'wirt', WIRT, cam, { zeit: t + 3 }); wirt.material.color.set('#e8dccf'); }
    gaeste.forEach(({ m, n, p }, i) => { m.visible = istTag; if (istTag) { zeigeFigur(m, n, p, cam, { zeit: t + i * 2 }); m.material.color.set('#ffffff'); } });
    W.bojen.forEach((b, i) => { b.position.y = WASSER_Y + Math.sin(t * 1.6 + i * 0.7) * 0.025; });

    // Uhr
    fund.uhr.visible = !!up;
    if (up) { fund.uhr.position.copy(up); fund.uhr.rotation.set(-Math.PI / 2 + 0.45, 0, 0.5); }
    // Schrott: taucht auf und bleibt schräg im Sand liegen
    junk.forEach(([o]) => { o.visible = false; }); // ein Objekt kann mehrere Auftritte haben
    junk.forEach(([o, p, t0, t1, neig]) => {
      if (t < t0 || t >= t1) return;
      o.visible = true;
      const q = backOut((t - t0) / 0.4);
      o.rotation.set(neig + (1 - clamp((t - t0) / 0.4)) * 1.5, 0.6, 0.15);
      o.position.copy(plus(p, 0, lerp(-0.03, 0.008, q), 0));
    });
    fund.kleingeld.forEach((m, i) => {
      const t0 = T.kleingeld - 0.05 + i * 0.03; m.visible = t >= t0 && t < S(8);
      const a = i / 7 * 6.283, q = clamp((t - t0) / 0.55);
      m.position.copy(F4).add(V(Math.cos(a) * 0.09 * q, Math.sin(q * Math.PI) * 0.12 + 0.0018, Math.sin(a) * 0.09 * q));
      m.rotation.set((1 - q) * (8 + i), i, (1 - q) * 3); // landet flach
    });
    fund.ohrring.visible = t >= T.ohrring - 0.05 && t < S(8);
    fund.ohrring.position.copy(F5).add(V(0, lerp(-0.02, 0.03, backOut((t - T.ohrring) / 0.4)), 0)); fund.ohrring.rotation.set(0, t * 1.2, 0.2);
    fund.ring.visible = istTag;
    { const q = raus((t - RING_T - 0.2) / 0.6), s = clamp((t - RING_T - 1.0) / 0.4); const p = RING_A.clone().lerp(RING_B, q); p.y -= s * 0.03; fund.ring.position.copy(p); fund.ring.rotation.set(0.2, q * 2, 0); }

    // Funkeln: klein und gezielt
    const funkelZiel = ['uhrnah', 'uhrsand', 'uhr2'].includes(nm) && up ? up : nm === 'brillen' ? W.brillen[1].position : nm === 'ohrring' ? fund.ohrring.position : nm === 'ring' && istTag ? fund.ring.position : null;
    funkel.visible = !!funkelZiel;
    if (funkelZiel) { funkel.position.copy(funkelZiel).add(V(0.012, 0.018, 0.01)); funkel.scale.setScalar(0.018 + 0.03 * Math.max(0, Math.sin(t * 5)) ** 6); funkel.material.rotation = t * 0.8; }

    // Sandwolken
    wolken.forEach((s, si) => {
      const dt = t - s.t;
      spRicht[si].forEach((v, j) => {
        const o = (si * SPN + j) * 3;
        if (dt < 0 || dt > 0.7 || istTag) { spPos[o + 1] = -50; return; }
        spPos[o] = s.p.x + v.x * dt * s.k * 0.5; spPos[o + 1] = v.y * dt * Math.sqrt(s.k) * 0.9 - 4.9 * dt * dt; spPos[o + 2] = s.p.z + v.z * dt * s.k * 0.5;
        if (spPos[o + 1] < 0) spPos[o + 1] = -50;
      });
    });
    spGeo.attributes.position.needsUpdate = true;

    // Wasser
    const wp = wGeo.attributes.position, wa = wp.array;
    for (let i = 0; i < wa.length; i += 3) { const x = wBasis[i], z = wBasis[i + 2]; wa[i + 1] = Math.sin(x * 1.1 + t * 1.3) * 0.02 + Math.sin(z * 1.7 - t * 1.6 + x * 0.4) * 0.015; }
    wp.needsUpdate = true; wGeo.computeVertexNormals();

    // Kims Hand mit Handy
    handy.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = nm.startsWith('handys') ? 'story' : nm === 'handya' ? 'a' : 'c';
      const zeiten = { story: [nm === 'handys1' ? 0 : T.meine], a: [S(9) + 0.15, S(9) + 0.9, T.unter, T.fundbuero], c: [T.n25, T.n165, T.n190, T.detC, T.klg, T.n54] }[modus];
      const anz = zeiten.filter((x) => t >= x).length;
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = (nm === 'handys1' ? -0.002 : -0.03) + Math.sin(t * 2.1) * 0.002;
      zeigeFigur(arm, 'arm_kim', V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set(imAmt ? '#ece6e0' : '#d8d4e4');
    }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
