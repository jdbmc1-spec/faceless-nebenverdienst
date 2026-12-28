// Zeitwerkzeuge ohne three.js, laufen im Browser und in Node.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ram = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const raus = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
export const rein = (t, a, b) => clamp((t - a) / (b - a)) ** 3;
export const feder = (t, a = 0, f = 2.6, d = 7) => (t < a ? 0 : 1 - Math.exp(-d * (t - a)) * Math.cos(2 * Math.PI * f * (t - a)));
export const nach = (t, a = 0, f = 3, d = 6) => (t < a ? 0 : Math.exp(-d * (t - a)) * Math.sin(2 * Math.PI * f * (t - a)));
export const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const zuf = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Zeilen des Skripts → Wörter mit Startzeit. Ohne Stimme nach Silben geschätzt, mit woerter.json ([{t0,t1}]) echt.
export function woerter(zeilen, echt, proSek = 2.74) {
  const alle = []; let n = 0;
  zeilen.forEach((z, r) => { const ws = z.split(' '), g = ws.map((w) => 0.5 + (w.match(/[aeiouyäöü]+/gi) ?? []).length + (/[.:?!]/.test(w) ? 1 : 0)), a = n / proSek, len = ws.length / proSek, su = g.reduce((x, y) => x + y, 0); let s = 0; ws.forEach((w, i) => { alle.push({ w, r, i, ab: a + (len * s) / su }); s += g[i]; }); n += ws.length; });
  if (echt) { if (echt.length !== alle.length) throw new Error(`Stimme hat ${echt.length} Wörter, Skript ${alle.length}`); alle.forEach((w, i) => (w.ab = echt[i].t0)); }
  return { alle, ende: echt ? echt.at(-1).t1 + 0.15 : n / proSek, ab: (r, i = 0) => alle.find((w) => w.r === r && w.i === i).ab };
}
