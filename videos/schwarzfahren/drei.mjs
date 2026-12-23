// 3D-Szene Folge 19 (Schwarzfahrer-Kasse): U-Bahn-Waggon entlang x, Tür auf der Fernseite (z = −1,35), Bahnsteig dahinter.
// Basis: videos/goldwaschen/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
let saat = 19;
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
// Waggon: x −7…7, z −1,35…1,35, Boden y = 0, Decke y = 2,25. Tür Fernseite x −0,65…0,65.
const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.4, ...o });
const KU = V(1.55, 0, -0.35); // Kumpel (Kassenwart)
const KS = V(2.1, 0.46, -1.08); // Kassette auf der Bank
const AU = V(-1.05, 0, -1.15); // Fahrkartenautomat
const AS = V(-1.05, 1.36, -0.955); // Bildschirm des Automaten
const EN = V(0.85, 1.2, -0.6); // Entwerter an der Haltestange
const M1 = V(-2.2, 0, 0.15), M2 = V(3.2, 0, 0.35), M3 = V(-3.6, 0, -0.45), M4 = V(4.6, 0, 0.6);
const BR = V(1.67, 1.0, -0.05); // Brief vor dem Kumpel
const PH = V(2.05, 1.3, -0.2); // Handy des Kumpels (Pose „zeigt“)
const bodenTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#5d6168'; g.fillRect(0, 0, w, h); rausch(g, w, h, 5000, () => `rgba(${60 + zufall() * 80},${62 + zufall() * 80},${70 + zufall() * 80},0.6)`, 2); }, [14, 3]);
const moquette = tex(256, 256, (g, w, h) => { g.fillStyle = '#23356b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = ['#e0531a', '#ffd23f', '#3aa6d8', '#16224a'][i % 4]; const x = zufall() * w, y = zufall() * h; g.fillRect(x, y, 6 + zufall() * 10, 3); } }, [6, 1]);
const tunnelTex = tex(1024, 256, (g, w, h) => { g.fillStyle = '#121419'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2027'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 4, h); for (let i = 0; i < 4; i++) { const x = i * 256 + 60; const r = g.createRadialGradient(x, 80, 0, x, 80, 60); r.addColorStop(0, 'rgba(255,230,180,0.95)'); r.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = r; g.fillRect(x - 60, 20, 120, 120); } g.fillStyle = 'rgba(80,90,110,0.7)'; g.fillRect(0, 170, w, 8); g.fillRect(0, 196, w, 4); }, [4, 1]);
const kachelTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e8dfc8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9bea2'; g.lineWidth = 3; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#2f6db5'; g.fillRect(0, 300, w, 40); }, [8, 2]);
const steigTex = tex(512, 256, (g, w, h) => { g.fillStyle = '#a9abad'; g.fillRect(0, 0, w, h); rausch(g, w, h, 2500, () => `rgba(${120 + zufall() * 80},${120 + zufall() * 80},${120 + zufall() * 80},0.5)`, 2); g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, 22); }, [10, 1]);
const schildTex = tex(1024, 192, (g, w, h) => { g.fillStyle = '#1f4f9e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff'; g.font = `900 110px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('STADTMITTE', w / 2, 136); });
const WAND = std('#e9e7e1', { roughness: 0.6 }), WAND2 = std('#9aa3ad', { roughness: 0.5 }), GELB = phys({ color: '#f2c230', metalness: 0.4, roughness: 0.3, clearcoat: 0.6 });

const LICHT_M = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6e8', emissiveIntensity: 1.6 });
function waggon(szene) {
  G = szene;
  flaeche(14, 2.7, new THREE.MeshStandardMaterial({ map: bodenTex, roughness: 0.85 }), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  netz(new THREE.PlaneGeometry(1.3, 0.12), std('#ffd23f'), 0, 0.002, -1.27, -Math.PI / 2, 0, 0, false); // Türkante
  const decke = kiste(14, 0.05, 2.8, WAND, 0, 2.27, 0); decke.castShadow = false;
  // Wände mit Fenstern: Brüstung, Oberband, Pfeiler; Fernseite mit Türöffnung
  for (const s of [-1, 1]) {
    const z = s * 1.38;
    const segs = s < 0 ? [[-7, -0.65], [0.65, 7]] : [[-7, 7]];
    for (const [a, b] of segs) { const l = b - a, m = (a + b) / 2; kiste(l, 0.95, 0.06, WAND2, m, 0.475, z).castShadow = false; kiste(l, 0.4, 0.06, WAND, m, 2.05, z).castShadow = false; for (let x = a + 0.07; x <= b; x += 1.4) kiste(0.14, 0.9, 0.07, WAND, x, 1.4, z).castShadow = false; }
  }
  for (const s of [-1, 1]) kiste(0.06, 2.3, 2.8, WAND, s * 7, 1.15, 0).castShadow = false;
  kiste(0.08, 2.0, 0.08, WAND2, -0.69, 1.0, -1.38).castShadow = false; kiste(0.08, 2.0, 0.08, WAND2, 0.69, 1.0, -1.38).castShadow = false;
  // Lichtbänder
  for (const z of [-0.6, 0.6]) netz(new THREE.BoxGeometry(13.6, 0.03, 0.14), LICHT_M, 0, 2.235, z, 0, 0, 0, false);
  // Längsbänke mit Rückenlehne
  const bezug = new THREE.MeshStandardMaterial({ map: moquette, roughness: 0.95 });
  for (const s of [-1, 1]) for (const [a, b] of [[-6.7, -1.5], [1.5, 6.7]]) {
    const l = b - a, m = (a + b) / 2;
    kiste(l, 0.1, 0.42, bezug, m, 0.4, s * 1.12, 0, 0.03);
    kiste(l, 0.45, 0.08, bezug, m, 0.7, s * 1.31, 0, 0.03);
    kiste(l, 0.35, 0.36, std('#3a3f48', { roughness: 0.6 }), m, 0.175, s * 1.14);
  }
  // Haltestangen
  for (const [x, z] of [[0.85, -0.7], [-0.85, -0.7], [3.2, 0], [-3.2, 0], [5.5, 0], [-5.5, 0]]) zyl(0.02, 0.02, 2.25, GELB, x, 1.125, z, 14);
  for (const z of [-0.55, 0.55]) { const r = zyl(0.016, 0.016, 13.6, GELB, 0, 1.95, z, 12); r.rotation.z = Math.PI / 2; }
  // Werbeplakate über den Fenstern
  const plakat = (txt, farbe) => new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => { g.fillStyle = farbe; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 54px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(txt, w / 2, 84); }), roughness: 0.5 });
  [['IMMER EIN TICKET DABEI?', '#c0392b', -3.5, 1], ['BITTE TÜREN FREIHALTEN', '#2d2a3e', 3.5, 1], ['FAHREN OHNE TICKET: 60 €', '#c0392b', 4.2, -1], ['NÄCHSTER HALT: STADTMITTE', '#1f4f9e', -4.2, -1]].forEach(([t2, f, x, s]) => flaeche(1.2, 0.3, plakat(t2, f), x, 2.0, s * 1.345, 0, s > 0 ? Math.PI : 0));
}

function bahnsteig() {
  const grp = new THREE.Group(); G = grp;
  flaeche(30, 5, new THREE.MeshStandardMaterial({ map: steigTex, roughness: 0.8 }), 0, -0.01, -3.9, -Math.PI / 2).receiveShadow = true;
  flaeche(30, 4, new THREE.MeshStandardMaterial({ map: kachelTex, roughness: 0.4 }), 0, 2, -6.4);
  flaeche(3.2, 0.6, new THREE.MeshBasicMaterial({ map: schildTex, toneMapped: false, color: '#dddddd' }), -0.6, 2.4, -6.35);
  const lm = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff2dc', emissiveIntensity: 1.4 });
  for (let x = -12; x <= 12; x += 4) netz(new THREE.BoxGeometry(1.6, 0.05, 0.12), lm, x, 3.3, -4, 0, 0, 0, false);
  flaeche(30, 5, std('#2a2d34'), 0, 3.4, -3.9, Math.PI / 2);
  kiste(1.6, 0.06, 0.4, std('#8a5a32'), 2.8, 0.45, -5.9); for (const dx of [-0.7, 0.7]) kiste(0.06, 0.45, 0.35, STAHLM, 2.8 + dx, 0.22, -5.9);
  return grp;
}
const STAHLM = phys({ color: '#d8dce0', metalness: 0.9, roughness: 0.3 });

// Fahrkartenautomat: orangefarbenes Gehäuse, Bildschirm („Heute verkauft: 0“), Tasten, Münzschlitz, Ausgabefach
const aZ = { rot: false };
const automatTex = tex(400, 300, (g, w, h) => { g.fillStyle = '#0f2440'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = `900 40px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('FAHRKARTEN', w / 2, 52); g.fillStyle = '#cfe2ff'; g.font = `700 30px ${SCHRIFT}`; g.fillText('Heute verkauft:', w / 2, 110); g.fillStyle = aZ.rot ? '#ff4a3a' : '#ffffff'; g.font = `900 150px ${SCHRIFT}`; g.fillText('0', w / 2, 262); });
function automat() {
  const grp = new THREE.Group(); G = grp;
  const or = phys({ color: '#e8731a', roughness: 0.35, clearcoat: 0.7 });
  kiste(0.6, 1.7, 0.36, or, 0, 0.85, 0, 0, 0.04);
  kiste(0.48, 0.4, 0.02, std('#1b1d22', { roughness: 0.3 }), 0, 1.36, 0.18, 0, 0.01);
  flaeche(0.42, 0.315, new THREE.MeshBasicMaterial({ map: automatTex, toneMapped: false }), 0, 1.36, 0.192);
  for (let i = 0; i < 6; i++) kiste(0.09, 0.05, 0.02, phys({ color: i < 3 ? '#ffffff' : '#ffd23f', roughness: 0.3 }), -0.12 + (i % 3) * 0.12, 1.06 - Math.floor(i / 3) * 0.07, 0.185, 0, 0.008);
  kiste(0.08, 0.1, 0.03, STAHLM, 0.17, 0.85, 0.185, 0, 0.01); kiste(0.04, 0.006, 0.01, std('#111'), 0.17, 0.87, 0.202);
  kiste(0.3, 0.12, 0.06, std('#2a2d34'), 0, 0.42, 0.17, 0, 0.02);
  const kopf = tex(512, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8731a'; g.font = `900 60px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('TICKETS', w / 2, 70); });
  flaeche(0.5, 0.1, new THREE.MeshStandardMaterial({ map: kopf, roughness: 0.4 }), 0, 1.62, 0.182);
  return grp;
}
// Entwerter: roter Kasten mit Schlitz und Pfeil
function entwerter() {
  const grp = new THREE.Group(); G = grp;
  kiste(0.15, 0.24, 0.1, phys({ color: '#d9412b', roughness: 0.35, clearcoat: 0.6 }), 0, 0, 0, 0, 0.02);
  kiste(0.11, 0.008, 0.02, std('#111'), 0, 0.06, 0.05);
  const et = tex(256, 256, (g, w, h) => { g.fillStyle = '#d9412b'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 34px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('ENTWERTEN', w / 2, 140); g.beginPath(); g.moveTo(w / 2 - 30, 170); g.lineTo(w / 2 + 30, 170); g.lineTo(w / 2, 220); g.fill(); });
  flaeche(0.13, 0.13, new THREE.MeshStandardMaterial({ map: et, roughness: 0.4 }), 0, -0.04, 0.051);
  return grp;
}
// Geldkassette: offener Kasten, Deckel mit Scharnier hinten, Einsatz mit Münzfächern, Scheinbündel
const scheinMit = (wert) => tex(256, 128, (g, w, h) => { g.fillStyle = '#8cc08a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4e8a4c'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#2f6b2e'; g.font = `900 64px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(wert, w / 2, 86); });
const scheinTex = scheinMit('50 €'), kleinTex = [scheinMit('20 €'), scheinMit('10 €')];
const MUENZE = phys({ color: '#d9ad3c', metalness: 1, roughness: 0.25 });
function kassette(farbe = '#b8322a', name = '') {
  const grp = new THREE.Group(); G = grp;
  const rot = phys({ color: farbe, metalness: 0.55, roughness: 0.32, clearcoat: 0.5 });
  const W = 0.34, T = 0.24, H = 0.11;
  kiste(W, 0.008, T, rot, 0, 0.004, 0, 0, 0.003);
  for (const s of [-1, 1]) { kiste(W, H, 0.008, rot, 0, H / 2, s * T / 2, 0, 0.003); kiste(0.008, H, T, rot, s * W / 2, H / 2, 0, 0, 0.003); }
  kiste(W - 0.02, 0.006, T - 0.02, std('#2b2b30', { roughness: 0.8 }), 0, 0.012, 0);
  for (let i = 1; i < 4; i++) kiste(0.004, 0.03, 0.09, std('#1d1d22'), -W / 2 + i * 0.075, 0.03, -0.055);
  const deckel = new THREE.Group(); deckel.position.set(0, H, -T / 2); grp.add(deckel); G = deckel;
  kiste(W + 0.01, 0.012, T + 0.01, rot, 0, 0.006, T / 2, 0, 0.004);
  netz(new THREE.TorusGeometry(0.035, 0.006, 8, 20, Math.PI), STAHLM, 0, 0.014, T / 2, -Math.PI / 2, 0, 0);
  kiste(0.04, 0.02, 0.006, STAHLM, 0, -0.012, T + 0.003, 0, 0.003);
  if (name) flaeche(0.3, 0.075, new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => { g.fillStyle = '#3a1c66'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.font = `900 76px ${SCHRIFT}`; g.fillText(name, w / 2, 92); }), roughness: 0.7 }), 0, -0.003, 0.08, Math.PI / 2);
  G = grp;
  const stapel = Array.from({ length: 4 }, (_, i) => { const m = zyl(0.026, 0.026, 1, MUENZE, -W / 2 + 0.04 + i * 0.075, 0.016, -0.055, 20); return m; });
  const buendel = Array.from({ length: 2 }, (_, i) => kiste(0.13, 1, 0.065, new THREE.MeshStandardMaterial({ map: scheinTex, roughness: 0.8 }), -0.075 + i * 0.15, 0.016, 0.055, 0, 0.002));
  return { grp, deckel, stapel, buendel };
}
// Handy: Bildschirm als Canvas mit Modi (D-Ticket, Gruppenchat)
function handyBau(parent, gueltig) {
  const grp = new THREE.Group(); parent.add(grp); G = grp;
  kiste(0.078, 0.158, 0.009, std('#1b1b1f', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01);
  const Zs = { modus: 'dt', n: 0 };
  // Chat-Modi: Zeilen [Seite, Text]; „rot“ = Systemmeldung in Rot
  const CHATS = {
    raus: ['SCHWARZFAHR-KASSE', 'Gruppe · 80 Mitglieder', [['rechts', 'Zahlst du meine 60 €?'], ['links', 'Nein.'], ['rechts', 'Du hast unterschrieben!'], ['rot', 'Du wurdest entfernt']]],
    zettel: ['WEITERLEITEN', 'an 80 Kontakte', [['bild', ''], ['rechts', 'Er zahlt nicht!'], ['mitte', 'Gesendet an 80 Kontakte']]],
    dieb: ['80 NEUE NACHRICHTEN', 'Schwarzfahr-Kasse', [['links', 'DIEB!'], ['links', 'Wo ist mein Geld?'], ['links', 'Dieb!!'], ['links', 'Ich will meine 5 € zurück'], ['links', 'DIEB!!!'], ['links', 'Anzeige ist raus']]],
  };
  const t2 = tex(540, 1100, (g, w, h) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2d2a3e'; g.fillRect(0, 0, w, 200); g.textAlign = 'center';
    if (Zs.modus === 'dt' || Zs.modus === 'sperr') {
      const zu = Zs.modus === 'sperr';
      if (zu) { g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 200); }
      g.fillStyle = '#ffd23f'; g.font = `900 52px ${SCHRIFT}`; g.fillText('DEUTSCHLAND', w / 2, 92); g.fillText('TICKET', w / 2, 156);
      g.fillStyle = '#2a2622'; g.font = `900 170px ${SCHRIFT}`; g.fillText('63 €', w / 2, 420);
      g.fillStyle = '#7a746c'; g.font = `700 46px ${SCHRIFT}`; g.fillText('pro Monat', w / 2, 495);
      let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      g.fillStyle = '#2a2622'; for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (r() < 0.5 || (i < 3 && j < 3) || (i > 7 && j < 3) || (i < 3 && j > 7)) g.fillRect(105 + i * 30, 560 + j * 30, 30, 30);
      if (zu) { g.strokeStyle = '#c0392b'; g.lineWidth = 44; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 570); g.lineTo(430, 880); g.moveTo(430, 570); g.lineTo(110, 880); g.stroke(); }
      g.fillStyle = zu ? '#c0392b' : gueltig ? '#1f9d55' : '#e0531a'; g.fillRect(40, 940, w - 80, 110);
      g.fillStyle = '#fff'; g.font = `900 56px ${SCHRIFT}`; g.fillText(zu ? 'GESPERRT' : gueltig ? 'GÜLTIG' : 'JETZT KAUFEN', w / 2, 1015);
    } else {
      const [k1, k2, zeilen] = CHATS[Zs.modus];
      g.fillStyle = '#ffd23f'; g.font = `900 ${k1.length > 16 ? 36 : 46}px ${SCHRIFT}`; g.fillText(k1, w / 2, 92);
      g.fillStyle = '#cfcbe0'; g.font = `700 32px ${SCHRIFT}`; g.fillText(k2, w / 2, 152);
      let y = 240;
      zeilen.slice(0, Zs.n).forEach(([seite, txt]) => {
        if (seite === 'bild') { g.fillStyle = '#ffffff'; g.fillRect(150, y, 240, 320); g.strokeStyle = '#d8d2c8'; g.lineWidth = 4; g.strokeRect(150, y, 240, 320); g.fillStyle = '#2d2a3e'; g.font = `900 26px ${SCHRIFT}`; g.fillText('KASSEN-REGELN', w / 2, y + 46); g.fillStyle = '#bbb'; for (let i = 0; i < 5; i++) g.fillRect(175, y + 80 + i * 32, 150 + (i * 23) % 40, 10); g.strokeStyle = '#1f4fb2'; g.lineWidth = 5; g.beginPath(); g.moveTo(180, y + 270); g.bezierCurveTo(220, y + 230, 240, y + 300, 280, y + 255); g.bezierCurveTo(300, y + 240, 330, y + 290, 360, y + 260); g.stroke(); y += 345; return; }
        g.font = `${seite === 'links' && txt.startsWith('DIEB') ? 900 : 700} ${txt.startsWith('DIEB') ? 52 : 34}px ${SCHRIFT}`;
        const hh = txt.startsWith('DIEB') ? 110 : 96;
        const bw = Math.min(w - 60, g.measureText(txt).width + 50);
        const x = seite === 'links' ? 30 : seite === 'rechts' ? w - 30 - bw : (w - bw) / 2;
        g.fillStyle = seite === 'rechts' ? '#c9f0c0' : seite === 'mitte' ? '#ffe9a8' : seite === 'rot' ? '#c0392b' : '#ffffff';
        g.beginPath(); g.roundRect(x, y, bw, hh, 24); g.fill(); g.strokeStyle = '#d8d2c8'; g.lineWidth = 3; g.stroke();
        g.fillStyle = seite === 'rot' ? '#fff' : txt.startsWith('DIEB') || txt.startsWith('Dieb') ? '#c0392b' : '#2a2622'; g.textAlign = 'left'; g.fillText(txt, x + 25, y + hh / 2 + 12); g.textAlign = 'center';
        y += hh + 26;
      });
    }
  });
  flaeche(0.07, 0.143, new THREE.MeshBasicMaterial({ map: t2, toneMapped: false, color: '#b4b4b4' }), 0, 0, 0.0051);
  return { grp, Zs, t2 };
}
// Kassen-Regeln mit Unterschrift
const vertragTex = tex(320, 440, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; g.textAlign = 'center'; g.font = `900 34px ${SCHRIFT}`; g.fillText('KASSEN-REGELN', w / 2, 56); g.textAlign = 'left'; g.font = `700 24px ${SCHRIFT}`; g.fillText('1. Jeder zahlt 5 €', 24, 120); g.fillText('    im Monat.', 24, 150); g.fillText('2. Die Kasse zahlt', 24, 200); g.fillText('    jede Strafe.', 24, 230); g.fillStyle = '#888'; g.font = `700 20px ${SCHRIFT}`; g.fillText('Unterschrift Kassenwart:', 24, 320); g.strokeStyle = '#1f4fb2'; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 390); g.bezierCurveTo(70, 340, 100, 420, 140, 370); g.bezierCurveTo(170, 340, 200, 410, 240, 375); g.lineTo(290, 380); g.stroke(); });
// Strafzettel und Brief
const zettelTex = tex(256, 448, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = `900 30px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('KONTROLLE', w / 2, 47); g.fillStyle = '#2a2622'; g.font = `700 20px ${SCHRIFT}`; g.fillText('Erhöhtes', w / 2, 120); g.fillText('Beförderungsentgelt', w / 2, 146); g.font = `900 72px ${SCHRIFT}`; g.fillText('60 €', w / 2, 250); g.fillStyle = '#bbb'; for (let i = 0; i < 6; i++) g.fillRect(30, 300 + i * 22, 140 + (i * 37) % 60, 8); });
const briefTex = tex(512, 256, (g, w, h) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2622'; g.font = `700 26px ${SCHRIFT}`; g.textAlign = 'left'; g.fillText('An den', 40, 140); g.font = `900 34px ${SCHRIFT}`; g.fillText('Kassenwart', 40, 182); g.fillStyle = '#bbb'; g.fillRect(40, 200, 180, 8); g.fillRect(40, 220, 140, 8);
  g.save(); g.translate(390, 120); g.rotate(-0.18); g.strokeStyle = '#b3201e'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 82, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.stroke(); g.fillStyle = '#b3201e'; g.font = `900 21px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText('FINANZ-', 0, -6); g.fillText('AUFSICHT', 0, 20); g.font = `900 30px ${SCHRIFT}`; g.fillText('§', 0, -32); g.restore(); });

export function start(tl, SZ, gesamt, { ende = 0 } = {}) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#14161b');
  const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 80); szene.add(cam);
  const hemi = new THREE.HemisphereLight('#f4f6ff', '#6a6058', 1.25); szene.add(hemi);
  const sonne = new THREE.DirectionalLight('#fff6ea', 1.9); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  szene.add(sonne, sonne.target);
  waggon(szene);
  const steig = bahnsteig(); szene.add(steig);
  G = szene;
  const tunnelF = flaeche(40, 6, new THREE.MeshBasicMaterial({ map: tunnelTex }), 0, 1.2, -3.2);
  const tunnelN = flaeche(40, 6, new THREE.MeshBasicMaterial({ map: tunnelTex }), 0, 1.2, 3.2, 0, Math.PI);
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#d8dce4'); gr.addColorStop(0.55, '#6a7080'); gr.addColorStop(1, '#3a3d45'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture;
  const lichtMat = LICHT_M;

  // Tür (zwei Schiebeflügel mit Fenster)
  const fluegel = [-1, 1].map(() => { const g2 = new THREE.Group(); szene.add(g2); G = g2; kiste(0.64, 1.98, 0.04, std('#b9bec6', { roughness: 0.4, metalness: 0.3 }), 0, 0.99, 0, 0, 0.01); netz(new THREE.PlaneGeometry(0.46, 0.8), phys({ color: '#20262e', roughness: 0.05, transparent: true, opacity: 0.55 }), 0, 1.4, 0.022, 0, 0, 0, false); G = szene; return g2; });
  const auto = automat(); auto.position.copy(AU); szene.add(auto);
  const ent = entwerter(); ent.position.copy(EN); szene.add(ent);
  const kas = kassette(); szene.add(kas.grp); kas.grp.position.copy(KS); kas.grp.rotation.y = 0.15;
  const KS2 = V(-3.05, 0.46, -1.08); // Mias Kasse (Ende 2)
  const kas2 = kassette('#7a45c0', 'MIAS KASSE'); szene.add(kas2.grp); kas2.grp.position.copy(KS2); kas2.grp.rotation.y = -0.1;
  G = szene;
  const muenzen = Array.from({ length: 10 }, () => zyl(0.0125, 0.0125, 0.0035, MUENZE, 0, -5, 0, 20));
  const scheine = Array.from({ length: 8 }, () => flaeche(0.12, 0.06, new THREE.MeshStandardMaterial({ map: scheinTex, roughness: 0.8, side: THREE.DoubleSide }), 0, -5, 0));
  const zettel = flaeche(0.09, 0.158, new THREE.MeshStandardMaterial({ map: zettelTex, roughness: 0.8, side: THREE.DoubleSide }), 0, -5, 0);
  const brief = new THREE.Group(); szene.add(brief); G = brief;
  kiste(0.22, 0.11, 0.004, std('#f7f4ec', { roughness: 0.8 }), 0, 0, 0, 0, 0.002);
  flaeche(0.218, 0.108, new THREE.MeshStandardMaterial({ map: briefTex, roughness: 0.8 }), 0, 0, 0.0025);
  G = szene;
  const vertrag = flaeche(0.16, 0.22, new THREE.MeshStandardMaterial({ map: vertragTex, roughness: 0.8, side: THREE.DoubleSide }), 0, -5, 0);
  // Gerät des Kontrolleurs mit Anzeige (grün, piept rot)
  const geraet = new THREE.Group(); szene.add(geraet); G = geraet;
  kiste(0.08, 0.15, 0.03, std('#202227', { roughness: 0.4 }), 0, 0, 0, 0, 0.01);
  const anzeige = netz(new THREE.PlaneGeometry(0.06, 0.05), new THREE.MeshStandardMaterial({ color: '#1f9d55', emissive: '#2fd070', emissiveIntensity: 0.8 }), 0, 0.03, 0.016, 0, 0, 0, false);
  for (let i = 0; i < 6; i++) kiste(0.016, 0.01, 0.006, std('#8a8f99'), -0.02 + (i % 3) * 0.02, -0.025 - Math.floor(i / 3) * 0.02, 0.016, 0, 0.003);
  G = szene;
  // Motte steigt aus der leeren Kasse
  const motte = new THREE.Group(); szene.add(motte); G = motte;
  const mk = kugel(0.008, std('#6e6254'), 0, 0, 0); mk.scale.set(1, 1, 2.2);
  const fl = [-1, 1].map((s) => { const p = new THREE.Group(); motte.add(p); G = p; netz(new THREE.CircleGeometry(0.018, 10), std('#a89a86', { side: THREE.DoubleSide }), s * 0.016, 0, 0, -Math.PI / 2, 0, 0, false).scale.set(1, 1.4, 1); G = motte; return p; });
  G = szene;

  // Figuren
  const kumpel = figur(1.72), ko = [figur(1.8), figur(1.78), figur(1.76)];
  const mit = [figur(1.7), figur(1.75), figur(1.66), figur(1.72)];
  const MP = [M1, M2, M3, M4];
  const geher = [figur(1.7), figur(1.68)];
  const MENGE = [[-4.8, 0.3], [-4.2, -0.55], [-3.0, 0.45], [-2.7, -0.4], [-1.4, 0.45], [-1.9, -0.5], [4.9, -0.4], [2.6, -0.05], [3.7, -0.5], [4.4, 0.5], [-5.2, 0.5], [2.9, 0.75]].map(([x, z]) => V(x, 0, z));
  const menge = MENGE.map((_, i) => figur(1.62 + (i % 4) * 0.05));
  const arm = figur(0.5, { x: -90, y: -140, w: 180, h: 580 }); arm.removeFromParent(); cam.add(arm); arm.castShadow = false;
  const hKim = handyBau(cam, false); hKim.grp.position.set(0.012, -0.03, -0.3); hKim.grp.rotation.set(-0.12, -0.05, 0.04);
  const hKu = handyBau(szene, true); hKu.grp.position.copy(PH); hKu.grp.scale.setScalar(1.4);
  G = szene;

  // Nachbearbeitung wie Folge 18, Innenlicht
  const comp = new EffectComposer(r);
  comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(szene, cam));
  const bokeh = new BokehPass(szene, cam, { focus: 3, aperture: 0.002, maxblur: 0.006 });
  comp.addPass(bokeh);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.3, 0.5, 0.85));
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
  // Ende 2 hat vor dem Brief (Szene 23) eine Szene mehr; die Nummern unten zählen ohne sie
  const J = (i) => (ende === 2 && i >= 23 ? i + 1 : i);
  const wt = (i, wort, n = 0) => { const w = SZ[J(i)].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[J(i)].start;
  const TI = ende === 2 ? SZ[23] : null; // Einschub „Es steckt in seinem Ticket.“
  const E = gesamt;
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  const um = (p, a, d, h) => plus(p, Math.sin(a) * d, h, Math.cos(a) * d);
  // Nah/halbnah: Kamera im Winkel a um die Figur (0 = von +z), leichte Fahrt; lo senkt den Blick (Kopf rückt nach oben)
  const nah = (ab, p, a, name, { d = 1.0, h = 1.5, wisch = 1, fov = 40, lo = 0 } = {}) => [ab, um(p, a + 0.08, d * 1.1, h + 0.02), um(p, a, d, h + 0.02), plus(p, 0, h - lo, 0), plus(p, 0, h - lo, 0), fov, plus(p, 0, h, 0), wisch, name];
  const halb = (ab, p, a, name, o = {}) => nah(ab, p, a, name, { d: 1.5, h: 1.22, fov: 50, ...o });
  const det = (ab, z, o, name, { fov = 38, wisch = 1 } = {}) => [ab, z.clone().add(o.clone().multiplyScalar(1.12)), z.clone().add(o), z, z, fov, z, wisch, name];
  const KO_A = V(-1.75, 0, -0.15), KO_B = V(-3.0, 0, -0.2), KO_C = V(0.55, 0, 0.05), KO_D = V(0.2, 0, 0.05), KO_E = V(0, 0, -0.6);
  const DEV = (p) => plus(p, 0.18, 0.95, 0.22);
  const VT = plus(KU, 0.15, 1.05, 0.28), VT2 = plus(KU, 0.3, 1.25, 0.5); // Kassen-Regeln: gehalten, hingehalten
  const TOT_A = [V(6.2, 1.75, 0.7), V(5.8, 1.7, 0.6), V(-1, 1.0, -0.3), V(-1, 1.0, -0.2), 58, V(1.5, 1.2, -0.3)];
  const TOT_B = [V(-6.2, 1.8, -0.6), V(-5.8, 1.75, -0.5), V(2, 1.0, 0), V(2, 1.0, -0.1), 58, V(-1.5, 1.2, 0)];
  const HOCH = [V(3.0, 2.15, 1.0), V(2.6, 2.1, 1.0), V(0, 0.9, -0.6), V(0.2, 0.9, -0.6), 62, V(1.2, 1.2, -0.3)];
  const HANDY = (ab, name) => [ab, V(0.9, 1.45, 0.8), V(0.95, 1.45, 0.75), V(2.0, 1.0, -0.8), V(2.0, 1.0, -0.8), 45, 'handy', 1, name];
  const BR2 = plus(BR, 0.06, 0.003, 0);

  // ---------- Enden (ab Szene 28) ----------
  // ein: Einstellungen; ko/kumpel: Position bzw. Figur ab S(28); [a, b]-Listen: Tür offen, Halt, Menge, Geld fliegt raus, Kassen-Regeln, Handy des Kumpels
  const CHECKBILD = (zwei) => [
    [S(28), ...HOCH, 1, 'check'],
    det(wt(28, 'Geld') - 0.05, KS, V(-0.25, 0.4, 0.55), 'geld28', { fov: 44 }),
    det(wt(28, zwei) - 0.05, plus(VT, 0, 0.0, 0), V(0.05, 0.02, 0.5), 'vertrag3'),
    nah(wt(28, 'Versicherung') - 0.05, KU, -0.25, 'kumpel28', { lo: 0.12 }),
  ];
  const KURZ = [...(ende === 1 || ende === 2 ? [...CHECKBILD('Strafen'), det(S(29), BR2, V(0.03, 0.01, 0.24), 'siegel2', { fov: 36 }), [wt(29, 'Flop') - 0.05, ...TOT_A, 1, 'flop']] : [])];
  const RAUS_ENDE = (i, t) => V(0.3, 0, -0.6).lerp(V(0, 0, -2.3), raus((t - S(i)) / 0.9)); // Kontrolleur steigt zum Schluss aus
  const ENDE = {
    0: () => ({
      letzte: 34, briefBis: S(30), nett: [S(33), S(34)],
      ein: [
        ...CHECKBILD('Zahlung'),
        det(S(29), BR2, V(0.03, 0.01, 0.24), 'siegel2', { fov: 36 }),
        nah(wt(29, 'Erlaubnis') - 0.05, KU, 0.25, 'kumpel29', { lo: 0.12 }),
        [S(30), ...TOT_A, 1, 'flop'],
        det(S(31), KS, V(0.0, 0.55, 0.3), 'leer31', { fov: 44 }),
        nah(wt(31, 'Geld') - 0.05, KU, -0.2, 'grins'),
        det(S(32), PH, V(-0.05, 0.02, 0.42), 'kuhandy'),
        [S(33), ...TOT_B, 1, 'alle33'],
        nah(wt(33, 'keins') - 0.05, KO_C, -0.5, 'nickt', { h: 1.58 }),
      ],
      ko: (t) => (t >= S(33) ? KO_C : null), kumpel: (t) => (t >= S(31) ? 'kumpel_grins' : 'kumpel_oh'),
      menge: [[S(33), E + 1]], regeln: [[wt(28, 'Zahlung') - 0.05, wt(28, 'Versicherung') - 0.05]], handy: [[S(31), S(33)]],
    }),
    1: () => ({
      letzte: 40, briefBis: S(30), sperr: S(35), motte: S(36), boese: [S(38), S(39)],
      ein: [
        ...KURZ,
        [S(30), V(0.45, 1.5, 1.2), V(0.35, 1.5, 1.05), V(0, 1.25, -1.2), V(0, 1.3, -1.0), 54, V(0, 1.3, -0.95), 1, 'einstieg'],
        nah(wt(30, 'Kontrolleur') - 0.05, KO_E, 0.1, 'konah30', { h: 1.58 }),
        nah(S(31), KU, -0.2, 'grinst'),
        halb(S(32), KU, 0.1, 'grinst2'),
        det(wt(32, 'Ticket') - 0.05, PH, V(-0.05, 0.02, 0.42), 'kuhandy32'),
        det(S(33), KS, V(0.2, 0.45, 0.5), 'raus33', { fov: 44 }),
        nah(wt(33, 'Kasse') - 0.05, KU, 0.15, 'grinst33', { d: 0.95 }),
        det(S(34), DEV(KO_C), V(0.02, 0.05, 0.35), 'piep'),
        det(S(35), PH, V(-0.05, 0.02, 0.4), 'gesperrt'),
        det(S(36), KS, V(0.05, 0.7, 0.4), 'leer36', { fov: 44 }),
        nah(wt(36, 'leer') - 0.05, KU, 0.15, 'ertappt', { d: 0.95 }),
        nah(S(37), KO_C, -0.4, 'konah37', { h: 1.58, lo: 0.2, fov: 46 }),
        [S(38), ...TOT_B, 1, 'keiner'],
        nah(wt(38, 'zahlt') - 0.05, KU, 0.2, 'zahltnicht', { d: 0.95 }),
        [S(39), ...TOT_A, 1, 'alle39'],
        nah(wt(39, 'einundachtzig') - 0.05, KU, 0.1, 'kumpel81', { d: 1.05 }),
        [wt(39, 'schwarz') - 0.05, plus(AS, -0.2, 0.06, 1.0), plus(AS, -0.15, 0.03, 0.85), AS, AS, 40, AS, 1, 'automat39'],
      ],
      ko: (t) => (t < S(30) ? null : t < S(31) ? V(0, 0, -2.3).lerp(KO_E, raus((t - S(30)) / 0.75)) : t < S(39) ? KO_C : null),
      kumpel: (t) => (t >= S(38) ? 'kumpel_oh' : t >= S(35) ? 'kumpel_ertappt' : t >= S(30) ? 'kumpel_grins' : 'kumpel_oh'),
      tuer: [S(30) - 0.3, S(31)], halt: [S(30) - 0.3, S(33)], geraet: [S(30), S(39)], beep: [0, 0.24, 0.36, 0.48, 0.6].map((x) => wt(34, 'Piep') + x), geldRaus: [S(33), S(34)],
      menge: [[S(38), wt(39, 'einundachtzig') - 0.05], [S(40), E + 1]], regeln: [[wt(28, 'Strafen') - 0.05, wt(28, 'Versicherung') - 0.05]], handy: [[S(30), S(38)]], rot: [wt(39, 'schwarz'), S(40)],
    }),
    2: () => ({
      letzte: 35, briefBis: S(30), mia: S(31),
      ein: [
        nah(TI.start, KU, 0.15, 'ertappt23', { d: 1.05 }),
        det(TI.w.at(-1)[1] - 0.05, PH, V(-0.05, 0.02, 0.42), 'kuhandy23'),
        ...KURZ,
        nah(S(30), KU, 0.2, 'wer'),
        [wt(30, 'angezeigt') - 0.05, ...TOT_B, 1, 'wer2'],
        nah(S(31), M3, 0.35, 'mia31', { d: 0.85 }),
        halb(S(32), M3, 0.12, 'mia32'),
        det(wt(32, 'eigene') - 0.05, plus(KS2, 0, 0.12, 0), V(0.05, 0.35, 0.6), 'miakasse', { fov: 44 }),
        nah(S(33), M3, 0.3, 'mia33'),
        det(wt(33, 'Monat') - 0.05, plus(KS2, 0, 0.05, 0), V(0.02, 0.6, 0.4), 'miamuenzen', { fov: 44 }),
        [S(34), ...TOT_A, 1, 'voll34'],
        nah(wt(34, 'sind') - 0.05, KU, 0.2, 'kumpel34', { d: 1.05 }),
      ],
      ko: () => null, kumpel: () => 'kumpel_oh',
      menge: [[wt(30, 'angezeigt') - 0.05, S(31)], [S(34), E + 1]], regeln: [[wt(28, 'Strafen') - 0.05, wt(28, 'Versicherung') - 0.05]], handy: [[TI.start, S(23)]],
    }),
    3: () => ({
      letzte: 33, briefBis: S(30),
      ein: [
        det(S(28), BR2, V(0.03, 0.01, 0.24), 'siegel2', { fov: 36 }),
        det(S(29), plus(VT, 0, 0.0, 0), V(0.05, 0.02, 0.5), 'vertrag3'),
        nah(wt(29, 'Versicherung') - 0.05, KU, -0.25, 'kumpel29', { lo: 0.12 }),
        [S(30), ...TOT_A, 1, 'flop'],
        det(S(31), KS, V(0.0, 0.55, 0.3), 'leer31', { fov: 44 }),
        nah(wt(31, 'Geld') - 0.05, KU, -0.2, 'grins'),
        det(S(32), PH, V(-0.05, 0.02, 0.42), 'kuhandy'),
      ],
      ko: () => null, kumpel: (t) => (t >= S(31) ? 'kumpel_grins' : 'kumpel_oh'),
      menge: [[S(33), E + 1]], regeln: [[S(29), wt(29, 'Versicherung') - 0.05]], handy: [[S(31), S(33)]],
    }),
  }[ende]();
  const ZL = S(ENDE.letzte); // letzte Szene: gleiches Bild wie der Anfang (Loop)
  ENDE.ein.push([ZL, ...TOT_B, 1, 'ende']);

  // Einstellung: [ab, Kamera von, bis, Blick von, bis, fov, Fokus, Reißschwenk, Name] – mind. 7 Wechsel pro 10 s
  const EIN = [
    [0, ...TOT_B, 0, 'start'],
    [wt(0, 'schwarz') - 0.05, plus(AS, -0.2, 0.06, 1.0), plus(AS, -0.15, 0.03, 0.85), AS, AS, 40, AS, 1, 'automat'],
    nah(S(1), KO_C, -0.5, 'konah0', { h: 1.58 }),
    nah(wt(1, 'Kumpel') - 0.05, KU, 0.2, 'kumpelnah0'),
    halb(S(2), KU, -0.2, 'kumpelticket'),
    det(wt(2, 'Ticket') - 0.05, PH, V(-0.05, 0.02, 0.42), 'kuhandy0'),
    [S(3), ...TOT_A, 1, 'totale'],
    nah(wt(3, 'Mia') - 0.05, M3, 0.5, 'mia'),
    det(S(4), DEV(KO_B), V(0.12, 0.1, 0.45), 'geraet'),
    nah(S(5), M3, 0.3, 'miaoh'),
    det(wt(5, 'Euro') - 0.05, KS, V(0.3, 0.5, 0.6), 'zettel', { fov: 44 }),
    nah(S(6), KU, 0.3, 'kumpelzahlt'),
    det(wt(6, 'zahlt') - 0.05, KS, V(0.2, 0.45, 0.5), 'scheine', { fov: 44 }),
    det(S(7), KS, V(-0.25, 0.35, 0.6), 'slam', { fov: 42 }),
    det(S(8), KS, V(0.03, 0.8, 0.3), 'muenzen', { fov: 44 }),
    halb(wt(8, 'und') - 0.05, KU, 0.15, 'kumpel8'),
    nah(wt(8, 'Strafe') - 0.05, M1, -0.9, 'm1nah'),
    [S(9), plus(VT, 0.05, 0.03, 0.5), plus(VT, 0.02, -0.05, 0.3), VT, plus(VT, 0, -0.045, 0), 36, VT, 1, 'unterschrift'],
    [S(10), ...TOT_B, 1, 'voll'],
    det(wt(10, 'achtzig') - 0.05, KS, V(0.02, 0.6, 0.2), 'muenzen2'),
    det(S(11), DEV(KO_A), V(0.12, 0.1, 0.45), 'geraet2'),
    nah(wt(11, 'erwischt') - 0.05, M1, -0.9, 'm1oh', { lo: 0.2, fov: 46 }),
    det(S(12), KS, V(-0.3, 0.45, 0.6), 'kassette12', { fov: 44 }),
    halb(wt(12, 'drin') - 0.05, KU, 0.25, 'kumpel12'),
    det(S(13), KS, V(0.05, 0.7, 0.4), 'drin33', { fov: 44 }),
    nah(S(14), KU, -0.2, 'komisch'),
    halb(wt(14, 'Kumpel') - 0.05, KU, 0.3, 'komisch2'),
    nah(S(15), KO_D, 0, 'kodich', { h: 1.58, d: 0.95, lo: 0.15, fov: 46 }),
    det(wt(15, 'dich') - 0.05, DEV(KO_D), V(0.02, 0.05, 0.35), 'geraet3'),
    halb(S(16), KU, -0.25, 'hart'),
    det(wt(16, 'nicht') - 0.05, KS, V(-0.25, 0.35, 0.6), 'zu', { fov: 42 }),
    nah(S(17), KU, 0.1, 'zeigt', { d: 1.1 }),
    det(wt(17, 'unterschrieben') - 0.05, plus(VT2, 0, 0.06, 0), V(-0.03, 0, 0.46), 'vertrag2'),
    HANDY(S(18), 'handyraus'),
    HANDY(wt(18, 'Gruppe') - 0.05, 'handyraus2'),
    HANDY(S(19), 'handyzettel'),
    [wt(19, 'alle') - 0.05, ...TOT_A, 1, 'alle'],
    HANDY(S(20), 'handydieb'),
    nah(wt(20, 'sie') - 0.05, M1, -0.9, 'm1boese'),
    [S(21), ...TOT_B, 1, 'mob'],
    nah(wt(21, 'Geld') - 0.05, KU, 0.2, 'kumpelmob', { d: 0.9 }),
    det(S(22), KS, V(0.05, 0.7, 0.4), 'leer', { fov: 44 }),
    halb(S(23), KU, 0.2, 'brief'),
    det(S(24), BR, V(0.06, 0.04, 0.38), 'briefnah'),
    det(S(25), BR2, V(0.03, 0.01, 0.2), 'siegel', { fov: 34 }),
    nah(S(26), KO_C, -0.4, 'konah26', { h: 1.58, lo: 0.2, fov: 46 }),
    nah(wt(26, 'höchstens') - 0.05, M3, 0.5, 'mia26'),
    [wt(26, 'Haft') - 0.05, ...HOCH, 1, 'hoch26'],
    halb(S(27), KU, 0.2, 'kumpel27'),
    nah(wt(27, 'fünf') - 0.05, KU, 0.1, 'fuenf', { d: 1.05 }),
    ...ENDE.ein,
  ].sort((a, b) => a[0] - b[0]);

  // Zeitverläufe
  const T = { slam: wt(7, 'Kasse'), zahlt: wt(6, 'zahlt'), erw: wt(4, 'Erwischt'), erw15: wt(15, 'erwischen'), drei: wt(13, 'dreiunddreißig'), zu: wt(16, 'nicht'), achtzig: wt(10, 'achtzig'), schwarz: wt(0, 'schwarz') };
  const kurve = (pkte, t) => { if (t <= pkte[0][0]) return pkte[0][1]; for (let i = 1; i < pkte.length; i++) if (t < pkte[i][0]) { const [a, va] = pkte[i - 1], [b, vb] = pkte[i]; return va + (vb - va) * clamp((t - a) / (b - a)); } return pkte.at(-1)[1]; };
  const FUELL = [[S(5), 0.35], [T.zahlt, 0.35], [T.zahlt + 0.6, 0.25], [S(8), 0.25], [S(8) + 0.8, 0.45], [T.achtzig, 0.45], [T.achtzig + 0.6, 1], [S(11), 1], [S(11) + 0.8, 0.75], [T.drei - 0.1, 0.75], [T.drei + 0.3, 0.12], [S(22), 0.12], [S(22) + 0.3, 0]];
  const REIN = [[S(8), S(9)], [T.achtzig - 0.2, S(11)], ...(ENDE.mia ? [[S(32), S(34)]] : [])];
  const RAUS = [[T.zahlt - 0.1, S(7)], [S(11), S(12)], ...(ENDE.geldRaus ? [ENDE.geldRaus] : [])];
  const BEEP = [T.erw, ...Array.from({ length: 5 }, (_, i) => S(11) + 0.12 + i * 0.2), T.erw15, T.erw15 + 0.3, ...(ENDE.beep ?? [])];
  const TUERAUF = [[0.05, S(1)], ...(ENDE.tuer ? [ENDE.tuer] : []), [ZL - 0.3, ZL + 0.75]];
  const HALT = [[-1, S(2)], ...(ENDE.halt ? [ENDE.halt] : []), [ZL - 0.3, E + 1]];
  const MENGE_AN = [[0, S(3)], [S(10), S(11)], [S(19), TI ? TI.start : S(23)], ...ENDE.menge];
  const imIntervall = (L2, t) => L2.some(([a, b]) => t >= a && t < b);
  function koPos(t) {
    if (t < S(1)) return V(0, 0, -2.3).lerp(V(0, 0, -0.95), raus((t - 0.12) / 0.9));
    if (t < S(3)) return KO_C;
    if (t < S(6)) return KO_B;
    if (t >= S(11) && t < S(12)) return KO_A;
    if (t >= S(15) && t < S(16)) return KO_D;
    if (t >= S(26) && t < S(27)) return KO_C;
    if (t >= ZL) return RAUS_ENDE(ENDE.letzte, t);
    if (t >= S(28)) return ENDE.ko(t);
    return null;
  }

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1][0]) e++;
    const [a0, cv, cb, lv, lb, fov, fok0, wisch, nm] = EIN[e];
    const a1 = e + 1 < EIN.length ? EIN[e + 1][0] : gesamt;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.15);
    cam.position.copy(cv).lerp(cb, k);
    const blick = lv.clone().lerp(lb, k);
    let w = 0;
    const nahF = Math.min(1, cam.position.distanceTo(blick)); // Reißschwenk an den Abstand koppeln
    if (wisch) { const q = clamp((t - a0) / 0.22); blick.add(V(-wisch * (1 - raus(q)) * 0.6 * nahF, 0, 0)); w = (1 - q) * 0.06; }
    const naechste = EIN[e + 1];
    if (naechste && naechste[7]) { const q = clamp((a1 - t) / 0.12); if (q < 1) { blick.add(V(naechste[7] * (1 - q) * 0.4 * nahF, 0, 0)); w = Math.max(w, (1 - q) * 0.06); } }
    const halt = imIntervall(HALT, t);
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    const schw = halt ? 0.006 : 0.014; // fahrende Bahn ruckelt
    cam.position.add(V(n(1.3) * schw, n(1.7, 2) * schw + (halt ? 0 : Math.sin(t * 13) * 0.002), 0));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    const handyAn = nm.startsWith('handy');
    const fokAbstand = fok0 === 'handy' ? 0.3 : cam.position.distanceTo(fok0);
    bokeh.uniforms.focus.value = fokAbstand;
    bokeh.uniforms.aperture.value = fok0 === 'handy' ? 0.006 : fokAbstand < 1 ? 0.004 : 0.0015;
    sonne.target.position.set(blick.x, 0, blick.z * 0.3); sonne.position.copy(sonne.target.position).add(V(0.8, 6, 0.9)); sonne.target.updateMatrixWorld();

    // Bahnsteig oder Tunnel, Tür
    steig.visible = halt; tunnelF.visible = !halt;
    tunnelTex.offset.x = halt ? 0 : t * 1.4;
    const auf = Math.max(...TUERAUF.map(([a, b]) => Math.min(clamp((t - a) / 0.4), clamp((b + 0.4 - t) / 0.4))));
    fluegel[0].position.set(-0.32 - auf * 0.6, 0, -1.42); fluegel[1].position.set(0.32 + auf * 0.6, 0, -1.42);
    // Licht flackert bei „Finanzaufsicht“
    const flacker = t >= S(25) && t < S(26) && (Math.sin(t * 47) > 0.55 || Math.sin(t * 29 + 1) > 0.8);
    lichtMat.emissiveIntensity = flacker ? 0.15 : 1.6;
    hemi.intensity = flacker ? 0.55 : 1.25;
    // Automat: die „0“ blinkt rot
    const rotAb = t < S(1) ? T.schwarz : ENDE.rot && t < ENDE.rot[1] ? ENDE.rot[0] : Infinity;
    const rot = t >= rotAb && Math.sin((t - rotAb) * 18) > 0;
    if (aZ.rot !== rot) { aZ.rot = rot; automatTex.userData.neu(); }

    // Kumpel
    const kName = t >= S(28) ? ENDE.kumpel(t) : TI && t >= TI.start && t < S(23) ? 'kumpel_ertappt' : t >= S(23) ? 'kumpel_oh' : t >= S(20) ? 'kumpel_oh' : t >= S(18) ? 'kumpel_hart' : t >= S(17) ? 'kumpel_oh' : t >= S(15) ? 'kumpel_hart' : t >= S(14) ? 'kumpel_komisch' : t >= S(3) ? 'kumpel' : t >= S(2) ? 'kumpel_grins' : 'kumpel_oh';
    zeigeFigur(kumpel, kName, KU, cam, { zeit: t }); kumpel.material.color.set('#f2eee8');
    // Kontrolleur
    const kp = koPos(t);
    ko[0].visible = !!kp; ko[1].visible = ko[2].visible = false;
    const nett = ENDE.nett ? t >= ENDE.nett[0] : t >= ZL;
    if (kp) { zeigeFigur(ko[0], nett ? 'kontrolleur_nett' : 'kontrolleur', kp, cam, { zeit: t + 1 }); ko[0].material.color.set('#f2eee8'); if (nett && t < ZL) ko[0].position.y -= Math.abs(Math.sin((t - S(33)) * 7)) * 0.03; }
    // Gerät mit Piepen
    const geraetAn = kp && t >= S(1) && t < ZL && !nett && !(t >= S(26) && t < S(27)) && !(ENDE.geraet && t >= S(28) && !imIntervall([ENDE.geraet], t));
    geraet.visible = !!geraetAn;
    if (geraetAn) { geraet.position.copy(DEV(kp)); geraet.rotation.set(-0.35, 0.15, 0.05 + Math.sin(t * 3) * 0.03); const piep = BEEP.some((b) => t >= b && t < b + 0.12); anzeige.material.color.set(piep ? '#c0392b' : '#1f9d55'); anzeige.material.emissive.set(piep ? '#ff3a2a' : '#2fd070'); anzeige.material.emissiveIntensity = piep ? 2.2 : 0.8; }
    // Mitfahrer (Mia = m3); ab „Dieb“ sind alle sauer
    const boese = (t >= S(20) && t < (TI ? TI.start : S(23))) || (ENDE.boese && imIntervall([ENDE.boese], t));
    mit.forEach((m, i) => { const name = i === 2 && t >= S(4) && t < S(7) ? 'm3_oh' : i === 0 && t >= S(11) && t < S(12) ? 'm1_oh' : boese ? `m${i + 1}_boese` : i === 2 && ENDE.mia && t >= ENDE.mia && t < ZL ? 'm3_schlau' : `m${i + 1}`; zeigeFigur(m, name, MP[i], cam, { zeit: t + i * 1.3 }); m.material.color.set('#f2eee8'); });
    const voll = imIntervall(MENGE_AN, t);
    menge.forEach((m, i) => { m.visible = voll; if (voll) { zeigeFigur(m, `m${(i % 4) + 1}${boese ? '_boese' : ''}`, MENGE[i], cam, { zeit: t + i * 0.7, wippen: boese ? 0.03 : 0 }); m.material.color.set('#ece6e0'); } });
    // Läufer: im Hook am Automaten vorbei
    geher.forEach((m, i) => {
      const p = t < T.schwarz - 0.05 ? V(-2.6 + (t + i * 1.1) * 1.4, 0, -0.5 + i * 0.12) : null;
      m.visible = !!p;
      if (p) { zeigeFigur(m, `m${i === 0 ? 2 : 4}`, p, cam, { zeit: t * 1.5 + i, wippen: 0.03 }); m.material.color.set('#ece6e0'); }
    });

    // Kassette: steht ab „Sechzig“ auf der Bank, ruckt bei „Kasse“, Deckel knallt bei „nicht“ zu und geht später wieder auf
    kas.grp.visible = t >= S(5);
    kas.grp.position.copy(KS); kas.grp.position.y += t > T.slam && t < T.slam + 0.25 ? Math.sin((t - T.slam) / 0.25 * Math.PI) * 0.03 : 0;
    kas.deckel.rotation.x = t >= T.zu && t < S(21) ? -1.95 * (1 - raus((t - T.zu) / 0.15)) : -1.95;
    const fuell = kurve(FUELL, t);
    kas.stapel.forEach((m, i) => { const hh = 0.002 + fuell * 0.034 * (0.7 + ((i * 3) % 4) * 0.1); m.visible = fuell > 0.02; m.scale.y = hh; m.position.y = 0.015 + hh / 2; });
    kas.buendel.forEach((m, i) => { const hh = 0.002 + fuell * (i ? 0.022 : 0.03); const klein = t >= T.drei; m.visible = fuell > 0.05 && (klein || i === 0 || fuell > 0.3); [m.material].flat().forEach((x) => { x.map = klein ? kleinTex[i] : scheinTex; }); m.scale.y = hh; m.position.y = 0.015 + hh / 2; });
    // Mias Kasse: voll, nur in Ende 2
    kas2.grp.visible = !!ENDE.mia && t >= ENDE.mia;
    kas2.deckel.rotation.x = -1.95;
    kas2.stapel.forEach((m, i) => { m.scale.y = 0.03 + i * 0.004; m.position.y = 0.015 + m.scale.y / 2; });
    kas2.buendel.forEach((m, i) => { m.scale.y = i ? 0.03 : 0.024; m.position.y = 0.015 + m.scale.y / 2; });
    // Münzen fliegen rein, Scheine fliegen raus
    const reinI = REIN.find(([a, b]) => t >= a && t < b + 0.6);
    muenzen.forEach((m, i) => {
      const q = reinI ? (t - reinI[0] - i * 0.11) / 0.55 : -1;
      m.visible = q > 0 && q < 1;
      if (!m.visible) return;
      const ziel = ENDE.mia && t >= ENDE.mia ? KS2 : KS;
      const a = i * 2.3, von = plus(ziel, Math.cos(a) * 0.5, 0.55, Math.abs(Math.sin(a)) * 0.45 + 0.1);
      m.position.copy(von).lerp(plus(ziel, (i % 4 - 1.5) * 0.06, 0.04, -0.05), q); m.position.y += Math.sin(q * Math.PI) * 0.15;
      m.rotation.set(t * 9 + i, i, t * 6);
    });
    const rausI = RAUS.find(([a, b]) => t >= a && t < b + 0.6);
    scheine.forEach((m, i) => {
      const q = rausI ? (t - rausI[0] - i * 0.09) / 0.7 : -1;
      m.visible = q > 0 && q < 1;
      if (!m.visible) return;
      const a = i * 2.1;
      m.position.copy(plus(KS, 0, 0.06, 0)).lerp(plus(KS, Math.cos(a) * 0.45, 0.5 + (i % 3) * 0.1, 0.35 + Math.sin(a) * 0.2), raus(q));
      m.rotation.set(t * 4 + i, t * 3 + i * 2, t * 5);
    });
    // Strafzettel flattert auf die Bank
    zettel.visible = t >= S(5) && t < S(7);
    if (zettel.visible) { const q = raus((t - S(5)) / 0.9); zettel.position.copy(plus(KS, 0.05, 0.55, 0.3)).lerp(plus(KS, -0.26, 0.004, 0.06), q); zettel.rotation.set(-Math.PI / 2 * q + Math.sin(t * 9) * 0.4 * (1 - q), 0.3, Math.sin(t * 7) * 0.5 * (1 - q)); }
    // Kassen-Regeln: gehalten (Unterschrift, Check), hingehalten („Du hast unterschrieben!“)
    const vAn = (t >= S(9) && t < S(10)) || (t >= S(17) && t < S(18)) || imIntervall(ENDE.regeln, t);
    vertrag.visible = vAn;
    if (vAn) { vertrag.position.copy(t >= S(17) && t < S(18) ? VT2 : VT); vertrag.rotation.set(Math.sin(t * 2) * 0.04, -0.06, Math.sin(t * 1.6) * 0.03 + (t >= S(17) && t < S(18) ? Math.sin(t * 14) * 0.03 : 0)); }
    // Motte
    const mq = (t - (ENDE.motte && t >= ENDE.motte ? ENDE.motte : S(22))) / 1.4;
    motte.visible = mq > 0 && mq < 1;
    if (motte.visible) { motte.position.copy(plus(KS, Math.sin(mq * 9) * 0.06, 0.03 + mq * 0.5, Math.cos(mq * 9) * 0.05)); motte.rotation.y = mq * 9; fl.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * Math.sin(t * 40) * 0.7; }); }
    // Brief: fällt bei „Brief“ vor den Kumpel, bleibt bis zum Check
    brief.visible = t >= S(23) && t < ENDE.briefBis && !vAn;
    if (brief.visible) { const q = raus((t - S(23)) / 0.5); brief.position.copy(plus(BR, 0, (1 - q) * 0.8, 0)); brief.rotation.set(Math.sin(t * 2) * 0.03, -0.08, (1 - q) * 1.2 + Math.sin(t * 1.7) * 0.02); }

    // Handys
    hKim.grp.visible = handyAn; arm.visible = handyAn;
    if (handyAn) {
      const modus = nm.startsWith('handyraus') ? 'raus' : nm.startsWith('handyzettel') ? 'zettel' : nm.startsWith('handydieb') ? 'dieb' : 'dt';
      const s0 = { raus: S(18), zettel: S(19), dieb: S(20) }[modus] ?? 0;
      const nn = modus === 'dt' ? 0 : Math.min(6, 1 + Math.floor((t - s0) / (modus === 'dieb' ? 0.18 : 0.3)));
      if (hKim.Zs.modus !== modus || hKim.Zs.n !== nn) { hKim.Zs.modus = modus; hKim.Zs.n = nn; hKim.t2.userData.neu(); }
      const nah2 = nm.endsWith('2');
      hKim.grp.position.set(0.012, -0.03 + Math.sin(t * 2.1) * 0.002 + (modus === 'dieb' ? Math.sin(t * 30) * 0.002 : 0), nah2 ? -0.24 : -0.3);
      zeigeFigur(arm, 'arm_kim', V(0.03, nah2 ? -0.4 : -0.43, nah2 ? -0.44 : -0.5), { position: V(0, 0, 1) }); arm.rotation.set(-0.45, 0, -0.05); arm.material.color.set('#ece6e0');
    }
    hKu.grp.visible = (t >= S(2) && t < S(3)) || imIntervall(ENDE.handy, t);
    const ms = ENDE.sperr && t >= ENDE.sperr ? 'sperr' : 'dt';
    if (hKu.Zs.modus !== ms) { hKu.Zs.modus = ms; hKu.t2.userData.neu(); }
    if (hKu.grp.visible) hKu.grp.rotation.set(-0.05, -0.1 + Math.sin(t * 2) * 0.05, 0.08);

    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
