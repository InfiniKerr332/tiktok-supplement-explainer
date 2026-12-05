// P5: "Ang biyahe ng kinain mo": DailyPlus Progot. One continuous journey, scenes zoom into each other:
// plate -> throat -> stomach acid (bite dissolves; most bacteria don't make it, a few do) -> gut tunnel -> villi (settle, eat fibre)
// -> lining cells (butyrate used) -> many arriving -> real pouch (~3.5 s) -> colony burst -> label line card -> no water / melts badge -> closing.
import { W, H, E, at, pop, lerp, clamp, img } from 'kit';
export const DUR = 67.8;
export const KEY = ['tanghali', 'sikmura', 'asido', 'durugin', 'good', 'bacteria', 'nakakalusot', 'bituka', 'fiber', 'gulay', 'katawan', 'nakakarating', 'dailyplus', '60', 'billion', 'cfu', 'stomach', 'acid', 'tubig', 'bibig', 'yellow', 'basket'];
const BG = ['r_plate', 'r_throat', 'r_stomach', 'r_lumen', 'r_villi', 'r_cells'], SP = ['lacto', 'bifido', 'strep', 'fiber', 'butyrate', 'inulin', 'water', 'broccoli', 'pouch'];
const T = { kinain: .47, sundan: 4.16, unang: 5.68, sikmura: 7.39, asido: 9.03, tapang: 10.26, durugin: 11.8, pero: 13.44, good: 15.12, marami: 16.42, hindi: 17.9, nakakalusot: 18.41, nakakalampas: 20.64, bituka: 22.08, tumitira: 23.58, nagtatrabaho: 25.0, kumakain: 25.8, fiber: 26.72, gumagawa: 28.66, ginagamit: 30.38, kaya: 31.73, marami2: 33.12, ito: 35.5, dailyplus: 36.48, sixty: 39.75, billion: 40.52, ayon: 42.14, ginawa: 43.76, stomach: 45.36, at: 46.5, tubig: 47.66, natutunaw: 48.58, bibig: 49.97, gulay2: 51.68, pagkain2: 53.05, dagdag: 54.02, team: 55.47, nasa: 56.2, yellow: 56.56, mahalagang: 57.94 };
function canvasOf(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
function blurred(im, px, scale = .5) { const c = canvasOf(Math.ceil(im.width * scale) + px * 4, Math.ceil(im.height * scale) + px * 4, (x) => { x.filter = `blur(${px}px)`; x.drawImage(im, px * 2, px * 2, im.width * scale, im.height * scale); }); c.k = c.height / (im.height * scale); return c; }
const grey = (im) => canvasOf(im.width, im.height, (x) => { x.filter = 'grayscale(1) brightness(.75) sepia(.35)'; x.drawImage(im, 0, 0); });
// soft round crop of an image (cx,cy,r in image px)
const disc = (im, cx, cy, r) => canvasOf(r * 2, r * 2, (x) => { x.drawImage(im, cx - r, cy - r, r * 2, r * 2, 0, 0, r * 2, r * 2); const q = x.createRadialGradient(r, r, r * .72, r, r, r); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = q; x.fillRect(0, 0, r * 2, r * 2); });
const crop = (im, x0, y0, w, h) => canvasOf(w, h, (x) => x.drawImage(im, x0, y0, w, h, 0, 0, w, h));
export async function load() {
  const ims = await Promise.all([...BG.map((n) => img(`/ep/art/${n}.png`)), ...SP.map((n) => img(`/ep/data/${n}.png`))]);
  const D = {}; [...BG, ...SP].forEach((n, i) => (D[n] = ims[i]));
  const words = await fetch('/ep/words.json').then((r) => r.json());
  D.words = words.slice(0, words.findIndex((x) => /^Mahalagang/.test(x[0])));
  D.M = [D.lacto, D.bifido, D.strep]; D.Mg = D.M.map(grey); D.Mb = D.M.map((m) => blurred(m, 4, .4)); D.Mbb = D.M.map((m) => blurred(m, 12, .5));
  D.villiBlur = blurred(D.r_villi, 16, .5);
  const P = D.r_plate; D.bite = disc(P, P.width * PLATE[0], P.height * PLATE[1], Math.round(P.width * .17)); D.plateDisc = disc(P, P.width / 2, P.height * PLATE[1], Math.round(P.width * .3));
  D.label = crop(D.pouch, 26, 592, 202, 30); // "DESIGNED TO SURVIVE STOMACH ACID" line of the real pouch
  D.badge = crop(D.pouch, 348, 78, 112, 112); // the real "Melts / no water needed" badge
  return D;
}
const PLATE = [.5, .5]; // food centre in the plate photo (fraction), tuned to the art
// ---------------- helpers ----------------
const INK = '#1b1b2e', YEL = '#FFD23C';
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g, s, x, y, size, col = '#fff', wt = 900) => { g.font = `${wt} ${size}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
const ease = (t, a, d, e = E.io) => at(t, a, d, e);
const win = (t, a, b, fi = .4, fo = .4) => at(t, a, fi, E.io) * (1 - at(t, b - fo, fo, E.io));
const bez2 = (p, q, r, u) => (1 - u) ** 2 * p + 2 * (1 - u) * u * q + u * u * r;
function cen(g, im, x, y, h, rot = 0, sq = 1, a = 1) { if (a <= .003 || h <= 1) return; const hh = h * (im.k || 1), ww = im.width / im.height * hh; g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.rotate(rot); g.scale(1 / Math.sqrt(sq), sq); g.drawImage(im, -ww / 2, -hh / 2, ww, hh); g.restore(); }
function glow(g, x, y, r, a, col = '255,214,120') { if (a <= .003 || r <= 1) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); q.addColorStop(.4, `rgba(${col},${Math.min(1, a) * .4})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
const cover = (g, im) => { const s = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); };
const zoomAt = (g, z, fx, fy, rot = 0) => { g.translate(fx, fy); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); };
function dim(g, a, col = '20,6,18') { if (a > 0) { g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, 0, W, H); } }
function vignette(g, a) { if (a <= 0) return; const v = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(30,4,14,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function specks(g, t, a, n = 46, sp = 1) { if (a <= 0) return; for (let i = 0; i < n; i++) { const z = .3 + hash(i + 300) * 1.2, y = ((hash(i + 301) * (H + 200) - t * 22 * z * sp) % (H + 200) + H + 200) % (H + 200) - 100, x = hash(i + 302) * W + Math.sin(t * .5 + i) * 30 * z; glow(g, x, y, 6 + 16 * z, a * (z > 1.1 ? .25 : .5), '255,235,225'); } }
const wander = (t, ph, z, amp = 1) => [Math.sin(t * .27 + ph) * 55 * z * amp + Math.sin(t * .71 + ph * 2) * 14 * z, Math.sin(t * .33 + ph * 1.7) * 38 * z * amp];
function microbe(g, D, ty, x, y, h, rot, t, ph, a = 1, z = 1) { const im = z < .58 ? D.Mb[ty] : z > 1.2 ? D.Mbb[ty] : D.M[ty]; cen(g, im, x, y, h, rot, 1 + .045 * Math.sin(t * 5.5 + ph), a); }
function ripple(g, x, y, r, a, col = '255,255,255', sy = .4) { if (a <= 0) return; g.save(); g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, r, r * sy, 0, 0, 7); g.stroke(); g.restore(); }
function bubbleCircle(g, x, y, r, im, a = 1, fit = 1.5) { if (r <= 1 || a <= 0) return; g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(255,255,255,.88)'; g.fill(); g.save(); g.clip(); const s = r * fit / Math.max(im.width, im.height); g.drawImage(im, x - im.width * s / 2, y - im.height * s / 2, im.width * s, im.height * s); g.restore();
  g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); glow(g, x - r * .4, y - r * .45, r * .35, .6, '255,255,255'); g.restore(); }
// a shared background colony (depth layers)
const colony = Array.from({ length: 40 }, (_, i) => { const z = .3 + Math.pow(hash(i), 1.6) * .95; return { i, ty: i % 3, z, x: hash(i + 1) * 1240 - 80, y: 200 + hash(i + 2) * 1700, ph: hash(i + 3) * 6.28, r0: hash(i + 4) * 6.28 }; }).sort((a, b) => a.z - b.z);
function drawColony(g, D, t, a, from = null, u = 1) { if (a <= 0) return; colony.forEach((c) => { const [dx, dy] = wander(t, c.ph, c.z), k = from ? clamp(u * 1.15 - hash(c.i + 500) * .15) : 1, x = from ? lerp(from[0], c.x + dx, k) : c.x + dx, y = from ? lerp(from[1], c.y + dy, k) : c.y + dy;
  microbe(g, D, c.ty, x, y, 168 * c.z * lerp(.3, 1, k), c.r0 + Math.sin(t * .4 + c.ph) * .35 + (1 - k) * 3, t, c.ph, a * Math.min(1, k * 3) * (c.z < .6 ? .75 : 1) * (from ? 1 : ease(t, colonyIn(c), .6, E.out)), c.z); }); }
const colonyIn = (c) => T.tumitira - .3 + hash(c.i + 9) * 1.4;

// ---------------- timeline ----------------
export function blur(t) { return [[4.3, 5.1], [7.0, 7.7], [19.6, 20.4], [22.0, 22.7], [28.4, 29.1], [31.5, 32.2], [35.4, 36.1], [39.3, 39.9]].some(([a, b]) => t > a && t < b) ? 5 : 1; }
// scene windows with zoom-through blends: [start, end, fn]; incoming settles from 1.3x, outgoing pushes to 3x
const X = [[4.3, .7], [7.0, .7], [19.6, .7], [22.0, .7], [28.4, .7], [31.5, .7], [35.4, .6], [39.3, .55]];
const SC = [plate, throat, stomach, lumen, villi, cells, stream, product, closing];
export function draw(g, t, D) {
  g.fillStyle = '#2a0a14'; g.fillRect(0, 0, W, H);
  SC.forEach((fn, i) => {
    const a = i ? ease(t, X[i - 1][0], X[i - 1][1]) : 1, b = i < X.length ? ease(t, X[i][0], X[i][1]) : 0; if (a <= 0 || b >= 1) return;
    g.save(); g.globalAlpha = a * (1 - b); const z = lerp(1.3, 1, a) * lerp(1, 3, b * b), f = FOC[i] || [W / 2, H / 2]; zoomAt(g, z, f[0], f[1]); fn(g, t, D); g.restore();
  });
  glow(g, W / 2, 900, 1500, win(t, 35.3, 36.1, .3, .5), '255,255,255');
  glow(g, W / 2, 960, 1500, .85 * win(t, 39.25, 39.95, .15, .5), '255,255,255');
  vignette(g, (t > 35.8 && t < 39.4) ? 0 : .45);
}
const FOC = [[540, 960], [540, 960], [560, 1000], [540, 918], [540, 1250], [540, 960], [540, 960], [540, 950], [540, 960]];

// ---- plate: lunch, the camera dives into a bite ----
function plate(g, t, D) {
  g.save(); zoomAt(g, lerp(1.0, 1.25, ease(t, 0, 4.3, E.lin)), W * PLATE[0], H * PLATE[1], Math.sin(t * .3) * .015); cover(g, D.r_plate); g.restore();
  glow(g, W * PLATE[0], H * PLATE[1], 330, .35 * win(t, T.kinain, 3.4, .3, .6), '255,240,200'); // the bite we follow
  const k = win(t, T.kinain - .1, 4.2, .3, .3); if (k > 0) { g.save(); g.strokeStyle = `rgba(255,255,255,${.9 * k})`; g.lineWidth = 7; g.setLineDash([22, 14]); g.lineDashOffset = -t * 50; g.beginPath(); g.arc(W * PLATE[0], H * PLATE[1], 230 + 10 * Math.sin(t * 3), 0, 7); g.stroke(); g.restore(); }
}
// ---- throat: falling down the esophagus behind the bite ----
function throat(g, t, D) {
  const u = ease(t, 4.3, 3.4, E.lin); g.save(); zoomAt(g, lerp(1, 1.5, u), W / 2, H / 2, Math.sin(t * .6) * .04); cover(g, D.r_throat); g.restore();
  specks(g, t, .6, 30, 4); // the bite tumbles ahead, shrinking into the dark
  cen(g, D.bite, W / 2 + Math.sin(t * 2) * 40, lerp(1150, 900, u), lerp(520, 120, E.out(u)), t * 1.6);
}
// ---- stomach: acid pool; the bite falls in and breaks down; bacteria arrive, most don't make it ----
const POOL = [600, 1180];
function stomach(g, t, D) {
  g.save(); zoomAt(g, 1.04 + .025 * Math.sin(t * .5), W / 2, H / 2); cover(g, D.r_stomach); g.restore();
  const acidA = .25 + .3 * win(t, T.asido - .1, T.tapang + 1, .3, .6) + .1 * Math.sin(t * 4);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, POOL[0], POOL[1] + 80, 620, acidA * .5, '200,230,60'); g.restore();
  // rising bubbles from the acid, more on "asido / tapang"
  const nb = 26 + Math.round(20 * win(t, T.asido, T.durugin + 1.6, .3, .6));
  for (let i = 0; i < nb; i++) { const per = 1.4 + hash(i + 40) * 1.2, ph = ((t + hash(i + 41) * per) % per) / per, x = 180 + hash(i + 42) * 780 + Math.sin(t * 2 + i) * 10, y = 1350 - hash(i + 43) * 280 - ph * 220, r = 6 + hash(i + 44) * 18;
    g.save(); g.globalAlpha = (1 - ph) * .8; g.strokeStyle = 'rgba(255,255,220,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(230,240,140,.18)'; g.fill(); g.restore(); }
  // the bite: falls in, splashes, sizzles, then breaks into pieces and dissolves
  const f = clamp((t - (T.sikmura - .3)) / .9), brk = ease(t, T.durugin, 1.2, E.out), gone = ease(t, T.durugin + .6, 1.6);
  if (f > 0 && gone < 1) { const y = f < 1 ? lerp(300, POOL[1], f * f) : POOL[1] + Math.sin(t * 2) * 8 + brk * 40;
    for (let s = 0; s < 6; s++) { const a = s * 1.047 + .3, im = D.bite, r = im.width / 2, sz = 230 * (1 - gone * .7);
      g.save(); g.globalAlpha *= 1 - gone; g.translate(POOL[0] + Math.cos(a) * brk * 140, y + Math.sin(a) * brk * 50); g.rotate(t * .4 + brk * (hash(s) - .5) * 2); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, sz / 2, a - .55, a + .55); g.closePath(); g.clip(); g.drawImage(im, -sz / 2, -sz / 2, sz, sz); g.restore(); }
    const land = t - (T.sikmura + .6); if (land > 0 && land < 1.2) for (let k = 0; k < 3; k++) ripple(g, POOL[0], POOL[1] + 60, 80 + (land - k * .15) * 380, .7 * (1 - land / 1.2) * (land > k * .15 ? 1 : 0), '240,255,180');
    glow(g, POOL[0], y, 200, .45 * win(t, T.asido, gone > .9 ? T.durugin + 2 : 99, .3, .5), '220,255,90'); }
  // bacteria arrive from above; on "hindi nakakalusot" most turn grey, shrink and dissolve; three glow and pass
  const NB = 12, SURV = [2, 6, 9];
  for (let i = 0; i < NB; i++) {
    const t0 = T.pero + .1 + i * .09; if (t < t0) continue; const ty = i % 3, hx = 120 + (i % 6) * 168 + (i >= 6 ? 84 : 0), hy = 560 + (i >= 6 ? 260 : 0) + hash(i + 60) * 60;
    const fin = E.out(clamp((t - t0) / 1.3)), [dx, dy] = wander(t, i * 1.3, .7), sink = ease(t, T.marami - .2, 1.6) * 260;
    let x = lerp(hx + (hash(i + 61) - .5) * 300, hx, fin) + dx, y = lerp(-200, hy, fin) + dy + sink, a = 1, sc = 1;
    const surv = SURV.includes(i), d = surv ? 0 : ease(t, T.hindi - .1 + hash(i + 62) * .9, .9);
    if (surv) { const go = ease(t, T.nakakalusot + .3, 1.6); x = lerp(x, 540 + (SURV.indexOf(i) - 1) * 160, go); y = lerp(y, 1150, go); glow(g, x, y, 170, .6 * ease(t, T.hindi + .2, .6), '170,255,200'); }
    sc = 1 - .5 * d; a = 1 - ease(t, T.hindi + .4 + hash(i + 62) * .9, .9);
    const rot = .5 * (i % 2 ? 1 : -1) + Math.sin(t * (1 + 2 * d) + i) * (.3 + d * .5);
    if (d < 1) cen(g, D.M[ty], x, y, 190 * sc, rot, 1, (1 - d) * a);
    if (d > 0) cen(g, D.Mg[ty], x, y, 190 * sc, rot, 1, Math.min(1, d * 2) * a);
    if (d > .2 && a > 0) for (let j = 0; j < 5; j++) { const r = d * (60 + j * 20); g.save(); g.globalAlpha = a * .7; g.strokeStyle = 'rgba(240,255,190,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x + Math.cos(j * 1.3 + i) * r, y + Math.sin(j * 1.3 + i) * r - d * 40, 6 + j * 2, 0, 7); g.stroke(); g.restore(); }
    const hl = win(t, T.good - .1, T.good + 1.2, .25, .4); if (hl > 0) { g.save(); g.strokeStyle = `rgba(255,236,160,${.75 * hl})`; g.lineWidth = 4; g.setLineDash([14, 10]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(x, y, 120, 0, 7); g.stroke(); g.restore(); }
  }
  g.save(); g.globalCompositeOperation = 'lighter'; specks(g, t, .3, 20, -1.5); g.restore();
}
// ---- tunnel: the survivors ride down into the intestine ----
const VP = [540, 918];
function lumen(g, t, D) {
  const u = ease(t, 19.6, 3.1, E.lin); g.save(); zoomAt(g, lerp(1, 1.6, u), VP[0], VP[1], Math.sin(t * .5) * .03); cover(g, D.r_lumen); g.restore(); specks(g, t, .6, 40, 3);
  [0, 1, 2].forEach((k) => { const f = E.io(clamp((t - 19.9 - k * .15) / 2.4)), x = lerp(540 + (k - 1) * 300, VP[0] + (k - 1) * 40, f), y = lerp(1500, VP[1] + 80, f), h = lerp(330, 110, f);
    for (let j = 1; j <= 4; j++) { const f2 = E.io(clamp((t - 19.9 - k * .15 - j * .06) / 2.4)); cen(g, D.M[[2, 0, 1][k]], lerp(540 + (k - 1) * 300, VP[0] + (k - 1) * 40, f2), lerp(1500, VP[1] + 80, f2), lerp(330, 110, f2), .4 + k, 1, .15 / j); }
    glow(g, x, y, h * .9, .5, '170,255,200'); cen(g, D.M[[2, 0, 1][k]], x, y, h, .4 + k + Math.sin(t * 2 + k) * .2); });
}
// ---- villi: the survivors settle, the colony works, eats fibre, releases butyrate ----
function villi(g, t, D) {
  g.save(); zoomAt(g, 1.06 + .03 * Math.sin(t * .4), W / 2 + Math.sin(t * .21) * 18, H / 2); cover(g, D.r_villi); g.restore(); specks(g, t, .55, 50);
  drawColony(g, D, t * (1 + .4 * win(t, T.nagtatrabaho, 28.4)), 1);
  // the three survivors land with a ripple
  [[300, 1100, 2], [760, 1050, 0], [540, 1700, 1]].forEach(([hx, hy, ty], k) => { const f = E.out(clamp((t - 22.1 - k * .2) / 1.3)), [dx, dy] = wander(t, k * 2, 1), land = t - 23.4 - k * .2;
    const x = lerp(540, hx, f) + dx * f, y = lerp(300, hy, f) + dy * f; glow(g, x, y, 200, .5 * (1 - ease(t, 25, 1)), '170,255,200'); cen(g, D.M[ty], x, y, 250, .5 * (k - 1) + Math.sin(t * .6 + k) * .3, land > 0 ? 1 - .2 * Math.exp(-land * 7) * Math.cos(land * 22) : 1);
    if (land > 0 && land < .7) ripple(g, x, y + 60, 60 + land * 260, .8 * (1 - land / .7), '170,255,220'); });
  // fibre from vegetables: drifts in, bacteria latch on, it comes apart and is absorbed
  const FIB = [[330, 760, .4], [760, 1180, -.5]], fIn = ease(t, T.kumakain - .3, 1.0, E.out), brk = ease(t, T.fiber + .4, 1.3, E.out), gone = ease(t, 27.9, 1.0);
  FIB.forEach(([fx, fy, r], k) => { if (fIn <= 0 || gone >= 1) return; const y = lerp(fy - 900, fy, fIn) + Math.sin(t * .8 + k) * 12, N = 5, im = D.fiber, L = 700, h = L * im.height / im.width;
    glow(g, fx, y, 360, .5 * (1 - gone), '255,240,190');
    for (let s = 0; s < N; s++) { const u = (s + .5) / N - .5, ang = r + brk * (hash(s + k * 9) - .5) * 1.4, off = brk * 70 * (s - (N - 1) / 2), shr = 1 - gone;
      g.save(); g.globalAlpha *= shr; g.translate(fx + Math.cos(r) * (u * L + off), y + Math.sin(r) * (u * L + off) + brk * (hash(s + 7 * k) - .5) * 80); g.rotate(ang); g.scale(shr, shr); g.drawImage(im, (s / N) * im.width, 0, im.width / N, im.height, -L / N / 2, -h / 2, L / N + 1, h); g.restore(); }
    for (let s = 0; s < 6; s++) { const a = s * 1.05 + k, ap = E.out(clamp((t - T.kumakain - .2 - s * .08) / 1)); cen(g, D.M[s % 3], fx + Math.cos(a) * lerp(500, 210, ap), y + Math.sin(a) * lerp(500, 120, ap), 150, a + 1.57, 1, ap * (1 - gone)); }
  });
  // "gumagawa": butyrate molecules pop out of the bacteria and drift down
  for (let j = 0; j < 14; j++) { const t0 = T.gumagawa - .3 + j * .06, f = clamp((t - t0) / 1.4); if (f <= 0) continue; const c = colony[(j * 7) % colony.length]; const x = c.x + (hash(j + 80) - .5) * 200, y = lerp(c.y, c.y + 500, E.in ? f : f * f);
    glow(g, x, y, 70, .5, '255,170,90'); cen(g, D.butyrate, x, y, 110 * pop(t, t0, .3), t * 2 + j); }
}
// ---- lining cells: butyrate is taken up and the cells glow warm ----
const CELLT = Array.from({ length: 12 }, (_, i) => [90 + (i % 6) * 180 + hash(i + 210) * 60, 1120 + Math.floor(i / 6) * 480 + hash(i + 211) * 90]);
function cells(g, t, D) {
  g.save(); zoomAt(g, 1.04 + .03 * Math.sin(t * .5), W / 2, H / 2); cover(g, D.r_cells); g.restore(); specks(g, t, .4, 30);
  CELLT.forEach(([x, y], j) => { const t1 = 29.6 + j * .14, k = ease(t, t1, .6, E.out); if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 160 + 20 * Math.sin(t * 3 + j), .36 * k + .08 * Math.sin(t * 4 + j) * k, '255,170,90'); g.restore(); } const r = t - t1; if (r > 0 && r < .7) ripple(g, x, y, 40 + r * 200, .8 * (1 - r / .7), '255,220,160', .45); });
  for (let j = 0; j < 22; j++) { const dst = CELLT[j % 12], t0 = 28.3 + j * .07, f = clamp((t - t0) / 1.5); if (f <= 0 || f >= 1) continue; const sx = 100 + hash(j + 90) * 880, u = E.io(f), x = bez2(sx, (sx + dst[0]) / 2, dst[0], u), y = bez2(150, 600, dst[1], u), s = 1 - clamp((f - .85) / .15);
    glow(g, x, y, 80, .45 * s, '255,170,90'); cen(g, D.butyrate, x, y, 110 * s, t * 2 + j); }
  for (let i = 0; i < 7; i++) { const [dx, dy] = wander(t, i * 2.1, 1); microbe(g, D, i % 3, 120 + i * 140 + dx, 380 + (i % 2) * 180 + dy, 180, .4 * (i % 2 ? 1 : -1) + Math.sin(t * 2 + i) * .25, t * 1.5, i); }
}
// ---- "mas maganda kung marami ang nakakarating": a big stream pours in and the colony fills up ----
function stream(g, t, D) {
  g.save(); zoomAt(g, 1.1 + .03 * Math.sin(t * .4), W / 2, H / 2); cover(g, D.r_villi); g.restore(); specks(g, t, .55, 50);
  drawColony(g, D, t, 1);
  for (let i = 0; i < 46; i++) { const t0 = T.marami2 - .6 + i * .05, f = clamp((t - t0) / 1.6); if (f <= 0) continue; const ty = i % 3, ex = 60 + hash(i + 120) * 960, ey = hash(i + 121) < .5 ? 300 + hash(i + 125) * 950 : 1560 + hash(i + 125) * 300;
    const Q = (v) => { const u = E.out(clamp(v)); return [bez2(540 + (hash(i + 122) - .5) * 200, 540 + (hash(i + 123) - .5) * 500, ex, u), bez2(-200, 500, ey, u)]; };
    const [x, y] = Q(f), [dx, dy] = f >= 1 ? wander(t - t0 - 1.6, i, .6) : [0, 0];
    if (f < 1) { for (let k = 1; k <= 3; k++) { const [x2, y2] = Q(f - k * .05); cen(g, D.M[ty], x2, y2, 160, 1.2, 1, .15 / k); } glow(g, x, y, 80, .45, '170,255,220'); }
    cen(g, D.M[ty], x + dx, y + dy, 160, lerp(1.2, hash(i + 124) * 2 - 1, E.out(f))); }
}
// ---- the real pouch (~3.5 s), never redrawn ----
function product(g, t, D) {
  const P = D.pouch, q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dff1ff'); q.addColorStop(1, '#9fd0f2'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) glow(g, hash(i + 400) * W, ((hash(i + 401) * H - t * 40) % H + H) % H, 40 + hash(i + 402) * 60, .45, '255,255,255');
  const k = ease(t, 35.5, .8, E.out), h = 1150 * lerp(.85, 1, k), ph = P.width / P.height * h, cx = 540, cy = 900 + (1 - k) * 200;
  const fz = ease(t, 38.2, 1.0), zz = 1 + .75 * fz, fy = lerp(cy, cy - h / 2 + .505 * h, fz);
  g.save(); zoomAt(g, zz, cx, fy);
  glow(g, cx, cy, h * .8, .9, '255,255,255'); g.fillStyle = 'rgba(20,60,110,.2)'; g.beginPath(); g.ellipse(cx, cy + h / 2 + 30, ph * .55, 40, 0, 0, 7); g.fill();
  g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * 1.4) * .012 * (1 - fz)); g.drawImage(P, -ph / 2, -h / 2, ph, h); g.restore();
  const s = clamp((t - 36.4) / .9); if (s > 0 && s < 1) { g.save(); g.beginPath(); g.rect(cx - ph / 2, cy - h / 2, ph, h); g.clip(); const x = cx - ph + s * ph * 2.2, l = g.createLinearGradient(x - 120, 0, x + 120, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.5)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(cx - ph / 2, cy - h / 2, ph, h); g.restore(); }
  g.restore();
}
// ---- closing: colony bursts out on "sixty billion"; the label line; no water / melts; veg + meals; basket; reminder ----
function closing(g, t, D) {
  const burst = ease(t, 39.4, 1.3, E.out), card = ease(t, T.mahalagang - .1, .6), soft = Math.max(win(t, T.ginawa - .3, 50.4, .5, .5), card);
  g.save(); zoomAt(g, lerp(1.5, 1.08, burst) + .02 * Math.sin(t * .4), W / 2, H / 2); cover(g, D.r_villi); g.restore();
  if (soft > 0) { g.save(); g.globalAlpha *= soft; zoomAt(g, 1.1, W / 2, H / 2); cover(g, D.villiBlur); g.restore(); }
  specks(g, t, .55, 50); g.save(); g.globalAlpha *= 1 - .6 * soft; drawColony(g, D, t, 1, [540, 900], burst);
  const pl = t - T.dagdag; if (pl > 0 && pl < 1.6) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,220,140,${.5 * (1 - pl / 1.6)})`; g.lineWidth = 40; g.beginPath(); g.arc(W / 2, 960, pl * 900, 0, 7); g.stroke(); g.restore(); }
  g.restore();
  // "ayon sa pakete": the real label line, enlarged from the pouch photo, underlined on "stomach acid"
  const lc = win(t, T.ginawa - .1, 46.4, .45, .4); if (lc > 0) { const y = lerp(820, 760, lc), lw = 920, lh = lw * D.label.height / D.label.width;
    g.save(); g.globalAlpha *= lc; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; rr(g, 40, y - lh / 2 - 90, 1000, lh + 180, 34); g.fillStyle = '#fff'; g.fill(); g.shadowBlur = 0;
    txt(g, 'NAKASULAT SA PAKETE:', 540, y - lh / 2 - 45, 40, '#2a6fd1', 800); g.drawImage(D.label, 540 - lw / 2, y - lh / 2, lw, lh);
    const ul = ease(t, T.stomach - .1, .5, E.out); if (ul > 0) { g.strokeStyle = YEL; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(540 - lw / 2 + lw * .58, y + lh / 2 + 22); g.lineTo(540 - lw / 2 + lw * (.58 + .4 * ul), y + lh / 2 + 22); g.stroke(); }
    g.restore(); }
  // no water needed: a real glass gets crossed out, then the real "Melts" badge with melting sparkles
  const wk = pop(t, T.at - .05, .4) * (1 - ease(t, T.natutunaw - .2, .5)); if (wk > 0) { bubbleCircle(g, 540, 760, 220 * wk, D.water); const xk = ease(t, T.tubig - .1, .4, E.out); if (xk > 0) { g.save(); g.strokeStyle = '#e53935'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(540 - 150, 760 - 150); g.lineTo(540 - 150 + 300 * xk, 760 - 150 + 300 * xk); g.stroke(); g.restore(); } }
  const bk = pop(t, T.natutunaw - .15, .45) * (1 - ease(t, 50.3, .5)); if (bk > 0) { glow(g, 540, 760, 420, .6 * bk, '255,255,255'); bubbleCircle(g, 540, 760, 240 * bk, D.badge, 1, 2.05);
    for (let i = 0; i < 26; i++) { const f = ((t - T.natutunaw) * .7 + hash(i + 600)) % 1, a = i * 2.4; if (t < T.natutunaw) break; glow(g, 540 + Math.cos(a) * (250 + f * 160), 760 + Math.sin(a) * (250 + f * 160) - f * 120, 16, .9 * (1 - f) * bk, '255,255,255'); } }
  // veg and proper meals: real broccoli and the real lunch plate in glass bubbles
  [[D.broccoli, 300, 560, T.gulay2, 1.5], [D.plateDisc, 780, 560, T.pagkain2, 2.0]].forEach(([im, x, y, t0, fit], i) => { const k = pop(t, t0 - .05, .45), out = ease(t, T.yellow - .5, .7); if (k > 0 && out < 1) bubbleCircle(g, x, y + Math.sin(t * 1.6 + i) * 14 - out * 900, 170 * k, im, 1 - out, fit); });
  const bb = pop(t, T.yellow - .1, .4) * (1 - card); if (bb > 0) { arrow(g, [[520, 1610], [420, 1560], [330, 1660]], ease(t, T.nasa, .45) * (1 - card)); basket(g, 210, 1720, bb); }
  if (card > 0) { g.save(); g.globalAlpha *= card; const y0 = lerp(1500, 700, card); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; rr(g, 70, y0, 940, 560, 36); g.fillStyle = '#fffdf7'; g.fill(); g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    txt(g, 'MAHALAGANG PAALALA:', 540, y0 + 80, 58, '#c0392b');
    ['Ang DailyPlus Pre + Post +', 'Probiotics ay hindi gamot at', 'hindi dapat gamiting panggamot', 'sa anumang uri ng sakit.'].forEach((s, i) => txt(g, s, 540, y0 + 190 + i * 88, 54, INK, 800)); g.restore(); }
}
function basket(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 20; rr(g, -95, -95, 190, 190, 46); g.fillStyle = '#FFC21A'; g.fill(); g.shadowBlur = 0; g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-52, -18); g.lineTo(52, -18); g.lineTo(38, 48); g.lineTo(-38, 48); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-28, -18); g.lineTo(-10, -52); g.moveTo(28, -18); g.lineTo(10, -52); g.stroke(); g.restore(); }
function arrow(g, pts, k) { if (k <= 0) return; const P = (u) => [bez2(pts[0][0], pts[1][0], pts[2][0], u), bez2(pts[0][1], pts[1][1], pts[2][1], u)];
  g.save(); g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of [[34, INK], [20, YEL]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const [x, y] = P(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  if (k > .9) { const [x, y] = P(k), [x0, y0] = P(k - .05), a = Math.atan2(y - y0, x - x0); for (const [lw, c] of [[34, INK], [20, YEL]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - Math.cos(a - .6) * 60, y - Math.sin(a - .6) * 60); g.lineTo(x, y); g.lineTo(x - Math.cos(a + .6) * 60, y - Math.sin(a + .6) * 60); g.stroke(); } } g.restore(); }
