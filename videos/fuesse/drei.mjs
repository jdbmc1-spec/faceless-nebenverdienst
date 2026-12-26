// 3D-Szene Folge 22 „Fußbilder“: WG-Studio, Küche, Flur und Büro nebeneinander auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/icesitze45/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
const PINK = '#ff4f8b', LILA = '#8a3ff0', ROT = '#d8352b', INK = '#2d2a3e';
const GRUND = ['#ffd23f', '#7fd0c4', '#ff9d7a', '#a9c7ff', '#f7a8cc', '#bfe08a', '#ffd23f', '#ff9d7a', '#7fd0c4'];

// ---------- Orte ----------
const OX = { studio: 0, kueche: 60, flur: 120, buero: 180 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile
const SY = -0.34; // Fußpunkt einer sitzenden Figur (nur Oberkörper, Sitz auf 0,45 m)

const fotoTex = (i, sieben) => tex(300, 380, (g, w, h) => { g.fillStyle = '#fffdf7'; g.fillRect(0, 0, w, h); g.fillStyle = GRUND[i % 9]; g.fillRect(20, 20, w - 40, 280); g.save(); g.beginPath(); g.rect(20, 20, w - 40, 280); g.clip(); male(g, sieben ? 'foto7' : `fuss_${i % 3}`, 150 + (i % 3 - 1) * 14, sieben ? 214 : 176, sieben ? 420 : 330, (i % 5 - 2) * 0.13, i % 2 ? -1 : 1); g.restore(); text(g, sieben ? 'BILD 7' : `${i + 1}`, w / 2, 356, 48, INK); });
// Handy: eine Textur, der Zustand sagt, was darauf steht
const hz = { m: 'preis', n: 0 };
const stickerMal = (g, x, y, s) => { g.save(); g.translate(x, y); g.rotate(-0.16); g.scale(s, s); g.fillStyle = ROT; g.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, r = i % 2 ? 84 : 98; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); text(g, 'BEST-', 0, -8, 42, '#fff'); text(g, 'SELLER', 0, 34, 38, '#fff'); g.restore(); };
const kopfz = (g, w, t, f) => { g.fillStyle = f; g.fillRect(0, 0, w, 170); text(g, t, w / 2, 122, t.length > 12 ? 56 : 66, '#fff'); };
const handyTex = tex(560, 1160, (g, w, h) => {
  g.fillStyle = '#f3efe8'; g.fillRect(0, 0, w, h);
  if (hz.m === 'preis') { kopfz(g, w, 'FUSSBILDER', PINK); rund(g, 40, 210, 480, 560, 30, GRUND[1]); g.save(); g.beginPath(); g.roundRect(40, 210, 480, 560, 30); g.clip(); male(g, 'fuss_1', 190, 500, 600, -0.16); male(g, 'fuss_1', 380, 500, 600, 0.16, -1); g.restore(); text(g, 'BILD 1', w / 2, 850, 64, INK); rund(g, 40, 900, 480, 190, 40, '#1f9d55'); text(g, hz.n ? 'VERKAUFT' : 'KAUFEN', w / 2, hz.n ? 976 : 1020, hz.n ? 56 : 76, '#fff'); if (hz.n) text(g, '+ 5 €', w / 2, 1064, 84, '#ffe26a'); }
  if (hz.m === 'chat') { kopfz(g, w, 'KUNDE 1', '#1f7a5c'); g.fillStyle = '#dff0e6'; g.fillRect(0, 170, w, h); g.fillStyle = '#9fb7ab'; g.beginPath(); g.arc(w / 2, 330, 92, 0, 7); g.fill(); text(g, '?', w / 2, 378, 140, '#fff'); if (!hz.n) { rund(g, 40, 560, 270, 130, 44, '#fff'); g.fillStyle = '#8fa39a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(110 + i * 64, 625, 19, 0, 7); g.fill(); } } else { rund(g, 26, 500, 508, 330, 46, '#fff'); g.beginPath(); g.moveTo(70, 810); g.lineTo(44, 900); g.lineTo(150, 826); g.fill(); text(g, 'Ich kenne', w / 2, 636, 94, INK); text(g, 'dich.', w / 2, 752, 118, ROT); } }
  if (hz.m === 'galerie' || hz.m === 'ende') { const ende = hz.m === 'ende'; kopfz(g, w, ende ? 'BESTSELLER' : 'FUSSBILDER', PINK); for (let i = 0; i < 9; i++) { if (i >= hz.n) break; const x = 24 + (i % 3) * 174, y = 200 + Math.floor(i / 3) * 236; rund(g, x, y, 164, 222, 20, GRUND[i]); g.save(); g.beginPath(); g.roundRect(x, y, 164, 222, 20); g.clip(); if (ende) male(g, 'foto7', x + 82, y + 150, 300, (i % 5 - 2) * 0.12, i % 2 ? -1 : 1); else male(g, `fuss_${i % 3}`, x + 82, y + 118, 230, (i % 5 - 2) * 0.12, i % 2 ? -1 : 1); g.restore(); if (i === 6 && !ende) stickerMal(g, x + 82, y + 111, 0.96); rund(g, x + 8, y + 8, 46, 42, 12, '#ffffff'); text(g, `${i + 1}`, x + 31, y + 42, 36, INK); } rund(g, 24, 930, 512, 190, 36, ende ? LILA : '#1f9d55'); text(g, ende ? 'DEINE FÜSSE' : `${hz.n} × 5 €`, w / 2, 1054, ende ? 66 : 88, '#fff'); }
  if (hz.m === 'liste') { kopfz(g, w, 'VERKÄUFE', PINK); for (let i = 0; i < hz.n; i++) { const y = 200 + i * 184; rund(g, 24, y, 512, 166, 30, i % 2 ? '#ffe9f1' : '#fff'); g.textAlign = 'left'; g.fillStyle = INK; g.font = `900 50px ${SCHRIFT}`; g.fillText('KUNDE 1', 54, y + 68); g.fillStyle = ROT; g.font = `900 56px ${SCHRIFT}`; g.fillText('Bild 7', 54, y + 134); g.fillStyle = '#1f9d55'; g.fillText('+5 €', 380, y + 104); } }
  if (hz.m === 'impressum') { kopfz(g, w, 'IMPRESSUM', INK); text(g, 'Verkäufer:', w / 2, 270, 46, '#6b6f80', 700); text(g, 'ihr zwei', w / 2, 344, 66, INK); text(g, 'Adresse:', w / 2, 480, 46, '#6b6f80', 700); rund(g, 30, 520, 500, 330, 30, '#fff'); g.lineWidth = 9; g.strokeStyle = hz.n >= 22 ? ROT : '#b9b4a8'; g.beginPath(); g.roundRect(30, 520, 500, 330, 30); g.stroke(); const a = 'Sockenweg 7', b = '3. Stock'; text(g, a.slice(0, hz.n), w / 2, 652, 66, INK); text(g, b.slice(0, Math.max(0, hz.n - a.length)), w / 2, 768, 66, INK); rund(g, 30, 920, 500, 150, 34, hz.n >= 22 ? ROT : '#c9c4b8'); text(g, hz.n >= 22 ? 'EURE WOHNUNG' : 'VERÖFFENTLICHEN', w / 2, 1014, 50, '#fff'); }
});
const scheinTex = (n, f, d) => tex(256, 128, (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = d; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); text(g, `${n} €`, w / 2, 90, n > 9 ? 64 : 76, d); });
const s5 = scheinTex(5, '#c3cec9', '#3d5a50'), s100 = scheinTex(100, '#8cc98f', '#23502a');
const stapelMat = (t) => { const s = new THREE.MeshStandardMaterial({ map: tex(16, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = '#d5ded9'; g.fillRect(0, y, w, 5); g.fillStyle = '#6f8f80'; g.fillRect(0, y + 5, w, 3); } }), roughness: 0.8 }), o = beid(t); return [s, s, o, o, s, s]; };

const plakatRahmen = (name, x, y, z, w, h) => gruppe((g) => { g.position.set(x, y, z); kiste(w + 0.05, h + 0.05, 0.03, holz('#6d4426'), 0, 0, 0); innen(flaeche(w, h, new THREE.MeshBasicMaterial({ map: sprTex(name), toneMapped: false, color: '#e0dbd2' }), 0, 0, 0.018)); });
function baueOrte(szene) {
  // ---- WG-Wohnzimmer als Fotostudio: Sofa, Samtkissen, Ringlicht, Bilderleine, Leuchtschrift
  ort(szene, 'studio', () => {
    flaeche(8, 7, leinwand(dielen('#c99561', '#8a5a32', [4, 3])), 0, 0, 0.6, -Math.PI / 2);
    netz(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 60), leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#f2e3cf'; g.fillRect(0, 0, w, h); rausch(g, w, h, 2600, () => 'rgba(180,140,100,0.35)', 3); }, [3, 3])), 0, 0.01, 0.45);
    flaeche(8, 3.4, leinwand(streifen('#2f8a86', '#2a7e7b', [9, 1])), 0, 1.7, -1.75); innen(kiste(8, 0.14, 0.04, '#f6efe2', 0, 0.07, -1.73));
    for (const s of [-1, 1]) flaeche(7, 3.4, std('#2c817d'), s * 2.6, 1.7, 1, 0, -s * Math.PI / 2);
    // Sofa
    const sofa = std('#f0b32e', { roughness: 0.95 }), sofaD = std('#dd9f1f', { roughness: 0.95 });
    kiste(2.1, 0.3, 0.85, sofaD, 0, 0.24, -1.15, 0, 0.07); for (const s of [-1, 1]) { kiste(0.88, 0.17, 0.74, sofa, s * 0.45, 0.42, -1.08, 0, 0.07); kiste(0.9, 0.52, 0.24, sofa, s * 0.46, 0.74, -1.45, 0, 0.1); kiste(0.24, 0.52, 0.86, sofaD, s * 1.08, 0.36, -1.14, 0, 0.1); }
    const ki = kiste(0.36, 0.36, 0.14, std('#7b4fd6', { roughness: 0.95 }), 0.72, 0.72, -1.2, -0.3, 0.06); ki.rotation.z = 0.2;
    // Hocker mit Samtkissen und goldenen Quasten
    kiste(0.92, 0.36, 0.52, holz('#8a5a32'), 0, 0.2, 0.12, 0, 0.04); const samt = std('#c2183c', { roughness: 0.9 }); kiste(1.02, 0.17, 0.6, samt, 0, 0.46, 0.12, 0, 0.08);
    const gold = phys({ color: '#ffc83d', metalness: 0.6, roughness: 0.3 }); innen(kiste(1.03, 0.022, 0.61, gold, 0, 0.455, 0.12, 0, 0.01)); for (const s of [-1, 1]) { innen(kugel(0.035, gold, s * 0.5, 0.45, 0.41)); innen(netz(new THREE.ConeGeometry(0.03, 0.11, 12), gold, s * 0.5, 0.38, 0.42)); }
    // Ringlicht auf Stativ
    D.ring = gruppe((g) => { g.position.set(-0.78, 0, -0.55); innen(netz(new THREE.TorusGeometry(0.25, 0.034, 16, 60), LAMPE, 0, 1.5, 0)); netz(new THREE.TorusGeometry(0.25, 0.046, 12, 60), '#23202a', 0, 1.5, -0.02); zyl(0.014, 0.014, 1.2, '#23202a', 0, 0.64, 0, 12); for (const a of [0, 2.1, 4.2]) { const b = zyl(0.01, 0.01, 0.42, '#23202a', Math.sin(a) * 0.13, 0.14, Math.cos(a) * 0.13, 8); b.rotation.set(-Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); } });
    // Leuchtschrift
    D.neon = innen(flaeche(1.5, 0.42, new THREE.MeshBasicMaterial({ map: tex(1200, 336, (g, w, h) => { g.textAlign = 'center'; g.lineJoin = 'round'; for (const [b, f] of [[40, 'rgba(255,79,139,0.25)'], [22, 'rgba(255,79,139,0.55)'], [9, '#ff5f97']]) { g.lineWidth = b; g.strokeStyle = f; g.font = `900 168px ${SCHRIFT}`; g.strokeText('FUSSBILDER', w / 2, 225); } g.fillStyle = '#ffe3ee'; g.fillText('FUSSBILDER', w / 2, 225); }), transparent: true, toneMapped: false }), 0, 1.86, -1.7));
    // Plakat, Pflanze, Bilderleine
    D.plakat = plakatRahmen('plakat', 0.76, 1.42, -1.72, 0.46, 0.69); D.plakatTop = plakatRahmen('plakat_top', 0.76, 1.42, -1.72, 0.46, 0.69);
    zyl(0.15, 0.11, 0.26, '#f6efe2', 1.45, 0.13, -1.3); for (let i = 0; i < 9; i++) { const b = kugel(0.15, i % 2 ? '#3f8f45' : '#57a852', 1.45 + Math.cos(i * 2.3) * 0.17, 0.5 + i * 0.08, -1.3 + Math.sin(i * 2.3) * 0.13); b.scale.set(0.7, 1.25, 0.45); b.rotation.z = Math.cos(i * 2.3) * -0.6; }
    const leine = innen(zyl(0.004, 0.004, 1.5, '#f6efe2', -1.15, 1.62, -1.68, 6)); leine.rotation.z = Math.PI / 2 - 0.05;
    D.leine = [0, 1, 2, 3, 4].map((i) => { const m = flaeche(0.21, 0.27, beid(fotoTex(i)), -0.52 - i * 0.28, 1.47 + i * 0.012, -1.66); innen(kiste(0.02, 0.05, 0.02, '#ffd23f', -0.52 - i * 0.28, 1.61 + i * 0.012, -1.655)); return m; });
    // Couchtisch mit Bildern und Geld
    zyl(0.42, 0.42, 0.045, holz('#a9683a'), 1.5, 0.45, 0.95, 48); for (const a of [0.5, 2.6, 4.7]) zyl(0.02, 0.014, 0.44, '#23202a', 1.5 + Math.sin(a) * 0.3, 0.22, 0.95 + Math.cos(a) * 0.3, 10);
    D.fotos = Array.from({ length: 10 }, (_, i) => flaeche(0.17, 0.215, beid(fotoTex(i)), 0, -5, 0));
    D.stapel5 = [0, 1].map(() => netz(new THREE.BoxGeometry(0.17, 1, 0.088), stapelMat(s5), 0, -5, 0)); D.stapel100 = Array.from({ length: 5 }, () => netz(new THREE.BoxGeometry(0.19, 1, 0.1), stapelMat(s100), 0, -5, 0));
    D.block = gruppe(() => { kiste(0.56, 0.36, 0.3, std('#b3261e', { roughness: 0.55 }), 0, 0.18, 0, 0, 0.03); innen(flaeche(0.52, 0.32, new THREE.MeshStandardMaterial({ map: tex(520, 320, (g, w, h) => { g.fillStyle = '#c22f26'; g.fillRect(0, 0, w, h); text(g, 'BUSSGELD', w / 2, 88, 66, '#ffd9d2'); text(g, '50.000', w / 2, 210, 124, '#fff'); text(g, 'EURO', w / 2, 290, 66, '#fff'); }), roughness: 0.7 }), 0, 0.18, 0.152)); });
    D.brief = gruppe(() => { innen(flaeche(0.42, 0.56, beid(tex(420, 560, (g, w, h) => { g.fillStyle = '#ffd94a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffdf2'; g.fillRect(22, 22, w - 44, h - 44); text(g, 'IMPRESSUM', w / 2, 128, 60, ROT); text(g, 'FEHLT!', w / 2, 226, 82, ROT); g.fillStyle = '#b9b4a8'; for (let i = 0; i < 7; i++) g.fillRect(54, 280 + i * 32, 200 + (i * 71) % 110, 11); }), '#cfcfcf'), 0, 0, 0)); });
    D.preisZ = gruppe(() => { kiste(0.2, 0.13, 0.008, std('#ffd23f'), 0, 0, 0, 0, 0.003); innen(flaeche(0.19, 0.12, new THREE.MeshStandardMaterial({ map: tex(380, 240, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); text(g, '+2 €', w / 2, 168, 140, ROT); }), roughness: 0.8 }), 0, 0, 0.006)); });
  });
  // ---- Küche: Riesenschüssel Nudelsalat auf dem Tisch
  ort(szene, 'kueche', () => {
    flaeche(6, 6, leinwand(tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e3d6' : '#c7b89c'; g.fillRect(i * 64, j * 64, 64, 64); } }, [3, 3])), 0, 0, 0, -Math.PI / 2);
    flaeche(6, 2.9, std('#f3c9a8'), 0, 1.45, -2.1); for (const s of [-1, 1]) flaeche(6, 2.9, std('#e9bb97'), s * 2.4, 1.45, 0, 0, -s * Math.PI / 2);
    kiste(4.4, 0.86, 0.6, phys({ color: '#3f9c94', roughness: 0.45 }), 0, 0.43, -1.78, 0, 0.02); kiste(4.44, 0.05, 0.64, holz('#d9b07a'), 0, 0.885, -1.77, 0, 0.012); for (let i = 0; i < 5; i++) { kiste(0.76, 0.66, 0.02, phys({ color: '#4fb0a7', roughness: 0.4 }), -1.68 + i * 0.84, 0.42, -1.475, 0, 0.02); kiste(0.2, 0.02, 0.03, STAHL, -1.68 + i * 0.84, 0.68, -1.455); }
    innen(kiste(1.2, 0.95, 0.05, '#ffffff', -0.75, 1.72, -2.07)); innen(flaeche(1.08, 0.83, new THREE.MeshBasicMaterial({ map: tex(276, 212, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#9fd4f5'); v.addColorStop(1, '#fdf0cf'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb56a'; g.beginPath(); g.ellipse(80, 220, 140, 60, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(134, 0, 8, h); }), toneMapped: false }), -0.75, 1.72, -2.03));
    zyl(0.1, 0.09, 0.17, phys({ color: '#d8453b', roughness: 0.3, clearcoat: 0.7 }), -0.4, 0.995, -1.75); zyl(0.07, 0.07, 0.2, '#ffd23f', -1.0, 1.01, -1.72);
    innen(netz(new THREE.ConeGeometry(0.3, 0.22, 32, 1, true), std('#e0412f', { side: THREE.DoubleSide }), 0, 2.36, -0.4)); innen(kugel(0.08, LAMPE, 0, 2.28, -0.4)); innen(zyl(0.008, 0.008, 0.5, '#333', 0, 2.7, -0.4, 8));
    kiste(1.5, 0.05, 0.86, holz('#b57a45'), 0, 0.42, 0.18, 0, 0.02); for (const x of [-0.66, 0.66]) for (const z of [-0.18, 0.52]) kiste(0.06, 0.42, 0.06, holz('#8a5a32'), x, 0.21, z);
    kiste(0.5, 0.5, 0.06, holz('#c98f52'), 0, 0.85, -1.05, 0, 0.03);
    // Schüssel und Nudeln
    netz(new THREE.SphereGeometry(0.5, 48, 20, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.34), phys({ color: '#3f7fd6', roughness: 0.25, clearcoat: 0.9, side: THREE.DoubleSide }), 0, 0.72, 0.18); netz(new THREE.TorusGeometry(0.5, 0.018, 12, 60), phys({ color: '#ffffff', roughness: 0.2 }), 0, 0.695, 0.18, Math.PI / 2);
    const mayo = kugel(0.47, std('#f8e6a8', { roughness: 0.4 }), 0, 0.64, 0.18); mayo.scale.set(1, 0.34, 1);
    const nud = new THREE.TorusGeometry(0.036, 0.015, 8, 14, 4.2), nudM = [phys({ color: '#f7c948', roughness: 0.4 }), phys({ color: '#f1b62f', roughness: 0.4 }), phys({ color: '#ffdc7a', roughness: 0.4 })];
    for (let i = 0; i < 230; i++) { const a = zufall() * 6.283, r = Math.sqrt(zufall()) * 0.45, y = 0.64 + 0.16 * Math.sqrt(Math.max(0, 1 - (r / 0.47) ** 2)) + zufall() * 0.02; netz(nud, nudM[i % 3], Math.sin(a) * r, y, 0.18 + Math.cos(a) * r, zufall() * 3, zufall() * 3, zufall() * 3); }
    for (let i = 0; i < 46; i++) { const a = zufall() * 6.283, r = Math.sqrt(zufall()) * 0.44, y = 0.665 + 0.16 * Math.sqrt(Math.max(0, 1 - (r / 0.47) ** 2)); if (i % 3) kugel(0.018, '#4fae4a', Math.sin(a) * r, y, 0.18 + Math.cos(a) * r); else kiste(0.045, 0.03, 0.035, std('#ee8f8a'), Math.sin(a) * r, y, 0.18 + Math.cos(a) * r, a, 0.006); }
    D.salatGeld = [-1, 1].map((s) => { const m = flaeche(0.27, 0.135, beid(s100), s * 0.33, 0.86, 0.42); m.rotation.set(-0.25, s * -0.3, s * -0.5); return m; });
  });
  // ---- Flur: Wohnungstür mit Milchglas, dahinter das helle Treppenhaus
  ort(szene, 'flur', () => {
    flaeche(5, 7, leinwand(dielen('#c08a56', '#8a5a32', [3, 4])), 0, 0, 0, -Math.PI / 2);
    const w = leinwand(streifen('#f0dfbd', '#e8d2a6', [10, 1])); wandLoch(4, 2.8, [0, 0, 1.0, 2.1], -1.5, std('#efdcb6')); for (const s of [-1, 1]) flaeche(7, 2.8, w, s * 1.35, 1.4, 0, 0, -s * Math.PI / 2);
    for (const s of [-1, 1]) innen(kiste(0.08, 2.15, 0.14, '#fbf6ea', s * 0.54, 1.07, -1.48)); innen(kiste(1.16, 0.08, 0.14, '#fbf6ea', 0, 2.14, -1.48));
    D.hell = new THREE.MeshBasicMaterial({ color: '#fff3cf', toneMapped: false }); innen(flaeche(3.4, 3.4, D.hell, 0, 1.4, -3.1)); flaeche(3.4, 1.8, std('#b9b4a8'), 0, -0.001, -2.3, -Math.PI / 2);
    innen(flaeche(3, 7, std('#fbf6ea'), 0, 2.8, 0, Math.PI / 2));
    D.tuer = gruppe((g) => { g.position.set(-0.5, 0, -1.47); kiste(1.0, 0.95, 0.05, holz('#a9443a'), 0.5, 0.475, 0, 0, 0.008); kiste(1.0, 0.2, 0.05, holz('#a9443a'), 0.5, 2.0, 0, 0, 0.008); for (const x of [0.08, 0.92]) kiste(0.16, 2.1, 0.05, holz('#a9443a'), x, 1.05, 0, 0, 0.008); kiste(0.6, 0.5, 0.02, holz('#8e362d'), 0.5, 0.5, 0.03, 0, 0.01); innen(flaeche(0.7, 0.98, new THREE.MeshBasicMaterial({ color: '#ffe9b8', transparent: true, opacity: 0.35, toneMapped: false }), 0.5, 1.42, 0.0)); kiste(0.13, 0.025, 0.04, STAHL, 0.88, 1.02, 0.05, 0, 0.01); });
    D.glocke = gruppe((g) => { g.position.set(0.8, 1.9, -1.42); innen(kugel(0.1, phys({ color: '#ffc83d', metalness: 0.7, roughness: 0.25 }), 0, 0, 0)).scale.set(1, 1, 0.55); kiste(0.09, 0.09, 0.06, '#8a5a32', 0, -0.15, 0, 0, 0.01); });
    kiste(0.95, 0.03, 0.55, std('#8a4a2c', { roughness: 1 }), 0, 0.015, -1.05); innen(flaeche(0.8, 0.4, tafelBild(400, 200, (g, W, h) => { g.fillStyle = '#9c5836'; g.fillRect(0, 0, W, h); text(g, 'FÜSSE', W / 2, 88, 74, '#f6e7cf'); text(g, 'ABTRETEN', W / 2, 166, 66, '#f6e7cf'); }), 0, 0.032, -1.05, -Math.PI / 2));
    innen(kiste(0.04, 0.1, 1.1, holz('#6d4426'), -1.32, 1.72, -0.5)); [['#7b4fd6', -0.12], ['#e0a020', -0.5], ['#2f6fd0', -0.88]].forEach(([f, z]) => kiste(0.16, 0.72, 0.3, std(f, { roughness: 0.95 }), -1.22, 1.3, z, 0, 0.07));
    D.bild7 = gruppe(() => { innen(kiste(0.5, 0.64, 0.012, '#fffdf7', 0, 0, 0, 0, 0.004)); innen(flaeche(0.49, 0.62, beid(fotoTex(6, true), '#d6d6d6'), 0, 0, 0.008)); });
    D.kleber = innen(flaeche(0.44, 0.44, new THREE.MeshStandardMaterial({ map: tex(400, 400, (g) => stickerMal(g, 200, 200, 1.95)), transparent: true, alphaTest: 0.4, roughness: 0.7, side: THREE.DoubleSide }), 0, -5, 0));
  });
  // ---- Büro des Chefs, dahinter unscharf das Foto vom Betriebsausflug (alle barfuß)
  ort(szene, 'buero', () => {
    flaeche(5, 5, std('#8b8f99'), 0, 0, 0, -Math.PI / 2); flaeche(5, 3, std('#aebccb'), 0, 1.5, -1.5);
    gruppe((g) => { g.position.set(0, 1.72, -1.47); kiste(1.3, 0.83, 0.04, holz('#6d4426'), 0, 0, 0); innen(flaeche(1.22, 0.76, new THREE.MeshBasicMaterial({ map: sprTex('gruppe'), toneMapped: false, color: '#d8d4cc' }), 0, 0, 0.024)); });
    kiste(2.2, 0.06, 0.7, holz('#6d4426'), 0, 0.72, 0.1, 0, 0.02); kiste(0.6, 0.75, 0.1, phys({ color: '#23202a', roughness: 0.5 }), 0, 0.95, -0.72, 0, 0.05);
    for (let i = 0; i < 5; i++) kiste(0.3, 0.035, 0.22, ['#fffdf6', '#d8453b', '#fffdf6', '#2f6fd0', '#fffdf6'][i], -0.62, 0.77 + i * 0.037, 0.12, i * 0.13, 0.004); zyl(0.05, 0.043, 0.12, '#ffffff', 0.5, 0.81, 0.2); kiste(0.5, 0.1, 0.05, holz('#c99a62'), 0.05, 0.8, 0.38); innen(flaeche(0.46, 0.08, tafelBild(460, 80, (g, w, h) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, h); text(g, 'CHEF', w / 2, 66, 70, INK); }), 0.05, 0.8, 0.406));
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
  baueOrte(szene); G = szene;
  const pmrem = new THREE.PMREMGenerator(r);
  const envTex = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e8e0d4'); gr.addColorStop(0.55, '#8a7c70'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  szene.environment = pmrem.fromEquirectangular(envTex).texture; szene.environmentIntensity = 0.7;

  // Figuren und bewegte Teile, die in mehreren Orten vorkommen
  const kumpel = figur(1.72), chef = figur(1.82), mitb = figur(1.75);
  const ARM = { x: -90, y: -140, w: 180, h: 580 }, FUSS = { x: -170, y: -300, w: 340, h: 760 };
  const fussF = () => figur(0.62, FUSS), fL = fussF(), fR = fussF(), MEIN = { x: -170, y: -300, w: 340, h: 1500 }, mL = figur(0.62, MEIN), mR = figur(0.62, MEIN);
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.castShadow = false; return m; };
  const kam = vorKam(figur(0.5, { x: -420, y: -300, w: 840, h: 900 })), finger = vorKam(figur(0.5, ARM)), tippf = vorKam(figur(0.5, ARM));
  const HAUTDU = std('#b97a52', { roughness: 0.6 }), halter = [figur(0.5, ARM), ...[0.075, 0.05, 0.05, 0.05].map((l, i) => innen(netz(new THREE.CapsuleGeometry(i ? 0.011 : 0.014, l * 0.7, 6, 14), HAUTDU)))]; halter[0].castShadow = false;
  D.handy = gruppe(() => { kiste(0.15, 0.306, 0.014, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.012); innen(flaeche(0.138, 0.286, new THREE.MeshBasicMaterial({ map: handyTex, toneMapped: false, color: '#dcdcdc' }), 0, 0, 0.008)); }, szene);
  const gold = phys({ color: '#ffc83d', metalness: 0.65, roughness: 0.3 }); D.muenzen = Array.from({ length: 14 }, () => netz(new THREE.CylinderGeometry(0.02, 0.02, 0.005, 28), gold, 0, -5, 0));
  D.regen = Array.from({ length: 16 }, () => flaeche(0.2, 0.1, beid(s100), 0, -5, 0));
  const zeigeBild = (m, name) => { m.visible = true; const t = sprTex(name); if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; } m.material.color.set('#f2eee8'); };
  const st0 = (x, y, z) => P('studio', x, y, z);
  // Beine des Kumpels vom Sitz bis zu den Füßen
  const hose = std('#5c6170', { roughness: 0.95 }), haut = std('#e9b994');
  const rohr = (a, b, r1, r2, m) => { const d = b.clone().sub(a), z = netz(new THREE.CylinderGeometry(r2, r1, d.length(), 24), m); z.position.copy(a).addScaledVector(d, 0.5); z.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return z; };
  D.beine = ['studio', 'kueche'].map((o) => gruppe(() => { const zf = o === 'studio' ? 0.17 : 0.13, yf = o === 'studio' ? 0.62 : 0.76, br = o === 'studio' ? 0.25 : 0.19; for (const q of [-1, 1]) { const a = P(o, q * 0.12, 0.56, -0.82), b = P(o, q * br, yf, zf), m = a.clone().lerp(b, 0.82); rohr(a, m, 0.115, 0.085, hose); rohr(m, b, 0.055, 0.05, haut); } }, szene));
  // Deine Beine, von der Kamera zum Kissen
  D.meinB = gruppe(() => { const j = std('#4a67b0', { roughness: 0.95 }); for (const q of [-1, 1]) { rohr(st0(q * 0.2, 0.62, 0.3), st0(q * 0.13, 0.42, 2.3), 0.096, 0.13, j); const r = netz(new THREE.TorusGeometry(0.094, 0.02, 12, 32), std('#6a86cc', { roughness: 0.95 }), OX.studio + q * 0.2, 0.62, 0.3); r.rotation.x = 0.1; } }, szene);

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
        for (int i = 0; i < 24; i++) { float o = (float(i) / 23.0 - 0.5) * wisch; c += texture2D(tDiffuse, vUv + vec2(o, 0.0)); }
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
  const S = (i) => SZ[i].start;
  const W = (i, wort, n) => wt(i, wort, n) - 0.05; // Schnitt kurz vor dem Wort
  const plus = (p, x, y, z) => p.clone().add(V(x, y, z));
  // Einstellung: k = Kumpel [Figur, Figur beim Reden, Position], sonstige Schalter in o
  const E = (ab, set, cv, cb, lv, lb, fov, o = {}) => ({ ab, set, cv, cb, lv, lb, fov, fok: lb, wisch: 1, nm: '', ...o });
  const nah = (ab, set, p, a, o = {}) => { const { d = 1.0, h = 1.5, lo = 0, dx = 0, fov = 42, zu = 1.1, ...rest } = o; const um = (dd) => plus(p, Math.sin(a) * dd, h + 0.03, Math.cos(a) * dd); const b = plus(p, dx, h - lo, 0); return E(ab, set, um(d * zu), um(d), b, b, fov, { fok: plus(p, 0, h, 0), ...rest }); };
  const halb = (ab, set, p, a, o = {}) => nah(ab, set, p, a, { d: 1.55, h: 1.2, fov: 50, ...o });
  const det = (ab, set, z, v, o = {}) => { const { fov = 38, ...rest } = o; return E(ab, set, z.clone().add(v.clone().multiplyScalar(1.14)), z.clone().add(v), z, z, fov, rest); };

  const st = (x, y, z) => P('studio', x, y, z), ku = (x, y, z) => P('kueche', x, y, z), fl = (x, y, z) => P('flur', x, y, z);
  const KS = st(0, SY, -0.92), KK = ku(0, SY - 0.02, -0.82), CB = P('buero', 0, SY - 0.02, -0.5), CF = fl(0.02, 0, -1.0), KF = fl(-0.42, 0, 0.1);
  const HP = st(0.1, 1.05, 0.75), HF = fl(-0.1, 1.2, 0.45), TI = st(1.5, 0.475, 0.95), B7L = V(0.05, 1.02, -0.68), B7 = fl(...B7L); // Handy, Tisch, großes Bild 7 (L = im Flur gemessen)
  const FS = [st(0, 1.12, 2.5), st(0, 1.14, 2.2), st(0, 1.06, -0.2), st(0, 1.08, -0.2)]; // Grundkamera: Füße vorn, Kumpel dahinter
  const kk = (n) => [[n, `${n}_red`]], k1 = (n) => [[n]];
  const HD = (ab, m, o = {}) => det(ab, o.set ?? 'studio', (o.set === 'flur' ? HF : HP).clone().add(V(0, o.tief ? 0 : 0.05, 0)), V(0.03, 0.02, o.d ?? 0.56), { handy: m, fov: 44, ...o });
  const EIN = [
    E(0, 'studio', ...FS, 52, { wisch: 0, k: k1('s_chill'), fuss: 'fuss', kam: 1 }),
    E(W(0, 'verkauft'), 'studio', st(0.35, 0.78, 1.5), st(0.28, 0.78, 1.3), st(0, 1.0, -0.3), st(0, 1.02, -0.3), 60, { k: k1('s_chill'), fuss: 'fuss', wisch: 0 }),
    det(W(0, 'Fußbilder'), 'studio', st(-0.02, 0.84, 0.3), V(-0.12, 0.05, 1.3), { k: k1('s_chill'), fuss: 'fuss', fov: 50, wisch: 0 }),
    E(S(1), 'studio', st(0, 1.2, 2.1), st(0, 1.2, 1.9), st(0, 1.0, -0.2), st(0, 1.0, -0.2), 50, { k: k1('s_chill'), fuss: 'fuss', kam: 2 }),

    HD(S(2), 'preis'),
    E(W(2, 'pro'), 'studio', st(-0.2, 1.25, 1.35), st(-0.12, 1.25, 1.1), st(0.1, 1.3, -0.9), st(0.1, 1.32, -0.9), 54, { k: k1('s_schein'), wisch: 0 }),
    HD(S(3), 'chat', { d: 0.6 }),
    HD(W(3, 'Ich'), 'chat', { d: 0.46, wisch: 0 }),
    nah(S(4), 'studio', KS, 0.15, { k: k1('s_ratlos'), h: 1.5, d: 1.2, fov: 52 }),
    nah(W(4, 'Dich'), 'studio', KS, 0, { k: k1('s_dich'), h: 1.44, d: 1.3, dx: 0.13, fov: 50, wisch: 0, zu: 1.35 }),

    E(S(5), 'studio', st(1.3, 1.9, 2.6), st(1.05, 1.8, 2.45), st(0.05, 0.95, -0.4), st(0.05, 0.98, -0.4), 54, { k: k1('s_stolz'), fuss: 'fuss' }),
    E(W(5, 'Er'), 'studio', st(-0.5, 0.95, 1.7), st(-0.38, 0.92, 1.35), st(0, 0.95, -0.2), st(0, 0.97, -0.2), 54, { k: k1('s_chill'), fuss: 'fuss', streck: 1, wisch: 0 }),
    det(W(5, 'Füße'), 'studio', st(0, 0.82, 0.3), V(0.1, 0.04, 1.2), { k: k1('s_chill'), fuss: 'fuss', fov: 52, wisch: 0 }),
    det(W(5, 'du'), 'studio', st(0, 0.9, 0.2), V(0, 0.12, 1.5), { k: k1('s_chill'), fuss: 'fuss', fov: 46, blitz: 1 }),
    HD(W(5, 'Fremde'), 'galerie', { d: 0.6 }),
    HD(W(5, 'zahlen'), 'galerie', { d: 0.46, wisch: 0, muenz: 1 }),

    E(S(6), 'studio', TI.clone().add(V(0.02, 1.5, 0.66)), TI.clone().add(V(0.02, 1.32, 0.56)), TI.clone().add(V(0, 0, 0.06)), TI.clone().add(V(0, 0, 0.04)), 52, { fotos: 1, meinSpiel: 1 }),
    det(W(6, 'fünfzig'), 'studio', TI.clone().add(V(0, 0.12, 0)), V(0.12, 0.42, 0.85), { fotos: 1, fov: 46, wisch: 0 }),
    det(S(7), 'studio', st(0.05, 0.86, 0.25), V(0.25, 0.12, 1.2), { k: k1('s_stolz'), fuss: 'socke', fov: 50 }),
    det(W(7, 'kostet'), 'studio', st(0.15, 0.86, 0.3), V(0.0, 0.05, 1.05), { k: k1('s_stolz'), fuss: 'socke', fov: 46, wisch: 0 }),

    E(S(8), 'kueche', ku(0.25, 1.5, 2.6), ku(0.15, 1.42, 2.25), ku(0, 1.0, -0.2), ku(0, 1.0, -0.2), 54, { k: k1('s_eklig'), fuss: 'fuss' }),
    det(W(8, 'Füße'), 'kueche', ku(0, 1.0, 0.25), V(-0.25, 0.25, 1.15), { k: k1('s_eklig'), fuss: 'fuss', fov: 54, wisch: 0, ohneM: 1 }),
    nah(W(8, 'Nudelsalat'), 'kueche', KK, -0.1, { k: k1('s_eklig'), h: 1.44, d: 0.9, zu: 1.05, fov: 54, wisch: 0, ohneM: 1 }),
    E(S(9), 'kueche', ku(0, 1.35, 2.3), ku(0, 1.3, 2.05), ku(0, 1.06, -0.2), ku(0, 1.08, -0.2), 54, { k: k1('s_hundert'), fuss: 'fuss', geldS: 1 }),
    E(W(9, 'Euro'), 'kueche', ku(-0.25, 1.4, 1.7), ku(-0.1, 1.4, 1.4), ku(0.42, 1.16, -0.7), ku(0.42, 1.18, -0.7), 54, { k: k1('s_hundert'), fuss: 'fuss', geldS: 1, isst: 1 }),

    E(S(10), 'studio', st(0.5, 1.4, 2.6), st(0.35, 1.32, 2.3), st(0.05, 0.98, -0.2), st(0.05, 1.0, -0.2), 54, { k: k1('s_jubel'), fuss: 'fuss', reich: 1 }),
    det(W(10, 'tausend'), 'studio', st(0, 0.82, 0.5), V(-0.2, 0.2, 1.25), { k: k1('s_jubel'), fuss: 'fuss', reich: 1, regen: 1, fov: 52, wisch: 0 }),
    E(S(11), 'studio', st(-0.25, 1.2, 2.2), st(-0.18, 1.2, 1.95), st(0, 1.1, -0.4), st(0, 1.12, -0.4), 52, { k: kk('s_krank'), reden: 1, fuss: 'fuss', reich: 1 }),
    E(W(11, 'euch'), 'buero', P('buero', 0.1, 1.5, 2.0), P('buero', 0.05, 1.48, 1.7), P('buero', 0, 1.34, -0.5), P('buero', 0, 1.36, -0.5), 52, { chef: kk('c_tel')[0], cP: CB }),
    nah(W(11, 'krank'), 'studio', KS, 0, { k: k1('s_krank_grins'), h: 1.5, d: 0.95, fov: 52 }),

    HD(S(12), 'liste', { d: 0.6 }),
    nah(W(12, 'kauft'), 'studio', KS, -0.12, { k: k1('s_pfeif'), h: 1.46, d: 1.25, fov: 52, reich: 1 }),
    HD(W(12, 'nur'), 'galerie', { d: 0.56, wisch: 0 }),
    HD(W(12, 'sieben'), 'galerie', { d: 0.3, wisch: 0, tief: 1 }),

    E(S(13), 'studio', st(-0.3, 1.3, 2.3), st(-0.2, 1.28, 2.05), st(0, 1.0, -0.2), st(0, 1.0, -0.2), 54, { k: k1('s_brief'), brief: 1, fuss: 'fuss', reich: 1 }),
    det(W(13, 'Wer'), 'studio', st(0, 0.92, -0.5), V(0.05, 0.08, 1.0), { k: k1('s_brief'), brief: 1, fov: 48, wisch: 0 }),
    nah(W(13, 'braucht'), 'studio', KS, 0.05, { k: k1('s_brief'), h: 1.42, lo: 0.1, d: 1.35, fov: 52, brief: 1, wisch: 0 }),
    HD(S(14), 'impressum', { d: 0.58, tipp: 1 }),
    E(S(15), 'studio', st(0.35, 1.3, 2.5), st(0.25, 1.25, 2.25), st(0, 0.95, 0), st(0, 0.97, 0), 54, { k: k1('s_oh'), block: 1, reich: 1 }),
    det(W(15, 'fünfzigtausend'), 'studio', st(0, 0.76, 0.3), V(0.15, 0.18, 1.2), { k: k1('s_oh'), block: 1, reich: 1, fov: 46, wisch: 0 }),
    nah(W(15, 'Bußgeld'), 'studio', KS, 0.1, { k: k1('s_oh'), h: 1.48, d: 1.0, fov: 50, wisch: 0 }),

    HD(S(16), 'impressum', { d: 0.5 }),
    E(S(17), 'flur', fl(0.15, 1.45, 2.2), fl(0.1, 1.45, 1.8), fl(0, 1.3, -1.4), fl(0, 1.32, -1.4), 58, { tuer: 0, chef: ['c_tel'], cP: fl(0.05, 0, -1.95), dunkelC: 1, k: k1('k_oh'), kP: fl(-0.42, 0, 0.0) }),
    E(W(17, 'klingelt'), 'flur', fl(0.5, 1.7, 0.1), fl(0.5, 1.72, -0.15), fl(0.62, 1.85, -1.4), fl(0.62, 1.87, -1.4), 50, { tuer: 0, chef: ['c_tel'], cP: fl(0.05, 0, -1.95), dunkelC: 1, wisch: 0 }),

    E(S(18), 'flur', fl(0.1, 1.3, 1.9), fl(0.05, 1.3, 1.55), fl(0, 1.2, -1.4), fl(0, 1.22, -1.4), 56, { tuer: 1, chef: ['c_handy'], cP: fl(0, 0, -1.75), dunkelC: 1 }),
    E(W(18, 'vor'), 'flur', fl(0, 0.7, 0.6), fl(0, 0.8, 0.35), fl(0, 1.3, -1.6), fl(0, 1.4, -1.6), 58, { tuer: 1, chef: ['c_handy'], cP: fl(0, 0, -1.6), dunkelC: 1, wisch: 0 }),
    nah(W(18, 'euer'), 'flur', CF, 0.05, { tuer: 1, chef: kk('c_handy')[0], cP: CF, reden: 1, h: 1.45, d: 1.5, dx: 0.2, fov: 54, zu: 1.2 }),

    E(S(19), 'flur', fl(0.1, 1.4, 1.35), fl(0.06, 1.38, 1.15), fl(0.03, 1.3, -0.8), fl(0.03, 1.32, -0.8), 54, { tuer: 1, chef: kk('c_bild')[0], cP: CF, reden: 1, bild7: 1 }),
    det(W(19, 'Bild'), 'flur', B7.clone().add(V(0, 0.17, 0)), V(0.02, 0.06, 1.15), { tuer: 1, chef: ['c_bild'], cP: CF, bild7: 1, fov: 46, wisch: 0 }),
    E(S(20), 'flur', fl(0.1, 1.45, 1.0), fl(0.05, 1.45, 0.8), fl(0.05, 1.45, -1.0), fl(0.08, 1.3, -0.95), 54, { tuer: 1, chef: ['c_zeigt'], cP: CF }),
    E(W(20, 'deine'), 'flur', fl(0.03, 1.5, 0.62), fl(0.03, 1.02, 0.55), fl(0.03, 0.05, 0.34), fl(0.03, 0.05, 0.36), 50, { tuer: 1, mein: 'boden', finger: 1 }),

    nah(S(21), 'flur', KF, 0.25, { tuer: 1, k: kk('k_fuenfer'), kP: KF, h: 1.45, d: 1.35, dx: 0.17, fov: 54 }),
    HD(W(21, 'hat'), 'ende', { set: 'flur', d: 0.52, tuer: 1 }),
    nah(S(22), 'flur', CF, 0, { tuer: 1, chef: ['c_riss'], cP: CF, h: 1.4, d: 1.95, fov: 56 }),
    E(S(23), 'flur', fl(0.2, 1.45, 1.8), fl(0.15, 1.42, 1.6), fl(-0.05, 1.25, -0.5), fl(-0.05, 1.25, -0.5), 56, { tuer: 1, chef: ['c_riss'], cP: fl(0.28, 0, -0.95), k: k1('k_oh'), kP: fl(-0.38, 0, -0.3), wisch: 0 }),

    E(S(24), 'studio', ...FS, 52, { k: k1('s_knips'), fuss: 'mein', top: 1 }),
    det(W(24, 'dich'), 'studio', st(0, 0.86, 0.3), V(0.1, 0.12, 1.15), { k: k1('s_knips'), fuss: 'mein', top: 1, fov: 48, wisch: 0 }),
    E(W(24, 'fünf'), 'studio', st(0.2, 1.1, 1.9), st(0, 1.12, 2.4), st(0, 1.08, -0.4), st(0, 1.06, -0.2), 52, { k: k1('s_knips'), fuss: 'mein', top: 1, wisch: 0 }),
  ].sort((a, b) => a.ab - b.ab);

  // Leuchtschrift nur, wenn sie ganz unter dem Untertitel steht (sonst zwei Schriften übereinander)
  for (const s of EIN) s.neon = !s.handy && [[s.cv, s.lv], [s.cb, s.lb]].every(([c, l]) => { cam.position.copy(c); cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(l); cam.updateMatrixWorld(true); const y = 960 - 960 * st(0, 2.04, -1.7).project(cam).y; return y > (s.ab < S(1) ? 440 : 350); });
  // Blitze: Kamera löst aus (höchstens zwei pro Sekunde)
  const BL = [0.12, W(0, 'Fußbilder') + 0.1, S(1) + 0.32, W(5, 'du') + 0.45, W(5, 'du') + 0.95, S(24) + 0.25, W(24, 'dich') + 0.2, W(24, 'fünf') + 0.45];
  const T = { chat: W(3, 'Ich'), kauf: wt(2, 'Euro'), eure: W(16, 'eure'), block: wt(15, 'fünfzigtausend') - 0.02, klopf: wt(17, 'klingelt'), auf: S(18), sieben: wt(19, 'sieben') + 0.05, zehn: S(6) + 0.08, fuenfzig: wt(6, 'fünfzig'), brief: S(13) };
  const neu = (z, werte, t2) => { let a = false; for (const [q, v] of Object.entries(werte)) if (z[q] !== v) { z[q] = v; a = true; } if (a) t2.userData.neu(); };
  const amKopf = (m, x, y, z, gr, dreh = 0) => { m.position.set(x, y, z); m.rotation.set(0, 0, dreh); m.scale.setScalar(gr); };

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt, dt = t - a0;
    const { set } = s;
    for (const [n, g] of Object.entries(SETS)) g.visible = n === set;
    const k = raus(dt / Math.max(0.3, a1 - a0) * 1.05);
    cam.position.copy(s.cv).lerp(s.cb, k);
    const blick = s.lv.clone().lerp(s.lb, k);
    if (s.tief) { blick.add(V(-0.052, -0.026, 0)); cam.position.add(V(-0.052, -0.026, 0)); } // auf Bild 7 im Handy
    let w = 0; const nahF = Math.min(1, cam.position.distanceTo(blick));
    if (s.wisch) { const q = clamp(dt / 0.2); blick.add(V(-(1 - raus(q)) * 0.5 * nahF, 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - blick.x, cam.position.z - blick.z))); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF, 0));
    for (const [b, a] of [[T.chat, 0.02], [W(4, 'Dich'), 0.025], [T.block + 0.16, 0.045], [T.klopf, 0.02], [W(18, 'Chef'), 0.03], [T.sieben, 0.02], [S(23), 0.03], [W(9, 'Zweihundert'), 0.015]]) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * a * nahF * (1 - (t - b) / 0.3), Math.cos(t * 77) * a * nahF * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    const blitz = BL.reduce((a, b) => (t >= b ? Math.max(a, Math.exp(-(t - b) * 12)) : a), 0); finish.uniforms.blitz.value = blitz;
    const fokAbstand = cam.position.distanceTo(s.fok);
    bokeh.uniforms.focus.value = fokAbstand; bokeh.uniforms.aperture.value = s.handy ? 0.006 : fokAbstand < 1 ? 0.0022 : 0.0012;
    hemi.intensity = 1.05; sonne.intensity = 1.9; szene.environmentIntensity = 0.7;
    const grau = (m, f = 1) => m.material.color.set('#f2eee8').multiplyScalar(f);
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.4)); sonne.target.updateMatrixWorld();
    const auf = s.reden && Math.sin(t * 21) + Math.sin(t * 13.7) * 0.6 > -0.1;
    for (const m of [kumpel, chef, mitb, fL, fR, mL, mR, ...halter]) m.visible = false;

    // Figuren
    if (s.k) {
      const p = (s.kP ?? (set === 'kueche' ? KK : KS)).clone(), n0 = s.k[0];
      if (n0[0] === 's_jubel') p.y += Math.abs(Math.sin(t * 9)) * 0.05;
      zeigeFigur(kumpel, n0[auf && n0[1] ? 1 : 0], p, cam, { zeit: t }); grau(kumpel);
      if (/krank|husten/.test(n0[0])) kumpel.rotation.z += Math.max(0, Math.sin(t * 11)) * 0.05;
      if (n0[0] === 's_ratlos') kumpel.rotation.y += Math.sin(t * 13) * 0.32;
      if (n0[0] === 's_dich') { const q = backOut(dt / 0.25); kumpel.scale.multiplyScalar(0.94 + q * 0.06); }
    }
    if (s.chef) { const p = s.cP.clone(); if (s.ab === S(18)) p.z += dt * 0.12; zeigeFigur(chef, s.chef[auf && s.chef[1] ? 1 : 0], p, cam, { zeit: t }); grau(chef, s.dunkelC ? 0 : 1); D.hell.color.set(s.dunkelC ? '#fff3cf' : '#a8b7a2'); }
    if (set === 'kueche' && !s.ohneM) { const q = s.isst ? raus(dt / 0.5) : 0; zeigeFigur(mitb, Math.sin(t * 5) > 0 ? 'm_isst' : 'm_kaut', ku(0.62, 0, -1.25), cam, { zeit: t * 1.4 }); grau(mitb, 0.94 + q * 0.06); }

    // Füße auf dem Kissen oder in der Schüssel, Beine dahinter
    D.beine.forEach((g, i) => { g.visible = !!s.fuss && (i ? 'kueche' : 'studio') === set && s.fuss !== 'mein'; });
    D.meinB.visible = s.fuss === 'mein';
    if (s.fuss) {
      const kue = set === 'kueche', mein = s.fuss === 'mein', q = s.streck ? backOut(dt / 0.35) : 1;
      (mein ? [mL, mR] : [fL, fR]).forEach((m, i) => {
        const li = i ? 1 : -1, z = [0, 1, 2, 1][Math.floor(t * 7 + i * 2) % 4];
        zeigeBild(m, s.fuss === 'socke' && i ? 'socke' : `${mein ? (i ? 'meinr' : 'mein') : 'fuss'}_${z}`);
        const p = kue ? ku(li * 0.2, 0.93, 0.2) : st(li * (mein ? 0.2 : 0.27), mein ? 0.79 : 0.79, 0.24 - (1 - q) * 0.5);
        m.position.copy(p); m.rotation.set(-0.06, Math.atan2(cam.position.x - p.x, cam.position.z - p.z) * 0.8, -li * (mein ? 0.12 : 0.2) + Math.sin(t * 5 + i * 1.8) * 0.05); m.scale.set(-li * (kue ? 0.92 : 1), kue ? 0.92 : 1, 1);
        if (s.fuss === 'socke' && i) { const u = backOut(dt / 0.3); if (s.ab === S(7)) m.scale.y = 0.4 + u * 0.6; }
      });
    }
    // Deine Füße: Suchspiel am unteren Bildrand (Tisch) und im Flur von oben
    if (s.mein || s.meinSpiel) [mL, mR].forEach((m, i) => { const li = i ? 1 : -1; zeigeBild(m, `mein${i ? 'r' : ''}_${s.mein ? [0, 1, 2, 1][Math.floor(t * 8) % 4] : 0}`); const boden = !!s.mein; m.position.copy(boden ? fl(li * 0.15 + 0.03, 0.02, 0.42) : TI.clone().add(V(li * 0.12, -0.44, 0.66))); m.rotation.set(-Math.PI / 2, 0, -li * 0.1); m.scale.set(-li * 0.72, 0.72, 1); });

    // Studio-Requisiten
    if (set === 'studio') {
      D.plakat.visible = !s.top; D.plakatTop.visible = !!s.top;
      const ta = Math.floor(t * 9) % 31; D.neon.material.color.setScalar(ta === 3 ? 0.55 : 1); D.neon.visible = s.neon;
      D.leine.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.6 + i) * 0.05; });
      D.fotos.forEach((m, i) => { m.visible = !!s.fotos; const q = clamp((t - T.zehn - i * 0.06) / 0.16), z = V((i % 4 - 1.5) * 0.15 + Math.sin(i * 3.1) * 0.02, 0.004 + i * 0.002, (Math.floor(i / 4) - 1) * 0.19 + 0.1 + Math.sin(i * 5) * 0.015); if (q <= 0) { m.visible = false; return; } m.position.copy(TI).add(z).add(V(0, (1 - q) * 0.7, 0)); m.rotation.set(-Math.PI / 2, 0, Math.sin(i * 2.7) * 0.3 + (1 - q) * 1.5); });
      const h50 = s.fotos ? backOut((t - T.fuenfzig) / 0.3) : 0; D.stapel5.forEach((m, i) => { m.visible = h50 > 0.02; const h = 0.09 * h50 * (i ? 0.7 : 1); m.scale.y = Math.max(0.01, h); m.position.copy(TI).add(V(-0.1 + i * 0.22, 0.02 + h / 2, 0.03)); m.rotation.y = 0.15 - i * 0.4; });
      const hops = Math.max(0, Math.sin(clamp((t - T.block - 0.16) / 0.35) * Math.PI)) * 0.1, waechst = s.ab === S(10) ? raus(dt / 0.6) : 1;
      D.stapel100.forEach((m, i) => { m.visible = !!s.reich; const h = [0.17, 0.12, 0.2, 0.09, 0.14][i] * waechst; m.scale.y = Math.max(0.01, h); m.position.copy(st([-0.42, -0.24, 0.42, 0.24, 0.6][i], (i === 4 ? 0.0 : 0.02) + h / 2 + (s.block ? hops : 0), [0.62, 0.72, 0.62, 0.74, 0.5][i])); m.rotation.y = Math.sin(i * 2.3) * 0.3; });
      D.block.visible = !!s.block && t > T.block - 0.02; if (D.block.visible) { const q = clamp((t - T.block) / 0.16); D.block.position.copy(st(0, 0.55 + (1 - q * q) * 1.3, 0.14)); D.block.rotation.set(0, 0, (1 - q) * 0.3); D.block.scale.set(1, 1 - Math.exp(-Math.max(0, t - T.block - 0.16) * 12) * 0.15 * (q >= 1), 1); }
      D.brief.visible = !!s.brief; if (s.brief) { D.brief.scale.setScalar(0.72); D.brief.position.copy(st(0, 0.8 + Math.sin(t * 17) * 0.004, -0.62)); D.brief.rotation.set(-0.08, 0, Math.sin(t * 19) * 0.02); }
      D.preisZ.visible = s.fuss === 'socke'; if (D.preisZ.visible) { D.preisZ.position.copy(st(0.04, 0.68, 0.4)); D.preisZ.rotation.set(0, 0, -0.15 + Math.sin(t * 6) * 0.1); }
    }
    D.salatGeld.forEach((m) => { m.visible = !!s.geldS; });
    // Flur
    if (set === 'flur') {
      D.tuer.rotation.y = s.tuer ? (s.ab === S(18) ? 1.75 * raus(dt / 0.35) : 1.75) : t > T.klopf ? Math.sin(t * 60) * 0.006 : 0;
      D.glocke.rotation.z = t >= T.klopf && t < S(18) ? Math.sin(t * 55) * 0.35 : 0;
      D.bild7.visible = !!s.bild7; D.kleber.visible = !!s.bild7;
      if (s.bild7) { D.bild7.position.copy(B7L); D.bild7.rotation.set(-0.06, 0, Math.sin(t * 3) * 0.03); const f = Math.max(0, t - T.sieben); D.kleber.position.copy(B7L).add(V(f * 0.12, 0.04 - 2.6 * f * f, 0.02 + f * 0.35)); D.kleber.rotation.set(f * 3, 0, -f * 2.6); }
    }
    // Handy in deiner Hand
    D.handy.visible = !!s.handy;
    if (s.handy) {
      const m = s.handy, c = { preis: [t >= T.kauf ? 1 : 0], chat: [t >= T.chat ? 1 : 0], galerie: [t < S(12) ? clamp(Math.floor((t - W(5, 'Fremde')) / 0.07), 1, 9) : 9], ende: [clamp(Math.floor((t - W(21, 'hat')) / 0.05) + 1, 1, 9)], liste: [clamp(Math.floor((t - S(12)) / 0.18) + 1, 1, 5)], impressum: [t < S(15) ? clamp(Math.floor((t - S(14)) / 0.042), 0, 20) : t < T.eure ? 20 : 22] }[m][0];
      neu(hz, { m, n: c }, handyTex);
      const hp = set === 'flur' ? HF : HP, stoss = m === 'chat' && t >= T.chat ? Math.exp(-(t - T.chat) * 8) : m === 'impressum' && t >= T.eure ? Math.exp(-(t - T.eure) * 8) : 0;
      D.handy.position.copy(hp); D.handy.rotation.set(-0.08, Math.sin(t * 1.5) * 0.05, 0.02 + Math.sin(t * 60) * 0.02 * stoss); D.handy.scale.setScalar(1 + stoss * 0.08);
      const [ha, d1, ...fi] = halter; zeigeBild(ha, 'arm'); grau(ha); ha.position.copy(hp).add(V(0.02, -0.2, -0.03)); ha.rotation.set(0, 0, 0.12); ha.scale.setScalar(0.62);
      [d1, ...fi].forEach((f, i) => { f.visible = true; f.position.copy(hp).add(i ? V(0.077, -0.055 - i * 0.026, 0.005) : V(-0.077, -0.1, 0.008)); f.rotation.set(0, 0, i ? Math.PI / 2 : 0.5); });
    }
    // Münzen und Geldregen
    D.muenzen.forEach((m, i) => { m.visible = !!s.muenz; if (!m.visible) return; const q = dt - i * 0.02, a = i * 2.4; m.position.copy(HP).add(V(Math.sin(a) * (0.03 + q * 0.3), 0.02 + q * (0.55 + (i % 3) * 0.12) - 1.5 * q * q, 0.03 + q * 0.22)); m.rotation.set(q * 9 + i, 0, q * 7); if (q < 0) m.visible = false; });
    D.regen.forEach((m, i) => { m.visible = !!s.regen; if (!m.visible) return; const y = 1.9 - ((t * 1.3 + i * 0.37) % 1.7); m.position.copy(st(Math.sin(i * 2.1) * 0.6, y, 0.5 + Math.cos(i * 1.7) * 0.45)); m.rotation.set(t * 4 + i, t * 3 + i * 2, i); });

    // Vor der Linse: deine Hände mit der Kamera, der Finger des Chefs
    kam.visible = !!s.kam; if (s.kam) { zeigeBild(kam, 'kamera'); grau(kam); const r = blitz * 0.012; amKopf(kam, s.kam === 2 ? 0.0 : 0.045, (s.kam === 2 ? -0.13 : -0.235) + Math.sin(t * 2.6) * 0.004 + r, -0.72, s.kam === 2 ? 0.62 : 0.4, Math.sin(t * 1.9) * 0.02 - 0.03); }
    finger.visible = !!s.finger; if (s.finger) { zeigeBild(finger, 'chefhand'); grau(finger); const q = backOut(dt / 0.3); amKopf(finger, 0.03, 0.42 - q * 0.26, -0.62, 0.62, Math.PI + Math.sin(t * 8) * 0.03); }
    tippf.visible = !!s.tipp; if (s.tipp) { zeigeBild(tippf, 'hand'); grau(tippf); amKopf(tippf, 0.06 + Math.sin(t * 9) * 0.03, -0.17 + Math.abs(Math.sin(t * 17)) * 0.012, -0.44, 0.34, 0.35); }
    comp.render();
  }

  const zustand = { t: 0 };
  addEventListener('load', () => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); }); // Fußbilder in den Texturen brauchen die geladenen Sprites
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
