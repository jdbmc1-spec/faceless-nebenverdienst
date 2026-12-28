// Schauspiel des Kumpels: eine Zeitleiste für alle Stile. Einheiten: Pixel, Ursprung = Mitte der Schultern, y nach unten.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ram = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const feder = (t, a, f = 2.6, d = 7) => (t < a ? 0 : 1 - Math.exp(-d * (t - a)) * Math.cos(2 * Math.PI * f * (t - a)));
export const nachschwung = (t, a, f = 3, d = 6) => (t < a ? 0 : Math.exp(-d * (t - a)) * Math.sin(2 * Math.PI * f * (t - a)));
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const DAUER = 5.7;
export const WORTE = [
  { ab: 0, bis: 1.8, hook: true, w: [['Dein', 0], ['Kumpel', 0.3], ['ist', 0.61], ['online', 0.76], ['eine', 1.14], ['Frau.', 1.36]] },
  { ab: 1.8, bis: 2.71, w: [['Du', 1.82], ['tippst.', 2.12]] },
  { ab: 2.71, bis: 4.07, w: [['Fünf', 2.73], ['Euro', 3.11], ['pro', 3.34], ['Nachricht.', 3.56]] },
  { ab: 4.07, bis: 9, w: [['Einen', 4.09], ['Kunden', 4.4], ['hält', 4.78], ['er', 5.0], ['geheim.', 5.16]] },
];
// Einstellungen: aufsetzen, Lippenstift nah, Profil, tippen, Geld, €-Augen, Handy auf dem Tisch, verstecken
export const SCHNITT = [0, 0.7, 1.33, 1.82, 2.71, 3.32, 4.07, 4.76];
export const einstellung = (t) => { let i = 0; while (i + 1 < SCHNITT.length && t >= SCHNITT[i + 1]) i++; return { i, dt: t - SCHNITT[i], q: clamp((t - SCHNITT[i]) / ((SCHNITT[i + 1] ?? DAUER) - SCHNITT[i])) }; };
export const NOTEN = [2.78, 3.02, 3.26]; // Scheine landen in der Hand
export const NACHRICHTEN = [1.92, 2.16, 2.4];

export function spiel(t) {
  const { i, dt } = einstellung(t);
  const z = { i, dt, t };
  // Perücke: hochgehalten, aufgesetzt, wippt nach
  const LAND = 0.3, f = clamp(t / LAND);
  z.per = { y: t < LAND ? -190 * (1 - f * f * f) - 12 * Math.sin(f * Math.PI) : -22 * Math.abs(nachschwung(t, LAND, 2.4, 9)), dreh: t < LAND ? 0.16 * Math.cos(t * 18) * (1 - f) : 0.05 * nachschwung(t, LAND, 3, 7) };
  z.druck = nachschwung(t, LAND, 3.2, 8) + 0.6 * nachschwung(t, 1.14, 3.4, 9) + 0.7 * nachschwung(t, 2.73, 3.4, 9) + 0.6 * nachschwung(t, NOTEN[1], 3.4, 9) + 0.6 * nachschwung(t, NOTEN[2], 3.4, 9) - 0.6 * nachschwung(t, 4.78, 3.2, 9) + 0.8 * nachschwung(t, 5.16, 3.4, 9);
  z.lid = t > 0.48 ? 1 : 0; z.lippen = ram(t, 0.76, 1.08);
  // Kopf: Neigung und Versatz, die Haare folgen verzögert
  const neig = (q) => { const e = einstellung(q).i; return e === 0 ? 0.03 * Math.sin(q * 9) : e === 1 ? 0.07 * Math.sin((q - 0.7) * 13) : e === 2 ? -0.1 : e === 3 ? 0.13 * Math.sin((q - 1.82) * 7.2) : e === 4 ? 0.09 * Math.sin((q - 2.71) * 21) : e === 5 ? 0.045 * Math.sin((q - 3.32) * 24) : 0.1 * (ram(q, 5.02, 5.1) * 2 - 1) * (1 - ram(q, 5.26, 5.36)); };
  z.kopf = { dreh: neig(t), x: neig(t) * 90, y: i === 4 ? -Math.abs(Math.sin(dt * 10.5)) * 22 : i === 5 ? -Math.abs(Math.sin(dt * 12)) * 8 : Math.sin(t * 3) * 3 };
  z.haar = clamp((neig(t) - neig(Math.max(0, t - 0.09))) * 420 + 46 * nachschwung(t, LAND, 2.4, 5) + 30 * nachschwung(t, 4.78, 2.6, 5), -70, 70);
  // Blinzeln, Blick, Brauen, Mund
  const zu = (a, d = 0.13) => (t > a && t < a + d ? Math.sin(((t - a) / d) * Math.PI) : 0);
  z.blinzel = Math.min(1, Math.max(zu(0.42, 0.16), zu(1.14, 0.18), i === 3 ? Math.max(0, Math.sin(dt * 19)) ** 0.6 : 0, zu(4.6)));
  z.blick = i === 0 ? [0, t < LAND ? -0.75 : 0] : i === 1 ? [0, 0.5] : i === 7 ? [t < 5.05 ? -0.95 : t < 5.3 ? 0.95 : 0, 0] : i === 3 ? [0.1, 0.2] : [0, 0];
  z.brauen = i === 0 ? (t < LAND ? 14 : 4) : i === 4 || i === 5 ? 20 : i === 7 ? 24 + 5 * Math.sin(t * 26) : i === 3 ? 10 : 6;
  z.euro = i === 5 ? clamp(feder(t, 3.36, 3, 9), 0, 1.25) : 0;
  z.mund = i === 0 ? (t < LAND ? 'zahn' : 'lach') : i <= 3 ? 'kuss' : i <= 5 ? 'lach' : 'pfeif';
  z.auf = i === 4 || i === 5 ? 0.75 + 0.25 * Math.sin(t * 22) : 1; // Mundöffnung
  z.schweiss = i === 7 ? clamp((t - 5.16) / 0.5) : 0;
  // Hände: L = links im Bild, R = rechts im Bild; [x, y, z nach vorn], Drehung
  const AN_L = [-222, z.per.y - 150, 60], AN_R = [222, z.per.y - 150, 60];
  let L, R, dL = 0, dR = 0; z.inL = z.inR = null; z.Rhinten = false;
  if (i === 0) { const w = ram(t, 0.36, 0.62); L = mix(AN_L, [-265, 330, 60], w); R = mix(AN_R, [240, -20, 110], w); dL = 0.25 * (1 - w) + 3.0 * w; dR = -0.25 * (1 - w) - 0.5 * w; if (t > 0.5) z.inR = 'stift'; }
  else if (i === 1) { const w = ram(t, 0.76, 1.08), a = ram(t, 1.1, 1.3); L = [-265, 330, 60]; dL = 3.0; R = mix([176 - w * 96 + Math.sin(w * Math.PI * 3) * 16, -66 + z.kopf.y, 165], [255, 70, 110], a); dR = -0.9; z.inR = 'stift'; }
  else if (i === 2) { L = [-265, 330, 60]; dL = 3.0; R = [215, -150, 70]; dR = -0.35; }
  else if (i === 3) { L = [-150 + z.kopf.x, 8, 130]; R = [150 + z.kopf.x, 8, 130]; dL = 0.35; dR = -0.35; }
  else if (i === 4) { const s = Math.abs(Math.sin(dt * 10.5)); R = [285, -170 - s * 40, 120]; dR = 0.12; z.inR = 'scheine'; const g = NOTEN.map((n) => nachschwung(t, n - 0.1, 2, 6)).reduce((a, b) => a + b, 0); L = [-280, -150 - g * 70, 110]; dL = -0.1; z.schreit = true; }
  else if (i === 5) { L = [-255, -60 + 18 * Math.sin(dt * 24), 100]; R = [262, -80 - 18 * Math.sin(dt * 24), 110]; dL = -0.1; dR = 0.1; z.inR = 'scheine'; }
  else { const w = ram(t, 4.84, 5.08); R = mix([215, -30, 120], [238, 300, -60], w); dR = 0.2 + w * 0.5; z.Rhinten = t > 4.93; z.inR = 'rosa'; const v = ram(t, 4.95, 5.15); L = mix([-265, 330, 60], [-250, -20 + Math.sin(t * 17) * 12, 110], v); dL = 3.0 * (1 - v) + 0.2 * Math.sin(t * 17) * v; }
  z.L = { h: L, dreh: dL }; z.R = { h: R, dreh: dR };
  z.scheine = NOTEN.filter((n) => t >= n).length; if (i > 4) z.scheine = 3;
  z.atem = Math.sin(t * 4) * 4;
  return z;
}
// Ellenbogen zu Schulter s und Hand h (seite: -1 links, 1 rechts); zu weite Ziele strecken den Arm
export function ellenbogen(s, h, seite, o = 215, u = 205) {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.max(1, Math.hypot(dx, dy)), k = Math.max(1, d / (o + u - 6)), a = o * k, b = u * k;
  const c = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), w = Math.atan2(dy, dx);
  const p = [w + c, w - c].map((q) => [s[0] + Math.cos(q) * a, s[1] + Math.sin(q) * a]).sort((m, n) => (seite * n[0] + 0.3 * n[1]) - (seite * m[0] + 0.3 * m[1]))[0]; // außen und unten gewinnt
  return [...p, ((s[2] ?? 0) + (h[2] ?? 0)) / 2];
}
