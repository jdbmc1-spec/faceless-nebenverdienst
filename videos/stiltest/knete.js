// Knet-Stopmotion: echte 3D-Figuren aus Knete, spielt dieselbe Zeitleiste wie die flachen Stile. Einheit: 100 px aus spiel.js = 1.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { spiel, einstellung, ellenbogen, clamp, ram, feder, nachschwung, WORTE, NOTEN, NACHRICHTEN, SCHNITT } from './spiel.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), W = 1080, H = 1920, TAU = Math.PI * 2;
const zuf = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lein = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export async function start(ziel) {
  const aus = ziel.getContext('2d'), gl = lein(W, H);
  const r = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const szene = new THREE.Scene(); szene.background = new THREE.Color('#1d5a4c'); const cam = new THREE.PerspectiveCamera(30, W / H, 1, 90);
  { // Studiolicht als Umgebung: große weiche Flächen
    const e = new THREE.Scene(); e.background = new THREE.Color('#6a6470'); const f = (c, k, x, y, z, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); };
    f('#fff1dc', 6, 6, 8, 6, 3); f('#ffd0e0', 2.5, -9, 2, 4, 3); f('#bfe0ff', 2, 0, 3, -10, 3); szene.environment = new THREE.PMREMGenerator(r).fromScene(e, 0.05).texture; szene.environmentIntensity = 0.55; }
  const sonne = new THREE.DirectionalLight('#ffeacb', 3.1); sonne.position.set(7, 13, 14); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sonne.shadow.radius = 5; sonne.shadow.bias = -0.0025; sonne.shadow.normalBias = 0.09; szene.add(sonne, sonne.target);
  const vorn = new THREE.DirectionalLight('#fff3ea', 0.85); szene.add(vorn, vorn.target); // Aufheller von der Kamera, ohne Schatten
  const kante = new THREE.DirectionalLight('#ff6fa8', 2.2); kante.position.set(-10, 5, -5); szene.add(kante, kante.target);

  // ---------- Knete: Fingerabdrücke und Dellen als Relief ----------
  const relief = (() => { const c = lein(512, 512), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const x = zuf(i) * 512, y = zuf(i + 200) * 512, s = 30 + zuf(i + 9) * 60; for (const [ox, oy] of [[0, 0], [512, 0], [0, 512], [-512, 0], [0, -512]]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); q.addColorStop(0, `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.16)`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } }
    for (let i = 0; i < 9; i++) { const x = 60 + zuf(i + 40) * 390, y = 60 + zuf(i + 70) * 390; g.save(); g.translate(x, y); g.rotate(zuf(i) * 6); for (let k = 2; k < 13; k++) { g.strokeStyle = `rgba(0,0,0,${0.24 - k * 0.012})`; g.lineWidth = 1.7; g.beginPath(); g.ellipse(0, k * 1.2, k * 3.4, k * 4.6, 0, 0.3, TAU - 0.5); g.stroke(); } g.restore(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const mats = {}; const K = (f, o = {}) => (mats[f + JSON.stringify(o)] ??= new THREE.MeshPhysicalMaterial({ color: f, roughness: 0.58, bumpMap: relief, bumpScale: 3.2, sheen: 0.35, sheenRoughness: 0.5, sheenColor: '#ffffff', clearcoat: 0.12, clearcoatRoughness: 0.5, ...o }));
  const HAUT = K('#f6bd92'), HAUTD = K('#eeb088'), DU = K('#8a5232'), SHIRT = K('#f4f1ea'), HAAR = K('#f7c21f'), HAARD = K('#dc9a10'), PINK = K('#f0317a'), LIPPE = K('#d40f35', { clearcoat: 0.9, clearcoatRoughness: 0.15 }), BRAUN = K('#5a3420'), SCHWARZ = K('#17101f', { clearcoat: 1, clearcoatRoughness: 0.08, bumpScale: 0 }), WEISS = K('#ffffff', { clearcoat: 1, clearcoatRoughness: 0.08, roughness: 0.25, bumpScale: 0 }), LID = K('#4fa9de'), LILA = K('#7a35d8'), TIEF = K('#4a0a1e'), GRUEN = K('#2f9a7f'), GRUEN2 = K('#27856c'), SOFA = K('#f5a623'), ROSA = K('#f58bab'), SCHEINM = K('#8fd09c');
  let G = szene; const da = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); n.castShadow = n.receiveShadow = true; G.add(n); return n; };
  const ku = (rad, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const n = da(new THREE.SphereGeometry(rad, 40, 28), m, x, y, z); n.scale.set(sx, sy, sz); return n; };
  const kap = (rad, l, m, x, y, z, rz = 0, rx = 0) => da(new THREE.CapsuleGeometry(rad, l, 8, 18), m, x, y, z, rx, 0, rz);
  const box = (w, h, d, m, x, y, z, rad = 0.2, rz = 0) => da(new RoundedBoxGeometry(w, h, d, 5, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, 0, 0, rz);
  const gr = (f, wo = G) => { const g = new THREE.Group(), alt = G; wo.add(g); G = g; f(g); G = alt; return g; };
  const rohr = (pts, rad, m, seg = 24) => da(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, rad, 14), m);
  const form = (f, tiefe, m, bev = 0.08) => { const s = new THREE.Shape(); f(s); const g = new THREE.ExtrudeGeometry(s, { depth: tiefe, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 24 }); return da(g, m); };
  const herzS = (q) => (s) => { s.moveTo(0, -q); s.bezierCurveTo(-q * 1.7, q * 0.1, -q * 0.9, q * 1.25, 0, q * 0.42); s.bezierCurveTo(q * 0.9, q * 1.25, q * 1.7, q * 0.1, 0, -q); };
  const textur = (w, h, mal) => { const c = lein(w, h), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { neu: (...a) => { mal(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; } }; t.userData.neu(); return t; };
  const txt = (g, t, x, y, s, f, ge = 900) => { g.font = `${ge} ${s}px Inter`; g.textAlign = 'center'; g.fillStyle = f; g.fillText(t, x, y); };

  // ---------- Kulisse ----------
  const wand = gr(() => {
    box(40, 30, 1, GRUEN, 0, 4, -8.5); for (let i = -9; i < 10; i++) if (i & 1) box(1.05 + zuf(i) * 0.14, 30, 0.34, GRUEN2, i * 1.12 + zuf(i + 3) * 0.1, 4, -8.0, 0.16, (zuf(i + 8) - 0.5) * 0.012);
    gr((g) => { g.position.set(4.35, 4.7, -7.6); g.rotation.z = -0.05; box(3.5, 4.7, 0.3, K('#fff1d2'), 0, 0, 0, 0.12); box(3.1, 4.3, 0.1, K('#54c4e8'), 0, 0, 0.2, 0.05); box(3.1, 1.1, 0.16, K('#1f86c9'), 0, -0.85, 0.24, 0.08); box(3.1, 1.0, 0.24, K('#ffdf93'), 0, -1.65, 0.28, 0.1); ku(0.5, K('#ffcf2e'), -0.6, 0.85, 0.3, 1, 1, 0.35);
      rohr([V(0.8, -1.4, 0.45), V(0.6, -0.4, 0.5), V(0.95, 0.5, 0.5)], 0.12, BRAUN); for (const a of [0.2, 0.9, 2.2, 2.9, -0.5, 3.7]) { const b = ku(0.45, K('#2aa35a'), 0.95 + Math.cos(a) * 0.4, 0.5 + Math.sin(a) * 0.28, 0.55, 1, 0.26, 0.3); b.rotation.z = a; }
      box(3.1, 0.66, 0.16, K('#ffcf2e'), 0, 1.82, 0.26, 0.08); const s = textur(620, 130, (q) => { q.clearRect(0, 0, 620, 130); txt(q, 'AB NACH MALLE', 310, 90, 72, '#1b1330'); }); const p = da(new THREE.PlaneGeometry(3.0, 0.63), new THREE.MeshBasicMaterial({ map: s, transparent: true, toneMapped: false }), 0, 1.82, 0.36); p.castShadow = false; });
  });
  const leucht = gr((g) => { g.position.set(-4.3, 4.6, -7.5); form(herzS(1.15), 0.4, new THREE.MeshPhysicalMaterial({ color: '#ff2d78', emissive: '#ff2468', emissiveIntensity: 1.1, roughness: 0.4 }), 0.2); });
  const sofa = gr(() => { for (const x of [-3.7, 0, 3.7]) box(3.75, 11, 1.9, SOFA, x, -4.4, -3.2, 0.8); for (const s of [-1, 1]) box(1.7, 6.4, 5, K('#ea9412'), s * 6.1, -4.4, -1.4, 0.8); box(11, 2.2, 4.4, K('#ea9412'), 0, -6.8, -0.9, 0.7); });
  const tisch = gr(() => { box(18, 0.7, 5.2, ROSA, 0, -4.6, 3.6, 0.3); box(18, 9, 0.5, K('#ee6d95'), 0, -9.4, 5.9, 0.2); for (let i = 0; i < 26; i++) ku(0.2, K('#ffdbe5'), -8 + (i % 13) * 1.3 + (i > 12 ? 0.65 : 0), -4.24, 2.4 + (i > 12 ? 1.6 : 0), 1, 0.25, 1); });
  const rosaWand = gr(() => box(30, 30, 0.5, K('#ffb0cb'), 0, 0, -5, 0.1)); rosaWand.visible = false;

  // ---------- Kumpel ----------
  const FIG = gr(() => {}), T = {};
  gr((g) => { T.rumpf = g;
    const pr = [[0, -7], [1.95, -7], [1.98, -4], [1.92, -1.6], [2.02, -0.7], [1.75, -0.12], [1.1, 0.14], [0.55, 0.2], [0, 0.2]].map(([a, b]) => new THREE.Vector2(a, b)); const l = da(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(60), 48), SHIRT); l.scale.z = 0.62;
    for (const s of [-1, 1]) ku(0.62, SHIRT, s * 1.62, -0.55, 0, 1, 1, 0.95); const kr = da(new THREE.TorusGeometry(0.62, 0.13, 14, 40), SHIRT, 0, 0.14, 0.05, Math.PI / 2 - 0.25); kr.scale.set(1, 0.85, 1);
    rohr([V(-0.9, -3.3, 1.2), V(-0.2, -3.5, 1.27), V(0.5, -3.3, 1.24)], 0.035, K('#dcd6ca')); rohr([V(0.4, -4.4, 1.23), V(0.95, -4.6, 1.12), V(1.4, -4.4, 0.95)], 0.035, K('#dcd6ca')); }, FIG);
  gr((g) => { T.kopfD = g; g.position.y = 0.3; da(new THREE.CylinderGeometry(0.46, 0.52, 1.3, 28), HAUTD, 0, 0.1, 0);
    gr((k) => { T.kopf = k; k.position.y = 1.9; const EL = [1.46, 1.74, 1.3];
      const s = ku(1, HAUT, 0, 0, 0, ...EL); { const p = s.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const b = 1 + 0.1 * Math.max(0, -y) * (1 - Math.abs(y)) * 2 + 0.05 * Math.max(0, y); p.setX(i, p.getX(i) * b); } s.geometry.computeVertexNormals(); }
      for (const q of [-1, 1]) { ku(0.36, HAUTD, q * 1.5, -0.12, 0, 0.7, 1, 0.6); ku(0.2, K('#c98157'), q * 1.6, -0.12, 0.1, 0.6, 1, 0.6); }
      const auf = (x, y, d = 0) => V(x, y, EL[2] * Math.sqrt(Math.max(0.02, 1 - (x / EL[0] / 1.04) ** 2 - (y / EL[1]) ** 2)) + d);
      for (let i = 0; i < 34; i++) { const a = 0.25 + (i % 17) / 16 * 2.64, q = 0.86 - (i > 16 ? 0.13 : 0), p = auf(Math.cos(a) * 1.4 * q, -0.22 - Math.sin(a) * 1.42 * q, 0.0); ku(0.032, BRAUN, p.x, p.y, p.z); }
      T.nase = ku(0.24, HAUTD, 0.02, -0.38, 1.42, 0.95, 1.05, 1); T.wangen = [-1, 1].map((q) => { const p = auf(q * 0.98, -0.62, -0.03); const m = ku(0.3, K('#f0628a'), p.x, p.y, p.z, 1, 0.75, 0.22); m.rotation.y = q * 0.75; return m; });
      T.augen = [-1, 1].map((q) => gr((a) => { a.position.set(q * 0.6, 0.16, 0.92); ku(0.48, WEISS, 0, 0, 0, 0.94, 1.06, 0.9); const pu = gr(() => { ku(0.21, SCHWARZ, 0, 0, 0, 1, 1.1, 0.45); const g2 = ku(0.065, new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 0.08, 0.09, 0.09); g2.castShadow = false; });
        const eu = gr(() => { const t = textur(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.lineJoin = 'round'; c.font = '900 230px Inter'; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = '#0b5a2c'; c.strokeText('€', 128, 212); txt(c, '€', 128, 212, 230, '#16a34a'); }); const m = da(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), 0, 0, 0.46); m.castShadow = false; });
        const lid = (m, wi) => gr((L) => { const h = da(new THREE.SphereGeometry(0.53, 36, 18, 0, TAU, 0, Math.PI / 2), m); h.scale.set(0.96, 1.06, 0.95); if (wi) for (let i = 0; i < 5; i++) { const w = (i - 2) * 0.42 + q * 0.25; const b = kap(0.032, 0.24, SCHWARZ, Math.sin(w) * 0.6, 0.02, Math.cos(w) * 0.6, -Math.sin(w) * 1.1, 1.15); b.castShadow = false; } });
        a.userData = { pu, eu, lidH: lid(HAUT), lidB: lid(LID, true) }; }));
      T.brauen = [-1, 1].map((q) => gr((b) => { b.position.set(q * 0.6, 0.92, 1.1); rohr([V(-0.38, -0.05 , 0), V(0, 0.08, 0.1), V(0.38, -0.05, 0)], 0.095, BRAUN); }));
      // Münder
      T.lach = gr((m) => { m.position.set(0, -0.86, 1.02); const f = (s) => { s.moveTo(-0.7, 0.16); s.quadraticCurveTo(0, -0.02, 0.7, 0.16); s.quadraticCurveTo(0.55, -0.62, 0, -0.62); s.quadraticCurveTo(-0.55, -0.62, -0.7, 0.16); }; form(f, 0.06, TIEF, 0.02); const z = box(1.02, 0.17, 0.12, WEISS, 0, 0.02, 0.13, 0.06); ku(0.3, K('#ef6480'), 0.03, -0.46, 0.12, 1, 0.5, 0.3);
        const s = new THREE.Shape(); f(s); const pts = s.getSpacedPoints(48).slice(0, -1).map((p) => V(p.x, p.y, 0.12 - Math.abs(p.x) * 0.12)); T.lachR = da(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.1, 12, true), LIPPE); T.lachH = da(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.055, 12, true), HAUTD); });
      T.kuss = gr((m) => { m.position.set(0, -0.98, 1.12); const teil = (x) => { for (const q of [-1, 1]) { const o = ku(0.25, x, q * 0.17, 0.11, 0.08, 1.05, 0.72, 0.8); o.rotation.z = -q * 0.35; } ku(0.3, x, 0, -0.13, 0.08, 1.15, 0.72, 0.8); }; T.kussR = gr(() => teil(LIPPE)); T.kussH = gr((h) => { teil(K('#c9785c')); h.scale.setScalar(0.94); }); rohr([V(-0.3, 0.02, 0.28), V(0, -0.02, 0.33), V(0.3, 0.02, 0.28)], 0.03, TIEF); });
      T.pfeif = gr((m) => { m.position.set(0.12, -0.95, 1.2); da(new THREE.TorusGeometry(0.17, 0.11, 16, 30), LIPPE); ku(0.13, TIEF, 0, 0, -0.02, 1, 1, 0.4); });
      T.tropfen = gr(() => { const m = K('#6fd0ff', { clearcoat: 1, clearcoatRoughness: 0.05, roughness: 0.1 }); ku(0.2, m, 0, 0, 0, 1, 1.1, 0.7); da(new THREE.ConeGeometry(0.165, 0.38, 20), m, 0, 0.24, 0).scale.z = 0.7; });
      // eigene Haare
      { const m = da(new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, 1.08), BRAUN, 0, 0.05, -0.06); m.scale.set(1.54, 1.8, 1.4); for (let i = 0; i < 6; i++) ku(0.3, BRAUN, -0.95 + i * 0.38, 0.98 + 0.12 * Math.cos((i - 2.5) * 0.7), 1.0 - Math.abs(i - 2.5) * 0.12, 1, 0.7, 0.7); }
      // Perücke
      T.per = gr(() => { const c = da(new THREE.SphereGeometry(1, 44, 24, 0, TAU, 0, 1.12), HAAR, 0, 0.02, -0.1); c.scale.set(1.76, 2.06, 1.66); { const h = da(new THREE.SphereGeometry(1, 44, 24, Math.PI * 1.03, Math.PI * 0.94, 1.0, 0.95), HAARD, 0, 0.02, -0.1); h.scale.set(1.7, 2.0, 1.6); h.material = K('#dc9a10', { side: THREE.DoubleSide }); }
        for (let i = 0; i < 8; i++) { const x = -1.28 + i * 0.366, z = 1.48 - x * x * 0.36; const b = da(new THREE.CapsuleGeometry(0.24, 0.62, 8, 18), i & 1 ? HAAR : K('#ffd246'), x, 1.02 + (i & 1) * 0.07, z, -0.28, x * 0.45, -x * 0.12); b.scale.set(1, 1, 0.62); }
        T.straehnen = []; const str = (x, z, lang, m, rad) => gr((g2) => { g2.position.set(x, 1.05, z * 0.96); const w = zuf(x * 7 + z) * 6; const p = []; for (let k = 0; k <= 7; k++) p.push(V(Math.sin(k * 1.15 + w) * 0.11 + (x > 0 ? 1 : -1) * Math.sin((k / 7) * 2.6) * 0.16, -k * (lang + 0.3) / 7, Math.cos(k * 0.9 + w) * 0.06)); const t = rohr(p, rad, m, 40); { const a = t.geometry.attributes.position, n = 15; for (let k = 0; k <= 40; k++) { const q = k > 32 ? Math.sqrt(1 - ((k - 32) / 8.2) ** 2) : k < 4 ? Math.sqrt(1 - ((4 - k) / 4.05) ** 2) : 1; const mi = V(0, 0, 0); for (let j = 0; j < n - 1; j++) mi.add(V(a.getX(k * n + j), a.getY(k * n + j), a.getZ(k * n + j))); mi.divideScalar(n - 1); for (let j = 0; j < n; j++) a.setXYZ(k * n + j, mi.x + (a.getX(k * n + j) - mi.x) * q, mi.y + (a.getY(k * n + j) - mi.y) * q, mi.z + (a.getZ(k * n + j) - mi.z) * q); } t.geometry.computeVertexNormals(); } T.straehnen.push(g2); });
        for (const q of [-1, 1]) { str(q * 1.52, 0.72, 4.5, HAAR, 0.29); str(q * 1.72, 0.25, 4.9, K('#ffd246'), 0.3); str(q * 1.66, -0.35, 5.1, HAARD, 0.33); } for (let i = 0; i < 6; i++) str(-1.3 + i * 0.52, -1.1, 5.2, i & 1 ? HAARD : HAAR, 0.36);
        const hr = da(new THREE.TorusGeometry(1.84, 0.15, 16, 60, Math.PI * 0.94), PINK, 0, 0.1, 0.35, 0.05, 0, Math.PI * 0.03); hr.scale.set(1, 1.13, 1.2);
        T.schleife = gr((s) => { s.position.set(0.62, 2.2, 0.55); s.scale.setScalar(1.15); for (const q of [-1, 1]) { const b = ku(0.5, PINK, q * 0.5, 0.04, 0, 1, 0.82, 0.42); b.rotation.z = q * 0.25; const f = ku(0.28, K('#c91c5e'), q * 0.42, 0.02, 0.17, 1, 0.6, 0.3); f.rotation.z = q * 0.25; } ku(0.23, K('#ff6fa0'), 0, 0, 0.16, 1, 1.1, 0.8); }); });
    }); }, FIG);
  // Hände
  const hand = (m, q, greif) => gr((h) => { ku(0.46, m, 0, 0, 0, 1, 0.98, 0.62); const F = greif ? [[-0.28, 0.3, 1.5, 0.2], [-0.04, 0.38, 1.6, 0.24], [0.2, 0.34, 1.5, 0.22]] : [[-0.3, 0.55, -0.1, 0.44], [-0.05, 0.64, 0, 0.52], [0.2, 0.58, 0, 0.44], [0.4, 0.38, 0, 0.3]];
    F.forEach(([x, y, k, l], i) => kap(0.145, l, m, x, y, greif ? 0.3 : 0.02, greif ? 0 : -(x) * 0.55, k)); kap(0.15, 0.34, m, -0.48, greif ? 0.1 : 0.02, greif ? 0.28 : 0.06, greif ? 0.2 : 0.75, greif ? 0.6 : 0); h.scale.x = q; });
  const ARM = [-1, 1].map((q) => gr((g) => { const o = da(new THREE.BufferGeometry(), SHIRT), u = da(new THREE.BufferGeometry(), HAUT), saum = ku(0.45, SHIRT, 0, 0, 0); const h = gr(() => {}); let a, b; const alt = G; G = h; a = hand(HAUT, -q, false); b = hand(HAUT, -q, true); G = alt; g.userData = { o, u, saum, h, a, b }; }, FIG));
  const scheinT = textur(512, 288, (g) => { g.fillStyle = '#93d6a0'; g.fillRect(0, 0, 512, 288); g.strokeStyle = '#2d7a48'; g.lineWidth = 12; g.strokeRect(24, 24, 464, 240); txt(g, '5€', 256, 206, 180, '#1b5e35'); });
  const SCHEIN = [0, 1, 2].map(() => gr(() => { box(2.1, 1.18, 0.1, SCHEINM, 0, 0, 0, 0.05); const p = da(new THREE.PlaneGeometry(2.0, 1.1), new THREE.MeshPhysicalMaterial({ map: scheinT, roughness: 0.6, bumpMap: relief, bumpScale: 2 }), 0, 0, 0.056); }, FIG));
  const STIFT = gr(() => { da(new THREE.CylinderGeometry(0.21, 0.21, 0.8, 26), K('#2a2050'), 0, -0.3, 0); da(new THREE.CylinderGeometry(0.17, 0.17, 0.36, 26), K('#f0be3c', { metalness: 0.6, roughness: 0.3 }), 0, 0.26, 0); kap(0.14, 0.34, LIPPE, 0, 0.56, 0); }, FIG);
  const rosaT = textur(400, 760, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 760); g.fillStyle = '#d40f35'; g.save(); g.translate(200, 330); g.beginPath(); g.moveTo(0, 125); g.bezierCurveTo(-210, -12, -112, -156, 0, -52); g.bezierCurveTo(112, -156, 210, -12, 0, 125); g.fill(); g.restore(); g.fillStyle = '#1b1330'; for (const x of [120, 200, 280]) { g.beginPath(); g.arc(x, 590, 24, 0, TAU); g.fill(); } });
  const ROSA_H = gr(() => { box(1.3, 2.4, 0.26, PINK, 0, 0, 0, 0.13); const p = da(new RoundedBoxGeometry(1.06, 2.08, 0.04, 4, 0.02), new THREE.MeshBasicMaterial({ map: rosaT, color: new THREE.Color(1.3, 1.3, 1.3) }), 0, 0, 0.13); }, FIG);

  // ---------- Dein Handy ----------
  const schirm = lein(540, 1076), sT = new THREE.CanvasTexture(schirm); sT.colorSpace = THREE.SRGBColorSpace; sT.anisotropy = 8;
  const MEIN = gr((g) => { box(3, 5.7, 0.36, K('#1c1630', { bumpScale: 1 }), 0, 0, 0, 0.18); const p = da(new THREE.PlaneGeometry(2.7, 5.38), new THREE.MeshBasicMaterial({ map: sT, color: new THREE.Color(1.45, 1.45, 1.45) }), 0, 0, 0.19); p.castShadow = false;
    g.userData.d = [-1, 1].map((q) => gr((d) => { ku(1, DU, q * 1.5, -2.6, -0.45, 0.62, 1.05, 0.5); rohr([V(q * 1.55, -3.3, -0.5), V(q * 1.8, -4.5, -0.5), V(q * 2.4, -7, -0.4)], 0.55, DU); rohr([V(q * 1.68, -3.75, -0.5), V(q * 2.3, -6.4, -0.4), V(q * 3.4, -10, 0)], 0.9, LILA); ku(0.93, LILA, q * 1.68, -3.75, -0.5, 1, 0.45, 1); d.userData.k = gr((k) => { k.position.set(q * 1.5, -2.4, 0.18); rohr([V(q * 0.12, -0.45, -0.3), V(-q * 0.02, 0.05, 0.12), V(-q * 0.5, 0.4, 0.14)], 0.24, DU); ku(0.24, DU, -q * 0.5, 0.4, 0.14); ku(0.15, K('#c08a68'), -q * 0.56, 0.45, 0.3, 1, 0.8, 0.5); }); })); });
  const HERZEN = [0, 1, 2].map(() => { const m = gr(() => form(herzS(0.5), 0.16, LIPPE, 0.12)); return m; });
  const GROSS = gr(() => { rohr([V(4.5, 3.2, 1), V(2.4, 1.4, 0.6), V(0.5, 0.2, 0)], 0.5, HAUT); const h = hand(HAUT, -1, true); h.rotation.z = 1.0; h.scale.multiplyScalar(1.5); });

  const chatBild = (t) => { const g = schirm.getContext('2d'); g.fillStyle = '#fff6ea'; g.fillRect(0, 0, 540, 1076); g.fillStyle = '#f0317a'; g.fillRect(0, 0, 540, 128); txt(g, 'KUNDE 7', 270, 90, 66, '#fff'); [['Na, wie geht’s? ♥', 220], ['Du bist süß! ♥', 400], ['Erzähl mehr! ♥', 580]].forEach(([s, y], i) => { if (t < NACHRICHTEN[i]) return; const k = clamp(feder(t, NACHRICHTEN[i], 3, 10), 0.05, 1.12); g.save(); g.translate(510, y); g.scale(k, k); g.fillStyle = '#ff6d9c'; g.beginPath(); g.roundRect(-478, -66, 478, 132, 44); g.fill(); txt(g, s, -239, 18, 50, '#fff', 800); g.restore(); }); sT.needsUpdate = true; };

  // ---------- Figur stellen ----------
  function stelle(z, t) {
    T.rumpf.position.y = -z.atem / 100; T.rumpf.scale.set(1 + z.druck * 0.05, 1 - z.druck * 0.05, 1);
    T.kopfD.rotation.z = -z.kopf.dreh; T.kopfD.position.set(z.kopf.x / 250, 0.3 - z.kopf.y / 100, 0); T.kopfD.rotation.y = z.blick[0] * 0.38 + (z.i === 0 ? 0.12 * Math.sin(t * 9) : z.i === 3 ? 0.22 * Math.sin((t - 1.82) * 7.2) : 0); T.kopfD.rotation.x = z.i === 0 && t < 0.3 ? -0.1 : z.i === 4 ? 0.08 * Math.sin(t * 21) : 0; T.kopf.scale.set(1 + z.druck * 0.12, 1 - z.druck * 0.14, 1 + z.druck * 0.1);
    T.per.position.y = -z.per.y / 100; T.per.rotation.z = -z.per.dreh; T.per.rotation.x = z.per.y < -20 ? 0.0012 * z.per.y : 0; T.straehnen.forEach((s, i) => { s.rotation.z = (z.haar / 470) * (0.85 + (i % 3) * 0.2) + Math.sin(t * 4 + i) * 0.012; s.rotation.x = -0.02 + z.druck * 0.08; }); T.schleife.rotation.z = -0.22 - 0.4 * nachschwung(t, 0.3, 4, 5); T.schleife.scale.setScalar(1.15 + 0.2 * nachschwung(t, 0.3, 4, 5));
    T.augen.forEach((a) => { const { pu, eu, lidH, lidB } = a.userData, x = z.blick[0] * 0.2, y = -z.blick[1] * 0.2; pu.position.set(x, y, 0.455 - (x * x + y * y) * 0.9); pu.rotation.set(-y * 1.6, x * 1.6, 0); pu.visible = z.euro < 0.02; eu.visible = !pu.visible; eu.scale.setScalar(Math.max(0.01, z.euro)); lidH.visible = !z.lid; lidB.visible = !!z.lid; const q = Math.max(z.blinzel, z.lid ? 0.2 : 0); for (const l of [lidH, lidB]) l.rotation.x = -0.75 + q * 2.25; });
    T.brauen.forEach((b, i) => { b.position.y = 0.88 + z.brauen / 100; b.rotation.z = (i ? -1 : 1) * 0.1; }); T.wangen.forEach((w) => { const q = ram(t, 0.5, 0.7); w.visible = q > 0.01; w.scale.set(q, 0.75 * q, 0.22); });
    T.lach.visible = /lach|zahn/.test(z.mund); T.lach.scale.set(1, z.mund === 'zahn' ? 0.72 : z.auf, 1); T.lachR.visible = z.lippen > 0.02; T.lachH.visible = !T.lachR.visible; T.kuss.visible = z.mund === 'kuss'; T.kussR.visible = z.lippen > 0.25; T.kussR.scale.setScalar(0.7 + 0.3 * z.lippen + 0.05 * Math.sin(t * 15)); T.kussH.visible = z.lippen < 0.9; T.pfeif.visible = z.mund === 'pfeif'; T.pfeif.scale.setScalar(1 + 0.12 * Math.sin(t * 30)); T.tropfen.visible = z.schweiss > 0; T.tropfen.position.set(1.18, 1.0 - z.schweiss * 0.8, 0.95);
    [z.L, z.R].forEach((h, i) => { const q = i ? 1 : -1, u = ARM[i].userData, inn = i ? z.inR : z.inL, S = [q * 162, 52, 0], e0 = ellenbogen(S, h.h, q), P = (p) => V(p[0] / 100, -p[1] / 100, p[2] / 100), s = P(S), e = P(e0), w = P(h.h); e.z += z.i === 3 ? 0.4 : -0.1; const m1 = s.clone().lerp(e, 0.5), m2 = e.clone().lerp(w, 0.5), saum = e.clone().lerp(w, 0.14);
      u.o.geometry.dispose(); u.o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([s, m1, e, saum]), 18, 0.45, 18); u.saum.position.copy(saum); u.u.geometry.dispose(); u.u.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e, m2, w]), 14, 0.31, 16);
      u.h.position.copy(w); u.h.rotation.z = -h.dreh; const gf = !!inn || (z.i === 0 && t < 0.4); u.a.visible = !gf; u.b.visible = gf; });
    const hr = ARM[1].userData.h, an = (o, x, y, zz, d = 0, s = 1) => { o.position.copy(V(x, y, zz).applyAxisAngle(V(0, 0, 1), hr.rotation.z).add(hr.position)); o.rotation.set(0, 0, hr.rotation.z + d); o.scale.setScalar(s); };
    STIFT.visible = z.inR === 'stift'; an(STIFT, 0.05, 0.5, 0.42, 0.3, 1.0); ROSA_H.visible = z.inR === 'rosa'; an(ROSA_H, 0, 0.85, 0.12, 0, 1); SCHEIN.forEach((m, n) => { m.visible = z.inR === 'scheine' && z.scheine > n; if (m.visible) an(m, -0.3 + n * 0.45, 1.4 - Math.abs(n - 1) * 0.12, 0.12 + n * 0.09, 0.5 - n * 0.42 + Math.sin(t * 11 + n) * 0.03, 0.95 * clamp(feder(t, NOTEN[n], 3, 10), 0.01, 1.3)); });
  }

  const comp = new EffectComposer(r); comp.setPixelRatio(1); comp.setSize(W, H); const rp = new RenderPass(szene, cam), bokeh = new BokehPass(szene, cam, { focus: 27, aperture: 0.00045, maxblur: 0.0055 }); comp.addPass(rp); comp.addPass(bokeh); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.16, 0.5, 1.0)); comp.addPass(new OutputPass());
  // Kamera: Ursprung der Figur bei Bild-y oy, k Pixel je Einheit, Schwenk um den Kopf
  const richte = (ox, oy, k, gier = 0, nick = 0, roll = 0) => { const d = H / 2 / k / Math.tan((15 * Math.PI) / 180), z0 = V(-(ox - 540) / k, (oy - 960) / k, 0), a = V(Math.sin(gier) * Math.cos(nick), Math.sin(nick), Math.cos(gier) * Math.cos(nick)).multiplyScalar(d); cam.position.copy(z0).add(a); cam.lookAt(z0); cam.rotateZ(roll); cam.updateMatrixWorld(); return d; };

  return async (t) => {
    const t2 = Math.floor(t * 15 + 0.001) / 15, z = spiel(t2), { i, dt, q } = einstellung(t), e = ram(q, 0, 1); // Figur auf Zweiern (15/s), Kamera weich
    relief.offset.set(zuf(Math.floor(t * 15 + 0.001)) * 0.04, zuf(Math.floor(t * 15 + 0.001) + 5) * 0.04);
    stelle(z, t2); leucht.scale.setScalar(1 + 0.05 * Math.sin(t * 9)); MEIN.visible = false; GROSS.visible = false; HERZEN.forEach((h) => (h.visible = false)); FIG.visible = true; tisch.visible = true; rosaWand.visible = false; wand.visible = sofa.visible = leucht.visible = true; sonne.target.position.set(0, 0, 0);
    let d;
    if (i === 2) { // lebendes Profilbild in deinem Handy
      wand.visible = sofa.visible = leucht.visible = tisch.visible = false; rosaWand.visible = true; richte(540, 1240, 235); r.setRenderTarget(null); r.render(szene, cam); const g = schirm.getContext('2d'); g.drawImage(gl, 0, 100, 1080, 1520, 0, 0, 540, 760); g.fillStyle = '#fff'; g.fillRect(0, 752, 540, 324); txt(g, 'LENA, 24', 286, 868, 92, '#000'); g.fillStyle = '#19b54a'; g.beginPath(); g.arc(186, 925, 14 + 3 * Math.sin(t * 14), 0, TAU); g.fill(); txt(g, 'online', 290, 945, 58, '#19b54a', 800); sT.needsUpdate = true;
      wand.visible = sofa.visible = leucht.visible = tisch.visible = true; rosaWand.visible = false; }
    if (i === 0) d = richte(540, 1300, 128 * (1 + 0.08 * e), 0.42 - 0.3 * raus(q), 0.1);
    else if (i === 1) d = richte(540, 1400, 232 * (1 + 0.09 * e), -0.16 + 0.2 * e, 0.02, 0.03);
    else if (i === 2) d = richte(540, 1080, 112, 0.05 * q, 0.04);
    else if (i === 3) d = richte(540, 890, 122 * (1 + 0.06 * e), -0.2 + 0.2 * e, 0.1);
    else if (i === 4) d = richte(510, 1200, 116 * (1 + 0.1 * e), 0.3 - 0.35 * e, 0.0);
    else if (i === 5) d = richte(540, 1330, 200 * (1 + 0.1 * e) * (1 + 0.012 * Math.sin(t2 * 30)), -0.12 + 0.12 * e, -0.04, -0.03);
    else if (i === 6) d = 0;
    else d = richte(540, 1200, 128 * (1 + 0.05 * e + 0.14 * ram(t, 5.14, 5.3)), 0.28 - 0.34 * e, 0.04);
    if (i === 2 || i === 3) { chatOderNicht(); MEIN.visible = true; const f = feder(t, SCHNITT[i], 2.4, 9), zz = d * 0.45; // Handy zwischen Kamera und Figur, Größe wie im flachen Stil
      const s = i === 2 ? 0.55 * 1.72 : 0.55 * 1.34, yB = i === 2 ? 1130 : 1560, k = H / 2 / Math.tan((15 * Math.PI) / 180) / (d - zz); const p = V(0, (960 - (yB + (1 - f) * 900)) / k, -(d - zz)).applyMatrix4(cam.matrixWorld); MEIN.position.copy(p); MEIN.quaternion.copy(cam.quaternion); MEIN.rotateZ(0.035 + 0.02 * Math.sin(t * (i === 3 ? 26 : 4))); MEIN.rotateY(0.16 * Math.sin(t * 3)); MEIN.rotateX(-0.06); MEIN.scale.setScalar((s * 210) / k);
      MEIN.userData.d.forEach((h, n) => { h.visible = i === 3 || n === 0; h.userData.k.position.x = (n ? 1 : -1) * (i === 3 ? 1.32 : 1.62); h.userData.k.position.z = 0.24 + (i === 3 ? 0.22 * Math.max(0, Math.sin(t2 * 26 + n * Math.PI)) : 0); });
      if (i === 3) HERZEN.forEach((h, n) => { const a = clamp((t2 - NACHRICHTEN[n]) / 0.8); h.visible = a > 0; h.position.set([-2.9, 2.9, -3.1][n] + Math.sin(a * 5) * 0.2, -4.4 + a * 4.2, 2.4); h.rotation.set(0, a * 4, 0); h.scale.setScalar(clamp(feder(t2, NACHRICHTEN[n], 3, 9), 0.05, 1.3)); }); }
    function chatOderNicht() { if (i === 3) chatBild(t); }
    if (i === 6) { // Tisch von schräg oben: Geheimhandy brummt, Kumpel greift zu
      FIG.visible = true; ARM.forEach((a) => (a.visible = false)); T.rumpf.visible = T.kopfD.visible = false; STIFT.visible = false; SCHEIN.forEach((m) => (m.visible = false)); const griff = ram(t2, 4.42, 4.56), weg = ram(t2, 4.6, 4.86), b = Math.sin(t2 * 88) * (t2 < 4.56 ? 1 : 0.2);
      ROSA_H.visible = true; ROSA_H.scale.setScalar(1.25); ROSA_H.position.set(b * 0.07 + weg * 4, -4.05 + Math.abs(b) * 0.05 + weg * 3, 3.9 - weg * 2); ROSA_H.rotation.set(-Math.PI / 2 + 0.1 * weg, 0, -0.12 + b * 0.05); GROSS.visible = griff > 0; GROSS.position.set(3.4 - griff * 3.0 + weg * 4, -1.4 - griff * 2.0 + weg * 3, 3.6 - weg * 2); GROSS.rotation.set(-0.5, 0, 0);
      const p = V(0.1, -4.1, 3.4); cam.position.set(-1.6 + q * 1.4, 4.8 - e * 0.8, 14.5 - e * 1.6); cam.lookAt(p.x, p.y + 0.9, p.z); cam.updateMatrixWorld(); d = cam.position.distanceTo(p); }
    else { ARM.forEach((a) => (a.visible = true)); T.rumpf.visible = T.kopfD.visible = true; }
    vorn.position.copy(cam.position); bokeh.uniforms.focus.value = i === 2 ? d * 0.55 : d - 1.2; bokeh.uniforms.aperture.value = i === 2 ? 0.0012 : 0.0004;
    comp.render();
    aus.setTransform(1, 0, 0, 1, 0, 0); aus.filter = 'contrast(1.14) saturate(1.28)'; aus.drawImage(gl, 0, 0); aus.filter = 'none';
    const v = aus.createRadialGradient(540, 900, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(20,0,30,0)'); v.addColorStop(1, 'rgba(20,0,30,0.4)'); aus.fillStyle = v; aus.fillRect(0, 0, W, H);
    if (i === 4 || i === 5) { const n = i === 5 ? 15 : Math.max(1, z.scheine) * 5, s = clamp(feder(t, i === 5 ? 3.36 : NOTEN[Math.max(0, z.scheine - 1)], 3.2, 9), 0.2, 1.4); aus.save(); aus.translate(540, 1700); aus.rotate(-0.04); aus.scale(s, s); aus.lineJoin = 'round'; aus.font = '400 230px Lucky'; aus.textAlign = 'center'; aus.lineWidth = 34; aus.strokeStyle = '#fff'; aus.shadowColor = 'rgba(0,0,0,0.45)'; aus.shadowBlur = 24; aus.shadowOffsetY = 12; aus.strokeText(`${n} €`, 0, 0); aus.shadowColor = 'transparent'; aus.fillStyle = '#169a4a'; aus.fillText(`${n} €`, 0, 0); aus.restore(); }
    untertitel(t); const bl = t >= 1.33 ? Math.exp(-(t - 1.33) * 16) : 0; if (bl > 0.02) { aus.fillStyle = `rgba(255,255,255,${bl * 0.85})`; aus.fillRect(0, 0, W, H); }
  };
  function raus(x) { return 1 - (1 - clamp(x)) ** 3; }
  function untertitel(t) {
    const u = WORTE.findLast((x) => t >= x.ab) ?? WORTE[0], n0 = u.hook ? 4 : u.w.length > 3 ? 2 : 9, zl = [u.w.slice(0, n0), u.w.slice(n0)].filter((x) => x.length), g = 78; aus.font = `900 ${g}px Inter`; aus.textAlign = 'left'; aus.lineJoin = 'round';
    zl.forEach((l, zi) => { const br = l.map(([w]) => aus.measureText(w).width), lu = 22; let x = 540 - (br.reduce((a, b) => a + b, 0) + lu * (l.length - 1)) / 2; const y = 280 + zi * 94; l.forEach(([w, ab], k) => { const nx = u.w[u.w.findIndex((o) => o[0] === w) + 1]?.[1] ?? 99; aus.lineWidth = 18; aus.strokeStyle = '#17101f'; aus.strokeText(w, x, y); aus.fillStyle = t >= ab && t < nx ? '#ffd21f' : t >= ab || u.hook ? '#fff' : '#b9b3c4'; aus.fillText(w, x, y); x += br[k] + lu; }); });
  }
}
