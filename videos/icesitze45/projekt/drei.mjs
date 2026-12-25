// 3D-Szene Folge 21, Kurzfassung 45 s (Basis: videos/icesitze/drei.mjs): Großraumwagen, Bahnsteig und Vorraum nebeneinander auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/entschuldigung/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
// ---------- Orte ----------
// wagen: Gang entlang z (Kamera vorn bei z > 1,5), Reihe A z = 0,6 und Reihe B z = −0,35 sind die acht Plätze, dahinter volle Reihen und der Gang mit den Stehenden.
const OX = { wagen: 0, steig: 60, vorraum: 120 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile
const SX = [-0.97, -0.5, 0.5, 0.97], ZA = 0.6, ZB = -0.35, SY = -0.27; // Sitzplätze; SY = Fußpunkt einer sitzenden Figur (nur Oberkörper)
const PLATZ = [...SX.map((x) => [x, ZA]), ...SX.map((x) => [x, ZB])];
const ROT = '#d8352b';
// Landschaft, läuft per offset am Fenster vorbei (nahtlos: alle Wellen haben ganze Perioden)
const landTex = tex(2048, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h * 0.62); v.addColorStop(0, '#6db6ea'); v.addColorStop(1, '#fbe9c8'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, s] of [[200, 90, 1], [700, 140, 0.7], [1150, 70, 1.2], [1700, 130, 0.9]]) for (const [dx, dy, r] of [[0, 0, 34], [38, -12, 42], [82, 0, 32], [42, 12, 38]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s * 1.3, r * s * 0.7, 0, 0, 7); g.fill(); }
  const huegel = (y, a, n, f, p = 0) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 * n + p) * a + Math.sin(x / w * Math.PI * 2 * (n * 2 + 1)) * a * 0.3); g.lineTo(w, h); g.fill(); };
  huegel(268, 24, 3, '#9cc3a0'); huegel(312, 18, 4, '#7db36c', 1); huegel(360, 12, 5, '#e3c766', 2); huegel(410, 9, 3, '#67a94f', 3);
  for (let i = 0; i < 26; i++) { const x = (i * 211) % w, y = 340 + (i * 37) % 70, s = 0.6 + (i % 4) * 0.2; g.fillStyle = '#6d4426'; g.fillRect(x - 3 * s, y, 6 * s, 26 * s); g.fillStyle = i % 3 ? '#3f8a3c' : '#57a04a'; g.beginPath(); g.ellipse(x, y - 14 * s, 20 * s, 28 * s, 0, 0, 7); g.fill(); }
  for (const x of [330, 980, 1490]) { g.fillStyle = '#fff3e0'; g.fillRect(x, 330, 54, 38); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x - 8, 332); g.lineTo(x + 27, 300); g.lineTo(x + 62, 332); g.fill(); g.fillStyle = '#5a6a80'; g.fillRect(x + 10, 342, 12, 12); }
}, [2, 1]);
const landMat = new THREE.MeshBasicMaterial({ map: landTex, toneMapped: false, color: '#dcdcdc' });
// Echte Zeigeruhr, stelle(minuten nach acht)
const zifferTex = tex(512, 512, (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillStyle = '#23202a'; if (i % 5) g.fillRect(-3, -236, 6, 18); else g.fillRect(-9, -236, 18, 52); g.restore(); } g.setTransform(1, 0, 0, 1, 0, 0); });
function zeigerUhr(r, rand = '#23202a') {
  const g = new THREE.Group(), alt = G; alt.add(g); G = g;
  const ring = netz(new THREE.CylinderGeometry(r * 1.12, r * 1.12, r * 0.22, 48), phys({ color: rand, roughness: 0.3, clearcoat: 0.7 }), 0, 0, 0, Math.PI / 2);
  netz(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: zifferTex, color: '#b9b4a8', roughness: 0.7 }), 0, 0, r * 0.115, 0, 0, 0, false);
  const zeig = (l, b, f, z) => { const p = new THREE.Group(); g.add(p); G = p; innen(kiste(b, l, r * 0.02, std(f, { roughness: 0.4 }), 0, l * 0.42, z, 0, 0.0005)); G = g; return p; };
  const st = zeig(r * 0.62, r * 0.1, '#23202a', r * 0.14), mi = zeig(r * 0.95, r * 0.065, '#23202a', r * 0.17), se = zeig(r * 1.02, r * 0.025, ROT, r * 0.2);
  innen(netz(new THREE.CylinderGeometry(r * 0.07, r * 0.07, r * 0.06, 20), ROT, 0, 0, r * 0.2, Math.PI / 2)); G = alt;
  g.userData.stelle = (m, s = 0) => { st.rotation.z = -(8 + m / 60) * Math.PI / 6; mi.rotation.z = -m * Math.PI / 30; se.rotation.z = -s * Math.PI / 30; };
  void ring; return g;
}
const KOFFER = ['#e0803a', '#3aa6d8', '#d8453b', '#2f9e6a', '#7a7f8c', '#ffd23f'];
function koffer(x, y, z, f, s = 1, ry = 0, liegt = false) {
  const g = new THREE.Group(), alt = G; alt.add(g); G = g; g.position.set(x, y, z); g.rotation.set(0, ry, liegt ? Math.PI / 2 : 0); g.scale.setScalar(s);
  const m = phys({ color: KOFFER[f], roughness: 0.38, clearcoat: 0.5 }); kiste(0.4, 0.58, 0.24, m, 0, 0.35, 0, 0, 0.05); for (let i = -2; i <= 2; i++) innen(kiste(0.025, 0.5, 0.012, m, i * 0.07, 0.35, 0.121, 0, 0.005));
  for (const a of [-0.14, 0.14]) { innen(kugel(0.035, '#23202a', a, 0.035, 0.06)); innen(kiste(0.015, 0.26, 0.015, STAHL, a * 0.7, 0.75, -0.06)); } innen(kiste(0.24, 0.03, 0.035, '#23202a', 0, 0.89, -0.06, 0, 0.01));
  G = alt; return g;
}
const stoffTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#28406f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { g.fillStyle = i % 3 ? 'rgba(120,160,220,0.28)' : 'rgba(255,190,90,0.45)'; g.fillRect((i * 71) % w, (i * 43) % h, 26, 4); } }, [1, 1]);
const STOFF = leinwand(stoffTex, { roughness: 0.95 }), LEDER = phys({ color: '#d9d2c4', roughness: 0.55 });
function sitz(x, z) {
  innen(kiste(0.43, 0.14, 0.44, STOFF, x, 0.43, z + 0.08, 0, 0.05)); innen(kiste(0.43, 0.68, 0.12, STOFF, x, 0.8, z - 0.18, 0, 0.05)); innen(kiste(0.36, 0.2, 0.13, LEDER, x, 1.13, z - 0.165, 0, 0.05));
  innen(kiste(0.1, 0.36, 0.3, std('#5b616d'), x, 0.18, z + 0.02, 0, 0.02)); for (const s of [-1, 1]) innen(kiste(0.045, 0.045, 0.36, holz('#b57a45'), x + s * 0.225, 0.66, z + 0.06, 0, 0.018));
}
const reservTex = tex(420, 220, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = ROT; g.fillRect(14, 14, w - 28, h - 28); text(g, 'RESERVIERT', w / 2, 104, 60, '#fff'); text(g, 'Hamburg – München', w / 2, 164, 34, '#ffe3dd', 700); });
const zAnz = { zeit: '8:04' };
const anzTex = tex(1000, 300, (g, w, h) => { g.fillStyle = '#0c0f16'; g.fillRect(0, 0, w, h); text(g, zAnz.zeit, 230, 206, 190, '#ffb02e'); g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `800 48px ${SCHRIFT}`; g.fillText('Hamburg → München', 470, 126); g.fillStyle = '#9fb0cc'; g.font = `700 40px ${SCHRIFT}`; g.fillText('Nächster Halt: Hannover', 470, 206); });
const plan = { n: 0 };
const planTex = tex(560, 1160, (g, w, h) => {
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#25365c'; g.fillRect(0, 0, w, 190); text(g, 'SITZPLAN', w / 2, 86, 60, '#fff'); text(g, 'Wagen 7', w / 2, 148, 40, '#b9c6e6', 700);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const i = (r - 1) * 4 + c, x = [40, 150, 318, 428][c], y = 230 + r * 128, meins = r > 0 && r < 3, an = meins && i < plan.n; g.fillStyle = an ? ROT : meins ? '#7fcf9a' : '#c9c4b8'; g.beginPath(); g.roundRect(x, y, 94, 104, 18); g.fill(); g.lineWidth = 5; g.strokeStyle = an ? '#8e1d16' : '#8b877c'; g.stroke(); if (an) text(g, '✓', x + 47, y + 76, 68, '#fff'); }
  g.fillStyle = ROT; g.beginPath(); g.roundRect(30, 900, w - 60, 200, 30); g.fill(); text(g, `${plan.n} × 5,50 €`, w / 2, 1024, 78, '#fff');
});
const quittTex = tex(220, 340, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); text(g, 'SITZPLATZ', w / 2, 54, 32, '#25365c'); g.fillStyle = '#b9b4a8'; for (let i = 0; i < 4; i++) g.fillRect(28, 84 + i * 24, 100 + (i * 41) % 60, 9); text(g, '5,50 €', w / 2, 244, 58, ROT); text(g, 'BEZAHLT', w / 2, 300, 32, '#1f9d55'); });
const schild = { n: '30' };
const schildTex = tex(640, 460, (g, w, h) => { g.fillStyle = '#d9ab72'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,75,30,0.2)'; for (let i = 0; i < 260; i++) g.fillRect((i * 97) % w, (i * 57) % h, 5, 3); text(g, 'SITZPLATZ', w / 2, 104, 88, '#2d2a3e');
  if (schild.n === '200') { text(g, '30 €', w / 2, 214, 92, '#7a5a34'); g.strokeStyle = ROT; g.lineWidth = 16; g.beginPath(); g.moveTo(170, 206); g.lineTo(470, 160); g.stroke(); text(g, '200 €', w / 2, 414, 200, ROT); } else text(g, `${schild.n} €`, w / 2, 350, schild.n.length > 2 ? 210 : 240, '#2d2a3e'); });
const geldTex = tex(256, 128, (g, w, h) => { g.fillStyle = '#8fb0d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5d7fae'; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); text(g, '30 €', w / 2, 88, 66, '#24344f'); });
const zweis = (t, f = '#ffffff') => new THREE.MeshStandardMaterial({ map: t, color: f, roughness: 0.8, side: THREE.DoubleSide });

// Leuchtkasten mit Urlaubsplakat (Sprite als Bild)
function plakatKasten(name, x, y, z, ry, w, h) {
  const g = new THREE.Group(), alt = G; alt.add(g); G = g; g.position.set(x, y, z); g.rotation.y = ry;
  kiste(w + 0.08, h + 0.08, 0.08, '#39414f', 0, 0, 0, 0, 0.02); innen(flaeche(w, h, new THREE.MeshBasicMaterial({ map: sprTex(name), toneMapped: false, color: '#ebe6de' }), 0, 0, 0.045)); G = alt;
}
function baueOrte(szene) {
  ort(szene, 'wagen', () => {
    const teppich = tex(256, 256, (g, w, h) => { g.fillStyle = '#46526b'; g.fillRect(0, 0, w, h); rausch(g, w, h, 1500, () => 'rgba(20,26,44,0.35)', 3); rausch(g, w, h, 500, () => 'rgba(170,190,225,0.3)', 3); }, [4, 12]);
    flaeche(2.7, 13, leinwand(teppich), 0, 0, -1.6, -Math.PI / 2);
    flaeche(0.5, 13, leinwand(tex(64, 256, (g, w, h) => { g.fillStyle = '#6c7a96'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb02e'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); rausch(g, w, h, 300, () => 'rgba(30,40,64,0.3)', 3); }, [1, 8])), 0, 0.003, -1.6, -Math.PI / 2);
    const WEISS = std('#f3efe6', { roughness: 0.55 }), DUNKEL = std('#39414f', { roughness: 0.5 });
    for (const s of [-1, 1]) {
      innen(kiste(0.08, 0.8, 13, WEISS, s * 1.33, 0.4, -1.6)); innen(kiste(0.1, 0.05, 13, holz('#b57a45'), s * 1.3, 0.8, -1.6)); innen(kiste(0.08, 0.6, 13, WEISS, s * 1.33, 1.98, -1.6));
      const eck = innen(kiste(0.5, 0.05, 13, WEISS, s * 1.12, 2.3, -1.6)); eck.rotation.z = -s * 0.5;
      for (let z = 4.2; z > -8; z -= 1.9) innen(kiste(0.09, 0.95, 0.2, DUNKEL, s * 1.33, 1.24, z));
      flaeche(60, 11, landMat, s * 7, 2.0, -6, 0, -s * Math.PI / 2);
      // Gepäckablage aus Glas mit Koffern
      innen(kiste(0.42, 0.025, 10, new THREE.MeshPhysicalMaterial({ color: '#cfe4f2', transparent: true, opacity: 0.55, roughness: 0.1 }), s * 1.1, 1.8, -2.6)); innen(kiste(0.03, 0.05, 10, STAHL, s * 0.89, 1.81, -2.6));
      for (let i = 0; i < 7; i++) koffer(s * 1.09, 1.99, 1.3 - i * 1.25 - (s > 0 ? 0.4 : 0), (i * 2 + (s > 0 ? 1 : 0)) % 6, 0.62, Math.PI / 2, true);
    }
    innen(kiste(2.2, 0.05, 13, WEISS, 0, 2.44, -1.6)); for (const x of [-0.42, 0.42]) innen(netz(new THREE.BoxGeometry(0.12, 0.03, 12.6), LAMPE, x, 2.41, -1.6, 0, 0, 0, false));
    for (let r = 0; r < 7; r++) for (const x of SX) sitz(x, ZA - r * 0.95);
    innen(kiste(2.7, 2.5, 0.08, WEISS, 0, 1.25, -7.2)); innen(kiste(0.8, 2.0, 0.09, std('#7f93ad', { roughness: 0.2 }), 0, 1.0, -7.15));
    // Tische vor Reihe A
    for (const s of [-1, 1]) { kiste(0.92, 0.04, 0.5, holz('#c99a62'), s * 0.8, 0.72, 1.24, 0, 0.02); innen(kiste(0.08, 0.7, 0.12, STAHL, s * 1.05, 0.36, 1.24)); }
    D.anz = new THREE.Group(); { const alt = G; alt.add(D.anz); G = D.anz; innen(kiste(1.0, 0.32, 0.07, '#15161b', 0, 0, 0, 0, 0.02)); innen(flaeche(0.96, 0.288, new THREE.MeshBasicMaterial({ map: anzTex, toneMapped: false }), 0, 0, 0.038)); G = alt; } D.anz.position.set(0, 2.2, -0.95);
    D.karten = PLATZ.map(([x, z]) => { const g = new THREE.Group(), alt = G; alt.add(g); G = g; kiste(0.34, 0.178, 0.01, '#ffffff', 0, 0, 0, 0, 0.003); flaeche(0.334, 0.174, zweis(reservTex), 0, 0, 0.007); G = alt; g.userData.ort = V(x, 1.27, z - 0.08); return g; });
    koffer(-0.98, 0, 1.95, 0, 0.95, 0.25); koffer(1.0, 0, 1.9, 1, 1.0, -0.2); koffer(0.78, 0, 2.28, 5, 0.7, 0.3); D.vornK = [koffer(0.2, 0, 1.75, 1, 0.75, -0.25), koffer(-0.22, 0, 1.95, 5, 0.6, 0.3)]; D.gangK = [koffer(-0.16, 0, -0.1, 2, 0.9, 0.3), koffer(0.17, 0, -0.75, 3, 1, -0.2), koffer(-0.12, 0, -1.6, 5, 1, 0.1)];
    // Kaffeebecher, Quittungen, Geld, Pappschild, Handy
    D.becher = new THREE.Group(); { const alt = G; alt.add(D.becher); G = D.becher; zyl(0.04, 0.03, 0.12, '#ffffff', 0, 0.06, 0); zyl(0.042, 0.038, 0.05, '#a9683a', 0, 0.065, 0); zyl(0.043, 0.043, 0.015, '#23202a', 0, 0.125, 0); G = alt; } D.becher.position.set(-0.44, 0.74, 1.12);
    D.quitt = Array.from({ length: 8 }, () => flaeche(0.13, 0.2, zweis(quittTex, '#c4c4c4'), 0, -5, 0));
    const seite = new THREE.MeshStandardMaterial({ map: tex(16, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = '#c3d0e2'; g.fillRect(0, y, w, 5); g.fillStyle = '#6d86aa'; g.fillRect(0, y + 5, w, 3); } }), roughness: 0.8 }), obenM = zweis(geldTex, '#c4c4c4');
    D.stapel = [-1.0, -0.8, -0.6].map((x, i) => netz(new THREE.BoxGeometry(0.17, 1, 0.09), [seite, seite, obenM, obenM, seite, seite], x, 0.75, 1.24 + (i % 2) * 0.05, 0, (i - 1) * 0.12));
    D.flieg = Array.from({ length: 9 }, () => flaeche(0.17, 0.09, zweis(geldTex), 0, -5, 0));
    D.schild = new THREE.Group(); { const alt = G; alt.add(D.schild); G = D.schild; kiste(0.46, 0.33, 0.014, std('#c99a62', { roughness: 0.95 }), 0, 0, 0, 0, 0.004); flaeche(0.45, 0.322, new THREE.MeshStandardMaterial({ map: schildTex, roughness: 0.8 }), 0, 0, 0.009); G = alt; }
    D.handy = new THREE.Group(); { const alt = G; alt.add(D.handy); G = D.handy; kiste(0.15, 0.306, 0.014, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.012); flaeche(0.138, 0.286, new THREE.MeshBasicMaterial({ map: planTex, toneMapped: false, color: '#cfcfcf' }), 0, 0, 0.008); G = alt; }
    // Laptop auf dem linken Tisch: Dating-App mit der Mutter, erst nach dem Sturm auf die Plätze
    D.laptop = new THREE.Group(); { const alt = G; alt.add(D.laptop); G = D.laptop; const m = phys({ color: '#aeb4bf', metalness: 0.6, roughness: 0.35 }); kiste(0.46, 0.018, 0.28, m, 0, 0.01, 0.12, 0, 0.006); const d = new THREE.Group(); G.add(d); G = d; d.position.set(0, 0.02, -0.02); d.rotation.x = -0.22; kiste(0.46, 0.3, 0.014, m, 0, 0.15, 0, 0, 0.008); innen(flaeche(0.44, 0.275, new THREE.MeshBasicMaterial({ map: sprTex('dating'), toneMapped: false, color: '#f2eee8' }), 0, 0.15, 0.009)); G = alt; } D.laptop.position.set(-0.8, 0.745, 1.2); D.laptop.rotation.y = 0.18;
    // Dein lila Rucksack hält deinen Platz
    D.ruck = new THREE.Group(); { const alt = G; alt.add(D.ruck); G = D.ruck; const l = std('#7b4fd6', { roughness: 0.9 }); kiste(0.34, 0.46, 0.2, l, 0, 0.24, 0, 0, 0.08); kiste(0.24, 0.2, 0.08, std('#9470e6', { roughness: 0.9 }), 0, 0.16, 0.12, 0, 0.035); netz(new THREE.TorusGeometry(0.05, 0.012, 8, 20), '#4c2f94', 0, 0.48, 0); G = alt; } D.ruck.position.set(SX[2], 0.5, ZA + 0.08);
    // Armbanduhr der Schaffnerin
    D.armUhr = new THREE.Group(); { const alt = G; alt.add(D.armUhr); G = D.armUhr; const rz = (m) => { m.rotation.z = Math.PI / 2; return m; }; rz(zyl(0.05, 0.062, 0.2, '#25365c', 0.17, 0, 0)); rz(zyl(0.056, 0.056, 0.025, '#e0412f', 0.075, 0, 0)); rz(zyl(0.036, 0.043, 0.17, '#e8b48f', -0.02, 0, 0)); kugel(0.052, '#e8b48f', -0.14, 0, 0).scale.set(1.2, 1, 0.8); rz(zyl(0.046, 0.046, 0.04, '#23202a', -0.015, 0, 0)); D.uhrA = zeigerUhr(0.062, '#ffd23f'); D.uhrA.position.set(-0.015, 0, 0.045); G = alt; }
  });
  // ---- Bahnsteig: Uhr, Stationsschild, Zug fährt an
  ort(szene, 'steig', () => {
    flaeche(30, 7, leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#98948a'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.strokeRect(i, 0, 64, h); g.strokeRect(0, i, w, 64); } }, [14, 4])), 0, 0, 1.5, -Math.PI / 2);
    flaeche(30, 0.14, std('#ffffff'), 0, 0.004, -1.2, -Math.PI / 2); flaeche(60, 12, landMat, 0, 4, -9);
    D.zug = new THREE.Group(); { const alt = G; alt.add(D.zug); G = D.zug; const lack = phys({ color: '#f4f4f2', roughness: 0.25, clearcoat: 0.9 });
      kiste(24, 2.9, 0.5, lack, 0, 1.75, -2.4, 0, 0.12); innen(kiste(24.02, 0.12, 0.52, '#1fa39a', 0, 0.95, -2.4, 0, 0.01)); innen(kiste(24.02, 1.0, 0.51, std('#1c222e', { roughness: 0.15 }), 0, 1.95, -2.4, 0, 0.02));
      for (let i = -6; i <= 6; i++) innen(kiste(1.5, 0.82, 0.02, new THREE.MeshStandardMaterial({ color: '#cdb98f', emissive: '#ffe2a8', emissiveIntensity: 0.55 }), i * 1.8, 1.95, -2.14, 0, 0.06)); for (const x of [-3.6, 3.6]) { innen(kiste(1.0, 2.3, 0.05, phys({ color: '#1fa39a', roughness: 0.35 }), x, 1.55, -2.13, 0, 0.04)); innen(kiste(0.6, 0.9, 0.06, '#cdb98f', x, 1.95, -2.12, 0, 0.05)); } innen(kiste(24.02, 0.35, 0.4, '#3a4150', 0, 0.2, -2.35)); D.zugK = [-1.8, -1.35, 0.15, -0.35, 1.6, 2.1].map((x) => V(x, 0.52, -2.05)); G = alt; }
    innen(flaeche(30, 7, std('#4c5361'), 0, 3.9, 1.5, Math.PI / 2)); for (const x of [-4, 0, 4]) { zyl(0.09, 0.09, 3.9, '#5d6675', x + 1.7, 1.95, 0.6); innen(netz(new THREE.BoxGeometry(2.4, 0.05, 0.2), LAMPE, x, 3.8, -0.2, 0, 0, 0, false)); }
    plakatKasten('plakat', 0.5, 1.13, -0.3, -0.08, 0.84, 1.26);
    D.uhrS = zeigerUhr(0.42); D.uhrS.position.set(0, 2.85, -0.3); zyl(0.03, 0.03, 0.6, '#23202a', 0, 3.6, -0.35);
    innen(kiste(2.5, 0.44, 0.06, phys({ color: '#24489a', roughness: 0.35 }), 0, 2.02, -0.4, 0, 0.02)); innen(flaeche(2.4, 0.36, tafelBild(1200, 180, (g, w, h) => { g.fillStyle = '#24489a'; g.fillRect(0, 0, w, h); text(g, 'HAMBURG', w / 2, 134, 140, '#fff'); }), 0, 2.02, -0.365));
    for (const x of [-1.15, 1.15]) zyl(0.02, 0.02, 1.7, '#23202a', x, 3.05, -0.42, 10);
  });
  // ---- Vorraum: Türscheibe, Koffer, besetzte Toilette
  ort(szene, 'vorraum', () => {
    flaeche(4, 5, std('#6d7480'), 0, 0, 0.6, -Math.PI / 2); innen(flaeche(4, 5, std('#f3efe6'), 0, 2.4, 0.6, Math.PI / 2)); innen(netz(new THREE.BoxGeometry(1.0, 0.03, 0.2), LAMPE, 0, 2.38, 0.3, 0, 0, 0, false));
    const w = std('#e6e2d8', { roughness: 0.5 }); wandLoch(4, 2.5, [-0.62, 0.9, 0.66, 0.95], -0.6, w); flaeche(9, 5, landMat, -1, 1.6, -2.6); for (const s of [-1, 1]) flaeche(5, 2.5, w, s * 1.35, 1.25, 0.6, 0, -s * Math.PI / 2);
    for (const x of [-1.02, -0.22]) innen(kiste(0.05, 2.2, 0.12, '#39414f', x, 1.1, -0.56));
    kiste(0.82, 2.02, 0.06, phys({ color: '#1fa39a', roughness: 0.35 }), 0.55, 1.01, -0.54, 0, 0.02); kiste(0.05, 0.16, 0.06, STAHL, 0.24, 1.0, -0.5, 0, 0.02);
    innen(flaeche(0.5, 0.34, tafelBild(500, 340, (g, W2, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W2, h); text(g, 'WC', W2 / 2, 176, 170, '#25365c'); g.fillStyle = ROT; g.fillRect(0, 226, W2, 114); text(g, 'BESETZT', W2 / 2, 308, 80, '#fff'); }), 0.55, 1.62, -0.505));
    plakatKasten('plakat_haha', -0.52, 1.4, -0.5, 0.04, 0.7, 1.05);
    koffer(-0.62, 0, 0.42, 0, 1.15, 0.2); koffer(0.62, 0, 0.3, 1, 1.2, -0.15); koffer(-0.18, 0, 0.5, 5, 0.75, 0.05);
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
  szene.add(sonne, sonne.target);
  baueOrte(szene); G = szene; szene.add(D.handy, ...D.quitt); // liegen auch auf dem Bahnsteig in seiner Hand
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e8e0d4'); gr.addColorStop(0.55, '#8a7c70'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture; szene.environmentIntensity = 0.7;

  // Figuren
  const kumpel = figur(1.72), sf = figur(1.72), oma = figur(1.58), anzug = figur(1.8), vater = figur(1.5, { x: -380, y: -1330, w: 760, h: 1360 }), vaterS = figur(1.72);
  const GANG = Array.from({ length: 14 }, (_, i) => V([0.02, -0.17, 0.18, -0.06, 0.12][i % 5], 0, 0.1 - i * 0.34));
  const menge = GANG.map((_, i) => figur(1.58 + (i * 7 % 5) * 0.065));
  const hinten = Array.from({ length: 12 }, () => figur(1.7));
  const HINTEN = hinten.map((_, i) => V(SX[i % 4], SY, ZA - (2 + Math.floor(i / 4)) * 0.95));
  // Wer am Ende auf welchem Platz sitzt (Platz 2 = der des Kumpels, Platz 3 = du mit dem Rucksack)
  const ENDE = [[1, oma, 'oma'], [3, anzug, 'anzug'], [6, vater, 'vater'], ...[[0, 'm1'], [4, 'm3'], [5, 'm4'], [7, 'm5']].map(([p, n], i) => [p, menge[i], n])];
  const extra = [figur(1.7), figur(1.66)];
  const ARM = { x: -90, y: -140, w: 180, h: 580 };
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.castShadow = false; return m; };
  const arm = vorKam(figur(0.5, ARM)), arm2 = vorKam(figur(0.5, ARM)), arm200 = vorKam(figur(0.5, { x: -150, y: -290, w: 300, h: 730 }));
  const hand = figur(0.5, ARM); hand.castShadow = false; hand.material.depthTest = false; hand.renderOrder = 10;
  G = cam; const stange = innen(zyl(0.012, 0.012, 1.6, STAHL, 0.13, 0, -0.63, 16)); G = szene;
  const zeigeBild = (m, name) => { m.visible = true; const t = sprTex(name); if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; } m.material.color.set('#f2eee8'); };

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
  const wt = (i, wort, n = 0) => { const w = SZ[i].w.filter(([x]) => norm(x).startsWith(norm(wort)))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const S = (i) => SZ[i].start;
  const W = (i, wort, n) => wt(i, wort, n) - 0.05; // Schnitt kurz vor dem Wort
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  // Einstellung: k = Kumpel [Figur, Figur beim Reden, Position], sonstige Schalter in o
  const E = (ab, set, cv, cb, lv, lb, fov, o = {}) => ({ ab, set, cv, cb, lv, lb, fov, fok: lb, wisch: 1, nm: '', ...o });
  const nah = (ab, set, p, a, o = {}) => { const { d = 1.0, h = 1.5, lo = 0, dx = 0, fov = 42, zu = 1.1, ...rest } = o; const um = (dd) => plus(p, Math.sin(a) * dd, h + 0.03, Math.cos(a) * dd); const b = plus(p, dx, h - lo, 0); return E(ab, set, um(d * zu), um(d), b, b, fov, { fok: plus(p, 0, h, 0), ...rest }); };
  const halb = (ab, set, p, a, o = {}) => nah(ab, set, p, a, { d: 1.55, h: 1.2, fov: 50, ...o });
  const det = (ab, set, z, v, o = {}) => { const { fov = 38, ...rest } = o; return E(ab, set, z.clone().add(v.clone().multiplyScalar(1.14)), z.clone().add(v), z, z, fov, rest); };

  const wg = (x, y, z) => P('wagen', x, y, z);
  const KS = wg(SX[1], SY, ZA + 0.06), KG = wg(0, 0, 0.9), KL = wg(0.9, 0.8, 0.74), SFP = wg(0, 0, 0.92), TI = wg(-0.8, 0.75, 1.22), KV = P('vorraum', 0.12, 0, 0.1), KR = wg(0.5, 0, 1.72);
  const K = (name, p = KS) => [[name, `${name}_red`], p], K1 = (name, p = KS) => [[name], p];
  const TOT = [wg(0.1, 1.98, 3.75), wg(0, 1.92, 3.3), wg(0, 1.04, 0), wg(0, 1.08, 0), 70];
  const HOCH = [wg(-0.2, 2.3, 2.35), wg(0, 2.28, 1.95), wg(0, 1.0, -0.3), wg(0, 0.98, -0.3), 72];
  const DU = [wg(0.95, 1.2, 1.0), wg(0.9, 1.18, 0.92), wg(-0.5, 1.12, 0.64), wg(-0.5, 1.14, 0.64), 50]; // Blick von deinem Platz
  const KSt = P('steig', -0.34, 0, 0.75), HST = P('steig', 0.06, 1.2, 1.15); // er und sein Handy auf dem Bahnsteig
  const KD = wg(SX[2], SY, ZA + 0.06); // dein Platz, am Ende sitzt er dort
  const REIHE = [wg(0.5, 1.75, 1.95), wg(0.3, 1.72, 1.7), wg(-0.05, 1.25, -1.2), wg(-0.05, 1.28, -1.2), 58];

  // Blick von deinem Platz (Fenster) auf ihn im Gang
  const VOR = (d, x = 0.05) => [wg(0.5 * d + 0.03, 1.24, 0.9 + d * 0.88), wg(0.5 * d, 1.24, 0.9 + d * 0.84), wg(x, 1.38, 0.9), wg(x, 1.4, 0.9)];
  const EIN = [
    E(0, 'wagen', ...TOT, { wisch: 0, nm: 'lieg' }),
    nah(W(0, 'ICE'), 'wagen', wg(-0.72, 0, 0.76), 0.1, { nm: 'lieg', h: 1.08, d: 1.35, fov: 52 }),
    E(S(1), 'wagen', wg(-0.15, 2.28, 2.6), wg(0, 2.26, 2.25), wg(0, 0.72, 0), wg(0, 0.7, 0), 70, { nm: 'lieg' }),
    E(W(1, 'Plätzen'), 'wagen', wg(0.75, 1.62, 2.5), wg(0.6, 1.6, 2.1), wg(0, 1.05, 0.2), wg(0, 1.08, 0.2), 60, { nm: 'lieg', wisch: 0 }),

    det(S(2), 'wagen', wg(0, 2.1, -0.95), V(0.1, -0.08, 2.0), { nm: 'anz', fov: 46, vorab: 1 }),
    E(W(2, 'zahlt'), 'wagen', wg(0.46, 0.94, 2.1), wg(0.38, 0.98, 1.95), wg(0.17, 1.38, 0.9), wg(0.17, 1.4, 0.9), 62, { k: K1('k_zahl', KG), vorab: 1, dunkel: 0.8 }),
    nah(W(2, 'zweihundert'), 'wagen', KG, 0.1, { k: K1('k_zahl', KG), vorab: 1, dunkel: 0.85, h: 1.36, d: 0.95, dx: 0.33, fov: 52, wisch: 0 }),
    E(S(3), 'wagen', wg(0.75, 1.8, 1.7), wg(0.55, 1.78, 1.55), wg(-0.1, 1.0, -0.2), wg(-0.15, 1.0, -0.15), 66, { nm: 'plaetze' }),
    det(W(3, 'davon'), 'wagen', wg(SX[2], 1.22, ZA - 0.05), V(0.06, 0.04, 0.95), { nm: 'plaetze', fov: 46, wisch: 0 }),
    E(S(4), 'wagen', wg(0.46, 0.94, 2.1), wg(0.38, 0.98, 1.95), wg(0.2, 1.38, 0.9), wg(0.2, 1.4, 0.9), 64, { k: K1('k_leer', KG), vorab: 1, dunkel: 0.7 }),

    E(S(5), 'steig', P('steig', 0.3, 1.42, 3.3), P('steig', 0.16, 1.4, 2.85), P('steig', 0.1, 1.3, 0.3), P('steig', 0.1, 1.32, 0.3), 56, { k: K('k_steig', KSt), reden: 1 }),
    det(W(5, 'reserviert'), 'steig', plus(HST, 0, 0.045, 0), V(0.02, 0.03, 0.62), { nm: 'handy', fov: 50, hand: 1 }),
    det(W(5, 'acht'), 'steig', plus(HST, 0, 0.045, 0), V(0.02, 0.0, 0.5), { nm: 'handy', fov: 46, hand: 1, wisch: 0 }),
    nah(W(5, 'für'), 'steig', KSt, 0.12, { k: K1('k_belege', KSt), nm: 'fuchtel', h: 1.36, d: 1.5, dx: 0.12, fov: 54 }),
    det(W(5, 'fünfzig'), 'steig', plus(KSt, -0.2, 1.47, 0.08), V(0.1, 0.02, 0.72), { k: K1('k_belege', KSt), nm: 'fuchtel', fov: 46, wisch: 0 }),
    det(S(6), 'steig', P('steig', 0, 2.72, -0.3), V(0.1, -0.1, 1.9), { fov: 40 }),
    E(W(6, 'Abfahrt'), 'steig', P('steig', -0.7, 1.5, 3.3), P('steig', -0.35, 1.5, 2.9), P('steig', 0, 1.85, -1), P('steig', 0, 1.88, -1), 58, { nm: 'ab' }),
    E(S(7), 'wagen', ...REIHE, { nm: 'gang' }),
    nah(W(7, 'stehen'), 'wagen', GANG[0], -0.1, { h: 1.42, d: 1.25, fov: 52, nm: 'gang', wisch: 0 }),
    nah(S(8), 'wagen', KS, 0.25, { k: K1('k_reib'), h: 1.42, d: 1.05, fov: 48 }),
    halb(W(8, 'er'), 'wagen', KS, 0.05, { k: K1('k_sitz'), h: 1.3, d: 1.7, fov: 50, nm: 'schildauf', wisch: 0 }),
    det(W(8, 'dreißig'), 'wagen', wg(-0.86, 0.95, 1.2), V(0.08, 0.08, 1.02), { k: K1('k_sitz'), fov: 42 }),

    E(S(9), 'wagen', wg(0.35, 1.72, 1.65), wg(0.3, 1.7, 1.5), wg(-0.32, 1.08, 0.6), wg(-0.3, 1.06, 0.6), 56, { k: K1('k_hand'), arm: 'stange' }),
    halb(W(9, 'zahlst'), 'wagen', KS, 0.4, { k: K1('k_hand'), arm: 'geld', h: 1.35, d: 1.3, wisch: 0 }),
    nah(S(10), 'wagen', KS, 0.0, { k: K1('k_hand'), h: 1.47, d: 0.8, lo: 0.06, fov: 52, wisch: 0 }),
    E(W(10, 'Freund'), 'wagen', wg(0.95, 1.65, 1.2), DU[1], wg(-0.4, 1.35, 0.6), DU[3], 52, { k: K1('k_sitz'), nm: 'hinsetz' }),

    halb(S(11), 'wagen', KG, 0.1, { oma: 'oma_geld', oP: KG, h: 1.36, d: 1.75, dx: 0.17, fov: 54 }),
    nah(W(11, 'bietet'), 'wagen', KG, 0.12, { oma: 'oma_geld', oP: KG, h: 1.46, d: 1.35, dx: 0.27, fov: 54, wisch: 0 }),
    halb(W(11, 'ein', 1), 'wagen', KG, 0.1, { anzug: 'anzug_80', h: 1.5, d: 1.75, dx: 0.17, fov: 56, zu: 1.25 }),
    nah(W(11, 'achtzig'), 'wagen', KG, 0.05, { anzug: 'anzug_80', h: 1.66, d: 1.4, dx: 0.28, fov: 56, wisch: 0 }),
    nah(S(12), 'wagen', KS, 0.1, { k: K1('k_reib'), h: 1.42, d: 1.05, fov: 50 }),
    E(W(12, 'steht'), 'wagen', wg(0.35, 1.5, 2.7), wg(0.25, 1.5, 2.45), wg(-0.05, 1.12, 0.7), wg(0, 1.2, 0.8), 58, { nm: 'aufsteh', k: K1('k_ruf', KG) }),
    E(S(13), 'wagen', wg(-0.3, 1.9, 3.1), wg(-0.2, 1.86, 2.8), wg(0, 1.05, 0.3), wg(0, 1.08, 0.3), 66, { nm: 'plaetze', k: K('k_schild', KG), reden: 1, schild: 1 }),
    det(W(13, 'hundert'), 'wagen', plus(KG, 0, 1.0, 0.3), V(0.05, 0.08, 1.05), { k: K1('k_schild_gier', KG), schild: 1, fov: 46, wisch: 0 }),

    E(S(14), 'wagen', wg(0.12, 1.6, 2.9), wg(0.08, 1.55, 2.55), wg(0, 1.25, 0.4), wg(0, 1.3, 0.6), 54, { sf: 'sf', nm: 'kommt' }),
    nah(W(14, 'Schaffnerin'), 'wagen', SFP, 0.1, { sf: 'sf', h: 1.52, d: 1.1, fov: 48 }),
    nah(S(15), 'wagen', KG, 0.2, { k: K('k_grins', KG), reden: 1, h: 1.4, d: 1.25, fov: 52 }),
    nah(W(15, 'grinst'), 'wagen', KG, -0.1, { k: K1('k_grins', KG), h: 1.48, d: 0.8, lo: 0.06, fov: 50, wisch: 0 }),
    nah(S(16), 'wagen', SFP, 0.12, { sf: 'sf_streng', h: 1.5, d: 1.05, fov: 52 }),
    det(W(16, 'Uhr'), 'wagen', wg(0, 1.22, 1.35), V(0.02, 0.07, 0.5), { sf: 'sf', nm: 'uhr', fov: 42 }),

    det(S(17), 'wagen', wg(0, 1.22, 1.35), V(0.0, 0.05, 0.4), { sf: 'sf_streng', nm: 'uhr', fov: 42, dunkel: 0.75, wisch: 0 }),
    nah(W(17, 'acht'), 'wagen', KG, 0, { k: K1('k_oh', KG), h: 1.48, d: 0.85, lo: 0.1, fov: 50, dunkel: 0.75 }),
    nah(S(18), 'wagen', SFP, 0.08, { sf: 'sf_zieht', reden: 1, h: 1.55, d: 1.6, fov: 58 }),
    E(W(18, 'sie'), 'wagen', ...TOT.slice(0, 4), 66, { sf: 'sf_zieht', nm: 'riss', k: K1('k_oh', KR) }),

    E(S(19), 'wagen', wg(0.2, 1.95, 3.3), wg(0.1, 1.9, 3.0), wg(0, 0.84, 0.4), wg(0, 0.86, 0.4), 66, { nm: 'sturm', k: K1('k_oh', KG) }),
    nah(W(19, 'Nach'), 'wagen', KS, 0.1, { nm: 'sturm', dx: -0.14, h: 1.35, lo: 0.2, d: 1.5, fov: 58 }),
    E(W(19, 'Minuten'), 'wagen', wg(-0.45, 1.95, 2.6), wg(-0.3, 1.92, 2.4), wg(0, 0.78, 0.5), wg(0, 0.8, 0.5), 74, { nm: 'sturm', k: K1('k_oh', KG), wisch: 0 }),
    nah(W(19, 'jeder'), 'wagen', wg(SX[3], SY, ZA + 0.06), -0.1, { nm: 'sturm', h: 1.35, lo: 0.2, d: 1.5, fov: 58 }),
    nah(W(19, 'Platz'), 'wagen', KG, 0.1, { nm: 'sitzen', k: K1('k_oh', KG), h: 1.46, lo: 0.22, d: 1.15, fov: 56 }),

    E(S(20), 'wagen', ...TOT, { nm: 'sitzen', k: K1('k_traurig', KG) }),
    E(S(21), 'vorraum', P('vorraum', 0.12, 1.42, 2.9), P('vorraum', 0.06, 1.4, 2.55), P('vorraum', 0.02, 1.3, 0), P('vorraum', 0.02, 1.32, 0), 60, { k: K1('k_klemm', KV) }),
    E(W(21, 'bis'), 'vorraum', P('vorraum', -0.05, 1.46, 1.85), P('vorraum', -0.08, 1.46, 1.65), P('vorraum', -0.16, 1.44, 0), P('vorraum', -0.16, 1.45, 0), 58, { k: K1('k_klemm', KV), wisch: 0 }),

    E(S(22), 'wagen', ...VOR(1.9), 54, { nm: 'sitzen', k: K1('k_traurig', KG) }),
    E(W(22, 'dich'), 'wagen', ...VOR(1.35), 50, { nm: 'sitzen', k: K1('k_bitte', KG), wisch: 0 }),
    E(S(23), 'wagen', ...VOR(1.15), 50, { nm: 'sitzen', k: K1('k_hoff', KG), wisch: 0 }),
    E(S(24), 'wagen', ...VOR(1.7), 54, { nm: 'sitzen', k: K1('k_oh', KG), mein: 1 }),
    E(S(25), 'wagen', ...VOR(1.5, 0.24), 56, { nm: 'sitzen', k: K1('k_zahl', KG), arm: 'greif', wisch: 0 }),
    E(S(26), 'wagen', ...VOR(1.55, 0.2), 56, { nm: 'sitzen', k: K1('k_leer', KG), arm: 'zwei' }),
    E(W(26, 'Euro'), 'wagen', wg(0.46, 0.94, 2.1), wg(0.38, 0.98, 1.95), wg(0.2, 1.38, 0.9), wg(0.2, 1.4, 0.9), 64, { nm: 'sitzen', k: K1('k_leer', KG), wisch: 0 }),
    E(S(27), 'wagen', wg(0.35, 1.7, 2.7), wg(0.25, 1.65, 2.45), wg(0, 1.0, 0.3), wg(0, 1.02, 0.3), 62, { nm: 'sitzen', k: K1('k_oh', KG), wisch: 0 }),
    nah(S(28), 'wagen', KD, -0.35, { nm: 'schluss', k: K1('k_leer_sitz', KD), h: 1.36, d: 1.45, dx: 0.12, fov: 54, arm: 'zwei' }),
    nah(W(28, 'dir'), 'wagen', KD, -0.1, { nm: 'schluss', k: K1('k_leer_sitz', KD), h: 1.42, d: 1.2, fov: 56, dx: 0.2, arm: 'zwei', wisch: 0 }),
    E(W(28, 'schuldet'), 'wagen', ...TOT, { nm: 'schluss', k: K1('k_leer_sitz', KD), arm: 'zwei' }),
  ].sort((a, b) => a.ab - b.ab);

  const T = { frei: W(18, 'frei'), sturm: S(19) + 0.1, hundert: wt(13, 'hundert'), zwei: S(24), auf: W(8, 'er'), setz: W(10, 'Freund'), h815: S(17) + 0.3, h800: S(6) + 0.3, taps: [wt(5, 'reserviert'), wt(5, 'fünf') - 0.15] };
  const BX = D.becher.position.x;
  const neu = (z, key, wert, t2) => { if (z[key] !== wert) { z[key] = wert; t2.userData.neu(); } };
  const haltAn = (m, ziel, px, py, gr, dreh = 0) => { m.quaternion.copy(cam.quaternion); m.rotateZ(dreh); m.scale.setScalar(gr); const k0 = 0.5 / FIG_EINHEITEN * gr; m.position.copy(ziel).sub(V(px * k0, -py * k0, 0).applyQuaternion(m.quaternion)); };
  const sitzOrt = (i, dz = 0.06) => wg(PLATZ[i][0], SY, PLATZ[i][1] + dz);
  const uhrzeit = (t) => (t < S(2) ? '8:04' : t < S(5) ? '8:15' : t < S(6) ? '7:55' : t < S(9) ? '8:02' : t < S(11) ? '8:06' : t < S(13) ? '8:09' : t < T.h815 ? '8:14' : '8:15');

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt;
    const { set, nm } = s;
    for (const [n, g] of Object.entries(SETS)) g.visible = n === set;
    const k = raus((t - a0) / Math.max(0.3, a1 - a0) * 1.05);
    cam.position.copy(s.cv).lerp(s.cb, k);
    const blick = s.lv.clone().lerp(s.lb, k);
    let w = 0; const nahF = Math.min(1, cam.position.distanceTo(blick));
    if (s.wisch) { const q = clamp((t - a0) / 0.2); blick.add(V(-(1 - raus(q)) * 0.5 * nahF, 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - blick.x, cam.position.z - blick.z))); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    const faehrt = set === 'steig' ? 0 : Math.sin(t * 15) * 0.0016; // Zug ruckelt leise
    cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF + faehrt, 0));
    for (const [b, st] of [[T.h815, 0.02], [T.frei, 0.025], [T.sturm + 0.3, 0.03], [T.sturm + 0.8, 0.02], [S(27), 0.025], [T.zwei, 0.02], [T.auf + 0.1, 0.012]]) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * st * nahF * (1 - (t - b) / 0.3), Math.cos(t * 77) * st * nahF * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    const fokAbstand = cam.position.distanceTo(s.fok);
    bokeh.uniforms.focus.value = fokAbstand; bokeh.uniforms.aperture.value = fokAbstand < 0.7 ? 0.004 : 0.0016;
    const dunkel = s.dunkel ?? 1, licht = dunkel * (1 + (set === 'steig' ? 0 : n(5.1, 1) * 0.09)); // Bäume huschen vorbei
    hemi.intensity = 1.08 * dunkel; sonne.intensity = 1.9 * licht; LAMPE.emissiveIntensity = 1.5 * dunkel; szene.environmentIntensity = 0.7 * dunkel; landMat.color.set('#dcdcdc').multiplyScalar(dunkel);
    const grau = (m, f = 1) => m.material.color.set('#f2eee8').multiplyScalar((0.45 + 0.55 * dunkel) * f);
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.0)); sonne.target.updateMatrixWorld();
    landTex.offset.x = set === 'steig' ? 0.1 : t * 0.11;

    const auf = s.reden && Math.sin(t * 21) + Math.sin(t * 13.7) * 0.6 > -0.1;
    const zappel = (i) => Math.sin(t * 2.2 + i * 1.7) * 0.012;
    const alle = [kumpel, sf, oma, anzug, vater, vaterS, ...menge, ...hinten, ...extra]; alle.forEach((m) => { m.visible = false; });
    // Kumpel: liegt quer (Hook), springt von Sitz zu Sitz (Check), sitzt oder steht
    if (nm === 'lieg') { zeigeFigur(kumpel, 'k_lieg', KL, cam, { zeit: t }); kumpel.rotation.set(0, 0, 1.42 + Math.sin(t * 2.4) * 0.012); grau(kumpel); }
    else if (s.k) {
      const [namen, p0] = s.k, p = p0.clone();
      if (nm === 'aufsteh') { const q = backOut((t - a0) / 0.4); p.lerpVectors(KS, KG, q); }
      if (nm === 'sturm') { p.x += Math.sin(t * 9) * 0.05; p.z += Math.sin(t * 6) * 0.04; }
      zeigeFigur(kumpel, namen[auf && namen[1] ? 1 : 0], p, cam, { zeit: t }); grau(kumpel);
      if (nm === 'sturm') kumpel.rotation.z = Math.sin(t * 11) * 0.12;
      if (s.kopf) kumpel.rotation.y += Math.sin(t * 13) * 0.32;
      if (namen[0] === 'k_klemm') kumpel.rotation.z = 0.1 + Math.sin(t * 15) * 0.008;
    }
    if (s.sf) { const p = SFP.clone(); if (nm === 'kommt') { const q = raus((t - a0) / 1.1); p.z = -0.5 + q * 1.42; p.x = Math.sin(q * 9) * 0.1 * (1 - q); } if (nm === 'riss') p.z = 0.75; zeigeFigur(sf, auf ? (s.sf === 'sf_zieht' ? 'sf_zieht_red' : 'sf_red') : s.sf, p, cam, { zeit: t, wippen: nm === 'kommt' ? 0.03 : 0 }); grau(sf); }
    if (s.oma) { zeigeFigur(oma, s.oma, s.oP, cam, { zeit: t * 1.6, wippen: 0.02 }); grau(oma); }
    if (s.vater) { zeigeFigur(vater, s.vater, KG, cam, { zeit: t * 1.4, wippen: 0.015 }); grau(vater); }
    if (s.anzug) { zeigeFigur(anzug, auf && s.anzug === 'anzug_100' ? 'anzug_100_red' : s.anzug, KG, cam, { zeit: t * 1.6, wippen: 0.02 }); grau(anzug); }

    if (set === 'wagen') {
      const amEnde = t >= T.sturm;
      hinten.forEach((m, i) => { zeigeFigur(m, `m${(i * 3) % 5 + 1}_sitz`, HINTEN[i], cam, { zeit: t + i }); grau(m, 0.95); });
      if (!amEnde) {
        const vorn = s.sf || s.oma || s.vater || s.anzug || (s.k && s.k[1] === KG);
        menge.forEach((m, i) => { if (s.vorab || (vorn && i < 1)) return; const p = wg(GANG[i].x + zappel(i), 0, GANG[i].z); zeigeFigur(m, `m${(i * 2 + Math.floor(i / 5)) % 5 + 1}_${nm === 'riss' ? 'staun' : 'boese'}`, p, cam, { zeit: t + i * 0.8, wippen: nm === 'riss' ? 0.04 : 0.006 }); grau(m, 1 - i * 0.012); });
      } else ENDE.forEach(([pl, m, name], i) => {
        // Sturm auf die Plätze: aus dem Gang rennen, dann hinplumpsen
        const q = nm === 'sitzen' ? 1 : clamp((t - T.sturm - 0.05 - i * 0.13) / 0.5), ziel = sitzOrt(pl), da = q >= 1;
        if (!da) { const von = wg((i % 3 - 1) * 0.12, 0, -1.3 - i * 0.3), p = von.lerp(wg(ziel.x, 0, ziel.z + 0.15), q); p.y = Math.sin(q * Math.PI) * 0.18; zeigeFigur(m, `${name}_lauf`, p, cam, { zeit: t * 1.6 + i, wippen: 0.05 }); m.rotation.z = -Math.sin(q * Math.PI) * 0.2 * Math.sign(ziel.x); grau(m); return; }
        const fig2 = name === 'vater' ? vaterS : m, plumps = nm === 'sturm' ? Math.exp(-(t - T.sturm - 0.55 - i * 0.13) * 9) : 0;
        zeigeFigur(fig2, name === 'oma' ? 'oma_sitz' : name.length > 2 ? `${name}_sitz` : `${name}_${i % 2 || nm === 'sturm' ? 'froh' : 'sitz'}`, ziel, cam, { zeit: t * 1.3 + i }); fig2.scale.y *= 1 - Math.max(0, plumps) * 0.18; fig2.scale.x = 1 + Math.max(0, plumps) * 0.12; grau(fig2);
      });
      D.vornK.forEach((g) => { g.visible = nm === 'lieg' || (nm === 'sitzen' && s.cv === TOT[0]); });
      D.gangK.forEach((g) => { g.visible = !amEnde && !s.vorab && !(s.sf && nm !== 'kommt') && !s.oma && !s.vater && !s.anzug; });
      // Reserviert-Karten: hängen, wippen, fliegen bei „frei“ alle ab
      D.karten.forEach((g, i) => {
        const o = g.userData.ort, ab = t - T.frei - 0.12 - (i % 4) * 0.05;
        g.visible = (!amEnde || ab > 0) && !s.vorab && !(i === 2 && t >= T.setz) && !(i === 1 && s.k && s.k[1] === KS) && ab < 1.1; if (!g.visible) return;
        if (ab > 0) { g.position.set(o.x + Math.sin(i * 2.7) * 0.9 * ab, o.y + 1.5 * ab - 2.2 * ab * ab, o.z + 1.4 * ab); g.rotation.set(ab * (7 + i), ab * 5, ab * (6 - i)); g.scale.setScalar(1.15); }
        else { g.position.copy(o); g.rotation.set(0, 0, Math.sin(t * 3 + i * 1.3) * 0.04); const pl = nm === 'plaetze' || (nm === 'lieg' && t >= S(1)) ? Math.max(0, Math.sin((t - a0) * 9 - i * 0.7)) * 0.16 : 0; g.scale.setScalar(1 + pl); }
      });
      D.laptop.visible = t >= T.sturm; D.becher.position.x = t >= T.sturm ? -0.42 : BX;
      D.ruck.visible = t >= T.setz && nm !== 'hinsetz' && nm !== 'schluss';
      neu(zAnz, 'zeit', uhrzeit(t), anzTex); D.anz.visible = nm === 'anz' || s.cv === TOT[0]; // sonst hängt sie hinter den Untertiteln
      D.anz.scale.setScalar(nm === 'anz' ? 1 + Math.max(0, Math.sin(t * 8)) * 0.05 : 1);
      // Tischsachen
      D.becher.visible = !(s.k && s.k[0][0].startsWith('k_kaffee'));
      D.stapel.forEach((m) => { m.visible = false; }); D.flieg.forEach((m) => { m.visible = false; });
      // Pappschild: steht ab „verkauft“ auf dem Tisch, er hält es bei „hundert“ hoch, am Ende du (mein)
      const ns = t >= T.zwei ? '200' : t >= T.hundert ? '100' : '30'; neu(schild, 'n', ns, schildTex);
      const auftisch = t >= T.auf && t < S(13);
      D.schild.visible = auftisch || !!s.schild || !!s.mein;
      const wechsel = [T.hundert, T.zwei].reduce((a, b) => (t >= b ? Math.max(a, Math.exp(-(t - b) * 8)) : a), 0); D.schild.scale.setScalar((s.schild ? 1.15 : 1) * (1 + wechsel * 0.35));
      if (auftisch) { const q = backOut((t - T.auf) / 0.3); D.schild.position.set(-0.86, 0.905, 1.2); D.schild.rotation.set(-0.12 - (1 - q) * 1.4, 0.05, 0.02); }
      if (s.schild) { D.schild.position.copy(plus(KG, 0, 0.93 + Math.sin(t * 3) * 0.008, 0.26)); D.schild.rotation.set(-0.05, 0, Math.sin(t * 2.4) * 0.05); }
      if (s.mein) { const q = backOut((t - a0) / 0.28); D.schild.position.copy(cam.localToWorld(V(0, -0.42 + q * 0.26, -0.8))); D.schild.quaternion.copy(cam.quaternion); D.schild.rotateZ(Math.sin(t * 5) * 0.03); D.schild.scale.setScalar(0.72); }
      // Armbanduhr: springt bei „Viertel nach acht“ von :14 auf :15
      D.armUhr.visible = nm === 'uhr';
      if (D.armUhr.visible) { D.armUhr.position.copy(wg(0, 1.22, 1.3)); D.armUhr.rotation.set(-0.1, 0, -0.12 + Math.sin(t * 1.8) * 0.02); const spr = backOut((t - T.h815) / 0.16), m = t < T.h815 ? 14 : 14 + spr; D.uhrA.userData.stelle(m, t < T.h815 ? Math.min(59, 57 + Math.floor((t - W(16, 'Uhr')) * 1.8)) : Math.floor((t - T.h815) * 2)); }
    }
      const tq = t - W(5, 'für');
      D.quitt.forEach((m, i) => {
        if (nm === 'fuchtel') { m.visible = true; const li = i % 2 ? 1 : -1, a = (Math.floor(i / 2) - 1.5) * 0.3 + Math.sin(t * 12 + li) * 0.16; m.position.copy(plus(KSt, li * 0.235 + Math.sin(a) * 0.12, 1.42 + Math.cos(a) * 0.12, 0.05 + i * 0.004)); m.rotation.set(0, 0, -a); return; }
        m.visible = set === 'wagen' && t >= S(8) && t < S(9); if (!m.visible) return;
        const q = raus((tq - i * 0.1) / 0.45), z = plus(TI, -0.3 + (i % 4) * 0.17, 0.003 + i * 0.001, i < 4 ? -0.12 : 0.1); m.position.copy(plus(z, Math.sin(i * 3) * 0.3 * (1 - q), 0.6 * (1 - q), 0)); m.rotation.set(-Math.PI / 2 + (1 - q) * 1.4, (1 - q) * 0.9, Math.sin(i * 4.1) * 0.22 + (1 - q) * 2); });
      // Handy mit Sitzplan
      D.handy.visible = nm === 'handy';
      if (D.handy.visible) { neu(plan, 'n', Math.round(clamp((t - T.taps[0]) / (T.taps[1] - T.taps[0])) * 8), planTex); D.handy.position.copy(HST); D.handy.rotation.set(-0.12, Math.sin(t * 1.5) * 0.06, 0.03); }
    if (set === 'steig') { D.uhrS.userData.stelle(t < T.h800 ? -1 : -1 + backOut((t - T.h800) / 0.16), t < T.h800 ? 57 + Math.floor((t - S(6)) * 8) : 0); const q = nm === 'ab' ? Math.max(0, t - a0) : 0; D.zug.position.x = q * q * 1.3 + q * 0.4; [m0(0), m0(1)].forEach((m, i) => { zeigeFigur(m, i ? 'm5_staun' : 'm2_staun', P('steig', i ? 0.62 : -0.62, 0, 0.35 + i * 0.25), cam, { zeit: t + i }); m.visible = nm === 'ab'; grau(m); }); D.zugK.forEach((p, i) => { zeigeFigur(menge[i], i === 3 && nm === 'ab' ? 'k_kopf' : `m${i % 5 + 1}_kopf`, P('steig', p.x + D.zug.position.x, p.y, p.z), cam, { zeit: t * 1.5 + i }); grau(menge[i], 0.8); }); }

    // Hände: tippt im Sitzplan, tippt auf die Karte
    hand.visible = !!s.hand;
    if (s.hand) { zeigeBild(hand, 'hand'); grau(hand); const tippt = Math.abs(Math.sin(t * 10)) * 0.012;
      if (nm === 'tipp') haltAn(hand, wg(SX[0] + 0.13, 1.24 - tippt * 2, ZA - 0.02), 0, -140, 1.0, 0.5);
      else { const i = Math.min(7, plan.n), x = ([87, 197, 365, 475][i % 4] / 560 - 0.5) * 0.138, y = (0.5 - (410 + Math.floor(i / 4) * 128) / 1160) * 0.286; haltAn(hand, plus(D.handy.position, x + 0.01, y - 0.01 - tippt, 0.02), 0, -140, 0.62, 0.45); } }
    arm.visible = !!s.arm || !!s.mein; arm2.visible = !!s.mein; stange.visible = s.arm === 'stange';
    if (s.mein) { const q = backOut((t - a0) / 0.28); [arm, arm2].forEach((m, i) => { zeigeBild(m, 'arm'); grau(m); const li = i ? -1 : 1; m.position.set(li * 0.125, -0.6 + q * 0.31, -0.78); m.rotation.set(0, 0, li * 0.12); m.scale.set(li * 0.85, 0.85, 0.85); }); }
    arm200.visible = s.arm === 'zwei'; if (arm200.visible) { arm.visible = false; zeigeBild(arm200, 'arm_200'); grau(arm200); const q = EIN[e - 1]?.arm === 'zwei' ? 1 : raus((t - a0) / 0.35); arm200.position.set(0.1, -0.5 + q * 0.25, -0.62); arm200.rotation.set(-0.1, 0, Math.sin(t * 7) * 0.08); arm200.scale.setScalar(0.85); }
    else if (s.arm) { zeigeBild(arm, s.arm === 'geld' ? 'arm_geld' : 'arm'); grau(arm); const q = raus((t - a0) / 0.35);
      if (s.arm === 'geld') { arm.position.set(0.1 - q * 0.07, -0.42 + q * 0.21, -0.62); arm.rotation.set(-0.25, 0, 0.3); arm.scale.setScalar(1.1); }
      else if (s.arm === 'greif') { arm.position.set(0.16 - q * 0.02, -0.5 + q * 0.32, -0.62); arm.rotation.set(-0.1, 0, 0.1); arm.scale.setScalar(1.05); }
      else { arm.position.set(0.13, -0.17 + Math.sin(t * 2.6) * 0.004, -0.62); arm.rotation.set(-0.1, 0, 0); arm.scale.setScalar(1.05); } }
    comp.render();
  }
  function m0(i) { return extra[i]; }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
