// 3D-Stiltest Folge 13 (Three.js, POV-Kamera). Wird von build.mjs als projekt/drei.mjs eingebunden.
// Alles ist eine reine Funktion der Zeit t (zeichne(t)), damit HyperFrames jedes Bild exakt so wieder trifft.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const glatt = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => { const c = 2.2; x = clamp(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let saat = 7;
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);

const mats = {};
const mat = (farbe, o = {}) => (mats[farbe + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.75, ...o }));
function netz(geo, m, { pos, rot, schatten = true, eltern } = {}) {
  const n = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  if (pos) n.position.copy(pos);
  if (rot) n.rotation.set(...rot);
  n.castShadow = schatten; n.receiveShadow = true;
  eltern?.add(n);
  return n;
}
const box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
const kugel = (r) => new THREE.SphereGeometry(r, 32, 20);
const zyl = (r1, r2, h, n = 24) => new THREE.CylinderGeometry(r1, r2, h, n);

// ---------- Texturen (Canvas) ----------
const texturen = [];
function leinwand(w, h, malen) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const neu = () => { malen(c.getContext('2d'), w, h); tex.needsUpdate = true; };
  neu(); texturen.push(neu);
  return tex;
}
const SCHRIFT = "'Inter', 'DejaVu Sans', Arial, sans-serif";
function gutscheinBild(ctx, w, h, { farbe = '#fff3d6', akzent = '#c0392b', wert = '100 €', laden = 'KAUFHAUS KRANZ', datum = 'gültig bis 31.12.2023' } = {}) {
  ctx.fillStyle = farbe; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeRect(34, 34, w - 68, h - 68); ctx.setLineDash([]);
  ctx.fillStyle = akzent; ctx.fillRect(w * 0.08, 0, 34, h); // Schleifenband
  ctx.fillStyle = '#2a2622'; ctx.font = `800 ${h * 0.07}px ${SCHRIFT}`; ctx.fillText(laden, w * 0.16, h * 0.17);
  ctx.fillStyle = akzent; ctx.font = `900 ${h * 0.16}px ${SCHRIFT}`; ctx.fillText('GUTSCHEIN', w * 0.16, h * 0.36);
  ctx.fillStyle = '#2a2622'; ctx.font = `900 ${h * 0.32}px ${SCHRIFT}`; ctx.textAlign = 'center'; ctx.fillText(wert, w * 0.55, h * 0.72);
  ctx.font = `800 ${h * 0.075}px ${SCHRIFT}`; ctx.textAlign = 'right'; ctx.fillStyle = '#7a1f16'; ctx.fillText(datum, w * 0.94, h * 0.9); ctx.textAlign = 'left';
}
function scheinBild(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8cc7b6'); g.addColorStop(1, '#4f9a8a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e8fff8'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 ${h * 0.55}px ${SCHRIFT}`; ctx.fillText('20', w * 0.06, h * 0.62);
  ctx.font = `800 ${h * 0.14}px ${SCHRIFT}`; ctx.fillText('EURO', w * 0.07, h * 0.86);
  ctx.beginPath(); ctx.arc(w * 0.72, h * 0.5, h * 0.3, 0, 7); ctx.fillStyle = '#d9f2ea'; ctx.fill();
}

// ---------- Figuren (chibi, sitzend oder stehend) ----------
const FIG = {
  schmitz: { haut: '#f1c9a9', haar: '#b9b2a8', shirt: '#b5658f', kragen: '#ffffff', frisur: 'dutt', brille: true, perlen: true },
  kumpel: { haut: '#e9b994', haar: '#4a3426', shirt: '#f4f4f6', frisur: 'kurz' },
  kim: { haut: '#b97a52', haar: '#1e1410', shirt: '#7b4fd6' },
};
function figur(szene, o) {
  const g = new THREE.Group(); szene.add(g);
  netz(new THREE.CapsuleGeometry(0.2, 0.26, 8, 24), o.shirt, { pos: V(0, 0.96, 0), eltern: g }).scale.set(1, 1, 0.78);
  if (o.kragen) for (const s of [-1, 1]) netz(box(0.09, 0.05, 0.02, 0.01), o.kragen, { pos: V(s * 0.05, 1.2, 0.13), rot: [0.3, 0, s * 0.5], eltern: g });
  netz(zyl(0.07, 0.08, 0.1), o.haut, { pos: V(0, 1.22, 0), eltern: g });
  const kopf = new THREE.Group(); kopf.position.set(0, 1.42, 0); g.add(kopf);
  netz(kugel(0.22), o.haut, { eltern: kopf }).scale.set(1, 0.97, 0.95);
  for (const s of [-1, 1]) netz(kugel(0.045), o.haut, { pos: V(s * 0.215, -0.01, 0), eltern: kopf }); // Ohren
  netz(kugel(0.035), o.haut, { pos: V(0, -0.035, 0.215), eltern: kopf }); // Nase
  for (const s of [-1, 1]) netz(kugel(0.035), mat('#ff8a8a', { transparent: true, opacity: 0.35 }), { pos: V(s * 0.12, -0.07, 0.18), schatten: false, eltern: kopf }).scale.set(1, 0.6, 0.4);
  const augen = new THREE.Group(); kopf.add(augen);
  for (const s of [-1, 1]) {
    netz(kugel(0.048), '#ffffff', { pos: V(s * 0.075, 0.02, 0.185), schatten: false, eltern: augen }).scale.set(1, 1.15, 0.55);
    netz(kugel(0.028), mat('#2a2622', { roughness: 0.3 }), { pos: V(s * 0.075, 0.015, 0.208), schatten: false, eltern: augen });
    netz(kugel(0.009), mat('#ffffff', { emissive: '#ffffff' }), { pos: V(s * 0.075 + 0.01, 0.03, 0.232), schatten: false, eltern: augen });
  }
  const brauen = [-1, 1].map((s) => netz(box(0.075, 0.018, 0.02, 0.008), o.frisur === 'dutt' ? '#a8a29a' : o.haar, { pos: V(s * 0.078, 0.09, 0.195), schatten: false, eltern: kopf }));
  const mund = {
    lachen: netz(new THREE.TorusGeometry(0.045, 0.012, 8, 20, Math.PI), '#7a2e2e', { pos: V(0, -0.095, 0.2), rot: [0, 0, Math.PI], schatten: false, eltern: kopf }),
    oh: netz(kugel(0.035), '#5a1f1f', { pos: V(0, -0.105, 0.195), schatten: false, eltern: kopf }),
    flach: netz(box(0.07, 0.013, 0.01, 0.005), '#7a2e2e', { pos: V(0, -0.1, 0.205), schatten: false, eltern: kopf }),
  };
  mund.oh.scale.set(1, 1.3, 0.5);
  const haar = mat(o.haar, { roughness: 0.9 });
  if (o.frisur === 'dutt') {
    netz(new THREE.SphereGeometry(0.236, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), haar, { pos: V(0, 0.01, -0.005), rot: [-0.12, 0, 0], eltern: kopf });
    netz(kugel(0.1), haar, { pos: V(0, 0.25, -0.04), eltern: kopf });
    for (const s of [-1, 1]) netz(kugel(0.07), haar, { pos: V(s * 0.17, 0.06, 0.04), eltern: kopf }); // Locken an den Seiten
  } else if (o.frisur === 'kurz') {
    netz(new THREE.SphereGeometry(0.235, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), haar, { pos: V(0, 0.01, -0.01), rot: [-0.3, 0, 0], eltern: kopf });
    for (let i = 0; i < 7; i++) netz(new THREE.ConeGeometry(0.06, 0.13, 10), haar, { pos: V(-0.12 + i * 0.04, 0.2 + Math.sin(i) * 0.01, 0.08 - (i % 2) * 0.05), rot: [0.5, 0, -0.5 + i * 0.16], eltern: kopf });
  }
  if (o.brille) {
    const gm = mat('#3b2f2f', { roughness: 0.3, metalness: 0.4 });
    for (const s of [-1, 1]) netz(new THREE.TorusGeometry(0.058, 0.008, 8, 28), gm, { pos: V(s * 0.075, 0.018, 0.215), schatten: false, eltern: kopf });
    netz(zyl(0.006, 0.006, 0.04), gm, { pos: V(0, 0.025, 0.222), rot: [0, 0, Math.PI / 2], schatten: false, eltern: kopf });
  }
  if (o.perlen) for (let i = 0; i < 11; i++) { const a = -1.1 + i * 0.22; netz(kugel(0.016), mat('#fffaf0', { roughness: 0.2 }), { pos: V(Math.sin(a) * 0.13, 1.18 - Math.cos(a) * 0.05, 0.12 + Math.cos(a) * 0.03), schatten: false, eltern: g }); }
  // Arme liegen direkt in der Szene und werden jedes Bild von Schulter zur Hand gespannt.
  const arm = () => ({
    aermel: netz(zyl(0.06, 0.055, 1), o.shirt, { eltern: szene }),
    unter: netz(zyl(0.045, 0.042, 1), o.haut, { eltern: szene }),
    hand: netz(kugel(0.046), o.haut, { eltern: szene }),
  });
  return { g, kopf, augen, brauen, mund, arme: [arm(), arm()], schultern: [V(-0.24, 1.12, 0), V(0.24, 1.12, 0)], o };
}
const AUF = V(0, 1, 0);
function spanne(teil, a, b) {
  const d = b.clone().sub(a); const l = d.length();
  teil.position.copy(a).addScaledVector(d, 0.5); teil.scale.set(1, l, 1);
  teil.quaternion.setFromUnitVectors(AUF, d.normalize());
}
function armZu(arm, schulter, hand) {
  const knick = schulter.clone().lerp(hand, 0.55);
  spanne(arm.aermel, schulter, knick); spanne(arm.unter, knick, hand); arm.hand.position.copy(hand);
}
function stelle(f, { pos, drehY = 0, hoch = 0, mund = 'lachen', brauen = 0, blick, haende, zeit = 0, sichtbar = true }) {
  f.g.visible = sichtbar; for (const a of f.arme) for (const k of ['aermel', 'unter', 'hand']) a[k].visible = sichtbar;
  if (!sichtbar) return;
  f.g.position.copy(pos).add(V(0, hoch, 0)); f.g.rotation.set(0, drehY, 0);
  f.g.scale.set(1, 1 + Math.sin(zeit * 2.4) * 0.008, 1); // atmen
  for (const [k, m] of Object.entries(f.mund)) m.visible = k === mund;
  f.brauen.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * brauen * 0.45; b.position.y = 0.09 + (brauen < 0 ? 0.025 : 0) - Math.abs(brauen) * 0.005; });
  const zwinker = ((zeit + (f.o.frisur === 'kurz' ? 1.3 : 0)) % 3.1) < 0.12 ? 0.12 : 1; // jede Figur blinzelt versetzt
  f.augen.scale.y = zwinker;
  f.g.updateMatrixWorld(true);
  if (blick) { f.kopf.lookAt(blick); f.kopf.updateMatrixWorld(true); }
  else f.kopf.rotation.set(0, 0, 0);
  f.arme.forEach((a, i) => {
    const sch = f.g.localToWorld(f.schultern[i].clone());
    const ziel = haende?.[i] ?? f.g.localToWorld(V((i ? 1 : -1) * 0.3, 0.72, 0.1));
    armZu(a, sch, ziel);
  });
}

// ---------- Küche ----------
function kueche(szene) {
  const holz = leinwand(512, 512, (c, w, h) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = ['#c99a6b', '#bf8f60', '#d3a676', '#c3935f'][i % 4]; c.fillRect(0, i * h / 8, w, h / 8); c.fillStyle = 'rgba(80,50,30,.25)'; c.fillRect(0, i * h / 8, w, 3); }
  });
  holz.wrapS = holz.wrapT = THREE.RepeatWrapping; holz.repeat.set(3, 3);
  netz(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: holz, roughness: 0.8 }), { rot: [-Math.PI / 2, 0, 0], schatten: false, eltern: szene });
  const wand = mat('#f3e3c8', { roughness: 0.95 });
  netz(new THREE.PlaneGeometry(8, 3.2), wand, { pos: V(0, 1.6, -2.1), schatten: false, eltern: szene });
  netz(new THREE.PlaneGeometry(6, 3.2), wand, { pos: V(-2.3, 1.6, 0), rot: [0, Math.PI / 2, 0], schatten: false, eltern: szene });
  netz(new THREE.PlaneGeometry(6, 3.2), mat('#e8d6b8', { roughness: 0.95 }), { pos: V(2.2, 1.6, 0), rot: [0, -Math.PI / 2, 0], schatten: false, eltern: szene });
  netz(new THREE.PlaneGeometry(8, 6), mat('#fbf4ea'), { pos: V(0, 3.0, 0), rot: [Math.PI / 2, 0, 0], schatten: false, eltern: szene });
  // Fenster hinter Frau Schmitz: Winterhimmel
  const draussen = leinwand(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc9ef'); g.addColorStop(1, '#eaf4fb'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % w, (i * 53) % h, 4, 4); });
  netz(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: draussen }), { pos: V(-0.55, 1.75, -2.09), schatten: false, eltern: szene });
  for (const [x, y, w, h] of [[-0.55, 2.27, 1.42, 0.07], [-0.55, 1.23, 1.42, 0.07], [-1.24, 1.75, 0.07, 1.1], [0.14, 1.75, 0.07, 1.1], [-0.55, 1.75, 0.05, 1.0], [-0.55, 1.75, 1.3, 0.05]]) netz(box(w, h, 0.06), '#ffffff', { pos: V(x, y, -2.07), eltern: szene });
  netz(box(1.5, 0.05, 0.22), '#ffffff', { pos: V(-0.55, 1.2, -2.0), eltern: szene });
  for (let i = 0; i < 3; i++) { netz(zyl(0.06, 0.045, 0.1), '#c0603a', { pos: V(-1.0 + i * 0.4, 1.28, -2.0), eltern: szene }); netz(kugel(0.08), '#4f9a5a', { pos: V(-1.0 + i * 0.4, 1.38, -2.0), eltern: szene }); }
  // Wanduhr (später Countdown)
  netz(zyl(0.2, 0.2, 0.05, 40), '#ffffff', { pos: V(0.85, 2.15, -2.07), rot: [Math.PI / 2, 0, 0], eltern: szene });
  netz(new THREE.TorusGeometry(0.2, 0.025, 10, 40), '#2a2622', { pos: V(0.85, 2.15, -2.05), eltern: szene });
  netz(box(0.015, 0.13, 0.01, 0.004), '#2a2622', { pos: V(0.85, 2.2, -2.03), eltern: szene });
  netz(box(0.09, 0.015, 0.01, 0.004), '#2a2622', { pos: V(0.89, 2.15, -2.03), eltern: szene });
  // Küchenzeile rechts mit Schubladen
  const zeile = new THREE.Group(); szene.add(zeile);
  netz(box(0.62, 0.86, 2.4, 0.02), '#7fa7a0', { pos: V(1.88, 0.43, -0.9), eltern: zeile });
  netz(box(0.68, 0.05, 2.5, 0.015), '#efe9df', { pos: V(1.86, 0.885, -0.9), eltern: zeile });
  netz(box(0.4, 0.7, 2.4, 0.02), '#7fa7a0', { pos: V(1.98, 2.0, -0.9), eltern: zeile });
  for (const z of [-1.6, -0.2]) for (const y of [0.25, 0.6]) { netz(box(0.02, 0.3, 0.6, 0.01), '#8fb7b0', { pos: V(1.565, y, z), eltern: zeile }); netz(box(0.03, 0.02, 0.18, 0.008), '#d4c9b8', { pos: V(1.55, y + 0.1, z), eltern: zeile }); }
  netz(zyl(0.09, 0.11, 0.2), '#e0531a', { pos: V(1.85, 1.01, -1.6), eltern: zeile });
  netz(zyl(0.02, 0.02, 0.08), '#2a2622', { pos: V(1.85, 1.15, -1.6), eltern: zeile });
  // Tisch, Läufer, Adventskranz, Tassen, Plätzchen
  netz(box(1.4, 0.06, 1.0, 0.02), '#a8714a', { pos: V(0, 0.72, -0.1), eltern: szene });
  for (const [x, z] of [[-0.62, -0.52], [0.62, -0.52], [-0.62, 0.32], [0.62, 0.32]]) netz(zyl(0.035, 0.03, 0.7), '#8a5a3a', { pos: V(x, 0.35, z), eltern: szene });
  netz(box(0.34, 0.005, 1.0, 0.002), '#c0392b', { pos: V(0, 0.753, -0.1), eltern: szene });
  const kranz = new THREE.Group(); kranz.position.set(-0.48, 0.75, -0.35); szene.add(kranz);
  netz(new THREE.TorusGeometry(0.15, 0.05, 12, 32), mat('#2f6b3a', { roughness: 1 }), { rot: [Math.PI / 2, 0, 0], eltern: kranz });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4; const p = V(Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15);
    netz(zyl(0.022, 0.022, 0.13), '#d23b3b', { pos: p, eltern: kranz });
    if (i < 3) netz(new THREE.ConeGeometry(0.012, 0.04, 10), mat('#ffd36b', { emissive: '#ffb02e', emissiveIntensity: 2 }), { pos: p.clone().add(V(0, 0.09, 0)), schatten: false, eltern: kranz });
  }
  for (let i = 0; i < 6; i++) netz(kugel(0.018), '#d23b3b', { pos: V(Math.cos(i) * 0.17, 0.04, Math.sin(i * 1.7) * 0.17), eltern: kranz });
  const tasse = (x, z, farbe) => { netz(zyl(0.045, 0.04, 0.1), farbe, { pos: V(x, 0.8, z), eltern: szene }); netz(new THREE.TorusGeometry(0.028, 0.008, 8, 16), farbe, { pos: V(x + 0.05, 0.8, z), eltern: szene }); netz(zyl(0.04, 0.04, 0.005), '#5a3a22', { pos: V(x, 0.848, z), schatten: false, eltern: szene }); };
  tasse(0.42, -0.4, '#ffffff'); tasse(-0.2, 0.25, '#e0531a');
  netz(zyl(0.13, 0.11, 0.015, 32), '#ffffff', { pos: V(0.42, 0.76, -0.05), eltern: szene });
  for (let i = 0; i < 6; i++) netz(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 6), '#e3b25e', { pos: V(0.42 + Math.cos(i) * 0.06, 0.775, -0.05 + Math.sin(i) * 0.06), eltern: szene });
  // Stuhl von Frau Schmitz
  netz(box(0.5, 0.7, 0.06, 0.02), '#8a5a3a', { pos: V(0, 0.9, -1.12), eltern: szene });
  // Lampe über dem Tisch
  netz(zyl(0.004, 0.004, 1.2), '#2a2622', { pos: V(0, 2.4, -0.1), schatten: false, eltern: szene });
  netz(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), mat('#e0531a', { side: THREE.DoubleSide }), { pos: V(0, 2.1, -0.1), schatten: false, eltern: szene });
  netz(kugel(0.05), mat('#fff4d0', { emissive: '#ffe2a0', emissiveIntensity: 3 }), { pos: V(0, 2.03, -0.1), schatten: false, eltern: szene });
}

export function start(tl, SZ, gesamt) {
  const canvas = document.getElementById('drei');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#f3e3c8');
  const cam = new THREE.PerspectiveCamera(52, 1080 / 1920, 0.02, 30);
  szene.add(cam);

  szene.add(new THREE.HemisphereLight('#fff4e0', '#8a6a50', 1.3));
  const sonne = new THREE.DirectionalLight('#fff1dc', 2.6); sonne.position.set(-1.6, 3.6, -1.2); sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 10 }); sonne.shadow.bias = -0.0004; sonne.shadow.radius = 4;
  szene.add(sonne);
  const lampe = new THREE.PointLight('#ffcf8a', 3.5, 4, 1.6); lampe.position.set(0, 1.95, -0.1); szene.add(lampe);
  const aufheller = new THREE.DirectionalLight('#dfe8ff', 0.6); aufheller.position.set(1.5, 2, 2.5); szene.add(aufheller);

  kueche(szene);
  const schmitz = figur(szene, FIG.schmitz);
  const kumpel = figur(szene, FIG.kumpel);
  const kimArm = { aermel: netz(zyl(0.07, 0.065, 1), FIG.kim.shirt, { eltern: szene }), unter: netz(zyl(0.052, 0.048, 1), FIG.kim.haut, { eltern: szene }), hand: netz(kugel(0.06), FIG.kim.haut, { eltern: szene }) };

  // Gutschein: zwei Hälften, jede dreht um den oberen Punkt der Rissstelle
  const W = 0.42, H = 0.24;
  const gTex = leinwand(1024, 586, (c, w, h) => gutscheinBild(c, w, h));
  const haelfte = (seite) => {
    const tex = gTex.clone(); tex.repeat.set(0.5, 1); tex.offset.set(seite < 0 ? 0 : 0.5, 0); tex.needsUpdate = true;
    texturen.push(() => { tex.needsUpdate = true; });
    const dreh = new THREE.Group(); szene.add(dreh);
    const papier = new THREE.MeshStandardMaterial({ color: '#fff3d6', roughness: 0.9 });
    const m = netz(new THREE.BoxGeometry(W / 2, H, 0.003), [papier, papier, papier, papier, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), papier], { pos: V(seite * W / 4, -H / 2, 0), eltern: dreh });
    const griff = new THREE.Object3D(); griff.position.set(seite * (W / 2 - 0.03), -H * 0.45, 0.02); m.add(griff);
    return { dreh, m, griff };
  };
  const links = haelfte(-1), rechts = haelfte(1);
  const sTex = leinwand(600, 320, scheinBild);
  const schein = netz(new THREE.BoxGeometry(0.3, 0.004, 0.16), [mat('#6fae9e'), mat('#6fae9e'), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.8 }), mat('#6fae9e'), mat('#6fae9e'), mat('#6fae9e')], { eltern: szene });

  // Schublade voller Gutscheine (Küchenzeile, vorne)
  const lade = new THREE.Group(); szene.add(lade);
  netz(box(0.56, 0.02, 0.56, 0.005), '#e9dfcf', { pos: V(0, -0.09, 0), eltern: lade });
  for (const [x, z, w, d] of [[0.27, 0, 0.02, 0.56], [0, 0.27, 0.56, 0.02], [0, -0.27, 0.56, 0.02]]) netz(box(w, 0.2, d, 0.005), '#d8ccb8', { pos: V(x, 0, z), eltern: lade });
  netz(box(0.03, 0.3, 0.6, 0.01), '#8fb7b0', { pos: V(-0.3, 0.03, 0), eltern: lade });
  netz(box(0.03, 0.02, 0.18, 0.008), '#d4c9b8', { pos: V(-0.33, 0.13, 0), eltern: lade });
  const ARTEN = [
    { farbe: '#fff3d6', akzent: '#c0392b', wert: '50 €', laden: 'BUCHLADEN', datum: 'gültig bis 30.06.2023' },
    { farbe: '#e6f4ff', akzent: '#2f6fb3', wert: '25 €', laden: 'WELLNESS', datum: 'gültig bis 31.12.2023' },
    { farbe: '#fde8f1', akzent: '#c2185b', wert: '100 €', laden: 'PARFÜMERIE', datum: 'gültig bis 31.03.2023' },
    { farbe: '#eaf7e6', akzent: '#1f9d55', wert: '30 €', laden: 'BAUMARKT', datum: 'gültig bis 31.12.2023' },
  ].map((a) => leinwand(700, 400, (c, w, h) => gutscheinBild(c, w, h, a)));
  for (let i = 0; i < 26; i++) {
    const k = netz(new THREE.BoxGeometry(0.2, 0.003, 0.115), [mat('#fff'), mat('#fff'), new THREE.MeshStandardMaterial({ map: ARTEN[i % 4], roughness: 0.85 }), mat('#fff'), mat('#fff'), mat('#fff')], { eltern: lade });
    k.position.set((zufall() - 0.5) * 0.32, -0.06 + i * 0.006, (zufall() - 0.5) * 0.32); k.rotation.set((zufall() - 0.5) * 0.3, zufall() * Math.PI * 2, (zufall() - 0.5) * 0.3);
  }
  // Papierfetzen beim Reißen
  const fetzen = Array.from({ length: 16 }, () => ({ m: netz(new THREE.PlaneGeometry(0.022, 0.014), mat('#fff3d6', { side: THREE.DoubleSide }), { schatten: false, eltern: szene }), v: V((zufall() - 0.5) * 1.2, 0.4 + zufall() * 0.9, 0.3 + zufall() * 0.6), w: zufall() * 20 }));

  document.fonts?.ready.then(() => { texturen.forEach((f) => f()); zeichne(zustand.t); });

  // Wortzeit: Szene i, Wortanfang
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wt = (i, wort) => { const w = SZ[i].w.find(([t]) => norm(t).startsWith(norm(wort))); if (!w) throw new Error(`Wort ${wort} fehlt in Szene ${i + 1}`); return w[1]; };
  const POV = V(0, 1.25, 1.05);
  const C = V(0, 1.15, -0.45); // Gutschein in den Händen von Frau Schmitz
  const tRiss = wt(0, 'zerreißt');
  const tStopp = wt(1, 'Stopp'), tKumpel = wt(1, 'Dein');
  const t20 = wt(2, '20'), t100 = wt(2, 'Hunderter');

  function zeichne(t) {
    const S = SZ.findIndex((s) => t < s.ende); const i = S < 0 ? SZ.length - 1 : S; const u = t - SZ[i].start;
    let camPos = POV.clone(), ziel = V(0, 1.2, -0.8), fov = 52, wackeln = 0;
    let pSchmitz = { pos: V(0, 0, -0.85), mund: 'flach', brauen: -1, blick: POV, haende: null, zeit: t };
    let pKumpel = { sichtbar: false };
    let kim = null;
    lade.position.set(1.62, 0.6, -0.2); schein.visible = false;
    fetzen.forEach((f) => (f.m.visible = false));

    // Gutschein-Hälften: Standard = auf dem Tisch
    const legeHin = (h, p, rz) => { h.dreh.position.copy(p); h.dreh.rotation.set(-Math.PI / 2, 0, rz); h.m.position.set(0, 0, 0); };
    if (i === 0) {
      // Riss: erst klafft es unten (Ratsch), auf „zerreißt“ fliegen die Hälften auseinander
      const p1 = glatt(0.05, 0.45, t), p2 = backOut((t - tRiss) / 0.45);
      for (const [h, s] of [[links, -1], [rechts, 1]]) {
        h.dreh.position.copy(C).add(V(s * 0.14 * p2, H / 2 - 0.05 * p2, 0.02 * p2));
        h.dreh.rotation.set(0, s * 0.25 * p2, s * (0.08 * p1 + 0.32 * p2));
        h.m.position.set(s * W / 4, -H / 2, 0);
      }
      szene.updateMatrixWorld(true);
      pSchmitz.haende = [links.griff.getWorldPosition(V()), rechts.griff.getWorldPosition(V())];
      pSchmitz.mund = t > tRiss ? 'flach' : 'flach'; pSchmitz.brauen = -1;
      wackeln = Math.max(0, 1 - Math.abs(t - tRiss) / 0.35) * 0.02 + Math.max(0, 1 - t / 0.3) * 0.012;
      camPos = POV.clone().lerp(V(0, 1.22, 0.62), glatt(0, SZ[0].ende, t));
      ziel = V(0, 1.36, -0.8);
      fetzen.forEach((f) => { const d = t - tRiss; if (d < 0) return; f.m.visible = true; f.m.position.copy(C).add(V(0, 0.02, 0.03)).addScaledVector(f.v, d).add(V(0, -2.2 * d * d, 0)); f.m.rotation.set(f.w * d, f.w * d * 0.7, 0); });
    } else {
      legeHin(rechts, V(0.07, 0.762, 0.12), 0.25);
      legeHin(links, V(-0.17, 0.762, 0.08), -0.3);
    }
    if (i === 1) {
      const vorKumpel = t < tKumpel - 0.05;
      // Rechte Hälfte fällt auf den Tisch, Kamera blickt aufs Datum
      const fall = glatt(SZ[1].start, SZ[1].start + 0.35, t);
      rechts.dreh.position.y = lerp(1.05, 0.762, fall); rechts.dreh.rotation.x = lerp(-0.4, -Math.PI / 2, fall);
      links.dreh.position.copy(V(-0.3, 1.0, -0.45)); links.dreh.rotation.set(-0.3, 0.2, 0.4);
      szene.updateMatrixWorld(true);
      pSchmitz.haende = [links.griff.getWorldPosition(V()), V(0.2, 0.95, -0.4)];
      if (vorKumpel) {
        camPos = V(0.05, 1.18, 0.58).lerp(V(0.06, 1.05, 0.45), glatt(SZ[1].start, tKumpel, t));
        ziel = V(0.12, 0.76, 0.1); fov = 46;
      } else {
        // Reißschwenk nach rechts, Kumpel steht dicht dran, Hand hoch: „Stopp!“
        const schwenk = glatt(tKumpel - 0.05, tKumpel + 0.22, t);
        camPos = POV.clone();
        ziel = V(0, 1.2, -0.8).lerp(V(0.6, 1.5, -0.1), schwenk);
        const pop = backOut((t - tStopp + 0.1) / 0.3);
        const kp = V(0.62, 0, -0.05);
        pKumpel = { pos: kp, hoch: 0.28, drehY: -0.55, mund: t > tStopp - 0.05 ? 'oh' : 'flach', brauen: 1, blick: POV, zeit: t,
          haende: [V(0.4, 1.25, 0.15).lerp(V(0.3, 1.62, 0.25), pop), null] };
        wackeln = Math.max(0, 1 - Math.abs(t - tStopp) / 0.3) * 0.015;
        fov = 56;
      }
    }
    if (i === 2) {
      // Über den Tisch: Kim schiebt 20 €, Frau Schmitz schiebt die Hälften rüber
      camPos = V(0, 1.62, 1.45).lerp(V(0, 1.55, 1.3), glatt(SZ[2].start, SZ[2].ende, t)); ziel = V(0.1, 0.98, -0.4); fov = 56;
      schein.visible = true;
      const vor = glatt(t20 - 0.2, t20 + 0.5, t);
      schein.position.set(0.12, 0.758, lerp(0.42, -0.2, vor)); schein.rotation.y = 0.15;
      kim = schein.position.clone().add(V(0.02, 0.05, 0.08)).lerp(V(0.3, 0.95, 0.9), glatt(t20 + 0.7, t20 + 1.2, t));
      const rueber = glatt(t100 - 0.2, t100 + 0.5, t);
      legeHin(rechts, V(0.0, 0.762, lerp(-0.3, 0.1, rueber)), 0.25);
      legeHin(links, V(-0.24, 0.762, lerp(-0.32, 0.06, rueber)), -0.3);
      pSchmitz.mund = t > t20 ? 'lachen' : 'oh'; pSchmitz.brauen = 1;
      pSchmitz.haende = [V(-0.24, 0.8, lerp(-0.28, 0.1, rueber)), V(0.02, 0.8, lerp(-0.26, 0.14, rueber))];
      pKumpel = { pos: V(0.56, 0, -0.12), drehY: -1.25, mund: 'lachen', brauen: 1, blick: camPos, zeit: t, haende: [V(0.3, 0.8, -0.2), V(0.33, 0.8, 0.05)] };
    }
    if (i === 3) {
      // Schublade geht auf, Kamera fährt hinein
      const auf = backOut((u - 0.15) / 0.5);
      lade.position.set(lerp(1.62, 1.2, auf), 0.6, -0.2);
      camPos = V(0.45, 1.6, -0.2).lerp(V(0.75, 1.3, -0.2), glatt(SZ[3].start, SZ[3].ende, t)); ziel = V(1.2, 0.5, -0.2); fov = 50;
      pSchmitz.blick = camPos;
    }

    stelle(schmitz, pSchmitz);
    stelle(kumpel, pKumpel);
    const kimDa = !!kim;
    for (const k of ['aermel', 'unter', 'hand']) kimArm[k].visible = kimDa;
    if (kimDa) { cam.position.copy(camPos); cam.lookAt(ziel); cam.updateMatrixWorld(true); armZu(kimArm, cam.localToWorld(V(0.32, -0.55, 0.2)), kim); }

    const n = (f) => Math.sin(t * f) * Math.sin(t * f * 0.37 + 1.3);
    cam.position.copy(camPos).add(V(n(31) * wackeln, n(27) * wackeln, 0));
    cam.fov = fov; cam.updateProjectionMatrix();
    cam.lookAt(ziel.clone().add(V(n(23) * wackeln * 0.5, n(19) * wackeln * 0.5, 0)));
    r.render(szene, cam);
  }

  const zustand = { t: 0 };
  tl.to(zustand, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(zustand.t) }, 0);
  zeichne(0);
}
