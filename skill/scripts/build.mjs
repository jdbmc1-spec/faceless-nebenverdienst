#!/usr/bin/env node
// Baut aus <ordner>/video.mjs ein HyperFrames-Projekt: node build.mjs <ordner>
// video.mjs: export default (Z) => ({ szenen: [{ kapitel, text, preis?, bild: (s) => svg, anim?: [...] }] })
// Im Text markiert *Wort* ein Schlüsselwort (Akzentfarbe, unterstrichen).
// Einstellungen (Feedback 2026-12-06): Eine Szene ohne `kapitel` ist eine neue Einstellung im selben Kapitel
// (gleiche Kapitelnummer und -name, eigenes Bild, kein Whoosh). So geht „ein Satz = ein Bild“.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Z from '../lib/zeichnung.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
const ordner = path.resolve(process.argv[2] || '.');
const video = (await import(pathToFileURL(path.join(ordner, 'video.mjs')).href)).default(Z);
const stil = fs.readFileSync(path.join(hier, '../lib/stil.css'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (n) => +n.toFixed(3);
const NACHLAUF = video.nachlauf ?? 1.2;
// Vollbild (Feedback 2026-12-06, Analyse Eiskratzen): Bild füllt 1080 × 1920, Untertitel im Bild, Kapitel und Preis klein als Pille.
const VOLL = video.layout === 'vollbild';
const BILD_H = VOLL ? 1920 : 1450;

// Sprechzeit schätzen, solange es keine Stimme gibt: rund 3 Wörter pro Sekunde, ohne Pausen.
function dauerVon(wort) {
  const n = wort.replace(/[^\p{L}\p{N}]/gu, '').length;
  let d = 0.1 + n * 0.043;
  if (/[.!?]["“”]?$/.test(wort)) d += 0.16;
  else if (/[,:;]["“”]?$/.test(wort)) d += 0.06;
  return d;
}
const zerlege = (text) => text.trim().split(/\s+/).map((roh) => ({ text: roh.replace(/\*/g, ''), wichtig: roh.includes('*') }));

// Mit Stimme: echte Wortzeiten aus der Transkription (stimme/woerter.json, von transkript.mjs)
const wortDatei = path.join(ordner, 'stimme', 'woerter.json');
const mitTon = !process.argv.includes('--stumm') && fs.existsSync(wortDatei);
const spur = mitTon ? JSON.parse(fs.readFileSync(wortDatei, 'utf8')) : null;
let spurPos = 0;

let uhr = 0;
let kapName = '', kapNr = 0;
const szenen = video.szenen.map((s, i) => {
  const neuesKapitel = !!s.kapitel || i === 0;
  if (neuesKapitel) { kapName = s.kapitel ?? ''; kapNr++; }
  const woerter = zerlege(s.text);
  let start = uhr + (mitTon ? 0 : s.pause ?? 0); // stumm: `pause` = Stille vor der Szene (mit Stimme steckt sie in der Aufnahme)
  if (mitTon) {
    for (const w of woerter) {
      const g = spur[spurPos++];
      if (!g || g.text !== w.text) throw new Error(`Wortzeiten passen nicht zum Skript bei „${w.text}“ – transkript.mjs neu laufen lassen`);
      w.t0 = g.t0; w.t1 = g.t1;
    }
    if (i > 0) start = Math.max(uhr, woerter[0].t0 - 0.12); // Bildwechsel kurz vor dem ersten Wort
    uhr = woerter.at(-1).t1;
  } else {
    let t = start + 0.04;
    for (const w of woerter) { w.t0 = t; t += dauerVon(w.text) * (video.tempo ?? 1); w.t1 = t; }
    uhr = t + 0.08;
  }
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}.-]/gu, '').replace(/\.$/, '');
  const zeit = (bei) => {
    if (typeof bei === 'number') return start + bei;
    if (bei == null) return start;
    const [wort, nr = 1] = String(bei).split('#');
    const treffer = woerter.filter((x) => norm(x.text) === norm(wort) || norm(x.text).startsWith(norm(wort)));
    if (!treffer[nr - 1]) throw new Error(`Szene ${i + 1}: Wort "${bei}" nicht gefunden`);
    return treffer[nr - 1].t0;
  };
  return { ...s, nr: i + 1, kapitel: kapName, kapNr, neuesKapitel, woerter, start, zeit };
});
const gesamt = +(uhr + NACHLAUF).toFixed(2);
szenen.forEach((s, i) => { s.ende = i < szenen.length - 1 ? szenen[i + 1].start : gesamt; });

const tl = [];
// inherit statt visible: sonst bleibt ein eingeblendetes Element sichtbar, wenn seine Szene ausgeblendet wird
const zeige = (sel, t) => tl.push(`tl.set('${sel}',{visibility:'inherit'},${fmt(t)});`);
const pop = (sel, t, von = 0.4) => {
  zeige(sel, t);
  tl.push(`tl.fromTo('${sel}',{scale:${von},transformOrigin:'50% 50%'},{scale:1,duration:.28,ease:'back.out(2.4)'},${fmt(t)});`);
};

// Untertitel: Gruppen mit höchstens 4 Wörtern / 26 Zeichen, Satzende beendet die Gruppe.
function untertitel(s) {
  const gruppen = [];
  let z = [];
  // Hook (Feedback 2026-12-03): erster Satz von Szene 1 als eine Gruppe, ab Frame 0 komplett sichtbar. `hook: 'ganz'` = die ganze Szene, auch bei zwei Sätzen.
  // Ein Geräusch-Wort davor („Klack.“) gehört mit dazu (vidIQ 2026-12-12: Hook nicht in Stücken zeigen).
  let imHook = !!s.hook;
  for (const w of s.woerter) {
    const laenge = z.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (!imHook && z.length && (z.length >= 4 || laenge > 26)) { gruppen.push(z); z = []; }
    z.push(w);
    if (/[.!?:]["“”]?$/.test(w.text) && !(imHook && (/:$/.test(w.text) || z.length < 3 || (s.hook === 'ganz' && w !== s.woerter.at(-1))))) { gruppen.push(z); z = []; imHook = false; }
  }
  if (z.length) gruppen.push(z);
  // Kein einzelnes Restwort: „der Turbofrosch aus | dem Handyspiel.“ statt „… aus dem | Handyspiel.“
  gruppen.forEach((g, i) => { const v = gruppen[i - 1]; if (v?.length > 2 && !(s.hook && i < 2) && g.length === 1 && !/[.!?:]["“”]?$/.test(v.at(-1).text)) g.unshift(v.pop()); });
  return gruppen.map((gr, gi) => {
    const id = `ut${s.nr}_${gi}`;
    const ende = gruppen[gi + 1] ? gruppen[gi + 1][0].t0 : Math.min(s.ende, gr.at(-1).t1 + 0.6); // in Pausen bleibt kein alter Satz stehen
    const istHook = s.hook && gi === 0;
    tl.push(`tl.set('#${id}',{visibility:'visible'},${fmt(istHook && s.nr === 1 ? 0 : gr[0].t0)});tl.set('#${id}',{visibility:'hidden'},${fmt(ende)});`);
    const spans = gr.map((w, wi) => {
      const sid = `${id}_${wi}`;
      // gesprochenes Wort farbig, danach schwarz bzw. Akzent
      const naechstes = gr[wi + 1] ? gr[wi + 1].t0 : Math.min(ende, w.t1 + 0.25);
      tl.push(`tl.set('#${sid}',{attr:{class:'an jetzt'}},${fmt(w.t0)});tl.set('#${sid}',{attr:{class:'${w.wichtig ? 'an wichtig' : 'an'}'}},${fmt(Math.max(w.t0 + 0.05, naechstes))});`);
      return `<span id="${sid}">${esc(w.text)}</span>`;
    }).join(' ');
    return `<div class="ut${istHook ? ' hook' : ''}" id="${id}"${istHook && s.nr === 1 ? ' style="visibility:visible"' : ''}>${spans}</div>`;
  }).join('');
}

// Preis-Zähler oben rechts
const preisStufen = [];
let preisVorher = null;
szenen.forEach((s) => {
  const p = s.preis ?? preisVorher;
  if (p !== preisVorher) { preisStufen.push({ wert: p, t: s.preisBei ? s.zeit(s.preisBei) : s.start }); preisVorher = p; }
});
const preisHtml = preisStufen.map((p, i) => {
  const id = `preis${i}`;
  if (i > 0) tl.push(`tl.set('#preis${i - 1}',{display:'none'},${fmt(p.t)});`);
  tl.push(`tl.set('#${id}',{display:'inline'},${fmt(p.t)});`);
  if (i > 0) tl.push(`tl.fromTo('#${id}',{scale:1.6},{scale:1,duration:.3,ease:'back.out(2)'},${fmt(p.t)});`);
  return `<b id="${id}" style="display:none">${esc(p.wert ?? '–')}</b>`;
}).join('');

const animListe = [];
const toene = []; // Soundeffekte: { name, t }
const szenenHtml = szenen.map((s, i) => {
  const svg = s.bild(s);
  if (i > 0 && (s.whoosh ?? s.neuesKapitel)) toene.push({ name: 'whoosh', t: s.start });
  for (const tn of s.toene || []) toene.push({ name: tn.name, t: s.zeit(tn.bei) + (tn.versatz ?? 0), wo: `Kap ${s.nr} „${tn.bei}“` });
  for (const a of s.anim || []) {
    const t = s.zeit(a.bei) + (a.versatz ?? 0);
    const tonName = a.ton === false ? null : (a.ton ?? (a.typ === 'pop' ? 'pop' : null));
    if (tonName) toene.push({ name: tonName, t, lautstaerke: a.lautstaerke, wo: `Kap ${s.nr} ${a.id} „${a.bei}“` });
    animListe.push(`${fmt(t).toFixed(2)}s  Kap ${s.nr}  ${a.id} (${a.typ}) auf „${a.bei}“`);
    const sel = `#${a.id}`;
    if (a.typ === 'pop') pop(sel, t, a.von);
    else if (a.typ === 'zeige') zeige(sel, t);
    else if (a.typ === 'weg') tl.push(`tl.set('${sel}',{visibility:'hidden'},${fmt(t)});`);
    else if (a.typ === 'blende') { zeige(sel, t); tl.push(`tl.fromTo('${sel}',{opacity:0},{opacity:1,duration:${a.dauer ?? 0.8},ease:'power1.inOut'},${fmt(t)});`); }
    else if (a.typ === 'flug') {
      zeige(sel, t);
      const d = a.dauer ?? 0.7;
      tl.push(`tl.fromTo('${sel}',{x:0,y:0},{keyframes:[{x:${a.x / 2},y:${a.y / 2 - (a.hoehe ?? 200)},duration:${d / 2},ease:'power1.out'},{x:${a.x},y:${a.y},duration:${d / 2},ease:'power1.in'}]},${fmt(t)});`);
    } else if (a.typ === 'wackel') {
      const n = Math.max(1, Math.round((a.dauer ?? 1.2) / 0.12));
      tl.push(`tl.fromTo('${sel}',{rotation:-${a.grad ?? 4},transformOrigin:'50% 50%'},{rotation:${a.grad ?? 4},duration:.06,repeat:${n},yoyo:true,ease:'none'},${fmt(t)});`);
    } else if (a.typ === 'schieb') tl.push(`tl.to('${sel}',{x:${a.x ?? 0},y:${a.y ?? 0},duration:${a.dauer ?? 1},ease:'${a.ease ?? 'power1.inOut'}'},${fmt(t)});`);
    else throw new Error(`Unbekannte Animation ${a.typ}`);
  }
  // Leben: alle Figuren wippen leicht
  const dauer = s.ende - s.start;
  tl.push(`tl.fromTo('#sz${s.nr} .leben',{y:0},{y:-8,duration:.4,repeat:${Math.ceil(dauer / 0.4)},yoyo:true,ease:'sine.inOut'},${fmt(s.start)});`);
  // Kamera: langsamer Zoom
  const [ox, oy] = s.zoomPunkt || [540, BILD_H / 2];
  tl.push(`tl.fromTo('#k${s.nr}',{scale:1.03},{scale:${s.zoom ?? 1.09},transformOrigin:'${ox}px ${oy}px',duration:${fmt(dauer)},ease:'none'},${fmt(s.start)});`);
  if (i > 0) tl.push(`tl.set('#sz${s.nr}',{visibility:'visible'},${fmt(s.start)});`);
  if (i < szenen.length - 1) tl.push(`tl.set('#sz${s.nr}',{visibility:'hidden'},${fmt(s.ende)});`);
  const kopf = `<div class="kopf"><span class="kapitel"><i></i>${String(s.kapNr).padStart(2, '0')} / ${esc(s.kapitel)}</span></div>`;
  const bildHtml = `<div class="bild"><div class="kamera" id="k${s.nr}"><svg viewBox="0 0 1080 ${BILD_H}" width="1080" height="${BILD_H}">${svg}</svg></div></div>`;
  return `<section class="szene" id="sz${s.nr}" style="${i === 0 ? 'visibility:visible' : ''}">${VOLL ? bildHtml + kopf + untertitel(s) : kopf + untertitel(s) + bildHtml}</section>`;
}).join('\n');

const projekt = path.join(ordner, 'projekt');
fs.mkdirSync(projekt, { recursive: true });
let audioHtml = '';
if (mitTon) {
  fs.mkdirSync(path.join(projekt, 'ton'), { recursive: true });
  fs.copyFileSync(path.join(ordner, 'stimme', 'voice.mp3'), path.join(projekt, 'ton', 'voice.mp3'));
  audioHtml = `<audio id="stimme" src="ton/voice.mp3" data-start="0" data-duration="${gesamt}" data-track-index="1" data-volume="1"></audio>`;
}
// Soundeffekte und Musik-Teppich aus sounds/katalog.json
const tonOrdner = path.join(hier, '../sounds');
if (video.sounds !== false && fs.existsSync(path.join(tonOrdner, 'katalog.json'))) {
  const katalog = JSON.parse(fs.readFileSync(path.join(tonOrdner, 'katalog.json'), 'utf8'));
  fs.mkdirSync(path.join(projekt, 'ton'), { recursive: true });
  const kopiere = (name) => {
    if (!katalog[name]) throw new Error(`Sound "${name}" fehlt im Katalog`);
    fs.copyFileSync(path.join(tonOrdner, `${name}.mp3`), path.join(projekt, 'ton', `${name}.mp3`));
    return katalog[name];
  };
  const bett = typeof video.teppich === 'string' ? video.teppich : 'teppich'; // eigener Musik-Teppich je Video
  if (video.teppich !== false && katalog[bett]) {
    const k = kopiere(bett);
    for (let t = 0, n = 0; t < gesamt; t += k.dauer, n++) audioHtml += `\n<audio id="teppich${n}" src="ton/${bett}.mp3" data-start="${fmt(t)}" data-duration="${fmt(Math.min(k.dauer, gesamt - t))}" data-track-index="2" data-volume="${video.teppichLautstaerke ?? k.lautstaerke}"></audio>`;
  }
  toene.sort((a, b) => a.t - b.t);
  // Unter der Stimme leiser: `mitStimme: { alle: 0.65, boom: 0.32 }` in video.mjs, wirkt nicht auf die stumme Fassung
  const leiser = (name) => (mitTon && (video.mitStimme?.[name] ?? video.mitStimme?.alle)) || 1;
  const zuletzt = {};
  let spurNr = 0;
  toene.forEach((tn, i) => {
    if (zuletzt[tn.name] != null && tn.t - zuletzt[tn.name] < 0.15) return; // gleiche Sounds nicht stapeln
    zuletzt[tn.name] = tn.t;
    const k = kopiere(tn.name);
    const t = Math.max(0, tn.t);
    audioHtml += `\n<audio id="sfx${i}" src="ton/${tn.name}.mp3" data-start="${fmt(t)}" data-duration="${fmt(Math.min(k.dauer, gesamt - t))}" data-track-index="${3 + (spurNr++ % 8)}" data-volume="${fmt((tn.lautstaerke ?? k.lautstaerke) * leiser(tn.name))}"></audio>`;
  });
}
// 3D-Ebene (Test 2026-12-13): video.drei = Pfad zu einem Modul mit export start(tl, szenen, gesamt).
// Das Modul zeichnet per Three.js auf ein Canvas hinter Untertiteln und Pillen; die SVG-Bilder bleiben leer.
let dreiKopf = '', dreiCanvas = '', dreiSkript = '';
if (video.drei) {
  for (const f of ['three.js', 'RoundedBoxGeometry.js']) fs.copyFileSync(path.join(hier, '../lib/three', f), path.join(projekt, f));
  fs.cpSync(path.join(hier, '../lib/three/addons'), path.join(projekt, 'addons'), { recursive: true });
  fs.copyFileSync(video.drei, path.join(projekt, 'drei.mjs'));
  dreiKopf = `<script type="importmap">{"imports":{"three":"./three.js","three/addons/":"./addons/"}}</script><style>.szene{background:transparent}#drei{position:absolute;inset:0}</style>`;
  dreiCanvas = '<canvas id="drei" width="1080" height="1920"></canvas>';
  // Figuren-Ausschnitte (SVG aus den Kanal-Figuren) als <img>, damit sie vor dem ersten Bild geladen sind
  for (const [n, svg] of Object.entries(video.sprites || {})) {
    fs.writeFileSync(path.join(projekt, `spr_${n}.svg`), svg);
    dreiCanvas += `<img id="spr_${n}" src="spr_${n}.svg" style="display:none">`;
  }
  const sz = szenen.map((s) => ({ start: fmt(s.start), ende: fmt(s.ende), w: s.woerter.map((w) => [w.text, fmt(w.t0)]) }));
  dreiSkript = `<script type="module">import { start } from './drei.mjs'; start(window.__timelines.main, ${JSON.stringify(sz)}, ${gesamt}, ${JSON.stringify(video.dreiOpt ?? {})});</script>`;
}
const html = `<!doctype html>
<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="gsap.min.js"></script>
<style>${stil}</style>${video.css ? `<style>${video.css}</style>` : ''}${dreiKopf}</head>
<body><div id="root"${VOLL ? ' class="vollbild"' : ''} data-composition-id="main" data-start="0" data-duration="${Math.min(gesamt, video.bis ?? gesamt)}" data-width="1080" data-height="1920" data-fps="30">
${dreiCanvas}${szenenHtml}
${video.preis === false ? '' : `<div class="preis">PREIS ${preisHtml}</div>`}
${audioHtml}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${tl.join('\n')}
tl.set('#root',{opacity:1},${gesamt});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);
</script>${dreiSkript}</body></html>`;
fs.writeFileSync(path.join(projekt, 'index.html'), html);
fs.copyFileSync(path.join(hier, '../lib/gsap.min.js'), path.join(projekt, 'gsap.min.js')); // lokal, CDN ist im Render-Browser evtl. gesperrt
if (!fs.existsSync(path.join(projekt, 'hyperframes.json'))) fs.writeFileSync(path.join(projekt, 'hyperframes.json'), '{}\n');
const anzahl = szenen.reduce((n, s) => n + s.woerter.length, 0);
console.log(`Gebaut: ${projekt}`);
console.log(`Dauer ${gesamt}s · ${kapNr} Kapitel · ${szenen.length} Einstellungen (alle ${(gesamt / szenen.length).toFixed(1)} s) · ${anzahl} Wörter`);
console.log(`Kapitel-Start: ${szenen.map((s) => `${s.nr}@${s.start.toFixed(1)}`).join(' ')}`);
console.log(mitTon ? 'Timing: echte Wortzeiten aus stimme/woerter.json, Stimme als Tonspur' : 'Timing: geschätzt (stumm)');
if (process.argv.includes('--anim')) console.log('Animationen:\n  ' + animListe.join('\n  '));
console.log(`Soundeffekte: ${toene.length}${process.argv.includes('--anim') ? '\n  ' + toene.map((t) => `${t.t.toFixed(2)}s ${t.name}${t.wo ? ' ' + t.wo : ''}`).join('\n  ') : ''}`);
