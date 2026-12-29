// Knete-Baukasten: Licht, Material, Formen, Figuren mit Skelett, deine Arme, Kamera, Untertitel. Einheit: Figur ist ca. 12 hoch, Füße auf y = 0, blickt nach +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../three/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, feder, zuf } from './zeit.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const W = 1080, H = 1920, TAU = Math.PI * 2, SCHULTER = 8.2, HUEFTE = 3.6;
const lein = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function welt(ziel) {
  const aus = ziel.getContext('2d'), gl = lein(W, H);
  const r = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
  const szene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 140); szene.background = new THREE.Color('#1d5a4c');
  { const e = new THREE.Scene(); e.background = new THREE.Color('#6a6470'); const f = (c, k, x, y, z, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); };
    f('#fff1dc', 6, 6, 8, 6, 3); f('#ffd0e0', 2.5, -9, 2, 4, 3); f('#bfe0ff', 2, 0, 3, -10, 3); szene.environment = new THREE.PMREMGenerator(r).fromScene(e, 0.05).texture; }
  const sonne = new THREE.DirectionalLight('#ffeacb', 3.1); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -13, right: 13, top: 15, bottom: -13, near: 1, far: 60 }); sonne.shadow.radius = 5; sonne.shadow.bias = -0.004; sonne.shadow.normalBias = 0.14; szene.add(sonne, sonne.target);
  const vorn = new THREE.DirectionalLight('#fff3ea', 0.85), kante = new THREE.DirectionalLight('#ff6fa8', 2.0); kante.position.set(-10, 12, -5); szene.add(vorn, vorn.target, kante, kante.target);
  const punkt = new THREE.PointLight('#ffd68a', 0, 40, 1.4); szene.add(punkt);
  const licht = (art = 'tag', k = 1) => { const n = art === 'nacht'; sonne.color.set(n ? '#8fb0ff' : '#ffeacb'); sonne.intensity = (n ? 1.5 : 3.0) * k; sonne.position.set(8, 21, 15); sonne.target.position.set(0, 6, 0); vorn.color.set(n ? '#b9c6ff' : '#fff3ea'); vorn.intensity = (n ? 0.4 : 0.8) * k; kante.color.set(n ? '#7a5cff' : '#ff6fa8'); kante.intensity = 2 * k; szene.environmentIntensity = (n ? 0.26 : 0.55) * k; punkt.intensity = 0; };

  // ---------- Knete ----------
  const relief = (() => { const c = lein(512, 512), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const x = zuf(i) * 512, y = zuf(i + 200) * 512, s = 30 + zuf(i + 9) * 60, f = i % 2 ? 255 : 0; for (const [ox, oy] of [[0, 0], [512, 0], [0, 512], [-512, 0], [0, -512]]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); q.addColorStop(0, `rgba(${f},${f},${f},0.16)`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } }
    for (let i = 0; i < 9; i++) { g.save(); g.translate(60 + zuf(i + 40) * 390, 60 + zuf(i + 70) * 390); g.rotate(zuf(i) * 6); for (let k = 2; k < 13; k++) { g.strokeStyle = `rgba(0,0,0,${0.24 - k * 0.012})`; g.lineWidth = 1.7; g.beginPath(); g.ellipse(0, k * 1.2, k * 3.4, k * 4.6, 0, 0.3, TAU - 0.5); g.stroke(); } g.restore(); }
    const d = g.getImageData(0, 0, 512, 512); for (let i = 0; i < d.data.length; i += 4) { const n = (zuf(i * 0.37) - 0.5) * 9; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); // Korn gegen Höhenlinien der 8-Bit-Verläufe
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const mats = {}; const K = (f, o = {}) => (mats[f + JSON.stringify(o)] ??= new THREE.MeshPhysicalMaterial({ color: f, roughness: 0.58, bumpMap: relief, bumpScale: 3.2, sheen: 0.35, sheenRoughness: 0.5, sheenColor: '#ffffff', clearcoat: 0.12, clearcoatRoughness: 0.5, ...o }));
  const GLANZ = { clearcoat: 1, clearcoatRoughness: 0.08, bumpScale: 0 }, SCHWARZ = K('#17101f', GLANZ), WEISS = K('#ffffff', { ...GLANZ, roughness: 0.25 }), TIEF = K('#4a0a1e'), DU = K('#8a5232'), LILA = K('#7a35d8');
  let G = szene; const da = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); n.castShadow = n.receiveShadow = true; G.add(n); return n; };
  const ku = (rad, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const n = da(new THREE.SphereGeometry(rad, 32, 22), m, x, y, z); n.scale.set(sx, sy, sz); return n; };
  const kap = (rad, l, m, x = 0, y = 0, z = 0, rz = 0, rx = 0) => da(new THREE.CapsuleGeometry(rad, l, 8, 16), m, x, y, z, rx, 0, rz);
  const glatt = (m) => (m.bumpMap ? (m.userData.glatt ??= Object.assign(m.clone(), { bumpMap: null })) : m); // große Flächen ohne Relief, sonst Ringmuster
  const box = (w, h, d, m, x = 0, y = 0, z = 0, rad = 0.2, rz = 0) => da(new RoundedBoxGeometry(w, h, d, 4, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), Math.max(w, h) > 14 ? glatt(m) : m, x, y, z, 0, 0, rz);
  const zyl = (r1, r2, h, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => da(new THREE.CylinderGeometry(r1, r2, h, 32), m, x, y, z, rx, 0, rz);
  const ring = (rad, dick, m, x = 0, y = 0, z = 0, rx = 0, ry = 0) => da(new THREE.TorusGeometry(rad, dick, 14, 44), m, x, y, z, rx, ry);
  const dreh = (pr, m, seg = 48) => da(new THREE.LatheGeometry(new THREE.SplineCurve(pr.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(70), seg), m);
  const gr = (f = () => {}, wo = G) => { const g = new THREE.Group(), alt = G; wo.add(g); G = g; f(g); G = alt; return g; };
  const frei = (f) => gr(f, szene);
  const rohr = (pts, rad, m, seg = 24) => da(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, rad, 14), m);
  const form = (f, tiefe, m, bev = 0.08) => { const s = new THREE.Shape(); f(s); return da(new THREE.ExtrudeGeometry(s, { depth: tiefe, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 24 }), m); };
  const textur = (w, h, mal) => { const c = lein(w, h), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.neu = (...a) => { mal(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; }; t.neu(); return t; };
  const txt = (g, t, x, y, s, f, font = 'Lucky') => { g.font = `900 ${s}px ${font}`; g.textAlign = 'center'; g.fillStyle = f; g.fillText(t, x, y); };
  // Knetplatte mit Schrift: zeilen = [[Text, Größe, Farbe], …]
  const schild = (w, h, zeilen, o = {}) => gr((g) => { const { grund = '#fff3d6', rand = '#e0356b', tief = 0.35 } = o; box(w, h, tief, K(rand), 0, 0, 0, 0.25); box(w - 0.4, h - 0.4, tief, K(grund), 0, 0, 0.09, 0.2);
    const px = 150, t = textur(w * px, h * px, (c, a, b) => { c.clearRect(0, 0, a, b); const su = zeilen.reduce((x, z) => x + z[1], 0) * 1.06; let y = (b - su) / 2; for (const [s, gz, f] of zeilen) { y += gz * 1.06; let q = gz; c.font = `900 ${q}px Lucky`; const br = c.measureText(s).width; if (br > a * 0.86) q *= (a * 0.86) / br; txt(c, s, a / 2, y - gz * 0.2, q, f); } });
    const p = da(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.6 }), 0, 0, tief / 2 + 0.105); p.castShadow = false; });

  // ---------- Glieder ----------
  const SCHLAUCH = (kurve, rad, seg) => new THREE.TubeGeometry(kurve, seg, rad, 16), neuGeo = (m, g) => { m.geometry.dispose(); m.geometry = g; };
  // Gelenk zwischen s und h, knickt Richtung pol; zu weite Ziele werden herangeholt
  const gelenk = (s, h, o, u, pol) => { const v = h.clone().sub(s); let d = v.length(); const max = o + u - 0.05; if (d > max) { v.multiplyScalar(max / d); d = max; } const n = v.clone().normalize(), a = clamp((o * o + d * d - u * u) / (2 * o * d), -1, 1), e = pol.clone().addScaledVector(n, -pol.dot(n)).normalize(); return [s.clone().addScaledVector(n, o * a).addScaledVector(e, o * Math.sqrt(1 - a * a)), s.clone().add(v)]; };
  const hand = (m, q, greif) => gr((h) => { ku(0.46, m, 0, 0, 0, 1, 0.98, 0.62); const F = greif ? [[-0.28, 0.3, 1.5, 0.2], [-0.04, 0.38, 1.6, 0.24], [0.2, 0.34, 1.5, 0.22]] : [[-0.3, 0.55, -0.1, 0.44], [-0.05, 0.64, 0, 0.52], [0.2, 0.58, 0, 0.44], [0.4, 0.38, 0, 0.3]];
    F.forEach(([x, y, k, l]) => kap(0.145, l, m, x, y, greif ? 0.3 : 0.02, greif ? 0 : -x * 0.55, k)); kap(0.15, 0.34, m, -0.48, greif ? 0.1 : 0.02, greif ? 0.28 : 0.06, greif ? 0.2 : 0.75, greif ? 0.6 : 0); h.scale.x = q; });

  // ---------- Figur ----------
  const figuren = [];
  function figur(o = {}) {
    const { haut = '#f6bd92', hautD = '#eeb088', shirt = '#f4f1ea', aermel = shirt, langarm = false, hose = '#3d5f9f', haar = '#5a3420', art = 'kurz', bart = null, brille = null, krawatte = null, schuh = '#e8e2d6', pyjama = false, kopfForm = [1, 1, 1], lippe = null, alt = false } = o;
    const HAUT = K(haut), HAUTD = K(hautD), HAAR = K(haar); let SHIRT = K(shirt), ARMM = K(aermel), HOSE = K(hose);
    if (pyjama) { const st = (rep) => { const t = textur(256, 256, (g) => { g.fillStyle = '#f3f0fa'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4f7fd0'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 28, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.65, bumpMap: relief, bumpScale: 3 }); }; SHIRT = HOSE = st([5, 1]); ARMM = st([2, 1]); }
    const T = {}, g = frei(() => {}); g.visible = false;
    const hueft = gr((h) => { h.position.y = HUEFTE; }, g), kp = gr((h) => { h.position.y = SCHULTER - HUEFTE; }, hueft);
    T.rumpf = gr(() => { const l = dreh([[0, -5.0], [1.7, -5.0], [1.92, -4.3], [1.95, -3], [1.92, -1.6], [2.02, -0.7], [1.75, -0.12], [1.1, 0.14], [0.55, 0.2], [0, 0.2]], SHIRT); l.scale.z = 0.62; for (const s of [-1, 1]) ku(0.62, ARMM, s * 1.62, -0.55, 0, 1, 1, 0.95); const kr = ring(0.62, 0.13, SHIRT, 0, 0.14, 0.05, Math.PI / 2 - 0.25); kr.scale.y = 0.85;
      const h = dreh([[0, -5.9], [1.2, -5.85], [1.8, -5.3], [1.86, -4.8], [1.6, -4.5], [0, -4.5]], HOSE); h.scale.z = 0.64; 
      if (krawatte) { const k = K(krawatte); ku(0.26, k, 0, -0.12, 1.05, 1, 0.9, 0.6); form((s) => { s.moveTo(-0.14, 0); s.lineTo(0.14, 0); s.lineTo(0.38, -2.1); s.lineTo(0, -2.6); s.lineTo(-0.38, -2.1); }, 0.08, k, 0.06).position.set(0, -0.25, 1.22); for (const q of [-1, 1]) box(0.75, 0.32, 0.16, SHIRT, q * 0.42, 0.02, 1.0, 0.1, q * 0.5); }
      if (pyjama) for (let i = 0; i < 3; i++) ku(0.14, K('#ffcf2e'), 0, -0.9 - i * 1.1, 1.24, 1, 1, 0.5); }, kp);
    T.kopfD = gr((d) => { d.position.y = 0.3; zyl(0.46, 0.52, 1.3, HAUTD, 0, 0.1, 0);
      T.kopf = gr((k) => { k.position.y = 1.9; const EL = [1.46 * kopfForm[0], 1.74 * kopfForm[1], 1.3 * kopfForm[2]];
        const s = ku(1, HAUT, 0, 0, 0, ...EL), p = s.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + 0.2 * Math.max(0, -y) * (1 - Math.abs(y)) + 0.05 * Math.max(0, y))); } s.geometry.computeVertexNormals();
        for (const q of [-1, 1]) { ku(0.36, HAUTD, q * EL[0] * 1.03, -0.12, 0, 0.7, 1, 0.6); ku(0.2, K('#c98157'), q * EL[0] * 1.1, -0.12, 0.1, 0.6, 1, 0.6); }
        const auf = (x, y, d2 = 0) => V(x, y, EL[2] * Math.sqrt(Math.max(0.02, 1 - (x / EL[0] / 1.04) ** 2 - (y / EL[1]) ** 2)) + d2);
        if (bart === 'stoppel') for (let i = 0; i < 34; i++) { const a = 0.25 + ((i % 17) / 16) * 2.64, q = 0.86 - (i > 16 ? 0.13 : 0), v = auf(Math.cos(a) * 1.4 * q, -0.22 - Math.sin(a) * 1.42 * q); ku(0.032, K('#5a3420'), v.x, v.y, v.z); }
        if (bart === 'voll') for (let i = 0; i < 15; i++) { const a = 0.05 + (i / 14) * 3.04, v = auf(Math.cos(a) * 1.28, -0.25 - Math.sin(a) * 1.25, 0.02); ku(0.36, HAAR, v.x, v.y, v.z, 1, 1.05, 0.7); }
        if (bart === 'schnurr') T.schnurr = gr((b) => { b.position.set(0, -0.68, 1.42); for (const q of [-1, 1]) { rohr([V(0, 0, 0.1), V(q * 0.4, 0.02, 0.05), V(q * 0.8, -0.2, -0.16), V(q * 1.05, 0.02, -0.34)], 0.2, HAAR); ku(0.25, HAAR, q * 0.25, 0.02, 0.06, 1.1, 0.85, 0.7); } });
        ku(alt ? 0.32 : 0.24, HAUTD, 0.02, -0.38, 1.42, 0.95, 1.05, 1);
        T.wangen = [-1, 1].map((q) => { const v = auf(q * 0.98 * kopfForm[0], -0.62, -0.05), m = ku(0.28, K('#f0826f'), v.x, v.y, v.z, 1, 0.7, 0.16); m.rotation.y = q * 0.75; return m; });
        T.augen = [-1, 1].map((q) => gr((a) => { a.position.set(q * 0.6, 0.16, 0.92); ku(0.48, WEISS, 0, 0, 0, 0.94, 1.06, 0.9);
          a.userData.pu = gr(() => { ku(0.21, SCHWARZ, 0, 0, 0, 1, 1.1, 0.45); ku(0.065, new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 0.08, 0.09, 0.09).castShadow = false; });
          a.userData.eu = gr(() => { const t = textur(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.lineJoin = 'round'; c.font = '900 230px Inter'; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = '#0b5a2c'; c.strokeText('€', 128, 212); txt(c, '€', 128, 212, 230, '#16a34a', 'Inter'); }); da(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), 0, 0, 0.46).castShadow = false; });
          a.userData.lid = gr(() => { da(new THREE.SphereGeometry(0.53, 32, 16, 0, TAU, 0, Math.PI / 2), HAUT).scale.set(0.96, 1.06, 0.95); }); }));
        T.brauen = [-1, 1].map((q) => gr((b) => { b.position.set(q * 0.6, 0.92, 1.1); rohr([V(-0.38, -0.05, 0), V(0, 0.08, 0.1), V(0.38, -0.05, 0)], alt ? 0.14 : 0.095, HAAR); }));
        const RAND = lippe ? K(lippe) : HAUTD;
        T.lach = gr((m) => { m.position.set(0, -0.86, 1.02); const f = (s2) => { s2.moveTo(-0.7, 0.16); s2.quadraticCurveTo(0, -0.02, 0.7, 0.16); s2.quadraticCurveTo(0.55, -0.62, 0, -0.62); s2.quadraticCurveTo(-0.55, -0.62, -0.7, 0.16); }; form(f, 0.06, TIEF, 0.02); box(1.02, 0.17, 0.12, WEISS, 0, 0.02, 0.13, 0.06); ku(0.3, K('#ef6480'), 0.03, -0.46, 0.12, 1, 0.5, 0.3); const sh = new THREE.Shape(); f(sh); const pts = sh.getSpacedPoints(48).slice(0, -1).map((v) => V(v.x, v.y, 0.12 - Math.abs(v.x) * 0.12)); da(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, lippe ? 0.09 : 0.055, 12, true), RAND); });
        T.zahn = gr((m) => { m.position.set(0, -0.9, 1.06); box(1.15, 0.42, 0.2, WEISS, 0, 0, 0.08, 0.2); for (let i = -2; i < 3; i++) box(0.03, 0.4, 0.05, K('#c9c3d6'), i * 0.21, 0, 0.19, 0.01); box(1.0, 0.03, 0.05, K('#c9c3d6'), 0, 0, 0.19, 0.01); const l = ring(0.5, 0.07, RAND, 0, 0, 0.12); l.scale.set(1.2, 0.48, 1); });
        T.pfeif = gr((m) => { m.position.set(0.12, -0.95, 1.2); ring(0.17, 0.11, RAND); ku(0.13, TIEF, 0, 0, -0.02, 1, 1, 0.4); });
        T.oh = gr((m) => { m.position.set(0, -0.98, 1.08); ku(0.42, TIEF, 0, 0, 0, 0.8, 1, 0.35); const l = ring(0.4, 0.07, RAND, 0, 0, 0.05); l.scale.set(0.85, 1.05, 1); });
        T.strich = gr((m) => { m.position.set(0, -0.95, 1.12); rohr([V(-0.42, 0, -0.06), V(0, 0.04, 0.08), V(0.42, 0, -0.06)], 0.065, TIEF); });
        T.schmoll = gr((m) => { m.position.set(0, -1.0, 1.1); rohr([V(-0.48, -0.16, -0.08), V(-0.2, 0.05, 0.05), V(0.2, 0.05, 0.05), V(0.48, -0.16, -0.08)], 0.075, TIEF); });
        T.tropfen = gr(() => { const m = K('#6fd0ff', { clearcoat: 1, clearcoatRoughness: 0.05, roughness: 0.1 }); ku(0.2, m, 0, 0, 0, 1, 1.1, 0.7); da(new THREE.ConeGeometry(0.165, 0.38, 20), m, 0, 0.24, 0).scale.z = 0.7; });
        if (brille) { const m = K(brille, { roughness: 0.3 }); for (const q of [-1, 1]) { ring(0.56, 0.07, m, q * 0.62, 0.14, 1.42); rohr([V(q * 1.17, 0.2, 1.38), V(q * 1.5, 0.15, 0.7), V(q * 1.55, 0, 0)], 0.06, m); } rohr([V(-0.1, 0.2, 1.42), V(0, 0.27, 1.5), V(0.1, 0.2, 1.42)], 0.06, m); }
        // Haare
        T.haare = gr(() => {
          const kappe = (w2, sx = 1.54, sy = 1.8, sz = 1.4) => da(new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, w2), HAAR, 0, 0.05, -0.06).scale.set(sx * kopfForm[0], sy * kopfForm[1], sz);
          const nacken = () => { const m = da(new THREE.SphereGeometry(1, 40, 24, Math.PI * 1.08, Math.PI * 0.84, 0.9, 1.0), K(haar, { side: THREE.DoubleSide }), 0, 0.05, -0.04); m.scale.set(1.56 * kopfForm[0], 1.8, 1.42); };
          if (art === 'kurz') { kappe(1.08); nacken(); for (let i = 0; i < 6; i++) ku(0.3, HAAR, -0.95 + i * 0.38, 0.98 + 0.12 * Math.cos((i - 2.5) * 0.7), 1.0 - Math.abs(i - 2.5) * 0.12, 1, 0.7, 0.7); }
          if (art === 'kranz') { for (let i = 0; i < 13; i++) { const a = Math.PI * (0.02 - i / 12 * 1.04); ku(0.4, HAAR, Math.cos(a) * 1.5 * kopfForm[0], 0.32, Math.sin(a) * 1.25, 0.8, 1.15, 0.9); } for (let i = 0; i < 3; i++) rohr([V(-1.1, 1.05 - i * 0.05, 0.4 - i * 0.3), V(0, 1.72 - i * 0.02, 0.5 - i * 0.3), V(1.0, 1.15, 0.3 - i * 0.3)], 0.07, HAAR); }
          if (art === 'locken') for (let i = 0; i < 46; i++) { const a = zuf(i) * TAU, h2 = 0.35 + zuf(i + 50) * 1.4, q = Math.sqrt(Math.max(0.03, 1 - (h2 / 1.85) ** 2)), z = Math.sin(a) * 1.3 * q; if (z > 0.55 && h2 < 1.0) continue; ku(0.4 + zuf(i + 9) * 0.14, HAAR, Math.cos(a) * 1.5 * q, h2, z); }
          if (art === 'lang' || art === 'zopf') { kappe(1.12, 1.6, 1.86, 1.46); nacken(); for (let i = 0; i < 6; i++) ku(0.34, HAAR, -0.98 + i * 0.4, 1.0 + 0.14 * Math.cos((i - 2.5) * 0.7), 1.0 - Math.abs(i - 2.5) * 0.12, 1, 0.7, 0.7); T.straehnen = []; for (const q of [-1, 1]) for (let j = 0; j < 3; j++) T.straehnen.push(gr((s2) => { s2.position.set(q * (1.42 + j * 0.06), 0.5, 0.35 - j * 0.5); rohr([V(0, 0, 0), V(q * 0.2, -1, 0.05), V(q * 0.12, -2, 0), V(q * 0.3, -2.7, 0.1)], 0.3, HAAR); ku(0.3, HAAR, q * 0.3, -2.7, 0.1); })); }
          if (art === 'dutt') { kappe(1.12); nacken(); ku(0.7, HAAR, 0, 2.05, -0.2); }
          if (art === 'glatze') for (const q of [-1, 1]) for (let i = 0; i < 4; i++) ku(0.33, HAAR, q * (1.45 - i * 0.05), 0.25 + zuf(i) * 0.2, 0.2 - i * 0.35, 0.8, 1.1, 1);
        }); T.hut = gr(() => {}); }); }, kp);
    // Arme und Beine
    const glied = (m1, m2, saumR) => { const o1 = da(new THREE.BufferGeometry(), m1), u1 = da(new THREE.BufferGeometry(), m2), sa = ku(saumR, m1); return { o: o1, u: u1, sa }; };
    let arme, beine; gr(() => { arme = [-1, 1].map((q) => { const a = glied(ARMM, langarm || pyjama ? ARMM : HAUT, 0.45); a.h = gr((h) => { a.auf = hand(HAUT, -q, false); a.zu = hand(HAUT, -q, true); a.halt = gr(); }); return a; }); }, kp);
    gr(() => { beine = [-1, 1].map((q) => { const b = glied(HOSE, HOSE, 0.5); b.s = gr(() => { ku(0.72, K(schuh), 0, 0, 0.32, 0.92, 0.72, 1.45); box(1.25, 0.24, 2.0, K('#4a3b52'), 0, -0.42, 0.34, 0.12); }); return b; }); }, g);
    let beinKey = '';
    const f = { g, kp, T, hut: T.hut, hand: arme.map((a) => a.halt), kopf: T.kopf,
      stelle(p, t = 0) {
        const { pos = [0, 0, 0], dreh: ry = 0, neig = 0, nick = 0, s = 1, kopf = [0, 0, 0], ky = 0, blick = [0, 0], zu = 0, brauen = 6, braunw = 0.1, mund = 'lach', auf = 1, druck = 0, L = [-2.6, -3.2, 0.6], R = [2.6, -3.2, 0.6], gL = false, gR = false, dL = 3, dR = 3, rL = [0, 0], rR = [0, 0], euro = 0, schweiss = 0, gang = null, sitz = false, rot = 0 } = p;
        g.visible = true; g.position.set(...pos); g.rotation.y = ry; g.scale.setScalar(s); hueft.rotation.set(nick, 0, neig); hueft.position.y = HUEFTE + (gang === null ? 0 : Math.abs(Math.sin(gang)) * 0.35);
        const at = Math.sin(t * 4 + pos[0]) * 0.04; T.rumpf.position.y = at; T.rumpf.scale.set(1 + druck * 0.05, 1 - druck * 0.05, 1);
        T.kopfD.position.y = 0.3 + ky + at; T.kopfD.rotation.set(...kopf); T.kopf.scale.set(1 + druck * 0.12, 1 - druck * 0.14, 1 + druck * 0.1);
        const bl = zu < 0 ? 0 : Math.max(zu, (t + pos[0] * 0.7 + 50) % 2.3 < 0.14 ? 1 : 0);
        T.augen.forEach((a) => { const { pu, eu, lid } = a.userData, x = blick[0] * 0.2, y = blick[1] * 0.2; pu.position.set(x, y, 0.455 - (x * x + y * y) * 0.9); pu.rotation.set(-y * 1.6, x * 1.6, 0); pu.visible = euro < 0.02; eu.visible = !pu.visible; eu.scale.setScalar(Math.max(0.01, euro)); lid.rotation.x = -0.75 + (euro > 0.02 ? 0 : bl) * 2.25; });
        T.brauen.forEach((b, i) => { b.position.y = 0.88 + brauen / 100; b.rotation.z = (i ? -1 : 1) * braunw; }); T.wangen.forEach((w) => { w.visible = rot > 0.05; w.scale.set(0.5 + rot * 0.6, 0.35 + rot * 0.5, 0.3); });
        for (const m of ['lach', 'zahn', 'pfeif', 'oh', 'strich', 'schmoll']) T[m].visible = mund === m; T.lach.scale.set(1, auf, 1); T.oh.scale.set(1, auf, 1); T.pfeif.scale.setScalar(1 + 0.12 * Math.sin(t * 30)); if (T.schnurr) T.schnurr.rotation.z = 0.04 * Math.sin(t * 13);
        T.tropfen.visible = schweiss > 0; T.tropfen.position.set(1.18, 1.0 - schweiss * 0.8, 0.95); T.straehnen?.forEach((x, i) => { x.rotation.z = -kopf[2] * 0.8 + Math.sin(t * 5 + i) * 0.05; });
        [[L, gL, dL, rL], [R, gR, dR, rR]].forEach(([h, gf, dz, [hx, hy]], i) => { const q = i ? 1 : -1, a = arme[i], S = V(q * 1.62, -0.55 + at, 0), [e, w] = gelenk(S, V(...h), 2.15, 2.05, V(q * 0.75, -0.8, -0.35)), saum = e.clone().lerp(w, langarm || pyjama ? 0.8 : 0.14);
          neuGeo(a.o, SCHLAUCH(new THREE.CatmullRomCurve3([S, S.clone().lerp(e, 0.5), e, saum]), 0.45, 16)); a.sa.position.copy(saum); neuGeo(a.u, SCHLAUCH(new THREE.CatmullRomCurve3([e, e.clone().lerp(w, 0.5), w]), 0.31, 12)); a.h.position.copy(w); a.h.rotation.set(hx, hy, -dz); a.auf.visible = !gf; a.zu.visible = gf; });
        const key = sitz ? 'x' : String(gang); beine.forEach((b) => { b.o.visible = b.u.visible = b.sa.visible = b.s.visible = !sitz; });
        if (!sitz && key !== beinKey) { beinKey = key; beine.forEach((b, i) => { const q = i ? 1 : -1, ph = (gang ?? 0) + (i ? Math.PI : 0), hoch = gang === null ? 0 : Math.max(0, Math.sin(ph)) * 1.1, vor = gang === null ? 0 : Math.cos(ph) * 1.3; const S = V(q * 0.85, HUEFTE - 0.6, 0), [e, w] = gelenk(S, V(q * 0.95, 0.75 + hoch, vor), 1.35, 1.35, V(0, 0, 1)); neuGeo(b.o, SCHLAUCH(new THREE.CatmullRomCurve3([S, e]), 0.62, 8)); neuGeo(b.u, SCHLAUCH(new THREE.CatmullRomCurve3([e, w]), 0.52, 8)); b.sa.position.copy(e); b.sa.scale.setScalar(1.16); b.s.position.set(w.x, w.y - 0.2, w.z); b.s.rotation.x = hoch * 0.3; }); }
        return f;
      } };
    figuren.push(f); return f;
  }

  // ---------- Deine Arme: kommen vom unteren Bildrand, Hand am Weltpunkt ----------
  const DUARM = [-1, 1].map((q) => frei((g) => { const u = da(new THREE.BufferGeometry(), LILA), h = da(new THREE.BufferGeometry(), DU), sa = ku(0.62, LILA); const H2 = gr(() => {}); let auf, zu, halt; const alt = G; G = H2; auf = hand(DU, -q, false); zu = hand(DU, -q, true); halt = gr(); G = alt; g.userData = { u, h, sa, H2, auf, zu, halt }; g.visible = false; }));
  // i: 0 links, 1 rechts; ecke: Startpunkt in Bildeinheiten (−1…1), greif, rot: Drehung der Hand gegen die Kamera
  const du = (i, ort, { ecke = [i ? 0.7 : -0.7, -1.25], greif = false, rot = [0, 0, 0], s = 1.25, naeh = 0.72 } = {}) => { const g = DUARM[i], a = g.userData, h = V(...ort), k = h.clone().applyMatrix4(cam.matrixWorldInverse), z = -k.z * naeh, hh = Math.tan((cam.fov * Math.PI) / 360) * z, S = V(ecke[0] * hh * (W / H), ecke[1] * hh, -z).applyMatrix4(cam.matrixWorld);
    const m = S.clone().lerp(h, 0.5).add(V(0, -0.35, 0)), kurve = new THREE.CatmullRomCurve3([S, m, h]), teil = (x, y) => new THREE.CatmullRomCurve3([0, 0.33, 0.66, 1].map((v) => kurve.getPoint(x + (y - x) * v))); neuGeo(a.u, SCHLAUCH(teil(0, 0.68), 0.55 * s, 16)); neuGeo(a.h, SCHLAUCH(teil(0.66, 1), 0.34 * s, 12)); a.sa.position.copy(kurve.getPoint(0.68)); a.sa.scale.setScalar(s * 0.95);
    a.H2.position.copy(h); a.H2.quaternion.copy(cam.quaternion); a.H2.rotateZ(rot[2]); a.H2.rotateX(rot[0]); a.H2.rotateY(rot[1]); a.H2.scale.setScalar(s); a.auf.visible = !greif; a.zu.visible = greif; g.visible = true; return a.halt; };

  // ---------- Dein Handy vor der Kamera ----------
  const schirm = lein(540, 1076), sT = new THREE.CanvasTexture(schirm); sT.colorSpace = THREE.SRGBColorSpace; sT.anisotropy = 8;
  const HANDY = frei((g) => { g.visible = false; box(3, 5.7, 0.36, K('#1c1630', { bumpScale: 1 }), 0, 0, 0, 0.18); da(new THREE.PlaneGeometry(2.7, 5.38), new THREE.MeshBasicMaterial({ map: sT, color: new THREE.Color(1.05, 1.05, 1.05) }), 0, 0, 0.19).castShadow = false;
    g.userData.d = [-1, 1].map((q) => gr((d) => { ku(1, DU, q * 1.5, -2.6, -0.45, 0.62, 1.05, 0.5); rohr([V(q * 1.55, -3.3, -0.5), V(q * 1.8, -4.5, -0.5), V(q * 2.4, -7, -0.4)], 0.55, DU); rohr([V(q * 1.68, -3.75, -0.5), V(q * 2.3, -6.4, -0.4), V(q * 3.4, -10, 0)], 0.9, LILA); ku(0.93, LILA, q * 1.68, -3.75, -0.5, 1, 0.45, 1); d.userData.k = gr((k) => { k.position.set(q * 1.5, -2.4, 0.18); rohr([V(q * 0.12, -0.45, -0.3), V(-q * 0.02, 0.05, 0.12), V(-q * 0.5, 0.4, 0.14)], 0.24, DU); ku(0.24, DU, -q * 0.5, 0.4, 0.14); ku(0.15, K('#c08a68'), -q * 0.56, 0.45, 0.3, 1, 0.8, 0.5); }); })); });
  // mal(g): Bildschirm zeichnen (540 × 1076); x, y in Bildeinheiten; breit: Anteil der Bildbreite; daumen: [x, y] Versatz des rechten Daumens
  const handy = (mal, { x = 0, y = -0.1, breit = 0.55, z = 14, roll = 0.03, kipp = 0, haende = [1, 1], daumen = [0, 0] } = {}) => { const g = schirm.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); mal(g); sT.needsUpdate = true; const hh = Math.tan((cam.fov * Math.PI) / 360) * z, hb = (hh * W) / H; HANDY.position.copy(V(x * hb, y * hh, -z).applyMatrix4(cam.matrixWorld)); HANDY.quaternion.copy(cam.quaternion); HANDY.rotateZ(roll); HANDY.rotateY(kipp); HANDY.scale.setScalar((breit * 2 * hb) / 3); HANDY.userData.d.forEach((h, i) => { h.visible = !!haende[i]; h.userData.k.position.set((i ? 1 : -1) * 1.42 + (i ? daumen[0] : 0), -2.4 + (i ? daumen[1] : 0), 0.24); }); HANDY.visible = true; };

  // ---------- Kamera, Bühne, Bild ----------
  const comp = new EffectComposer(r); comp.setPixelRatio(1); comp.setSize(W, H); const bokeh = new BokehPass(szene, cam, { focus: 27, aperture: 0.0003, maxblur: 0.0055 }); comp.addPass(new RenderPass(szene, cam)); comp.addPass(bokeh); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.16, 0.5, 1.0)); comp.addPass(new OutputPass());
  let fokus = 30, blende = 0.0003; const kam = (ort, ziel2, { roll = 0, fov = 30, f = null, b = 0.0003 } = {}) => { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(...ort); cam.lookAt(...ziel2); cam.rotateZ(roll); cam.updateMatrixWorld(); fokus = f ?? cam.position.distanceTo(V(...ziel2)); blende = b; };
  const buehnen = [], buehne = (f) => { const g = frei(f); g.visible = false; buehnen.push(g); return g; }, dinge = [], ding = (f) => { const g = frei(f); g.visible = false; dinge.push(g); return g; };
  const legen = (d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { szene.add(d); d.visible = true; d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.setScalar(s); return d; };
  const halte = (d, wo, x = 0, y = 0, z = 0.3, rx = 0, ry = 0, rz = 0, s = 1) => { wo.add(d); d.visible = true; d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.setScalar(s); return d; };
  const leer = (t2) => { figuren.forEach((f) => (f.g.visible = false)); [...buehnen, ...dinge, ...DUARM, HANDY].forEach((g) => (g.visible = false)); relief.offset.set(zuf(Math.floor(t2 * 15)) * 0.04, zuf(Math.floor(t2 * 15) + 5) * 0.04); licht(); };
  const bild = () => { vorn.position.copy(cam.position); vorn.target.position.set(0, 5, 0); bokeh.uniforms.focus.value = fokus; bokeh.uniforms.aperture.value = blende; comp.render(); aus.setTransform(1, 0, 0, 1, 0, 0); aus.globalAlpha = 1; aus.filter = 'contrast(1.14) saturate(1.28)'; aus.drawImage(gl, 0, 0); aus.filter = 'none'; };
  // Wischer: v = −1…1, Bild rutscht seitlich mit Bewegungsunschärfe
  const wisch = (v) => { if (Math.abs(v) < 0.02) return; const k = lein(W, H); k.getContext('2d').drawImage(ziel, 0, 0); const n = 18, weit = v * 620; for (let i = 0; i < n; i++) { aus.globalAlpha = 1 / (i + 1); const x = weit * (0.45 + (0.55 * i) / (n - 1)); aus.save(); aus.translate(x, 0); aus.drawImage(k, 0, 0); aus.translate(x > 0 ? 0 : 2 * W, 0); aus.scale(-1, 1); aus.drawImage(k, 0, 0); aus.restore(); } aus.globalAlpha = 1; };
  const rand = (k = 0.4) => { const v = aus.createRadialGradient(540, 900, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(20,0,30,0)'); v.addColorStop(1, `rgba(20,0,30,${k})`); aus.fillStyle = v; aus.fillRect(0, 0, W, H); };
  const gross = (text, y, g, farbe, dt, { x = 540, roll = -0.04, rahmen = '#fff', ab = 0 } = {}) => { const s = clamp(feder(dt, ab, 3.2, 9), 0, 1.4); if (s < 0.02) return; aus.save(); aus.translate(x, y); aus.rotate(roll); aus.scale(s, s); aus.lineJoin = 'round'; aus.font = `400 ${g}px Lucky`; const br = aus.measureText(text).width; { const pass = br * Math.max(1, s) > 940 ? 940 / br / Math.max(1, s) : 1; aus.scale(pass, pass); } aus.textAlign = 'center'; aus.lineWidth = g * 0.15; aus.strokeStyle = rahmen; aus.shadowColor = 'rgba(0,0,0,0.45)'; aus.shadowBlur = 24; aus.shadowOffsetY = 12; aus.strokeText(text, 0, 0); aus.shadowColor = 'transparent'; aus.fillStyle = farbe; aus.fillText(text, 0, 0); aus.restore(); };
  // Untertitel: Zeile = { ab, w: [[Wort, ab], …], hook, einzeln } (einzeln: Wort erscheint erst, wenn es gesagt wird; [Wort, ab, true] beginnt eine neue Zeile)
  const untertitel = (u, t) => { const g = 76, lu = 20; aus.font = `900 ${g}px Inter`; aus.textAlign = 'left'; aus.lineJoin = 'round'; const zl = [[]]; let br = 0; for (const x of u.w) { const b = aus.measureText(x[0]).width + lu; if ((br + b > 960 || x[2] === true) && zl.at(-1).length) { zl.push([]); br = 0; } zl.at(-1).push([x[0], x[1], b]); br += b; }
    if (zl.length === 2 && zl[1].length === 1 && zl[0].length > 2) zl[1].unshift(zl[0].pop());
    zl.forEach((l, zi) => { let x = 540 - (l.reduce((a, b) => a + b[2], 0) - lu) / 2; const y = 280 + zi * 94; l.forEach(([w, ab, b]) => { if (u.einzeln && t < ab) return (x += b); const nx = u.w[u.w.findIndex((o) => o[1] === ab) + 1]?.[1] ?? 99; aus.lineWidth = 18; aus.strokeStyle = '#17101f'; aus.strokeText(w, x, y); aus.fillStyle = t >= ab && t < nx ? '#ffd21f' : t >= ab || u.hook ? '#fff' : '#b9b3c4'; aus.fillText(w, x, y); x += b; }); }); };
  return { THREE, V, K, GLANZ, SCHWARZ, WEISS, DU, LILA, aus, szene, cam, licht, punkt, sonne, kante, da, ku, kap, box, zyl, ring, dreh, gr, frei, rohr, form, textur, txt, schild, hand, figur, du, handy, kam, buehne, ding, legen, halte, leer, bild, wisch, rand, gross, untertitel };
}
