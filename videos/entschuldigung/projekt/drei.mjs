// 3D-Szene Folge 20 (Vater von 30 Kindern): acht kleine Schauplätze nebeneinander auf der x-Achse, je Einstellung ist nur einer sichtbar.
// Basis: videos/schwarzfahren/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
let saat = 20;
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

// ---------- Orte ----------
const OX = { flur: 0, zimmer: 40, tisch: 80, klasse: 120, laden: 160, kueche: 200, sek: 240, arrest: 280 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const SETS = {};
function ort(szene, name, bau) { const g = new THREE.Group(); g.position.x = OX[name]; szene.add(g); G = g; bau(); SETS[name] = g; G = szene; }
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
const holz = (f) => phys({ color: f, roughness: 0.55, clearcoat: 0.25 });
const text = (g, t, x, y, gr, f, ge = 900) => { g.fillStyle = f; g.font = `${ge} ${gr}px ${SCHRIFT}`; g.textAlign = 'center'; g.fillText(t, x, y); };
const tafelBild = (w, h, malen) => new THREE.MeshStandardMaterial({ map: tex(w, h, malen), roughness: 0.7 });
function uhr(x, y, z, ry, r = 0.17) {
  const t = tex(256, 256, (g, w, h) => { g.fillStyle = '#2d2a3e'; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.fillStyle = '#2d2a3e'; for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); g.fillRect(-4, -102, 8, i % 3 ? 14 : 24); g.restore(); }
    for (const [wi, l, b, f] of [[230, 58, 13, '#2d2a3e'], [240, 88, 8, '#d8453b']]) { g.save(); g.translate(128, 128); g.rotate(wi * Math.PI / 180); g.fillStyle = f; g.fillRect(-b / 2, -l, b, l + 12); g.restore(); } });
  const m = netz(new THREE.CircleGeometry(r, 40), leinwand(t, { roughness: 0.4 }), x, y, z, 0, ry, 0, false); return m;
}
const tuerblatt = (w, h, f) => { const g = new THREE.Group(); const alt = G; alt.add(g); G = g; kiste(w, h, 0.045, holz(f), w / 2, h / 2, 0, 0, 0.008); for (const y of [0.27, 0.7]) kiste(w * 0.7, h * 0.34, 0.012, holz(f), w / 2, h * y, 0.024, 0, 0.01); kiste(0.11, 0.02, 0.03, STAHL, w - 0.1, h * 0.49, 0.05, 0, 0.008); G = alt; return g; };

const D = {}; // bewegte Teile
const zettelTex = (z) => tex(384, 540, (g, w, h) => { // Entschuldigung; z.n = Fortschritt der Unterschrift 0…1, z.rot = rot leuchtend
  g.fillStyle = '#fdfcf7'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfe0f2'; for (let y = 120; y < h; y += 42) g.fillRect(0, y, w, 2); g.fillStyle = '#f0b6b0'; g.fillRect(40, 0, 3, h);
  text(g, 'ENTSCHULDIGUNG', w / 2 + 10, 78, 36, '#2d2a3e'); g.textAlign = 'left'; g.font = `700 29px ${SCHRIFT}`; g.fillStyle = '#3a3f58'; g.fillText('Mein Sohn war krank.', 58, 156); g.fillText('Er konnte nicht', 58, 199); g.fillText('zur Schule kommen.', 58, 241);
  g.font = `700 22px ${SCHRIFT}`; g.fillStyle = '#8a8f9e'; g.fillText('Unterschrift Vater:', 58, 370);
  const pk = [[60, 450], [84, 392], [104, 470], [132, 402], [150, 462], [186, 398], [196, 468], [232, 410], [262, 452], [330, 425]], n = z.n * (pk.length - 1);
  if (z.rot) { g.strokeStyle = 'rgba(226,61,77,0.28)'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.ellipse(195, 432, 158, 62, 0, 0, 7); g.stroke(); }
  g.strokeStyle = z.rot ? '#e23d4d' : z.farbe ?? '#1f4fb2'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pk[0]);
  for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1), a = pk[i - 1], b = pk[i]; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); }
  if (n > 0) g.stroke(); });
const UNTER = [[60, 450], [84, 392], [104, 470], [132, 402], [150, 462], [186, 398], [196, 468], [232, 410], [262, 452], [330, 425]];
const fertigTex = zettelTex({ n: 1 }), ringTex = zettelTex({ n: 1, rot: true });
const zUnt = { n: 0, rot: false }, unterTex = zettelTex(zUnt);
const feld = (f, farbe = '#ffffff') => new THREE.MeshStandardMaterial({ map: f, color: farbe, roughness: 0.8, side: THREE.DoubleSide });
const scheinTex = tex(256, 128, (g, w, h) => { g.fillStyle = '#b9c4c0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d8f88'; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); text(g, '5 €', w / 2, 90, 72, '#3d4a46'); });
// Handy mit Bildschirm (liegt, fällt oder klingelt)
function handy3d(malen) { const g = new THREE.Group(), alt = G; alt.add(g); G = g; kiste(0.078, 0.158, 0.01, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.01); flaeche(0.07, 0.146, new THREE.MeshBasicMaterial({ map: tex(280, 584, malen), toneMapped: false, color: '#c8c8c8' }), 0, 0, 0.0056); G = alt; return g; }
const anrufBild = (oben, name, unten) => (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#2b3a78'); v.addColorStop(1, '#131a38'); g.fillStyle = v; g.fillRect(0, 0, w, h); text(g, oben, w / 2, 100, 30, '#ffd23f'); text(g, name, w / 2, 190, name.length > 7 ? 50 : 62, '#fff'); text(g, unten, w / 2, 240, 25, '#b9c4ee', 700); for (const [x, f] of [[80, '#e23d4d'], [200, '#2fbf71']]) { g.fillStyle = f; g.beginPath(); g.arc(x, 470, 46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 24, 462, 48, 16); } };

function baueOrte(szene) {
  // ---- Flur: 2,9 breit, z +3 … −12, Schlange der „Kinder“
  ort(szene, 'flur', () => {
    flaeche(2.9, 16, leinwand(dielen('#c08a56', '#8a5a32', [2, 7])), 0, 0, -4.5, -Math.PI / 2);
    flaeche(1.1, 13, leinwand(tex(128, 512, (g, w, h) => { g.fillStyle = '#b23a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c06a'; g.fillRect(8, 0, 7, h); g.fillRect(w - 15, 0, 7, h); for (let y = 0; y < h; y += 64) { g.fillStyle = '#8e2a26'; g.beginPath(); g.moveTo(64, y + 8); g.lineTo(98, y + 32); g.lineTo(64, y + 56); g.lineTo(30, y + 32); g.fill(); } }, [1, 5])), 0, 0.004, -4.6, -Math.PI / 2);
    const tap = leinwand(streifen('#f0dfbd', '#e8d2a6', [18, 1]));
    for (const s of [-1, 1]) { flaeche(16, 2.7, tap, s * 1.45, 1.35, -4.5, 0, -s * Math.PI / 2); innen(kiste(0.03, 0.14, 16, '#fbf6ea', s * 1.43, 0.07, -4.5)); }
    innen(flaeche(2.9, 16, std('#fbf6ea'), 0, 2.7, -4.5, Math.PI / 2));
    flaeche(2.9, 2.7, std('#f3e4c4'), 0, 1.35, -12);
    flaeche(1.1, 1.5, new THREE.MeshBasicMaterial({ color: '#fff3cf', toneMapped: false }), 0, 1.55, -11.98);
    for (const z of [-1.2, -4.6, -8]) { innen(kugel(0.15, LAMPE, 0, 2.52, z)); innen(zyl(0.012, 0.012, 0.12, STAHL, 0, 2.66, z)); }
    for (const [s, z] of [[-1, -2.9], [1, -3.6], [-1, -6.8], [1, -7.6]]) { innen(kiste(0.06, 2.12, 1.0, '#fbf6ea', s * 1.44, 1.06, z)); innen(kiste(0.07, 2.0, 0.86, holz('#a9683a'), s * 1.42, 1.0, z)); kugel(0.03, STAHL, s * 1.36, 1.0, z + 0.33); }
    D.uhr = uhr(1.43, 1.72, -0.85, -Math.PI / 2, 0.21);
    for (const [s, y, z, f] of [[-1, 1.65, -1.75, '#3a8fd8'], [1, 1.6, -2.2, '#2f9e6a'], [-1, 1.6, -4.9, '#e0803a']]) { innen(kiste(0.03, 0.46, 0.36, holz('#6d4426'), s * 1.43, y, z)); innen(kiste(0.034, 0.36, 0.26, f, s * 1.427, y, z)); }
    // Garderobe mit Jacken und Ranzen
    innen(kiste(0.04, 0.1, 1.1, holz('#6d4426'), -1.42, 1.72, -0.55));
    [['#2f6fd0', -0.15], ['#e0a020', -0.52], ['#7a3f9a', -0.9]].forEach(([f, z]) => { const j = kiste(0.16, 0.72, 0.3, std(f, { roughness: 0.95 }), -1.32, 1.3, z, 0, 0.07); j.rotation.x = 0.05; });
    // Handy, das ihm aus der Hand fällt
    D.fall = handy3d(anrufBild('ANRUF', 'SCHULE', 'beendet'));
  });
  // ---- Dein Zimmer: Blick aus dem Bett (z +1,4) auf die Tür (z −2,2)
  ort(szene, 'zimmer', () => {
    const blau = leinwand(streifen('#7fa6cf', '#7199c4', [7, 1]));
    flaeche(5, 5, leinwand(dielen('#b98d62', '#8a6440', [3, 3])), 0, 0, 0, -Math.PI / 2);
    wandLoch(5, 2.6, [0.35, 0, 0.95, 2.05], -2.2, std('#7fa6cf'));
    for (const s of [-1, 1]) flaeche(5, 2.6, blau, s * 2.5, 1.3, 0, 0, -s * Math.PI / 2);
    innen(flaeche(5, 5, std('#eef2f6'), 0, 2.6, 0, Math.PI / 2));
    flaeche(3, 2.6, std('#f3e4c4'), 0.35, 1.3, -3.4); flaeche(3, 1.2, std('#c08a56'), 0.35, 0, -2.8, -Math.PI / 2);
    for (const s of [-1, 1]) innen(kiste(0.07, 2.1, 0.13, '#fbf6ea', 0.35 + s * 0.51, 1.05, -2.18)); innen(kiste(1.1, 0.07, 0.13, '#fbf6ea', 0.35, 2.09, -2.18));
    // Bett mit Decke und zwei Fußhügeln
    const deckTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8edf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#5f7fd0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 13, 0, 7); g.fill(); } }, [3, 3]);
    D.deckMat = leinwand(deckTex, { color: '#a8a8a8' });
    kiste(1.5, 0.34, 2.3, holz('#8a5a32'), 0, 0.2, 0.75, 0, 0.03); kiste(1.44, 0.22, 2.2, D.deckMat, 0, 0.46, 0.72, 0, 0.09);
    for (const x of [-0.2, 0.2]) { const f = kugel(0.13, D.deckMat, x, 0.58, -0.12); f.scale.set(0.8, 1.05, 1); }
    // Fernseher mit Spiel, Poster, Regal
    D.spiel = { n: 0 }; D.spielTex = tex(320, 200, (g, w, h) => { g.fillStyle = '#4fb4e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#58b04a'; g.fillRect(0, 150, w, 50); const x = (D.spiel?.n ?? 0) * 14; g.fillStyle = '#8a5a32'; for (let i = 0; i < 5; i++) g.fillRect(((i * 90 - x) % 450 + 450) % 450 - 60, 118, 40, 32); g.fillStyle = '#e2473b'; g.fillRect(90, 118 - Math.abs(Math.sin(x / 40)) * 46, 26, 32); g.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(((i * 110 + 40 - x) % 440 + 440) % 440 - 40, 72, 11, 0, 7); g.fill(); } });
    innen(kiste(1.0, 0.62, 0.05, std('#15161b', { roughness: 0.3 }), 1.78, 1.25, -1.75, -0.55, 0.02)); D.tv = flaeche(0.93, 0.55, new THREE.MeshBasicMaterial({ map: D.spielTex, toneMapped: false, color: '#dddddd' }), 1.763, 1.25, -1.722, 0, -0.55);
    kiste(1.1, 0.5, 0.4, holz('#6d4426'), 1.78, 0.25, -1.78, -0.55, 0.02); zyl(0.03, 0.05, 0.45, '#15161b', 1.78, 0.72, -1.76);
    innen(flaeche(0.62, 0.85, tafelBild(256, 352, (g, w, h) => { g.fillStyle = '#e23d4d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(128, 150, 74, 0, 7); g.fill(); text(g, 'GAME', 128, 280, 62, '#fff'); text(g, 'OVER', 128, 334, 54, '#fff'); }), -0.85, 1.55, -2.15));
    innen(kiste(0.9, 0.04, 0.24, holz('#8a5a32'), -1.7, 1.45, -2.05)); [['#e23d4d', 0.26], ['#2f9e6a', 0.3], ['#ffd23f', 0.22], ['#7b4fd6', 0.28]].forEach(([f, h], i) => kiste(0.07, h, 0.18, f, -2.0 + i * 0.09, 1.47 + h / 2, -2.04));
    // Wecker auf dem Nachttisch
    kiste(0.5, 0.52, 0.45, holz('#a9683a'), -1.15, 0.26, 0.35, 0, 0.02);
    D.wecker = new THREE.Group(); D.wecker.position.set(-1.12, 0.63, 0.4); const alt = G; alt.add(D.wecker); G = D.wecker;
    kiste(0.27, 0.14, 0.1, phys({ color: '#2a2c36', roughness: 0.35, clearcoat: 0.6 }), 0, 0, 0, 0, 0.03);
    flaeche(0.23, 0.1, new THREE.MeshBasicMaterial({ map: tex(230, 100, (g, w, h) => { g.fillStyle = '#12060a'; g.fillRect(0, 0, w, h); text(g, '7:40', w / 2, 80, 84, '#ff4a4a'); }), toneMapped: false }), 0, 0, 0.0515); for (const s of [-1, 1]) innen(kugel(0.035, phys({ color: '#d8453b', roughness: 0.3 }), s * 0.08, 0.085, 0)); G = alt;
    // Preisschild aus Pappe, auf „zehn“ klatscht der Aufkleber drauf
    D.schild = new THREE.Group(); G.add(D.schild); const a2 = G; G = D.schild;
    kiste(0.56, 0.4, 0.014, std('#c99a62', { roughness: 0.95 }), 0, 0, 0, 0, 0.004);
    flaeche(0.55, 0.39, tafelBild(550, 390, (g, w, h) => { g.fillStyle = '#d9ab72'; g.fillRect(0, 0, w, h); rausch(g, w, h, 700, () => 'rgba(120,75,30,0.16)', 4); text(g, 'PAPA AM TELEFON', w / 2, 82, 54, '#2d2a3e'); text(g, '5 €', w / 2, 290, 190, '#2d2a3e'); }), 0, 0, 0.009);
    D.kleber = flaeche(0.36, 0.23, tafelBild(360, 230, (g, w, h) => { g.fillStyle = '#e23d4d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); text(g, '10 €', w / 2, 168, 150, '#fff'); }), 0, -0.045, 0.014); G = a2;
  });
  // ---- Schreibtisch von oben: Entschuldigung unterschreiben, Scheine stapeln
  ort(szene, 'tisch', () => {
    kiste(3, 0.08, 2.2, leinwand(dielen('#a5703f', '#7c5028', [2, 2])), 0, 0.71, 0, 0, 0.02);
    innen(flaeche(8, 8, std('#4a3a30'), 0, 0, 0, -Math.PI / 2));
    D.blatt = flaeche(0.3, 0.42, feld(unterTex, '#a2a2a2'), 0, 0.753, 0, -Math.PI / 2);
    D.stoss = [1, 2, 3].map((i) => flaeche(0.3, 0.42, feld(fertigTex, '#a2a2a2'), -0.42 + i * 0.012, 0.751 + i * 0.001, -0.02 * i, -Math.PI / 2)); D.stoss.forEach((m, i) => { m.rotation.z = 0.14 + i * 0.06; });
    zyl(0.045, 0.04, 0.11, phys({ color: '#3aa6d8', roughness: 0.3 }), 0.34, 0.805, -0.2); for (let i = 0; i < 4; i++) { const p2 = zyl(0.006, 0.006, 0.19, ['#ffd23f', '#e23d4d', '#2f9e6a', '#7b4fd6'][i], 0.325 + i * 0.011, 0.89, -0.2, 8); p2.rotation.z = -0.2 + i * 0.13; }
    kiste(0.075, 0.03, 0.045, phys({ color: '#ff8aa0' }), 0.24, 0.766, 0.12, 0.4, 0.008);
    const seite = new THREE.MeshStandardMaterial({ map: tex(16, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = '#c9d2ce'; g.fillRect(0, y, w, 5); g.fillStyle = '#74847d'; g.fillRect(0, y + 5, w, 3); } }), roughness: 0.8 }), oben = feld(scheinTex, '#c4c4c4');
    D.stapel = [-0.19, 0, 0.19].map((x, i) => netz(new THREE.BoxGeometry(0.15, 1, 0.08), [seite, seite, oben, oben, seite, seite], x, 0.75, 0.02 - (i % 2) * 0.03, 0, (i - 1) * 0.12));
    flaeche(8, 4, std('#7fa6cf'), 0, 2, -2.2);
    D.flieg = Array.from({ length: 10 }, () => flaeche(0.15, 0.08, feld(scheinTex), 0, -5, 0));
  });
  // ---- Klassenzimmer: Tafel mit 30 Zetteln, Tische, leere Stühle
  ort(szene, 'klasse', () => {
    flaeche(8, 8, leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#b9b4a6'; g.fillRect(0, 0, w, h); rausch(g, w, h, 1800, () => 'rgba(90,85,75,0.25)', 2); }, [6, 6])), 0, 0, 0, -Math.PI / 2);
    flaeche(8, 2.9, std('#efe6cf'), 0, 1.45, -3.1); for (const s of [-1, 1]) flaeche(8, 2.9, std(s < 0 ? '#e6dcc3' : '#efe6cf'), s * 3, 1.45, 0, 0, -s * Math.PI / 2); innen(flaeche(8, 8, std('#f7f4ea'), 0, 2.9, 0, Math.PI / 2));
    innen(kiste(3.5, 1.42, 0.06, holz('#8a5a32'), 0, 1.72, -3.05, 0, 0.02));
    D.tafelZ = { mathe: false }; D.tafelTex = tex(1020, 400, (g, w, h) => { g.fillStyle = '#2c5a46'; g.fillRect(0, 0, w, h); rausch(g, w, h, 700, () => 'rgba(255,255,255,0.05)', 9); if (D.tafelZ?.mathe) { text(g, 'HEUTE:', w / 2, 84, 58, '#cfe6d8', 700); text(g, 'MATHE-', w / 2, 204, 122, '#ffffff'); text(g, 'ARBEIT', w / 2, 316, 122, '#ffffff'); g.strokeStyle = '#ffd23f'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, 346); g.quadraticCurveTo(500, 364, 720, 340); g.stroke(); } });
    D.tafel = flaeche(3.4, 1.33, leinwand(D.tafelTex), 0, 1.72, -3.01);
    D.zettel30 = Array.from({ length: 30 }, (_, i) => { const m = flaeche(0.27, 0.37, feld(fertigTex), -1.485 + (i % 10) * 0.33, 2.13 - Math.floor(i / 10) * 0.41, -2.99 + (i % 2) * 0.004); m.rotation.z = Math.sin(i * 5.3) * 0.07; return m; });
    D.zwei = [-1, 1].map((s) => { const m = flaeche(0.24, 0.337, feld(ringTex), s * 0.135, 1.1, -1.98); m.rotation.z = -s * 0.07; return m; });
    for (const z of [-1.6, 0.2, 2]) { innen(kiste(0.05, 1.3, 1.2, '#ffffff', -2.98, 1.65, z)); innen(netz(new THREE.PlaneGeometry(1.06, 1.16), new THREE.MeshBasicMaterial({ color: '#cfeaff', toneMapped: false }), -2.95, 1.65, z, 0, Math.PI / 2, 0, false)); }
    for (const x of [-1.15, 0, 1.15]) for (const z of [-0.9, 0.35, 1.6]) {
      kiste(0.95, 0.04, 0.55, holz('#dcb27c'), x, 0.74, z, 0, 0.012); for (const dx of [-0.42, 0.42]) for (const dz of [-0.22, 0.22]) zyl(0.016, 0.016, 0.72, STAHL, x + dx, 0.36, z + dz, 10);
      kiste(0.42, 0.03, 0.4, holz('#c98f52'), x, 0.45, z + 0.55, 0, 0.012); kiste(0.42, 0.24, 0.025, holz('#c98f52'), x, 0.8, z + 0.76, 0, 0.012); for (const dx of [-0.18, 0.18]) { zyl(0.012, 0.012, 0.45, STAHL, x + dx, 0.225, z + 0.39, 8); zyl(0.012, 0.012, 0.92, STAHL, x + dx, 0.46, z + 0.74, 8); }
    }
    const mathe = (note) => tex(400, 560, (g, w, h) => { g.fillStyle = '#fdfcf7'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4e2f2'; for (let i = 0; i < 24; i++) { g.fillRect(0, i * 24, w, 1.5); g.fillRect(i * 24, 0, 1.5, h); } text(g, 'MATHEARBEIT', w / 2, 62, 42, '#2d2a3e'); g.textAlign = 'left'; ['1)  3x + 7 = 25', '2)  a² + b² = ?', '3)  √144 + x', '4)  12 · 17 ='].forEach((z, i) => { g.font = `700 32px ${SCHRIFT}`; g.fillStyle = '#3a3f58'; g.textAlign = 'left'; g.fillText(z, 40, 140 + i * 96); });
      if (note) { g.strokeStyle = '#e02a3a'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(300, 118 + i * 96); g.lineTo(350, 158 + i * 96); g.moveTo(350, 118 + i * 96); g.lineTo(300, 158 + i * 96); g.stroke(); } g.save(); g.translate(205, 340); g.rotate(-0.12); g.lineWidth = 16; g.fillStyle = 'rgba(253,252,247,0.86)'; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.stroke(); text(g, '6', 0, 96, 270, '#e02a3a'); g.restore(); } });
    D.mathe = [mathe(false), mathe(true)]; D.matheBlatt = flaeche(0.3, 0.42, feld(D.mathe[0], '#a2a2a2'), 0, 0.764, 1.62, -Math.PI / 2);
  });
  // ---- Schreibwarenladen: Regal voller Stifte, Kassentisch davor
  ort(szene, 'laden', () => {
    flaeche(7, 6, std('#cfc6b4'), 0, 0, 0, -Math.PI / 2); flaeche(7, 3, std('#f3d9a4'), 0, 1.5, -1.75);
    innen(kiste(3.4, 2.2, 0.05, holz('#8a5a32'), 0, 1.1, -1.7)); for (let r = 0; r < 5; r++) innen(kiste(3.4, 0.04, 0.36, holz('#b57a45'), 0, 0.42 + r * 0.42, -1.5));
    const F = ['#e23d4d', '#2f6fd0', '#ffd23f', '#2f9e6a', '#7b4fd6', '#ff7a1a', '#ff8ab4'];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = -1.5 + i * 0.375, y = 0.44 + r * 0.42, f = F[(i + r * 3) % 7]; zyl(0.055, 0.05, 0.12, i % 2 ? '#ffffff' : '#2d2a3e', x, y + 0.06, -1.48, 14); for (let s = 0; s < 4; s++) { const st = zyl(0.009, 0.009, 0.22, f, x - 0.025 + s * 0.017, y + 0.15, -1.48 + (s % 2) * 0.02, 7); st.rotation.z = -0.22 + s * 0.15; } }
    innen(flaeche(2.6, 0.42, tafelBild(1040, 168, (g, w, h) => { g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, w, h); text(g, 'SCHREIBWAREN', w / 2, 122, 112, '#fff'); }), 0, 2.45, -1.46));
    kiste(3.2, 0.06, 0.5, holz('#dcb27c'), 0, 0.92, 0.42, 0, 0.015); kiste(3.1, 0.9, 0.42, std('#e9e1cf'), 0, 0.45, 0.42);
    kiste(0.36, 0.2, 0.3, phys({ color: '#3a3f4d', roughness: 0.4 }), 0.85, 1.05, 0.4, -0.3, 0.03); innen(flaeche(0.24, 0.1, new THREE.MeshBasicMaterial({ map: tex(240, 100, (g, w, h) => { g.fillStyle = '#0d1a12'; g.fillRect(0, 0, w, h); text(g, '1,99 €', w / 2, 74, 62, '#5dff9a'); }), toneMapped: false }), 0.79, 1.08, 0.557, -0.1, -0.3));
  });
  // ---- Küche
  ort(szene, 'kueche', () => {
    flaeche(6, 6, leinwand(tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e3d6' : '#c7b89c'; g.fillRect(i * 64, j * 64, 64, 64); } }, [3, 3])), 0, 0, 0, -Math.PI / 2);
    flaeche(6, 2.7, std('#f6e7cf'), 0, 1.35, -2.1); for (const s of [-1, 1]) flaeche(6, 2.7, std('#efdcbd'), s * 2.4, 1.35, 0, 0, -s * Math.PI / 2); innen(flaeche(6, 6, std('#fbf6ea'), 0, 2.7, 0, Math.PI / 2));
    kiste(3.4, 0.86, 0.6, phys({ color: '#3f9c94', roughness: 0.45 }), 0.6, 0.43, -1.78, 0, 0.02); kiste(3.44, 0.05, 0.64, holz('#d9b07a'), 0.6, 0.885, -1.77, 0, 0.012); for (let i = 0; i < 4; i++) { kiste(0.76, 0.66, 0.02, phys({ color: '#4fb0a7', roughness: 0.4 }), -0.66 + i * 0.84, 0.42, -1.475, 0, 0.02); kiste(0.2, 0.02, 0.03, STAHL, -0.66 + i * 0.84, 0.68, -1.455); }
    innen(kiste(1.5, 1.05, 0.05, '#ffffff', 0.75, 1.72, -2.07)); innen(flaeche(1.38, 0.93, new THREE.MeshBasicMaterial({ map: tex(276, 186, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#9fd4f5'); v.addColorStop(1, '#fdf0cf'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb56a'; g.beginPath(); g.ellipse(80, 200, 140, 60, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(134, 0, 8, h); }), toneMapped: false }), 0.75, 1.72, -2.03));
    kiste(0.72, 1.85, 0.66, phys({ color: '#f1f3f5', roughness: 0.3, clearcoat: 0.6 }), -1.75, 0.925, -1.72, 0, 0.05); kiste(0.03, 0.5, 0.04, STAHL, -1.48, 1.25, -1.37); [['#e23d4d', -1.9, 1.5], ['#ffd23f', -1.7, 1.38], ['#3aa6d8', -1.85, 1.3]].forEach(([f, x, y]) => kiste(0.06, 0.06, 0.012, f, x, y, -1.385));
    zyl(0.1, 0.09, 0.17, phys({ color: '#d8453b', roughness: 0.3, clearcoat: 0.7 }), 1.45, 0.995, -1.75); kugel(0.02, '#2d2a3e', 1.45, 1.1, -1.75); // Kanne
    zyl(0.16, 0.1, 0.09, '#fff', 0.55, 0.95, -1.7); [['#e23d4d', 0.5], ['#8ac24a', 0.6], ['#ff9a3a', 0.55]].forEach(([f, x], i) => kugel(0.055, f, x, 1.0 + (i === 2 ? 0.045 : 0), -1.7));
    innen(netz(new THREE.ConeGeometry(0.24, 0.2, 28, 1, true), std('#e0803a', { side: THREE.DoubleSide }), 0, 2.2, -0.7)); innen(kugel(0.07, LAMPE, 0, 2.12, -0.7)); innen(zyl(0.008, 0.008, 0.4, '#333', 0, 2.5, -0.7, 8));
    D.klingel = handy3d(anrufBild('KIND NR. 23', 'KRANK?', 'ruft an …')); D.klingel.position.set(0.9, 0.93, -1.55); D.klingel.scale.setScalar(1.5);
  });
  // ---- Sekretariat: Tür z +1,2, Tresen, Telefon, Bürostuhl mit dem Rücken zu dir
  ort(szene, 'sek', () => {
    flaeche(6, 10, std('#a9a79c'), 0, 0, 1.5, -Math.PI / 2);
    wandLoch(6, 2.8, [0, 0, 1.0, 2.1], 1.2, std('#dfe6df')); for (const s of [-1, 1]) innen(kiste(0.08, 2.15, 0.14, '#5b7f74', s * 0.54, 1.07, 1.2)); innen(kiste(1.16, 0.08, 0.14, '#5b7f74', 0, 2.14, 1.2));
    D.tuer = tuerblatt(1.0, 2.08, '#6d9a8c'); D.tuer.position.set(-0.5, 0, 1.22);
    { const alt = G; G = D.tuer; flaeche(0.66, 0.17, tafelBild(660, 170, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2d2a3e'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); text(g, 'SEKRETARIAT', w / 2, 114, 84, '#2d2a3e'); }), 0.5, 1.6, 0.045); G = alt; }
    innen(flaeche(0.5, 0.7, tafelBild(250, 350, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); text(g, 'BITTE', 125, 120, 62, '#2d2a3e'); text(g, 'LEISE', 125, 200, 62, '#2d2a3e'); }), 1.15, 1.6, 1.26));
    flaeche(6, 2.8, std('#e9e4d4'), 0, 1.4, -2.7); for (const s of [-1, 1]) flaeche(10, 2.8, std('#e2dccb'), s * 2.6, 1.4, 1.5, 0, -s * Math.PI / 2); innen(flaeche(6, 10, std('#f7f4ea'), 0, 2.8, 1.5, Math.PI / 2));
    for (const z of [-1.2, 2.6]) for (const x of [-0.8, 0.8]) innen(netz(new THREE.BoxGeometry(0.22, 0.03, 1.2), LAMPE, x, 2.78, z, 0, 0, 0, false));
    // Aktenregal
    innen(kiste(3.4, 2.1, 0.06, holz('#a98058'), 0, 1.05, -2.64)); for (let r = 0; r < 5; r++) innen(kiste(3.4, 0.035, 0.34, holz('#c39a6c'), 0, 0.3 + r * 0.45, -2.48));
    const F = ['#d8453b', '#2f6fd0', '#2f9e6a', '#7a7f8c', '#e0803a', '#3a3f4d']; for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { if ((i * 7 + r * 5) % 11 === 0) continue; const o = kiste(0.095, 0.33, 0.26, F[(i * 5 + r * 7) % 6], -1.6 + i * 0.128, 0.485 + r * 0.45, -2.46, 0, 0.006); innen(o); innen(kiste(0.055, 0.1, 0.004, '#fff', -1.6 + i * 0.128, 0.53 + r * 0.45, -2.328, 0, 0.001)); }
    // Tresen und Telefon
    kiste(3.2, 1.0, 0.4, std('#cdb58f'), 0, 0.5, -0.3, 0, 0.02); kiste(3.3, 0.05, 0.52, holz('#8a5a32'), 0, 1.025, -0.3, 0, 0.015);
    kiste(0.24, 0.14, 0.18, phys({ color: '#2f9e6a', roughness: 0.4 }), -0.75, 1.12, -0.3, 0.3, 0.02); // Ablage
    D.tel = new THREE.Group(); D.tel.position.set(0.42, 1.05, -0.26); { const alt = G; alt.add(D.tel); G = D.tel;
      const sch = phys({ color: '#d8352b', roughness: 0.35, clearcoat: 0.6 }); const fuss = kiste(0.25, 0.05, 0.21, sch, 0, 0.03, 0, 0, 0.02); fuss.rotation.x = 0.16; for (let i = 0; i < 12; i++) { const t3 = kiste(0.022, 0.012, 0.018, '#d9d2c4', 0.03 + (i % 3) * 0.032, 0.062 - Math.floor(i / 3) * 0.0045, -0.05 + Math.floor(i / 3) * 0.032, 0, 0.004); t3.rotation.x = 0.16; }
      D.lampe = innen(kiste(0.05, 0.012, 0.018, new THREE.MeshStandardMaterial({ color: '#8a8478', emissive: '#fff0c0', emissiveIntensity: 0 }), 0.062, 0.075, -0.083, 0, 0.004));
      D.hoerer = new THREE.Group(); D.tel.add(D.hoerer); G = D.hoerer; const griff = kiste(0.05, 0.035, 0.23, sch, 0, 0.02, 0, 0, 0.016); griff.position.y = 0.03; for (const z of [-0.095, 0.095]) kiste(0.062, 0.045, 0.055, sch, 0, 0.008, z, 0, 0.018); G = alt; }
    // Bürostuhl: Lehne verdeckt die Person
    D.stuhl = new THREE.Group(); D.stuhl.position.set(-0.12, 0, -1.2); { const alt = G; alt.add(D.stuhl); G = D.stuhl; const leder = phys({ color: '#2f5f8a', roughness: 0.45, clearcoat: 0.5 });
      kiste(0.92, 1.12, 0.13, leder, 0, 1.12, 0.26, 0, 0.06); for (let i = 0; i < 3; i++) kiste(0.8, 0.3, 0.04, leder, 0, 0.78 + i * 0.34, 0.33, 0, 0.02); kiste(0.74, 0.12, 0.6, leder, 0, 0.52, 0, 0, 0.05); zyl(0.035, 0.035, 0.45, STAHL, 0, 0.27, 0); for (const s of [-1, 1]) kiste(0.07, 0.05, 0.4, '#15161b', s * 0.45, 0.82, 0.02, 0, 0.02); G = alt; }
    zyl(0.16, 0.12, 0.26, '#c8643a', 1.55, 0.13, -1.9); for (let i = 0; i < 9; i++) { const b = kugel(0.13, '#3f8f45', 1.55 + Math.cos(i * 2.3) * 0.14, 0.55 + i * 0.075, -1.9 + Math.sin(i * 2.3) * 0.12); b.scale.set(0.8, 1.25, 0.5); }
    uhr(1.55, 2.15, -2.3, 0, 0.19);
  });
  // ---- Hausarrest: Blick durch die Zimmertür, Freunde am Fenster, Tür fällt zu
  ort(szene, 'arrest', () => {
    flaeche(6, 4.5, leinwand(dielen('#b98d62', '#8a6440', [3, 2])), 0, 0, -1.6, -Math.PI / 2); flaeche(6, 3, std('#c08a56'), 0, 0.001, 1.6, -Math.PI / 2);
    wandLoch(6, 2.7, [0, 0, 1.0, 2.1], 0, std('#ecd9b4')); for (const s of [-1, 1]) innen(kiste(0.08, 2.15, 0.14, '#fbf6ea', s * 0.54, 1.07, 0)); innen(kiste(1.16, 0.08, 0.14, '#fbf6ea', 0, 2.14, 0));
    wandLoch(6, 2.7, [0, 1.05, 1.5, 1.15], -3.4, std('#8a97b8')); innen(kiste(0.05, 1.15, 0.05, '#fff', 0, 1.62, -3.38)); innen(kiste(1.6, 0.06, 0.2, '#fff', 0, 1.04, -3.33)); for (const y of [1.05, 2.2]) innen(kiste(1.6, 0.06, 0.08, '#fff', 0, y, -3.36));
    flaeche(8, 5, new THREE.MeshBasicMaterial({ color: '#a9d8f5', toneMapped: false }), 0, 1.5, -5.6);
    for (const s of [-1, 1]) flaeche(3.4, 2.7, std('#7d8bb0'), s * 2.2, 1.35, -1.7, 0, -s * Math.PI / 2);
    kiste(1.8, 0.3, 0.9, holz('#8a5a32'), 0, 0.17, -2.0, 0, 0.03); kiste(1.74, 0.26, 0.86, std('#d8453b', { roughness: 0.95 }), 0, 0.44, -2.0, 0, 0.09);
    D.arrTuer = tuerblatt(1.0, 2.08, '#a9683a'); D.arrTuer.position.set(-0.5, 0, 0.03);
    { const alt = G; G = D.arrTuer; const s = flaeche(0.7, 0.315, tafelBild(800, 360, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2a3e'; for (let x = -40; x < w; x += 80) { for (const y of [0, h - 44]) { g.beginPath(); g.moveTo(x, y + 44); g.lineTo(x + 40, y); g.lineTo(x + 80, y); g.lineTo(x + 40, y + 44); g.fill(); } } text(g, 'HAUSARREST', w / 2, 222, 116, '#2d2a3e'); }), 0.5, 1.52, 0.05); s.rotation.z = -0.05; G = alt; }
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
  const hemi = new THREE.HemisphereLight('#fff8ec', '#8a7460', 1.35); szene.add(hemi);
  const sonne = new THREE.DirectionalLight('#fff0d8', 1.9); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); sonne.shadow.bias = -0.0005; sonne.shadow.radius = 3;
  szene.add(sonne, sonne.target);
  baueOrte(szene); G = szene;
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e8e0d4'); gr.addColorStop(0.55, '#8a7c70'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture; szene.environmentIntensity = 0.7;

  // Figuren
  const kumpel = figur(1.72), lehrer = figur(1.8), mutter = figur(1.68);
  const SCHLANGE = Array.from({ length: 24 }, (_, i) => V([-0.62, 0.62, 0.02, -0.9, 0.95][i % 5] + Math.sin(i * 3.7) * 0.07, 0, -0.95 - Math.floor(i / 5) * 1.25 - [0, 0.12, 0.62, 0.7, 0.78][i % 5]));
  const kinder = SCHLANGE.map((_, i) => figur(1.56 + (i * 7 % 5) * 0.035));
  const freunde = [figur(1.6), figur(1.66), figur(1.6)];
  // flache Bilder im Kameraraum (Arme, Controller, Decke) bzw. zur Kamera gedreht (Hände, Schnurrbart)
  const ARM = { x: -90, y: -140, w: 180, h: 580 };
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.castShadow = false; return m; };
  const arm = vorKam(figur(0.5, ARM)), contr = vorKam(figur(0.5, { x: -420, y: -120, w: 840, h: 560 }));
  const hand = figur(0.5, ARM); hand.castShadow = false; hand.material.depthTest = false; hand.renderOrder = 10;
  const bart = figur(0.77 * 2, { x: -70, y: -40, w: 140, h: 80 });
  G = cam; const zudeck = kiste(0.62, 0.7, 0.03, D.deckMat, 0, -1, -0.42, 0, 0.015); zudeck.castShadow = false; G = szene;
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
  const nah = (ab, set, p, a, o = {}) => { const { d = 1.0, h = 1.5, lo = 0, fov = 42, zu = 1.1, ...rest } = o; const um = (dd) => plus(p, Math.sin(a) * dd, h + 0.03, Math.cos(a) * dd); const b = plus(p, 0, h - lo, 0); return E(ab, set, um(d * zu), um(d), b, b, fov, { fok: plus(p, 0, h, 0), ...rest }); };
  const halb = (ab, set, p, a, o = {}) => nah(ab, set, p, a, { d: 1.55, h: 1.2, fov: 50, ...o });
  const det = (ab, set, z, v, o = {}) => { const { fov = 38, ...rest } = o; return E(ab, set, z.clone().add(v.clone().multiplyScalar(1.14)), z.clone().add(v), z, z, fov, rest); };

  const KF = P('flur', 0, 0, 0), KZ = P('zimmer', 0.35, 0, -1.95), KL = P('laden', 0, 0, -0.35), KK = P('kueche', 0.42, 0, -0.35), KA = P('arrest', 0, -0.42, -2.3);
  const LE = P('klasse', 0, 0, -2.2), MU = P('kueche', -0.72, 0, -1.2), MS = P('sek', -0.12, -0.24, -1.12);
  const BODEN = P('flur', 0.1, 0.012, 0.55), TI = P('tisch', 0, 0.75, 0), UN = P('tisch', 0.0, 0.755, 0.125), ZW = P('klasse', 0, 1.12, -1.98), BL = P('klasse', 0, 0.76, 1.62), TE = P('sek', 0.42, 1.09, -0.26), SI = P('klasse', 1.15, 0.47, 2.13), STU = P('sek', -0.12, 0, -1.2);
  const T1 = ['k_tel', 'k_tel_red'];
  const TOT = [P('flur', 0.42, 1.98, 2.55), P('flur', 0.3, 1.86, 2.1), P('flur', 0, 1.2, -0.6), P('flur', 0, 1.24, -0.7), 50];
  const REIHE = [P('flur', -0.3, 2.1, 1.25), P('flur', -0.15, 1.98, 0.8), P('flur', 0, 1.0, -2.6), P('flur', 0, 1.05, -2.6), 52];
  const BETT = [P('zimmer', -0.05, 1.12, 1.75), P('zimmer', 0, 1.12, 1.5), P('zimmer', 0.3, 0.98, -2), P('zimmer', 0.33, 1.05, -2), 52];

  const EIN = [
    E(0, 'flur', ...TOT, { wisch: 0, k: [T1, KF], kinder: 'n' }),
    E(W(0, 'Kinder'), 'flur', ...REIHE, { kinder: 'n' }),
    nah(S(1), 'flur', KF, 0.12, { k: [T1, KF], kinder: 'n', d: 1.05 }),
    nah(W(1, 'siebzehn'), 'flur', KF, -0.1, { k: [T1, KF], kinder: 'n', d: 0.78, h: 1.44 }),
    det(S(2), 'flur', P('flur', 1.43, 1.72, -0.85), V(-1.2, 0.0, 0.3)),
    halb(S(3), 'flur', KF, 0.55, { k: [T1, KF], reden: 1 }),
    nah(S(4), 'flur', KF, 0.2, { k: [T1, KF], reden: 1, kinder: 'n' }),
    nah(W(4, 'krank'), 'flur', KF, -0.15, { k: [T1, KF], reden: 1, kinder: 'n', d: 0.85, lo: 0.2, fov: 50 }),
    E(S(5), 'zimmer', ...BETT, { k: [['k_zeigt'], KZ], contr: 1 }),
    nah(W(5, 'du'), 'zimmer', KZ, -0.1, { k: [['k_zeigt'], KZ], h: 1.38, d: 1.25, contr: 1, contrTief: 1 }),
    nah(S(6), 'flur', KF, 0.1, { k: [T1, KF], reden: 1, kinder: 'n', d: 1.15 }),
    nah(W(6, 'drei'), 'flur', KF, 0, { k: [['k_tel_oh'], KF], kinder: 'n', d: 1.0, lo: 0.2, fov: 50, dunkel: 0.55 }),
    E(S(7), 'flur', P('flur', 0.55, 0.95, 1.75), P('flur', 0.42, 0.6, 1.5), plus(BODEN, 0, 0.75, 0), plus(BODEN, 0, 0.08, 0), 44, { k: [['k_ohne'], KF], kinder: 'oh', nm: 'fall', dunkel: 0.6 }),
    det(W(7, 'nie'), 'flur', plus(BODEN, 0, 0, 0.06), V(0.05, 0.42, 0.24), { nm: 'fall', dunkel: 0.5, fov: 46 }),
    nah(S(8), 'flur', KF, 0, { k: [['k_tel_oh'], KF], kinder: 'n', d: 0.85, lo: 0.2, fov: 52, dunkel: 0.5 }),

    halb(S(9), 'flur', KF, -0.3, { k: [['k_hart'], KF], kinder: 'n' }),
    det(W(9, 'Du'), 'zimmer', P('zimmer', -1.12, 0.64, 0.42), V(0.14, 0.14, 0.78), { nm: 'wecker' }),
    E(W(9, 'schwänzen'), 'zimmer', ...BETT, { nm: 'decke', k: [['k_zeigt'], KZ] }),
    halb(W(9, 'zahlst'), 'flur', KF, 0.1, { k: [['k_nimmt'], KF], arm: 'schein', d: 1.35, kinder: 'n' }),

    halb(S(10), 'flur', KF, 0.45, { k: [T1, KF], reden: 1 }),
    nah(W(10, 'Telefon'), 'flur', KF, 0.1, { k: [T1, KF], reden: 1, kinder: 'n' }),
    nah(W(10, 'Vater'), 'flur', KF, -0.12, { k: [['k_tel_rutsch'], KF], kinder: 'n', d: 0.82, h: 1.42 }),
    E(W(10, 'unterschreibt'), 'tisch', P('tisch', 0.12, 1.5, 0.52), P('tisch', 0.06, 1.38, 0.42), plus(TI, 0, 0, 0.03), plus(TI, 0, 0, 0.05), 40, { hand: 'hand_blau', nm: 'unter' }),
    det(W(10, 'Entschuldigung'), 'tisch', UN, V(-0.03, 0.34, 0.14), { hand: 'hand_blau', nm: 'unter', fov: 42 }),
    E(S(11), 'flur', P('flur', 0.5, 2.05, 0.75), P('flur', 0.35, 1.95, 0.35), P('flur', 0, 1.2, -3), P('flur', 0, 1.25, -3), 56, { kinder: 'geld' }),
    nah(W(11, 'machen'), 'flur', SCHLANGE[2], 0.1, { kinder: 'geld', h: 1.4, d: 1.25, fov: 52 }),
    E(S(12), 'tisch', P('tisch', 0.3, 1.25, 0.72), P('tisch', 0.22, 1.12, 0.6), plus(TI, 0, 0.05, 0), plus(TI, 0, 0.09, 0), 40, { nm: 'geld' }),
    det(W(12, 'am'), 'tisch', plus(TI, 0, 0.1, 0), V(-0.25, 0.14, 0.42), { nm: 'geld', fov: 44 }),

    nah(S(13), 'klasse', LE, 0.15, { lehrer: 1, h: 1.55, d: 1.15, reden: 1 }),
    E(W(13, 'Dreißig'), 'klasse', P('klasse', -1.7, 1.75, -1.0), P('klasse', 0.9, 1.75, -1.0), P('klasse', -1.1, 1.72, -3), P('klasse', 0.9, 1.72, -3), 50, { nm: 'tafel' }),
    det(W(13, 'eine'), 'klasse', ZW, V(0.02, 0.06, 0.95), { lehrer: 1, nm: 'zwei', fov: 46 }),
    halb(S(14), 'laden', KL, 0.15, { k: [['k_stifte'], KL], d: 2.2, h: 1.36 }),
    nah(W(14, 'zweiten'), 'laden', KL, -0.22, { k: [['k_stifte'], KL], h: 1.42, d: 1.62, fov: 50 }),

    det(S(15), 'tisch', plus(TI, 0, 0, 0.13), V(0.04, 0.62, 0.3), { nm: 'rot', fov: 44 }),
    halb(W(15, 'Unterschriften'), 'tisch', TI, 0, { nm: 'rot', d: 0.4, h: 0.62, lo: 0.55, fov: 46, hand: 'hand_blau' }),
    nah(W(15, 'vierzehn'), 'laden', KL, -0.08, { k: [['k_stifte_oh'], KL], h: 1.5, d: 0.9, lo: 0.22, fov: 52 }),
    halb(S(16), 'flur', KF, -0.25, { k: [['k_hart'], KF], kinder: 'n', d: 1.4, h: 1.25 }),
    nah(W(16, 'drei'), 'flur', KF, 0.05, { k: [['k_tel_oh'], KF], kinder: 'n', d: 0.95, lo: 0.2, fov: 50, dunkel: 0.55 }),

    halb(S(17), 'kueche', KK, 0.2, { k: [['k_drei'], KK], arm: 'tipp', d: 1.35, h: 1.32 }),
    halb(S(18), 'kueche', MU, 0.12, { mutter: 'mutter', d: 1.5, h: 1.22 }),
    E(W(18, 'erzählt'), 'kueche', P('kueche', -0.2, 1.5, 2.3), P('kueche', -0.18, 1.48, 2.0), P('kueche', -0.2, 1.1, -0.8), P('kueche', -0.2, 1.14, -0.8), 48, { mutter: 'mutter', k: [['k_drei'], P('kueche', 0.2, 0, -0.55)] }),
    nah(W(18, 'neuen'), 'kueche', MU, -0.1, { mutter: 'mutter', d: 1.0, h: 1.42 }),
    nah(S(19), 'kueche', KK, 0.15, { k: [['k_drei'], KK], d: 1.0, h: 1.42 }),
    nah(W(19, 'nicht'), 'kueche', KK, -0.2, { k: [['k_drei'], KK], d: 0.72, h: 1.42 }),
    det(S(20), 'kueche', P('kueche', 0.9, 0.93, -1.55), V(-0.05, 0.4, 0.34), { nm: 'klingel', fov: 42 }),
    halb(W(20, 'machen'), 'kueche', KK, 0.1, { k: [['k_drei'], KK], d: 1.4 }),
    nah(W(20, 'Arbeit'), 'kueche', KK, -0.1, { k: [['k_drei'], KK], d: 0.95, h: 1.45, lo: 0.1 }),

    E(S(21), 'klasse', P('klasse', 0.2, 1.62, 1.0), P('klasse', 0.1, 1.65, 0.5), P('klasse', 0, 1.6, -3), P('klasse', 0, 1.62, -3), 54, { nm: 'mathe' }),
    halb(W(21, 'will'), 'zimmer', KZ, -0.1, { k: [['k_schild'], KZ], d: 1.75, h: 1.25, schild: 1 }),
    det(W(21, 'zehn'), 'zimmer', plus(KZ, 0, 1.0, 0.3), V(0.03, 0.05, 1.12), { k: [['k_schild'], KZ], schild: 1, fov: 46 }),
    nah(S(22), 'zimmer', KZ, 0.1, { k: [['k_schild'], KZ], schild: 1, d: 1.1, h: 1.42 }),
    E(W(22, 'und'), 'klasse', P('klasse', 0.1, 1.4, 2.3), P('klasse', 0.05, 1.32, 2.15), plus(BL, 0, 0, -0.12), plus(BL, 0, 0, -0.05), 46, { hand: 'arm_stift', nm: 'schreib' }),
    det(W(22, 'Sechs'), 'klasse', BL, V(0.02, 0.5, 0.2), { nm: 'sechs', fov: 44 }),

    E(S(23), 'sek', P('sek', 0.5, 1.6, 4.4), P('sek', 0.3, 1.58, 3.5), P('sek', 0, 1.3, 1.2), P('sek', 0, 1.35, 1.2), 50, { nm: 'gang' }),
    det(W(23, 'Sekretariat'), 'sek', P('sek', 0, 1.58, 1.28), V(0.1, 0.0, 1.35), { nm: 'gang', fov: 44 }),
    E(W(23, 'und'), 'sek', P('sek', 0.05, 1.55, 2.6), P('sek', 0.02, 1.55, 1.5), P('sek', 0, 1.3, -0.5), P('sek', 0, 1.25, -1), 54, { nm: 'auf' }),
    E(W(23, 'petzen'), 'sek', P('sek', 0.1, 1.62, 1.25), P('sek', 0.05, 1.6, 0.95), P('sek', -0.05, 1.15, -1.1), P('sek', -0.05, 1.18, -1.1), 52, { nm: 'drin', arm: 'zeig' }),
    det(S(24), 'sek', TE, V(-0.1, 0.28, 0.5), { nm: 'drin' }),
    nah(W(24, 'an'), 'flur', KF, 0.15, { k: [T1, KF], kinder: 'n', d: 0.9 }),
    E(S(25), 'sek', P('sek', 0.65, 1.38, 0.62), P('sek', 0.5, 1.3, 0.42), plus(TE, 0, -0.04, 0), plus(TE, 0, -0.06, 0), 52, { nm: 'drin', dunkel: 0.6 }),
    E(S(26), 'sek', P('sek', 0.1, 1.65, 1.15), P('sek', 0.1, 1.6, 0.85), P('sek', 0.05, 1.15, -1.1), P('sek', 0.05, 1.18, -1.1), 54, { nm: 'drin', dunkel: 0.75 }),
    det(W(26, 'geht'), 'sek', plus(TE, 0, 0.0, 0), V(0.02, 0.42, 0.5), { nm: 'heb', hand: 'hand_sek', fov: 48 }),
    nah(S(27), 'flur', KF, 0.1, { k: [T1, KF], reden: 1, kinder: 'n', d: 1.0, lo: 0.2, fov: 50 }),
    nah(W(27, 'krank'), 'sek', STU, 0.06, { nm: 'weg', d: 1.9, h: 1.3, lo: 0.15, fov: 50, dunkel: 0.6 }),
    nah(S(28), 'flur', KF, 0, { k: [['k_blass'], KF], kinder: 'n', d: 0.9, lo: 0.2, fov: 50, dunkel: 0.55 }),
    nah(W(28, 'auch'), 'sek', STU, 0, { nm: 'dreh', d: 1.75, h: 1.3, lo: 0.15, fov: 50, dunkel: 0.6 }),
    nah(S(29), 'sek', MS, 0.05, { nm: 'da', mutter: 'mutter_tel', h: 1.42, d: 1.3, lo: 0.15, fov: 50, zu: 1.2 }),
    nah(W(29, 'Mutter'), 'sek', MS, -0.05, { nm: 'da', mutter: 'mutter_tel', h: 1.44, d: 0.88, lo: 0.17, fov: 50 }),

    halb(S(30), 'flur', KF, 0.1, { k: [['k_ohne'], KF], kinder: 'oh', nm: 'fall2', d: 1.6, h: 1.05, fov: 54 }),
    E(W(30, 'dreißig'), 'flur', ...REIHE, { kinder: 'oh' }),
    E(W(30, 'und'), 'arrest', P('arrest', 0.1, 1.5, 2.15), P('arrest', 0.05, 1.48, 1.95), P('arrest', 0, 1.25, -1), P('arrest', 0, 1.28, -1), 50, { k: [['k_traurig'], KA], nm: 'arrest' }),
    E(S(31), 'arrest', P('arrest', 0.08, 1.5, 1.95), P('arrest', 0.04, 1.45, 1.75), P('arrest', 0, 1.38, 0), P('arrest', 0, 1.36, 0), 50, { nm: 'zu', wisch: 0 }),
    E(W(32, 'dem'), 'klasse', P('klasse', -0.05, 1.4, 1.95), P('klasse', 0.1, 1.32, 2.0), plus(SI, 0, 0.25, 0), plus(SI, 0, 0.15, 0), 52, { nm: 'leer' }),
    det(W(32, 'montags'), 'klasse', SI, V(-0.6, 0.42, 0.02), { nm: 'leer', fov: 46 }),
    E(W(32, 'krank'), 'flur', ...TOT, { k: [T1, KF], kinder: 'n' }),
  ].sort((a, b) => a.ab - b.ab);

  const T = { fall: S(7), fall2: S(30) + 0.05, zu: wt(30, 'Hausarrest') + 0.25, heb: wt(26, 'geht'), dreh: wt(28, 'auch'), zehn: wt(21, 'zehn'), auf: wt(23, 'und'), unter: [wt(10, 'unterschreibt'), SZ[10].ende - 0.15], dem: wt(32, 'dem') };
  const huepf = (q) => (q < 0.45 ? 1 - (q / 0.45) ** 2 : q < 0.75 ? 0.16 * (1 - ((q - 0.6) / 0.15) ** 2) : q < 0.95 ? 0.05 * (1 - ((q - 0.85) / 0.1) ** 2) : 0);
  // Bild zur Kamera gedreht, Punkt (px, py) der SVG-Einheiten sitzt auf ziel
  const haltAn = (m, ziel, px, py, gr, dreh = 0) => { m.quaternion.copy(cam.quaternion); m.rotateZ(dreh); m.scale.setScalar(gr); const k0 = 0.5 / FIG_EINHEITEN * gr; m.position.copy(ziel).sub(V(px * k0, -py * k0, 0).applyQuaternion(m.quaternion)); };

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
    if (naechste) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF, 0));
    // kurzer Ruck: Tür knallt, Telefon klingelt, Mutter erscheint
    for (const [b, st] of [[T.zu + 0.22, 0.03], [S(31), 0.025], [wt(29, 'Mutter'), 0.02], [T.zehn, 0.02]]) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * st * (1 - (t - b) / 0.3), Math.cos(t * 77) * st * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    const fokAbstand = cam.position.distanceTo(s.fok);
    bokeh.uniforms.focus.value = fokAbstand; bokeh.uniforms.aperture.value = fokAbstand < 0.7 ? 0.004 : 0.0016;
    const dunkel = s.dunkel ?? 1;
    hemi.intensity = 1.35 * dunkel; sonne.intensity = 1.9 * dunkel; LAMPE.emissiveIntensity = 1.5 * dunkel; szene.environmentIntensity = 0.7 * dunkel;
    const grau = (m) => m.material.color.set('#f2eee8').multiplyScalar(0.45 + 0.55 * dunkel);
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(1.6, 5.2, 3.2)); sonne.target.updateMatrixWorld();

    // Figuren: Kumpel (Mund auf/zu beim Reden), Lehrer, Mutter
    const auf = s.reden && Math.sin(t * 21) + Math.sin(t * 13.7) * 0.6 > -0.1;
    kumpel.visible = !!s.k;
    if (s.k) { const [namen, p] = s.k; zeigeFigur(kumpel, namen[auf && namen[1] ? 1 : 0], p, cam, { zeit: t }); grau(kumpel); if (namen[0] === 'k_drei' || namen[0] === 'k_blass') kumpel.position.x += Math.sin(t * 38) * 0.004; }
    lehrer.visible = !!s.lehrer;
    if (s.lehrer) { zeigeFigur(lehrer, auf ? 'lehrer_red' : 'lehrer', LE, cam, { zeit: t }); grau(lehrer); }
    mutter.visible = !!s.mutter;
    if (s.mutter) { zeigeFigur(mutter, s.mutter, s.mutter === 'mutter' ? MU : MS, cam, { zeit: t * 1.4 }); grau(mutter); }
    // Schlange der „Kinder“
    kinder.forEach((m, i) => { m.visible = !!s.kinder; if (!s.kinder) return; const nn = `m${(i * 3 + Math.floor(i / 5)) % 5 + 1}`; zeigeFigur(m, s.kinder === 'n' ? nn : `${nn}_${s.kinder}`, SCHLANGE[i], cam, { zeit: t + i * 0.8, wippen: s.kinder === 'geld' ? 0.04 : 0.006 }); grau(m); });
    freunde.forEach((m, i) => { m.visible = set === 'arrest'; if (m.visible) { zeigeFigur(m, ['m1_oh', 'm5_oh', 'm2'][i], P('arrest', -0.52 + i * 0.52, 0.1, -3.85), cam, { zeit: t + i, wippen: 0.05 }); grau(m); } });

    // Flur: Handy und Schnurrbart fallen
    const f1 = nm === 'fall' ? (t - T.fall) / 0.9 : nm === 'fall2' ? (t - T.fall2) / 0.75 : -1;
    D.fall.visible = f1 > -1 && nm.startsWith('fall');
    if (D.fall.visible) { const q = clamp(f1), y = huepf(q); D.fall.scale.setScalar(1.7); D.fall.position.set(0.1 + (1 - q) * 0.12, 0.022 + y * 1.3, 0.55); D.fall.rotation.set(-Math.PI / 2 + y * 2.4, y * 1.2, 0.25 + y * 2); }
    bart.visible = false;
    if (nm === 'fall2') { const q = clamp((t - T.fall2 - 0.08) / 0.8); zeigeBild(bart, 'bart'); bart.position.copy(P('flur', -0.12 + Math.sin(q * 9) * 0.08, 1.38 - q * 1.2, 0.2)); bart.quaternion.copy(cam.quaternion); bart.rotateZ(Math.sin(q * 11) * 0.7); bart.scale.setScalar(1); }
    if (nm === 'leer') { zeigeBild(bart, 'bart'); bart.position.copy(plus(SI, 0, 0.075, 0.02)); bart.quaternion.copy(cam.quaternion); bart.rotateZ(-0.12 + Math.sin(t * 5) * 0.05); bart.scale.setScalar(1.35); }
    if (bart.visible) grau(bart);

    // Zimmer
    if (set === 'zimmer') {
      const sp = Math.floor(t * 15); if (D.spiel.n !== sp) { D.spiel.n = sp; D.spielTex.userData.neu(); }
      const kl = nm === 'wecker'; D.wecker.rotation.z = kl ? Math.sin(t * 70) * 0.07 : 0; D.wecker.position.y = 0.595 + (kl ? Math.abs(Math.sin(t * 45)) * 0.02 : 0);
      D.schild.visible = !!s.schild; D.kleber.visible = t >= T.zehn;
      if (s.schild) { D.schild.position.set(0.35, 1.0 + Math.sin(t * 2.6) * 0.004, -1.66); D.schild.rotation.set(-0.04, 0, Math.sin(t * 2.1) * 0.03); const q = clamp((t - T.zehn) / 0.16); D.kleber.scale.setScalar(2.4 - 1.4 * raus(q)); D.kleber.rotation.z = -0.1; }
    }
    zudeck.visible = nm === 'decke'; if (zudeck.visible) zudeck.position.y = -0.62 + raus((t - a0) / 0.55) * 0.36;
    // Tisch
    if (set === 'tisch') {
      const geld = nm === 'geld';
      D.blatt.visible = !geld; D.stoss.forEach((m) => { m.visible = !geld; });
      const nn = nm === 'rot' ? 1 : Math.round(clamp((t - T.unter[0]) / (T.unter[1] - T.unter[0])) * 40) / 40, rot = nm === 'rot' && Math.sin((t - S(15)) * 11) > -0.6;
      if (zUnt.n !== nn || zUnt.rot !== rot) { zUnt.n = nn; zUnt.rot = rot; unterTex.userData.neu(); }
      const ab = S(12);
      D.stapel.forEach((m, i) => { m.visible = geld; const hh = 0.004 + clamp((t - ab - i * 0.12) / 0.9) * [0.09, 0.15, 0.11][i]; m.scale.y = hh; m.position.y = 0.752 + hh / 2; });
      D.flieg.forEach((m, i) => { const q = geld ? ((t - ab) * 1.6 + i * 0.13) % 1 : -1; m.visible = geld && q > 0; if (!m.visible) return; const a = i * 2.4; m.position.set(Math.cos(a) * 0.5 * (1 - q) + ((i % 3) - 1) * 0.19 * q, 0.85 + (1 - q) * 0.45, Math.sin(a) * 0.4 * (1 - q)); m.rotation.set(-Math.PI / 2 + (1 - q) * Math.sin(t * 6 + i), (1 - q) * 1.2, i + t); });
    }
    // Klassenzimmer
    if (set === 'klasse') {
      const mathe = !['tafel', 'zwei', ''].includes(nm); if (D.tafelZ.mathe !== mathe) { D.tafelZ.mathe = mathe; D.tafelTex.userData.neu(); }
      D.zettel30.forEach((m, i) => { m.visible = !mathe; m.scale.setScalar(nm === 'tafel' ? 1 + Math.max(0, Math.sin(t * 9 - i * 0.5)) * 0.05 : 1); });
      D.zwei.forEach((m, i) => { m.visible = !!s.lehrer; m.position.y = 1.1 + Math.sin(t * 3 + i) * 0.006; });
      D.matheBlatt.visible = mathe; const mp = D.mathe[nm === 'sechs' ? 1 : 0]; if (D.matheBlatt.material.map !== mp) D.matheBlatt.material.map = mp;
    }
    // Hände auf Tisch, Blatt und Telefon
    hand.visible = !!s.hand;
    if (s.hand) {
      zeigeBild(hand, s.hand); grau(hand);
      if (set === 'tisch') { const pk = zUnt.n * (UNTER.length - 1), i = Math.min(UNTER.length - 2, Math.floor(pk)), f = pk - i, x = UNTER[i][0] + (UNTER[i + 1][0] - UNTER[i][0]) * f, y = UNTER[i][1] + (UNTER[i + 1][1] - UNTER[i][1]) * f; haltAn(hand, nm === 'rot' ? P('tisch', 0.16, 0.77, 0.16) : P('tisch', (x / 384 - 0.5) * 0.3, 0.756, (y / 540 - 0.5) * 0.42), -7.5, -154, 1.35, 0.5); }
      else if (nm === 'schreib') haltAn(hand, plus(BL, 0.02 + Math.sin(t * 16) * 0.012, 0.006, 0.03 + Math.sin(t * 5) * 0.01), -7.5, -154, 1.5, 0.35);
      else { const q = raus((t - T.heb + 0.05) / 0.16), q2 = raus((t - T.heb - 0.2) / 0.8); haltAn(hand, plus(TE, 0, 0.02 + (1 - q) * 0.35 + q2 * 0.27, -0.02), 0, -60, 2.0, Math.PI); }
    }
    // Sekretariat
    if (set === 'sek') {
      const drin = !['gang', 'auf'].includes(nm);
      D.tuer.rotation.y = drin ? 1.75 : nm === 'auf' ? raus((t - T.auf) / 0.45) * 1.75 : 0;
      const klingelt = ['auf', 'drin'].includes(nm) && t >= S(24); D.tel.rotation.z = klingelt ? Math.sin(t * 62) * 0.035 : 0; D.tel.position.y = 1.05 + (klingelt ? Math.abs(Math.sin(t * 41)) * 0.014 : 0); D.lampe.material.emissiveIntensity = klingelt && Math.sin(t * 20) > 0 ? 5 : 0.1;
      const q2 = nm === 'heb' ? raus((t - T.heb - 0.2) / 0.8) : 0; D.hoerer.visible = t < T.heb || nm === 'heb'; D.hoerer.position.set(0, 0.05 + q2 * 0.27, 0);
      const dq = nm === 'dreh' ? raus((t - T.dreh) / 0.5) * 0.3 : nm === 'da' ? 0.3 + raus((t - S(29)) / 0.3) * 0.7 : 0;
      D.stuhl.rotation.y = Math.PI * dq + (nm === 'da' ? Math.sin(t * 2) * 0.03 : 0);
      if (s.mutter) { mutter.scale.x = Math.max(0.08, clamp((dq - 0.45) / 0.5)); mutter.visible = dq > 0.46; }
    }
    // Küche: Handy vibriert
    if (set === 'kueche') { D.klingel.rotation.set(-Math.PI / 2, 0, 0.2 + (nm === 'klingel' ? Math.sin(t * 60) * 0.06 : 0)); D.klingel.position.x = 0.9 + (nm === 'klingel' ? Math.sin(t * 47) * 0.006 : 0); }
    // Hausarrest: Tür fällt zu
    if (set === 'arrest') { const q = clamp((t - T.zu) / 0.24); D.arrTuer.rotation.y = nm === 'zu' ? 0 : 1.65 * (1 - q * q); }

    // Eigene Arme im Kameraraum
    contr.visible = !!s.contr; if (s.contr) { zeigeBild(contr, 'controller'); grau(contr); contr.position.set(Math.sin(t * 6) * 0.003, (s.contrTief ? -0.27 : -0.2) + Math.abs(Math.sin(t * 11)) * 0.004, -0.5); contr.rotation.set(-0.3, 0, Math.sin(t * 7) * 0.05); contr.scale.setScalar(0.62); }
    arm.visible = !!s.arm;
    if (s.arm) {
      zeigeBild(arm, s.arm === 'schein' ? 'arm_schein' : 'arm'); grau(arm); const q = raus((t - a0) / 0.35);
      if (s.arm === 'schein') { arm.position.set(0.1 - q * 0.05, -0.42 + q * 0.2, -0.62); arm.rotation.set(-0.25, 0, 0.22); arm.scale.setScalar(1.1); }
      else if (s.arm === 'tipp') { arm.position.set(0.17, -0.34 + q * 0.17 + Math.abs(Math.sin((t - a0) * 9)) * 0.03, -0.62); arm.rotation.set(-0.35, 0, 0.12); arm.scale.setScalar(1.1); }
      else { arm.position.set(0.12, -0.5 + q * 0.2, -0.6); arm.rotation.set(-0.3, 0, 0.25); arm.scale.setScalar(1); }
    }
    comp.render();
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
