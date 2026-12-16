// 3D-Szene Folge 15 (Metalldetektor): Badesee bei Nacht, Strand mit Steg, Rettungsturm und Kiosk,
// Rückblende am Tag (Handtücher), Fundbüro als eigenes Set bei x=40. Basis: videos/brunnen/drei.mjs.
// Alles ist eine reine Funktion der Zeit t (zeichne(t)).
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
const flaeche = (w, h, m, x, y, z, rx = 0, ry = 0) => netz(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry, 0, false);

// ---------- Texturen ----------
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
const rausch = (g, w, h, n, f) => { for (let i = 0; i < n; i++) { g.fillStyle = f(); g.fillRect(zufall() * w, zufall() * h, 2 + zufall() * 3, 2 + zufall() * 3); } };
const sandTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b8a37e'; g.fillRect(0, 0, w, h);
  rausch(g, w, h, 40000, () => { const v = 140 + zufall() * 70; return `rgba(${v},${v * 0.9},${v * 0.72},0.35)`; });
  for (let i = 0; i < 90; i++) { const x = zufall() * w, y = zufall() * h; g.fillStyle = 'rgba(90,70,45,0.18)'; g.beginPath(); g.ellipse(x, y, 9, 15, zufall() * 3, 0, 7); g.fill(); } // Fußspuren
}, [24, 24]);
const himmelNacht = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04060e'); gr.addColorStop(0.42, '#0c1430'); gr.addColorStop(0.5, '#22305a'); gr.addColorStop(0.56, '#121a34'); gr.addColorStop(1, '#0b1020'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const himmelTag = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d86d6'); gr.addColorStop(0.45, '#8cc4ef'); gr.addColorStop(0.5, '#d9eefa'); gr.addColorStop(1, '#c9b48a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const funkelTex = tex(128, 128, (g) => { g.translate(64, 64); for (const [l, b] of [[62, 5], [30, 3]]) for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4 * (k ? 2 : 1)); const gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-l, -b / 2, l * 2, b); } });
const streifen = (a, b, n = 8) => tex(128, 256, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * h / n, w, h / n); } g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });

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
const KN = V(0.6, -0.7, 0.5); // Kumpel kniend (Beine stecken im Sand)
const FP = V(0.62, 0, 0.84); // Fundstelle der Uhr (= Handtuchplatz)
const PK = V(5.4, 0, 2.2), BOX = V(4.85, 0, 2.75), KI = V(7.4, 0, 1.6); // Kiosk-Ecke (Kauf)
const KS = V(1.7, 0, -0.2); // Kumpel stehend bei der Suche
const SB = V(-1.3, 0, 0.5); // Schild Badeschluss
const F1 = V(-0.45, 0, 1.55), F2 = V(0.25, 0, 2.05), F3 = V(1.25, 0, 0.55), F4 = V(-0.15, 0, 1.25), F5 = V(1.05, 0, 1.6);
const FB = V(40, 0, 0), UB = V(40.12, 1.075, -0.42); // Fundbüro, Uhr auf der Theke
const WASSER_Y = -0.06;
const sandY = (x, z) => (z < -0.8 ? (z + 0.8) * 0.1 : 0) + Math.sin(x * 1.3) * Math.sin(z * 1.7) * 0.008;

function welt(szene) {
  G = szene;
  // Sand mit Gefälle ins Wasser
  const sGeo = new THREE.PlaneGeometry(60, 60, 120, 120); sGeo.rotateX(-Math.PI / 2);
  const sp = sGeo.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sandY(sp.getX(i), sp.getZ(i))); sGeo.computeVertexNormals();
  const sand = netz(sGeo, new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 }), 0, 0, 0, 0, 0, 0, false); sand.receiveShadow = true;
  // Ufer gegenüber: Hügel und Baumreihe
  const baumM = std('#0a1410', { roughness: 1 });
  for (let i = 0; i < 70; i++) { const x = -45 + i * 1.3 + zufall() * 0.8, h = 3 + zufall() * 4; netz(new THREE.ConeGeometry(0.9 + zufall() * 0.6, h, 7), baumM, x, h / 2 + 0.2, -36 - zufall() * 3, 0, 0, 0, false); }
  netz(new THREE.BoxGeometry(100, 1.2, 8), baumM, 0, 0.1, -38, 0, 0, 0, false);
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
  // Schild „Badeschluss“
  zyl(0.035, 0.035, 1.3, '#5a5e66', SB.x, 0.65, SB.z, 8);
  const schildTex = tex(512, 320, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f4f9a'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#1f4f9a'; g.textAlign = 'center'; g.font = `900 66px ${SCHRIFT}`; g.fillText('BADESCHLUSS', w / 2, 112); g.font = `900 92px ${SCHRIFT}`; g.fillText('20 UHR', w / 2, 220); g.fillStyle = '#c0392b'; g.font = `800 34px ${SCHRIFT}`; g.fillText('Betreten auf eigene Gefahr', w / 2, 284); });
  kiste(0.82, 0.52, 0.03, new THREE.MeshStandardMaterial({ color: '#ddd' }), SB.x, 1.32, SB.z - 0.02);
  flaeche(0.78, 0.49, new THREE.MeshStandardMaterial({ map: schildTex, roughness: 0.6 }), SB.x, 1.32, SB.z + 0.0, 0, 0);
  // Kiosk mit warmem Licht
  const kioskTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd38a'; g.fillRect(60, 170, w - 120, 200); g.fillStyle = '#c0392b'; g.fillRect(0, 40, w, 90); g.fillStyle = '#fff'; g.font = `900 70px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('KIOSK', w / 2, 110); g.fillStyle = '#5a3a20'; for (let i = 0; i < 6; i++) g.fillRect(90 + i * 60, 300, 40, 60); });
  const kioskLicht = tex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf8a'; g.fillRect(60, 170, w - 120, 200); g.fillStyle = '#ff6a5a'; g.fillRect(0, 40, w, 90); });
  const kioskM = new THREE.MeshStandardMaterial({ map: kioskTex, emissiveMap: kioskLicht, emissive: '#ffffff', emissiveIntensity: 1.2, roughness: 0.8 });
  const dunkel = std('#3a332c');
  netz(new THREE.BoxGeometry(1.8, 2.3, 2.4), [kioskM, dunkel, dunkel, dunkel, dunkel, kioskM], KI.x, 1.15, KI.z, 0, -Math.PI / 2);
  netz(new THREE.BoxGeometry(0.9, 0.05, 2.6), new THREE.MeshStandardMaterial({ map: streifen('#c0392b', '#f2efe8', 10), roughness: 0.8 }), KI.x - 1.35, 2.0, KI.z, 0, 0, -0.35);
  const kLicht = new THREE.PointLight('#ffb36b', 7, 7, 1.4); kLicht.position.set(KI.x - 1.4, 1.6, KI.z); szene.add(kLicht);
  zyl(0.22, 0.2, 0.75, '#2f6a3a', KI.x - 1.3, 0.375, KI.z + 1.6, 16); // Mülleimer
  // Schilf am Ufer
  const schilfM = std('#2c3b22', { roughness: 1 });
  for (let i = 0; i < 60; i++) { const x = -9 + zufall() * 4.5, z = -1.2 - zufall() * 1.2, h = 0.6 + zufall() * 0.8; netz(new THREE.ConeGeometry(0.012, h, 4), schilfM, x, h / 2 + sandY(x, z), z, (zufall() - 0.5) * 0.3, 0, (zufall() - 0.5) * 0.3, false); }
  return { kLicht, kioskM };
}

// ---------- Tagsüber: Handtücher und Schirme ----------
function liegewiese(szene) {
  const grp = new THREE.Group(); szene.add(grp); G = grp;
  const TUECHER = [[0.35, 0.5, 0.75, 1.6, 0.1, '#e84a5f', '#f6d55c'], [-1.2, 0.9, 0.8, 1.7, -0.2, '#3caea3', '#f2efe8'], [1.9, 1.3, 0.75, 1.6, 0.3, '#f6a04d', '#f2efe8'], [-0.4, 2.6, 0.8, 1.7, 0.05, '#20639b', '#f6d55c'], [2.6, -0.3, 0.7, 1.5, -0.15, '#8e5ea2', '#f2efe8'], [-2.6, 0.0, 0.8, 1.6, 0.25, '#ed553b', '#173f5f'], [1.2, 3.2, 0.8, 1.6, -0.3, '#3caea3', '#f6d55c'], [-2.2, 2.4, 0.75, 1.6, 0.4, '#f6d55c', '#20639b']];
  for (const [x, z, w, h, r, a, b] of TUECHER) flaeche(w, h, new THREE.MeshStandardMaterial({ map: streifen(a, b), roughness: 0.95 }), x, 0.006 + sandY(x, z), z, -Math.PI / 2, 0).rotation.z = r;
  for (const [x, z, f] of [[-0.6, 0.2, '#e84a5f'], [2.3, 0.6, '#20639b'], [-1.9, 1.7, '#f6d55c'], [1.6, 2.6, '#3caea3']]) {
    zyl(0.02, 0.02, 2.0, '#ddd', x, 1.0, z, 8);
    const s = netz(new THREE.ConeGeometry(1.0, 0.35, 12), std(f, { side: THREE.DoubleSide }), x, 2.0, z); s.castShadow = true;
  }
  kiste(0.35, 0.3, 0.25, '#2a6fdb', -1.0, 0.15, 1.6); kiste(0.5, 0.25, 0.3, '#f2efe8', 2.2, 0.12, 1.9); // Kühltasche, Tasche
  return grp;
}

// ---------- Fundbüro ----------
function fundbuero(szene) {
  G = szene;
  const boden = tex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#9a978f' : '#b8b4aa'; g.fillRect(x * 64, y * 64, 64, 64); } }, [4, 4]);
  flaeche(8, 8, new THREE.MeshStandardMaterial({ map: boden, roughness: 0.5 }), FB.x, 0.002, FB.z, -Math.PI / 2).receiveShadow = true;
  const wand = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#c9d4c6'; g.fillRect(0, 0, w, h); rausch(g, w, h, 3000, () => `rgba(0,0,0,${zufall() * 0.06})`);
    g.fillStyle = '#2b3a33'; g.fillRect(300, 26, 424, 74); g.fillStyle = '#f0d27a'; g.font = `900 56px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('FUNDBÜRO', w / 2, 84);
    for (const y of [210, 330, 450]) { g.fillStyle = '#6b5238'; g.fillRect(40, y, 560, 12); }
    const farben = ['#c0392b', '#2f6fb3', '#1f9d55', '#e0901a', '#8e5ea2', '#3a332c'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 60 + i * 60, y = 210 + r * 120; g.fillStyle = farben[(i + r * 2) % 6]; if ((i + r) % 3 === 0) { g.fillRect(x + 20, y - 92, 8, 92); g.beginPath(); g.arc(x + 24, y - 92, 16, Math.PI, 0); g.fill(); } else if ((i + r) % 3 === 1) { g.beginPath(); g.roundRect(x, y - 56, 48, 56, 10); g.fill(); } else { g.beginPath(); g.arc(x + 24, y - 30, 24, 0, 7); g.fill(); g.beginPath(); g.arc(x + 24, y - 62, 15, 0, 7); g.fill(); } g.fillStyle = '#f2efe6'; g.fillRect(x + 8, y - 18, 30, 12); }
    g.fillStyle = '#f2efe6'; g.fillRect(700, 170, 250, 300); g.fillStyle = '#2a2622'; g.font = `900 34px ${SCHRIFT}`; g.fillText('FINDERLOHN', 825, 225); g.font = `700 26px ${SCHRIFT}`; g.fillText('§ 971 BGB', 825, 265);
    g.fillStyle = '#7a746c'; for (let i = 0; i < 6; i++) g.fillRect(730, 300 + i * 26, 190 - (i % 3) * 30, 10);
  });
  flaeche(8, 4, new THREE.MeshStandardMaterial({ map: wand, roughness: 0.9 }), FB.x, 2, FB.z - 2.2);
  const seite = std('#bcc8b8', { roughness: 0.9, side: THREE.DoubleSide });
  flaeche(6, 4, seite, FB.x - 3, 2, FB.z + 0.6, 0, Math.PI / 2); flaeche(6, 4, seite, FB.x + 3, 2, FB.z + 0.6, 0, -Math.PI / 2);
  flaeche(8, 6, std('#e8e6df', { side: THREE.DoubleSide }), FB.x, 3.6, FB.z + 0.6, Math.PI / 2);
  // Theke
  kiste(2.6, 1.0, 0.6, std('#8a6f55', { roughness: 0.7 }), FB.x, 0.5, FB.z - 0.55, 0, 0.02);
  kiste(2.7, 0.06, 0.7, std('#5a4634', { roughness: 0.4 }), FB.x, 1.03, FB.z - 0.55, 0, 0.01);
  // Telefon
  const tel = new THREE.Group(); tel.position.set(FB.x - 0.8, 1.06, FB.z - 0.5); szene.add(tel); G = tel;
  kiste(0.22, 0.08, 0.17, std('#b8352b', { roughness: 0.4 }), 0, 0.04, 0, 0, 0.02);
  const hoerer = kiste(0.26, 0.05, 0.06, std('#9e2b22', { roughness: 0.4 }), 0, 0.105, 0, 0, 0.02);
  G = szene;
  // Lampe
  kiste(1.4, 0.05, 0.25, new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4e0', emissiveIntensity: 2 }), FB.x, 3.5, FB.z - 0.3);
  const licht = new THREE.PointLight('#fff1dc', 10, 9, 1.2); licht.position.set(FB.x, 3.0, FB.z - 0.1); szene.add(licht);
  const spot = new THREE.SpotLight('#fff1dc', 12, 6, 0.6, 0.6, 1.2); spot.position.set(FB.x + 0.4, 3.2, FB.z + 0.8); spot.target.position.set(FB.x, 1, FB.z - 0.5); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); szene.add(spot, spot.target);
  return { hoerer };
}

// ---------- Detektor ----------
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

// ---------- Fundstücke ----------
function fundstuecke(szene, envMap) {
  const gold = std('#d9b04a', { metalness: 1, roughness: 0.3, envMap, envMapIntensity: 0.9 });
  const silber = std('#d8dce2', { metalness: 1, roughness: 0.25, envMap, envMapIntensity: 2 });
  const neu = () => { const g = new THREE.Group(); szene.add(g); G = g; return g; };
  // Uhr: Gehäuse, Zifferblatt, Glieder-Armband
  const uhr = neu();
  zyl(0.032, 0.032, 0.012, gold, 0, 0, 0, 40).rotation.x = Math.PI / 2;
  netz(new THREE.TorusGeometry(0.031, 0.004, 10, 40), gold, 0, 0, 0.006);
  const blatt = tex(256, 256, (g, w, h) => { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = '#2a2622'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } g.save(); g.translate(128, 128); g.rotate(1.9); g.fillRect(-5, -70, 10, 80); g.rotate(2.6); g.fillRect(-3, -100, 6, 110); g.restore(); g.fillStyle = '#b8892a'; g.font = `800 22px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('AUTOMATIC', 128, 180); });
  netz(new THREE.CircleGeometry(0.028, 40), new THREE.MeshStandardMaterial({ map: blatt, roughness: 0.5, color: '#b8b2a6' }), 0, 0, 0.0065, 0, 0, 0, false);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kiste(0.03, 0.012, 0.008, gold, 0, s * (0.04 + i * 0.013), -0.002 - i * 0.002 * i);
  uhr.scale.setScalar(1.25);
  // Kronkorken, Alufolie, Zelthering
  const kron = neu(); zyl(0.017, 0.015, 0.006, std('#c0392b', { metalness: 0.6, roughness: 0.4 }), 0, 0, 0, 18).rotation.x = 0.4;
  const alu = neu(); const aGeo = new THREE.IcosahedronGeometry(0.035, 1); const ap = aGeo.attributes.position; for (let i = 0; i < ap.count; i++) ap.setXYZ(i, ap.getX(i) * (0.7 + zufall() * 0.5), ap.getY(i) * (0.6 + zufall() * 0.5), ap.getZ(i) * (0.7 + zufall() * 0.5)); aGeo.computeVertexNormals();
  netz(aGeo, std('#cfd3d8', { metalness: 1, roughness: 0.35, flatShading: true, envMap, envMapIntensity: 1.5 }));
  const hering = neu(); hering.scale.setScalar(2); zyl(0.004, 0.002, 0.2, silber, 0, 0, 0, 8); netz(new THREE.TorusGeometry(0.014, 0.003, 6, 16, Math.PI), silber, 0.014, 0.1, 0);
  // Kleingeld, Ohrring
  const kleingeld = Array.from({ length: 7 }, (_, i) => { const g = neu(); zyl(0.013, 0.013, 0.003, i % 3 ? std('#c97f45', { metalness: 0.95, roughness: 0.3, envMap, envMapIntensity: 1.6 }) : gold, 0, 0, 0, 20); return g; });
  const ohrring = neu(); netz(new THREE.TorusGeometry(0.012, 0.0025, 10, 30), gold); const perle = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), std('#f6f1e6', { roughness: 0.2, envMap })); perle.position.set(0, -0.016, 0); ohrring.add(perle);
  const ring = neu(); netz(new THREE.TorusGeometry(0.014, 0.0035, 14, 40), gold, 0, 0, 0, Math.PI / 2);
  G = szene;
  return { uhr, kron, alu, hering, kleingeld, ohrring, ring };
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#0b1022');
  const NEBEL_N = new THREE.Color('#0d1428'), NEBEL_T = new THREE.Color('#bcd8ee');
  szene.fog = new THREE.FogExp2(NEBEL_N.clone(), 0.03);
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 140); szene.add(cam);

  const himmel = new THREE.HemisphereLight('#5a6a9a', '#2a2018', 0.55); szene.add(himmel);
  const mond = new THREE.DirectionalLight('#9fb4ff', 0.75); mond.position.set(-6, 10, -12); mond.target.position.set(0.5, 0, 0.8);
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
  for (let i = 0; i < 800; i++) { const a = zufall() * 6.28, h = 0.12 + zufall() * 0.88; sb.push(Math.cos(a) * 55 * Math.sqrt(1 - h * h), h * 55, Math.sin(a) * 55 * Math.sqrt(1 - h * h)); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sb, 3));
  const sterne = new THREE.Points(sg, new THREE.PointsMaterial({ map: weich, size: 0.3, transparent: true, depthWrite: false, fog: false, color: '#dfe6ff' })); kuppel.add(sterne);
  G = szene;
  const mondKugel = netz(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f1e2', fog: false }), -9, 8, -44, 0, 0, 0, false);
  const W = welt(szene), tag = liegewiese(szene), FBX = fundbuero(szene);
  G = szene;

  const pmrem = new THREE.PMREMGenerator(r), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: himmelNacht, side: THREE.BackSide })));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffd9a0' : '#e9f0ff' })); l.position.set(Math.cos(a) * 8, 1 + (i % 4) * 0.8, Math.sin(a) * 8); env.add(l); }
  const envMap = pmrem.fromScene(env, 0.03).texture;

  // Wasser mit Wellen und Mondstraße
  const wGeo = new THREE.PlaneGeometry(90, 44, 90, 44); wGeo.rotateX(-Math.PI / 2);
  const wBasis = wGeo.attributes.position.array.slice();
  const wasserM = new THREE.MeshStandardMaterial({ color: '#0f2438', roughness: 0.08, metalness: 0.4, envMap, envMapIntensity: 1.2 });
  const wasser = netz(wGeo, wasserM, 0, WASSER_Y, -23.4, 0, 0, 0, false);
  const mondStrasse = tex(128, 512, (g, w, h) => { for (let i = 0; i < 160; i++) { const y = zufall() * h, b = (1 - y / h) * 0.5 + 0.5, br = 10 + zufall() * 60 * (y / h); g.fillStyle = `rgba(255,248,220,${0.25 + zufall() * 0.6})`; g.fillRect(w / 2 - br / 2 + (zufall() - 0.5) * 30 * (y / h), y, br, 2 + zufall() * 3); } });
  const strasse = flaeche(5, 40, new THREE.MeshBasicMaterial({ map: mondStrasse, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.55 }), -5.2, WASSER_Y + 0.01, -23, -Math.PI / 2, 0);
  strasse.rotation.z = -0.17;

  const fund = fundstuecke(szene, envMap);
  const funkel = new THREE.Sprite(new THREE.SpriteMaterial({ map: funkelTex, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); szene.add(funkel);

  // Figuren, Detektoren, Paket
  const kumpel = figur(1.72), beamter = figur(1.7);
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;
  const detK = detektor(szene), detP = detektor(szene);
  const kopfLampe = new THREE.SpotLight('#fff3da', 0, 8, 0.38, 0.55, 1.3); szene.add(kopfLampe, kopfLampe.target);
  const kopfPunkt = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })); szene.add(kopfPunkt);
  const kimLampe = new THREE.SpotLight('#fff1d6', 0, 10, 0.5, 0.6, 1.2); kimLampe.castShadow = true; kimLampe.shadow.mapSize.set(1024, 1024); kimLampe.shadow.bias = -0.0008;
  cam.add(kimLampe); kimLampe.position.set(0.05, 0.08, 0); const kimZiel = new THREE.Object3D(); cam.add(kimZiel); kimZiel.position.set(0, -0.35, -2); kimLampe.target = kimZiel;
  const paket = new THREE.Group(); paket.position.copy(BOX); szene.add(paket); G = paket;
  const pappe = std('#b08a5a', { roughness: 0.95 });
  const etikett = tex(512, 320, (g, w, h) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4efe6'; g.fillRect(30, 30, w - 60, h - 60); g.fillStyle = '#2a2622'; g.textAlign = 'center'; g.font = `900 46px ${SCHRIFT}`; g.fillText('METALL-DETEKTOR', w / 2, 100); g.font = `700 30px ${SCHRIFT}`; g.fillText('Modell Goldgräber 3000', w / 2, 150); g.fillStyle = '#c0392b'; g.font = `900 96px ${SCHRIFT}`; g.fillText('150 €', w / 2, 260); });
  netz(new THREE.BoxGeometry(0.62, 0.36, 0.42), [pappe, pappe, pappe, pappe, new THREE.MeshStandardMaterial({ map: etikett, roughness: 0.9 }), pappe], 0, 0.18, 0);
  const klappen = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(0, 0.36, s * 0.21); paket.add(p); G = p; kiste(0.6, 0.01, 0.21, pappe, 0, 0, -s * 0.105, 0, 0.003); G = paket; p.userData.s = s; return p; });
  G = szene;

  // Kims Handy
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'a', n: 0 };
  const KOPF_H = { a: ['DEUTSCHLAND-', 'CHECK', 'Fund am Badesee'], b: ['FINDER-', 'LOHN', '§ 971 BGB, Uhr 6.000 €'], c: ['ABRECHNUNG', 'DREI NÄCHTE', 'zu zweit'] };
  const zeilen = {
    a: [['Fund über 10 €?', '#2a2622'], ['= Fundsache', '#2f6fb3'], ['ab ins Fundbüro', '#1f9d55'], ['behalten = Unterschlagung', '#c0392b']],
    b: [['5 % von 500 €', '#2a2622'], ['= 25 €', '#1f9d55'], ['3 % von 5.500 €', '#2a2622'], ['= 165 €', '#1f9d55']],
    c: [['Finderlohn  +190 €', '#1f9d55'], ['Detektor  −150 €', '#c0392b'], ['Kleingeld  +14 €', '#1f9d55'], ['= 54 €', '#2d2a3e']],
  };
  const hTex = tex(540, 1100, (g, w, h) => {
    const [k1, k2, unter] = KOPF_H[hZ.modus];
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(k1, w / 2, 92); g.fillText(k2, w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 32px ${SCHRIFT}`; g.fillText(unter, w / 2, 260);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = 360 + i * 170; g.fillStyle = f; g.fillRect(30, y - 70, w - 60, 130);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 20 ? 32 : z.length > 15 ? 40 : 52}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 14);
    });
    g.textAlign = 'left';
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false, color: '#a2a2a2' }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);

  // Nachbearbeitung
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 1.5, aperture: 0.004, maxblur: 0.008 });
  comp.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), 0.55, 0.6, 0.82); comp.addPass(bloom);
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
        c.rgb *= mix(0.62, 1.0, v);
        c.rgb += (rnd(vUv * 900.0) - 0.5) * 0.035;
        gl_FragColor = c;
      }`,
  });
  comp.addPass(finish);
  document.fonts?.ready.then(() => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); });

  // ---------- Drehbuch ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort, n = 0) => { const w = SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start;
  const T = {
    graebt: wt(0, 'gräbt'), goldene: wt(0, 'goldene'), uhr: wt(0, 'Uhr'),
    wie: wt(1, 'Wie'), wert: wt(1, 'wert'),
    dein: wt(2, 'Dein'), kauft: wt(2, 'kauft'), detektor: wt(2, 'Metalldetektor'), n150: wt(2, '150'),
    badesee: wt(3, 'Badesee'),
    strand: wt(4, 'Strand'), p1: wt(4, 'Piep'), kron: wt(4, 'Kronkorken'), p2: wt(4, 'Piep', 1), alu: wt(4, 'Alufolie'), p3: wt(4, 'Piep', 2), hering: wt(4, 'Zelthering'),
    tags: wt(5, 'tagsüber'), handtuch: wt(5, 'Handtücher'), rutscht: wt(5, 'rutscht'), schmuck: wt(5, 'Schmuck'),
    kleingeld: wt(6, 'Kleingeld'), ohrring: wt(6, 'Ohrring'), uhr2: wt(6, 'goldene'),
    alles: wt(7, 'Alles'), fundsache: wt(7, 'Fundsache'), fundbuero: wt(7, 'Fundbüro'), unter: wt(7, 'Unterschlagung'),
    n6000: wt(8, '6000'), besitzer: wt(8, 'Besitzer'),
    fuenf: wt(9, 'fünf'), n500: wt(9, '500'), danach: wt(9, 'Danach'), drei9: wt(9, 'drei'),
    n190: wt(10, '190'), minus: wt(10, 'Minus'), n54: wt(11, '54'),
    graebtE: wt(12, 'gräbt'), diesmal: wt(12, 'Diesmal'), schluessel: wt(12, 'Autoschlüssel'),
  };
  const TAG_A = T.tags - 0.02, TAG_B = Math.min(T.schmuck + 0.55, S(6) - 0.05);
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const KOPF = plus(KN, 0, 1.55, 0), HAND = plus(KN, 0.06, 1.0, 0.12);
  const RING_A = V(0.45, 0.012, 0.72), RING_B = V(0.66, 0.004, 0.86);
  const pov = (ab, ziel, name = 'pov') => [ab, plus(ziel, 0.14, 1.3, 0.95), plus(ziel, 0.1, 1.24, 0.82), ziel, plus(ziel, 0, 0, -0.03), 50, ziel, 0, name];

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name]
  const EIN = [
    pov(0, FP),
    [T.graebt, V(1.9, 0.5, 2.9), V(1.75, 0.48, 2.7), plus(KN, 0, 0.95, 0.1), plus(KN, 0, 0.92, 0.1), 44, plus(KN, 0, 1.0, 0), 0, 'graben'],
    [T.goldene, plus(FP, 0.26, 0.17, 0.44), plus(FP, 0.22, 0.14, 0.37), plus(FP, 0, 0.05, 0), plus(FP, 0, 0.06, 0), 38, 'uhr', 0, 'uhrnah'],
    [S(1), plus(KOPF, 0.25, -0.1, 1.4), plus(KOPF, 0.2, -0.1, 1.2), plus(KOPF, 0, -0.22, 0), plus(KOPF, 0, -0.22, 0), 38, KOPF, 1, 'starrt'],
    [T.wie, plus(HAND, 0.08, 0.15, 0.48), plus(HAND, 0.07, 0.13, 0.4), HAND, HAND, 36, 'uhr', 0, 'uhrhand'],
    [S(2), V(3.2, 1.45, 3.75), V(3.4, 1.4, 3.55), V(5.3, 0.9, 2.3), V(5.3, 0.9, 2.3), 42, plus(PK, 0, 1, 0), 0, 'kiosk'],
    [T.kauft, plus(BOX, -0.35, 0.85, 0.75), plus(BOX, -0.3, 0.75, 0.62), plus(BOX, 0, 0.25, 0), plus(BOX, 0, 0.25, 0), 42, plus(BOX, 0, 0.3, 0), 0, 'paket'],
    [T.detektor, V(3.4, 1.25, 4.0), V(3.6, 1.2, 3.8), plus(PK, 0, 0.95, 0), plus(PK, 0, 0.95, 0), 40, plus(PK, 0, 1.1, 0), 0, 'grins'],
    [T.n150, plus(BOX, 0.06, 0.22, 0.62), plus(BOX, 0.05, 0.2, 0.52), plus(BOX, 0, 0.18, 0.2), plus(BOX, 0, 0.18, 0.2), 38, plus(BOX, 0, 0.18, 0.21), 0, 'etikett'],
    [S(3), plus(PK, -1.9, 1.3, 2.3), plus(PK, -1.7, 1.3, 2.05), plus(PK, 0, 1.15, 0), plus(PK, 0, 1.15, 0), 38, plus(PK, 0, 1.2, 0), 1, 'winkt'],
    [T.badesee, V(2.4, 2.1, 6.4), V(1.7, 1.95, 5.6), V(-2.5, 0.6, -8), V(-3, 0.7, -8), 46, V(0, 0.5, -4), 1, 'see'],
    [S(4), plus(SB, 0.6, 1.25, 1.7), plus(SB, 0.5, 1.25, 1.45), plus(SB, 0, 1.25, 0), plus(SB, 0, 1.25, 0), 34, plus(SB, 0, 1.3, 0), 1, 'schild'],
    [T.strand, V(-3.3, 0.5, 3.6), V(-2.4, 0.5, 3.7), V(2, 0.4, -1), V(2.7, 0.4, -1), 44, V(0.5, 0.5, 0), 0, 'leer'],
    pov(T.p1, F1),
    [T.kron, plus(F1, 0.18, 0.12, 0.3), plus(F1, 0.15, 0.1, 0.25), plus(F1, 0, 0.05, 0), plus(F1, 0, 0.05, 0), 36, plus(F1, 0, 0.05, 0), 0, 'fund'],
    pov(T.p2, F2),
    [T.alu, plus(F2, 0.18, 0.12, 0.3), plus(F2, 0.15, 0.1, 0.25), plus(F2, 0, 0.05, 0), plus(F2, 0, 0.05, 0), 36, plus(F2, 0, 0.05, 0), 0, 'fund'],
    pov(T.p3, F3),
    [T.hering, plus(KS, 0.5, 1.2, 2.2), plus(KS, 0.45, 1.2, 1.95), plus(KS, 0, 1.0, 0), plus(KS, 0, 1.0, 0), 38, plus(KS, 0, 1.1, 0), 0, 'genervt'],
    [S(5), plus(KS, -0.9, 1.35, 2.0), plus(KS, -0.8, 1.35, 1.8), plus(KS, 0, 1.2, 0), plus(KS, 0, 1.2, 0), 38, plus(KS, 0, 1.25, 0), 1, 'idee'],
    [TAG_A, V(-2.6, 2.5, 5.6), V(-1.7, 2.25, 5.0), V(0.8, 0.2, 0.4), V(0.9, 0.2, 0.3), 44, V(0.5, 0.3, 0.8), 1, 'tag'],
    [T.handtuch, V(1.45, 0.95, 2.35), V(1.3, 0.82, 2.12), V(0.5, 0.05, 0.62), V(0.52, 0.05, 0.66), 42, V(0.5, 0.05, 0.7), 0, 'tuecher'],
    [T.rutscht - 0.1, plus(RING_B, 0.18, 0.13, 0.3), plus(RING_B, 0.14, 0.1, 0.24), V(0.56, 0.01, 0.79), V(0.62, 0.0, 0.83), 34, 'ring', 0, 'ring'],
    pov(TAG_B, FP, 'pov'),
    pov(S(6), FP),
    [T.kleingeld, plus(F4, 0.2, 0.2, 0.4), plus(F4, 0.16, 0.16, 0.32), plus(F4, 0, 0.06, 0), plus(F4, 0, 0.07, 0), 38, plus(F4, 0, 0.06, 0), 0, 'muenzen'],
    [T.ohrring, plus(F5, 0.12, 0.1, 0.22), plus(F5, 0.1, 0.08, 0.18), plus(F5, 0, 0.05, 0), plus(F5, 0, 0.055, 0), 32, plus(F5, 0, 0.05, 0), 0, 'ohrring'],
    [T.uhr2, V(-0.35, 0.6, 1.9), V(-0.25, 0.55, 1.75), plus(FP, 0, 0.12, -0.1), plus(FP, 0, 0.1, -0.1), 40, 'uhr', 1, 'uhr2'],
    [S(7), V(0.95, 1.42, 2.6), V(0.93, 1.42, 2.55), plus(KOPF, 0, -0.45, 0), plus(KOPF, 0, -0.45, 0), 45, 'handy', 1, 'handya'],
    [S(8), plus(UB, 0.2, 0.17, 0.32), plus(UB, 0.16, 0.14, 0.26), UB, UB, 34, UB, 1, 'theke'],
    [T.besitzer, plus(FB, 0.7, 1.5, 1.5), plus(FB, 0.6, 1.5, 1.3), plus(FB, 0.05, 1.3, -1.1), plus(FB, 0.05, 1.3, -1.1), 40, plus(FB, 0, 1.3, -1.1), 0, 'amt'],
    [S(9), plus(FB, 0.35, 1.5, 1.05), plus(FB, 0.33, 1.5, 1.0), plus(FB, 0, 1.15, -1), plus(FB, 0, 1.15, -1), 45, 'handy', 0, 'handyb'],
    [S(10), plus(FB, -0.3, 1.5, 1.1), plus(FB, -0.28, 1.5, 1.05), plus(FB, 0.1, 1.15, -1), plus(FB, 0.1, 1.15, -1), 45, 'handy', 1, 'handyc'],
    [S(11), plus(FB, -0.28, 1.5, 1.05), plus(FB, -0.27, 1.5, 1.0), plus(FB, 0.1, 1.15, -1), plus(FB, 0.1, 1.15, -1), 45, 'handy', 0, 'handyc2'],
    pov(S(12), FP),
    [T.graebtE, V(1.9, 0.5, 2.9), V(1.75, 0.48, 2.7), plus(KN, 0, 0.95, 0.1), plus(KN, 0, 0.92, 0.1), 44, plus(KN, 0, 1.0, 0), 0, 'graben'],
    [T.diesmal, plus(KOPF, -0.25, -0.1, 1.3), plus(KOPF, -0.2, -0.1, 1.12), plus(KOPF, 0, -0.2, 0), plus(KOPF, 0, -0.2, 0), 38, KOPF, 0, 'sorge'],
    [T.schluessel, V(1.9, 0.9, 2.9), V(1.75, 0.85, 2.7), plus(KN, 0, 0.9, 0), plus(KN, 0, 0.9, 0), 42, plus(KN, 0, 1.0, 0), 0, 'sucht'],
    pov(Math.min(T.schluessel + 1.0, gesamt - 0.6), FP, 'povEnde'),
  ].sort((a, b) => a[0] - b[0]);

  // Fundstücke: [Objekt, Stelle, ab, weg]
  const junk = [[fund.kron, F1, T.kron - 0.06, T.p2], [fund.alu, F2, T.alu - 0.06, T.p3], [fund.hering, F3, T.p3 + 0.25, S(5)]];
  // Sandwolken
  const wolken = [];
  for (const [, p, t0] of junk) wolken.push({ t: t0, p, k: 1 });
  wolken.push({ t: T.goldene, p: FP, k: 1.4 }, { t: T.uhr2 + 0.15, p: FP, k: 1.4 }, { t: T.kleingeld - 0.05, p: F4, k: 1.6 }, { t: T.ohrring - 0.05, p: F5, k: 0.8 });
  for (const [a, b] of [[T.graebt, T.goldene], [S(6), T.kleingeld], [T.uhr2 - 0.6, T.uhr2], [T.graebtE, gesamt]]) for (let t0 = a; t0 < b; t0 += 0.22) wolken.push({ t: t0, p: plus(FP, (zufall() - 0.5) * 0.08, 0, -0.05), k: 0.7, wurf: true });
  const SPN = 16, spGeo = new THREE.BufferGeometry(), spPos = new Float32Array(wolken.length * SPN * 3);
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  szene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: weich, size: 0.022, transparent: true, depthWrite: false, color: '#c9b48a', opacity: 0.85 })));
  const spRicht = wolken.map((w) => Array.from({ length: SPN }, () => w.wurf ? V(0.2 + zufall() * 0.6, 0.9 + zufall() * 0.9, 0.3 + zufall() * 0.5) : V((zufall() - 0.5) * 0.9, 0.7 + zufall() * 1.1, (zufall() - 0.5) * 0.9)));

  // Uhr: Position je nach Zeit (null = unsichtbar)
  const uhrAus = (t0) => (t) => plus(FP, 0, lerp(-0.04, 0.05, backOut((t - t0) / 0.5)), 0);
  const uhrPos = (t) => {
    if (t >= T.goldene - 0.05 && t < S(1)) return uhrAus(T.goldene)(t);
    if (t >= S(1) && t < S(2)) return HAND;
    if (t >= T.uhr2 && t < S(7)) return uhrAus(T.uhr2 + 0.1)(t);
    if (t >= S(7) && t < S(8)) return HAND;
    if (t >= S(8) && t < S(12)) return UB;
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
    const stoss = puls(T.goldene, 0.3, 0.012) + puls(T.uhr2 + 0.1, 0.3, 0.012) + puls(S(9), 0.35, 0.03);
    cam.position.add(V(n(1.3) * 0.008 + n(31) * stoss, n(1.7, 2) * 0.008 + n(27) * stoss, 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    kuppel.position.copy(cam.position);
    const rechts = V(1, 0, 0).applyQuaternion(cam.quaternion); rechts.y = 0; rechts.normalize();
    const zuCam = cam.position.clone().setY(0);

    // Tag / Nacht / Fundbüro
    const istTag = t >= TAG_A && t < TAG_B, imAmt = cam.position.x > 30;
    tag.visible = istTag;
    kuppelM.map = istTag ? himmelTag : himmelNacht; sterne.visible = !istTag; mondKugel.visible = !istTag;
    szene.fog.color.copy(istTag ? NEBEL_T : NEBEL_N); szene.fog.density = istTag ? 0.012 : imAmt ? 0.004 : 0.03;
    himmel.color.set(istTag ? '#cfe6ff' : '#5a6a9a'); himmel.groundColor.set(istTag ? '#b89a6a' : '#2a2018'); himmel.intensity = istTag ? 1.3 : imAmt ? 1.0 : 0.55;
    sonne.intensity = istTag ? 2.6 : 0; mond.intensity = istTag ? 0 : 0.75; mond.castShadow = !istTag;
    wasserM.color.set(istTag ? '#2f7fa8' : '#0f2438'); strasse.visible = !istTag;
    W.kLicht.intensity = istTag ? 0 : 3; W.kioskM.emissiveIntensity = istTag ? 0 : 1.2;
    kimLampe.intensity = istTag || imAmt || nm.startsWith('handy') ? 0 : 3;
    bloom.strength = istTag ? 0.25 : 0.55;
    r.toneMappingExposure = istTag ? 1.0 : 1.15;

    // Kumpel
    let kName = null, kPos = KN.clone(), kniet = false, halt = 'detektor';
    if (t < S(2)) { kName = t < T.uhr ? 'kumpel_graebt' : 'kumpel_staunt'; kniet = true; }
    else if (t < S(4)) { kPos = PK.clone(); kName = t < S(3) ? (t < T.detektor ? 'kumpel_grins' : 'kumpel_detektor') : 'kumpel_winkt'; halt = t < T.detektor ? null : t < S(3) ? 'detektor' : 'winken'; }
    else if (t < S(6)) { if (!istTag) { kPos = KS.clone(); kName = t >= T.hering && t < S(5) ? 'kumpel_genervt' : t >= S(5) && t < TAG_A ? 'kumpel_idee' : 'kumpel_detektor'; halt = kName === 'kumpel_detektor' ? 'detektor' : null; } }
    else if (t < S(8)) { kniet = true; kName = t < T.uhr2 + 0.35 ? 'kumpel_graebt' : 'kumpel_grins'; }
    else if (t >= S(12)) { kniet = true; kName = t < T.diesmal ? 'kumpel_graebt' : t < T.schluessel ? 'kumpel_sorge' : 'kumpel_sucht'; }
    kumpel.visible = !!kName;
    if (kName) {
      zeigeFigur(kumpel, kName, kPos, cam, { zeit: t, wippen: kName === 'kumpel_graebt' ? 0.012 : 0 });
      kumpel.material.color.set(istTag ? '#ffffff' : '#d4d4e6');
    }
    // Stirnlampe des Kumpels (nur nachts am Strand)
    const lampeAn = !!kName && !istTag && !imAmt;
    kopfLampe.intensity = lampeAn ? 2.5 : 0; kopfPunkt.visible = lampeAn;
    if (lampeAn) {
      const kopf = kPos.clone().add(V(0, 1.6, 0)).add(zuCam.clone().sub(kPos.clone().setY(0)).normalize().multiplyScalar(0.06));
      kopfPunkt.position.copy(kopf); kopfLampe.position.copy(kopf);
      kopfLampe.target.position.copy(kniet ? FP : kPos.clone().add(zuCam.clone().sub(kPos.clone().setY(0)).normalize().multiplyScalar(1.5)).setY(0)); kopfLampe.target.updateMatrixWorld();
    }

    // Detektor des Kumpels: in der Hand oder neben ihm im Sand
    detK.grp.visible = !istTag && !imAmt && (t < S(2) || t >= T.detektor) && t < S(8) || t >= S(12);
    if (detK.grp.visible) {
      const vorn = zuCam.clone().sub(kPos.clone().setY(0)).normalize();
      if (halt && !kniet && kName) {
        const links = halt === 'winken' ? -1 : 1;
        const griff = kPos.clone().addScaledVector(rechts, 0.2 * links).add(V(0, halt === 'winken' ? 0.72 : 0.98, 0)).addScaledVector(vorn, 0.05);
        const sp = kPos.clone().addScaledVector(rechts, 0.32 * links).addScaledVector(vorn, 0.75).setY(0.06 + Math.sin(t * 3) * 0.01);
        detK.setze(griff, sp);
        detK.grp.scale.setScalar(t < T.detektor + 0.35 ? Math.max(0.001, backOut((t - T.detektor) / 0.35)) : 1);
      } else { detK.grp.scale.setScalar(1); detK.setze(V(kPos.x - 0.55, 0.06, kPos.z + 0.75), V(kPos.x - 0.85, 0.02, kPos.z + 0.15)); }
      detK.schirm.emissiveIntensity = 0.5;
    }
    // Kims Detektor (POV)
    const istPov = nm === 'pov' || nm === 'povEnde';
    detP.grp.visible = istPov;
    if (istPov) {
      const vor = V(0, 0, -1).applyQuaternion(cam.quaternion), hoch = V(0, 1, 0).applyQuaternion(cam.quaternion);
      const griff = cam.position.clone().addScaledVector(rechts, -0.17).addScaledVector(hoch, -0.3).addScaledVector(vor, 0.32);
      const ziel = fok0.clone().addScaledVector(rechts, Math.sin((t - a0) * 5) * 0.07).add(V(0, 0.05, 0));
      detP.setze(griff, ziel);
      detP.schirm.emissiveIntensity = t - a0 < 0.45 ? 4 * (Math.floor((t - a0) * 10) % 2) + 0.6 : 0.6;
    }

    // Paket an der Kiosk-Ecke
    paket.visible = t >= S(2) && t < S(4);
    klappen.forEach((p) => { p.rotation.x = p.userData.s * raus((t - T.kauft) / 0.35) * 2.2; });

    // Beamter im Fundbüro, Telefon klingelt
    beamter.visible = t >= S(8) && t < S(12);
    if (beamter.visible) { zeigeFigur(beamter, t >= T.besitzer ? 'beamter_tel' : 'beamter', plus(FB, 0.15, 0, -1.3), cam, { zeit: t }); beamter.material.color.set('#fff4ea'); }
    const klingel = t >= T.besitzer && t < T.besitzer + 1.2;
    FBX.hoerer.position.y = 0.105 + (klingel ? Math.abs(Math.sin(t * 38)) * 0.018 : 0); FBX.hoerer.rotation.z = klingel ? Math.sin(t * 47) * 0.08 : 0;

    // Uhr
    const up = uhrPos(t);
    fund.uhr.visible = !!up;
    if (up) {
      fund.uhr.position.copy(up);
      if (up === UB) { fund.uhr.rotation.set(-1.25, 0, 0.3); } else { fund.uhr.lookAt(cam.position); fund.uhr.rotateZ(0.4); }
    }
    // Schrott, Kleingeld, Ohrring
    junk.forEach(([o, p, t0, t1], i) => {
      o.visible = t >= t0 && t < t1;
      if (!o.visible) return;
      let pos = plus(p, 0, lerp(-0.03, 0.05, backOut((t - t0) / 0.4)), 0);
      if (o === fund.hering && t >= T.hering) pos = kPos.clone().addScaledVector(rechts, 0.24).add(V(0, 0.95, 0.05)); // in der Hand
      if (o === fund.hering && t >= T.hering + 0.7) { const q = clamp((t - T.hering - 0.7) / 0.6); pos = pos.lerp(V(1.0, 0, -6), q); pos.y += Math.sin(q * Math.PI) * 1.4; if (q >= 1) o.visible = false; }
      o.position.copy(pos); o.rotation.set(t * (1 + i), t * 0.7, 0.3);
    });
    fund.kleingeld.forEach((m, i) => {
      const t0 = T.kleingeld - 0.05 + i * 0.03; m.visible = t >= t0 && t < S(7);
      const a = i / 7 * 6.283, q = clamp((t - t0) / 0.55);
      m.position.copy(F4).add(V(Math.cos(a) * 0.09 * q, Math.sin(q * Math.PI) * 0.12 + 0.004 * (1 - q) + (q >= 1 ? 0.003 : 0), Math.sin(a) * 0.09 * q));
      m.rotation.set(q * 8 + i, i, q * 3);
    });
    fund.ohrring.visible = t >= T.ohrring - 0.05 && t < S(7);
    fund.ohrring.position.copy(F5).add(V(0, lerp(-0.02, 0.05, backOut((t - T.ohrring) / 0.4)), 0)); fund.ohrring.rotation.set(0, t * 1.2, 0.2);
    // Ring rutscht vom Handtuch in den Sand (Tag)
    fund.ring.visible = istTag;
    { const q = raus((t - T.rutscht) / 0.6), s = clamp((t - T.schmuck - 0.05) / 0.4); const p = RING_A.clone().lerp(RING_B, q); p.y -= s * 0.03; fund.ring.position.copy(p); fund.ring.rotation.set(0.2, q * 2, 0); }

    // Funkeln
    const funkelZiel = (nm === 'uhrnah' || nm === 'uhrhand' || nm === 'uhr2' || nm === 'theke') && up ? up : nm === 'ohrring' ? fund.ohrring.position : nm === 'ring' && istTag ? fund.ring.position : null;
    funkel.visible = !!funkelZiel;
    if (funkelZiel) { funkel.position.copy(funkelZiel).add(V(0.01, 0.015, 0.01)); funkel.scale.setScalar((nm === 'theke' || nm === 'uhrhand' ? 0.04 : nm === 'ring' ? 0.015 : 0.03) + 0.04 * Math.max(0, Math.sin(t * 5)) ** 4); funkel.material.rotation = t * 0.8; }

    // Fokus
    let fok = fok0;
    if (fok === 'uhr') fok = up ?? FP;
    if (fok === 'ring') fok = fund.ring.position;
    bokeh.uniforms.focus.value = fok === 'handy' ? 0.3 : cam.position.distanceTo(fok);

    // Sandwolken
    wolken.forEach((s, si) => {
      const dt = t - s.t;
      spRicht[si].forEach((v, j) => {
        const o = (si * SPN + j) * 3;
        if (dt < 0 || dt > 0.7 || istTag) { spPos[o + 1] = -50; return; }
        const rx = s.wurf ? v.x * rechts.x - v.z * 0.3 : v.x, rz = s.wurf ? v.x * rechts.z + v.z * 0.2 : v.z;
        spPos[o] = s.p.x + rx * dt * s.k * 0.5; spPos[o + 1] = v.y * dt * Math.sqrt(s.k) * 0.9 - 4.9 * dt * dt; spPos[o + 2] = s.p.z + rz * dt * s.k * 0.5;
        if (spPos[o + 1] < 0) spPos[o + 1] = -50;
      });
    });
    spGeo.attributes.position.needsUpdate = true;

    // Wasser
    const wp = wGeo.attributes.position, wa = wp.array;
    for (let i = 0; i < wa.length; i += 3) { const x = wBasis[i], z = wBasis[i + 2]; wa[i + 1] = Math.sin(x * 1.1 + t * 1.3) * 0.02 + Math.sin(z * 1.7 - t * 1.6 + x * 0.4) * 0.015; }
    wp.needsUpdate = true; wGeo.computeVertexNormals();

    // Kims Hand mit Handy
    const handyAn = nm.startsWith('handy');
    handy.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = nm === 'handya' ? 'a' : nm === 'handyb' ? 'b' : 'c';
      const zeiten = { a: [T.alles, T.fundsache, T.fundbuero, T.unter], b: [T.fuenf, T.n500, T.danach, T.drei9], c: [T.n190, T.minus, S(11), T.n54] }[modus];
      const anz = zeiten.filter((x) => t >= x).length;
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = -0.03 + Math.sin(t * 2.1) * 0.002;
      zeigeFigur(arm, 'arm_kim', V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set(imAmt ? '#ece6e0' : '#d8d4e4');
    }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
