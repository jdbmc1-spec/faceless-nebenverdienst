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
