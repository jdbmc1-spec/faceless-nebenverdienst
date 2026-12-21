// 3D-Szene Folge 17 (Kumpel heiraten): Standesamt (x≈0), Wohnung mit Sofa und Haustür (x≈30).
// Basis: videos/falschparker/drei.mjs (Helfer, Figuren, Handy, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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

// ---------- Orte ----------
// Standesamt: Raum um x=0, Rückwand z=−4,5, Schreibtisch z≈−2,6, Stuhlreihen z>1. Wohnung: x≈30, Rückwand z=−4 mit Haustür bei x=WX+3.
const WX = 30;
const KB = V(0.7, 0, -1.25); // Kumpel als Braut vor dem Tisch
const BE = V(0, 0, -3.35); // Standesbeamtin hinter dem Tisch
const KIM = V(-0.6, 0, -1.25); // Kims Füße (Sneaker)
const CHEF = V(1.75, 0, -1.3);
const SOFA = V(WX - 1, 0, -2.9);
const KSOFA = V(WX - 1.1, -0.33, -2.75); // nurOben-Sprite sitzt auf dem Sofa
const KGELD = V(WX + 0.9, 0, -1.6);
const TUER = V(WX + 3, 0, -4); // Türmitte in der Rückwand
const AMTP = V(WX + 3, 0, -4.45);

const holzTex = tex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 150 + zufall() * 30; g.fillStyle = `rgb(${v},${v * 0.68},${v * 0.42})`; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(60,35,20,0.5)'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect(zufall() * w, i * 64, 2, 62); } rausch(g, w, h, 6000, () => `rgba(80,50,30,${zufall() * 0.12})`, 2); }, [6, 6]);
const teppichTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#9b3b4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b04a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); rausch(g, w, h, 4000, () => `rgba(60,10,20,${zufall() * 0.2})`, 2); });
const tapeteTex = (farbe, muster) => tex(256, 256, (g, w, h) => { g.fillStyle = farbe; g.fillRect(0, 0, w, h); g.fillStyle = muster; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(32 + x * 64 + (y % 2) * 32, 32 + y * 64, 5, 0, 7); g.fill(); } }, [8, 3]);
const fensterTex = tex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0f2'); gr.addColorStop(1, '#e8f2f8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb84a'; g.beginPath(); g.arc(60, 470, 90, 0, 7); g.arc(200, 490, 80, 0, 7); g.fill(); g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); g.fillRect(w / 2 - 6, 0, 12, h); g.fillRect(0, h * 0.4, w, 12); });

function standesamt(szene) {
  G = szene;
  flaeche(14, 14, new THREE.MeshStandardMaterial({ map: holzTex, roughness: 0.6 }), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  flaeche(2.2, 6.5, new THREE.MeshStandardMaterial({ map: teppichTex, roughness: 0.95 }), 0, 0.004, 1.2, -Math.PI / 2);
  const wand = new THREE.MeshStandardMaterial({ map: tapeteTex('#efe4d2', '#e2d3bb'), roughness: 0.95 });
  netz(new THREE.BoxGeometry(14, 5, 0.2), wand, 0, 2.5, -4.6);
  for (const s of [-1, 1]) netz(new THREE.BoxGeometry(0.2, 5, 14), wand, s * 6, 2.5, 0);
  // hohe Fenster und Schild
  for (const x of [-4, 4]) flaeche(1.6, 3, new THREE.MeshBasicMaterial({ map: fensterTex, toneMapped: false }), x, 2.3, -4.49);
  const schild = tex(512, 128, (g, w, h) => { g.fillStyle = '#2f3f6e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = `900 60px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('STANDESAMT', w / 2, 86); });
  flaeche(2.4, 0.6, new THREE.MeshStandardMaterial({ map: schild, roughness: 0.6 }), 0, 4.1, -4.48);
  // Blumenbogen hinter dem Tisch
  const bogen = netz(new THREE.TorusGeometry(1.5, 0.07, 10, 40, Math.PI), std('#e8e2d6', { roughness: 0.5 }), 0, 1.4, -4.2); bogen.castShadow = false;
  const bluete = [std('#f7c6d4', { roughness: 0.7 }), std('#ffffff', { roughness: 0.7 }), std('#e8869e', { roughness: 0.7 })], blatt = std('#5f8f3e', { roughness: 0.9 });
  for (let i = 0; i <= 26; i++) { const a = Math.PI * i / 26; kugel(0.13 + zufall() * 0.06, i % 4 === 3 ? blatt : bluete[i % 3], Math.cos(a) * 1.5, 1.4 + Math.sin(a) * 1.5, -4.15 + zufall() * 0.1); }
  for (const s of [-1, 1]) zyl(0.07, 0.07, 1.4, std('#e8e2d6'), s * 1.5, 0.7, -4.2, 10);
  // Schreibtisch mit Tischdecke, Blumen, Ringkissen
  kiste(2.4, 0.06, 0.9, std('#f6f3ee', { roughness: 0.8 }), 0, 0.78, -2.65, 0, 0.02);
  netz(new THREE.BoxGeometry(2.42, 0.72, 0.92), std('#f6f3ee', { roughness: 0.9 }), 0, 0.38, -2.65);
  for (const s of [-1, 1]) { zyl(0.08, 0.06, 0.22, std('#cfe3ee', { roughness: 0.1, metalness: 0.2 }), s * 0.95, 0.92, -2.7, 14); for (let i = 0; i < 6; i++) kugel(0.06, bluete[i % 3], s * 0.95 + (zufall() - 0.5) * 0.16, 1.08 + zufall() * 0.08, -2.7 + (zufall() - 0.5) * 0.14); }
  kiste(0.22, 0.05, 0.22, std('#c8324a', { roughness: 0.6 }), 0.2, 0.84, -2.45, 0.3, 0.03);
  for (const x of [0.16, 0.24]) netz(new THREE.TorusGeometry(0.03, 0.008, 8, 20), std('#e8c25a', { metalness: 0.9, roughness: 0.25 }), x, 0.89, -2.45, Math.PI / 2);
  kiste(0.34, 0.02, 0.24, std('#2f3f6e'), -0.35, 0.82, -2.5, -0.1, 0.005);
  // Stuhlreihen für Gäste (leer)
  const stuhl = std('#f4f1ea', { roughness: 0.6 });
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = s * (1.6 + i * 0.75), z = 1.4 + r * 1.2;
    kiste(0.5, 0.06, 0.46, stuhl, x, 0.46, z, 0, 0.02); kiste(0.5, 0.55, 0.05, stuhl, x, 0.75, z + 0.22, 0, 0.02);
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) zyl(0.02, 0.02, 0.46, stuhl, x + dx, 0.23, z + dz, 6);
    kiste(0.6, 0.1, 0.1, std('#f7c6d4'), x, 1.03, z + 0.24, 0, 0.04); // Schleife
  }
}

function wohnung(szene) {
  G = szene;
  flaeche(12, 12, new THREE.MeshStandardMaterial({ map: holzTex, roughness: 0.7 }), WX, 0, 0, -Math.PI / 2).receiveShadow = true;
  flaeche(3.2, 2.2, new THREE.MeshStandardMaterial({ map: teppichTex, roughness: 0.95, color: '#c9d6e8' }), WX - 1, 0.004, -1.2, -Math.PI / 2);
  const wand = new THREE.MeshStandardMaterial({ map: tapeteTex('#d9e2e6', '#c9d4d9'), roughness: 0.95 });
  // Rückwand mit Türloch (Tür 1,0 × 2,15 bei x = WX+3)
  netz(new THREE.BoxGeometry(7.5, 3, 0.2), wand, WX - 1.25, 1.5, -4.1);
  netz(new THREE.BoxGeometry(3.5, 3, 0.2), wand, WX + 5.25, 1.5, -4.1);
  netz(new THREE.BoxGeometry(1.0, 0.85, 0.2), wand, WX + 3, 2.575, -4.1);
  for (const s of [-1, 1]) netz(new THREE.BoxGeometry(0.2, 3, 12), wand, WX + s * 6, 1.5, 0);
  // Türrahmen, Treppenhaus dahinter
  const rahmen = std('#f4f2ec', { roughness: 0.6 });
  for (const s of [-1, 1]) kiste(0.08, 2.2, 0.26, rahmen, TUER.x + s * 0.54, 1.1, -4.1); kiste(1.16, 0.08, 0.26, rahmen, TUER.x, 2.19, -4.1);
  netz(new THREE.BoxGeometry(3, 3, 0.2), std('#b9b2a2', { roughness: 0.9 }), TUER.x, 1.5, -5.6);
  netz(new THREE.BoxGeometry(3, 0.1, 1.6), std('#8a857c', { roughness: 0.9 }), TUER.x, 0.0, -4.9);
  netz(new THREE.BoxGeometry(0.2, 3, 1.6), std('#b9b2a2', { roughness: 0.9 }), TUER.x - 1.4, 1.5, -4.9);
  // Fenster, Stehlampe, Fernseher-Kommode, Pizzakarton
  flaeche(1.4, 1.6, new THREE.MeshBasicMaterial({ map: fensterTex, toneMapped: false }), WX - 3.2, 1.7, -3.99);
  zyl(0.02, 0.02, 1.6, std('#2d2a3e'), WX - 3.4, 0.8, -3.2, 8); zyl(0.12, 0.25, 0.32, new THREE.MeshStandardMaterial({ color: '#ffe6b0', emissive: '#ffcf7a', emissiveIntensity: 0.8 }), WX - 3.4, 1.7, -3.2, 16);
  kiste(1.6, 0.5, 0.45, std('#6b4a32', { roughness: 0.7 }), WX - 1, 0.25, 0.9, 0, 0.02);
  kiste(0.42, 0.05, 0.42, std('#c9a674', { roughness: 0.9 }), WX + 0.3, 0.06, -1.3, 0.4, 0.01);
  // Sofa (Kumpels Bett): Sitz, Lehne, Armlehnen, Decke, Kissen
  const stoff = std('#5a7a9a', { roughness: 0.95 }), dunkel = std('#486684', { roughness: 0.95 });
  kiste(2.4, 0.42, 0.95, stoff, SOFA.x, 0.25, SOFA.z, 0, 0.08);
  kiste(2.4, 0.62, 0.25, dunkel, SOFA.x, 0.65, SOFA.z - 0.42, 0, 0.1);
  for (const s of [-1, 1]) kiste(0.24, 0.62, 0.95, dunkel, SOFA.x + s * 1.2, 0.36, SOFA.z, 0, 0.1);
  kiste(0.9, 0.08, 0.8, std('#e8c25a', { roughness: 1 }), SOFA.x + 0.6, 0.5, SOFA.z + 0.05, 0.1, 0.04); // Decke
  kiste(0.45, 0.28, 0.14, std('#f4f2ec', { roughness: 1 }), SOFA.x + 0.85, 0.62, SOFA.z - 0.2, 0.3, 0.06); // Kissen
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#e9dfcf');
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 120); szene.add(cam);
  szene.add(new THREE.HemisphereLight('#fff4e4', '#8a7a62', 1.25));
  const sonne = new THREE.DirectionalLight('#ffe6c2', 2.2); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  szene.add(sonne, sonne.target);
  standesamt(szene); wohnung(szene);
  G = szene;
  const pmrem = new THREE.PMREMGenerator(r), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: '#f2e6d4', side: THREE.BackSide })));
  szene.environment = pmrem.fromScene(env, 0.03).texture;

  // Haustür (dreht sich auf)
  const tuerGrp = new THREE.Group(); tuerGrp.position.set(TUER.x - 0.5, 0, -4.05); szene.add(tuerGrp); G = tuerGrp;
  kiste(1.0, 2.15, 0.05, std('#7a3b2e', { roughness: 0.6 }), 0.5, 1.075, 0, 0, 0.01);
  kugel(0.035, std('#d9b04a', { metalness: 0.8, roughness: 0.3 }), 0.88, 1.0, 0.05);
  G = szene;
  // Kims Sneaker und Beine (nur in der Sneaker-Einstellung)
  const kimBeine = new THREE.Group(); szene.add(kimBeine); G = kimBeine;
  for (const s of [-1, 1]) {
    kiste(0.13, 0.1, 0.3, std('#ffffff', { roughness: 0.5 }), KIM.x + s * 0.11, 0.05, KIM.z + 0.04, 0, 0.04);
    kiste(0.14, 0.03, 0.31, std('#e23d4d', { roughness: 0.5 }), KIM.x + s * 0.11, 0.015, KIM.z + 0.04, 0, 0.01);
    zyl(0.065, 0.075, 0.85, std('#4a67b0', { roughness: 0.8 }), KIM.x + s * 0.11, 0.52, KIM.z - 0.02, 12);
  }
  G = szene;
  // Reis (fliegt von der Kamera zum Paar)
  const reis = Array.from({ length: 70 }, () => { const m = kugel(0.022, std('#fbf8f0', { roughness: 0.6 }), 0, -5, 0); m.scale.set(1, 1.8, 1); m.castShadow = false; return m; });

  // Figuren
  const kumpel = figur(1.72), beamtin = figur(1.68), amt = figur(1.66), chef = figur(1.78);
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;

  // Kims Handy
  const handy = new THREE.Group(); cam.add(handy); G = handy;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const hZ = { modus: 'r1', n: 0 };
  const KOPF_H = { r1: ['STEUER-TRICK', 'NACHGERECHNET', 'zu versteuern im Jahr'], r10: ['NACH', '10 JAHREN', 'Splitting-Vorteil'], check: ['DEUTSCHLAND-', 'CHECK', 'Ehe unter Freunden'], scheidung: ['SCHEIDUNG', 'ZUGEWINN', 'Erspartes aus der Ehe'] };
  const zeilen = {
    r1: [['Du: 60.000 €', '#2a2622'], ['Er: 0 €', '#2a2622'], ['Verheiratet: −5.800 €', '#1f9d55'], ['jedes Jahr', '#1f9d55']],
    r10: [['10 × 5.800 €', '#2a2622'], ['= 58.000 €', '#1f9d55']],
    check: [['Freunde heiraten: erlaubt', '#1f9d55'], ['Ehe nur zum Schein:', '#c0392b'], ['kann aufgehoben werden', '#c0392b']],
    scheidung: [['Erspart: 58.000 €', '#2a2622'], ['Hälfte für ihn', '#c0392b'], ['= 29.000 €', '#c0392b']],
  };
  const hTex = tex(540, 1100, (g, w, h) => {
    const [k1, k2, unter] = KOPF_H[hZ.modus];
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 190);
    g.fillStyle = '#ffd23f'; g.font = `900 46px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(k1, w / 2, 92); g.fillText(k2, w / 2, 150);
    g.fillStyle = '#7a746c'; g.font = `700 32px ${SCHRIFT}`; g.fillText(unter, w / 2, 250);
    zeilen[hZ.modus].slice(0, hZ.n).forEach(([z, f], i) => {
      const y = 360 + i * 165;
      g.fillStyle = f; g.fillRect(30, y - 70, w - 60, 130);
      g.fillStyle = '#fff'; g.font = `900 ${z.length > 22 ? 32 : z.length > 15 ? 40 : 52}px ${SCHRIFT}`; g.fillText(z, w / 2, y + 14);
    });
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false, color: '#b4b4b4' }), 0, 0, 0.0051);
  G = szene; handy.position.set(0.012, -0.03, -0.3); handy.rotation.set(-0.12, -0.05, 0.04);

  // Nachbearbeitung wie Folge 16, warm für Innenräume
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 3, aperture: 0.002, maxblur: 0.006 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.2, 0.5, 0.88));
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
  const T = {
    sneaker: wt(1, 'Sneaker'), du60: wt(4, '60000'), null4: wt(4, 'null'), s58: wt(6, '5800'), jahr6: wt(6, 'Jahr'),
    zehn: wt(8, 'zehn'), e58: wt(8, '58000'), amt: wt(9, 'Amt'), ruft: wt(11, 'ruft'), sofa11: wt(11, 'Sofa'),
    heiraten12: wt(12, 'heiraten'), schein: wt(12, 'Schein'), aufgehoben: wt(12, 'aufgehoben'),
    haelfte: wt(14, 'Hälfte'), kriegt: wt(14, 'kriegt'), derselbe: wt(15, 'Derselbe'), wieder: wt(15, 'wieder'),
    reis: wt(16, 'Reis'),
  };
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const nah = (ab, p, seite, name, wisch = 0, h = 1.52) => [ab, plus(p, seite, h + 0.03, 1.75), plus(p, seite * 0.85, h + 0.03, 1.6), plus(p, 0, h, 0), plus(p, 0, h, 0), 38, plus(p, 0, h + 0.08, 0), wisch, name];
  const halb = (ab, p, seite, name, wisch = 0, h = 1.38) => [ab, plus(p, seite, h + 0.02, 2.4), plus(p, seite * 0.9, h + 0.02, 2.2), plus(p, 0, h, 0), plus(p, 0, h, 0), 42, plus(p, 0, h + 0.02, 0), wisch, name];
  const handyBild = (ab, p, name, seite = 0.1, wisch = 1) => [ab, plus(p, seite, 1.45, 2.3), plus(p, seite, 1.45, 2.22), plus(p, 0, 1.2, 0), plus(p, 0, 1.2, 0), 45, 'handy', wisch, name];

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name]
  const EIN = [
    [0, V(-1.3, 1.45, 2.6), V(-1.0, 1.42, 2.2), V(0.35, 1.15, -2.2), V(0.4, 1.15, -2.2), 50, plus(KB, 0, 1.2, 0), 0, 'paar'],
    nah(S(1), KB, -0.35, 'braut', 1),
    [T.sneaker, V(-0.2, 0.55, -0.15), V(-0.3, 0.5, -0.3), V(-0.6, 0.15, -1.2), V(-0.6, 0.12, -1.2), 42, plus(KIM, 0, 0.05, 0), 0, 'sneaker'],
    nah(S(2), BE, 0.3, 'beamtin', 1, 1.48),
    nah(S(3), KB, -0.3, 'steuer', 1),
    handyBild(S(4), KB, 'handyr1'),
    [S(5), V(WX + 1.6, 1.25, 1.2), V(WX + 1.2, 1.2, 0.9), V(WX - 1.1, 0.85, -2.8), V(WX - 1.1, 0.85, -2.8), 44, plus(KSOFA, 0, 1.1, 0), 1, 'sofa'],
    handyBild(S(6), KSOFA, 'handyr1b', 0.3),
    [S(7), V(WX - 3.2, 1.3, 0.6), V(WX + 0.6, 1.3, 0.9), V(WX - 1.4, 0.9, -2.8), V(WX - 0.8, 0.9, -2.8), 44, plus(KSOFA, 0, 1.1, 0), 1, 'markier'],
    handyBild(S(8), KSOFA, 'handyr10', 0.25),
    [S(9), V(WX + 1.8, 1.55, 0.6), V(WX + 2.2, 1.55, -0.4), V(WX + 3, 1.3, -4.2), V(WX + 3, 1.4, -4.3), 44, plus(TUER, 0, 1.3, 0), 1, 'tuer'],
    nah(T.amt + 0.25, AMTP, 0.25, 'amt', 0, 1.48),
    halb(S(11), AMTP, -0.35, 'amt2', 0, 1.42),
    [T.ruft, V(WX - 0.6, 1.1, -0.9), V(WX - 0.75, 1.05, -1.1), plus(KSOFA, 0, 1.05, 0), plus(KSOFA, 0, 1.1, 0), 40, plus(KSOFA, 0, 1.1, 0), 1, 'ruft'],
    handyBild(S(12), AMTP, 'handycheck', -0.2),
    nah(S(13), AMTP, -0.2, 'amtflop', 1, 1.48),
    handyBild(S(14), KSOFA, 'handyscheid', 0.2),
    halb(T.kriegt, KGELD, -0.5, 'geld', 1),
    [T.derselbe, V(0.2, 1.5, 1.4), V(0.4, 1.5, 0.9), plus(KB, 0, 1.45, 0), plus(KB, 0, 1.5, 0), 40, plus(KB, 0, 1.5, 0), 0, 'braut2'],
    [T.wieder, V(-0.5, 1.45, 3.4), V(-0.2, 1.45, 3.0), V(0.9, 1.2, -1.6), V(1.0, 1.2, -1.6), 46, plus(KB, 0.4, 1.2, 0), 0, 'paar2'],
    halb(S(16), CHEF, -0.3, 'chef', 1, 1.48),
    [T.reis - 0.15, V(-0.3, 1.5, 1.6), V(0.0, 1.5, 1.2), V(1.3, 1.25, -1.3), V(1.3, 1.3, -1.3), 46, plus(KB, 0.5, 1.3, 0), 0, 'reis'],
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
    const handyAn = nm.startsWith('handy');
    const fokAbstand = fok0 === 'handy' ? 0.3 : cam.position.distanceTo(fok0);
    bokeh.uniforms.focus.value = fokAbstand;
    bokeh.uniforms.aperture.value = fokAbstand < 1 ? 0.004 : 0.0015;
    sonne.target.position.set(blick.x, 0, blick.z); sonne.position.copy(sonne.target.position).add(V(-4, 8, 6)); sonne.target.updateMatrixWorld();

    const inWohnung = cam.position.x > 15;
    // Tür: geht bei „Amt“ auf
    tuerGrp.rotation.y = -1.6 * raus((t - T.amt + 0.4) / 0.6);
    kimBeine.visible = nm === 'sneaker';

    // Kumpel
    let kName = null, kPos = KB;
    if (!inWohnung) kName = nm === 'steuer' || nm === 'handyr1' ? 'kumpel_steuer' : t >= S(15) ? 'kumpel_winken' : 'kumpel_braut';
    else if (t >= T.kriegt) { kPos = KGELD; kName = 'kumpel_geld'; }
    else { kPos = KSOFA; kName = t >= T.ruft && t < S(12) ? 'kumpel_ruft' : 'kumpel_sofa'; }
    if (nm === 'tuer' || nm === 'amt' || nm === 'amt2' || nm === 'amtflop' || nm === 'handycheck') kName = kName === 'kumpel_geld' ? kName : null;
    kumpel.visible = !!kName;
    if (kName) { zeigeFigur(kumpel, kName, kPos, cam, { zeit: t }); kumpel.material.color.set('#f2eee8'); }
    // Standesbeamtin (nicht in der zweiten Hochzeit vorn, sie steht hinten)
    beamtin.visible = !inWohnung;
    if (!inWohnung) { zeigeFigur(beamtin, t >= S(2) && t < S(3) ? 'beamtin_frage' : 'beamtin', BE, cam, { zeit: t + 1 }); beamtin.material.color.set('#f2eee8'); }
    // Frau vom Amt in der Tür
    const amtAn = inWohnung && t >= T.amt - 0.2 && t < S(14);
    amt.visible = amtAn;
    if (amtAn) { zeigeFigur(amt, 'amt', AMTP, cam, { zeit: t + 2 }); amt.material.color.set('#f2eee8'); }
    // Chef in der Pointe
    const chefAn = !inWohnung && t >= S(16);
    chef.visible = chefAn;
    if (chefAn) { zeigeFigur(chef, 'chef', CHEF, cam, { zeit: t + 3 }); chef.material.color.set('#f2eee8'); }

    // Reis: Bögen von der Kamera zum Paar, ab „Reis“
    reis.forEach((m, i) => {
      const q = (t - T.reis - (i % 14) * 0.05) / 0.9;
      m.visible = q > 0 && q < 1.4;
      if (!m.visible) return;
      const ziel = V(0.4 + Math.sin(i * 1.7) * 0.9, 1.6 + Math.cos(i * 2.3) * 0.35, -1.3 + Math.sin(i) * 0.3);
      const von = V(-0.15 + Math.sin(i * 3.1) * 0.1, 1.25, 1.0);
      const qq = Math.min(q, 1);
      m.position.copy(von).lerp(ziel, qq); m.position.y += Math.sin(qq * Math.PI) * 0.5 - (q > 1 ? (q - 1) * 3 : 0);
      m.rotation.set(i, t * 6 + i, 0);
    });

    // Kims Hand mit Handy
    handy.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = { handyr1: 'r1', handyr1b: 'r1', handyr10: 'r10', handycheck: 'check', handyscheid: 'scheidung' }[nm];
      const zeiten = { r1: [T.du60, T.null4, T.s58, T.jahr6], r10: [T.zehn, T.e58], check: [T.heiraten12, T.schein, T.aufgehoben], scheidung: [S(14) + 0.2, T.haelfte, T.haelfte + 0.6] }[modus];
      const anz = zeiten.filter((x) => t >= x).length;
      if (hZ.modus !== modus || hZ.n !== anz) { hZ.modus = modus; hZ.n = anz; hTex.userData.neu(); }
      handy.position.y = -0.03 + Math.sin(t * 2.1) * 0.002;
    }
    if (arm.visible) { zeigeFigur(arm, 'arm_kim', V(0.03, -0.43, -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set('#ece6e0'); }

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
