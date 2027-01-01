// Zeichen-Baukasten „Tusche“ (engine-orangekappe): dicke Kontur, Bernstein-Welt, Farbe nur da, wo man hinschauen soll.
// Reines Canvas 2D, alles eine Funktion der Zeit. Wird von video.mjs mit szenen.js zu drei.mjs zusammengesetzt.
const K = '#2b1607', TAU = Math.PI * 2;
let c; // aktueller Zeichenkontext
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ab = (t, a, d = 0.3) => cl((t - a) / d); // 0 → 1 ab Zeitpunkt a
const weich = (t, a, d = 0.3) => { const k = ab(t, a, d); return k * k * (3 - 2 * k); };
const feder = (t, a, d = 0.5) => { const k = ab(t, a, d); return k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-10 * k) * Math.sin(((k * 10 - 0.75) * TAU) / 3) + 1; };
const puls = (t, a, d = 0.35) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * Math.PI));
const zuf = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const pfade = new Map();
const P = (d) => { if (d instanceof Path2D) return d; let p = pfade.get(d); if (!p) pfade.set(d, (p = new Path2D(d))); return p; };
const RR = (x, y, w, h, r = 12) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const EL = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
const POLY = (...pkt) => { const p = new Path2D(); pkt.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };

function g(x, y, s, r, fn, sx = 1, sy = 1) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s * sx, s * sy); fn(); c.restore(); }
// Fläche mit Kontur und hartem Schatten auf der rechten unteren Seite
function form(d, farbe, { w = 9, sch = [-16, -12], sa = 0.2, linie = K, glanz = 0 } = {}) {
  const p = P(d); c.fillStyle = farbe; c.fill(p);
  if (sa) {
    c.save(); c.clip(p); const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix().translate(...sch)); c.fillStyle = `rgba(92,38,0,${sa})`; c.fill(q, 'evenodd');
    if (glanz) { const h = new Path2D(); h.rect(-4000, -4000, 8000, 8000); h.addPath(p, new DOMMatrix().translate(-sch[0] * 0.7, -sch[1] * 0.7)); c.fillStyle = `rgba(255,250,225,${glanz})`; c.fill(h, 'evenodd'); }
    c.restore();
  }
  if (w) strich(p, linie, w);
}
function strich(d, farbe = K, w = 8) { c.strokeStyle = farbe; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(P(d)); }
const flaeche = (d, farbe, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = farbe; c.fill(P(d)); c.restore(); };
function wort(t, x, y, gr, farbe = K, { font = 'Anton', rand = 0, randF = K, aus = 'center', max } = {}) {
  c.font = `${font === 'Inter' ? 900 : 400} ${gr}px '${font}', 'DejaVu Sans', sans-serif`; c.textAlign = aus; c.textBaseline = 'middle';
  if (rand) { c.strokeStyle = randF; c.lineWidth = rand; c.lineJoin = 'round'; c.strokeText(t, x, y, max); }
  c.fillStyle = farbe; c.fillText(t, x, y, max);
}
const verlauf = (x0, y0, x1, y1, ...st) => { const v = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => v.addColorStop(i / (st.length - 1), f)); return v; };
function licht(x, y, r, farbe, a = 0.5, art = 'screen', ry = r) { c.save(); c.globalCompositeOperation = art; c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / r); const v = c.createRadialGradient(0, 0, 0, 0, 0, r); v.addColorStop(0, farbe); v.addColorStop(1, farbe.length === 7 ? farbe + '00' : 'transparent'); c.fillStyle = v; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
// runde Glieder: erst alle Konturen, dann alle Füllungen, damit innen keine Linien stehen
function wuerste(liste, farbe, lw = 9) {
  c.lineCap = c.lineJoin = 'round';
  const zug = (l, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(l[0], l[1]); if (l[4] != null) c.quadraticCurveTo(l[4], l[5], l[2], l[3]); else c.lineTo(l[2] + 0.01, l[3]); c.stroke(); };
  for (const l of liste) zug(l, l.w + lw * 2, K);
  for (const l of liste) zug(l, l.w, farbe);
}
const W = (w, ...l) => Object.assign(l, { w });

// ---------- Hände ----------
// Zeigt entlang +x, Daumen oben (−y). typ: faust, offen, zeig, daumen, flach, stift
function hand(x, y, rot, typ, farbe, s = 1, flip = 1) {
  g(x, y, s, rot, () => {
    if (typ === 'offen') wuerste([W(56, 0, 0, 14, 0), W(21, 26, -18, 62, -34), W(21, 30, -4, 74, -8), W(21, 30, 10, 70, 18), W(21, 22, 22, 56, 42), W(23, 4, -20, 22, -56)], farbe);
    else if (typ === 'flach') { wuerste([W(44, -6, 0, 40, 4), W(24, 30, -4, 88, -4)], farbe); strich('M28 8 H84', K, 5); wuerste([W(22, 6, -14, 34, -34)], farbe); }
    else if (typ === 'zeig') { wuerste([W(60, 0, 0, 12, 0), W(24, 20, -14, 84, -16)], farbe); strich('M16 4 H36 M14 18 H34', K, 5); }
    else if (typ === 'daumen') { wuerste([W(58, 0, 4, 16, 4), W(26, 2, -10, 4, -62)], farbe); strich('M20 -6 H42 M20 8 H44 M18 22 H40', K, 5); }
    else { wuerste([W(60, 0, 0, 14, 0)], farbe); strich('M20 -12 H42 M22 3 H45 M20 18 H40', K, 5); wuerste([W(20, -4, -16, 20, -22)], farbe, 7); }
  }, 1, flip);
}

// ---------- Figuren ----------
const LEUTE = {
  kumpel: { haut: '#f8d9ac', shirt: '#fff4da', hose: '#3c5a73', haar: '#7a421c', schuh: '#fff4da' },
  papa: { haut: '#efbd8b', shirt: '#9c3f22', hose: '#5a4326', haar: '#d8cdb2', schuh: '#6d3a1c', lang: 1, brille: 1, bart: 1 },
  amt: { haut: '#e6cda3', shirt: '#6b6a5c', hose: '#56554a', haar: '#2f2316', schuh: '#2b1607', lang: 1, rund: 1, schlips: '#8d2416' },
  kundin: { haut: '#e9b384', shirt: '#6f8f3c', hose: '#4b3a63', haar: '#a33d17', schuh: '#fff4da' },
  chef: { haut: '#b87a4a', shirt: '#2f4f86', hose: '#2a2f4c', haar: '#2a180d', schuh: '#fff4da' },
  reich: { haut: '#f4cfa4', shirt: '#3a2b52', hose: '#2a2f4c', haar: '#e7b84c', schuh: '#2b1607', lang: 1, zylinder: 1, schlips: '#e7b84c' },
};
['#e7a33a/#3a2414', '#c65a2c/#7a421c', '#4f8f86/#e3c07a', '#8a5aa8/#2a180d', '#d9c26a/#a33d17'].forEach((f, i) => { const [s, h] = f.split('/'); LEUTE[`gast${i}`] = { haut: ['#f4cfa4', '#9a6038', '#e9b384', '#c98a58', '#f8d9ac'][i], shirt: s, hose: '#3c3a52', haar: h, schuh: '#fff4da', bob: i % 2 }; });
const KOPF = 'M-150 -640 C-152 -752 -92 -800 0 -800 C92 -800 152 -752 150 -640 C148 -528 92 -482 0 -482 C-92 -482 -148 -528 -150 -640 Z';
const HAAR = {
  kumpel: 'M-156 -650 C-178 -780 -98 -852 -6 -838 C44 -876 128 -832 124 -796 C172 -776 168 -700 152 -646 C140 -690 118 -716 84 -724 C52 -706 6 -702 -30 -724 C-54 -696 -98 -688 -122 -640 C-132 -628 -152 -630 -156 -650 Z',
  amt: 'M-154 -640 C-168 -770 -96 -826 4 -824 C104 -826 166 -770 154 -640 C146 -690 134 -722 112 -738 C40 -728 -50 -736 -84 -768 C-92 -736 -132 -716 -154 -640 Z',
  kurz: 'M-154 -650 C-170 -780 -90 -838 4 -836 C100 -838 170 -780 154 -650 C142 -700 120 -728 86 -734 C30 -718 -40 -718 -86 -734 C-122 -726 -142 -700 -154 -650 Z',
};
// o: x,y (Füße), s, dreh (−1..1), blick [x,y], mund, brauen, arme [[x,y,handtyp,winkel?,biegung?],…], halte() vor den Armen, drueber() nach den Händen, kopf: Neigung
function figur(name, o) {
  const f = LEUTE[name], t = o.t ?? 0, d = (o.dreh ?? 0) * 34, atem = Math.sin(t * 3 + (o.takt ?? 0)) * 5, B = o.blick ?? [0, 0];
  g(o.x, o.y, o.s ?? 1, o.rot ?? 0, () => {
    if (!o.ohneBeine) {
      const bein = (s, l = 0) => { wuerste([W(62, s * 50, -210, s * 56 + l, -44)], f.hose); form(`M${s * 56 + l - 52} 4 C${s * 56 + l - 58} -52 ${s * 56 + l - 20} -62 ${s * 56 + l + 6} -58 C${s * 56 + l + 48} -50 ${s * 56 + l + 78} -30 ${s * 56 + l + 74} 4 Z`, f.schuh, { sch: [-8, -8] }); strich(`M${s * 56 + l - 50} -8 H${s * 56 + l + 72}`, K, 5); };
      const gang = o.geht ? Math.sin(t * 11) * 46 : 0; bein(-1, gang); bein(1, -gang);
      form('M-108 -250 H108 L114 -120 H12 L0 -178 L-12 -120 H-114 Z', f.hose);
    }
    g(0, atem, 1, 0, () => {
      form('M-112 -428 C-96 -470 -44 -484 0 -484 C44 -484 96 -470 112 -428 L122 -226 C60 -206 -60 -206 -122 -226 Z', f.shirt);
      if (f.schlips) { form('M-46 -482 L0 -392 L46 -482 Z', '#fff4da', { sa: 0, w: 6 }); form('M-14 -462 H14 L20 -330 L0 -300 L-20 -330 Z', f.schlips, { w: 6, sch: [-8, -6] }); strich('M0 -300 V-214', K, 5); } else if (name === 'papa') { form('M-34 -482 L0 -410 L34 -482 Z', '#fff4da', { sa: 0, w: 6 }); strich('M0 -410 V-214', K, 6); for (const y of [-370, -310, -250]) flaeche(EL(14, y, 8), K); } else strich('M-42 -474 C-26 -446 26 -446 42 -474', K, 6);
      o.hinten?.();
      // Kopf
      const nick = (o.kopf ?? 0) + Math.sin(t * 1.9 + (o.takt ?? 0)) * 0.014;
      const arme = (nurHand) => (o.arme ?? [[-150, -215, 'faust'], [150, -215, 'faust']]).forEach((a, i) => {
        if (!a) return; const s = i ? 1 : -1, sx = s * 98, sy = -420, [hx, hy, typ = 'faust', wi, bieg = 0.28] = a, mx = (sx + hx) / 2, my = (sy + hy) / 2, L = Math.hypot(hx - sx, hy - sy), ex = mx + s * L * bieg * Math.sign(hy - sy || 1) * ((hy - sy) / (L || 1)) + (hy < sy ? s * L * bieg : 0), ey = my + L * bieg * 0.7;
        if (!nurHand) {
          wuerste([W(48, sx, sy, hx, hy, ex, ey)], f.lang ? f.shirt : f.haut);
          if (!f.lang) { const k = 0.44, q = [mix(sx, ex, k), mix(sy, ey, k)]; const r = [mix(ex, hx, k), mix(ey, hy, k)]; wuerste([W(64, sx, sy, mix(q[0], r[0], k), mix(q[1], r[1], k), q[0], q[1])], f.shirt); }
        } else { const w0 = wi ?? Math.atan2(hy - ey, hx - ex); if (f.lang) wuerste([W(40, hx - Math.cos(w0) * 26, hy - Math.sin(w0) * 26, hx, hy)], '#fff4da', 7); hand(hx, hy, w0, typ, f.haut, 1.04, Math.cos(w0) < 0 ? -1 : 1); }
      });
      if (o.armeHinten) arme(false);
      g(0, -484, 1, nick, () => g(0, 484, 1, 0, () => kopf(name, f, d, B, t, o)));
      if (!o.armeHinten) arme(false);
      o.halte?.(); arme(true); o.drueber?.();
    });
  }, o.flip ? -1 : 1);
}
function kopf(name, f, d, B, t, o) {
  if (f.bob || name === 'kundin') form('M-172 -470 C-206 -640 -180 -846 0 -846 C180 -846 206 -640 172 -470 C120 -444 -120 -444 -172 -470 Z', f.haar);
  for (const s of [-1, 1]) form(EL(s * 150 - d * 0.5, -634, 30, 38), f.haut, { sch: [-8, -6] });
  form(KOPF, f.haut, { sch: [-26, -16], sa: 0.17 });
  // Gesicht, verschoben mit der Kopfdrehung
  const m = o.mund ?? 'laecheln', br = o.brauen ?? 'normal', zu = o.zu || (!o.gross && Math.sin(t * 1.3 + (o.takt ?? 0) * 7) > 0.992 ? 1 : 0), gross = o.gross ?? 1;
  g(d, 0, 1, 0, () => {
    if (o.rot2) for (const s of [-1, 1]) flaeche(EL(s * 92, -572, 30, 20), '#e0562b', 0.45);
    for (const s of [-1, 1]) {
      const x = s * 56, y = -640;
      if (zu) strich(m === 'lachen' || o.freut ? `M${x - 24} ${y + 8} Q${x} ${y - 26} ${x + 24} ${y + 8}` : `M${x - 22} ${y - 2} Q${x} ${y + 16} ${x + 22} ${y - 2}`, K, 10);
      else { flaeche(EL(x + B[0] * 12, y + B[1] * 12, 19 * gross, 29 * gross), K); flaeche(EL(x + B[0] * 12 - 6, y + B[1] * 12 - 11, 6 * gross), '#fff8e4'); }
      const by = { normal: [-696, -696], hoch: [-722, -716], boese: [-704, -680], besorgt: [-690, -714] }[br], schief = br === 'schief' ? (s < 0 ? [-724, -716] : [-690, -688]) : by;
      if (!f.brille || br !== 'normal') strich(`M${x + s * 30} ${schief[0]} Q${x} ${Math.min(...schief) - 12} ${x - s * 28} ${schief[1]}`, f.haar === '#d8cdb2' ? '#a89b7c' : K, 12);
    }
    if (f.brille || f.rund) { for (const s of [-1, 1]) { const q = f.rund ? EL(s * 58, -638, 46) : RR(s * 58 - 48, -680, 96, 76, 26); flaeche(q, '#fff8e4', 0.22); strich(q, K, 8); } strich('M-12 -642 Q0 -652 12 -642', K, 8); }
    strich('M-4 -606 q16 14 -6 22', K, 7);
    const zahn = (p) => { form(p, '#7a1f14', { w: 8, sa: 0 }); };
    if (f.bart) { form('M-96 -572 C-70 -612 -24 -604 0 -584 C24 -604 70 -612 96 -572 C70 -546 30 -552 0 -560 C-30 -552 -70 -546 -96 -572 Z', f.haar, { w: 8, sch: [-6, -8] }); if (m === 'lachen') { zahn('M-50 -552 Q0 -562 50 -552 Q44 -498 0 -498 Q-44 -498 -50 -552 Z'); flaeche('M-38 -550 Q0 -556 38 -550 L36 -538 Q0 -544 -36 -538 Z', '#fff8e4'); } else if (m === 'flach') strich('M-22 -532 H22', K, 8); else if (m === 'oh') zahn(EL(0, -524, 16, 20)); else strich('M-26 -536 Q0 -518 26 -536', K, 8); return; }
    if (m === 'lachen') { zahn('M-58 -568 Q0 -580 58 -568 Q52 -500 0 -500 Q-52 -500 -58 -568 Z'); flaeche('M-46 -565 Q0 -574 46 -565 L44 -550 Q0 -558 -44 -550 Z', '#fff8e4'); flaeche('M-28 -514 Q0 -536 28 -514 Q0 -502 -28 -514 Z', '#e0664a'); } else if (m === 'flach') strich('M-28 -546 H28', K, 9); else if (m === 'oh') zahn(EL(0, -540, 20, 26)); else if (m === 'schief') strich('M-30 -538 Q6 -536 34 -560', K, 9); else if (m === 'zu') strich('M-24 -540 Q0 -554 24 -540', K, 9); else strich('M-40 -556 Q0 -520 40 -556', K, 9);
  });
  if (name === 'papa') { form('M-158 -610 C-186 -676 -166 -728 -128 -742 C-122 -700 -126 -660 -132 -610 C-140 -596 -152 -598 -158 -610 Z', f.haar, { w: 8 }); form('M158 -610 C186 -676 166 -728 128 -742 C122 -700 126 -660 132 -610 C140 -596 152 -598 158 -610 Z', f.haar, { w: 8 }); strich('M-26 -798 q-6 -34 16 -46 M12 -799 q2 -28 26 -32', '#a89b7c', 8); } else form(name === 'kundin' || f.bob ? 'M-158 -634 C-176 -780 -92 -832 0 -832 C100 -832 176 -776 158 -634 C140 -710 104 -742 62 -748 C10 -706 -100 -700 -158 -634 Z' : HAAR[name] ?? HAAR.kurz, f.haar, { sch: [-10, -14], sa: 0.28 });
  if (name === 'kumpel') strich('M-70 -806 q40 -18 78 2 M44 -808 q34 -2 46 26', '#a9652f', 8);
  if (f.zylinder) { form('M-104 -808 L-96 -1000 H96 L104 -808 Z', '#2a2036'); form('M-104 -850 L-102 -812 H102 L104 -850 Z', '#8d2416', { w: 7 }); form('M-176 -806 Q0 -842 176 -806 Q176 -776 0 -782 Q-176 -776 -176 -806 Z', '#2a2036'); }
  o.hut?.();
}
const COWBOY = () => { form('M-104 -770 C-118 -900 -84 -930 -46 -922 C-20 -904 20 -904 46 -922 C84 -930 118 -900 104 -770 Z', '#a9652f'); form('M-106 -806 Q0 -784 106 -806 L108 -772 Q0 -750 -108 -772 Z', '#5a2c10', { w: 7 }); form('M-250 -824 C-210 -760 -110 -770 0 -758 C110 -770 210 -760 250 -824 C244 -726 130 -712 0 -712 C-130 -712 -244 -726 -250 -824 Z', '#b9743a'); };
const MAPPE = (x = 0, y = 0, s = 1, r = 0, t2 = 'FINANZAMT') => g(x, y, s, r, () => { form(RR(-120, -84, 240, 168, 10), '#8f9a6a'); form(RR(-96, -54, 192, 66, 6), '#fff4da', { w: 6, sa: 0 }); wort(t2, 0, -18, 40, K, { max: 176 }); strich('M-96 44 H40', K, 5); });

// ---------- Deine Hände (lila Ärmel), von unten ins Bild ----------
const DU = '#a3623a', AERMEL = '#7b4fd6';
function du(x, y, rot, typ, { von = [x, 2100], s = 1.9, flip = 1, biege = 0 } = {}) {
  const bx = x - Math.cos(rot) * 92 * s, by = y - Math.sin(rot) * 92 * s, mx = (bx + von[0]) / 2 + biege, my = (by + von[1]) / 2;
  wuerste([W(46 * s, x - Math.cos(rot) * 6, y - Math.sin(rot) * 6, bx, by)], DU, 11);
  wuerste([W(84 * s, bx, by, von[0], von[1], mx, my)], AERMEL, 12);
  c.save(); c.globalAlpha = 0.22; c.strokeStyle = '#2a0c5c'; c.lineWidth = 24 * s; c.beginPath(); c.moveTo(bx + 20 * s, by + 14); c.quadraticCurveTo(mx + 24 * s, my, von[0] + 24 * s, von[1]); c.stroke(); c.restore();
  hand(x, y, rot, typ, DU, s, flip);
}
// Finger um eine Kante: liegen vorn auf dem Ding. seite: 1 = greift von links nach rechts
function duGreift(x, y, seite, { s = 1.7, von } = {}) {
  const v = von ?? [x - seite * 250, 2100];
  wuerste([W(86 * s, x - seite * 92 * s, y + 70 * s, v[0], v[1], x - seite * 130 * s, y + 420)], AERMEL, 12);
  wuerste([W(60 * s, x - seite * 44 * s, y + 8 * s, x - seite * 78 * s, y + 46 * s)], DU, 11);
  for (let i = 0; i < 4; i++) wuerste([W(23 * s, x - seite * 34 * s, y + (i * 27 - 34) * s, x + seite * (i === 3 ? 22 : 34 - Math.abs(i - 1) * 5) * s, y + (i * 27 - 36) * s)], DU, 8);
  wuerste([W(25 * s, x - seite * 30 * s, y - 40 * s, x + seite * 16 * s, y - 66 * s)], DU, 9);
}

// ---------- Dinge ----------
const TUERKIS = '#12b3a4', TUERKISD = '#0c8a80', PAPPE = '#c98d4e';
// Schachtel schräg von vorn, Ursprung unten Mitte. auf: 0 zu, 1 Deckel ab; bunt: türkis mit Schleife
function schachtel(x, y, s, { auf = 0, bunt = true, schleife = bunt, rot = 0, innen = () => {}, leuchtet = 0, ohneDeckel = false, schatten = true } = {}) {
  const f = bunt ? TUERKIS : PAPPE, fd = bunt ? TUERKISD : '#a8703a', bd = '#fff1c9';
  g(x, y, s, rot, () => {
    if (schatten) flaeche(EL(30, 4, 220, 24), '#3a1c05', 0.28);
    form(POLY([150, -200], [214, -252], [214, -46], [150, 0]), fd, { sa: 0 });
    form(POLY([-150, -200], [150, -200], [214, -252], [-86, -252]), '#4a2a12', { sa: 0 });
    c.save(); c.clip(POLY([-150, -200], [150, -200], [214, -252], [-86, -252])); flaeche(POLY([-86, -252], [214, -252], [214, -236], [-80, -236]), '#2b1607', 0.6); if (leuchtet) licht(30, -220, 220, '#ffe9a0', leuchtet, 'screen', 60); c.restore();
    innen();
    form(RR(-150, -200, 300, 200, 4), f, { glanz: 0.18 });
    if (!bunt) { strich('M-120 -30 h54 M-120 -46 h34', '#7a4a20', 6); }
    if (schleife) { form(RR(-26, -200, 52, 200, 0), bd, { w: 7, sa: 0.1 }); }
    if (!ohneDeckel) g(-90 * auf, -46 - auf * 250 + 0, 1, -auf * 0.5, () => {
      form(POLY([162, -206], [228, -260], [228, -200], [162, -146]), fd, { sa: 0 });
      form(POLY([-162, -206], [162, -206], [228, -260], [-96, -260]), bunt ? '#2fcdbb' : '#dba363', { sa: 0 });
      if (schleife) form(POLY([-28, -206], [28, -206], [94, -260], [38, -260]), bd, { w: 6, sa: 0 });
      form(RR(-162, -206, 324, 60, 4), f, { glanz: 0.18, sch: [-10, -10] });
      if (schleife) { form(RR(-28, -206, 56, 60, 0), bd, { w: 7, sa: 0 }); schleifeD(32, -236, 1); }
    });
  });
}
function haube(x, y, s, r, sy = -60) { g(x, y, s, r, () => { form(POLY([162, -30], [228, -84], [228, -24], [162, 30]), TUERKISD, { sa: 0 }); form(POLY([-162, -30], [162, -30], [228, -84], [-96, -84]), '#2fcdbb', { sa: 0 }); form(RR(-162, -30, 324, 60, 4), TUERKIS, { glanz: 0.18 }); form(RR(-28, -30, 56, 60, 0), '#fff1c9', { w: 7, sa: 0 }); schleifeD(32, sy, 1); }); }
function schleifeD(x, y, s, r = 0) { g(x, y, s, r, () => { form('M-10 4 C-30 40 -60 60 -74 92 L-40 88 L-26 116 C-10 80 4 40 6 8 Z', '#ffe7ad', { w: 7, sch: [-6, -6] }); form('M10 4 C30 36 60 52 78 80 L44 82 L34 110 C14 76 -2 40 -4 8 Z', '#ffe7ad', { w: 7, sch: [-6, -6] }); for (const q of [-1, 1]) { form(`M0 0 C${q * 26} -66 ${q * 104} -72 ${q * 104} -18 C${q * 104} 36 ${q * 36} 34 0 0 Z`, '#fff1c9', { w: 8, sch: [-10, -8] }); strich(`M${q * 14} -4 C${q * 36} -24 ${q * 56} -28 ${q * 72} -24`, K, 5); } form(RR(-20, -22, 40, 42, 12), '#fff1c9', { w: 8, sch: [-6, -6] }); }); }
// Deckel von oben, Mitte im Ursprung. zeigen: 0..4 Wörter (Bruchteile = halb geschrieben)
const WOERTER4 = [['Du', -160, -52], ['wolltest', 70, -52], ['ja', -160, 82], ['nichts.', 40, 82]], BREIT = [96, 285, 72, 240];
function deckel(x, y, s, rot, { zeigen = 4, linien = 0, balken = 0, schleife = true, t = 0 } = {}) {
  g(x, y, s, rot, () => {
    flaeche(RR(-238, -214, 500, 480, 10), '#3a1c05', 0.25);
    form(RR(-250, -230, 500, 460, 10), TUERKIS, { glanz: 0.2, w: 11 }); strich(RR(-226, -206, 452, 412, 6), 'rgba(255,255,255,.28)', 5);
    WOERTER4.forEach(([w, wx, wy], i) => {
      const k = cl(zeigen - i), b = BREIT[i];
      if (linien > i) strich(`M${wx - b / 2} ${wy + 52} H${wx - b / 2 + b * cl(linien - i)}`, '#fff8e4', 9);
      if (k > 0) { c.save(); c.beginPath(); c.rect(wx - b / 2 - 20, wy - 90, (b + 40) * k, 190); c.clip(); wort(w, wx, wy, 106, '#fff8e4', { font: 'Patrick Hand' }); c.restore(); }
      if (balken) form(RR(wx - b / 2, wy - 42, b, 84, 8), K, { w: 0, sa: 0 });
    });
    if (schleife) { c.save(); c.clip(RR(-250, -230, 500, 460, 10)); form(POLY([120, -240], [180, -240], [260, -160], [260, -100]), '#fff1c9', { w: 7, sa: 0 }); c.restore(); schleifeD(206, -186, 0.8, 0.7); }
  });
}
function preis(x, y, s, t2, { rot = 0, farbe = '#fff4da', schrift = K, faden = true } = {}) { g(x, y, s, rot, () => { if (faden) strich('M-88 0 C-120 -30 -110 -70 -140 -96', K, 6); form('M-128 0 L-84 -54 H128 Q140 -54 140 -42 V42 Q140 54 128 54 H-84 Z', farbe, { sch: [-8, -8] }); flaeche(EL(-88, 0, 10), K); wort(t2, 32, 4, 74, schrift, { max: 190 }); }); }
function muenze(x, y, s, t2, dreh = 1) { g(x, y, s, 0, () => { form(EL(0, 0, 74), '#f3b72e', { glanz: 0.3 }); strich(EL(0, 0, 56), '#a8690c', 5); wort(t2, 0, 4, 64, '#5a2c08', { max: 100 }); }, Math.max(0.08, Math.abs(dreh)), 1); }
function schein(x, y, s, rot, t2, farbe = '#d9593a') { g(x, y, s, rot, () => { form(RR(-130, -70, 260, 140, 8), farbe, { glanz: 0.15 }); strich(RR(-114, -54, 228, 108, 4), 'rgba(255,248,228,.75)', 5); flaeche(EL(0, 0, 56, 50), '#fff4da', 0.9); wort(t2, 0, 4, 66, K, { max: 104 }); }); }
function poster(x, y, b, h, zeilen, { rot = 0, farbe = '#f4d68f', schrift = K, gr = 64 } = {}) { g(x, y, 1, rot, () => { flaeche(RR(-b / 2 + 10, -h / 2 + 12, b, h, 4), '#3a1c05', 0.25); form(RR(-b / 2, -h / 2, b, h, 4), farbe, { sa: 0.1 }); for (const q of [-1, 1]) flaeche(EL(q * (b / 2 - 16), -h / 2 + 16, 6), K); zeilen.forEach((z, i) => wort(z, 0, (i - (zeilen.length - 1) / 2) * gr * 1.2 + 4, gr, schrift, { max: b - 36 })); }); }
function blase(x, y, b, h, zeilen, zu, { gr = 84, font = 'Patrick Hand', farbe = '#fffaf0' } = {}) { form(`M${x - b / 2 + 50} ${y - h / 2} H${x + b / 2 - 50} Q${x + b / 2} ${y - h / 2} ${x + b / 2} ${y - h / 2 + 50} V${y + h / 2 - 50} Q${x + b / 2} ${y + h / 2} ${x + b / 2 - 50} ${y + h / 2} H${zu[0] > x ? x + b * 0.3 : x - b * 0.12} L${zu[0]} ${zu[1]} L${zu[0] > x ? x + b * 0.1 : x - b * 0.32} ${y + h / 2} H${x - b / 2 + 50} Q${x - b / 2} ${y + h / 2} ${x - b / 2} ${y + h / 2 - 50} V${y - h / 2 + 50} Q${x - b / 2} ${y - h / 2} ${x - b / 2 + 50} ${y - h / 2} Z`, farbe, { sa: 0.08 }); zeilen.forEach((z, i) => wort(z, x, y + (i - (zeilen.length - 1) / 2) * gr * 1.05 + 6, gr, K, { font, max: b - 60 })); }
const SOCKEN = ['#c9462a', '#3f6f8f', '#7d8f3a', '#8a5aa8', '#e7a33a', '#5a5a5a'];
function socke(x, y, s, rot, i) { const f = SOCKEN[i % 6]; g(x, y, s, rot, () => { const p = 'M-34 -90 H34 V20 C40 44 92 44 96 76 C98 106 60 108 20 104 C-20 102 -38 80 -36 40 Z'; form(p, f, { sch: [-9, -8] }); c.save(); c.clip(P(p)); if (i % 3 === 0) for (let k = 0; k < 4; k++) flaeche(RR(-60, -44 + k * 34, 200, 14, 0), '#fff4da', 0.8); else if (i % 3 === 1) for (let k = 0; k < 9; k++) flaeche(EL(-18 + (k % 3) * 24, -36 + Math.floor(k / 3) * 34, 7), '#fff4da', 0.85); else strich('M-40 -30 l20 20 l20 -20 l20 20 l20 -20', '#fff4da', 8); c.restore(); form(RR(-40, -104, 80, 30, 8), '#fff4da', { w: 8, sa: 0.1 }); }); }
function motte(x, y, t, s = 1) { const f = Math.abs(Math.sin(t * 26)); g(x, y, s, Math.sin(t * 5) * 0.3, () => { for (const q of [-1, 1]) g(0, 0, 1, 0, () => { form('M4 0 C20 -54 74 -50 70 -14 C66 18 24 20 4 4 Z', '#f4dfae', { w: 7, sch: [-5, -5] }); flaeche(EL(46, -18, 8), '#a9652f'); }, q * (0.35 + f * 0.65), 1); form(EL(0, 2, 10, 26), '#8a5a2c', { w: 7, sa: 0 }); strich('M-4 -22 q-10 -18 -20 -20 M4 -22 q10 -18 20 -20', K, 5); }); }
function pflanze(x, y, s, t = 0) { g(x, y, s, 0, () => { for (const [r, l] of [[-0.95, 210], [-0.5, 270], [-0.12, 300], [0.3, 280], [0.75, 230]]) g(0, -120, 1, r + Math.sin(t * 1.4 + r * 5) * 0.02, () => { form(`M0 0 C-46 ${-l * 0.4} -34 ${-l * 0.8} 0 ${-l} C34 ${-l * 0.8} 46 ${-l * 0.4} 0 0 Z`, r > 0 ? '#5f7a2a' : '#748f35', { w: 8 }); strich(`M0 -14 V${-l * 0.8}`, '#3d4f18', 5); }); form('M-90 -130 H90 L70 0 H-70 Z', '#b5502a'); form(RR(-102, -152, 204, 42, 8), '#c9633a'); }); }
function lampe(x, y, s, an = 1) { g(x, y, s, 0, () => { strich('M0 0 V-620', K, 24); strich('M0 0 V-620', '#8a5a2c', 10); form(EL(0, 0, 90, 20), '#6b3a14'); form('M-70 -780 H70 L120 -600 H-120 Z', '#ffdf8f', { sa: 0.1 }); }); if (an) licht(x, y - 690 * s, 620 * s, '#ffcf6a', 0.42); }

// ---------- Räume ----------
function wand(oben, unten, y = 1180, boden = ['#8f5217', '#5f330c'], muster) {
  c.fillStyle = verlauf(0, -200, 0, y, oben, unten); c.fillRect(-400, -400, 1900, y + 400);
  if (muster) { c.save(); c.globalAlpha = 0.16; for (let i = -3; i < 15; i++) { c.fillStyle = muster; c.fillRect(i * 110, -400, 46, y + 400); } c.restore(); }
  c.fillStyle = verlauf(0, y, 0, 2000, ...boden); c.fillRect(-400, y, 1900, 1400);
  c.save(); c.globalAlpha = 0.45; for (let i = -7; i <= 7; i++) strich(`M${540 + i * 130} ${y} L${540 + i * 420} 2100`, K, 5); c.restore();
  flaeche(RR(-400, y - 34, 1900, 38, 0), '#6b3a14'); strich(`M-400 ${y - 34} H1500 M-400 ${y + 4} H1500`, K, 8);
}
function fenster(x, y, b, h, { himmel = ['#ffe9a8', '#f2a93c'], drin = () => {} } = {}) {
  form(RR(x - b / 2 - 26, y - h / 2 - 26, b + 52, h + 52, 6), '#7a431a');
  c.save(); c.clip(RR(x - b / 2, y - h / 2, b, h, 2)); c.fillStyle = verlauf(0, y - h / 2, 0, y + h / 2, ...himmel); c.fillRect(x - b / 2, y - h / 2, b, h); flaeche(EL(x - b * 0.2, y + h * 0.56, b * 0.5, h * 0.24), '#c07a22'); flaeche(EL(x + b * 0.34, y + h * 0.58, b * 0.5, h * 0.3), '#a8641a'); drin(); c.restore();
  strich(RR(x - b / 2, y - h / 2, b, h, 2), K, 9); strich(`M${x} ${y - h / 2} V${y + h / 2} M${x - b / 2} ${y - h * 0.08} H${x + b / 2}`, K, 24); strich(`M${x} ${y - h / 2} V${y + h / 2} M${x - b / 2} ${y - h * 0.08} H${x + b / 2}`, '#7a431a', 11);
  form(RR(x - b / 2 - 44, y + h / 2 + 18, b + 88, 34, 6), '#8f5220');
}
function tisch(y, farbe = '#a4601f', h = 900) { form(`M-300 ${y} H1380 V${y + 46} H-300 Z`, farbe, { sa: 0, w: 10 }); c.fillStyle = verlauf(0, y + 46, 0, y + h, '#7a4214', '#4a250a'); c.fillRect(-300, y + 46, 1680, h); strich(`M-300 ${y + 46} H1380`, K, 9); c.save(); c.globalAlpha = 0.35; strich(`M-300 ${y + 150} Q300 ${y + 128} 620 ${y + 156} T1400 ${y + 140} M-300 ${y + 270} Q200 ${y + 300} 700 ${y + 262} T1400 ${y + 290}`, K, 5); c.restore(); }
// helle Erklärfläche zwischen den Räumen (bei der Vorlage reines Weiß, bei uns Papier mit Raster und Lichtkegel)
function papier(t, farbe = '#fff3d2') { c.fillStyle = farbe; c.fillRect(-400, -400, 1900, 2800); c.save(); c.globalAlpha = 0.5; c.fillStyle = '#f0c775'; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const r = cl((y - 4) / 11) * 19; if (r > 1) { c.beginPath(); c.arc(x * 92 + (y % 2) * 46 - 60, 760 + y * 82, r, 0, TAU); c.fill(); } } c.restore(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.05; flaeche(POLY([540, 820], [540 + Math.cos(a) * 1900, 820 + Math.sin(a) * 1900], [540 + Math.cos(a + 0.17) * 1900, 820 + Math.sin(a + 0.17) * 1900]), '#ffe2a0', 0.42); } }
// 27 Einstellungen zu „Eine Schachtel Nichts“. Jede Funktion bekommt: t (global), dt (seit Schnitt), p (0–1), w(wort, nr) = Zeitpunkt des Wortes.
// Laufgag: Der Mann vom Finanzamt steckt in vielen Bildern (amtDa zählt mit, tools: window.__amt). Die Poster reden mit dem Zuschauer.
let ZOOM = 1, CX = 540, CY = 800;
const ebene = (k, fn) => { c.save(); const z = 1 + (ZOOM - 1) * k; c.translate(CX, CY); c.scale(z, z); c.translate(-CX, -CY); fn(); c.restore(); };
const kamera = (a, b, p, x = 540, y = 800) => { ZOOM = mix(a, b, p); CX = x; CY = y; };
const AMT = new Set(); const amtDa = (n) => AMT.add(n);
const wohnzimmer = () => wand('#eeb04a', '#c9791f', 1180, undefined, '#a85c12');
const papas = () => wand('#d9813a', '#9c4a1c', 1200, ['#6d3a14', '#3f1f08'], '#6d2a08');

function sessel(x, y, s, vorn) {
  g(x, y, s, 0, () => {
    if (!vorn) { form('M-230 0 V-470 C-230 -600 -150 -640 0 -640 C150 -640 230 -600 230 -470 V0 Z', '#5f7a3a', { sch: [-26, -18] }); for (const [a, b] of [[-90, -500], [90, -500], [0, -400]]) { strich(`M${a - 8} ${b} h16`, K, 12); } }
    else { for (const q of [-1, 1]) form(`M${q * 150} 0 V-250 C${q * 150} -320 ${q * 290} -320 ${q * 290} -250 V0 Z`, '#6f8c45', { sch: [-18, -14] }); form(RR(-160, -130, 320, 140, 20), '#6f8c45'); for (const q of [-1, 1]) { wuerste([W(74, q * 62, -140, q * 66, 40)], LEUTE.papa.hose); form(`M${q * 66 - 54} 92 C${q * 66 - 58} 30 ${q * 66 - 20} 24 ${q * 66} 24 C${q * 66 + 44} 24 ${q * 66 + 60} 50 ${q * 66 + 58} 92 Z`, LEUTE.papa.schuh, { sch: [-8, -8] }); } }
  });
}
function papaSitzt(x, y, s, o) { sessel(x, y, s, 0); figur('papa', { x, y: y + 60 * s, s, ohneBeine: 1, ...o, armeHinten: 0 }); }
function zeitung(x, y, s, rot, titel) { g(x, y, s, rot, () => { form(POLY([-190, -130], [0, -112], [190, -130], [190, 130], [0, 148], [-190, 130]), '#fff4da'); strich('M0 -112 V148', K, 6); wort(titel[0], -96, -76, 50, K, { max: 160 }); wort(titel[1], 96, -76, 50, K, { max: 160 }); for (let i = 0; i < 5; i++) strich(`M-170 ${-28 + i * 30} H-${i === 4 ? 90 : 24} M24 ${-28 + i * 30} H${i === 3 ? 90 : 170}`, '#b79a68', 8); }); }
function amtKopf(x, y, s, o = {}) { figur('amt', { x, y: y + 640 * s, s, mund: 'zu', ...o }); }
const fragez = (x, y, s, t, i) => g(x, y, s, Math.sin(t * 3 + i) * 0.16, () => wort('?', 0, 0, 200, '#e0562b', { rand: 26 }));

const SZENEN = [
  // 1 Hook: Deckel geht auf, eine Motte fliegt raus, Preisschild klappt hoch
  ({ t, p, w }) => {
    kamera(1.02, 1.12, p, 540, 900);
    ebene(0.5, () => { wohnzimmer(); fenster(860, 420, 300, 400, { drin: () => { const h = weich(t, 1.1, 0.35) * (1 - weich(t, 2.6, 0.25)); if (h > 0) { amtDa(1); amtKopf(870, mix(900, 560, h), 0.52, { t, blick: [-0.9, 0.6] }); } } }); poster(200, 420, 270, 350, ['HIER', 'HÄNGT', 'NICHTS'], { rot: -0.04 }); });
    const auf = mix(0.42, 1, weich(t, 0.05, 0.35)), z = feder(t, w('zehn'), 0.6);
    ebene(1, () => {
      const dx = mix(800, 890, auf), dy = mix(930, 800, auf);
      figur('kumpel', { x: 470, y: 1470, s: 1.25, t, gross: 1, ohneBeine: 1, mund: t > w('zehn') ? 'lachen' : 'oh', brauen: 'hoch', blick: [0.1, t < w('zehn') ? 0.7 : 0], arme: [[-196, -330, 'faust', 1.2], [(dx - 470) / 1.25, (dy - 1420) / 1.25, 'faust', -1]] });
      tisch(1150); schachtel(470, 1235, 1.45, { auf: 0, ohneDeckel: true, leuchtet: 0.25 });
      haube(dx, dy, 1.3, mix(0.12, 0.42, auf) + Math.sin(t * 5) * 0.02); hand(dx + 10, dy + 46, -1.2, 'faust', LEUTE.kumpel.haut, 1.35);
      const f = ab(t, 0.25, 2.2); if (f < 1) motte(560 + Math.sin(f * 7) * 190 * f + f * 60, 940 - f * 760, t, 1 + f * 0.5);
      if (z > 0) g(290, 1080, z, 0, () => preis(0, 0, 1.5, '10 €', { rot: -0.1 + Math.sin(t * 6) * 0.05, farbe: '#ffd23f' }));
    });
  },
  // 2 Kundin dreht die Schachtel um, nichts fällt raus, sie zahlt trotzdem
  ({ t, dt, p, w }) => {
    kamera(1.02, 1.09, p);
    const ge = weich(t, w('keiner'), 0.45), b = w('betrogen');
    ebene(0.5, () => { wohnzimmer(); poster(540, 360, 300, 260, ['GUCK', 'NICHT HER']); amtDa(2); amtKopf(1010, 640, 0.6, { t, blick: [-1, 0.2] }); pflanze(1010, 1240, 1.35, t); });
    ebene(1, () => {
      figur('kumpel', { x: 790, y: 1520, s: 1.12, t, dreh: -1, blick: [-0.8, 0.1], mund: t > b ? 'lachen' : 'laecheln', brauen: 'hoch', takt: 2, arme: [[mix(-190, -210, ge), mix(-250, -330, ge), 'flach', Math.PI], [170, -230, 'daumen', 0]], drueber: () => ge > 0.95 && schein(-236, -372, 0.72, -0.2, '10 €') });
      figur('kundin', { x: 300, y: 1520, s: 1.12, t, dreh: 0.8, blick: [0.5, dt < 0.9 ? 0.9 : 0], mund: 'lachen', freut: 1, zu: t > b ? 1 : 0, arme: [[-120, -360, 'faust', -1], ge < 0.95 ? [mix(150, 280, ge), mix(-300, -340, ge), 'faust', 0] : [-10, -330, 'faust', Math.PI]], drueber: () => ge < 0.95 && ge > 0 && schein(mix(196, 320, ge), mix(-340, -372, ge), 0.72, -0.2, '10 €') });
      g(250, 1190, 1, Math.PI + Math.sin(t * 20) * 0.07 * (1 - ge), () => schachtel(0, 100, 0.95, { ohneDeckel: true }));
      hand(160, 1120, 0.6, 'faust', LEUTE.kundin.haut, 1.1); tisch(1400, '#a4601f');
      if (dt < 1.5) { const k = ab(dt, 0.5, 1); c.save(); c.globalAlpha = Math.sin(k * Math.PI) * 0.8; flaeche(EL(250 + k * 30, 1290 + k * 80, 10), '#fff4da'); c.restore(); }
    });
  },
  // 3 Discounter: Hand nimmt eine Pappschachtel für 1 €
  ({ t, p, w }) => {
    kamera(1.03, 1.12, p, 540, 860);
    const n = weich(t, w('Dich') + 0.25, 0.5), zieh = weich(t, w('einen'), 0.45);
    ebene(0.9, () => {
      c.fillStyle = verlauf(0, 0, 0, 1920, '#5b6f6a', '#3c4a48'); c.fillRect(-400, -400, 1900, 2800); flaeche(RR(-400, -400, 1900, 2100, 0), '#2e3836');
      for (let r = 0; r < 4; r++) { const y = 480 + r * 400; for (let i = -1; i < 5; i++) { const x = 90 + i * 262 + (r % 2) * 60; if (r === 0 && i === 3) { amtDa(3); amtKopf(x, y - 170, 0.62, { t, blick: [Math.sin(t * 2) * 0.9, 0.1] }); } else if (!(r === 1 && i === 2)) schachtel(x, y, 0.66 + zuf(r * 9 + i) * 0.1, { bunt: false }); } form(RR(-400, y, 1900, 44, 0), '#c9d0c4', { sa: 0 }); for (let i = 0; i < 4; i++) g(150 + i * 300, y + 22, 1, 0, () => { form(RR(-62, -30, 124, 62, 6), '#ffd23f', { w: 7, sa: 0 }); wort('1 €', 0, 2, 50, K); }); }
    });
    ebene(1.3, () => { const x = mix(640, 560, zieh), y = mix(880, 1120, zieh); schachtel(x, y, mix(0.7, 1.25, zieh), { bunt: false }); const s = mix(0.7, 1.25, zieh); duGreift(mix(1100, x + 190 * s, n), mix(1500, y - 90 * s, n), -1, { von: [1180, 2150] }); if (t > w('einen')) preis(x - 110, y - 250, 1.35 * feder(t, w('einen') + 0.15), '1 €', { rot: -0.14 }); });
  },
  // 4 Die braune Schachtel fliegt in den Müll, aus der Tonne schaut jemand
  ({ t, p, w }) => {
    kamera(1.02, 1.1, p, 620, 900);
    const wurf = ab(t, w('Schachtel'), 0.75), m = w('Schachtel') + 0.78, zu = weich(t, m, 0.18), guck = weich(t, m + 0.28, 0.25);
    ebene(0.5, () => { c.fillStyle = verlauf(0, 0, 0, 1200, '#f6b347', '#e8842c'); c.fillRect(-400, -400, 1900, 1700); licht(820, 300, 460, '#fff0a8', 0.8); flaeche(EL(820, 300, 90), '#fff3c4'); for (let i = 0; i < 6; i++) { const x = -60 + i * 230, h = 420 + zuf(i) * 260; form(RR(x, 1160 - h, 200, h + 40, 0), ['#a9551f', '#8a4218', '#bd6a2a'][i % 3]); for (let k = 0; k < 6; k++) flaeche(RR(x + 34 + (k % 2) * 76, 1200 - h + Math.floor(k / 2) * 110, 48, 62, 4), zuf(i * 7 + k) > 0.5 ? '#ffd978' : '#5f2c0e'); } c.fillStyle = verlauf(0, 1160, 0, 1920, '#7a431a', '#4a250a'); c.fillRect(-400, 1160, 1900, 1300); strich('M-400 1160 H1500', K, 9); });
    ebene(1, () => {
      figur('kumpel', { x: 250, y: 1470, s: 1.05, t, dreh: 1, blick: [0.9, -0.1], mund: 'schief', brauen: 'normal', arme: [[-160, -240, 'faust'], [mix(205, 260, weich(t, w('Schachtel') - 0.1, 0.25)), mix(-500, -440, weich(t, w('Schachtel') - 0.1, 0.25)), 'offen', -0.9]] });
      g(770, 1480, 1.35, 0, () => {
        const auf = mix(-1.15, 0, zu) - guck * 0.34;
        if (guck > 0) { amtDa(4); c.save(); c.beginPath(); c.rect(-200, -640, 400, 300); c.clip(); amtKopf(0, mix(-240, -372, guck), 0.62, { t, blick: [-0.8, 0.1] }); c.restore(); }
        if (wurf > 0 && wurf < 1) g(mix(-215, 0, wurf), mix(-430, -330, wurf) - Math.sin(wurf * Math.PI) * 300, 1, 0, () => g(0, 0, 1, wurf * 6.3, () => schachtel(0, 70, 0.6, { bunt: false, schatten: false })));
        form(POLY([-170, -350], [170, -350], [140, 0], [-140, 0]), '#3f6f8f', { glanz: 0.15 }); form(RR(-184, -372, 368, 44, 8), '#35607d'); for (const q of [-1, 1]) form(EL(q * 120, 0, 34), '#2b1607', { sa: 0 }); g(0, -190, 1, 0, () => { form(RR(-92, -46, 184, 92, 8), '#fff4da', { w: 7, sa: 0 }); wort('PAPIER', 0, 3, 56, K); });
        g(180, -368, 1, -auf * 1, () => form('M-370 4 C-360 -44 -300 -54 -180 -54 C-60 -54 0 -44 10 4 Z', '#4b83a6', { sch: [-8, -12] }));
      });
      if (wurf === 0) schachtel(480, 905, 0.8, { bunt: false, schatten: false, rot: Math.sin(t * 6) * 0.03 });
    });
  },
  // 5 Ab ins Regal, mit Heiligenschein
  ({ t, p, w }) => {
    kamera(1.02, 1.12, p, 540, 780);
    const r = weich(t, w('Diese') + 0.1, 0.55), l = weich(t, w('Regal'), 0.3);
    ebene(0.8, () => {
      wand('#d08a2e', '#9a5a18', 1900, undefined, '#8a4a10');
      c.save(); c.globalAlpha = 0.35 * l; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.25; flaeche(POLY([540, 700], [540 + Math.cos(a) * 1500, 700 + Math.sin(a) * 1500], [540 + Math.cos(a + 0.18) * 1500, 700 + Math.sin(a + 0.18) * 1500]), '#fff0b0'); } c.restore();
      poster(540, 1130, 560, 130, ['HIER HÄNGT IMMER NOCH NICHTS'], { gr: 56 });
      for (const y of [420, 880]) { flaeche(RR(-100, y + 46, 1300, 40, 0), '#4a250a', 0.35); form(RR(-100, y, 1300, 48, 4), '#8f5220'); }
      for (let i = 0; i < 7; i++) form(RR(70 + i * 58, 420 - 220 - zuf(i) * 70, 52, 220 + zuf(i) * 70, 4), SOCKEN[i % 6]); pflanze(800, 420, 0.8, t);
      g(190, 880, 1, 0, () => { form('M-70 -210 H70 C70 -120 40 -90 0 -84 C-40 -90 -70 -120 -70 -210 Z', '#f3b72e', { glanz: 0.3 }); strich('M-70 -190 C-120 -190 -110 -120 -50 -116 M70 -190 C120 -190 110 -120 50 -116', K, 10); form(RR(-14, -90, 28, 50, 2), '#f3b72e'); form(RR(-60, -44, 120, 44, 6), '#6b3a14'); wort('2.', 0, -150, 70, K); });
      g(900, 880, 1, 0.04, () => { form(RR(-96, -250, 192, 250, 6), '#7a431a'); c.save(); c.clip(RR(-72, -226, 144, 202, 2)); c.fillStyle = '#f4d68f'; c.fillRect(-100, -260, 200, 260); amtDa(5); amtKopf(0, -130, 0.34, { t, blick: [-0.7, -0.1] }); c.restore(); strich(RR(-72, -226, 144, 202, 2), K, 7); });
    });
    ebene(1, () => { const y = mix(1300, 880, r); if (l > 0) licht(560, 730, 520, '#ffe9a0', 0.7 * l); schachtel(540, y, 1.15, {}); if (l < 1) { const q = (1 - weich(t, w('Regal') - 0.05, 0.35)) * 1; duGreift(mix(60, 350, q), y - 90 + (1 - q) * 300, 1, { von: [-60, 2100] }); duGreift(mix(1100, 790, q), y - 90 + (1 - q) * 300, -1, { von: [1140, 2100] }); } });
  },
  // 6 Erklärbild: zwei Schachteln, zwei Fragezeichen
  ({ t, p, w }) => {
    kamera(1, 1.06, p); const h = Math.sin(t * 3.4) * 26;
    papier(t);
    ebene(1, () => {
      figur('kumpel', { x: 540, y: 1560, s: 1.2, t, kopf: Math.sin(t * 3.4) * 0.08, blick: [Math.sin(t * 3.4) * 1, 0.5], mund: 'schief', brauen: 'schief', arme: [[-225, -430 + h, 'flach', -Math.PI / 2 - 0.9], [225, -430 - h, 'flach', -Math.PI / 2 + 0.9]] });
      schachtel(222, 1006 + h * 1.2, 0.92, { bunt: false, schatten: false }); schachtel(830, 1006 - h * 1.2, 0.92, { schatten: false });
      const z = feder(t, w('anders'), 0.5); if (z) { fragez(200, 560, z * 0.9, t, 0); fragez(880, 560, z * 1.1, t, 2); }
    });
  },
  // 7 Die Schleife landet auf dem Kopf
  ({ t, p, w }) => {
    kamera(1, 1.08, p, 540, 700); const s = w('Schleife'), f = ab(t, s, 0.4), x = feder(t, w('nicht'), 0.45);
    papier(t, '#ffecc0');
    ebene(1, () => {
      figur('kumpel', { x: 540, y: 1560, s: 1.25, t, kopf: t > w('nicht') ? Math.sin((t - w('nicht')) * 13) * 0.07 : 0, mund: 'flach', brauen: 'boese', blick: [0, f < 1 ? -0.8 : 0], arme: [[-140, -290, 'faust', 0.3], [150, -290, 'faust', 2.8]], halte: () => schachtel(0, -205, 0.84, { schleife: false, schatten: false }), hut: () => f >= 1 && schleifeD(0, -880, 1.7, Math.sin(t * 9) * 0.05) });
      if (f < 1) schleifeD(540, mix(1010, 460, f) - Math.sin(f * Math.PI) * 260, 2.2, f * 6.3);
      if (x) g(860, 420, x, -0.14, () => { strich('M-90 -90 L90 90 M90 -90 L-90 90', K, 62); strich('M-90 -90 L90 90 M90 -90 L-90 90', '#e0362b', 38); });
    });
  },
  // 8 Blick in die leere Schachtel
  ({ t, dt, p, w }) => {
    kamera(1.16, 1.02, p, 540, 860);
    ebene(0.7, () => { c.fillStyle = verlauf(0, 0, 0, 1920, '#a4601f', '#6b3a14'); c.fillRect(-400, -400, 1900, 2800); for (let i = 0; i < 9; i++) strich(`M-400 ${i * 240} Q300 ${i * 240 + 26} 1500 ${i * 240 - 12}`, 'rgba(60,25,5,.4)', 6); });
    ebene(1, () => {
      form(RR(130, 440, 820, 820, 14), TUERKIS, { w: 12 }); form(RR(170, 480, 740, 740, 6), '#0a6f67', { sa: 0 });
      form(POLY([170, 480], [910, 480], [780, 640], [300, 640]), '#0b5f58', { sa: 0, w: 7 }); form(POLY([170, 480], [300, 640], [300, 1070], [170, 1220]), '#0e837a', { sa: 0, w: 7 }); form(POLY([910, 480], [780, 640], [780, 1070], [910, 1220]), '#0f948a', { sa: 0, w: 7 }); form(POLY([170, 1220], [910, 1220], [780, 1070], [300, 1070]), '#14a598', { sa: 0, w: 7 });
      form(RR(300, 640, 480, 430, 2), '#dcb176', { sa: 0, w: 7 }); licht(540, 850, 380, '#fff2c0', 0.3);
      g(716, 1016, 0.62, -0.2, () => { form(RR(-70, -40, 140, 80, 8), '#ffd23f', { sa: 0 }); wort('1 €', 0, 2, 58, K); });
      const m = weich(t, w('Zettel') - 0.1, 0.4); motte(mix(420, 540, m), mix(980, 820, m) + Math.sin(t * 4) * 12, t, 1.25);
      const lx = 540 + Math.sin(dt * 2.6) * 150, ly = 830 + Math.cos(dt * 2.1) * 90; strich(`M${lx + 110} ${ly + 110} L${lx + 300} ${ly + 320}`, K, 62); strich(`M${lx + 110} ${ly + 110} L${lx + 300} ${ly + 320}`, '#8d2416', 40); flaeche(EL(lx, ly, 150), '#fffbe8', 0.28); strich(EL(lx, ly, 150), K, 34); strich(EL(lx, ly, 150), '#f3b72e', 16); strich(`M${lx - 90} ${ly - 60} Q${lx - 60} ${ly - 108} ${lx - 6} ${ly - 114}`, 'rgba(255,255,255,.8)', 12);
      du(lx + 300, ly + 330, -2.3, 'faust', { von: [1130, 2150], s: 1.8 });
      duGreift(150, 900, 1, { von: [-60, 2100], s: 1.9 });
    });
  },
  // 9 Vier Striche auf dem Deckel
  ({ t, p, w }) => {
    kamera(1.02, 1.1, p, 540, 800);
    const l = ['vier', 'Wörter', 'auf', 'Deckel'].reduce((n, x) => n + ab(t, w(x), 0.16), 0), i = Math.min(3, Math.floor(l)), [, lx, ly] = WOERTER4[i], k = l - i;
    schreibtisch(t);
    ebene(1, () => { deckel(540, 800, 1.5, -0.03, { zeigen: 0, linien: l }); stiftHand(540 + (lx + (Math.min(1, k) - 0.5) * BREIT[i]) * 1.5, 800 + (ly + 52) * 1.5); });
  },
  // 10 Neun Euro mehr, die Wörter bleiben verdeckt
  ({ t, p, w }) => {
    kamera(1.02, 1.1, p); const n = w('neun'), k = weich(t, n, 0.3);
    ebene(0.5, () => { wohnzimmer(); form(RR(700, 300, 330, 880, 6), '#5a2e10'); c.save(); c.clip(RR(740, 340, 250, 840, 4)); c.fillStyle = '#2b1607'; c.fillRect(700, 300, 400, 900); amtDa(10); amtKopf(mix(1090, 960, weich(t, n + 0.1, 0.5)), 590, 0.62, { t, blick: [-1, 0.3], rot: -0.1 }); c.restore(); poster(210, 400, 290, 330, ['HÖR AUF', 'POSTER', 'ZU LESEN'], { rot: 0.03, gr: 62 }); });
    ebene(1, () => {
      figur('kumpel', { x: 540, y: 1560, s: 1.2, t, mund: k ? 'lachen' : 'laecheln', brauen: 'hoch', blick: [0, 0], arme: [[-204, -350, 'faust', -1.2], [204, -350, 'faust', -1.9]], halte: () => deckel(0, -268, 0.86, Math.sin(t * 2.4) * 0.03, { zeigen: 0, balken: 1 }) });
      g(850, 1080, 1.35, 0.1 + Math.sin(t * 7) * 0.04, () => preis(0, 0, 1, k > 0.5 ? '10 €' : '1 €', { farbe: k > 0.5 ? '#ffd23f' : '#fff4da', faden: false }), 1, Math.max(0.05, Math.abs(Math.cos(k * Math.PI))));
      const z = feder(t, n + 0.25, 0.5); if (z) g(205, 760, z, -0.12, () => wort('+9 €', 0, 0, 160, '#4fbf3a', { rand: 30 }));
    });
  },
  // 11 Die vier Wörter werden geschrieben
  ({ t, p, w }) => {
    kamera(1.06, 1.2, p, 540, 800);
    const an = [w('Du', 2), w('wolltest'), w('ja'), w('nichts')]; let z = 0, i = 0; an.forEach((a, j) => { const q = ab(t, a - 0.05, [0.16, 0.34, 0.14, 0.4][j]); z += q; if (t >= a - 0.05) i = j; });
    const [, lx, ly] = WOERTER4[i], k = cl(z - i), still = weich(t, an[3] + 0.5, 0.3);
    schreibtisch(t);
    ebene(1, () => { deckel(540, 800, 1.62, -0.03, { zeigen: z, linien: 4 }); stiftHand(540 + (lx + (k - 0.5) * BREIT[i]) * 1.62 + still * 460, 800 + (ly + 30 + Math.sin(t * 34) * 22 * (1 - still)) * 1.62 + still * 420); });
  },
  // 12 Gedankenblase: Papa
  ({ t, p, w }) => {
    const r = weich(t, w('denkst'), 0.5); kamera(1, 1.1, p, 620, 600);
    wohnzimmer(); ebene(1, () => {
      figur('kumpel', { x: 250, y: 1680, s: 1.15, t, dreh: 0.6, blick: [0.6, -0.9], mund: 'oh', brauen: 'hoch', arme: [[-170, -240, 'faust'], [150, -500, 'zeig', -1.1]] });
      for (const [x, y, q] of [[430, 860, 28], [500, 780, 44]]) form(EL(x, y, q * r), '#fffaf0', { w: 9 });
      g(650, 480, mix(0, 1, feder(t, w('Und') - 0.04, 0.55)), 0, () => {
        const b = 'M-330 120 C-420 60 -400 -90 -300 -110 C-300 -250 -120 -300 -40 -230 C60 -320 240 -280 270 -170 C390 -150 400 30 320 90 C310 220 150 270 50 210 C-60 290 -270 250 -330 120 Z';
        form(b, '#fffaf0', { w: 12, sa: 0.06 }); c.save(); c.clip(P(b)); licht(0, 0, 420, '#ffd27a', 0.5, 'multiply'); if (r > 0) g(0, mix(560, 300, r), 0.78, 0, () => { papaSitzt(0, 60, 1, { t, mund: 'flach', brauen: 'normal', blick: [0, 0.5], arme: [[-170, -250, 'faust', -1], [170, -250, 'faust', -2]] }); }); c.restore(); strich(b, K, 12);
      });
    });
  },
  // 13 Wunschliste leer, zehn Jahre blättern durch
  ({ t, p, w }) => {
    kamera(1.02, 1.08, p); const j = 2017 + Math.floor(ab(t, w('zehn') - 0.25, 1.7) * 9.99), fl = (ab(t, w('zehn') - 0.25, 1.7) * 9.99) % 1;
    ebene(0.6, () => { papas(); lampe(930, 1230, 1.0); g(225, 470, 1.15, -0.03, () => { form(RR(-130, -150, 260, 300, 8), '#fff4da'); form(RR(-130, -150, 260, 72, 8), '#c9362a', { sa: 0 }); wort('31. FEB', 0, -112, 46, '#fff4da'); wort(String(j), 0, 30, 110, K); if (fl < 0.6 && j < 2026) g(0, -78, 1, 0, () => form(RR(-130, 0, 260, 228, 4), '#ffe7ad', { sa: 0.1 }), 1, 1 - fl / 0.6); }); });
    ebene(1, () => {
      papaSitzt(600, 1330, 1.15, { t, mund: 'flach', brauen: 'normal', blick: [-0.6, 0.6], arme: [[-196, -325, 'faust', -0.9], [196, -325, 'faust', -2.2]], halte: () => zeitung(0, -300, 1.05, 0, ['HEUTE:', 'NICHTS LOS']) }); sessel(600, 1330, 1.15, 1);
      const q = weich(t, w('fragst') - 0.1, 0.35), y = mix(2000, 1140, q);
      g(260, y, 1.15, -0.12, () => { form(RR(-150, -210, 300, 400, 8), '#fff4da'); for (let i = 0; i < 6; i++) strich(`M${-110 + i * 44} -226 V-190`, K, 10); wort('WUNSCHLISTE', 0, -140, 52, '#c9362a', { max: 250 }); for (let i = 0; i < 3; i++) { wort(`${i + 1}.`, -112, -62 + i * 76, 52, K, { font: 'Patrick Hand' }); strich(`M-76 ${-44 + i * 76} H116`, '#c8a76a', 6); } });
      duGreift(140, y + 110, 1, { von: [-40, 2200], s: 1.5 }); if (t > w('wünscht') - 0.3) { stiftHand(mix(900, 330, weich(t, w('wünscht') - 0.3, 0.35)), y - 50 + Math.sin(t * 20) * 6); }
    });
  },
  // 14 Leere Sprechblase
  ({ t, p, w }) => {
    kamera(1.04, 1.1, p, 540, 900); const n = w('Nichts'), z = feder(t, n, 0.45);
    ebene(0.6, () => { papas(); poster(210, 300, 280, 190, ['DER SESSEL', 'HAT OHREN'], { gr: 50 }); });
    ebene(1, () => {
      const am = weich(t, n + 0.1, 0.35); if (am > 0) { amtDa(14); amtKopf(mix(560, 872, am), 860, 0.85, { t, blick: [-0.9, 0], rot: 0.12 }); }
      papaSitzt(480, 1620, 1.5, { t, kopf: Math.sin(t * 2) * 0.03, mund: t > n ? 'laecheln' : 'flach', brauen: t > n ? 'hoch' : 'normal', blick: [0, 0], arme: [[-150, -230, 'faust', -0.8], t > n - 0.2 ? [215, -420, 'offen', -1.1] : [150, -230, 'faust', -2.2]] }); sessel(480, 1620, 1.5, 1);
      if (z) g(700, 340, z, 0.02, () => blase(0, 0, 520, 250, [''], [-130, 230]));
    });
  },
  // 15 Sockenlawine
  ({ t, dt, p, w }) => {
    kamera(1.02, 1.09, p, 540, 900); const s = w('Jahr') - 0.1;
    ebene(0.6, () => { papas(); fenster(880, 360, 260, 300, { himmel: ['#4a4f86', '#8a5aa8'] }); });
    ebene(1, () => {
      papaSitzt(540, 1420, 1.3, { t, mund: 'flach', brauen: t > w('Socken') ? 'boese' : 'normal', blick: [0, t > w('Socken') ? 0 : -0.8], arme: [[-165, -260, 'offen', -1.2], [165, -260, 'offen', -1.9]], hut: () => t > w('Socken') && socke(-20, -850, 1.1, 1.3, 1) }); sessel(540, 1420, 1.3, 1);
      const am = weich(t, w('Socken') + 0.1, 0.3); if (am > 0) { amtDa(15); amtKopf(915, mix(1500, 1010, am), 0.72, { t, blick: [-0.7, -0.1], hut: () => socke(10, -850, 1.2, 1.5, 4) }); }
      for (let i = 0; i < 62; i++) { const a = s + (i / 62) * 1.15, k = ab(t, a, 0.5); if (k <= 0) continue; const zx = 540 + (zuf(i) - 0.5) * 1180, rand = Math.abs(zx - 540) / 590, zy = mix(1330, 1120, rand) + 420 * (1 - i / 62) + zuf(i + 90) * 60; socke(zx, mix(-200, zy, k * k), 1.05 + zuf(i + 40) * 0.3, (zuf(i + 7) - 0.5) * 5 * (k < 1 ? k * 2 : 1) + 0.4, i); }
      const z = feder(t, w('Socken') + 0.15, 0.5); if (z) preis(330, 1000, 1.05 * z, '0,99 €', { rot: 0.16, farbe: '#ffd23f' });
    });
  },
  // 16 Diesmal: die Schachtel wandert zu Papa
  ({ t, p, w }) => {
    kamera(1.02, 1.1, p, 560, 860); const q = weich(t, w('Diesmal') + 0.05, 0.6), nimm = t > w('genau') - 0.05, auf = weich(t, w('genau') + 0.15, 0.45);
    ebene(0.6, () => { papas(); lampe(960, 1230, 1.0); poster(210, 380, 290, 250, ['GLEICH', 'PASSIERT', 'NICHTS'], { rot: -0.03 }); });
    ebene(1, () => {
      papaSitzt(600, 1330, 1.25, { t, mund: auf > 0.5 ? 'oh' : 'flach', brauen: nimm ? 'hoch' : 'normal', gross: auf > 0.5 ? 1.15 : 1, blick: [nimm ? 0 : -0.5, 0.8], arme: nimm ? [[mix(-178, -190, auf), mix(-235, -345, auf), 'faust', -0.6], [190, -235, 'faust', -2.5]] : [[-165, -200, 'faust'], [165, -200, 'faust']], }); sessel(600, 1330, 1.25, 1); if (nimm) g(600, 1405, 1.25, 0, () => { if (auf > 0) licht(20, -330, 330, '#ffe9a0', 0.6 * auf); schachtel(0, -120, 0.86, { ohneDeckel: true, schatten: false, leuchtet: auf }); haube(mix(0, -225, auf), mix(-271, -400, auf), 0.86, -0.75 * auf); hand(mix(-136, -205, auf), mix(-190, -365, auf), -0.5, 'faust', LEUTE.papa.haut, 1.1); hand(146, -190, Math.PI + 0.4, 'faust', LEUTE.papa.haut, 1.1, -1); });
      if (!nimm) { const x = mix(200, 600, q), y = mix(1700, 1215, q); schachtel(x, y, 1.08, {}); }
      const weg = weich(t, w('genau') - 0.05, 0.4), x = mix(200, 600, q) - weg * 420, y = mix(1700, 1215, q) + weg * 520; duGreift(x - 170, y - 80, 1, { von: [-60, 2150] }); duGreift(x + 250 + weg * 760, y - 80, -1, { von: [1140, 2150] });
    });
  },
  // 17 Ein Euro rein, zehn raus
  ({ t, dt, p, w }) => {
    kamera(1, 1.07, p); papier(t, '#fff3d2'); const r = weich(t, w('Ein'), 0.45), z = w('zehn'), k = weich(t, z - 0.05, 0.3), stauch = puls(t, w('rein'), 0.3) * 0.1 - puls(t, z, 0.3) * 0.12;
    ebene(1, () => {
      figur('kumpel', { x: 885, y: 1560, s: 0.85, t, dreh: -0.8, blick: [-0.8, t > z ? -0.5 : 0.3], mund: t > z ? 'lachen' : 'laecheln', brauen: 'hoch', arme: [t > z ? [-180, -640, 'offen', -1.4] : [-190, -300, 'zeig', Math.PI], t > z ? [180, -640, 'offen', -1.7] : [160, -230, 'faust']] });
            if (k > 0) for (let i = 0; i < 1; i++) schein(400, mix(900, 480, feder(t, z - 0.05, 0.6)), 1.9, -0.1 + Math.sin(t * 3) * 0.04, '10 €', '#e0562b');
      g(360, 1230, 1, 0, () => schachtel(0, 0, 1.35, { ohneDeckel: true, leuchtet: k, innen: () => r < 1 && muenze(mix(-330, 30, r), mix(-650, -130, r) - Math.sin(r * Math.PI) * 190, 1.1, '1 €', Math.cos(t * 11)) }), 1 - stauch, 1 + stauch);
      if (t > w('zehn') + 0.3) { const q = feder(t, w('raus'), 0.45); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.27; strich(`M${400 + Math.cos(a) * 330 * q} ${500 + Math.sin(a) * 250 * q} L${400 + Math.cos(a) * 400 * q} ${500 + Math.sin(a) * 310 * q}`, '#e0562b', 14); } }
    });
  },
  // 18 Zwanzig Schachteln, 180 €, und einer will etwas davon
  ({ t, p, w }) => {
    kamera(1.02, 1.08, p); const h = w('hundertachtzig'), st = w('Steuer'), am = weich(t, w('Gebühren') - 0.1, 0.5), gr = weich(t, st, 0.4);
    ebene(0.5, () => { wohnzimmer(); poster(240, 330, 330, 190, ['ICH BIN', 'NUR DEKO'], { rot: -0.03, gr: 62 }); });
    ebene(1, () => {
      if (am > 0) { amtDa(18); figur('amt', { x: mix(1500, 860, am), y: 1560, s: 1.15, t, rot: -0.06, dreh: -0.8, blick: [-1, 0.5], mund: gr > 0.5 ? 'laecheln' : 'zu', brauen: gr > 0.5 ? 'hoch' : 'normal', arme: [[mix(-180, -330, gr), mix(-260, -420, gr), 'flach', Math.PI], [90, -250, 'faust', 2.4]], halte: () => MAPPE(70, -300, 0.95, 0.06) }); }
      tisch(1230); let n = 0; [6, 5, 4, 3, 2].forEach((m, r) => { for (let i = 0; i < m; i++, n++) { const a = w('zwanzig') - 0.25 + n * 0.035, k = ab(t, a, 0.22); if (k <= 0) continue; const weg = r === 4 && i === 1 ? gr : 0; schachtel(405 + (i - (m - 1) / 2) * 130 + weg * 130, mix(700, 1236 - r * 104, k * k) - weg * 40, 0.4, { schatten: false }); } });
      if (t > h - 0.1) { const e = Math.round(mix(0, 180, weich(t, h - 0.05, 0.6))); g(390, 600, feder(t, h - 0.1, 0.5), -0.05, () => wort(`${e} €`, 0, 0, 200, '#4fbf3a', { rand: 34 })); }
    });
  },
  // 19 Das Inserat
  ({ t, dt, p, w }) => {
    kamera(1.0, 1.05, p, 540, 720);
    wand('#c9791f', '#8a4a14', 1180); ebene(1, () => {
      form(RR(70, 190, 940, 920, 30), '#3a3a3a', { w: 12 }); c.save(); c.clip(RR(104, 224, 872, 852, 12)); c.fillStyle = '#fffaf0'; c.fillRect(104, 224, 872, 852); c.fillStyle = '#e0562b'; c.fillRect(104, 224, 872, 86); wort('INSERAT NR. 0', 134, 270, 52, '#fffaf0', { aus: 'left' }); wort('25:61', 946, 270, 44, '#fffaf0', { aus: 'right' });
      form(RR(136, 342, 360, 330, 12), '#f4d68f', { w: 7, sa: 0 }); schachtel(300, 640, 0.95, { ohneDeckel: true }); motte(330 + Math.sin(t * 3) * 50, 400 + Math.cos(t * 4) * 16, t, 0.6);
      wort('NICHTS', 530, 382, 88, K, { aus: 'left' }); wort('neu, nie benutzt', 530, 458, 52, '#6b4a24', { aus: 'left', font: 'Patrick Hand' }); wort('10 €', 530, 548, 104, '#e0362b', { aus: 'left' }); wort('Lieferumfang: keiner', 530, 640, 46, '#6b4a24', { aus: 'left', font: 'Patrick Hand' });
      strich('M136 706 H944', '#e5cf9c', 5);
      wort('★★★★★', 136, 752, 50, '#f3a21e', { aus: 'left', font: 'Inter' }); wort('„Genau wie beschrieben.“', 410, 752, 50, K, { aus: 'left', font: 'Patrick Hand' }); wort('★☆☆☆☆', 136, 828, 50, '#f3a21e', { aus: 'left', font: 'Inter' }); wort('„War was drin.“', 410, 828, 50, K, { aus: 'left', font: 'Patrick Hand' });
      const a = feder(t, w('bezahlt'), 0.5); if (a) { amtDa(19); g(540, 950, a, 0, () => { form(RR(-404, -72, 808, 144, 20), '#ffe7ad', { w: 8, sa: 0 }); c.save(); c.clip(EL(-320, 0, 56)); c.fillStyle = '#8f9a6a'; c.fillRect(-400, -80, 160, 160); amtKopf(-320, 14, 0.3, { t, blick: [0.5, 0] }); c.restore(); strich(EL(-320, 0, 56), K, 7); wort('Schaut gerade zu:', -240, -28, 46, '#6b4a24', { aus: 'left', font: 'Patrick Hand' }); wort('1 FINANZAMT', -240, 30, 62, K, { aus: 'left' }); }); }
      c.restore(); form(POLY([20, 1110], [1060, 1110], [1130, 1190], [-50, 1190]), '#4b4b4b', { sa: 0 }); tisch(1190);
      du(mix(1150, 850, weich(t, w('wer'), 0.4)) + Math.sin(t * 8) * 10, mix(1300, 590, weich(t, w('wer'), 0.4)), -2.6, 'zeig', { von: [1230, 2250], s: 1.5 });
    });
  },
  // 20 Amerika, 2015
  ({ t, dt, p, w }) => {
    kamera(1.0, 1.12, p, 540, 760);
    nacht(t); ebene(1, () => {
      form(RR(150, 330, 780, 920, 6), '#3b2a5c'); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const an = zuf(r * 5 + i) > 0.35; form(RR(205 + i * 175, 640 + r * 130, 130, 92, 4), an ? '#ffd978' : '#221642', { w: 7, sa: 0 }); } form(RR(430, 1030, 220, 220, 4), '#ffb04a', { sa: 0 }); strich('M540 1030 V1250', K, 8);
      const an = t > w('Zweitausendfünfzehn') + 0.1 && Math.sin(t * 47) > -0.93; g(540, 480, 1, 0, () => { form(RR(-320, -110, 640, 220, 18), '#1b1236'); wort('2015', 0, 8, 190, an ? '#ff7a4a' : '#5a3a4a'); if (an) licht(0, 0, 420, '#ff7a3a', 0.5, 'screen', 220); });
      form(RR(300, 940, 480, 84, 8), '#8d2416'); wort('FIRMA', 600, 984, 62, '#fff4da');
      for (let i = 0; i < 12; i++) { const x = -60 + i * 110; form(POLY([x, 140 + Math.sin(i / 11 * Math.PI) * 70], [x + 74, 140 + Math.sin((i + 0.6) / 11 * Math.PI) * 70], [x + 37, 230 + Math.sin((i + 0.3) / 11 * Math.PI) * 70]), ['#c9362a', '#fff4da', '#3f6fb0'][i % 3], { w: 6, sa: 0 }); } strich('M-60 140 Q540 280 1200 140', K, 7);
      const k = weich(t, w('Amerika') - 0.1, 0.45); if (k > 0) { amtDa(20); figur('amt', { x: mix(1300, 830, k), y: 1610, s: 1, t, geht: k < 1, blick: [-0.8, 0], dreh: -0.5, arme: [[-170, -250, 'faust'], [110, -260, 'faust', 2.4]], halte: () => MAPPE(80, -300, 0.85, 0.05), hut: COWBOY }); }
      figur('kumpel', { x: 250, y: 1610, s: 1, t, dreh: 0.6, blick: [0.5, -0.9], mund: 'oh', brauen: 'hoch', arme: [[-160, -230, 'faust'], [170, -560, 'zeig', -0.9]] });
    });
  },
  // 21 Fünf Dollar gegen nichts
  ({ t, p, w }) => {
    kamera(1.02, 1.09, p); const f = weich(t, w('fünf'), 0.45), n = weich(t, w('ohne'), 0.4);
    halle(t); ebene(1, () => {
      figur('gast0', { x: 260, y: 1560, s: 1.08, t, dreh: 0.9, blick: [0.9, n ? 0.6 : 0], mund: n ? 'lachen' : 'laecheln', brauen: 'hoch', arme: [[-150, -250, 'faust'], n > 0 ? [190, -340, 'offen', -0.5] : [mix(150, 300, f), -370, 'faust', 0]], drueber: () => f < 0.96 && schein(mix(200, 350, f), -400, 0.72, -0.1, '5 $', '#6f9a4a') });
      figur('chef', { x: 830, y: 1500, s: 1.1, t, takt: 3, dreh: -0.9, blick: [-0.9, 0.2], mund: n ? 'lachen' : 'laecheln', arme: [n > 0 ? [mix(-200, -285, n), -338, 'flach', Math.PI] : [mix(-170, -210, f), -350, 'flach', Math.PI], [160, -240, f > 0.96 ? 'faust' : 'faust']], drueber: () => f >= 0.96 && schein(190, -270, 0.72, 0.4, '5 $', '#6f9a4a') });
      if (n > 0.3) { c.save(); c.globalAlpha = 0.9; const q = feder(t, w('Schachtel') - 0.2, 0.5); c.setLineDash([26, 22]); strich(RR(500 - 100 * q, 1015 - 100 * q, 200 * q, 170 * q, 8), '#fff4da', 11); c.setLineDash([]); c.restore(); }
      form(RR(-100, 1260, 1300, 700, 0), '#a4402a', { w: 11, sa: 0 }); form(RR(-100, 1236, 1300, 52, 8), '#d9a04a', { sa: 0 });
    });
  },
  // 22 Zähler bis 71.145 Dollar
  ({ t, p, w }) => {
    kamera(1.02, 1.12, p, 540, 620); const e = w('einundsiebzigtausend'), k = weich(t, w('Nach') + 0.1, Math.max(0.6, e - w('Nach') + 0.35)), z = Math.round(71145 * k ** 1.6);
    halle(t, k); ebene(1, () => {
      ['gast1', 'gast2', 'gast3', 'gast4', 'kundin'].forEach((n, i) => figur(n, { x: 90 + i * 225, y: 1700 + (i % 2) * 40, s: 0.86, t, takt: i * 2, mund: 'lachen', brauen: 'hoch', blick: [0, -0.9], arme: [[-170, -620 + Math.sin(t * 9 + i) * 40, 'offen', -1.6], [170, -620 + Math.cos(t * 9 + i) * 40, 'offen', -1.5]] }));
      amtDa(22); figur('amt', { x: 985, y: 1560, s: 0.62, t, blick: [-0.6, -0.5], hut: COWBOY, arme: [[-40, -330, 'faust', 0.3], [90, -300, 'faust', 2.6]], halte: () => { form(RR(-70, -400, 130, 170, 6), '#fff4da'); strich('M-46 -360 h80 M-46 -330 h80 M-46 -300 h50', K, 6); } });
      for (let i = 0; i < 26; i++) { const a = (t * (0.45 + zuf(i) * 0.4) + zuf(i + 50)) % 1; if (k > i / 30) schein(zuf(i + 9) * 1080, -120 + a * 2100, 0.5, Math.sin(t * 4 + i) * 0.9, '5 $', '#6f9a4a'); }
      g(540, 560, 1 + puls(t, e + 0.35, 0.3) * 0.08, -0.02, () => { form(RR(-460, -150, 920, 300, 26), '#1b1236', { w: 14 }); for (let i = 0; i < 22; i++) { const x = -430 + (i % 11) * 86; flaeche(EL(x, i < 11 ? -126 : 126, 11), (i + Math.floor(t * 8)) % 2 ? '#ffd23f' : '#8a4a14'); } wort(`${z.toLocaleString('de-DE')} $`, 0, 8, 196, '#ffd23f', { max: 830 }); });
    });
  },
  // 23 Einer zahlt hundert
  ({ t, p, w }) => {
    kamera(1.04, 1.12, p, 480, 800); const h = weich(t, w('hundert'), 0.45);
    halle(t); ebene(1, () => {
      figur('gast1', { x: 90, y: 1600, s: 0.95, t, dreh: 0.8, blick: [1, 0], mund: 'oh', brauen: 'hoch', gross: 1.2 }); figur('gast3', { x: 1010, y: 1600, s: 0.95, t, takt: 4, dreh: -0.8, blick: [-1, 0], mund: 'oh', brauen: 'hoch', gross: 1.2, flip: 0 });
      figur('reich', { x: 540, y: 1600, s: 1.2, t, mund: 'schief', brauen: 'schief', zu: h > 0.9 ? 1 : 0, blick: [0, 0], arme: [[-190, -300, 'faust', 2.2], [mix(130, 225, h), mix(-260, -560, h), 'faust', -1.3]], drueber: () => h > 0 && g(mix(140, 250, h), mix(-300, -640, h), 1, 0, () => schein(0, 0, 0.95, 0.12 + Math.sin(t * 5) * 0.05, '100 $', '#4fbf3a')) });
      if (h > 0.5) for (let i = 0; i < 5; i++) { const q = puls(t, w('hundert') + 0.25 + i * 0.13, 0.45); g(740 + i * 62, 560 + zuf(i + 3) * 130, q * 1.2, i, () => flaeche('M0 -50 Q8 -8 50 0 Q8 8 0 50 Q-8 8 -50 0 Q-8 -8 0 -50 Z', '#fff6cf')); }
    });
  },
  // 24 Alle lachen mit leeren Händen
  ({ t, p, w }) => {
    kamera(1.0, 1.1, p, 540, 800); const l = weich(t, w('Witz') - 0.15, 0.3);
    halle(t); ebene(1, () => {
      [['gast2', 745, 1400, 0.8]].forEach(([n, x, y, s], i) => figur(n, { x, y, s, t, takt: i, mund: 'lachen', freut: 1, zu: l > 0.5 ? 1 : 0, kopf: l * Math.sin(t * 17 + i) * 0.06 }));
      amtDa(24); figur('amt', { x: 330, y: 1390, s: 0.8, t, mund: l > 0.5 ? 'schief' : 'zu', blick: [0, 0], hut: COWBOY });
      [['gast0', 120, 0.3], ['reich', 540, 0], ['kundin', 950, -0.3]].forEach(([n, x, d], i) => figur(n, { x, y: 1640 + Math.abs(Math.sin(t * 9 + i)) * -18 * l, s: 1.02, t, takt: i * 3, dreh: d, mund: 'lachen', freut: 1, zu: l > 0.5 ? 1 : 0, rot2: 1, kopf: l * Math.sin(t * 15 + i * 2) * 0.07, arme: [[-120, -330, 'offen', -Math.PI / 2 - 0.5], [120, -330, 'offen', -Math.PI / 2 + 0.5]] }));
    });
  },
  // 25 Zurück bei Papa: Blick in die Schachtel
  ({ t, p, w }) => {
    kamera(1.0, 1.16, p, 540, 840);
    ebene(0.5, () => { papas(); lampe(900, 1230, 1.1); });
    ebene(1, () => {
      c.fillStyle = verlauf(0, 1180, 0, 1920, '#6f8c45', '#3f5222'); form(RR(-100, 1240, 1300, 800, 60), '#6f8c45', { sa: 0.1 });
      for (let i = 0; i < 12; i++) { const a = -Math.PI + (i / 11) * Math.PI, q = 0.28 + 0.12 * Math.sin(t * 2 + i); c.save(); c.globalAlpha = q; flaeche(POLY([500, 870], [540 + Math.cos(a - 0.06) * 1300, 870 + Math.sin(a - 0.06) * 1300], [540 + Math.cos(a + 0.06) * 1300, 870 + Math.sin(a + 0.06) * 1300]), '#fff0b0'); c.restore(); }
      schachtel(520, 1290, 1.95, { ohneDeckel: true, leuchtet: 1 }); licht(580, 850, 420, '#ffe9a0', 0.9);
      for (const q of [-1, 1]) { wuerste([W(120, 520 + q * 350, 1180, 540 + q * 640, 1500)], '#9c3f22', 12); wuerste([W(86, 520 + q * 300, 1160, 520 + q * 340, 1180)], LEUTE.papa.haut, 11); for (let i = 0; i < 4; i++) wuerste([W(36, 520 + q * 300, 1112 + i * 42, 520 + q * 236, 1108 + i * 42)], LEUTE.papa.haut, 9); }
      for (let i = 0; i < 9; i++) { const a = (t * 0.35 + zuf(i)) % 1; c.save(); c.globalAlpha = Math.sin(a * Math.PI); flaeche(EL(360 + zuf(i + 4) * 420, 900 - a * 620, 7 + zuf(i) * 8), '#fff6cf'); c.restore(); }
    });
  },
  // 26 Das Gesicht beim Aufmachen, Kamera steht still
  ({ t, dt, w }) => {
    kamera(1, 1, 0); papas(); lampe(980, 1230, 1.1); const l = weich(t, w('Gesicht') - 0.1, 0.25);
    licht(540, 1300, 1000, '#ffe08a', 0.55);
    sessel(540, 2150, 2.3, 0); figur('papa', { x: 540, y: 2260, s: 2.3, t, ohneBeine: 1, kopf: l * Math.sin(t * 15) * 0.03, mund: l > 0.3 ? 'lachen' : 'oh', brauen: 'hoch', freut: 1, zu: l > 0.3 ? 1 : 0, rot2: l > 0.3 ? 1 : 0, gross: 1.15, blick: [0, 0.8], arme: [[-205, -262, 'faust', 1.9], [205, -262, 'faust', 1.25]], hut: () => { if (l > 0.5) { const k = (t * 0.8) % 1; for (const q of [-1, 1]) form(`M${q * 116} ${-610 + k * 60} q${q * 16} 24 0 36 q${-q * 16} -12 0 -36 Z`, '#8fd8ea', { w: 5, sa: 0 }); } } });
    sessel(540, 2080, 2.3, 1); licht(540, 1600, 700, '#fff0b0', 0.3);
  },
  // 27 Der Kumpel will auch nichts und bekommt etwas
  ({ t, p, w }) => {
    kamera(1.0, 1.05, p); const ich = w('Ich'), z = feder(t, ich, 0.4), raus = w('nichts') + 0.42, k = feder(t, raus, 0.55), hin = weich(t, w('Markier'), 0.5);
    ebene(0.6, () => { wohnzimmer(); poster(215, 380, 330, 380, ['WIE OFT', 'WAR ER', 'DA?'], { rot: -0.04, gr: 84, farbe: '#ffd23f' }); fenster(900, 380, 230, 300); });
    ebene(1, () => {
      figur('kumpel', { x: 720, y: 1480, s: 1.1, t, dreh: t > raus ? -0.6 : 0, mund: t > raus ? 'oh' : 'flach', brauen: t > raus ? 'hoch' : 'normal', gross: t > raus ? 1.3 : 1, blick: t > raus ? [-0.5, 0.5] : [0, 0], arme: t > raus ? [[-185, -640, 'offen', -1.9], [185, -640, 'offen', -1.2]] : [[92, -330, 'faust', -0.3], [-92, -310, 'faust', Math.PI + 0.3]] });
      if (z && t < raus) g(890, 440, z, 0, () => blase(0, 0, 320, 180, [''], [-90, 165])); tisch(1290);
      const x = mix(-200, 350, hin); if (k > 0) { amtDa(27); c.save(); c.beginPath(); c.rect(-400, -400, 2000, 1640); c.clip(); figur('amt', { x: x + 30, y: mix(1800, 1470, k), s: 0.9, t, ohneBeine: 1, mund: 'laecheln', brauen: 'hoch', blick: [0.3, 0], arme: [[-190, -430, 'faust', -1.8], [165, -450, 'offen', -1.1]], drueber: () => MAPPE(-215, -520, 0.95, -0.1) }); c.restore(); }
      schachtel(x, 1390, 1.15, { ohneDeckel: true }); const f = ab(t, raus, 1.3); if (f < 1) haube(x - f * 560, 1390 - 176 * 1.15 - Math.sin(f * 3.1) * 820, 1.15, -f * 7);
      const ab2 = weich(t, w('der'), 0.4); duGreift(x - 190 - ab2 * 360, 1310 + ab2 * 380, 1, { von: [-120, 2200], s: 1.5 });
    });
  },
];

function schreibtisch(t) {
  ebene(0.8, () => { c.fillStyle = verlauf(0, 0, 0, 1920, '#b56d26', '#7a4214'); c.fillRect(-400, -400, 1900, 2800); for (let i = 0; i < 9; i++) strich(`M-400 ${i * 240 + 40} Q300 ${i * 240 + 66} 1500 ${i * 240 + 20}`, 'rgba(60,25,5,.35)', 6);
    g(930, 300, 1, 0.16, () => { form(RR(-130, -230, 260, 470, 34), '#2b2b33', { w: 11 }); form(RR(-112, -210, 224, 430, 20), '#3b2a5c', { w: 0, sa: 0 }); wort('25:61', 0, -130, 84, '#fff4da'); form(RR(-98, -66, 196, 120, 14), '#fff4da', { w: 0, sa: 0 }); wort('Papa', -82, -38, 36, K, { aus: 'left', font: 'Patrick Hand' }); wort('„Brauch nix.“', 0, 12, 38, K, { font: 'Patrick Hand', max: 180 }); });
    g(150, 270, 1, 0, () => { form(EL(0, 0, 120), '#fff4da'); form(EL(0, 0, 90), '#4a250a', { w: 7, sa: 0 }); strich('M112 -40 C190 -50 190 60 108 52', K, 40); strich('M112 -40 C190 -50 190 60 108 52', '#fff4da', 22); });
    g(180, 1560, 1, 0.5, () => { strich('M0 0 L190 -60 M0 -60 L190 0', K, 34); strich('M0 0 L190 -60 M0 -60 L190 0', '#c9d0d4', 16); for (const y of [0, -60]) { strich(EL(-46, y, 44), K, 34); strich(EL(-46, y, 44), '#c9362a', 17); } }); });
}
function stiftHand(x, y) { strich(`M${x + 8} ${y - 10} L${x + 190} ${y - 300}`, K, 62); strich(`M${x + 40} ${y - 62} L${x + 190} ${y - 300}`, '#fff8e4', 40); strich(`M${x + 150} ${y - 236} L${x + 190} ${y - 300}`, '#c9362a', 40); strich(`M${x + 4} ${y} L${x + 26} ${y - 38}`, '#fff8e4', 18); du(x + 150, y + 30, -2.5, 'faust', { von: [1200, 2250], s: 1.9, biege: 40 }); g(x + 92, y - 84, 1.9, -0.9, () => { wuerste([W(22, 30, 46, -12, 6)], DU, 6); wuerste([W(22, 44, 26, 6, -16)], DU, 6); }); }
function nacht(t) {
  ebene(0.4, () => { c.fillStyle = verlauf(0, 0, 0, 1250, '#2a1a5e', '#8a3f86', '#ff8a4a'); c.fillRect(-400, -400, 1900, 1900); for (let i = 0; i < 40; i++) flaeche(EL(zuf(i) * 1080, zuf(i + 70) * 560, 3 + zuf(i + 5) * 4), '#fff4da', 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))); for (let i = 0; i < 9; i++) { const x = -80 + i * 140, h = 380 + zuf(i + 3) * 420; form(RR(x, 1250 - h, 130, h, 0), '#2b1a4f', { w: 7, sa: 0 }); for (let k = 0; k < 14; k++) if (zuf(i * 20 + k) > 0.45) flaeche(RR(x + 22 + (k % 2) * 52, 1290 - h + Math.floor(k / 2) * 60, 30, 34, 2), '#ffc95a'); } });
  ebene(1, () => { c.fillStyle = verlauf(0, 1250, 0, 1920, '#4a2f5f', '#241538'); c.fillRect(-400, 1250, 1900, 1400); strich('M-400 1250 H1500', K, 10); form(RR(-400, 1480, 1900, 26, 0), '#c9a86a', { w: 0, sa: 0 }); });
}
function halle(t, tag = 0) {
  ebene(0.5, () => { c.fillStyle = verlauf(0, 0, 0, 1300, '#6a3a8a', '#d9603a'); c.fillRect(-400, -400, 1900, 2000); for (let i = 0; i < 7; i++) { const x = -40 + i * 190; flaeche(RR(x, -50, 96, 1400, 0), '#fff4da', 0.08); } g(540, 300, 1, 0, () => { form(RR(-330, -120, 660, 240, 14), '#fff4da'); wort('NICHTS', 0, -36, 110, '#c9362a'); wort('nur 5 $', 0, 66, 76, K); }); c.fillStyle = '#4a2338'; c.fillRect(-400, 1240, 1900, 1400); strich('M-400 1240 H1500', K, 9); for (let i = 0; i < 12; i++) { const x = -60 + i * 110; form(POLY([x, 60], [x + 74, 60], [x + 37, 140]), ['#c9362a', '#fff4da', '#3f6fb0'][i % 3], { w: 6, sa: 0 }); } });
}

// ---------- Start: eine reine Funktion der Zeit ----------
export function start(tl, SZ, gesamt) {
  const cv = document.getElementById('drei'); cv.width = 1080; cv.height = 1920; c = cv.getContext('2d');
  const korn = document.createElement('canvas'); korn.width = 360; korn.height = 640; const kg = korn.getContext('2d'), bild = kg.createImageData(360, 640); for (let i = 0; i < bild.data.length; i += 4) { const v = 110 + zuf(i) * 90; bild.data[i] = v; bild.data[i + 1] = v * 0.9; bild.data[i + 2] = v * 0.7; bild.data[i + 3] = 255; } kg.putImageData(bild, 0, 0);
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (SZ.length !== SZENEN.length) throw new Error(`${SZ.length} Sätze, aber ${SZENEN.length} Bilder`);
  function zeichne(t) {
    let i = 0; while (i + 1 < SZ.length && t >= SZ[i + 1].start) i++;
    const s = SZ[i], dt = t - s.start, d = s.ende - s.start;
    const w = (x, n = 1) => { const a = s.w.filter(([y]) => norm(y) === norm(x)), b = a.length >= n ? a : s.w.filter(([y]) => norm(y).startsWith(norm(x))); if (!b[n - 1]) throw new Error(`Bild ${i + 1}: Wort „${x}“ fehlt`); return b[n - 1][1]; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1080, 1920);
    const stoss = i ? 1 + 0.035 * (1 - weich(dt, 0, 0.16)) : 1; // kleiner Ruck beim Schnitt
    c.translate(540, 960); c.scale(stoss, stoss); c.translate(-540, -960);
    SZENEN[i]({ t, dt, d, p: cl(dt / d), w });
    c.setTransform(1, 0, 0, 1, 0, 0);
    const v = c.createRadialGradient(540, 820, 520, 540, 900, 1350); v.addColorStop(0, 'rgba(70,25,0,0)'); v.addColorStop(1, 'rgba(70,25,0,.42)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
    c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.16; c.drawImage(korn, 0, 0, 1080, 1920); c.restore();
  }
  const z = { t: 0 }; tl.to(z, { t: gesamt, duration: gesamt, ease: 'none', onUpdate: () => zeichne(z.t) }, 0);
  zeichne(0);
  Promise.all(['Anton', 'Patrick Hand', 'Inter'].map((f) => document.fonts.load(`${f === 'Inter' ? 900 : 400} 40px '${f}'`, 'ÄÖÜäöüß€$★'))).finally(() => zeichne(z.t));
  window.__zeichne = zeichne; window.__amt = AMT; window.__SZ = SZ;
}
