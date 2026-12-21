// 3D-Szene Folge 18 (Goldwaschen im Rhein): Kiesbank (z>0), Fluss (z<0), Angler rechts am Ufer.
// Basis: videos/kumpelehe/drei.mjs (Helfer, Figuren, Handy, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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

// ---------- Ort ----------
// Kiesbank y=0 für z>0, Wasserspiegel y=0.12 für z<0 (Flussbett fällt ab). Kumpel steht im Wasser.
const KU = V(0.3, -0.2, -0.9); // Kumpel (Füße im Wasser)
const AN = V(2.6, 0, 0.6); // Angler am Ufer
const SPITZE = V(4.8, 2.1, -2.4); // Rutenspitze
const PF = V(-6, 0.42, 2.2); // Pfanne für die Nahaufnahme (auf einem Stein)
const WA = V(-3.6, 0.62, 2.6); // Feinwaage auf dem Klapptisch
const kiesTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#b8ab94'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 120 + zufall() * 90; g.fillStyle = `rgb(${v},${v * 0.94},${v * 0.82})`; g.beginPath(); g.ellipse(zufall() * w, zufall() * h, 2 + zufall() * 7, 2 + zufall() * 5, zufall() * 3, 0, 7); g.fill(); } }, [10, 10]);
const wasserTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#4d86a0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,240,250,0.35)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = zufall() * w, y = zufall() * h, l = 20 + zufall() * 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }, [8, 8]);
const himmelTex = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb6e0'); gr.addColorStop(1, '#e6f0f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

function rhein(szene) {
  G = szene;
  flaeche(60, 30, new THREE.MeshStandardMaterial({ map: kiesTex, roughness: 0.95 }), 0, 0, 15, -Math.PI / 2).receiveShadow = true;
  const bett = flaeche(60, 40, std('#6f6a55', { roughness: 1 }), 0, -0.45, -20, -Math.PI / 2); bett.receiveShadow = true;
  netz(new THREE.BoxGeometry(60, 0.5, 0.6), std('#a89c86', { roughness: 1 }), 0, -0.2, 0.05, 0.5, 0, 0); // Uferkante
  // Ufer gegenüber mit Bäumen und Weinbergen
  netz(new THREE.BoxGeometry(80, 1.2, 10), std('#7a9a52', { roughness: 1 }), 0, 0.3, -32);
  for (let i = 0; i < 40; i++) { const x = -38 + i * 2 + zufall(); kugel(0.9 + zufall() * 0.8, std(['#4f7a36', '#5f8a3e', '#466e30'][i % 3], { roughness: 1 }), x, 1.6 + zufall() * 0.6, -28.5 - zufall() * 2); }
  for (let i = 0; i < 6; i++) { const h = netz(new THREE.SphereGeometry(9 + zufall() * 4, 24, 12), std(i % 2 ? '#8aa65e' : '#7d9a56', { roughness: 1 }), -40 + i * 16, -3, -48 - zufall() * 6); h.scale.set(1.4, 0.7, 1); h.castShadow = false; }
  // Felsen auf der Kiesbank
  for (let i = 0; i < 14; i++) { const s = netz(new THREE.DodecahedronGeometry(0.15 + zufall() * 0.25, 0), std('#8f887a', { roughness: 0.9 }), (zufall() < 0.5 ? -9 + zufall() * 5 : 4.5 + zufall() * 4.5), 0.05, 0.6 + zufall() * 5, zufall(), zufall(), 0); s.scale.y = 0.6; }
  // Stein für die Pfanne, Klapptisch mit Feinwaage
  const st = netz(new THREE.DodecahedronGeometry(0.45, 1), std('#8f887a', { roughness: 0.9 }), PF.x, 0.05, PF.z); st.scale.set(1.3, 0.75, 1.2);
  kiste(0.9, 0.03, 0.6, ALU, WA.x, 0.6, WA.z, 0.1, 0.01);
  for (const dx of [-0.38, 0.38]) for (const dz of [-0.24, 0.24]) zyl(0.012, 0.012, 0.6, STAHL, WA.x + dx, 0.3, WA.z + dz, 10);
}

// Ausrüstung auf der Kiesbank (ploppt beim Preis auf); x von −3 bis 0,6, z≈1,4
const AUS = { pfanne: V(-1.2, 0, 2.7), rinne: V(-1.2, 0, 2.05), eimer: V(-1.55, 0, 1.4), hose: V(-1.7, 0, 0.7) };
// ---------- Ausrüstung (detailliert) ----------
const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.4, ...o });
const gebuerstet = tex(256, 256, (g, w, h) => { g.fillStyle = '#d4d8dc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 190 + zufall() * 50; g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.5)`; g.fillRect(zufall() * w, zufall() * h, 30 + zufall() * 120, 1); } });
const ALU = phys({ map: gebuerstet, color: '#e6eaee', metalness: 0.85, roughness: 0.3 });
const STAHL = phys({ map: gebuerstet, color: '#f2f4f6', metalness: 1, roughness: 0.22 });
const mossTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#1d3f6b'; g.fillRect(0, 0, w, h); g.lineWidth = 2; for (let i = 0; i < 1400; i++) { const x = zufall() * w, y = zufall() * h, r = 2 + zufall() * 5; g.strokeStyle = zufall() < 0.5 ? 'rgba(60,110,170,0.8)' : 'rgba(15,35,60,0.8)'; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.stroke(); } }, [4, 1]);
const gitterTex = tex(256, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 7; for (let x = -128; x < w + 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 64, h); g.moveTo(x + 64, 0); g.lineTo(x, h); g.stroke(); } }, [6, 1]);
const siebTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let x = 0; x <= w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
const sandTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#2e2a25'; g.fillRect(0, 0, w, h); rausch(g, w, h, 9000, () => (zufall() < 0.6 ? 'rgba(12,11,10,0.9)' : `rgba(${120 + zufall() * 60},${105 + zufall() * 50},${80 + zufall() * 40},0.8)`), 2); });

// Goldwaschpfanne: gedrechseltes Profil, Rollrand, drei Riffel auf einer Seite, glänzender Kunststoff
const PF_PROFIL = [[0, 0], [0.085, 0], [0.092, 0.004], [0.17, 0.062], [0.178, 0.064], [0.184, 0.07], [0.18, 0.077], [0.171, 0.074]].map(([x, y]) => new THREE.Vector2(x, y));
function pfanne(farbe = '#1e6a35', inhalt = true) {
  const grp = new THREE.Group(); G = grp;
  const mat = phys({ color: farbe, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  netz(new THREE.LatheGeometry(PF_PROFIL, 72), mat);
  for (let i = 0; i < 3; i++) { const r = 0.112 + i * 0.019, y = (r - 0.092) / 0.078 * 0.058 + 0.004; netz(new THREE.TorusGeometry(r, 0.0038, 8, 48, Math.PI * 0.85), mat, 0, y, 0, Math.PI / 2, 0, Math.PI * 0.08); }
  if (inhalt) { netz(new THREE.CircleGeometry(0.084, 40), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 }), 0, 0.003, 0, -Math.PI / 2); netz(new THREE.CircleGeometry(0.1, 40), phys({ color: '#bfe0ea', transparent: true, opacity: 0.16, roughness: 0.05, transmission: 0.3 }), 0, 0.012, 0, -Math.PI / 2, 0, 0, false); }
  return grp;
}
// Waschrinne aus Aluminium: Boden, gekantete Seitenwände mit Nieten, Einlauftrichter, Moosmatte, Streckgitter, Querriffel
function rinne() {
  const grp = new THREE.Group(); G = grp;
  const L = 1.2, B = 0.26;
  kiste(L, 0.008, B, ALU, 0, 0, 0, 0, 0.003);
  for (const s of [-1, 1]) {
    kiste(L, 0.11, 0.006, ALU, 0, 0.055, s * B / 2, 0, 0.002);
    kiste(L, 0.006, 0.03, ALU, 0, 0.11, s * (B / 2 + 0.012), 0, 0.002); // Kante
    for (let i = 0; i < 9; i++) kugel(0.0045, STAHL, -L / 2 + 0.07 + i * 0.13, 0.09, s * (B / 2 + 0.004));
    const fl = kiste(0.22, 0.11, 0.006, ALU, L / 2 + 0.1, 0.06, s * (B / 2 + 0.05), s * 0.45, 0.002); // Trichterflügel
  }
  kiste(0.2, 0.008, B + 0.12, ALU, L / 2 + 0.1, 0.004, 0, 0, 0.003);
  netz(new THREE.PlaneGeometry(L - 0.1, B - 0.02), new THREE.MeshStandardMaterial({ map: mossTex, roughness: 1 }), -0.03, 0.006, 0, -Math.PI / 2);
  const gm = phys({ map: gebuerstet, color: '#d0d4d8', metalness: 0.9, roughness: 0.35, alphaMap: gitterTex, alphaTest: 0.5, side: THREE.DoubleSide });
  netz(new THREE.PlaneGeometry(L - 0.12, B - 0.03), gm, -0.03, 0.03, 0, -Math.PI / 2);
  for (let i = 0; i < 7; i++) { const q = kiste(0.012, 0.03, B - 0.02, ALU, -L / 2 + 0.12 + i * 0.15, 0.022, 0, 0.35, 0.002); }
  return grp;
}
// 20-Liter-Eimer mit Rillen und Bügel, darauf ein Edelstahl-Klassiersieb
const EI_PROFIL = [[0, 0], [0.12, 0], [0.123, 0.005], [0.145, 0.27], [0.15, 0.272], [0.15, 0.285], [0.155, 0.288], [0.155, 0.3], [0.147, 0.3], [0.141, 0.01]].map(([x, y]) => new THREE.Vector2(x, y));
function eimer() {
  const grp = new THREE.Group(); G = grp;
  const pl = phys({ color: '#ef6a1f', roughness: 0.38, clearcoat: 0.4, side: THREE.DoubleSide });
  netz(new THREE.LatheGeometry(EI_PROFIL, 56), pl);
  for (const y of [0.22, 0.245]) netz(new THREE.TorusGeometry(0.143 + (y - 0.22) * 0.12, 0.004, 6, 56), pl, 0, y, 0, Math.PI / 2);
  const etikett = tex(512, 128, (g, w, h) => { g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = `900 64px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('PAYDIRT', w / 2, 86); });
  const et = netz(new THREE.CylinderGeometry(0.1395, 0.1335, 0.09, 40, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: etikett, roughness: 0.6 }), 0, 0.14, 0); et.castShadow = false;
  const draht = STAHL;
  netz(new THREE.TorusGeometry(0.155, 0.003, 6, 40, Math.PI), draht, 0, 0.285, 0, 0, 0, 0).rotation.set(0, Math.PI / 2, 0);
  zyl(0.012, 0.012, 0.09, std('#2d2a3e', { roughness: 0.5 }), 0, 0.44, 0, 12).rotation.z = Math.PI / 2;
  // Sieb
  netz(new THREE.CylinderGeometry(0.17, 0.165, 0.05, 48, 1, true), STAHL, 0, 0.325, 0).material.side = THREE.DoubleSide;
  netz(new THREE.TorusGeometry(0.17, 0.006, 8, 48), STAHL, 0, 0.35, 0, Math.PI / 2);
  netz(new THREE.CircleGeometry(0.165, 48), phys({ color: '#c8ccd0', metalness: 1, roughness: 0.3, alphaMap: siebTex, alphaTest: 0.5, side: THREE.DoubleSide }), 0, 0.305, 0, -Math.PI / 2);
  for (let i = 0; i < 12; i++) { const a = i * 2.1; kugel(0.008 + (i % 3) * 0.004, std(['#8f887a', '#a89c86', '#6f6a55'][i % 3]), Math.cos(a) * 0.1 * ((i % 4) / 4 + 0.2), 0.315, Math.sin(a) * 0.1 * ((i % 4) / 4 + 0.2)); }
  return grp;
}
// Wathose hängt an Trägern an einem Holzständer (Umriss extrudiert, Stiefel, Schnallen, Brusttasche)
function wathose() {
  const grp = new THREE.Group(); G = grp;
  const holz = phys({ color: '#8a5a32', roughness: 0.7 });
  for (const s of [-1, 1]) zyl(0.025, 0.03, 1.65, holz, s * 0.34, 0.825, 0, 10);
  zyl(0.02, 0.02, 0.76, holz, 0, 1.6, 0, 10).rotation.z = Math.PI / 2;
  const u = new THREE.Shape();
  u.moveTo(-0.2, 0.5); u.lineTo(0.2, 0.5); u.lineTo(0.22, 0.0); u.quadraticCurveTo(0.24, -0.08, 0.2, -0.12); u.lineTo(0.17, -0.72); u.lineTo(0.03, -0.72); u.lineTo(0.0, -0.18); u.lineTo(-0.03, -0.72); u.lineTo(-0.17, -0.72); u.lineTo(-0.2, -0.12); u.quadraticCurveTo(-0.24, -0.08, -0.22, 0.0); u.closePath();
  const neopren = phys({ color: '#56683a', roughness: 0.55, clearcoat: 0.3 });
  netz(new THREE.ExtrudeGeometry(u, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 4, curveSegments: 16 }), neopren, 0, 0.99, -0.025);
  const st = phys({ color: '#26282c', roughness: 0.45, clearcoat: 0.5 });
  for (const s of [-1, 1]) { const b = new THREE.Shape(); b.moveTo(-0.075, 0); b.lineTo(0.075, 0); b.lineTo(0.08, -0.16); b.quadraticCurveTo(0.085, -0.26, 0.0, -0.27); b.lineTo(-0.075, -0.27); b.closePath();
    netz(new THREE.ExtrudeGeometry(b, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }), st, s * 0.1, 0.27, -0.05); }
  const gurt = std('#1f2326', { roughness: 0.8 });
  for (const s of [-1, 1]) { kiste(0.035, 0.13, 0.012, gurt, s * 0.13, 1.55, 0.03); kiste(0.05, 0.035, 0.016, STAHL, s * 0.13, 1.5, 0.035, 0, 0.004); }
  kiste(0.17, 0.12, 0.016, phys({ color: '#4a5a30', roughness: 0.6 }), 0, 1.33, 0.04, 0, 0.01); // Brusttasche
  return grp;
}
// Spaten: D-Griff, Holzstiel, Stahlblatt
function spaten() {
  const grp = new THREE.Group(); G = grp;
  const holz = phys({ color: '#a8743f', roughness: 0.55, clearcoat: 0.4 });
  zyl(0.015, 0.017, 0.8, holz, 0, 0.45, 0, 12);
  netz(new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), std('#2d2a3e', { roughness: 0.5 }), 0, 0.85, 0);
  kiste(0.1, 0.022, 0.022, std('#2d2a3e', { roughness: 0.5 }), 0, 0.85, 0, 0, 0.008);
  const b = new THREE.Shape(); b.moveTo(-0.1, 0); b.lineTo(0.1, 0); b.lineTo(0.1, -0.2); b.quadraticCurveTo(0.06, -0.29, 0, -0.31); b.quadraticCurveTo(-0.06, -0.29, -0.1, -0.2); b.closePath();
  netz(new THREE.ExtrudeGeometry(b, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }), STAHL, 0, 0.06, -0.003);
  zyl(0.022, 0.017, 0.08, STAHL, 0, 0.09, 0, 12);
  return grp;
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = himmelTex; szene.fog = new THREE.Fog('#dfeaee', 25, 70);
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 160); szene.add(cam);
  szene.add(new THREE.HemisphereLight('#eaf4ff', '#8a7a62', 1.3));
  const sonne = new THREE.DirectionalLight('#fff0d8', 2.4); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  szene.add(sonne, sonne.target);
  rhein(szene);
  G = szene;
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa8d8'); gr.addColorStop(0.48, '#eef4f6'); gr.addColorStop(0.52, '#b8ab94'); gr.addColorStop(1, '#7a705e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const sn = g.createRadialGradient(150, 60, 0, 150, 60, 40); sn.addColorStop(0, '#ffffff'); sn.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sn; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,130,70,0.6)'; g.fillRect(0, h * 0.44, w, h * 0.05); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture;
  // Wasser (halbdurchsichtig, Wellen wandern)
  const wasser = flaeche(60, 40, new THREE.MeshStandardMaterial({ map: wasserTex, color: '#b8d8e4', roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.82, depthWrite: false }), 0, 0.12, -20, -Math.PI / 2);
  wasser.renderOrder = 2;

  // Ausrüstung
  const aus = { pfanne: pfanne('#1e6a35', false), rinne: rinne(), eimer: eimer(), hose: wathose() };
  for (const [n, g] of Object.entries(aus)) { g.position.copy(AUS[n]); szene.add(g); }
  aus.hose.rotation.y = -0.3;
  // Arbeitsgeräte am Kumpel: Rinne im Wasser, Schaufel, Sieb, Pfanne in der Hand
  G = szene;
  const rinneW = rinne(); rinneW.position.set(-0.9, 0.095, -0.8); rinneW.rotation.set(0, 0.2, -0.06); szene.add(rinneW);
  const schaufel = spaten(); szene.add(schaufel);
  const siebG = eimer(); szene.add(siebG);
  const handPfanne = pfanne(); szene.add(handPfanne); handPfanne.scale.setScalar(1.1);
  // Hook: sichtbare Goldnuggets in der geschüttelten Pfanne
  G = handPfanne;
  const nuggets = Array.from({ length: 7 }, (_, i) => { const r = 0.007 + (i % 3) * 0.003, a = i * 2.3, d = 0.015 + (i % 4) * 0.014; const m = netz(new THREE.DodecahedronGeometry(r * 1.4, 0), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb400', emissiveIntensity: 0.7, metalness: 1, roughness: 0.18 }), Math.cos(a) * d, 0.016, Math.sin(a) * d, i, i * 2, 0, false); m.scale.y = 0.55; return m; });
  G = szene;
  // Sand und Flitter in der Nahaufnahme-Pfanne
  const pfNah = pfanne(); pfNah.position.copy(PF); pfNah.scale.setScalar(1.6); szene.add(pfNah); G = pfNah;
  const flitter = Array.from({ length: 9 }, (_, i) => netz(new THREE.CircleGeometry(0.002 + (i % 3) * 0.0011, 5), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb400', emissiveIntensity: 0.6, metalness: 1, roughness: 0.2 }), Math.sin(i * 2.4) * 0.05 + 0.01, 0.014, Math.cos(i * 1.7) * 0.045, -Math.PI / 2, 0, 0, false));
  G = szene;
  // Feinwaage mit Anzeige
  const wZ = { text: '0,00 g' };
  const wTex = tex(256, 96, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8e8d8'); gr.addColorStop(1, '#6cc4b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#0d2a24'; g.font = `700 64px 'DejaVu Sans Mono', monospace`; g.textAlign = 'right'; g.fillText(wZ.text, w - 16, 72); });
  const gehaeuse = phys({ color: '#3a3f4a', metalness: 0.5, roughness: 0.32, clearcoat: 0.6 });
  kiste(0.26, 0.045, 0.32, gehaeuse, WA.x, WA.y + 0.043, WA.z, 0, 0.018);
  kiste(0.2, 0.006, 0.17, STAHL, WA.x, WA.y + 0.068, WA.z - 0.05, 0, 0.004); // Wiegefläche
  kiste(0.16, 0.006, 0.065, std('#111418', { roughness: 0.3 }), WA.x, WA.y + 0.066, WA.z + 0.1, 0, 0.004);
  for (const dx of [-0.08, 0.08]) kiste(0.04, 0.008, 0.025, phys({ color: '#d8dade', roughness: 0.4 }), WA.x + dx, WA.y + 0.068, WA.z + 0.145, 0, 0.006);
  flaeche(0.15, 0.054, new THREE.MeshBasicMaterial({ map: wTex, toneMapped: false }), WA.x, WA.y + 0.0705, WA.z + 0.1, -Math.PI / 2);
  const wGold = netz(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb400', emissiveIntensity: 0.5, metalness: 1, roughness: 0.2 }), WA.x, WA.y + 0.076, WA.z - 0.05);
  wGold.scale.set(1.3, 0.3, 1);
  // Angelrute und Schnur mit Goldkette
  const rute = netz(new THREE.CylinderGeometry(0.008, 0.02, 1, 8), std('#2d2a3e', { roughness: 0.5 }), 0, 0, 0);
  const schnurGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]);
  const schnur = new THREE.Line(schnurGeo, new THREE.LineBasicMaterial({ color: '#f4f4f4' })); szene.add(schnur);
  const kette = new THREE.Group(); szene.add(kette); G = kette;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; netz(new THREE.TorusGeometry(0.014, 0.004, 6, 12), new THREE.MeshStandardMaterial({ color: '#f2c84b', emissive: '#a87a10', emissiveIntensity: 0.4, metalness: 1, roughness: 0.25 }), Math.sin(a) * 0.07, -0.08 - Math.cos(a) * 0.08, 0, 0, a, 0); }
  G = szene;
  const posen = { a: V(), b: V(), c: V() };

  // Figuren
  const kumpel = figur(1.72), angler = figur(1.7);
  // Laufende Handlung: Spritzer an der Pfanne, Kies und Wasser in der Rinne, Wellenringe an den Beinen
  const spritzMat = new THREE.MeshStandardMaterial({ color: '#eaf6fb', roughness: 0.15, transparent: true, opacity: 0.55 });
  const spritzer = Array.from({ length: 26 }, () => { const m = netz(new THREE.SphereGeometry(0.007, 8, 6), spritzMat, 0, -5, 0); m.castShadow = false; return m; });
  G = rinneW;
  const kies = Array.from({ length: 34 }, (_, i) => netz(new THREE.DodecahedronGeometry(0.012 + (i % 3) * 0.006, 0), std(['#8f887a', '#a89c86', '#6f6a55'][i % 3]), 0, 0.03, 0));
  flaeche(1.0, 0.2, new THREE.MeshStandardMaterial({ map: wasserTex, color: '#cfe8f2', transparent: true, opacity: 0.55, roughness: 0.1 }), 0.05, 0.04, 0, -Math.PI / 2);
  G = szene;
  const ringe = Array.from({ length: 3 }, () => netz(new THREE.RingGeometry(0.2, 0.225, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }), KU.x, 0.125, KU.z, -Math.PI / 2, 0, 0, false));

  // Nachbearbeitung wie Folge 17, Tageslicht
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 3, aperture: 0.002, maxblur: 0.006 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.25, 0.5, 0.85));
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
        vec3 g = c.rgb + mix(vec3(-0.01, 0.0, 0.02), vec3(0.035, 0.015, -0.02), smoothstep(0.1, 0.7, l)) * 0.6;
        g = mix(vec3(l), g, 1.08);
        float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.0, 0.75)));
        g *= mix(0.74, 1.0, v);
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
  const T = { gold0: wt(0, 'Gold'), rhein: wt(1, 'Rhein'), schaufeln: wt(12, 'Schaufeln'), sieben: wt(12, 'Sieben'), schwenken: wt(12, 'Schwenken'), kflug: wt(15, 'Goldkette'), waage: wt(18, 'Waage'), null3: wt(18, '03'), raus: wt(20, 'raus') };
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const nah = (ab, p, seite, name, wisch = 0, h = 1.52) => [ab, plus(p, seite, h + 0.03, 1.75), plus(p, seite * 0.85, h + 0.03, 1.6), plus(p, 0, h, 0), plus(p, 0, h, 0), 38, plus(p, 0, h + 0.08, 0), wisch, name];
  const halb = (ab, p, seite, name, wisch = 0, h = 1.38) => [ab, plus(p, seite, h + 0.02, 2.4), plus(p, seite * 0.9, h + 0.02, 2.2), plus(p, 0, h, 0), plus(p, 0, h, 0), 42, plus(p, 0, h + 0.02, 0), wisch, name];
  const HAND = plus(KU, 0, 0.92, 0); // Hände des Kumpels (Pose „halten“)
  const RI = V(-0.9, 0.1, -0.8); // Rinne im Wasser
  const schwenk = (ab, seite, name) => [ab, plus(HAND, 0.5 * seite, 0.55, 1.9), plus(HAND, 0.42 * seite, 0.5, 1.7), plus(HAND, 0, 0.05, 0), plus(HAND, 0, 0.08, 0), 42, plus(HAND, 0, -0.3, 0.2), 1, name];
  const sieb = (ab, name) => [ab, plus(HAND, 0.35, 0.4, 1.5), plus(HAND, 0.3, 0.35, 1.3), plus(HAND, 0, -0.1, 0.2), plus(HAND, 0, -0.1, 0.2), 40, plus(HAND, 0, -0.1, 0.2), 1, name];
  const flit = (ab, nahH, name, wisch = 1) => [ab, plus(PF, 0.04, nahH + 0.2, 0.3), plus(PF, 0, nahH, 0.12), PF, PF, 38, PF, wisch, name];
  const TOTALE = [V(-2, 1.7, 4.8), V(-1.7, 1.65, 4.3), V(1.44, 0.6, -0.11), V(1.5, 0.6, -0.2), 58, plus(KU, 0, 1, 0)];

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name]; im Hintergrund wird immer gewaschen
  const EIN = [
    [0, plus(KU, 0.4, 1.5, 2.1), plus(KU, 0.28, 1.45, 1.85), plus(KU, 0, 0.84, 0.1), plus(KU, 0, 0.84, 0.1), 42, plus(KU, 0, 0.86, 0.2), 0, 'hookpfanne'],
    [T.gold0 - 0.05, ...TOTALE, 1, 'totale'],
    schwenk(S(1), 1, 'schwenk1'),
    [T.rhein - 0.05, V(-3.4, 1.3, 2.4), V(-3.0, 1.35, 2.0), plus(KU, 0, 0.7, 0), plus(KU, 0.3, 0.7, 0), 46, plus(KU, 0, 1, 0), 1, 'seite'],
    [S(2), plus(WA, 0.35, 0.8, 1.3), plus(WA, 0.05, 0.45, 0.75), plus(WA, 0, 0.04, 0), plus(WA, 0, 0.05, 0), 40, WA, 1, 'waage0'],
    schwenk(S(3), 1, 'schwenk2'),
    [S(4), plus(RI, 0.5, 0.55, 1.0), plus(RI, 0.3, 0.45, 0.8), RI, RI, 42, RI, 1, 'rinne1'],
    sieb(S(5), 'sieb1'),
    [S(6), V(-1.7, 0.75, 1.1), V(-1.45, 0.7, 0.85), plus(KU, 0, 0.45, 0), plus(KU, 0, 0.5, 0), 44, plus(KU, 0, 0.5, 0), 1, 'beine'],
    [S(7), V(-2.6, 2.4, 3.9), V(-2.4, 2.3, 3.7), V(-1.4, 0.4, 1.6), V(-1.4, 0.4, 1.6), 50, plus(AUS.rinne, 0, 0, 0), 1, 'aus2'],
    schwenk(S(8), -1, 'schwenk3'),
    flit(S(9), 0.62, 'flitter1'),
    [S(10), V(-3.2, 1.6, 4.6), V(-1.2, 1.6, 4.6), V(1.0, 0.6, -0.2), V(1.6, 0.6, -0.2), 54, plus(KU, 0, 1, 0), 1, 'fahrt'],
    halb(S(11), AN, -0.45, 'angler2', 1, 1.4),
    halb(T.schaufeln - 0.05, KU, 0.45, 'schaufel', 1, 1.0),
    sieb(T.sieben - 0.05, 'sieb2'),
    schwenk(T.schwenken - 0.05, 1, 'schwenk4'),
    nah(S(13), KU, -0.3, 'ruecken', 1, 1.42),
    flit(S(14), 0.48, 'flitter2'),
    [S(15), plus(KU, -0.2, 1.3, 2.8), plus(KU, 0.2, 1.3, 2.6), plus(KU, 0, 1.1, 0), plus(KU, 0.5, 0.8, -0.5), 46, plus(KU, 0, 1.1, 0), 1, 'jubel'],
    schwenk(S(16), -1, 'schwenk5'),
    [S(17), plus(RI, -0.6, 0.6, 0.9), plus(RI, -0.4, 0.5, 0.75), RI, RI, 42, RI, 1, 'rinne2'],
    [S(18), plus(WA, 0.05, 0.5, 0.8), plus(WA, 0.03, 0.42, 0.65), plus(WA, 0, 0.04, 0), plus(WA, 0, 0.05, 0), 40, WA, 1, 'waage'],
    [S(19), plus(WA, -0.4, 0.9, 1.6), plus(WA, -0.5, 1.0, 1.9), plus(WA, 0, 0.1, 0), plus(WA, 0, 0.2, 0), 44, WA, 0, 'waage2'],
    [S(20), V(0.2, 1.5, 3.4), V(0.5, 1.6, 3.0), V(3.4, 1.5, -0.6), V(3.4, 1.8, -0.6), 50, plus(AN, 0, 1.4, 0), 1, 'petri'],
    nah(S(21), AN, -0.35, 'angler3', 1, 1.4),
    [S(22), V(-2, 1.8, 5.0), V(-2.3, 1.85, 5.4), V(1.44, 0.6, -0.11), V(1.44, 0.65, -0.11), 58, plus(KU, 0, 1, 0), 1, 'ende'],
  ].sort((a, b) => a[0] - b[0]);

  const RUTE_BASIS = plus(AN, 0.25, 0.95, 0.15), SPITZE_HOCH = V(4.6, 2.8, -0.6), LANDUNG = V(1.4, 0.12, -2.0);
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
    const fokAbstand = cam.position.distanceTo(fok0);
    bokeh.uniforms.focus.value = fokAbstand;
    bokeh.uniforms.aperture.value = fokAbstand < 1 ? 0.004 : 0.0015;
    sonne.target.position.set(blick.x, 0, blick.z); sonne.position.copy(sonne.target.position).add(V(-4, 8, 6)); sonne.target.updateMatrixWorld();
    wasserTex.offset.set(t * 0.05, t * 0.012);

    // Ausrüstung ploppt bei „Zusammen“ nacheinander auf der Kiesbank auf
    ['pfanne', 'rinne', 'eimer', 'hose'].forEach((n2, i) => { const s = backOut((t - S(7) - i * 0.15) / 0.35); aus[n2].visible = s > 0.01; aus[n2].scale.setScalar(Math.max(0.001, s) * 1.3); });

    // Kumpel: arbeitet, Rücken, Jubel (Kette fliegt), ohne Kette, ratlos
    const kName = t >= S(20) ? 'kumpel_weg' : t >= S(16) ? 'kumpel_ohne' : t >= T.kflug ? 'kumpel_jubel_ohne' : t >= S(15) ? 'kumpel_jubel' : t >= S(13) && t < S(14) ? 'kumpel_ruecken' : 'kumpel_pfanne';
    zeigeFigur(kumpel, kName, KU, cam, { zeit: t, wippen: kName.startsWith('kumpel_jubel') ? 0.04 : 0 }); kumpel.material.color.set('#f2eee8');
    const zurCam = V(cam.position.x - KU.x, 0, cam.position.z - KU.z).normalize();
    const vorn = (d, h) => plus(KU, zurCam.x * d, h, zurCam.z * d);
    schaufel.visible = nm === 'schaufel'; siebG.visible = nm.startsWith('sieb');
    handPfanne.visible = !schaufel.visible && !siebG.visible && (kName === 'kumpel_pfanne' || kName === 'kumpel_ohne');
    if (schaufel.visible) { schaufel.position.copy(vorn(0.25, 0.35)); schaufel.rotation.set(0.5 + Math.sin(t * 7) * 0.25, Math.atan2(zurCam.x, zurCam.z), 0.3); }
    if (siebG.visible) { siebG.position.copy(vorn(0.22, 0.62)).add(V(Math.sin(t * 22) * 0.02, 0, 0)); }
    if (handPfanne.visible) { handPfanne.position.copy(vorn(0.22, nm.startsWith('schwenk') ? 0.42 : 0.86)); handPfanne.rotation.set(0.15 + Math.sin(t * 6) * 0.12, t * 3, Math.cos(t * 6) * 0.12); }
    // Hook: kräftiges Rütteln, Nuggets glitzern
    if (nm === 'hookpfanne') handPfanne.position.add(V(Math.sin(t * 11) * 0.035, Math.abs(Math.sin(t * 11)) * 0.015, 0));
    nuggets.forEach((m, i) => { m.visible = t < S(3); m.material.emissiveIntensity = 0.5 + Math.max(0, Math.sin(t * 6 + i * 1.7)) * 1.5; });
    spritzer.forEach((m, i) => {
      m.visible = handPfanne.visible;
      if (!m.visible) return;
      const q = (t * 1.6 + i * 0.37) % 1, a = i * 2.4;
      m.position.copy(handPfanne.position).add(V(Math.cos(a) * (0.16 + q * 0.18), Math.sin(q * Math.PI) * 0.16 - q * 0.05, Math.sin(a) * (0.16 + q * 0.18)));
      m.scale.setScalar(1 - q * 0.6);
    });
    kies.forEach((m, i) => { const q = (t * 0.6 + i / 34) % 1; m.position.set(0.55 - q * 1.1, 0.03 + Math.abs(Math.sin(q * 20 + i)) * 0.01, Math.sin(i * 3.1) * 0.08); m.rotation.set(t * 4 + i, i, t * 3); });
    ringe.forEach((m, i) => { const q = (t * 0.5 + i / 3) % 1; m.scale.setScalar(1 + q * 3); m.material.opacity = 0.5 * (1 - q); });
    pfNah.rotation.y = t * 0.8;
    flitter.forEach((f, i) => { f.material.emissiveIntensity = 0.4 + Math.max(0, Math.sin(t * 5 + i * 1.9)) * 1.6; });

    // Angler mit Rute; ab „raus“ hebt er die Kette aus dem Rhein
    zeigeFigur(angler, t >= S(20) ? 'angler_lacht' : 'angler', AN, cam, { zeit: t + 2 }); angler.material.color.set('#f2eee8');
    const hoch = raus((t - T.raus + 0.3) / 0.7);
    const spitze = SPITZE.clone().lerp(SPITZE_HOCH, hoch);
    const dir = spitze.clone().sub(RUTE_BASIS);
    rute.position.copy(RUTE_BASIS).addScaledVector(dir, 0.5); rute.scale.set(1, dir.length(), 1);
    rute.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    let ende = V(spitze.x, 0.12, spitze.z);
    const flug = (t - T.kflug) / 1.0;
    kette.visible = hoch > 0 || (flug > 0 && flug < 1);
    if (flug > 0 && flug < 1) {
      kette.position.copy(plus(KU, 0, 1.2, 0)).lerp(LANDUNG, flug); kette.position.y += Math.sin(flug * Math.PI) * 0.9;
      kette.rotation.set(t * 6, t * 4, 0); kette.scale.setScalar(1.8);
    } else if (hoch > 0) {
      ende = nm === 'angler3' ? plus(AN, 0.12, 1.28, 0.35) : nm === 'ende' ? plus(AN, 0.3, 1.05, 0.25) : spitze.clone().add(V(Math.sin(t * 2.5) * 0.05, -1.0 + (1 - hoch) * -1.2, 0));
      kette.position.copy(ende); kette.rotation.set(0, t * 1.5, 0); kette.scale.setScalar(nm === 'angler3' ? 1.4 : 3.2);
    }
    schnurGeo.setFromPoints([spitze, ende]);

    // Feinwaage: vorher „?,?? g“, am Tag acht zählt sie hoch
    const wq = clamp((t - T.waage) / Math.max(0.3, T.null3 - T.waage));
    const wText = t < S(18) ? '?,?? g' : `${(wq * 0.3).toFixed(2).replace('.', ',')} g`;
    wGold.visible = wq > 0;
    if (wZ.text !== wText) { wZ.text = wText; wTex.userData.neu(); }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
