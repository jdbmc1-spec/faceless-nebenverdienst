// 3D-Szene Folge 26 „Dein Kumpel druckt Geld“: Zimmer mit 3D-Drucker, Bett, Flohmarkt und Wohnungstür auf der x-Achse, je Einstellung ist nur ein Ort sichtbar.
// Basis: videos/onlinefreundin/drei.mjs (Helfer, Figuren, Nachbearbeitung). Alles ist eine reine Funktion der Zeit t.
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
const OX = { zimmer: 0, bett: 60, markt: 120, tuer: 180 };
const P = (o, x, y, z) => V(OX[o] + x, y, z);
const D = {}; // bewegte Teile
const TY = 0.74; // Tischplatte überall
const BY = 0.135; // Druckbett über der Tischplatte

// ---------- Plastikfiguren: ein Netz mit Eckenfarben, dazu eine Tuschekontur aus aufgeblähten Rückseiten ----------
function giesse(teile) { // sechster Wert 1 = Detail ohne Kontur
  const p = [], n = [], c = [], ohne = [], q = new THREE.Vector3(), f = new THREE.Color();
  for (const [geo, farbe, [x, y, z], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], detail] of teile) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
    f.set(farbe); const a = g.attributes;
    for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); q.set(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)).normalize(); n.push(q.x, q.y, q.z); c.push(f.r, f.g, f.b); const l = detail ? 0 : 1; ohne.push(l, l, l); }
  }
  const mach = (d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.map((v, i) => (d ? ohne[i] * (v + n[i] * d) : v) + (i % 3 === 1 ? 0.016 : 0)), 3)) /* etwas angehoben, sonst schneidet der Tisch die Kontur unter den Füßen ab */; g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  return { koerper: mach(0), kontur: mach(0.016) };
}
const KUGEL = [new THREE.SphereGeometry(1, 40, 28), new THREE.SphereGeometry(1, 16, 11)], KL = new THREE.SphereGeometry(1, 12, 8), RI = new THREE.TorusGeometry(1, 0.26, 8, 22);
const bogen = (r, d) => new THREE.TorusGeometry(r, d, 6, 16, Math.PI);
const beide = (t) => [-1, 1].flatMap((s) => t.map(([g, f, [x, y, z], sk, [a, b, c] = [0, 0, 0], dt]) => [g, f, [x * s, y, z], sk, [a, b * s, c * s], dt]));
const GRUEN = '#4fc23a', DGRUEN = '#3aa42c';
const blitzForm = (() => { const s = new THREE.Shape(); [[0.05, 0.16], [-0.09, -0.02], [-0.01, -0.02], [-0.05, -0.17], [0.1, 0.04], [0.02, 0.04]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); })();
const [FROSCH, FROSCH_KLEIN] = KUGEL.map((KU) => giesse([
  [KU, GRUEN, [0, 0.33, 0], [0.36, 0.32, 0.31]], [KU, '#d3f2a4', [0, 0.31, 0.09], [0.27, 0.25, 0.24], [0, 0, 0], 1], [KU, GRUEN, [0, 0.62, 0.02], [0.4, 0.26, 0.31]],
  [new THREE.CylinderGeometry(0.2, 0.44, 0.56, 24, 1), '#e8343f', [0, 0.32, -0.22], [1, 1, 0.42]],
  [bogen(0.2, 0.014), '#1d3a18', [0, 0.62, 0.315], [1, 0.5, 1], [0.12, 0, Math.PI], 1], [new THREE.BoxGeometry(0.76, 0.06, 0.24), '#e8343f', [0, 0.82, 0.02], [1, 1, 1], [0, 0, 0], 1], [blitzForm, '#ffd21f', [0, 0.32, 0.325], [1, 1, 1], [0, 0, 0], 1],
  ...beide([[KU, GRUEN, [0.18, 0.82, 0.08], [0.165, 0.165, 0.15]], [RI, '#e8343f', [0.18, 0.835, 0.25], [0.12, 0.12, 0.14]], [KU, '#ffffff', [0.18, 0.835, 0.2], [0.12, 0.12, 0.09], [0, 0, 0], 1], [KL, '#1b1b2a', [0.165, 0.83, 0.285], [0.052, 0.058, 0.025], [0, 0, 0], 1], [KL, '#ffffff', [0.185, 0.855, 0.308], [0.016, 0.016, 0.01], [0, 0, 0], 1],
    [KU, DGRUEN, [0.35, 0.16, 0.02], [0.17, 0.17, 0.25], [0, 0.3, 0]], [KU, GRUEN, [0.4, 0.045, 0.2], [0.14, 0.045, 0.19], [0, 0.45, 0]], [KU, GRUEN, [0.25, 0.24, 0.25], [0.065, 0.17, 0.065], [0.25, 0, 0.12]], [KL, GRUEN, [0.19, 0.05, 0.36], [0.09, 0.04, 0.1]]]),
]));
const kunststoff = (o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35, ...o });
const kontur = (o = {}) => new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, ...o });
const einzeln = (g, mk, mo) => gruppe(() => { netz(g.koerper, mk); innen(netz(g.kontur, mo)); });
const NM = 130;
const schar = (g) => { const mk = [new THREE.InstancedMesh(g.koerper, kunststoff(), NM), new THREE.InstancedMesh(g.kontur, kontur(), NM)]; mk[0].castShadow = mk[0].receiveShadow = true; for (const m of mk) { m.frustumCulled = false; m.count = 0; G.add(m); } return (lagen) => mk.forEach((m) => { m.count = Math.min(NM, lagen.length); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); lagen.forEach(({ p, s = 0.2, r = [0, 0, 0] }, i) => { if (i < NM) m.setMatrixAt(i, M.compose(p, q.setFromEuler(e.set(...r)), V(s, s, s))); }); m.instanceMatrix.needsUpdate = true; }); };

// ---------- Handy ----------
const hz = { m: 'spiel', n: 0 };
const blase = (g, x, y, w, h, f) => { rund(g, x, y, w, h, 46, f); g.beginPath(); g.moveTo(x + 40, y + h - 20); g.lineTo(x + 6, y + h + 60); g.lineTo(x + 124, y + h - 6); g.fill(); };
const kreisBild = (g, n, x, y, r, f) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); g.clip(); male(g, n, x, y + r * 0.12 + 0.235 * r * 7.4, r * 7.4); g.restore(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const MAL = {
  spiel: (g, w, h, n) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#38b6ff'); v.addColorStop(1, '#c9f1ff'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (const [x, y] of [[90, 330], [430, 440]]) for (const d of [-44, 0, 44]) { g.beginPath(); g.arc(x + d - n * 3, y - (d ? 0 : 20), 42, 0, 7); g.fill(); }
    g.fillStyle = '#7fd14a'; g.fillRect(0, 900, w, h); g.fillStyle = '#5ab02f'; for (let i = -1; i < 9; i++) g.fillRect(i * 80 - (n * 16) % 80, 900, 40, 30); g.fillStyle = '#b7743b'; g.fillRect(0, 960, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#ffd21f'; g.strokeStyle = '#c98a00'; g.lineWidth = 8; g.beginPath(); g.ellipse(((i * 170 - n * 16) % 680 + 680) % 680 - 40, 560, 30, 36, 0, 0, 7); g.fill(); g.stroke(); }
    male(g, 'tf', w / 2, 800 - Math.abs(Math.sin(n * 0.32)) * 190, 330, Math.sin(n * 0.32) * 0.12);
    g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = INK; g.font = `900 104px ${SCHRIFT}`; g.textAlign = 'center'; for (const [t, y] of [['TURBO', 140], ['FROSCH', 240]]) { g.strokeText(t, w / 2, y); text(g, t, w / 2, y, 104, '#ffd21f'); }
  },
  opa: (g, w, h, n) => {
    g.fillStyle = '#e7dfd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#0f7a5a'; g.fillRect(0, 0, w, 210); kreisBild(g, 'opa_winkt', 108, 106, 78, '#ffe2a8'); text(g, 'OPA', 330, 134, 92, '#fff');
    if (n === 0) { rund(g, 40, 420, 270, 130, 44, '#fff'); g.fillStyle = '#8fa39a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(110 + i * 64, 485, 19, 0, 7); g.fill(); } }
    if (n >= 1) { blase(g, 36, 300, 488, 360, '#fff'); text(g, 'Ich nehme', 280, 392, 76, INK); text(g, '100', 280, 600, 232, '#1f9d55'); }
    if (n >= 2) { blase(g, 36, 712, 488, 230, '#fff'); text(g, 'Mit Rechnung,', 280, 806, 62, INK, 800); text(g, 'bitte!', 280, 892, 72, INK); }
  },
};
let handyTex;

// ---------- Papier ----------
const papier = (g, w, h, f = '#fffdf6') => { g.fillStyle = f; g.fillRect(0, 0, w, h); };
const strich = (g, x, y, b, f = '#b9b4c6', d = 14) => { g.fillStyle = f; g.fillRect(x, y, b, d); };
const BILD = {
  rechnung: (g, w, h) => { papier(g, w, h); text(g, 'RECHNUNG', w / 2, 120, 104, INK); strich(g, 50, 165, w - 100, INK, 8); text(g, '100 Frösche', w / 2, 290, 74, INK, 700); text(g, '2.000 €', w / 2, 400, 108, '#1f9d55'); rund(g, 40, 500, w - 80, 320, 26, '#ffe66b'); text(g, 'VERKÄUFER:', w / 2, 602, 76, INK); text(g, 'DU', w / 2, 780, 196, ROT); },
  abmahnung: (g, w, h) => { papier(g, w, h); g.fillStyle = ROT; g.fillRect(0, 0, w, 210); text(g, 'ABMAHNUNG', w / 2, 136, 84, '#fff'); male(g, 'tf', w / 2, 325, 180); text(g, 'Das macht:', w / 2, 495, 54, INK, 800); text(g, '1.300 €', w / 2, 622, 128, ROT); rund(g, 40, 668, w - 80, 178, 24, '#ffd9d4'); text(g, 'Strafe möglich:', w / 2, 730, 46, INK, 800); text(g, 'bis 5 Jahre Haft', w / 2, 812, 58, ROT); },
  geheim: (g, w, h) => { papier(g, w, h); for (let i = 0; i < 9; i++) strich(g, 60, 90 + i * 84, (w - 120) * [0.6, 1, 0.85, 1, 0.7, 0.95, 0.5, 0.9, 0.4][i], i ? '#c4bfd2' : INK, i ? 16 : 34); },
};
const schild = (t1, t2, f = '#ffd21f', c = INK) => (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = w * 0.02; g.strokeRect(0, 0, w, h); if (t2) { text(g, t1, w / 2, h * 0.36, h * 0.22, c); text(g, t2, w / 2, h * 0.82, h * 0.42, c); } else text(g, t1, w / 2, h * 0.69, h * 0.54, c); };
const tafel = (w, h, malen, d = 0.02) => gruppe(() => { kiste(w + 0.012, h + 0.012, d, INK, 0, 0, 0, 0, 0.006); innen(flaeche(w, h, new THREE.MeshStandardMaterial({ map: tex(Math.round(w * 1400), Math.round(h * 1400), malen), roughness: 0.8 }), 0, 0, d / 2 + 0.002)); });

function drucker() {
  const FR = phys({ color: '#34304a', roughness: 0.45, clearcoat: 0.5 }), OR = phys({ color: '#ff7a2f', roughness: 0.35, clearcoat: 0.8 });
  D.drucker = gruppe((g) => {
    kiste(0.66, 0.085, 0.56, FR, 0, 0.045, 0, 0, 0.02); kiste(0.6, 0.02, 0.5, OR, 0, 0.092, 0, 0, 0.008);
    for (const s of [-1, 1]) { kiste(0.05, 0.74, 0.07, FR, s * 0.3, 0.45, -0.14, 0, 0.012); kiste(0.052, 0.05, 0.072, OR, s * 0.3, 0.14, -0.14, 0, 0.01); }
    kiste(0.65, 0.05, 0.07, FR, 0, 0.83, -0.14, 0, 0.012); innen(kiste(0.2, 0.05, 0.012, OR, 0.18, 0.05, 0.283, 0, 0.008)); innen(kiste(0.15, 0.034, 0.012, new THREE.MeshBasicMaterial({ color: '#8dffb0', toneMapped: false }), 0.18, 0.05, 0.287, 0, 0.004)); innen(zyl(0.018, 0.018, 0.02, OR, 0.03, 0.05, 0.285, 20)).rotation.x = Math.PI / 2;
    D.bettP = gruppe(() => { kiste(0.44, 0.018, 0.4, phys({ color: '#2b7fc4', roughness: 0.25, clearcoat: 1 }), 0, BY - 0.012, 0, 0, 0.006); });
    D.balken = gruppe(() => { kiste(0.6, 0.032, 0.035, STAHL, 0, 0, -0.1, 0, 0.006); D.kopf = gruppe(() => { kiste(0.12, 0.13, 0.1, OR, 0, 0.02, -0.045, 0, 0.018); innen(zyl(0.028, 0.028, 0.012, '#34304a', 0, 0.03, 0.01, 20)).rotation.x = Math.PI / 2; zyl(0.022, 0.007, 0.045, STAHL, 0, -0.065, -0.03, 16); innen(kugel(0.009, new THREE.MeshBasicMaterial({ color: '#ffe08a', toneMapped: false }), 0, -0.09, -0.03)); }); });
    D.rolle = gruppe((q) => { q.position.set(-0.13, 1.0, -0.14); const m = std('#4fc23a', { roughness: 0.5 }); netz(new THREE.TorusGeometry(0.1, 0.034, 12, 36), m); for (const z of [-0.036, 0.036]) netz(new THREE.TorusGeometry(0.125, 0.012, 8, 36), '#f6efe2', 0, 0, z); for (let i = 0; i < 3; i++) { const b = innen(kiste(0.24, 0.022, 0.012, '#f6efe2', 0, 0, 0.036)); b.rotation.z = i * 1.047; } });
    D.halter = kiste(0.03, 0.2, 0.03, FR, -0.13, 0.92, -0.14);
  });
}

function baueOrte(szene) {
  G = szene;
  handyTex = tex(560, 1160, (g, w, h) => { g.save(); MAL[hz.m](g, w, h, hz.n); g.restore(); });
  const tisch = (b, t, m, bein) => { kiste(b, 0.045, t, m, 0, TY - 0.0225, 0, 0, 0.015); for (const x of [-b / 2 + 0.07, b / 2 - 0.07]) for (const z of [-t / 2 + 0.07, t / 2 - 0.07]) kiste(0.055, TY - 0.04, 0.055, bein, x, (TY - 0.04) / 2, z, 0, 0.01); };
  const blende = (b, m, z) => kiste(b, TY - 0.05, 0.03, m, 0, (TY - 0.05) / 2, z, 0, 0.006);
  const poster = (x, y, z, w, h, malen) => { kiste(w + 0.03, h + 0.03, 0.02, '#8a5a32', x, y, z, 0, 0.006); innen(flaeche(w, h, leinwand(tex(Math.round(w * 800), Math.round(h * 800), malen)), x, y, z + 0.012)); };
  const regal = (x, y, z) => { kiste(0.6, 0.025, 0.18, holz('#c98f52'), x, y, z, 0, 0.006); [['#e8343f', 0.16], ['#ffd23f', 0.2], ['#3b6fd6', 0.17], ['#8a5ad8', 0.21], ['#2bb3a3', 0.15]].forEach(([f, h], i) => kiste(0.045, h, 0.13, f, x - 0.24 + i * 0.052, y + 0.013 + h / 2, z, 0, 0.004)); };
  // ---- Dein Zimmer
  ort(szene, 'zimmer', () => {
    flaeche(7, 6, leinwand(dielen('#d9a873', '#a87446', [4, 3])), 0, 0, 0, -Math.PI / 2); flaeche(7, 3.2, leinwand(streifen('#bfe0ea', '#b3d8e4', [8, 1])), 0, 1.6, -1.5); innen(kiste(7, 0.13, 0.04, '#ffffff', 0, 0.065, -1.48));
    innen(kiste(0.92, 1.0, 0.05, '#ffffff', -0.72, 1.62, -1.47)); D.fenster = innen(flaeche(0.8, 0.88, new THREE.MeshBasicMaterial({ map: tex(400, 440, (g, w, h) => { const n = D.istNacht, v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, n ? '#121a44' : '#8fd0f5'); v.addColorStop(1, n ? '#2c3a7c' : '#fdf3d3'); g.fillStyle = v; g.fillRect(0, 0, w, h); if (n) { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(280, 120, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) g.fillRect((i * 97) % w, (i * 61) % h, 4, 4); } else { g.fillStyle = '#fff'; for (const d of [-40, 0, 40]) { g.beginPath(); g.arc(150 + d, 140 - (d ? 0 : 16), 36, 0, 7); g.fill(); } } g.fillStyle = n ? '#1c3a34' : '#86bd6c'; g.beginPath(); g.ellipse(120, h + 20, 240, 110, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(w / 2 - 6, 0, 12, h); }), toneMapped: false }), -0.72, 1.62, -1.44));
    regal(1.0, 1.62, -1.38); regal(1.0, 1.22, -1.38);
    tisch(1.9, 0.78, holz('#e2b071'), holz('#b98249'));
    blende(1.8, holz('#cf9a5c'), 0.3);
    D.kalender = gruppe((g) => { g.position.set(-0.2, 1.4, -1.44); kiste(0.4, 0.46, 0.03, '#ffffff', 0, 0, 0, 0, 0.008); D.kalT = tex(360, 420, (c, w, h) => { papier(c, w, h); c.fillStyle = ROT; c.fillRect(0, 0, w, 110); text(c, 'NACHT', w / 2, 82, 70, '#fff'); text(c, String(D.nacht ?? 1), w / 2, 350, 230, INK); }); innen(flaeche(0.37, 0.43, new THREE.MeshStandardMaterial({ map: D.kalT, roughness: 0.8 }), 0, 0, 0.018)); });
    D.muenze = gruppe(() => { const m = phys({ color: '#f2c230', metalness: 0.5, roughness: 0.3 }); zyl(0.075, 0.075, 0.016, m, 0, 0, 0, 40).rotation.x = Math.PI / 2; innen(flaeche(0.11, 0.11, new THREE.MeshBasicMaterial({ map: tex(200, 200, (g) => { g.fillStyle = '#e9e4d4'; g.beginPath(); g.arc(100, 100, 98, 0, 7); g.fill(); text(g, '1 €', 100, 134, 96, INK); }), transparent: true, alphaTest: 0.5 }), 0, 0, 0.0095)); });
    D.glas = gruppe(() => { const m = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.1, depthWrite: false }); innen(kiste(0.5, 0.52, 0.5, m, 0, 0.26, 0, 0, 0.01)); for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) kiste(0.018, 0.52, 0.018, STAHL, x, 0.26, z); for (const y of [0.01, 0.52]) { for (const z of [-0.25, 0.25]) kiste(0.52, 0.018, 0.018, STAHL, 0, y, z); for (const x of [-0.25, 0.25]) kiste(0.018, 0.018, 0.52, STAHL, x, y, 0); } });
    D.zettel = innen(flaeche(0.3, 0.4, leinwand(tex(450, 600, BILD.geheim), { color: '#bdb8ae' }), 0, TY + 0.004, 0.03, -Math.PI / 2));
    D.stift = gruppe(() => { zyl(0.011, 0.011, 0.2, '#3b6fd6', 0, 0.125, 0, 16); zyl(0.011, 0.002, 0.026, '#f0c89a', 0, 0.013, 0, 16); zyl(0.0125, 0.0125, 0.03, '#e8343f', 0, 0.225, 0, 16); });
  });
  // ---- Dein Bett bei Nacht
  ort(szene, 'bett', () => {
    flaeche(6, 7, leinwand(dielen('#8f6a4c', '#5d4028', [3, 4])), 0, 0, -1, -Math.PI / 2); flaeche(6, 3.2, std('#5b7fb0'), 0, 1.6, -2.3); for (const s of [-1, 1]) flaeche(7, 3.2, std('#4d6f9f'), s * 1.7, 1.6, -1, 0, -s * Math.PI / 2);
    const dk = leinwand(tex(256, 256, (g, w, h) => { g.fillStyle = '#4a67b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b7ac8'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 28, h); }, [2, 2])); kiste(1.35, 0.3, 1.9, dk, 0, 0.42, 0.55, 0, 0.12); kiste(1.5, 0.7, 0.07, holz('#a9683a'), 0, 0.35, -0.62, 0, 0.03);
    G.position.x = OX.bett; gruppe((g) => { g.position.set(0, 0, -1.45); tisch(1.6, 0.6, holz('#b98249'), holz('#8a5a32')); });
  });
  // ---- Flohmarkt
  ort(szene, 'markt', () => {
    innen(flaeche(16, 9, new THREE.MeshBasicMaterial({ map: tex(1024, 576, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#9ed8f7'); v.addColorStop(0.75, '#fdf4d8'); g.fillStyle = v; g.fillRect(0, 0, w, h); const H = ['#f3cfa0', '#f0b9a0', '#cfe0c0', '#f6dfa6', '#d9c7e6']; for (let i = 0; i < 9; i++) { const x = i * 120 - 20, hh = 130 + (i * 53) % 60; g.fillStyle = H[i % 5]; g.fillRect(x, 440 - hh, 116, hh); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x - 6, 440 - hh); g.lineTo(x + 58, 380 - hh); g.lineTo(x + 122, 440 - hh); g.fill(); g.fillStyle = '#8fc4de'; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) g.fillRect(x + 22 + a * 46, 455 - hh + b * 52, 26, 32); } g.fillStyle = '#7fb765'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(i * 70, 440, 44 + (i % 3) * 10, 0, 7); g.fill(); } g.fillStyle = '#d9cdb8'; g.fillRect(0, 446, w, h); }) }), 0, 2.45, -6.5));
    flaeche(18, 14, leinwand(tex(512, 512, (g, w, h) => { g.fillStyle = '#d3c6b0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.fillStyle = ['#dccfb9', '#cbbda6', '#d6c9b3'][(x * 7 + y * 3) % 3]; g.beginPath(); g.roundRect(x * 64 - (y % 2) * 32 + 3, y * 64 + 3, 58, 58, 12); g.fill(); } }, [7, 6])), 0, 0, 0, -Math.PI / 2);
    const stand = (x, z, a, b) => gruppe((g) => { g.position.set(x, 0, z); for (const s of [-1, 1]) for (const q of [-0.5, 0.5]) zyl(0.03, 0.03, 2.1, '#f6efe2', s * 0.95, 1.05, q, 10); const t = leinwand(streifen(a, b, [2, 1])); const d = kiste(2.15, 0.05, 1.35, t, 0, 2.18, 0.05, 0, 0.01); d.rotation.x = 0.22; kiste(2.15, 0.24, 0.03, t, 0, 1.96, 0.72, 0, 0.006); kiste(1.8, 0.8, 0.6, holz('#c98f52'), 0, 0.4, 0.15); [['#e8343f', -0.6], ['#3b6fd6', -0.2], ['#ffd23f', 0.15], ['#2bb3a3', 0.55]].forEach(([f, q], i) => (i % 2 ? kugel(0.13, f, q, 0.92, 0.2) : kiste(0.22, 0.26, 0.2, f, q, 0.93, 0.2, i))); });
    stand(-1.55, -3.3, '#e8343f', '#fff6e6'); stand(1.6, -3.9, '#2b9c8f', '#fff6e6'); stand(0.1, -5.2, '#f2a52c', '#fff6e6');
    const F = ['#e8343f', '#ffd23f', '#3b6fd6', '#4fc23a', '#ff7fb0']; for (let i = 0; i < 17; i++) { const x = -2 + i * 0.25, d = innen(netz(new THREE.ConeGeometry(0.09, 0.2, 3), F[i % 5], x, 2.62 - Math.cos((i - 8) / 8 * 1.3) * 0.22, -1.7)); d.rotation.x = Math.PI; d.scale.z = 0.12; }
    tisch(1.7, 0.74, leinwand(tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : '#f3b7bd'; g.fillRect(i * 64, j * 64, 64, 64); } }, [4, 2])), holz('#b98249'));
    kiste(1.72, 0.56, 0.02, leinwand(streifen('#f3b7bd', '#ffffff', [3, 1])), 0, TY - 0.3, 0.375, 0, 0.004); // Tischdecke vorn
    D.preis = tafel(0.5, 0.25, schild('TURBOFROSCH', '20 €')); D.preisDu = tafel(0.42, 0.27, (g, w, h) => { schild('', '')(g, w, h); text(g, '20 €', w / 2, h * 0.42, h * 0.3, INK); g.save(); g.translate(w / 2, h * 0.32); g.rotate(-0.12); g.fillStyle = ROT; g.fillRect(-w * 0.3, -9, w * 0.6, 18); g.restore(); text(g, '1 €', w / 2, h * 0.87, h * 0.42, ROT); });
  });
  // ---- Wohnungstür
  ort(szene, 'tuer', () => {
    flaeche(6, 7, leinwand(dielen('#d9a873', '#a87446', [3, 4])), 0, 0, 0, -Math.PI / 2); wandLoch(5, 3, [0, 0, 1.06, 2.12], -0.9, std('#f6dfb8')); for (const s of [-1, 1]) flaeche(6, 3, std('#eccf9f'), s * 1.5, 1.5, 0.4, 0, -s * Math.PI / 2);
    for (const s of [-1, 1]) kiste(0.09, 2.2, 0.14, '#ffffff', s * 0.575, 1.1, -0.88, 0, 0.01); kiste(1.24, 0.09, 0.14, '#ffffff', 0, 2.165, -0.88, 0, 0.01);
    gruppe((g) => { g.position.set(-0.52, 0, -0.84); g.rotation.y = -1.75; kiste(1.0, 2.08, 0.05, holz('#2f7a5b'), 0.5, 1.04, 0, 0, 0.012); for (const y of [0.55, 1.5]) innen(kiste(0.7, 0.72, 0.02, holz('#3a8f6c'), 0.5, y, 0.024, 0, 0.02)); kugel(0.035, STAHL, 0.92, 1.0, 0.05); });
    innen(flaeche(9, 6, new THREE.MeshBasicMaterial({ map: tex(900, 600, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#a9dcf5'); v.addColorStop(0.7, '#fdf6dd'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.fillStyle = '#8cc46f'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(i * 72, 440, 50 + (i % 3) * 12, 0, 7); g.fill(); } g.fillStyle = '#d9cdb8'; g.fillRect(0, 450, w, h); }), color: '#c4c8cc' }), 0, 1.55, -5));
    flaeche(6, 5, std('#d9cdb8'), 0, -0.01, -3.4, -Math.PI / 2);
    D.wagen = gruppe((g) => { g.position.set(0.17, 0, -0.66); const h = holz('#c98f52'); kiste(0.6, 0.03, 0.42, h, 0, 0.2, 0); for (const z of [-0.2, 0.2]) kiste(0.6, 0.2, 0.025, h, 0, 0.3, z); for (const x of [-0.29, 0.29]) kiste(0.025, 0.2, 0.42, h, x, 0.3, 0); for (const x of [-0.2, 0.2]) for (const z of [-0.23, 0.23]) { zyl(0.1, 0.1, 0.035, '#e8343f', x, 0.1, z, 24).rotation.x = Math.PI / 2; innen(zyl(0.035, 0.035, 0.04, '#ffd23f', x, 0.1, z, 16)).rotation.x = Math.PI / 2; } });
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
  r.localClippingEnabled = true;
  const eins = figur(1.72), zwei = figur(1.72), chef = figur(1.72, { x: -300, y: -760, w: 600, h: 790 }), fuesse = figur(0.5, { x: -200, y: -180, w: 400, h: 220 });
  const ARM = { x: -90, y: -140, w: 180, h: 1160 };
  const vorKam = (m) => { m.removeFromParent(); cam.add(m); m.traverse((c) => { c.castShadow = false; }); return m; };
  const armL = vorKam(figur(0.5, ARM)), armR = vorKam(figur(0.5, ARM)); for (const m of [armL, armR]) { m.material.depthTest = false; m.renderOrder = 5; } // sonst schneidet die Tischkante den Ärmel durch
  const HAUTDU = new THREE.MeshBasicMaterial({ color: '#b97a52', toneMapped: false }); let halter;
  const hand = gruppe(() => {
    kiste(0.15, 0.306, 0.014, phys({ color: '#1b1b1f', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0, 0.012); innen(flaeche(0.138, 0.286, new THREE.MeshBasicMaterial({ map: handyTex, toneMapped: false, color: '#dcdcdc' }), 0, 0, 0.008));
    halter = figur(0.5, ARM); halter.castShadow = false; halter.position.set(0.012, -0.1, -0.03); halter.rotation.z = 0.12; halter.scale.setScalar(0.95);
    [0, 0.0022].forEach((d) => { const f = innen(netz(new THREE.CapsuleGeometry(0.021 + d, 0.05, 8, 18), d ? kontur() : HAUTDU)); f.position.set(-0.058, -0.128, -0.03); f.rotation.z = 0.3; }); // Handballen
    [0.05, 0.022, 0.024, 0.02].forEach((l, i) => [0, 0.0022].forEach((d) => { const f = innen(netz(new THREE.CapsuleGeometry((i ? 0.0105 : 0.013) + d, l, 6, 14), d ? kontur() : HAUTDU)); f.position.copy(i ? V(0.069, -0.078 - (i - 1) * 0.023, 0.024) : V(-0.071, -0.112, 0.026)); f.rotation.z = i ? Math.PI / 2 : -0.35; }));
  }, szene);
  drucker();
  // Druckteil: wächst über eine Schnittebene, Schicht für Schicht
  const schnitt = new THREE.Plane(V(0, -1, 0), 1);
  const MK = kunststoff({ clippingPlanes: [schnitt], clipShadows: true, side: THREE.DoubleSide }), MO = kontur({ clippingPlanes: [schnitt] });
  const teilF = einzeln(FROSCH, MK, MO);
  // Mini-Du: deine gezeichnete Hauptfigur als Büste auf gelbem Sockel
  const miniDu = (schneiden) => { const g = gruppe(() => { netz(new THREE.CylinderGeometry(0.115, 0.125, 0.04, 36), phys({ color: '#ffd23f', roughness: 0.35, clearcoat: 0.6, ...(schneiden ? { clippingPlanes: [schnitt] } : {}) }), 0, 0.02, 0); }), f = figur(0.69, { x: -190, y: -790, w: 380, h: 450 }); f.position.y = 0.04 - 0.308; if (schneiden) f.material.clippingPlanes = [schnitt]; g.add(f); g.userData.f = f; return g; };
  const leute = Array.from({ length: 6 }, () => figur(1.72)), LAGE = [[-0.92, -2.3, 0.05], [0.95, -2.4, 0.05], [-0.5, -3.0, 0.15], [0.55, -3.1, 0.15], [1.7, -3.0, 0.1], [-1.75, -2.9, 0.1]];
  const teilD = miniDu(true), dus = Array.from({ length: 10 }, () => miniDu(false));
  const vorn = figur(1.72); vorn.castShadow = false; vorn.material.depthTest = false; vorn.renderOrder = 4; // Arm vom Opa vor dem Umschlag
  const schein = figur(0.5, { x: -60, y: 16, w: 120, h: 76 }); schein.castShadow = false; schein.material.depthTest = false; schein.renderOrder = 4;
  const gross = einzeln(FROSCH, kunststoff(), kontur()); // der eine Frosch, um den es gerade geht
  const legF = schar(FROSCH_KLEIN);
  const tag = tafel(0.15, 0.09, schild('20 €'));
  const blatt = vorKam(gruppe(() => { const m = (n) => new THREE.MeshBasicMaterial({ map: tex(640, 880, BILD[n]), color: '#dedad2', toneMapped: false, side: THREE.DoubleSide }); D.blattM = { rechnung: m('rechnung'), abmahnung: m('abmahnung') }; D.oben = gruppe((g) => { const q = innen(flaeche(0.32, 0.22, D.blattM.rechnung, 0, 0.11, 0)); q.geometry.attributes.uv.array.set([0, 1, 1, 1, 0, 0.5, 1, 0.5]); g.userData.q = q; }); D.unten = gruppe((g) => { const q = innen(flaeche(0.32, 0.22, D.blattM.rechnung, 0, -0.11, 0)); q.geometry.attributes.uv.array.set([0, 0.5, 1, 0.5, 0, 0, 1, 0]); g.userData.q = q; g.userData.r = innen(flaeche(0.32, 0.22, std('#efe9da', { side: THREE.DoubleSide }), 0, -0.11, -0.0015)); }); }));
  const UM = () => { kiste(0.34, 0.22, 0.045, phys({ color: '#e0c48a', roughness: 0.9 }), 0, 0, 0, 0, 0.014); };
  const um1 = gruppe(() => { UM(); D.lasche = gruppe((g) => { g.position.set(0, 0.105, 0.024); const s = new THREE.Shape(); s.moveTo(-0.165, 0); s.lineTo(0.165, 0); s.lineTo(0, -0.13); s.closePath(); innen(netz(new THREE.ShapeGeometry(s), std('#c9a864', { side: THREE.DoubleSide }), 0, 0, 0)); innen(kugel(0.018, ROT, 0, -0.118, 0.002)); }); }, szene);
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
  const nah = (ab, set, p, a, o = {}) => { const { d = 1.0, h = 1.5, lo = 0, dx = 0, fov = 42, zu = 1.12, ...rest } = o; const um = (dd) => p.clone().add(V(Math.sin(a) * dd, h + 0.03, Math.cos(a) * dd)), b = p.clone().add(V(dx, h - lo, 0)); return E(ab, set, um(d * zu), um(d), b, b, fov, { fok: p.clone().add(V(0, h, 0)), ...rest }); };
  const det = (ab, set, z, v, o = {}) => { const { fov = 38, ...rest } = o; return E(ab, set, z.clone().add(v.clone().multiplyScalar(1.16)), z.clone().add(v), z, z, fov, rest); };
  const zi = (x, y, z) => P('zimmer', x, y, z), be = (x, y, z) => P('bett', x, y, z), ma = (x, y, z) => P('markt', x, y, z), tu = (x, y, z) => P('tuer', x, y, z);
  const KZ = zi(0.4, 0, -0.62), KM = ma(0, 0, -0.72), GF = 0.36; // GF = Größe des Froschs im Drucker
  const GEHAEUSE = zi(-0.12, TY, 0), BETT = zi(-0.12, TY + BY, 0);
  const HD = (ab, m, z, o = {}) => det(ab, o.set ?? 'zimmer', z.clone().add(V(o.sx ?? 0, 0.03, 0)), V(0.03, 0.02, o.d ?? 0.56), { handy: m, hp: z, fov: 44, ...o });
  // Reihen auf dem Markttisch
  const REIHE = Array.from({ length: 10 }, (_, i) => ({ p: ma(-0.56 + (i % 5) * 0.28, TY, i < 5 ? -0.14 : 0.14), s: 0.23, r: [0, Math.sin(i * 2.3) * 0.3, 0] }));
  const HOOK = { k: 'k_euro', kP: KZ, dr: 1, teil: 'f', tag: 1 };
  const EIN = [
    E(0, 'zimmer', zi(0.06, 1.46, 1.75), zi(0.04, 1.4, 1.5), zi(0.03, 1.24, -0.1), zi(0.03, 1.24, -0.1), 50, { ...HOOK, w: [0.3, 0.96] }),
    det(W(0, 'Geld'), 'zimmer', zi(-0.06, TY + 0.4, 0.05), V(0.14, 0.12, 1.12), { ...HOOK, fov: 46, w: [0.96, 1.05], tx: 0.13 }),
    E(S(1), 'markt', ma(0, 1.46, 1.05), ma(0, 1.42, 0.85), ma(0, 1.22, -0.7), ma(0, 1.24, -0.7), 50, { k: 'kd_kauft', kP: ma(-0.09, 0, -0.78), haelt: 1, reihe: 1 }),

    E(S(2), 'zimmer', zi(0.1, 1.5, 2.0), zi(0.06, 1.46, 1.8), zi(0.05, 1.26, -0.1), zi(0.05, 1.26, -0.1), 50, { k: 'k_jubel', kP: KZ, dr: 1, faellt: 1, wisch: 1 }),
    nah(W(2, 'gekostet'), 'zimmer', zi(0.2, 0, -0.62), 0.04, { k: 'k_oh', kP: zi(0.2, 0, -0.62), dr: 1, drP: zi(-0.42, TY, -0.1), h: 1.45, d: 1.3, fov: 46 }),
    E(S(3), 'zimmer', zi(0.3, 1.25, 0.9), zi(-0.45, 1.2, 0.85), zi(-0.12, 1.08, 0), zi(-0.12, 1.08, 0), 44, { dr: 1, gross: BETT, kopfHoch: 1 }),
    E(W(3, 'Turbofrosch'), 'zimmer', zi(-0.1, 1.16, 1.1), zi(-0.12, 1.15, 0.92), zi(-0.12, 1.1, 0), zi(-0.12, 1.11, 0), 44, { dr: 1, gross: BETT, kopfHoch: 1, hops: 1 }),
    HD(W(3, 'Handyspiel'), 'spiel', zi(-0.09, 1.02, 0.58), { d: 0.8, sx: 0.075, neben: 1 }),

    det(S(4), 'zimmer', zi(-0.25, TY + 1.0, -0.14), V(0.3, -0.02, 0.85), { dr: 1, rolle: 1, fov: 44, wisch: 1, teil: 'f', w: [0.4, 0.5] }),
    det(W(4, 'ein'), 'zimmer', zi(0.02, TY + 0.03, 0.22), V(0.04, 0.22, 1.02), { fov: 42, muenze: 1, gross: zi(0.12, TY, 0.12), gs: 0.24 }),
    det(S(5), 'zimmer', zi(0, TY + 0.15, 0.12), V(0.05, 0.1, 0.98), { fov: 42, gross: zi(0, TY, 0.12), gs: 0.34, klebt: 1 }),

    E(S(6), 'markt', ma(0.35, 1.65, 2.3), ma(0.2, 1.55, 1.85), ma(0, 1.12, -0.6), ma(0, 1.12, -0.6), 52, { k: 'k_ruft', kP: ma(0.1, 0, -0.72), reihe: 10, preis: 1, wisch: 1 }),
    E(S(7), 'markt', ma(-0.1, 1.5, 1.5), ma(0, 1.45, 1.3), ma(0, 1.22, -0.6), ma(0, 1.22, -0.6), 54, { k: 'kd_drei', kP: KM, reihe: 10, opaDa: 1 }),
    nah(W(7, 'alle'), 'markt', ma(0.12, 0, -0.72), 0.06, { k: 'k_kasse', kP: ma(0.2, 0, -0.72), h: 1.3, lo: 0.06, d: 1.6, fov: 50 }),
    E(S(8), 'markt', ma(0.1, 1.5, 1.5), ma(0.06, 1.48, 1.25), ma(0.02, 1.3, -0.9), ma(0.02, 1.3, -0.9), 50, { k: 'opa_foto', kP: ma(0.02, 0, -0.85), gr: 0.96, wisch: 1 }),
    nah(W(8, 'deinen'), 'markt', ma(0.02, 0, -0.85), 0, { k: 'opa_foto', kP: ma(0.02, 0, -0.85), gr: 0.96, h: 1.4, d: 1.25, dx: 0.12, fov: 48 }),

    E(S(9), 'zimmer', zi(0.1, 1.5, 1.95), zi(0.08, 1.45, 1.75), zi(0.06, 1.28, -0.1), zi(0.06, 1.28, -0.1), 50, { k: 'k_grinst', kP: KZ, dr: 1, teil: 'f', w: [0.2, 1.0], tisch: 4, wisch: 1 }),
    E(W(9, 'Tag'), 'zimmer', zi(0.22, 1.4, 1.65), zi(0.18, 1.36, 1.45), zi(0.04, 1.25, -0.1), zi(0.04, 1.25, -0.1), 50, { k: 'k_euro', kP: KZ, dr: 1, teil: 'f', w: [0.1, 1.0], tisch: 8, schnell: 1 }),
    E(W(9, 'Nacht'), 'zimmer', zi(-0.2, 1.38, 1.6), zi(-0.05, 1.36, 1.4), zi(0.06, 1.25, -0.1), zi(0.06, 1.25, -0.1), 50, { k: 'k_nacht', kP: KZ, dr: 1, teil: 'f', w: [0.1, 1.0], tisch: 14, nacht: 1, schnell: 1 }),
    E(S(10), 'bett', be(0.02, 1.5, 1.75), be(0.0, 1.42, 1.5), be(0, 0.98, -0.6), be(0, 0.99, -0.6), 54, { k: 'k_nacht', kP: be(0.45, 0, -1.95), dr: 1, drP: be(-0.12, TY, -1.45), teil: 'f', w: [0.2, 0.9], decke: 1, nacht: 1 }),
    E(S(11), 'zimmer', zi(0.12, 1.55, 1.8), zi(0.08, 1.48, 1.6), zi(0.1, 1.28, -0.3), zi(0.1, 1.3, -0.3), 52, { k: 'k_jubel', kP: zi(0.12, 0, -0.62), tisch: 40, regen: 1, wisch: 1 }),
    nah(W(11, 'im'), 'zimmer', zi(0.12, 0, -0.62), 0.05, { k: 'k_euro', kP: zi(0.12, 0, -0.62), h: 1.46, d: 1.15, fov: 48, regen: 1, tisch: 40 }),

    E(S(12), 'zimmer', zi(0.1, 1.42, 1.3), zi(0.06, 1.34, 1.05), zi(0.02, 1.02, 0), zi(0.02, 1.02, 0), 48, { tisch: 40, handy: 'opa', hp: zi(0.02, 1.02, 0.5), hs: 0.85, wisch: 1 }),
    HD(W(12, 'Ich'), 'opa', zi(0.02, 1.1, 0.45), { tisch: 40 }),
    nah(S(13), 'zimmer', zi(0.12, 0, -0.62), 0, { k: 'k_wow', kP: zi(0.12, 0, -0.62), h: 1.38, d: 1.85, fov: 52, regen: 1, tisch: 40 }),
    HD(S(14), 'opa', zi(0.02, 1.1, 0.45), { tisch: 40, d: 0.52 }),
    E(S(15), 'zimmer', zi(-0.1, 1.58, 1.8), zi(-0.06, 1.56, 1.6), zi(0, 1.3, -0.3), zi(0, 1.3, -0.3), 52, { k: 'k_schreibt', kP: zi(0, 0.03, -0.18), zettel: 1, wisch: 1 }),
    nah(W(15, 'Kumpel'), 'zimmer', zi(0, -0.13, -0.28), -0.05, { k: 'k_grinst', kP: zi(0, -0.13, -0.28), h: 1.46, d: 1.15, fov: 48, zettel: 1 }),

    E(S(16), 'zimmer', zi(0.05, 1.66, 1.95), zi(0.03, 1.6, 1.75), zi(0.02, 1.28, -0.3), zi(0.02, 1.28, -0.3), 52, { berg: 1, dr: 1, drP: zi(-0.62, TY, -0.05), teil: 'f', w: [0, 1], schnell: 1, wisch: 1 }),
    E(W(16, 'holt'), 'tuer', tu(0.05, 1.45, 2.1), tu(0.03, 1.4, 1.85), tu(0, 1.05, -0.9), tu(0, 1.05, -0.9), 52, { k: 'opa_winkt', kP: tu(-0.2, 0, -1.15), gr: 0.96, wagen: 1, wisch: 1 }),
    E(S(17), 'tuer', tu(-0.05, 1.45, 0.85), tu(-0.04, 1.43, 0.65), tu(-0.04, 1.29, -1.1), tu(-0.04, 1.3, -1.1), 50, { k: 'opa_gibt', kP: tu(-0.12, 0, -1.15), gr: 0.96, wagen: 1, um: 'gibt' }),
    E(W(17, 'Umschlag'), 'zimmer', zi(0.0, 1.45, 1.55), zi(0.0, 1.43, 1.35), zi(0.02, 1.48, -0.5), zi(0.02, 1.5, -0.5), 50, { k: 'k_tanz', kP: zi(0.05, 0, -0.62), um: 'hand' }),

    E(S(18), 'tuer', tu(0, 1.4, 1.2), tu(0, 1.4, 1.2), tu(0, 1.15, -0.9), tu(0, 1.15, -0.9), 48, { um: 'auf', still: 1, k: 'opa_wartet', kP: tu(0, 0, -1.15), gr: 0.96 }),
    E(S(20), 'tuer', tu(0.0, 1.45, 0.75), tu(0.0, 1.43, 0.55), tu(-0.02, 1.29, -1.1), tu(-0.02, 1.3, -1.1), 52, { k: 'opa_winkt', kP: tu(0, 0, -1.15), gr: 0.96, wisch: 1 }),
    E(W(20, 'der', 1), 'tuer', tu(0.0, 1.45, 0.85), tu(0.0, 1.43, 0.7), tu(0, 1.32, -1.1), tu(0, 1.32, -1.1), 52, { k: 'opa_anzug', kP: tu(0, 0, -1.15), gr: 0.96, poppt: 1 }),
    E(W(20, 'Turbofrosch'), 'tuer', tu(0.0, 1.5, 1.25), tu(0.0, 1.5, 1.1), tu(0, 1.36, -1.1), tu(0, 1.38, -1.1), 52, { k: 'opa_anzug', kP: tu(-0.24, 0, -1.12), gr: 0.86, chef: 1 }),

    det(S(21), 'zimmer', zi(0, TY + 0.13, 0.1), V(0.1, 0.12, 1.25), { fov: 46, gross: zi(0, TY, 0.1), gs: 0.28, glas: 1, wisch: 1 }),
    nah(W(21, 'nur'), 'zimmer', zi(0.05, 0, -0.62), 0.03, { k: 'k_bauch', kP: zi(0.05, 0, -0.62), h: 1.26, d: 1.9, fov: 50 }),
    E(S(22), 'tuer', tu(0, 1.4, 1.2), tu(0, 1.4, 1.2), tu(0, 1.15, -0.9), tu(0, 1.15, -0.9), 48, { blatt: 'rechnung', k: 'opa_anzug', kP: tu(0, 0, -1.15), gr: 0.96, still: 1 }),
    E(S(23), 'tuer', tu(0.05, 1.45, 0.95), tu(0.06, 1.44, 0.8), tu(0.02, 1.27, -1.1), tu(0.03, 1.28, -1.1), 52, { k: 'opa_schaut', kP: tu(-0.22, 0, -1.12), gr: 0.92, k2: 'k_sagt' }),

    E(S(24), 'zimmer', zi(0.06, 1.46, 1.75), zi(0.04, 1.42, 1.55), zi(0.03, 1.27, -0.1), zi(0.03, 1.27, -0.1), 50, { k: 'k_reibt', kP: KZ, dr: 1, teil: 'd', w: [0.12, 0.85], wisch: 1 }),
    det(W(24, 'dich'), 'zimmer', zi(-0.12, TY + BY + 0.32, 0.02), V(0.1, 0.06, 1.0), { dr: 1, teil: 'd', w: [0.95, 1.02], fov: 44 }),
    E(S(25), 'markt', ma(0.1, 1.55, 1.75), ma(0.05, 1.48, 1.5), ma(0, 1.12, -0.5), ma(0, 1.12, -0.5), 52, { k: 'kd_naja', kP: ma(0.25, 0, -0.85), geht: 1, dus: 10, preisDu: 1, wisch: 1 }),
    E(S(26) - 1.2, 'markt', ma(0, 1.5, 1.75), ma(0, 1.47, 1.65), ma(0, 1.14, -0.5), ma(0, 1.14, -0.5), 52, { k: 'k_leer', kP: ma(0.02, 0, -0.72), dus: 10 }),
    E(S(26), 'zimmer', zi(0.06, 1.46, 1.75), zi(0.04, 1.4, 1.5), zi(0.03, 1.24, -0.1), zi(0.03, 1.24, -0.1), 50, { ...HOOK, tag: 0, w: [0, 0.32], wisch: 1 }),
  ].sort((a, b) => a.ab - b.ab);

  const T = { zweih: S(2), blitz: W(8, 'fotografiert') + 0.05, hundert: wt(12, 'Ich') - 0.02, rech: wt(14, 'nur'), glas: wt(21, 'bekannte') - 0.1, brief: wt(19, 'abmahnung') - 0.06, name: wt(22, 'dein') - 0.06, klebt: wt(5, 'zwanzig') };
  const BL = [T.blitz, W(8, 'deinen') + 0.35];
  const STOSS = [[S(2) + 0.24, 0.03], [T.klebt, 0.012], [T.hundert, 0.02], [T.glas + 0.16, 0.03], [W(20, 'der', 1) + 0.02, 0.03], [W(20, 'Turbofrosch') + 0.2, 0.03]];
  const neu = (z, werte, t2) => { let a = false; for (const [q, v] of Object.entries(werte)) if (z[q] !== v) { z[q] = v; a = true; } if (a) t2.userData.neu(); };
  const fallen = (t, t0, d = 0.16) => { const q = clamp((t - t0) / d), f = t - t0 - d; return { q, y: 1 - q * q + (f > 0 ? Math.abs(Math.sin(f * 16)) * 0.05 * Math.exp(-f * 7) : 0) }; };
  const amKopf = (m, x, y, z, gr, dreh = 0) => { m.visible = true; m.position.set(x, y, z); m.rotation.set(0, 0, dreh); m.scale.set(Math.abs(gr), Math.abs(gr), 1); if (gr < 0) m.scale.x *= -1; };
  // Frösche auf dem Tisch im Zimmer: Stelle i ist fest, damit nichts springt
  const tischF = (i) => { const re = Math.floor(i / 8), sp = i % 8; if (re < 2) return { p: zi(-0.82 + sp * 0.235, TY, 0.3 - re * 0.14), s: 0.17, r: [0, Math.sin(i * 3.1) * 0.5, 0] }; const e = Math.floor((i - 16) / 8); return { p: zi(-0.8 + sp * 0.23 + (e % 2) * 0.05, TY, 0.02 - e * 0.13), s: 0.17 + e * 0.012, r: [0, Math.sin(i * 1.7) * 0.6, 0] }; };
  // Froschberg aus Schichten, i = 0 liegt unten
  const berg = (() => { const o = []; for (let e = 0; e < 7; e++) { const n = [30, 25, 19, 13, 8, 4, 1][e], ra = 0.6 - e * 0.09; for (let i = 0; i < n; i++) { const a = i * 2.4 + e, q = Math.sqrt((i + 0.5) / n) * ra; o.push([Math.cos(a) * q, e * 0.105, Math.sin(a) * q * 0.45, a]); } } return o; })();

  function zeichne(t) {
    let e = 0; while (e + 1 < EIN.length && t >= EIN[e + 1].ab) e++;
    const s = EIN[e], a0 = s.ab, naechste = EIN[e + 1], a1 = naechste ? naechste.ab : gesamt, dt = t - a0, { set } = s;
    const bergN = s.berg ? clamp(Math.floor(dt / Math.max(0.1, a1 - a0 - 0.12) * 10) + 1, 1, 10) : 0, nacht = !!s.nacht || (s.berg && bergN < 10);
    for (const [n, g] of Object.entries(SETS)) g.visible = n === set;
    const k = raus(dt / Math.max(0.3, a1 - a0) * 1.05);
    cam.position.copy(s.cv).lerp(s.cb, k);
    const blick = s.lv.clone().lerp(s.lb, k);
    let w = 0; const nahF = Math.min(1, cam.position.distanceTo(blick));
    if (s.wisch) { const q = clamp(dt / 0.2); blick.add(V(-(1 - raus(q)) * 0.5 * nahF, 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - blick.x, cam.position.z - blick.z))); w = (1 - q) * 0.05; }
    if (naechste?.wisch) { const q = clamp((a1 - t) / 0.1); if (q < 1) w = Math.max(w, (1 - q) * 0.05); }
    const n = (f, o = 0) => Math.sin(t * f + o) * Math.sin(t * f * 0.37 + 1.3 + o);
    if (!s.still) cam.position.add(V(n(1.3) * 0.012 * nahF, n(1.7, 2) * 0.012 * nahF, 0));
    for (const [b, a] of STOSS) if (t > b && t < b + 0.3) cam.position.add(V(Math.sin(t * 90) * a * nahF * (1 - (t - b) / 0.3), Math.cos(t * 77) * a * nahF * (1 - (t - b) / 0.3), 0));
    cam.fov = s.fov; cam.updateProjectionMatrix(); cam.lookAt(blick); cam.updateMatrixWorld(true);
    finish.uniforms.wisch.value = w; finish.uniforms.zeit.value = t;
    finish.uniforms.blitz.value = BL.reduce((a, b) => (t >= b ? Math.max(a, Math.exp(-(t - b) * 11)) : a), 0);
    const fokAbstand = cam.position.distanceTo(s.hp && !s.hs ? s.hp : s.fok);
    bokeh.uniforms.focus.value = fokAbstand; bokeh.uniforms.aperture.value = s.handy && !s.hs ? 0.004 : 0.0007;
    if (s.um || s.blatt || s.haelt || s.klebt) bokeh.uniforms.aperture.value = 0;
    hemi.intensity = set === 'bett' ? 1.0 : nacht ? 0.5 : 1.05; hemi.color.set(nacht ? '#a9b6ff' : '#fff8ec'); sonne.intensity = nacht ? 0.55 : 1.9; sonne.color.set(nacht ? '#9fb0ff' : '#fff0d8'); szene.environmentIntensity = nacht ? 0.25 : 0.7;
    if (set === 'zimmer' && D.istNacht !== nacht) { D.istNacht = nacht; D.fenster.material.map.userData.neu(); }
    const grau = (m) => m.material.color.set(nacht ? '#bcc5f0' : '#f2eee8');
    sonne.target.position.set(blick.x, 0.4, blick.z); sonne.position.copy(sonne.target.position).add(V(2.0, 5.2, 3.4)); sonne.target.updateMatrixWorld();

    // Figuren
    eins.visible = zwei.visible = chef.visible = false; armL.visible = armR.visible = false;
    if (s.k) {
      const p = s.kP.clone();
      if (/jubel|tanz/.test(s.k)) p.y += Math.abs(Math.sin(t * 9)) * 0.06;
      if (s.geht) p.x += 0.35 - dt * 0.55;
      if (s.k === 'kd_drei' && set === 'markt') p.x += Math.sin(t * 6) * 0.02;
      zeigeFigur(eins, s.k === 'k_euro' && t * 7 % 2 < 1 ? 'k_reibt' : s.haelt && dt > 0.36 ? 'kd_hat' : s.k, p, cam, { zeit: t }); grau(eins); eins.scale.multiplyScalar(s.gr ?? 1);
      if (s.geht) eins.position.y += Math.abs(Math.sin(t * 10)) * 0.025;
      if (/_oh$/.test(s.k)) eins.position.x += Math.sin(t * 47) * 0.006;
      if (/tanz/.test(s.k)) { eins.rotation.z += Math.sin(t * 10) * 0.07; if (t * 3 % 2 < 1) eins.scale.x *= -1; }
      if (s.k === 'k_schreibt') eins.position.x += Math.sin(t * 21) * 0.006;
      if (s.poppt) { const q = backOut(dt / 0.25); eins.scale.multiplyScalar(0.88 + q * 0.12); }
    }
    if (s.k2) { const p = tu(0.27 + (1 - raus(dt / 0.25)) * 0.5, 0, -1.16); zeigeFigur(zwei, t * 6 % 2 < 1 ? 'k_sagt2' : s.k2, p, cam, { zeit: t }); zwei.scale.multiplyScalar(0.94); grau(zwei); }
    if (s.chef) { zeigeFigur(chef, 'tf_boss', tu(0.24, (backOut(dt / 0.3) - 1) * 1.8, -1.45), cam, { zeit: t }); grau(chef); chef.scale.multiplyScalar(1.12); }
    fuesse.visible = !!s.decke; if (s.decke) { zeigeFigur(fuesse, 'fuesse', be(0, 0.64, -0.3), cam, {}); fuesse.scale.multiplyScalar(1.9); fuesse.rotation.z += Math.sin(t * 3) * 0.03; grau(fuesse); }

    // Leute auf dem Flohmarkt: schlendern langsam, der Opa steht beim Ausverkauf schon dabei
    leute.forEach((m, i) => { m.visible = set === 'markt'; if (!m.visible) return; const [x, z, v] = LAGE[i]; zeigeFigur(m, s.opaDa && i === 0 ? 'opa_winkt' : `g${i}`, ma(x + Math.sin(t * 0.5 + i * 2) * v, 0, z), cam, { zeit: t + i, wippen: v * 0.1 }); m.material.color.set('#d5dbe0'); });

    // Drucker und wachsendes Teil
    D.drucker.visible = !!s.dr; teilF.visible = teilD.visible = gross.visible = tag.visible = false;
    punkt.intensity = 0;
    if (s.dr) {
      const o = (s.drP ?? GEHAEUSE).clone(); if (s.faellt) { const f = fallen(t, a0, 0.24); o.y += f.y * 1.1; D.drucker.rotation.z = (1 - f.q) * 0.2; } else D.drucker.rotation.z = 0;
      D.drucker.position.copy(o);
      const q = s.w ? THREE.MathUtils.lerp(s.w[0], s.w[1], clamp(dt / Math.max(0.2, a1 - a0))) : 0, wq = s.schnell && s.w ? (dt / 0.55) % 1 : q, gz = s.teil === 'd' ? 0.44 : GF, hoch = Math.min(1, wq) * gz * 0.99;
      const lauf = !!s.w && wq < 1, hz2 = lauf ? Math.sin(t * 23) * 0.13 * (1 - wq * 0.35) : 0.2;
      D.balken.position.set(0, BY + (s.kopfHoch ? 0.56 : hoch) + 0.092 + (s.w ? 0 : 0.35 * !s.kopfHoch), 0); D.kopf.position.set(hz2, 0, 0.03 + (lauf ? Math.cos(t * 31) * 0.03 : 0)); D.rolle.rotation.z = lauf ? t * 2.2 : 0; D.rolle.visible = D.halter.visible = !!s.rolle;
      const m = s.teil === 'f' ? teilF : s.teil === 'd' ? teilD : null;
      if (m) { m.visible = true; m.position.copy(o).add(V(0, BY, 0)); m.scale.setScalar(m === teilD ? 1 : gz); if (m === teilD) { zeigeBild(m.userData.f, 'du'); grau(m.userData.f); } schnitt.constant = o.y + BY + hoch; }
      if (nacht) { punkt.color.set('#ffb25e'); punkt.intensity = 2.4 + Math.sin(t * 20) * 0.5; punkt.position.copy(o).add(V(0, 0.55, 0.42)); }
      if (s.tag) { tag.visible = true; tag.position.copy(o).add(V(s.tx ?? 0.24, BY + 0.1 - (s.tx ? 0.03 : 0), 0.24)); tag.rotation.set(-0.1, 0.05, -0.08 + Math.sin(t * 5) * 0.05); tag.scale.setScalar(s.tx ? 1.3 : 1.5); }
    }
    if (s.gross) { gross.visible = true; gross.position.copy(s.gross); gross.scale.setScalar(s.gs ?? GF); gross.rotation.y = Math.sin(t * 1.6) * 0.12; if (s.hops) gross.position.y += Math.abs(Math.sin(dt * 11)) * 0.05 * Math.exp(-dt * 2.5); }
    if (s.neben) { gross.visible = true; gross.position.copy(zi(0.11, 0.9, 0.3)); gross.scale.setScalar(0.23); gross.rotation.y = -0.25 + Math.sin(t * 3) * 0.1; }
    schein.visible = false;
    if (s.haelt) { // Tausch über den Tisch: Frosch gegen Schein
      const q = raus(dt / 0.25), g = raus((dt - 0.36) / 0.3), welt = (v) => v.clone().applyMatrix4(cam.matrixWorld), z = V(0, -0.21 - (1 - q) * 0.12, -0.85), kd = s.kP;
      gross.visible = true; gross.rotation.y = 0; gross.position.copy(welt(z)).lerp(kd.clone().add(V(0, 0.8, 0.22)), g); gross.position.y += Math.sin(g * Math.PI) * 0.08; gross.scale.setScalar(0.23 + g * 0.12);
      zeigeBild(armL, 'arm'); zeigeBild(armR, 'arm'); grau(armL); grau(armR); amKopf(armL, z.x - 0.088 - g * 0.1, z.y - 0.015 - g * 0.35, z.z + 0.1, 0.46, -0.3); amKopf(armR, z.x + 0.088 + g * 0.03, z.y - 0.015 - g * 0.03, z.z + 0.1, -0.46, 0.3);
      tag.visible = g < 0.05; tag.position.copy(welt(z.clone().add(V(0, 0.055, 0.1)))); tag.rotation.set(-0.1, 0, -0.08); tag.scale.setScalar(0.5);
      if (g > 0) { zeigeBild(schein, 'schein'); grau(schein); schein.position.copy(kd.clone().add(V(0.35, 1.25, 0.05))).lerp(welt(V(0.082, -0.275, -0.76)), g); schein.quaternion.copy(cam.quaternion); schein.rotateZ(Math.PI - 0.12 + Math.sin(t * 9) * 0.05); schein.scale.setScalar(4.4 - g * 1.6); }
    }
    if (s.klebt) { const q = clamp((t - T.klebt + 0.22) / 0.22), z = zi(0.0, TY + 0.11, 0.26); tag.visible = true; tag.scale.setScalar(1.1 * (1 + 0.15 * Math.exp(-Math.max(0, t - T.klebt) * 12) * (q >= 1))); tag.position.copy(z).add(V(0.05 * (1 - q), -0.02 * (1 - q), 0.14 * (1 - q))); tag.rotation.set(0, 0, -0.08);
      const zu = clamp((t - T.klebt - 0.12) / 0.3), hp = tag.position.clone().add(V(0.05, -0.045, 0.02)).applyMatrix4(cam.matrixWorldInverse); if (zu < 1) { zeigeBild(armR, 'arm'); grau(armR); amKopf(armR, hp.x + zu * 0.25, hp.y - 0.012 - zu * 0.3, hp.z + 0.02, -0.5, 0.45); } }

    // Froschscharen
    const L = [];
    if (s.reihe) { const weg = s.k === 'kd_drei' ? Math.floor(clamp(dt / Math.max(0.2, a1 - a0 - 0.15)) * 10) : 0; REIHE.forEach((f, i) => { if (i >= weg && !(s.reihe === 1 && i % 5 === 2)) L.push(f); }); }
    if (s.tisch) for (let i = 0; i < s.tisch; i++) { const f = tischF(i); if (s.dr && Math.abs(f.p.x - GEHAEUSE.x) < 0.42 && f.p.z < 0.33) continue; if (s.zettel && Math.abs(f.p.x) < 0.3) continue; L.push(f); }
    if (s.regen) for (let i = 0; i < 26; i++) { const y = 2.3 - ((t * 1.5 + i * 0.31) % 1.55); L.push({ p: zi((i % 2 ? 1 : -1) * (0.2 + Math.abs(Math.sin(i * 2.1)) * 0.55), y, -0.35 + Math.cos(i * 1.7) * 0.5), s: 0.13, r: [t * 4 + i, t * 3 + i * 2, i] }); }
    if (s.decke) [[-0.42, 0.57, 0.9], [0.4, 0.57, 0.75], [-0.36, 0.57, 0.28], [0.44, 0.57, 0.2], [0.02, 0.57, 0.55], [-0.1, 0.57, 1.05], [0.5, 0.57, -0.2], [-0.5, 0.57, -0.15]].forEach(([x, y, z], i) => { const f = i === 4 ? Math.abs(Math.sin(t * 7)) * 0.05 : 0; L.push({ p: be(x, y + f, z), s: 0.2, r: [0, Math.sin(i * 2) * 0.5, 0] }); });
    if (s.berg) { const m = Math.round(clamp(dt / Math.max(0.1, a1 - a0 - 0.1)) * 100); berg.slice(0, m).forEach(([x, y, z, a], i) => { const f = clamp((m - i) / 8); L.push({ p: zi(0.25 + x, TY + y + (1 - f) * 0.3, 0.02 + z), s: 0.2, r: [0, Math.sin(a) * 0.6, 0] }); }); neu(D, { nacht: bergN }, D.kalT); }
    if (s.wagen) berg.slice(0, 40).forEach(([x, y, z, a]) => L.push({ p: tu(0.17 + x * 0.38, 0.24 + y * 1.2, -0.66 + z * 0.55), s: 0.15, r: [0, Math.sin(a) * 0.6, 0] }));
    dus.forEach((g, i) => { g.visible = !!s.dus; if (!s.dus) return; g.position.copy(REIHE[i].p); g.scale.setScalar(0.72); g.rotation.set(0, Math.sin(i * 2.3) * 0.2, 0); zeigeBild(g.userData.f, 'du'); });
    legF(L);

    // Zimmer
    if (set === 'zimmer') {
      D.kalender.visible = !!s.berg; D.zettel.visible = D.stift.visible = !!s.zettel; if (s.zettel) { const x = Math.sin(t * 21) * 0.012; D.stift.position.set(0.075 + x + Math.sin(t * 3) * 0.02, TY + 0.006, -0.06); D.stift.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.05 - x * 0.3, 0.13, -0.09).normalize()); }
      D.muenze.visible = !!s.muenze; if (s.muenze) { const f = fallen(t, a0, 0.2); D.muenze.position.set(-0.085, TY + 0.077 + f.y * 0.5, 0.26); D.muenze.rotation.set(0, (1 - f.q) * 5 + Math.sin(t * 3) * 0.1, 0); D.muenze.scale.setScalar(1.05); }
      D.glas.visible = !!s.glas && t > T.glas; if (D.glas.visible) { D.glas.position.set(0, TY + fallen(t, T.glas).y * 0.9, 0.1); D.glas.scale.set(0.68, 0.58, 0.68); }
    }
    if (set === 'markt') { D.preis.visible = !!s.preis; D.preis.position.set(-0.12, TY + 0.1, 0.35); D.preis.scale.setScalar(0.72); D.preis.rotation.set(-0.18, 0.12, 0); D.preisDu.visible = !!s.preisDu; D.preisDu.position.set(-0.04, TY + 0.11, 0.35); D.preisDu.scale.setScalar(0.72); D.preisDu.rotation.set(-0.18, 0.12, Math.sin(t * 5) * 0.02); }
    if (set === 'tuer') D.wagen.visible = !!s.wagen;

    // Umschlag und Papiere in deiner Hand
    vorn.visible = false;
    um1.visible = !!s.um && !(s.um === 'auf' && t > T.brief + 0.06); blatt.visible = !!s.blatt || s.um === 'auf';
    if (s.um) {
      const gibt = s.um === 'gibt', q = raus(gibt ? (dt - 0.4) / 0.35 : dt / 0.4), z = gibt ? V(0, -0.17, -0.78) : V(0, -0.185 + Math.sin(t * 5) * 0.004, -0.62); if (s.um === 'hand') z.y -= (1 - q) * 0.1;
      const auf = s.um === 'auf' ? clamp((t - T.brief) / 0.16) : 0; if (auf) z.y -= raus(auf) * 0.05;
      um1.position.copy(z.clone().applyMatrix4(cam.matrixWorld)); um1.quaternion.copy(cam.quaternion); um1.rotateZ(gibt ? -0.1 : Math.sin(t * 4) * 0.03); um1.rotateX(-0.12); um1.scale.setScalar(gibt ? 1 - q * 0.25 : 0.6);
      if (gibt) { const reicht = raus(dt / 0.35); zeigeFigur(vorn, 'opa_arm', eins.position, cam, {}); vorn.rotation.copy(eins.rotation); vorn.material.depthTest = q > 0.1; vorn.position.z += 0.02; vorn.scale.copy(eins.scale).multiplyScalar(0.98 + reicht * 0.02); grau(vorn); um1.position.lerp(eins.position.clone().add(V(0.03, 0.69 + reicht * 0.02, 0.1)), 1 - q); }
      const oeffnet = s.um === 'auf' ? raus((dt - 0.4) / 0.42) : 0; D.lasche.rotation.x = -oeffnet * 2.6; if (s.um === 'auf' && !auf) um1.position.x += Math.sin(t * 60) * 0.003;
      zeigeBild(armL, 'arm'); zeigeBild(armR, 'arm'); grau(armL); grau(armR);
      if (gibt) { const da = raus((dt - 0.1) / 0.3); amKopf(armL, z.x - 0.09 - (1 - da) * 0.1, z.y - 0.06 - (1 - da) * 0.3, z.z + 0.04, 0.42, -0.25); armR.visible = false; } else { amKopf(armL, z.x - 0.095, z.y - 0.05, z.z + 0.035, 0.36, -0.28); amKopf(armR, z.x + 0.095, z.y - 0.05, z.z + 0.035, -0.36, 0.28); }
      if (s.um === 'auf') { const b = Math.min(1.02, backOut((t - T.brief) / 0.28)); // sonst stößt der Brief an den Untertitel
        blatt.visible = t > T.brief; for (const g of [D.oben, D.unten]) g.userData.q.material = D.blattM.abmahnung; blatt.position.set(0, -0.2 + b * 0.165, -0.6); blatt.rotation.set(0, 0, 0.02); blatt.scale.setScalar(0.4 + b * 0.32); if (auf) { amKopf(armL, -0.105, -0.125, -0.58, 0.36, -0.28); amKopf(armR, 0.105, -0.125, -0.58, -0.36, 0.28); } D.unten.rotation.x = 0; }
    }
    if (s.blatt) { const q = backOut((t - T.name) / 0.28), z = V(0, 0.0, -0.6); for (const g of [D.oben, D.unten]) g.userData.q.material = D.blattM.rechnung; blatt.position.copy(z).add(V(0, -0.1 * (1 - raus(dt / 0.25)), 0)); blatt.rotation.set(0, 0, 0.02 + Math.sin(t * 4) * 0.01); blatt.scale.setScalar(0.72); D.unten.rotation.x = (1 - clamp(q, 0, 1.05)) * 3.0; zeigeBild(armL, 'arm'); zeigeBild(armR, 'arm'); grau(armL); grau(armR); const hy = -0.125 + (1 - clamp(q)) * 0.115; amKopf(armL, -0.105, hy, z.z + 0.02, 0.36, -0.28); amKopf(armR, 0.105, hy, z.z + 0.02, -0.36, 0.28); }

    // Handy in deiner Hand, immer zur Kamera gedreht
    hand.visible = !!s.handy;
    if (s.handy) {
      const m = s.handy, nn = m === 'spiel' ? Math.floor(t * 30) % 1200 : t >= T.rech ? 2 : t >= T.hundert ? 1 : 0; neu(hz, { m, n: nn }, handyTex);
      const b0 = nn === 2 ? T.rech : nn === 1 ? T.hundert : a0, stoss = m === 'opa' ? Math.exp(-(t - b0) * 8) : 0;
      hand.position.copy(s.hp); hand.lookAt(cam.position); hand.rotateX(-0.05); hand.rotateY(Math.sin(t * 1.5) * 0.05); hand.rotateZ(0.02 + Math.sin(t * 60) * 0.03 * stoss + Math.sin(t * 2.3) * 0.015); hand.scale.setScalar((s.hs ?? 1) * (1 + stoss * 0.06));
      zeigeBild(halter, 'arm'); grau(halter); HAUTDU.color.set('#b97a52').multiply(halter.material.color);
    }
    comp.render();
  }

  const zustand = { t: 0 };
  addEventListener('load', () => { nachSchrift.forEach((f) => f()); zeichne(zustand.t); }); // Bilder in den Texturen brauchen die geladenen Sprites
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
  window.__ein = EIN.map((x) => +x.ab.toFixed(3));
}
