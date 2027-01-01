// 3D-Szene Folge 28 „Eine Schachtel Nichts“: Wohnzimmer, Papas Zimmer, Laden, Straße und Amerika auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/palettensofa/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
// Laufgag: Der Mann vom Finanzamt ist in 14 Einstellungen versteckt (easter-eggs.md), die Poster reden mit dem Zuschauer.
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
const OX = { wohn: 0, papa: 60, laden: 120, strasse: 180, usa: 240 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile

// ---------- Kästen und Formen: ein Netz mit Eckenfarben, dazu eine Tuschekontur aus größeren Rückseiten ----------
// Teil: [Breite, Höhe, Tiefe, [x, y, z], Farbe, Rundung = 0, Matrix] oder { g: Geometrie, M: Matrix, f: Farbe }
function kasten(teile, d = 0.007) {
  const mach = (q) => {
    const p = [], n = [], c = [], f = new THREE.Color();
    for (const t0 of teile) {
      let g, farbe;
      if (t0.g) { g = (t0.g.index ? t0.g.toNonIndexed() : t0.g.clone()); if (t0.M) g.applyMatrix4(t0.M); const a = g.attributes; for (let i = 0; i < a.position.count; i++) a.position.setXYZ(i, a.position.getX(i) + a.normal.getX(i) * q, a.position.getY(i) + a.normal.getY(i) * q, a.position.getZ(i) + a.normal.getZ(i) * q); farbe = t0.f; }
      else { const [w, h, t, [x, y, z], fa, rd = 0, M] = t0; const g0 = rd ? new RoundedBoxGeometry(w + 2 * q, h + 2 * q, t + 2 * q, 2, rd + q) : new THREE.BoxGeometry(w + 2 * q, h + 2 * q, t + 2 * q); g = g0.index ? g0.toNonIndexed() : g0; g.translate(x, y, z); if (M) g.applyMatrix4(M); farbe = fa; }
      f.set(farbe); const a = g.attributes;
      for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); c.push(f.r, f.g, f.b); }
    }
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g;
  };
  return { koerper: mach(0), kontur: mach(d) };
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s));
const kunststoff = (o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5, ...o });
const kontur = (o = {}) => new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, ...o });
const einzeln = (g) => gruppe(() => { netz(g.koerper, kunststoff()); innen(netz(g.kontur, kontur())); });
// Viele gleiche Teile: Liste aus { p, s, r }
const schar = (g, max) => { const mk = [new THREE.InstancedMesh(g.koerper, kunststoff(), max), new THREE.InstancedMesh(g.kontur, kontur(), max)]; mk[0].castShadow = mk[0].receiveShadow = true; for (const m of mk) { m.frustumCulled = false; m.count = 0; G.add(m); } return (lagen) => mk.forEach((m) => { m.count = Math.min(max, lagen.length); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); lagen.slice(0, max).forEach(({ p, s = 1, r = [0, 0, 0] }, i) => m.setMatrixAt(i, M.compose(p, q.setFromEuler(e.set(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)))); m.instanceMatrix.needsUpdate = true; }); };
const tafel = (w, h, malen, d = 0.02) => gruppe(() => { kiste(w + 0.012, h + 0.012, d, INK, 0, 0, 0, 0, 0.006); innen(flaeche(w, h, new THREE.MeshStandardMaterial({ map: tex(Math.round(w * 1400), Math.round(h * 1400), malen), roughness: 0.8 }), 0, 0, d / 2 + 0.002)); });
const schild = (t, f = '#ffd21f', c = INK) => (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = w * 0.02; g.strokeRect(0, 0, w, h); text(g, t, w / 2, h * 0.7, h * 0.56, c); };

// ---------- Die Schachtel: Ursprung unten Mitte, 0,34 × 0,2 × 0,26 ----------
const TUERKIS = '#17b8a6', BAND = '#fff0c4', PAPPE = '#cf9657';
const unterteil = (f, inn, band) => kasten([[0.33, 0.012, 0.25, [0, 0.006, 0], inn], ...[-1, 1].flatMap((s) => [[0.34, 0.2, 0.012, [0, 0.1, s * 0.124], f], [0.012, 0.2, 0.25, [s * 0.164, 0.1, 0], f]]), ...(band ? [[0.055, 0.19, 0.27, [0, 0.096, 0], BAND]].flatMap(([w, h, t, [x, y], b]) => [-1, 1].map((s) => [w, h, 0.01, [x, y, s * 0.13], b])) : [[0.1, 0.012, 0.004, [-0.08, 0.05, 0.131], '#8a5a2c'], [0.07, 0.012, 0.004, [-0.095, 0.03, 0.131], '#8a5a2c']])]);
const haube = (f, band) => kasten([[0.364, 0.06, 0.284, [0, 0.03, 0], f, 0.006], ...(band ? [[0.057, 0.062, 0.292, [0, 0.0305, 0], BAND], [0.37, 0.062, 0.05, [0, 0.0303, 0], BAND]] : [])]);
const SCHLEIFE = kasten([...[-1, 1].flatMap((s) => [{ g: new THREE.TorusGeometry(0.036, 0.015, 10, 22), M: M4(s * 0.055, 0.035, 0, 0, 0, s * 0.35).multiply(new THREE.Matrix4().makeScale(1.35, 0.85, 1.5)), f: '#fff6dc' }]), { g: new THREE.SphereGeometry(0.03, 14, 10), M: M4(0, 0.03, 0.004), f: '#fff6dc' }], 0.006);

// ---------- Poster: Text, Farbe, Schrift ----------
const POSTER = {
  sophie: ['#ffd1dc', ['ICH LIEBE', 'SOPHIE', 'RAIN ♥']], tim: ['#bfe3ff', ['ICH LIEBE', 'TIMGIOH', '♥']],
  nichts: ['#fff3c9', ['HIER', 'HÄNGT', 'NICHTS']], noch: ['#fff3c9', ['IMMER', 'NOCH', 'NICHTS']], lesen: ['#ffe08a', ['HÖR AUF', 'POSTER', 'ZU LESEN']],
  passiert: ['#fff3c9', ['GLEICH', 'PASSIERT', 'NICHTS']], deko: ['#d9f2c7', ['ICH BIN', 'NUR', 'DEKO']], oft: ['#ffd21f', ['WIE OFT', 'WAR ER', 'DA?']],
};
const posterBild = ([f, zeilen]) => (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(0, 0, w, h); zeilen.forEach((z, i) => { let gr = h * 0.25; g.font = `900 ${gr}px ${SCHRIFT}`; gr *= Math.min(1, (w * 0.86) / g.measureText(z).width); text(g, z, w / 2, h * (0.3 + i * 0.27), gr, INK); if (z.includes('♥')) { g.fillStyle = '#e23d4d'; g.textAlign = 'left'; const b = g.measureText(z).width, v = g.measureText(z.slice(0, -1)).width; g.fillText('♥', w / 2 - b / 2 + v, h * (0.3 + i * 0.27)); } }); };

// ---------- Inserat auf dem Laptop ----------
const inserat = (amt) => (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8743f'; g.fillRect(0, 0, w, h * 0.11); const li = (t, x, y, gr, f = INK, ge = 900) => { g.textAlign = 'left'; g.fillStyle = f; g.font = `${ge} ${gr}px ${SCHRIFT}`; g.fillText(t, x, y); };
  li('INSERAT NR. 0', w * 0.04, h * 0.08, h * 0.06, '#fff'); li('25:61', w * 0.82, h * 0.08, h * 0.055, '#fff');
  rund(g, w * 0.04, h * 0.15, w * 0.38, h * 0.4, 16, '#ffe3a0'); male(g, 'kiste', w * 0.23, h * 0.36, h * 0.34);
  li('NICHTS', w * 0.46, h * 0.25, h * 0.11); li('neu, nie benutzt', w * 0.46, h * 0.33, h * 0.055, '#7a6a58', 700); li('10 €', w * 0.46, h * 0.455, h * 0.13, ROT); li('Lieferumfang: keiner', w * 0.46, h * 0.54, h * 0.048, '#7a6a58', 700);
  const st = (n, y, t) => { li('★'.repeat(n), w * 0.04, y, h * 0.06, '#f3a21e'); if (n < 5) { g.globalAlpha = 0.25; li('★'.repeat(5 - n), w * 0.04 + n * h * 0.0502, y, h * 0.06, '#7a6a58'); g.globalAlpha = 1; } li(t, w * 0.34, y, h * 0.052, INK, 700); };
  st(5, h * 0.65, '„Genau wie beschrieben.“'); st(1, h * 0.74, '„War was drin.“');
  if (amt) { rund(g, w * 0.04, h * 0.79, w * 0.92, h * 0.17, 22, '#ffe08a'); g.save(); g.beginPath(); g.arc(w * 0.13, h * 0.875, h * 0.07, 0, 7); g.fillStyle = '#9fb38a'; g.fill(); g.clip(); male(g, 'a_zu', w * 0.13, h * 1.06, h * 0.66); g.restore(); li('Schaut gerade zu:', w * 0.23, h * 0.855, h * 0.046, '#7a6a58', 700); li('1 FINANZAMT', w * 0.23, h * 0.93, h * 0.068); }
};
// Deckel von oben mit den vier Wörtern, zeigen 0–4, balken: geschwärzt
const WOERTER4 = [['Du', 0.14, 0.42], ['wolltest', 0.62, 0.42], ['ja', 0.2, 0.78], ['nichts.', 0.58, 0.78]], WB = [0.2, 0.52, 0.16, 0.48];
let deckelStand = { zeigen: 0, linien: 0, balken: 0 };
const deckelBild = (g, w, h) => {
  g.fillStyle = TUERKIS; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 8; g.strokeRect(26, 26, w - 52, h - 52);
  WOERTER4.forEach(([t, x, y], i) => { const { zeigen, linien, balken } = deckelStand, b = WB[i] * w, l = x * w - b / 2, k = clamp(zeigen - i), q = clamp(linien - i);
    if (q) { g.strokeStyle = '#fff8e4'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(l, y * h + 24); g.lineTo(l + b * q, y * h + 24); g.stroke(); }
    if (k) { g.save(); g.beginPath(); g.rect(l - 20, 0, (b + 40) * k, h); g.clip(); g.fillStyle = '#fff8e4'; g.textAlign = 'center'; g.font = `400 ${h * 0.29}px 'Patrick Hand', ${SCHRIFT}`; g.fillText(t, x * w, y * h); g.restore(); }
    if (balken) { g.fillStyle = INK; g.fillRect(l, y * h - h * 0.19, b, h * 0.22); } });
};
let jahr = 2017, zahl = 0;

function baueOrte(szene) {
  G = szene;
  const putz = (a, b, rep) => tex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); rausch(g, w, h, 260, () => b, 9); }, rep);
  const himmel = (z, malen, w = 12, h = 7, y = 2.2) => innen(flaeche(w, h, new THREE.MeshBasicMaterial({ map: tex(1024, 600, malen), color: '#d8dce0', fog: false }), 0, y, z));
  const tagHimmel = (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#8fd0f5'); v.addColorStop(0.7, '#fdf3d6'); g.fillStyle = v; g.fillRect(0, 0, w, h); };
  const haeuser = (g, w, h, f = ['#f3cfa0', '#f0b9a0', '#cfe0c0', '#f6dfa6', '#d9c7e6']) => { for (let i = 0; i < 9; i++) { const x = i * 122 - 20, hh = 150 + (i * 53) % 70; g.fillStyle = f[i % 5]; g.fillRect(x, 460 - hh, 118, hh); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x - 6, 460 - hh); g.lineTo(x + 59, 396 - hh); g.lineTo(x + 124, 460 - hh); g.fill(); g.fillStyle = '#8fc4de'; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) g.fillRect(x + 22 + a * 46, 480 - hh + b * 56, 28, 34); } };
  const topf = (x, y, z, s) => gruppe((g) => { g.position.set(x, y, z); g.scale.setScalar(s); zyl(0.15, 0.11, 0.26, '#e8743f', 0, 0.13, 0); for (let i = 0; i < 11; i++) { const b = netz(new THREE.SphereGeometry(0.1, 10, 8), i % 2 ? '#4f9d58' : '#6fbb62', Math.sin(i * 2.4) * 0.15, 0.42 + i * 0.06, Math.cos(i * 2.4) * 0.1); b.scale.set(0.8, 1.6, 0.5); b.rotation.z = Math.sin(i * 2.4) * 0.7; } });
  const stehlampe = (x, z) => { zyl(0.15, 0.17, 0.03, INK, x, 0.015, z); zyl(0.012, 0.012, 1.45, INK, x, 0.75, z, 10); netz(new THREE.CylinderGeometry(0.13, 0.21, 0.26, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffb84a', emissiveIntensity: 0.5, side: THREE.DoubleSide }), x, 1.52, z); };

  // ---- Wohnzimmer: Streifentapete, Fenster, Anrichte als Arbeitsfläche, Regalwand rechts
  ort(szene, 'wohn', () => {
    flaeche(12, 8, leinwand(dielen('#d9a873', '#a87446', [4, 4])), 1, 0, 0, -Math.PI / 2);
    wandLoch(12, 3.6, [0.95, 0.95, 1.0, 1.15], -2.2, leinwand(streifen('#ffe3a8', '#ffd78c', [5, 1]))); innen(kiste(12, 0.12, 0.05, '#ffffff', 0, 0.06, -2.13));
    for (const s of [-1, 1]) innen(kiste(0.07, 1.25, 0.14, '#ffffff', 0.95 + s * 0.53, 1.52, -2.15)); for (const y of [0.95, 2.12]) innen(kiste(1.15, 0.07, 0.18, '#ffffff', 0.95, y, -2.14)); innen(kiste(0.04, 1.15, 0.06, '#ffffff', 0.95, 1.52, -2.17)); innen(kiste(1.0, 0.04, 0.06, '#ffffff', 0.95, 1.6, -2.17));
    himmel(-7, (g, w, h) => { tagHimmel(g, w, h); haeuser(g, w, h); g.fillStyle = '#86bd6c'; g.fillRect(0, 455, w, h); });
    D.anrichte = gruppe(() => { const m = holz('#e0a05a'); kiste(1.9, 0.7, 0.62, m, 0, 0.35, 0.05); kiste(2.0, 0.05, 0.72, holz('#f0bd78'), 0, 0.725, 0.05, 0, 0.012); for (const x of [-0.48, 0.48]) { kiste(0.88, 0.26, 0.02, holz('#eab06a'), x, 0.5, 0.365, 0, 0.01); kugel(0.022, STAHL, x, 0.5, 0.385); } });
    D.vorhang = gruppe(() => { for (let i = 0; i < 5; i++) { const z = zyl(0.07, 0.085, 2.45, i % 2 ? '#e2574c' : '#ef6a5c', 0.42 + i * 0.115, 1.27, -1.95, 14); z.scale.z = 0.7; } kiste(1.9, 0.04, 0.04, '#8a5a32', 0.9, 2.52, -1.95); });
    D.pflanze = topf(0, 0, 0, 1);
    for (const y of [1.06, 1.66]) kiste(1.9, 0.045, 0.34, holz('#b97a45'), 3.3, y, -2.0); // Regalwand
    [['#e23d4d', 0.24], ['#2c8fd6', 0.28], ['#ffd23f', 0.22], ['#2bb3a3', 0.27], ['#8d6fc0', 0.25], ['#ff8a5c', 0.21]].forEach(([f, h], i) => kiste(0.055, h, 0.18, f, 2.82 + i * 0.062, 1.683 + h / 2, -2.0, 0, 0.004)); topf(3.66, 1.683, -2.0, 0.42);
    gruppe((g) => { g.position.set(2.88, 1.083, -1.97); const m = phys({ color: '#f3b72e', metalness: 0.5, roughness: 0.3 }); kiste(0.12, 0.05, 0.1, '#6b3a14', 0, 0.025, 0); zyl(0.014, 0.02, 0.07, m, 0, 0.08, 0); zyl(0.07, 0.035, 0.11, m, 0, 0.17, 0); for (const s of [-1, 1]) netz(new THREE.TorusGeometry(0.028, 0.008, 8, 18), m, s * 0.075, 0.18, 0); const q = tafel(0.06, 0.06, (g, w, h) => { g.fillStyle = '#fff3c9'; g.fillRect(0, 0, w, h); text(g, '2.', w / 2, h * 0.76, h * 0.72, INK); }, 0.004); q.position.set(0, 0.175, 0.066); });
    { const q = tafel(0.2, 0.25, (g, w, h) => { g.fillStyle = '#cfe0c0'; g.fillRect(0, 0, w, h); male(g, 'a_zu', w / 2, h * 1.18, h * 2.2); g.strokeStyle = '#8a5a32'; g.lineWidth = 34; g.strokeRect(0, 0, w, h); }); q.position.set(3.72, 1.215, -1.95); q.rotation.set(-0.08, -0.1, 0); }
    D.laptop = gruppe(() => { kiste(0.72, 0.03, 0.4, '#8a93a5', 0, 0.765, 0.16, 0, 0.01); for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) innen(kiste(0.045, 0.01, 0.045, INK, -0.27 + j * 0.054, 0.782, 0.06 + i * 0.054, 0, 0.004)); gruppe((g) => { g.position.set(0, 0.78, -0.04); g.rotation.x = -0.16; kiste(0.74, 0.56, 0.025, '#5a6274', 0, 0.28, -0.016, 0, 0.012); D.schirm = [0, 1].map((a) => innen(flaeche(0.69, 0.51, new THREE.MeshBasicMaterial({ map: tex(1400, 1034, inserat(a)), toneMapped: false, color: '#ececec' }), 0, 0.285, 0))); }); });
    // Großer Deckel, liegt auf der Anrichte oder wird gehalten
    D.deckelTex = tex(1000, 760, deckelBild);
    D.gross = gruppe(() => { kiste(0.6, 0.05, 0.456, INK, 0, 0, 0, 0, 0.012); innen(kiste(0.586, 0.056, 0.442, TUERKIS, 0, 0.001, 0, 0, 0.01)); innen(flaeche(0.575, 0.437, new THREE.MeshStandardMaterial({ map: D.deckelTex, roughness: 0.6, color: '#d6d6d6' }), 0, 0.0305, 0, -Math.PI / 2)); gruppe((g) => { g.position.set(0.25, 0.04, -0.2); g.rotation.set(-1.15, 0, -0.5); g.scale.setScalar(0.75); einzeln(SCHLEIFE); }); });
    D.kram = gruppe(() => { kiste(0.15, 0.014, 0.29, INK, 0.02, 0.757, -0.33, -0.16, 0.01); const q = innen(flaeche(0.135, 0.272, new THREE.MeshBasicMaterial({ map: tex(540, 1088, (g, w, h) => { g.fillStyle = '#4a3f78'; g.fillRect(0, 0, w, h); text(g, '25:61', w / 2, 230, 150, '#fff'); rund(g, 30, 360, w - 60, 250, 34, '#fff'); text(g, 'Papa', w / 2, 450, 78, INK); text(g, '„Brauch nix.“', w / 2, 550, 70, INK, 700); }), toneMapped: false, color: '#dcdcdc' }), 0.02, 0.766, -0.33, -Math.PI / 2)); q.rotation.z = -0.16; zyl(0.055, 0.048, 0.1, '#ffffff', -0.2, 0.8, 0.68); innen(zyl(0.048, 0.048, 0.006, '#5a3420', -0.2, 0.849, 0.68)); netz(new THREE.TorusGeometry(0.03, 0.009, 8, 18), '#ffffff', -0.265, 0.8, 0.68); });
  });
  // ---- Papas Zimmer: Sessel, Stehlampe, Kalender
  ort(szene, 'papa', () => {
    flaeche(8, 8, leinwand(dielen('#b98355', '#8a5c38', [4, 4])), 0, 0, 0, -Math.PI / 2); wandLoch(8, 3.6, [1.75, 1.25, 0.8, 0.9], -1.9, leinwand(streifen('#f0b48c', '#e9a67b', [4, 1]))); innen(kiste(8, 0.12, 0.05, '#ffffff', 0, 0.06, -1.84));
    for (const s of [-1, 1]) innen(kiste(0.07, 1.0, 0.14, '#ffffff', 1.75 + s * 0.43, 1.7, -1.86)); for (const y of [1.25, 2.16]) innen(kiste(0.95, 0.07, 0.16, '#ffffff', 1.75, y, -1.85)); innen(kiste(0.04, 0.9, 0.06, '#ffffff', 1.75, 1.7, -1.87));
    himmel(-6, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#7a6bc0'); v.addColorStop(0.75, '#ffb98a'); g.fillStyle = v; g.fillRect(0, 0, w, h); haeuser(g, w, h, ['#8a6a9a', '#9a7090', '#7d6aa0']); });
    const t = innen(netz(new THREE.CircleGeometry(1.15, 40), '#e8785a', 0, 0.006, 0.35, -Math.PI / 2)); t.receiveShadow = true; innen(netz(new THREE.CircleGeometry(0.9, 40), '#fff0d8', 0, 0.01, 0.35, -Math.PI / 2));
    const S1 = '#3f9a6b', S2 = '#4fb07d';
    einzeln(kasten([[0.9, 1.05, 0.2, [0, 0.72, -0.36], S1, 0.09], [0.66, 0.2, 0.66, [0, 0.34, 0.02], S2, 0.06], [0.62, 0.28, 0.6, [0, 0.14, 0], S1, 0.04], ...[-1, 1].map((s) => [0.2, 0.62, 0.78, [s * 0.42, 0.33, 0], S2, 0.08])]));
    stehlampe(1.12, -0.95);
    D.kalTex = tex(420, 500, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = ROT; g.fillRect(0, 0, w, 150); text(g, '31. FEB', w / 2, 108, 84, '#fff'); text(g, String(jahr), w / 2, 370, 138, INK); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(0, 0, w, h); });
    D.kal = gruppe(() => { kiste(0.44, 0.52, 0.02, INK, 0, 0, 0, 0, 0.006); innen(flaeche(0.42, 0.5, new THREE.MeshStandardMaterial({ map: D.kalTex, roughness: 0.8 }), 0, 0, 0.013)); });
    D.zeitung = tafel(0.5, 0.34, (g, w, h) => { g.fillStyle = '#ece2cc'; g.fillRect(0, 0, w, h); text(g, 'HEUTE: NICHTS LOS', w / 2, h * 0.24, h * 0.15, INK); g.fillStyle = '#b8ab96'; for (let i = 0; i < 6; i++) for (const x of [0.06, 0.53]) g.fillRect(w * x, h * (0.36 + i * 0.1), w * (i === 5 ? 0.25 : 0.41), h * 0.035); g.fillStyle = INK; g.fillRect(w / 2 - 2, h * 0.32, 4, h); }, 0.01);
  });
  // ---- Discounter: volles Regal, alles 1 €
  ort(szene, 'laden', () => {
    flaeche(8, 8, std('#dfe3e8'), 0, 0, 0, -Math.PI / 2); innen(kiste(8, 3.6, 0.06, std('#8fb8d6'), 0, 1.8, -1.9));
    const m = phys({ color: '#e9edf2', roughness: 0.5 }); for (const x of [-1.55, 1.55]) kiste(0.07, 2.6, 0.6, m, x, 1.3, -1.1); for (const y of [0.16, 0.66, 1.16, 1.66, 2.16]) { kiste(3.1, 0.04, 0.6, m, 0, y, -1.1); if (y < 2 && y !== 0.66) for (let i = -2; i < 3; i++) { const q = tafel(0.2, 0.095, schild('1 €'), 0.01); q.position.set(i * 0.5 + 0.02, y, -0.79); } }
  });
  // ---- Straße: Häuser, Gehweg, blaue Papiertonne
  ort(szene, 'strasse', () => {
    flaeche(9, 5, leinwand(putz('#cfc6b6', 'rgba(110,96,80,0.14)', [6, 4])), 0, 0, 0.6, -Math.PI / 2); kiste(9, 0.1, 0.16, '#efe9dd', 0, 0.02, -1.5); flaeche(9, 3, std('#8f8b96'), 0, -0.01, -3, -Math.PI / 2);
    himmel(-5, (g, w, h) => { tagHimmel(g, w, h); haeuser(g, w, h); g.fillStyle = '#a6cf86'; g.fillRect(0, 455, w, h); }, 12, 7, 2.3);
    gruppe((g) => { g.position.set(0.42, 0, -0.35); const B = phys({ color: '#2f74d6', roughness: 0.4, clearcoat: 0.5 }); einzeln(kasten([[0.54, 0.84, 0.5, [0, 0.5, 0], '#2f74d6', 0.03], [0.6, 0.06, 0.56, [0, 0.92, 0], '#3b82e2', 0.02]])); innen(kiste(0.5, 0.01, 0.46, INK, 0, 0.952, 0)); for (const s of [-1, 1]) zyl(0.08, 0.08, 0.06, INK, s * 0.26, 0.08, -0.12).rotation.z = Math.PI / 2; const q = tafel(0.3, 0.13, schild('PAPIER', '#fff')); q.position.set(0, 0.6, 0.262); D.klappe = gruppe((k) => { k.position.set(0, 0.96, -0.27); einzeln(kasten([[0.62, 0.05, 0.58, [0, 0.025, 0.28], '#4a90ea', 0.02]])); }); });
  });
  // ---- Amerika: Nacht, Lichter, Wimpel, Tresen
  ort(szene, 'usa', () => {
    flaeche(12, 8, leinwand(putz('#5a4a86', 'rgba(30,20,60,0.25)', [6, 4])), 0, 0, 0, -Math.PI / 2);
    himmel(-5, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#1a1550'); v.addColorStop(0.7, '#b0508f'); v.addColorStop(1, '#ff9a5a'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect((i * 197) % w, (i * 83) % 260, 3, 3); for (let i = 0; i < 15; i++) { const x = i * 72 - 10, hh = 150 + (i * 97) % 210; g.fillStyle = i % 2 ? '#2c2260' : '#372a72'; g.fillRect(x, 500 - hh, 68, hh); g.fillStyle = '#ffd97a'; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(hh / 34); b++) if ((i * 7 + a * 3 + b * 5) % 4) g.fillRect(x + 10 + a * 18, 510 - hh + b * 32, 10, 16); } g.fillStyle = '#3a2c6a'; g.fillRect(0, 490, w, h); }, 13, 7.6, 2.3);
    for (const [y, z, o] of [[2.5, -1.2, 0], [2.75, -2.2, 0.15]]) for (let i = 0; i < 17; i++) { const d = innen(netz(new THREE.ConeGeometry(0.09, 0.2, 3), ['#e23d4d', '#ffffff', '#2c6fd6'][i % 3], -2 + i * 0.25 + o, y + Math.abs(i - 8) * 0.03, z, Math.PI, 0, 0)); d.scale.z = 0.15; }
    D.tresen = gruppe(() => { kiste(3.2, 0.8, 0.5, holz('#c9503c'), 0, 0.4, 0.05); kiste(3.3, 0.05, 0.62, holz('#ffe0a8'), 0, 0.82, 0.05, 0, 0.012); });
    D.schild5 = tafel(1.15, 0.46, (g, w, h) => { g.fillStyle = '#fff8e0'; g.fillRect(0, 0, w, h); g.strokeStyle = ROT; g.lineWidth = 26; g.strokeRect(30, 30, w - 60, h - 60); text(g, 'NICHTS', w / 2, h * 0.52, h * 0.38, ROT); text(g, 'nur 5 $', w / 2, h * 0.82, h * 0.24, INK); });
    D.neon = gruppe(() => { kiste(1.3, 0.56, 0.06, '#1d1740', 0, 0, 0, 0, 0.03); D.neonM = new THREE.MeshBasicMaterial({ map: tex(1200, 480, (g, w, h) => { g.fillStyle = '#1d1740'; g.fillRect(0, 0, w, h); text(g, '2015', w / 2, 370, 400, '#ffb07a'); g.strokeStyle = '#ff6a8a'; g.lineWidth = 14; g.strokeRect(24, 24, w - 48, h - 48); }), toneMapped: false }); innen(flaeche(1.22, 0.49, D.neonM, 0, 0, 0.034)); });
    D.zTex = tex(1400, 460, (g, w, h) => { g.fillStyle = '#1d1740'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#ffd23f' : '#a06a2a'; for (const y of [34, h - 34]) { g.beginPath(); g.arc(40 + i * 57.5, y, 15, 0, 7); g.fill(); } } text(g, `${zahl.toLocaleString('de-DE')} $`, w / 2, 318, 250, '#ffd23f'); });
    D.zaehler = gruppe(() => { kiste(1.32, 0.45, 0.06, INK, 0, 0, 0, 0, 0.02); innen(flaeche(1.28, 0.42, new THREE.MeshBasicMaterial({ map: D.zTex, toneMapped: false }), 0, 0, 0.034)); });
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
  // Vorrat an Figuren, Dingen und Schachteln, jedes Bild neu verteilt
  const figs = Array.from({ length: 12 }, () => figur(1.72)), dinge = Array.from({ length: 64 }, () => figur(0.5, { x: -150, y: -150, w: 300, h: 300 }));
  const ARM = { x: -90, y: -140, w: 180, h: 1960 }, vorKam = (m) => { m.removeFromParent(); cam.add(m); m.traverse((c) => { c.castShadow = false; }); return m; };
  const armL = vorKam(figur(0.5, ARM)), armR = vorKam(figur(0.5, ARM)); for (const m of [armL, armR]) { m.material.depthTest = false; m.renderOrder = 5; }
  const scheine = [0, 1].map(() => { const m = innen(flaeche(1, 1, new THREE.MeshBasicMaterial({ map: weich, color: '#ffe9a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))); m.renderOrder = 6; return m; });
  const U = [schar(unterteil(PAPPE, '#b17c40', 0), 60), schar(unterteil(TUERKIS, '#0f7f74', 1), 30)], HA = [schar(haube('#dba565', 0), 60), schar(haube(TUERKIS, 1), 30)], SL = schar(SCHLEIFE, 30);
  const poster = Object.fromEntries(Object.entries(POSTER).map(([k, v]) => [k, tafel(0.5, 0.46, posterBild(v), 0.008)]));
  const lupe = gruppe(() => { innen(netz(new THREE.TorusGeometry(0.075, 0.009, 12, 40), phys({ color: '#f3b72e', metalness: 0.6, roughness: 0.3 }))); innen(netz(new THREE.CircleGeometry(0.073, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false }))); const s = innen(zyl(0.012, 0.014, 0.13, '#8d2438', 0.1, -0.1, 0, 14)); s.rotation.z = Math.PI / 4; });
  const stift = gruppe(() => { zyl(0.011, 0.011, 0.16, '#ffffff', 0, 0.115, 0, 14); zyl(0.0115, 0.0115, 0.03, ROT, 0, 0.19, 0, 14); zyl(0.011, 0.003, 0.035, INK, 0, 0.018, 0, 14); });
  const klemm = gruppe(() => { kiste(0.25, 0.33, 0.01, '#a9683a', 0, 0, -0.008, 0, 0.006); tafel(0.22, 0.28, (g, w, h) => { g.fillStyle = '#eee6d4'; g.fillRect(0, 0, w, h); text(g, 'WUNSCHLISTE', w / 2, h * 0.17, w * 0.115, ROT); [0, 1, 2].forEach((i) => { text(g, `${i + 1}.`, w * 0.14, h * (0.4 + i * 0.22), w * 0.12, INK); g.fillStyle = '#c8bda8'; g.fillRect(w * 0.25, h * (0.4 + i * 0.22), w * 0.62, 5); }); }, 0.004); kiste(0.09, 0.03, 0.02, STAHL, 0, 0.155, 0.004, 0, 0.006); });
  const sticker = tafel(0.1, 0.05, schild('1 €'), 0.003);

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

  // ---------- Werkzeuge fürs Drehbuch ----------
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort, n = 0) => { const alle = SZ[i].w, g = alle.filter(([x]) => norm(x) === norm(wort)), w = (g.length > n ? g : alle.filter(([x]) => norm(x).startsWith(norm(wort))))[n]; if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const m01 = (t, a, d = 0.3) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); }, misch = (a, b, k) => a + (b - a) * k, puls = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * Math.PI)), auf = (t, a, d = 0.3) => (t < a ? 0 : backOut((t - a) / d));
  let fi, di, si, LU, LH, LS, tt, sh, AMT = new Set();
  const grau = (m, f = '#f2eee8') => m.material.color.set(nachts ? '#c9c0ee' : f); let nachts = false;
  // Figur an p; vorn: um so viele Meter zur Kamera gerückt, ohne dass sich das Bild ändert (Arme vor der Schachtel)
  function F(name, p, { s = 1, dreh = 0, vorn = 0, takt = 0, still = 0 } = {}) {
    const m = figs[fi++]; zeigeBild(m, name); grau(m); const k = vorn ? 1 - vorn / cam.position.distanceTo(p) : 1;
    m.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), dreh + (still ? 0 : Math.sin(tt * 1.7 + takt) * 0.012)); m.position.copy(cam.position).lerp(p, k); m.scale.set(s * k, s * k * (1 + (still ? 0 : Math.sin(tt * 2.6 + takt) * 0.01)), 1); return m;
  }
  const FA = (name, p, o = {}) => { F(name, p, o); return F(`${name}_a`, p, { ...o, vorn: o.vor ?? 0.34 }); };
  const A = (nr, name, p, o) => { AMT.add(nr); return F(name, p, o); };
  const N = (name, p, { s = 1, dreh = 0, flach = 0 } = {}) => { const m = dinge[di++]; zeigeBild(m, name); grau(m, '#f6f2ec'); m.position.copy(p); m.quaternion.copy(cam.quaternion); m.rotateZ(dreh); m.scale.set(s * Math.max(0.04, 1 - flach), s, 1); return m; };
  const EU = new THREE.Euler(), dazu = (p, r, x, y, z) => V(x, y, z).applyEuler(EU.set(...r)).add(p);
  const H1 = (p, r = [0, 0, 0], s = 1, bunt = 1, schleife = bunt) => { LH[bunt].push({ p, r, s }); if (schleife) LS.push({ p: dazu(p, r, 0, 0.062 * s, 0), r, s }); };
  const B = (p, { r = [0, 0, 0], s = 1, bunt = 1, deckel = 1, schleife = bunt } = {}) => { LU[bunt].push({ p, r, s }); if (deckel) H1(dazu(p, r, 0, 0.185 * s, 0), r, s, bunt, schleife); };
  const glanz = (p, gr, st = 0.8) => { const m = scheine[si++]; m.visible = true; m.position.copy(p); m.scale.setScalar(gr); m.material.opacity = st; };
  const hilf = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.02, 60);
  // Bildpunkt (u, v von 0 bis 1) auf der Ebene z, gerechnet mit der mittleren Kamera der Einstellung
  const S = (u, v, z) => { const c = hilf.position, r = V(u * 2 - 1, 1 - v * 2, 0.5).unproject(hilf).sub(c); return c.clone().add(r.multiplyScalar((z - c.z) / r.z)); };
  const PO = (k, u, v, br = 0.27, dreh = 0) => { const m = poster[k], z = sh.set === 'papa' ? -1.84 : -2.15; m.visible = true; m.position.copy(S(u, v, z)); m.rotation.set(0, 0, dreh); m.scale.setScalar(br * (S(1, 0.5, z).x - S(0, 0.5, z).x) / 0.5); };
  const welt = (x, y, z) => V(x, y, z).applyMatrix4(cam.matrixWorld), kam = (p) => p.clone().applyMatrix4(cam.matrixWorldInverse);
  const arm = (m, name, x, y, z, gr, dreh) => { zeigeBild(m, name); grau(m); m.position.set(x, y, z); m.rotation.set(0, 0, dreh); m.scale.set(gr, Math.abs(gr), 1); };
  // Deine beiden Hände links und rechts an der Schachtel bei p, weg: 0 dran, 1 zurückgezogen
  const duHaelt = (p, br, weg = 0, hoch = 0.08) => { const a = kam(p), k = -a.z / 0.75; for (const [m, q] of [[armL, -1], [armR, 1]]) arm(m, 'arm', a.x + q * (br / 2 + weg * 0.25 * k), a.y + hoch - weg * 0.5 * k, a.z, -q * 0.5 * k, q * 0.3); };
  const haeltStift = (spitze, kipp = 0.5) => { stift.visible = true; stift.position.copy(spitze); stift.quaternion.copy(cam.quaternion); stift.rotateZ(-kipp); stift.rotateX(0.5); const a = kam(spitze), k = -a.z / 0.75; arm(armR, 'arm', a.x + 0.035 * k ** 0.5, a.y + 0.03, a.z, -0.5 * k, 0.45); };
  const wo = (x, y, z) => P('wohn', x, y, z), pa = (x, y, z) => P('papa', x, y, z), la = (x, y, z) => P('laden', x, y, z), st = (x, y, z) => P('strasse', x, y, z), us = (x, y, z) => P('usa', x, y, z);
  const deckelSetzen = (o) => { const n = { zeigen: 0, linien: 0, balken: 0, ...o }; if (JSON.stringify(n) !== JSON.stringify(deckelStand)) { deckelStand = n; D.deckelTex.userData.neu(); } };
  const zeig = (...l) => l.forEach((m) => { m.visible = true; });
  const schreibtisch = () => { zeig(D.anrichte, D.gross, D.kram); D.anrichte.scale.z = 2.1; D.gross.position.copy(V(0, 0.775, 0.1)); D.gross.rotation.set(0, 0.03, 0); D.gross.scale.setScalar(1); };
  const wortPunkt = (x, y) => D.gross.localToWorld(V((x - 0.5) * 0.575, 0.034, (y - 0.5) * 0.437));
  const motte = (p, t, s = 1) => N(Math.floor(t * 15) % 2 ? 'motte1' : 'motte2', p, { s, dreh: Math.sin(t * 5) * 0.3 });

  // ---------- Drehbuch: eine Einstellung je Satz ----------
  const E = (i, set, cv, cb, lv, lb, fov, bild, o = {}) => ({ ab: SZ[i].start, set, cv, cb, lv, lb, fov, bild, w: (x, n) => wt(i, x, n), ...o });
  const EIN = [
    // 1 Hook: Deckel auf, nur eine Motte drin
    E(0, 'wohn', wo(0.06, 1.7, 2.25), wo(0.03, 1.6, 1.85), wo(0.02, 1.2, 0), wo(0.02, 1.18, 0), 50, ({ t, w }) => {
      zeig(D.anrichte); PO('sophie', 0.175, 0.34, 0.25, 0.03); const z = w('zehn'), h = m01(t, 1.0, 0.3) * (1 - m01(t, 2.0, 0.2)); if (h > 0) A(1, 'a_zu', wo(0.8, misch(-1.1, -0.02, h), -2.9));
      F(t > z ? 'k_hebt2' : 'k_hebt', wo(-0.04, 0, -0.5)); const hoch = m01(t, -0.1, 0.35); H1(wo(misch(0.34, 0.48, hoch), misch(1.08, 1.17, hoch) + Math.sin(t * 5) * 0.008, -0.66), [0.25, 0, misch(-0.1, -0.35, hoch)], 1.15);
      B(wo(-0.02, 0.75, 0.05), { s: 1.3, deckel: 0 }); const f = clamp((t - 0.15) / 1.9); if (f < 1) motte(wo(-0.02 + Math.sin(f * 8) * 0.22 * f, 1.0 + f * 0.95, 0.1 + f * 0.3), t, 0.8 + f * 0.4);
      const q = auf(t, z, 0.3); if (q) N('p10', wo(-0.24, 0.98, 0.34), { s: 1.35 * q, dreh: -0.08 + Math.sin(t * 6) * 0.05 });
    }),
    // 2 Die Kundin schüttelt die Schachtel aus, nichts fällt raus, sie zahlt
    E(1, 'wohn', wo(0, 1.52, 2.35), wo(0, 1.48, 2.1), wo(0, 1.16, -0.3), wo(0, 1.16, -0.3), 50, ({ t, w }) => {
      PO('nichts', 0.5, 0.36, 0.2); D.pflanze.position.copy(V(0.72, 0, -1.25)); D.pflanze.scale.setScalar(1.12); zeig(D.pflanze); A(2, 'a_zu', wo(0.8 + Math.sin(t * 2) * 0.02, 0, -1.45)); const zahlt = t > w('keiner') - 0.05, g = m01(t, w('keiner') + 0.2, 0.35);
      FA(zahlt ? 'u_gibt' : 'u_halt', wo(-0.32, 0, -0.3)); B(wo(-0.32 - (zahlt ? 0.03 : 0), 0.96 + (zahlt ? 0 : Math.abs(Math.sin(t * 13)) * 0.05), -0.02), { r: [Math.PI, 0, zahlt ? 0.15 : Math.sin(t * 13) * 0.12], deckel: 0 });
      FA(g > 0.5 ? 'k_hat' : zahlt ? 'k_nimmt' : 'k_steht', wo(0.34, 0, -0.34)); if (zahlt) N('n10', wo(0.02, 0.74, 0.06).lerp(wo(0.3, 0.97, 0.06), g), { s: 1.1, dreh: Math.sin(t * 8) * 0.08 });
    }),
    // 3 Discounter: eine Schachtel aus dem Regal, 1 €
    E(2, 'laden', la(0.27, 1.5, 1.35), la(0.25, 1.47, 1.1), la(0.25, 1.22, -1), la(0.25, 1.22, -1), 50, ({ t, w, dt }) => {
      const z = m01(t, w('Pappe'), 0.45), da = m01(dt, 0.15, 0.4), e = auf(t, w('einen'), 0.3); A(3, 'a_zu', la(0.52, -0.02, -1.25));
      for (const [j, y] of [0.18, 0.68, 1.18, 1.68].entries()) for (let i = -2; i < 3; i++) if (!(j === 2 && (i === 1 || i === 0))) B(la(i * 0.5 + 0.02, y, -1.05), { bunt: 0, s: 1.25, r: [0, Math.sin(i * 5 + j * 3) * 0.06, 0] });
      const p = la(0.02, 1.18, -1.05).lerp(welt(-0.03, -0.2, -1.0), z); B(p, { bunt: 0, s: misch(1.25, 0.95, z), r: [0, z * -0.25, 0] }); const a = kam(p), k = -a.z / 0.68; arm(armR, 'arm', a.x + misch(0.24, 0.15, z) + (1 - da) * 0.2, a.y + 0.09 - (1 - da) * 0.9, a.z, -0.5 * k, 0.3); if (e) N('p1', welt(-0.1, 0.0, -0.8), { s: 0.85 * e, dreh: 0.1 + Math.sin(t * 6) * 0.05 });
    }, { wisch: 1 }),
    // 4 Jede andere fliegt in die Tonne
    E(3, 'strasse', st(0.02, 1.5, 2.5), st(0.04, 1.45, 2.25), st(0.03, 1.02, -0.3), st(0.03, 1.02, -0.3), 50, ({ t, w }) => {
      const a = w('Schachtel'), f = clamp((t - a) / 0.4), zu = m01(t, a + 0.43, 0.1), gu = m01(t, a + 0.57, 0.16), k = st(-0.4, 0, -0.35);
      if (t < a - 0.12) { FA('k_halt', k); B(st(-0.4, 0.7, -0.1), { bunt: 0, r: [0, 0, Math.sin(t * 6) * 0.03] }); } else { F(f < 1 ? 'k_wirft' : 'k_staubt', k); if (f < 1) B(st(misch(-0.1, 0.42, f), misch(1.0, 0.82, f) + Math.sin(f * Math.PI) * 0.45, misch(-0.1, -0.35, f)), { bunt: 0, s: 0.95, r: [0, 0, -f * 5.2] }); }
      D.klappe.rotation.x = misch(-1.85, 0, zu) - gu * 0.95; if (gu > 0) A(4, 'a_zu', st(0.42, misch(-0.5, -0.02, gu), -0.3), { s: 0.72 });
    }, { wisch: 1 }),
    // 5 Diese hier kommt ins Regal
    E(4, 'wohn', wo(3.3, 1.5, 0.3), wo(3.3, 1.47, 0.1), wo(3.3, 1.22, -2), wo(3.3, 1.22, -2), 52, ({ t, w, dt }) => {
      PO('noch', 0.5, 0.7, 0.27); AMT.add(5); const r = m01(dt, 0.15, 0.55), l = m01(t, w('Regal'), 0.25), p = welt(0, -0.2, -0.75).lerp(wo(3.28, 1.085, -1.97), r); if (l) glanz(wo(3.28, 1.3, -2.1), 0.75, 0.6 * l); B(p, { s: misch(0.8, 1.05, r) }); duHaelt(p, misch(0.28, 0.37, r), m01(t, w('Regal') - 0.02, 0.35), 0.1);
    }, { wisch: 1 }),
    // 6 Was ist an der anders?
    E(5, 'wohn', wo(-1.1, 1.52, 2.75), wo(-1.1, 1.5, 2.5), wo(-1.1, 1.12, -0.3), wo(-1.1, 1.14, -0.3), 48, ({ t }) => {
      PO('sophie', 0.2, 0.345, 0.25, -0.03); PO('tim', 0.8, 0.345, 0.25, 0.03); const q = Math.sin(t * 3.4) * 0.05; F('k_waage', wo(-1.1, 0, -0.35), { dreh: -q * 1.2 }); B(wo(-1.58, 1.07 + q, -0.32), { bunt: 0, s: 0.95 }); B(wo(-0.62, 1.07 - q, -0.32), { s: 0.95 });
    }),
    // 7 Die Schleife fliegt ihm auf den Kopf
    E(6, 'wohn', wo(0, 1.5, 2.75), wo(0, 1.5, 2.5), wo(0, 1.34, -0.3), wo(0, 1.36, -0.3), 50, ({ t, w }) => {
      const s = w('Schleife'), f = clamp((t - s) / 0.35), x = auf(t, w('nicht'), 0.25), n = t > w('nicht') ? Math.sin((t - w('nicht')) * 14) * 0.03 : 0; FA('k_halt2', wo(0, 0, -0.35), { dreh: n }); B(wo(0, 0.68, -0.08), { s: 1.05, schleife: 0 }); PO('tim', 0.17, 0.42, 0.24);
      LS.push({ p: wo(0, misch(0.95, 1.73, f) + Math.sin(f * Math.PI) * 0.22, misch(-0.08, -0.32, f)), r: [0, 0, f * 6.283 + n], s: misch(1.1, 2.7, f) }); if (x) N('kreuz', wo(0.38, 1.5, 0), { s: 1.1 * x, dreh: 0.1 });
    }),
    // 8 Blick in die leere Schachtel
    E(7, 'wohn', wo(0, 2.1, 0.5), wo(0, 1.95, 0.45), wo(0, 0.86, 0.1), wo(0, 0.86, 0.1), 46, ({ t, w, dt }) => {
      zeig(D.anrichte, sticker, lupe); D.anrichte.scale.z = 2.1; B(wo(0, 0.75, 0.05), { s: 1.3, deckel: 0 }); sticker.position.copy(wo(0.12, 0.778, 0.06)); sticker.rotation.set(-Math.PI / 2, 0, 0.3); const f = m01(t, w('Zettel') - 0.1, 0.35);
      motte(wo(-0.11, 0.84 + f * 0.3, 0.1), t, 0.55); const x = 0.01 + Math.sin(dt * 2.4) * 0.07, y = 0.03 + Math.cos(dt * 2.1) * 0.035; lupe.position.copy(welt(x, y, -0.85)); lupe.quaternion.copy(cam.quaternion); arm(armR, 'arm', x + 0.155, y - 0.14, -0.85, -0.5, 0.5); arm(armL, 'arm', -0.225, -0.02, -0.95, 0.5, -0.3);
    }),
    // 9 Vier Striche auf dem Deckel
    E(8, 'wohn', wo(0, 2.3, 0.8), wo(0, 2.2, 0.72), wo(0, 0.77, 0.0), wo(0, 0.77, 0.03), 46, ({ t, w }) => {
      schreibtisch(); const l = ['vier', 'Wörter', 'auf', 'Deckel'].reduce((n, x) => n + clamp((t - w(x)) / 0.16), 0), i = Math.min(3, Math.floor(l)); deckelSetzen({ linien: l }); haeltStift(wortPunkt(WOERTER4[i][1] + (Math.min(1, l - i) - 0.5) * WB[i], WOERTER4[i][2] + 0.03));
    }),
    // 10 Neun Euro für vier Wörter, die Wörter bleiben geschwärzt
    E(9, 'wohn', wo(0, 1.5, 2.6), wo(0, 1.48, 2.35), wo(0.03, 1.18, -0.35), wo(0.03, 1.18, -0.35), 50, ({ t, w }) => {
      PO('lesen', 0.19, 0.36, 0.28, 0.03); zeig(D.vorhang, D.gross); D.vorhang.position.x = 0.15; deckelSetzen({ linien: 4, balken: 1 }); const n = w('neun'), k = m01(t, n, 0.25); A(10, 'a_zu', wo(misch(1.0, 0.56, m01(t, w('Wörter'), 0.5)), 0, -2.05), { dreh: 0.05 });
      FA(k > 0.5 ? 'k_schild2' : 'k_schild', wo(0, 0, -0.4)); D.gross.position.copy(V(0, 0.84, -0.14)); D.gross.rotation.set(Math.PI / 2 - 0.08, 0, Math.sin(t * 2.4) * 0.02, 'XYZ'); D.gross.scale.setScalar(0.95); N(k > 0.5 ? 'p10' : 'p1', wo(0.25, 0.7, 0.08), { s: 1.0 + puls(t, n, 0.3) * 0.25, flach: 1 - Math.abs(Math.cos(k * Math.PI)), dreh: 0.1 + Math.sin(t * 7) * 0.05 });
    }),
    // 11 Du schreibst
    E(10, 'wohn', wo(0, 2.2, 0.72), wo(0, 2.05, 0.62), wo(0, 0.77, 0.03), wo(0, 0.77, 0.08), 46, ({ t, w }) => {
      schreibtisch(); const an = [w('Du', 1), w('wolltest'), w('ja'), w('nichts')]; let z = 0, i = 0; an.forEach((a, j) => { z += clamp((t - a + 0.05) / [0.16, 0.34, 0.14, 0.4][j]); if (t >= a - 0.05) i = j; }); deckelSetzen({ zeigen: z, linien: 4 });
      const weg = m01(t, an[3] + 0.42, 0.25), sp = wortPunkt(WOERTER4[i][1] + (clamp(z - i) - 0.5) * WB[i], WOERTER4[i][2] - 0.05 + Math.sin(t * 34) * 0.03 * (1 - weg)); haeltStift(sp.add(V(weg * 0.3, 0, weg * 0.35)));
    }),
    // 12 Und sofort denkst du an Papa
    E(11, 'wohn', wo(0.06, 1.52, 2.55), wo(0.1, 1.5, 2.3), wo(0.06, 1.27, -0.3), wo(0.08, 1.29, -0.3), 50, ({ t, w, dt }) => {
      F('k_denkt', wo(-0.3, 0, -0.35)); const a = auf(dt, 0.02, 0.35), b = auf(t, w('Papa') - 0.08, 0.3); N(b ? 'wolke_papa' : 'wolke', wo(0.24, 1.52, 0), { s: 3.0 * a + (b ? (b - 1) * 0.5 : 0), dreh: Math.sin(t * 1.5) * 0.02 }); PO('sophie', 0.84, 0.64, 0.22, 0.04);
    }, { wisch: 1 }),
    // 13 Zehn Jahre dieselbe Frage
    E(12, 'papa', pa(0, 1.4, 2.5), pa(-0.02, 1.38, 2.2), pa(0, 1.03, 0), pa(0, 1.03, 0), 50, ({ t, w }) => {
      const a = w('zehn') - 0.25, f = clamp((t - a) / 1.6) * 9.99, j = 2017 + Math.floor(f); if (j !== jahr) { jahr = j; D.kalTex.userData.neu(); } zeig(D.kal, D.zeitung, klemm); D.kal.position.copy(S(0.15, 0.3, -1.83)).sub(V(OX.papa, 0, 0)); D.kal.scale.setScalar(0.85 + puls(f % 1, 0, 0.5) * 0.06 * (j < 2026)); PO('tim', 0.83, 0.3, 0.27, 0.03);
      FA('p_liest', pa(0, 0, 0.42), { vor: 0.3 }); D.zeitung.position.copy(pa(0, 0.63, 0.6)).sub(V(OX.papa, 0, 0)); D.zeitung.rotation.set(-0.25, 0, Math.sin(t * 2) * 0.01); const q = m01(t, w('fragst') - 0.15, 0.3), x = -0.1, y = misch(-0.7, -0.17, q); klemm.position.copy(welt(x, y, -0.85)); klemm.quaternion.copy(cam.quaternion); klemm.rotateZ(0.1); klemm.scale.setScalar(0.8); arm(armL, 'arm', x - 0.085, y - 0.08, -0.84, 0.46, -0.25);
      const s = m01(t, w('wünscht') - 0.35, 0.25); if (s > 0) haeltStift(welt(misch(0.3, -0.05, s) + Math.sin(t * 20) * 0.005, misch(-0.5, -0.155, s), -0.82));
    }, { wisch: 1 }),
    // 14 „Nichts.“ Die Sprechblase bleibt leer
    E(13, 'papa', pa(0.03, 1.38, 2.6), pa(0.03, 1.36, 2.3), pa(0.03, 1.1, 0.2), pa(0.03, 1.12, 0.2), 50, ({ t, w }) => {
      const n = w('Nichts'), a = m01(t, n + 0.05, 0.3), b = auf(t, n, 0.25); if (a) A(14, 'a_zu', pa(misch(0.1, 0.52, a), 0, -0.62), { dreh: -0.08 }); F(t > n - 0.1 ? 'p_winkt' : 'p_sitzt', pa(0, 0, 0.42), { dreh: t > n ? Math.sin(t * 9) * 0.01 : 0 }); if (b) N('blase', pa(-0.24, 1.47, 0.5), { s: 1.6 * b });
    }),
    // 15 Und jedes Jahr Socken
    E(14, 'papa', pa(0, 1.45, 2.75), pa(0, 1.42, 2.5), pa(0, 0.98, 0.2), pa(0, 0.98, 0.2), 50, ({ t, w }) => {
      PO('tim', 0.18, 0.31, 0.27, -0.03); const so = w('Socken'), a = w('Jahr') - 0.15, v = t > so + 0.05, am = m01(t, so + 0.1, 0.3); F(v ? 'p_sauer' : 'p_sitzt', pa(0, 0, 0.42)); if (v) N('sock1', pa(-0.02, 1.37, 0.5), { s: 1.0, dreh: 1.4 }); if (am) { A(15, 'a_zu', pa(0.4, misch(-1.0, -0.42, am), 0.72)); N('sock4', pa(0.4, misch(0.4, 0.96, am), 0.78), { s: 1.0, dreh: 1.7 }); }
      for (let i = 0; i < 52; i++) { const k = clamp((t - a - i * 0.02) / 0.42); if (k <= 0) continue; const z1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, z2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, x = (z1 - 0.5) * 1.5, tief = 0.75 + (i % 13) * 0.05; N(`sock${i % 6}`, pa(x, misch(2.3, 0.06 + (i / 52) * 0.42 * (0.55 + Math.abs(x) * 0.8), k * k), tief), { s: 0.95 + z2 * 0.25, dreh: (z2 - 0.5) * 6 * (k < 1 ? 1 + (1 - k) * 2 : 1) }); }
      const q = auf(t, so + 0.15, 0.25); if (q) N('p99', pa(-0.3, 0.72, 1.0), { s: 1.3 * q, dreh: 0.12 });
    }),
    // 16 Diesmal: die Schachtel
    E(15, 'papa', pa(0, 1.4, 3.0), pa(0, 1.38, 2.7), pa(0, 1.02, 0.3), pa(0, 1.02, 0.3), 50, ({ t, w, dt }) => {
      PO('passiert', 0.17, 0.35, 0.25, -0.02); const q = m01(dt, 0.15, 0.55), nimmt = t > w('genau') - 0.05, o = m01(t, w('genau') + 0.15, 0.35), lap = pa(0, 0.44, 0.72);
      if (!nimmt) { F('p_sitzt', pa(0, 0, 0.42)); const p = welt(0, -0.24, -0.7).lerp(lap, q); B(p, { s: misch(0.8, 1.1, q) }); duHaelt(p, misch(0.27, 0.38, q)); }
      else { const weg = m01(t, w('genau') - 0.05, 0.35); if (o < 0.3) { FA('p_halt', pa(0, 0, 0.42), { vor: 0.46 }); B(lap, { s: 1.1 }); } else { FA('p_oeffnet', pa(0, 0, 0.42), { vor: 0.46 }); B(lap, { s: 1.1, deckel: 0 }); H1(pa(0.35, misch(0.7, 0.92, o), 0.3), [0.3, 0, -0.5 * o], 1.1); glanz(lap.clone().add(V(0, 0.2, 0)), 0.62, 0.55 * o); } if (weg < 1) duHaelt(lap, 0.38, weg); }
    }, { wisch: 1, hoch: 300 }),
    // 17 Ein Euro rein, zehn raus
    E(16, 'wohn', wo(0.02, 1.6, 2.15), wo(0.02, 1.56, 1.95), wo(0.02, 1.13, 0), wo(0.02, 1.15, 0), 50, ({ t, w, dt }) => {
      zeig(D.anrichte); PO('sophie', 0.2, 0.33, 0.27, -0.03); const z = w('zehn'), r = clamp((dt - 0.05) / 0.5), k = auf(t, z, 0.4), c = wo(-0.2, 0.75, 0.1); F(k ? 'k_jubel' : 'k_schautrein', wo(0.3, 0, -0.5)); B(c, { s: 1.35, deckel: 0, r: [0, 0, puls(t, w('rein'), 0.25) * 0.04] });
      if (r < 1) N('m1', c.clone().add(V(misch(-0.35, 0, r), misch(0.75, 0.1, r) + Math.sin(r * Math.PI) * 0.22, 0)), { s: 1.0, flach: 1 - Math.abs(Math.cos(t * 9)) }); if (k) { glanz(c.clone().add(V(0, 0.42, 0)), 0.9, 0.6); N('n10', c.clone().add(V(0, misch(0.1, 0.63, k), 0.05)), { s: 2.3, dreh: -0.1 + Math.sin(t * 3) * 0.04 }); }
    }, { wisch: 1 }),
    // 18 Zwanzig Schachteln, und einer nimmt sich seinen Anteil
    E(17, 'wohn', wo(0, 1.6, 2.5), wo(0, 1.56, 2.25), wo(0, 1.14, 0), wo(0, 1.16, 0), 50, ({ t, w }) => {
      zeig(D.anrichte); PO('deko', 0.2, 0.36, 0.27, -0.03); const am = m01(t, w('Gebühren') - 0.1, 0.45), g = m01(t, w('Steuer'), 0.35), z = w('zwanzig') - 0.3; let n = 0;
      [6, 5, 4, 3, 2].forEach((m, r) => { for (let i = 0; i < m; i++, n++) { const k = clamp((t - z - n * 0.035) / 0.2); if (k <= 0) continue; const weg = r === 4 && i === 1 ? g : 0; B(wo((i - (m - 1) / 2) * 0.162 - 0.08 + weg * 0.24, misch(1.9, 0.75 + r * 0.112, k * k) + weg * 0.05, 0.1), { s: 0.43, schleife: r === 4 || i === 0 || i === m - 1 }); } });
      if (am > 0) { A(18, g > 0.3 ? 'a_greift' : 'a_mappe', wo(misch(1.3, 0.38, am), 0, -0.42), { s: 1.02, dreh: 0.04 }); }
    }),
    // 19 Das Inserat am Laptop
    E(18, 'wohn', wo(0.0, 1.32, 1.5), wo(0.01, 1.28, 1.35), wo(0, 1.02, -0.05), wo(0, 1.02, -0.05), 48, ({ t, w, dt }) => {
      zeig(D.anrichte, D.laptop); const a = t > w('bezahlt'); D.schirm[0].visible = !a; D.schirm[1].visible = a; if (a) AMT.add(19); const d = m01(dt, 0.1, 0.3), p = kam(wo(0.2, 0.9, 0.1)); arm(armR, 'finger', p.x + 0.04 + Math.sin(t * 8) * 0.008, p.y - (1 - d) * 0.5, p.z, 0.75, 0.5);
    }),
    // 20 Amerika, 2015
    E(19, 'usa', us(0, 1.52, 2.7), us(0, 1.5, 2.35), us(0, 1.42, -0.3), us(0, 1.42, -0.3), 50, ({ t, w }) => {
      zeig(D.neon); D.neon.position.copy(S(0.5, 0.295, -1.5)).sub(V(OX.usa, 0, 0)); D.neonM.color.setScalar(t > w('Zweitausendfünfzehn') + 0.1 && Math.sin(t * 47) > -0.93 ? 1.1 : 0.35); const k = m01(t, w('Amerika') - 0.1, 0.5); F('k_zeigt', us(-0.34, 0, -0.35)); if (k) A(20, 'a_hut', us(misch(1.3, 0.37, k), Math.abs(Math.sin(t * 10)) * 0.03 * (k < 1), -0.35), { dreh: k < 1 ? Math.sin(t * 10) * 0.04 : 0 });
    }, { wisch: 1, nacht: 1 }),
    // 21 Fünf Dollar gegen Luft
    E(20, 'usa', us(0, 1.52, 2.15), us(0, 1.5, 1.95), us(0, 1.34, -0.3), us(0, 1.34, -0.3), 50, ({ t, w }) => {
      zeig(D.tresen, D.schild5); D.schild5.position.copy(S(0.5, 0.265, -1.5)).sub(V(OX.usa, 0, 0)); const f = m01(t, w('fünf'), 0.35), n = m01(t, w('ohne'), 0.3); F(n ? 'g0_nimmt' : 'g0_gibt', us(-0.38, 0, -0.45)); F(n ? 'c_gibt' : 'c_nimmt', us(0.38, 0, -0.45), { takt: 2 }); if (f < 1) N('d5', us(misch(-0.02, 0.12, f), 0.97, -0.3), { s: 1.15, dreh: 0.05 }); const q = auf(t, w('Schachtel') - 0.2, 0.25); if (q) N('luft', us(0, 1.08, -0.25), { s: 1.25 * q });
    }, { nacht: 1 }),
    // 22 71.145 Dollar an einem Tag
    E(21, 'usa', us(0, 1.6, 2.8), us(0, 1.56, 2.45), us(0, 1.27, -0.3), us(0, 1.28, -0.3), 50, ({ t, w }) => {
      const e = w('einundsiebzigtausend'), a = w('Nach') + 0.1, k = m01(t, a, Math.max(0.6, e - a + 0.35)), z = Math.round(71145 * k ** 1.6); if (z !== zahl) { zahl = z; D.zTex.userData.neu(); } zeig(D.zaehler); D.zaehler.position.copy(S(0.5, 0.31, -1)).sub(V(OX.usa, 0, 0)); D.zaehler.scale.setScalar(1.12 + puls(t, e + 0.35, 0.3) * 0.08); A(22, 'a_hut', us(0.46, -0.22, -0.7));
      ['j1', 'j2', 'j3', 'u_jubel', 'j4'].forEach((g, i) => F(g, us(-0.6 + i * 0.3, -0.42 + Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.07, -0.1 + (i % 2) * 0.12), { takt: i })); for (let i = 0; i < 22; i++) if (k > i / 26) { const f = (t * (0.4 + (i % 5) * 0.06) + i * 0.37) % 1; N('d5', us(Math.sin(i * 2.7) * 0.75, 2.5 - f * 2.4, 0.15 + (i % 4) * 0.12), { s: 0.8, dreh: Math.sin(t * 4 + i) }); }
    }, { nacht: 1 }),
    // 23 Einer zahlt hundert
    E(22, 'usa', us(0, 1.52, 1.95), us(0, 1.5, 1.7), us(0.05, 1.36, -0.3), us(0.05, 1.38, -0.3), 50, ({ t, w }) => {
      const h = m01(t, w('hundert') - 0.05, 0.25); F('g1_oh', us(-0.48, 0, -0.95)); F('g2_oh', us(0.55, 0, -0.95), { takt: 2 }); F(h > 0.3 ? 'r_zeigt' : 'r_steht', us(0, 0, -0.35)); if (h > 0.3) { N('d100', us(0.37, misch(0.9, 1.33, h), -0.2), { s: 1.35 + puls(t, w('hundert'), 0.3) * 0.3, dreh: -0.08 + Math.sin(t * 5) * 0.05 }); }
    }, { nacht: 1 }),
    // 24 Die wollten den Witz
    E(23, 'usa', us(0, 1.52, 2.45), us(0, 1.5, 2.15), us(0, 1.34, -0.3), us(0, 1.36, -0.3), 50, ({ t, w }) => {
      const l = t > w('Witz') - 0.15; A(24, 'a_hut', us(-0.19, 0.3, -0.9)); ['g0_lacht', 'r_lacht', 'u_lacht'].forEach((g, i) => F(l ? g : `${g}0`, us(-0.38 + i * 0.38, l ? Math.abs(Math.sin(t * 9 + i)) * 0.05 : 0, -0.35 + (i % 2) * 0.1), { takt: i * 3, dreh: l ? Math.sin(t * 15 + i * 2) * 0.03 : 0 }));
    }, { nacht: 1 }),
    // 25 Papas Blick in die Schachtel, sein Gesicht sieht man noch nicht
    E(24, 'papa', pa(0.45, 1.45, 3.0), pa(0.2, 1.38, 2.7), pa(0, 1.0, 0.3), pa(0, 1.02, 0.3), 48, ({ t }) => {
      FA('p_schaut', pa(0, 0, 0.42), { vor: 0.46 }); const p = pa(0, 0.44, 0.72); B(p, { s: 1.15, deckel: 0 }); glanz(p.clone().add(V(0, 0.2, 0)), 0.62 + Math.sin(t * 3) * 0.05, 0.35);
    }, { wisch: 1, hoch: 300 }),
    // 26 Das Gesicht beim Aufmachen, Kamera steht still
    E(25, 'papa', pa(0, 1.28, 1.75), pa(0, 1.28, 1.75), pa(0, 1.06, 0.42), pa(0, 1.06, 0.42), 46, ({ t, w }) => {
      const l = t > w('Gesicht') - 0.1, p = pa(0, 0.44, 0.72); FA(l ? 'p_lacht' : 'p_schaut', pa(0, l ? Math.abs(Math.sin(t * 9)) * 0.012 : 0, 0.42), { vor: 0.46, dreh: l ? Math.sin(t * 13) * 0.015 : 0 }); B(p, { s: 1.15, deckel: 0 }); glanz(p.clone().add(V(0, 0.2, 0)), 0.6, 0.3);
      if (l) for (const q of [-1, 1]) { const f = (t * 1.1 + (q > 0) * 0.4) % 1; N('traene', pa(q * 0.085, 1.1 - f * 0.16, 0.46), { s: 0.5 }); }
    }, { still: 1, hoch: 260 }),
    // 27 Der Kumpel will auch nichts und kriegt das Finanzamt
    E(26, 'wohn', wo(0, 1.58, 2.2), wo(0, 1.55, 2.05), wo(0.02, 1.13, -0.1), wo(0.02, 1.13, -0.1), 50, ({ t, w, dt }) => {
      zeig(D.anrichte); PO('oft', 0.19, 0.285, 0.27, 0.03); const raus = w('nichts') + 0.42, k = auf(t, raus, 0.35), q = m01(dt, 0.05, 0.4), p = welt(-0.1, -0.35, -0.7).lerp(wo(-0.22, 0.75, 0.1), q), z = auf(t, w('Ich'), 0.25); F(k ? 'k_schreck' : 'k_will', wo(0.3, k ? puls(t, raus, 0.3) * 0.08 : 0, -0.5));
      B(p, { s: misch(0.9, 1.15, q), deckel: !k }); if (q < 1 || t < w('der') + 0.3) duHaelt(p, misch(0.32, 0.4, q), m01(t, w('der'), 0.3)); if (z && !k) N('blase_r', wo(-0.05, 1.42, -0.3), { s: 1.25 * z });
      if (k) { A(27, 'a_da', wo(-0.22, misch(-0.6, 0.44, k), 0.1), { s: 0.56 }); const f = (t - raus) / 1.1; if (f < 1) H1(wo(-0.22 - f * 0.9, 1.02 + Math.sin(f * 3) * 1.0, 0.1), [f * 5, 0, f * 4], 1.15); }
    }, { wisch: 1 }),
  ];
  const STOSS = [[wt(3, 'Schachtel') + 0.62, 0.012], [wt(4, 'Regal'), 0.012], [wt(10, 'nichts') + 0.4, 0.015], [wt(14, 'Socken'), 0.015], [wt(17, 'Steuer'), 0.015], [wt(26, 'nichts') + 0.42, 0.03]];

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt, dt = t - a0, dauer = Math.max(0.3, a1 - a0); nachts = !!s.nacht; sh = s; tt = t;
    for (const [n, g] of Object.entries(SETS)) g.visible = n === s.set;
    const k = raus(dt / dauer * 1.05); cam.position.copy(s.cv).lerp(s.cb, k); const blick = s.lv.clone().lerp(s.lb, k);
    let w = 0; if (s.wisch) { const q = clamp(dt / 0.2); blick.add(V(-(1 - raus(q)) * 0.5, 0, 0)); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o); if (!s.still) cam.position.add(V(n(1.3) * 0.01, n(1.7, 2) * 0.01, 0));
    for (const [b, a] of STOSS) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * a * (1 - (t - b) / 0.3), Math.cos(t * 77) * a * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.setViewOffset(1080, 1920, 0, s.hoch ?? 150, 1080, 1920); cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    hilf.fov = s.fov; hilf.position.copy(s.cv).lerp(s.cb, 0.5); hilf.updateProjectionMatrix(); hilf.lookAt(s.lv.clone().lerp(s.lb, 0.5)); hilf.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t; bokeh.uniforms.focus.value = cam.position.distanceTo(s.lb); bokeh.uniforms.aperture.value = 0.0003;
    hemi.intensity = nachts ? 0.9 : 1.05; hemi.color.set(nachts ? '#d9c4ff' : '#fff8ec'); sonne.intensity = nachts ? 1.1 : 1.9; sonne.color.set(nachts ? '#ffc9b0' : '#fff0d8'); szene.environmentIntensity = nachts ? 0.45 : 0.7;
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.4)); sonne.target.updateMatrixWorld();
    for (const m of [...figs, ...dinge, ...scheine, armL, armR, lupe, stift, klemm, sticker, D.anrichte, D.vorhang, D.pflanze, D.laptop, D.gross, D.kram, D.kal, D.zeitung, D.tresen, D.schild5, D.neon, D.zaehler, ...Object.values(poster)]) m.visible = false;
    D.anrichte.scale.z = 1; fi = di = si = 0; LU = [[], []]; LH = [[], []]; LS = [];
    s.bild({ t, dt, q: clamp(dt / dauer), w: s.w });
    U.forEach((f, i) => f(LU[i])); HA.forEach((f, i) => f(LH[i])); SL(LS);
    comp.render();
  }

  const zustand = { t: 0 };
  document.fonts?.load("40px 'Patrick Hand'").then(() => D.deckelTex.userData.neu()); // Schrift kommt sonst erst beim ersten Strich
  addEventListener('load', () => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); }); // Bilder in den Texturen brauchen die geladenen Sprites
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3)); window.__amt = AMT; window.__SZ = SZ; window.__zeichne = zeichne;
}
