// P4 v2: DailyPlus Progot. Realistic inside-the-gut process; scenes zoom into each other (no hard cuts):
// lumen -> villi colony (meet them, digestion, junk + decline, three helps, prebiotics eat + divide, probiotics settle)
// -> lining cells (postbiotics: butyrate taken up by the lining) -> merge -> real pouch (~3 s) -> thriving colony -> basket -> reminder.
import { W, H, E, at, pop, lerp, clamp, img } from 'kit';
export const DUR = 54.4;
export const KEY = ['tiyan', 'trabahador', 'good', 'bacteria', 'mamantika', 'matamis', 'gulay', 'prebiotics', 'probiotics', 'postbiotics', 'dailyplus', '60', 'billion', 'yellow', 'basket', 'tubig', 'tulog'];
const BG = ['r_lumen', 'r_villi', 'r_cells'], SP = ['lacto', 'bifido', 'strep', 'inulin', 'butyrate', 'oil', 'sugar', 'fiber', 'fries', 'milktea', 'boba', 'donut', 'broccoli', 'water', 'pillow', 'pouch'];
function blurred(im, px, scale = .5) { const c = document.createElement('canvas'); c.width = Math.ceil(im.width * scale) + px * 4; c.height = Math.ceil(im.height * scale) + px * 4; const x = c.getContext('2d'); x.filter = `blur(${px}px)`; x.drawImage(im, px * 2, px * 2, im.width * scale, im.height * scale); c.k = c.height / (im.height * scale); return c; }
export async function load() {
  const ims = await Promise.all([...BG.map((n) => img(`/ep/art/${n}.png`)), ...SP.map((n) => img(`/ep/data/${n}.png`))]);
  const D = {}; [...BG, ...SP].forEach((n, i) => (D[n] = ims[i]));
  const words = await fetch('/ep/words.json').then((r) => r.json());
  const w = {}; words.forEach((x) => { let k = x[0].toLowerCase().replace(/[^a-z0-9-]/g, ''); while (k in w) k += '2'; w[k] = x[1]; });
  D.w = w; D.words = words.slice(0, words.findIndex((x) => /^Mahalagang/.test(x[0])));
  D.M = [D.lacto, D.bifido, D.strep]; D.Mb = D.M.map((m) => blurred(m, 4, .4)); D.Mbb = D.M.map((m) => blurred(m, 12, .5));
  D.villiBlur = blurred(D.r_villi, 16, .5);
  return D;
}
// ---------------- helpers ----------------
const INK = '#1b1b2e', YEL = '#FFD23C';
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g, s, x, y, size, col = '#fff', wt = 900) => { g.font = `${wt} ${size}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
const ease = (t, a, d, e = E.io) => at(t, a, d, e);
const win = (t, a, b, fi = .4, fo = .4) => at(t, a, fi, E.io) * (1 - at(t, b - fo, fo, E.io));
const bez2 = (p, q, r, u) => (1 - u) ** 2 * p + 2 * (1 - u) * u * q + u * u * r;
// image centred at (x,y), height h (blurred canvases carry their padding factor k)
function cen(g, im, x, y, h, rot = 0, sq = 1, a = 1) {
  if (a <= .003 || h <= 1) return; const hh = h * (im.k || 1), ww = im.width / im.height * hh;
  g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.rotate(rot); g.scale(1 / Math.sqrt(sq), sq); g.drawImage(im, -ww / 2, -hh / 2, ww, hh); g.restore();
}
function glow(g, x, y, r, a, col = '255,214,120') { if (a <= .003 || r <= 1) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); q.addColorStop(.4, `rgba(${col},${Math.min(1, a) * .4})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
const cover = (g, im) => { const s = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); };
const zoomAt = (g, z, fx, fy, rot = 0) => { g.translate(fx, fy); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); };
function dim(g, a, col = '20,6,18') { if (a > 0) { g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, 0, W, H); } }
function desat(g, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = a; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.restore(); }
function vignette(g, a) { if (a <= 0) return; const v = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(30,4,14,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
// floating mucus specks for depth, drifting all the time
function specks(g, t, a, n = 46, sp = 1) { if (a <= 0) return; for (let i = 0; i < n; i++) { const z = .3 + hash(i + 300) * 1.2, y = ((hash(i + 301) * (H + 200) - t * 22 * z * sp) % (H + 200) + H + 200) % (H + 200) - 100, x = hash(i + 302) * W + Math.sin(t * .5 + i) * 30 * z; glow(g, x, y, 6 + 16 * z, a * (z > 1.1 ? .25 : .5), '255,235,225'); } }

// ---------------- the microbes: Lactobacillus (rod), Bifidobacterium (Y), Streptococcus (chain) ----------------
const TY = [210, 220, 230];
const HERO = [[260, 640, 0], [800, 560, 1], [520, 930, 2], [190, 1150, 1], [880, 1080, 0], [600, 1680, 0], [250, 1760, 2], [900, 1760, 1]]; // homes avoid the caption band
const DIES = [2, 4, 5, 7], PARENT = { 2: 0, 4: 1, 5: 6, 7: 3 }; // a dead hero comes back as the twin of PARENT during prebiotics
const NC = 40;
const colony = Array.from({ length: NC }, (_, i) => { const z = .3 + Math.pow(hash(i), 1.6) * .95; return { i, ty: i % 3, z, x: hash(i + 1) * 1240 - 80, y: 200 + hash(i + 2) * 1700, ph: hash(i + 3) * 6.28, r0: hash(i + 4) * 6.28, dies: hash(i + 5) < .75, tD: 16.9 + hash(i + 6) * 3.6, tR: 23.4 + hash(i + 7) * 4.6 }; }).sort((a, b) => a.z - b.z);
const wander = (t, ph, z, amp = 1) => [Math.sin(t * .27 + ph) * 55 * z * amp + Math.sin(t * .71 + ph * 2) * 14 * z, Math.sin(t * .33 + ph * 1.7) * 38 * z * amp];
function microbe(g, D, ty, x, y, h, rot, t, ph, a = 1, z = 1) {
  const im = z < .58 ? D.Mb[ty] : z > 1.2 ? D.Mbb[ty] : D.M[ty];
  cen(g, im, x, y, h, rot, 1 + .045 * Math.sin(t * 5.5 + ph), a);
}

export function blur(t) { return (t > 5.55 && t < 6.35) || (t > 27.95 && t < 28.7) || (t > 34.4 && t < 35.0) || (t > 37.85 && t < 38.4) ? 5 : 1; }
export function draw(g, t, D) {
  g.fillStyle = '#2a0a14'; g.fillRect(0, 0, W, H);
  const T1 = ease(t, 5.55, .8), T2 = ease(t, 27.95, .75), PF = ease(t, 34.5, .45), PO = ease(t, 37.85, .45);
  if (t < 6.4) lumen(g, t, D, T1);
  if (t > 5.55 && t < 28.7) { g.save(); g.globalAlpha = T1 * (1 - T2); zoomAt(g, lerp(1.3, 1, T1) * lerp(1, 3.2, T2), W / 2, 1300); villi(g, t, D); g.restore(); }
  if (t > 27.95 && t < 35.0) { g.save(); g.globalAlpha = T2 * (1 - PF); zoomAt(g, lerp(1.3, 1, T2), W / 2, H / 2); cells(g, t, D); g.restore(); }
  if (t > 34.5 && t < 38.3) { g.save(); g.globalAlpha = PF * (1 - PO); product(g, t, D); g.restore(); }
  if (t > 37.85) { g.save(); g.globalAlpha = PO; closing(g, t, D); g.restore(); }
  glow(g, W / 2, 860, 1500, win(t, 34.3, 35.0, .3, .45), '255,255,255');
  glow(g, W / 2, 960, 1500, .85 * win(t, 37.8, 38.45, .15, .5), '255,255,255');
  vignette(g, (t > 34.7 && t < 37.9) ? 0 : .45);
}

// ---- 1. hook: inside the gut tunnel, what we ate travels down it ----
const VP = [540, 918];
function lumen(g, t, D, T1) {
  const w = D.w; g.save(); zoomAt(g, lerp(1.0, 1.4, ease(t, 0, 5.6, E.lin)) * lerp(1, 3.4, T1), VP[0], VP[1], Math.sin(t * .35) * .02 + t * .006); cover(g, D.r_lumen); g.restore();
  dim(g, .5 * win(t, w.puyat - .1, w.puyat + .75, .12, .45)); // "puyat": the light drains for a beat
  specks(g, t, .7 * (1 - T1), 40, 2.5);
  const fly = (im, t0, sx, sy, h0, spin) => { const f = clamp((t - t0) / 2.2); if (f <= 0 || f >= 1) return; const u = E.out(f);
    cen(g, im, lerp(sx, VP[0], u), lerp(sy, VP[1], u), h0 * Math.pow(.06, f), spin * f * 3, 1, Math.min(1, f * 6) * (1 - clamp((f - .8) * 5)) * (1 - T1)); };
  fly(D.fries, w.fast - .25, 980, 200, 900, .8); fly(D.milktea, w.milk - .2, 120, 300, 1000, -.6);
  for (let i = 0; i < 6; i++) fly(D.boba, w.milk + .05 + i * .07, 200 + hash(i) * 300, 420 + hash(i + 1) * 300, 160, 2);
  fly(D.donut, w.puyat - .5, 900, 1500, 850, 1.1);
}

// ---- 2. the villi and the colony ----
function villi(g, t, D) {
  const w = D.w, gloom = ease(t, 16.5, 4.2) * (1 - ease(t, w.kaya2 - .1, 1.0));
  g.save(); zoomAt(g, 1.06 + .03 * Math.sin(t * .4), W / 2 + Math.sin(t * .21) * 18, H / 2); cover(g, D.r_villi); g.restore();
  specks(g, t, .55, 50);
  // background colony: appears on "kilalanin" (far crowd on "bilyon-bilyong"); most fade by "kumonti"; regrow 23..28
  colony.forEach((c) => {
    const tA = c.z < .6 ? w['bilyon-bilyong'] + hash(c.i + 9) * .9 : w.kilalanin + hash(c.i + 9) * 1.3;
    let a = ease(t, tA, .6, E.out), sc = .4 + .6 * a;
    if (c.dies) { const d = ease(t, c.tD, .7), r = ease(t, c.tR, .9, E.out); a *= (1 - d) + r * d; sc *= lerp(1, .55, d * (1 - r)); }
    if (a <= .01) return; const [dx, dy] = wander(t * (1 - .6 * gloom), c.ph, c.z);
    microbe(g, D, c.ty, c.x + dx, c.y + dy, TY[c.ty] * .8 * c.z * sc, c.r0 + Math.sin(t * .4 + c.ph) * .35, t, c.ph, a * (c.z < .6 ? .75 : 1), c.z);
  });
  // ---- digestion: plant fibres drift in, bacteria latch on, the fibre comes apart and is absorbed ----
  const FIB = [[330, 820, .4, [0, 3]], [760, 1150, -.5, [1, 4]], [520, 1640, .15, [5, 6, 7]]];
  const fIn = ease(t, w.sila2 - .4, 1.0, E.out), brk = ease(t, w.tunawin + .1, 1.4, E.out), gone = ease(t, 14.4, 1.6);
  if (t > 11 && t < 16.4) FIB.forEach(([fx, fy, r, hs], k) => {
    const y = lerp(fy - 900, fy, fIn) + Math.sin(t * .8 + k) * 12, N = 5, im = D.fiber, L = 720, h = L * im.height / im.width;
    glow(g, fx, y, 380, .55 * (1 - gone), '255,240,190');
    for (let s = 0; s < N; s++) {
      const u = (s + .5) / N - .5, ang = r + brk * (hash(s + k * 9) - .5) * 1.4, off = brk * 70 * (s - (N - 1) / 2), shr = 1 - gone;
      const px = fx + Math.cos(r) * (u * L + off) + Math.sin(t * 2 + s) * 6 * brk, py = y + Math.sin(r) * (u * L + off) + brk * (hash(s + 7 * k) - .5) * 80;
      if (shr <= 0) continue; g.save(); g.globalAlpha *= shr; g.translate(px, py); g.rotate(ang); g.scale(shr, shr); g.drawImage(im, (s / N) * im.width, 0, im.width / N, im.height, -L / N / 2, -h / 2, L / N + 1, h); g.restore();
    }
    for (let s = 0; s < 14; s++) { const f = clamp((t - w.tunawin - .4 - s * .12) / 1.2); if (f <= 0 || f >= 1) continue; const hp = heroPos(hs[s % hs.length], t, D), u = E.io(f); glow(g, lerp(fx + (hash(s + k) - .5) * 300, hp[0], u), lerp(y + (hash(s + 3 + k) - .5) * 160, hp[1], u), 26, .9 * (1 - f), '255,230,150'); }
  });
  // ---- junk: oil droplets and sugar cubes rain through; everything goes sluggish and grey ----
  for (let i = 0; i < 9; i++) { const f = (t - (w.mamantika - .2 + i * .14)) / 3.4; if (f <= 0 || f >= 1) continue; cen(g, D.oil, 90 + hash(i + 70) * 900 + Math.sin(t * 1.2 + i) * 30, lerp(-150, H + 150, f), 110 + hash(i + 71) * 90, Math.sin(t + i) * .2, 1 + .06 * Math.sin(t * 7 + i)); }
  for (let i = 0; i < 8; i++) { const f = (t - (w.matamis - .2 + i * .15)) / 3.0; if (f <= 0 || f >= 1) continue; cen(g, D.sugar, 120 + hash(i + 80) * 860, lerp(-150, H + 150, f * f * .6 + f * .4), 120 + hash(i + 81) * 70, t * (1 + hash(i)) + i); }
  if (gloom > 0) { desat(g, .7 * gloom); dim(g, .42 * gloom); }
  // ---- "tatlong klase ng tulong": three ribbons of light (gold = pre, teal = pro, orange = post) ----
  const R = win(t, w.kaya2, w.probiotics + .4, .5, .8); if (R > 0) [['255,205,90', -1], ['110,235,210', 0], ['255,150,90', 1]].forEach(([col, k], i) => {
    const a = R * ease(t, w.tatlong + i * .22, .5) * (i === 0 ? 1 : 1 - ease(t, w.prebiotics - .2, .5)); if (a <= 0) return;
    const ph = t * 1.4 + i * 2, P = (u) => [540 + k * 300 * u + Math.sin(u * 7 + ph) * 90 * (1 - u * .3), lerp(-100, 1900, u)];
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [lw, al] of [[120, .12], [50, .25], [14, .8]]) { g.strokeStyle = `rgba(${col},${a * al})`; g.lineWidth = lw; g.beginPath(); for (let s = 0; s <= 40; s++) { const [x, y] = P(s / 40); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (let s = 0; s < 14; s++) { const [x, y] = P((t * .35 + s / 14 + i * .3) % 1); glow(g, x, y, 34, a * .9, col); } g.restore();
  });
  // ---- PREBIOTICS: golden inulin chains drift down; each survivor eats one, glows, then divides ----
  [0, 1, 3, 6].forEach((p, j) => { const t0 = w.prebiotics + .1 + j * .3, f = clamp((t - t0) / 1.0); if (f <= 0) return; const hp = heroPos(p, t, D), eat = clamp((t - t0 - 1.0) / .5);
    if (eat < 1) { const sx = hp[0] + (j % 2 ? 260 : -260), sy = hp[1] - 700, u = E.io(f), x = lerp(sx, hp[0], u), y = lerp(sy, hp[1] - 40, u); glow(g, x, y, 200, .75 * (1 - eat), '255,210,100'); cen(g, D.inulin, x, y, 280 * (1 - eat * .9), lerp(.6, 0, f) + Math.sin(t * 2 + j) * .2, 1, 1 - eat); }
    glow(g, hp[0], hp[1], 220, .55 * win(t, t0 + .9, t0 + 2.4, .3, .8), '255,210,100');
  });
  for (let i = 0; i < 10; i++) { const f = (t - (w.prebiotics + i * .2)) / 3; if (f <= 0 || f >= 1) continue; cen(g, D.inulin, 80 + hash(i + 90) * 920, lerp(-120, 1400, f), 150, t * .6 + i, 1, .85 * (1 - clamp((f - .7) * 3.3))); }
  // ---- PROBIOTICS: a stream of new live bacteria flows in from the top-left and settles on the villi ----
  for (let i = 0; i < 22; i++) {
    const t0 = w.probiotics - .1 + i * .07, f = clamp((t - t0) / 1.7); if (f <= 0) continue; const ty = i % 3;
    const ex = 90 + hash(i + 120) * 900, ey = hash(i + 121) < .5 ? 1040 + hash(i + 125) * 240 : 1580 + hash(i + 125) * 260;
    const sx = -250, sy = 150 + hash(i + 122) * 300, cx = 420 + hash(i + 123) * 300, cy = 420, Q = (v) => { const u = E.out(clamp(v)); return [bez2(sx, cx, ex, u), bez2(sy, cy, ey, u)]; };
    const [x, y] = Q(f), [dx, dy] = f >= 1 ? wander(t - t0 - 1.7, i, .6) : [0, 0], land = t - t0 - 1.7, sq = land > 0 ? 1 - .2 * Math.exp(-land * 7) * Math.cos(land * 22) : 1.12;
    if (f < 1) { for (let k = 1; k <= 3; k++) { const [x2, y2] = Q(f - k * .04); microbe(g, D, ty, x2, y2, 170, .8, t, i, .18 / k); } glow(g, x, y, 90, .5, '110,235,210'); }
    cen(g, D.M[ty], x + dx, y + dy, 170, lerp(.8, hash(i + 124) * 2 - 1, E.out(f)), sq, 1);
    if (land > 0 && land < .6) { g.save(); g.strokeStyle = `rgba(150,255,230,${.8 * (1 - land / .6)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 60 + land * 160, 0, 7); g.stroke(); g.restore(); }
  }
  HERO.forEach((_, k) => drawHero(g, t, D, k));
}
const divT = (k, D) => D.w.prebiotics + 1.6 + ({ 2: 0, 4: .3, 5: .9, 7: .6 }[k] ?? 0);
function heroPos(k, t, D) {
  const w = D.w, [hx, hy] = HERO[k], [dx, dy] = wander(t * (1 - .6 * ease(t, 16.5, 4) * (1 - ease(t, 21.2, 1))), k * 1.7, 1, 1.2);
  const F = { 0: [330, 820], 3: [330, 820], 1: [760, 1150], 4: [760, 1150], 5: [520, 1640], 6: [520, 1640], 7: [520, 1640] }[k];
  let x = hx + dx, y = hy + dy;
  if (F) { const g1 = ease(t, w.tumutulong - .1, 1.0) * (1 - ease(t, 15.4, 1.0)); x = lerp(x, F[0] + (hx - F[0]) * .45, g1); y = lerp(y, F[1] + (hy - F[1]) * .35, g1); }
  if (PARENT[k] !== undefined && t > divT(k, D) && t < divT(k, D) + 1.5) { const p = heroPos(PARENT[k], t, D), u = ease(t, divT(k, D), 1.5); x = lerp(p[0], x, u); y = lerp(p[1], y, u); }
  return [x, y];
}
function drawHero(g, t, D, k) {
  const w = D.w, ty = HERO[k][2], [x, y] = heroPos(k, t, D); let a = pop(t, w.kilalanin + .15 * k, .45), sc = 1;
  if (DIES.includes(k)) { const d = ease(t, w.kumonti - .4 + DIES.indexOf(k) * .2, .8), born = divT(k, D);
    if (t > born) { a = 1; sc = lerp(.6, 1, ease(t, born, 1.0, E.out)); } else { a *= 1 - d; sc = 1 - .4 * d; if (d > 0 && d < 1) for (let j = 0; j < 7; j++) glow(g, x + Math.cos(j) * d * 120, y + Math.sin(j) * d * 120, 18, .6 * (1 - d), '220,220,255'); } }
  let sq = 1; Object.entries(PARENT).forEach(([c, p]) => { if (p === k) { const b = divT(+c, D); sq *= 1 + .35 * win(t, b - .5, b + .25, .45, .25); } });
  if (a <= 0) return; if (sq > 1) glow(g, x, y, 190, (sq - 1) * 2, '255,220,130');
  cen(g, D.M[ty], x, y, 250 * sc, .6 * (k % 2 ? 1 : -1) + Math.sin(t * .5 + k) * .3, sq * (1 + .045 * Math.sin(t * 5.5 + k)), a);
  const hl = win(t, w.good - .1, w.good + 1.3, .25, .4); if (hl > 0) { g.save(); g.strokeStyle = `rgba(255,236,160,${.75 * hl * a})`; g.lineWidth = 5; g.setLineDash([16, 12]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(x, y, 150, 0, 7); g.stroke(); g.restore(); }
}

// ---- 3. postbiotics: at the gut lining, bacteria release butyrate and the lining cells take it up ----
const CB = Array.from({ length: 9 }, (_, i) => [110 + (i % 5) * 215 + (i >= 5 ? 105 : 0), 330 + (i >= 5 ? 250 : 0) + hash(i + 200) * 60, i % 3]);
const CELLT = Array.from({ length: 12 }, (_, i) => [90 + (i % 6) * 180 + hash(i + 210) * 60, 1120 + Math.floor(i / 6) * 480 + hash(i + 211) * 90]);
function cells(g, t, D) {
  const w = D.w; g.save(); zoomAt(g, 1.04 + .03 * Math.sin(t * .5), W / 2, H / 2); cover(g, D.r_cells); g.restore();
  specks(g, t, .4, 30);
  const lit = (j) => w.postbiotics + 2.3 + j * .23;
  CELLT.forEach(([x, y], j) => { const k = ease(t, lit(j), .6, E.out); if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 160 + 20 * Math.sin(t * 3 + j), .36 * k + .08 * Math.sin(t * 4 + j) * k, '255,170,90'); g.restore();
    const r = t - lit(j); if (r > 0 && r < .7) { g.save(); g.strokeStyle = `rgba(255,220,160,${.8 * (1 - r / .7)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 40 + r * 200, (40 + r * 200) * .45, 0, 0, 7); g.stroke(); g.restore(); } });
  const merge = ease(t, 32.5, 1.6);
  CB.forEach(([x, y, ty], i) => { const [dx, dy] = wander(t, i * 2.1, 1), work = 1 + .6 * win(t, w.postbiotics, 32.2, .5, .5); microbe(g, D, ty, x + dx, y + dy, 200 * (1 - .6 * merge), .4 * (i % 2 ? 1 : -1) + Math.sin(t * 1.5 * work + i) * .25, t * work, i, 1 - merge); });
  for (let j = 0; j < 24; j++) { const src = CB[j % CB.length], dst = CELLT[j % CELLT.length], t0 = w.postbiotics + .3 + j * .14, f = clamp((t - t0) / 1.9); if (f <= 0 || f >= 1) continue;
    const u = E.io(f), x = bez2(src[0], (src[0] + dst[0]) / 2 + (hash(j + 220) - .5) * 400, dst[0], u), y = bez2(src[1], (src[1] + dst[1]) / 2, dst[1], u), s = pop(t, t0, .35) * (1 - clamp((f - .85) / .15));
    glow(g, x, y, 80, .45 * s, '255,170,90'); cen(g, D.butyrate, x, y, 110 * s, t * 2 + j); }
  // "lahat ng tatlo": fibre, bacterium and butyrate spiral together into one point of light
  const m = ease(t, w.lahat - .1, .7, E.out); if (m > 0) { const conv = ease(t, w.produkto - .9, 1.0); dim(g, .45 * m);
    [[D.inulin, '255,205,90'], [D.lacto, '110,235,210'], [D.butyrate, '255,150,90']].forEach(([im, col], i) => {
      const a = i * 2.094 + t * (2 + conv * 5), r = lerp(900, lerp(330, 0, conv), m), x = W / 2 + Math.cos(a) * r, y = 860 + Math.sin(a) * r * .8;
      for (let k = 1; k <= 6; k++) { const a2 = a - k * .12; glow(g, W / 2 + Math.cos(a2) * r, 860 + Math.sin(a2) * r * .8, 60, .4 * (1 - k / 7) * m, col); }
      glow(g, x, y, 170, .6 * m, col); cen(g, im, x, y, 230 * (1 - .6 * conv) * pop(t, w.lahat - .1 + i * .15, .4), a); });
    glow(g, W / 2, 860, 300 + 600 * conv, conv * .9, '255,250,235'); }
}

// ---- 4. the real product, about 3 s, never redrawn ----
function product(g, t, D) {
  const P = D.pouch, q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dff1ff'); q.addColorStop(1, '#9fd0f2'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) glow(g, hash(i + 400) * W, ((hash(i + 401) * H - t * 40) % H + H) % H, 40 + hash(i + 402) * 60, .45, '255,255,255');
  const k = ease(t, 34.55, .8, E.out), h = 1150 * lerp(.85, 1, k), ph = P.width / P.height * h, cx = 540, cy = 900 + (1 - k) * 200;
  const fz = ease(t, 36.9, 1.0), zz = 1 + .7 * fz + 2.5 * ease(t, 37.85, .5, E.whip), fy = lerp(cy, cy - h / 2 + .52 * h, fz);
  g.save(); zoomAt(g, zz, cx, fy);
  glow(g, cx, cy, h * .8, .9, '255,255,255'); g.fillStyle = 'rgba(20,60,110,.2)'; g.beginPath(); g.ellipse(cx, cy + h / 2 + 30, ph * .55, 40, 0, 0, 7); g.fill();
  g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * 1.4) * .012 * (1 - fz)); g.drawImage(P, -ph / 2, -h / 2, ph, h); g.restore();
  const s = clamp((t - 35.2) / .9); if (s > 0 && s < 1) { g.save(); g.beginPath(); g.rect(cx - ph / 2, cy - h / 2, ph, h); g.clip(); const x = cx - ph + s * ph * 2.2, l = g.createLinearGradient(x - 120, 0, x + 120, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.5)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(cx - ph / 2, cy - h / 2, ph, h); g.restore(); }
  g.restore();
}

// ---- 5. back in the gut: the colony bursts out on "sixty billion" and thrives; real veg/water/pillow; basket; reminder ----
function closing(g, t, D) {
  const w = D.w, burst = ease(t, 37.95, 1.3, E.out), card = ease(t, w.mahalagang - .1, .6);
  g.save(); zoomAt(g, lerp(1.5, 1.08, burst) + .02 * Math.sin(t * .4), W / 2, H / 2); cover(g, D.r_villi); g.restore();
  if (card > 0) { g.save(); g.globalAlpha *= card; zoomAt(g, 1.1, W / 2, H / 2); cover(g, D.villiBlur); g.restore(); }
  specks(g, t, .55, 50); g.save(); g.globalAlpha *= 1 - .6 * card;
  colony.forEach((c) => { const [dx, dy] = wander(t, c.ph, c.z), u = clamp(burst * 1.15 - hash(c.i + 500) * .15);
    microbe(g, D, c.ty, lerp(W / 2, c.x + dx, u), lerp(900, c.y + dy, u), TY[c.ty] * .8 * c.z * lerp(.3, 1, u), c.r0 + Math.sin(t * .4 + c.ph) * .35 + (1 - u) * 3, t, c.ph, Math.min(1, u * 3) * (c.z < .6 ? .75 : 1), c.z); });
  HERO.forEach(([hx, hy, ty], k) => { const u = clamp(burst * 1.1 - k * .02), [dx, dy] = wander(t, k * 1.7, 1, 1.2);
    microbe(g, D, ty, lerp(W / 2, hx + dx, u), lerp(900, hy + dy, u), 250 * lerp(.3, 1, u), .6 * (k % 2 ? 1 : -1) + Math.sin(t * .5 + k) * .3 + (1 - u) * 3, t, k, Math.min(1, u * 3)); });
  const pl = t - w.dagdag; if (pl > 0 && pl < 1.6) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,220,140,${.5 * (1 - pl / 1.6)})`; g.lineWidth = 40; g.beginPath(); g.arc(W / 2, 960, pl * 900, 0, 7); g.stroke(); g.restore(); }
  g.restore();
  // real gulay, tubig, tulog inside glass bubbles
  [[D.broccoli, 220, 540, w.gulay2], [D.water, 540, 400, w.tubig], [D.pillow, 860, 540, w.tulog]].forEach(([im, x, y, t0], i) => {
    const k = pop(t, t0 - .05, .45), out = ease(t, w.yellow - .5, .7); if (k <= 0 || out >= 1) return; const yy = y + Math.sin(t * 1.6 + i) * 14 - out * 900, r = 150 * k;
    g.save(); g.globalAlpha *= 1 - out; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.save(); g.clip(); const s = r * 1.5 / Math.max(im.width, im.height); g.drawImage(im, x - im.width * s / 2, yy - im.height * s / 2, im.width * s, im.height * s); g.restore();
    g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, yy, r, 0, 7); g.stroke(); glow(g, x - r * .4, yy - r * .45, r * .35, .6, '255,255,255'); g.restore(); });
  const bk = pop(t, w.yellow - .1, .4) * (1 - card); if (bk > 0) { arrow(g, [[520, 1610], [420, 1560], [330, 1660]], ease(t, w.nasa2, .45) * (1 - card)); basket(g, 210, 1720, bk); }
  if (card > 0) { g.save(); g.globalAlpha *= card; const y0 = lerp(1500, 700, card); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; rr(g, 70, y0, 940, 560, 36); g.fillStyle = '#fffdf7'; g.fill(); g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    txt(g, 'MAHALAGANG PAALALA:', 540, y0 + 80, 58, '#c0392b');
    ['Ang DailyPlus Pre + Post +', 'Probiotics ay hindi gamot at', 'hindi dapat gamiting panggamot', 'sa anumang uri ng sakit.'].forEach((s, i) => txt(g, s, 540, y0 + 190 + i * 88, 54, INK, 800)); g.restore(); }
}
function basket(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 20; rr(g, -95, -95, 190, 190, 46); g.fillStyle = '#FFC21A'; g.fill(); g.shadowBlur = 0; g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-52, -18); g.lineTo(52, -18); g.lineTo(38, 48); g.lineTo(-38, 48); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-28, -18); g.lineTo(-10, -52); g.moveTo(28, -18); g.lineTo(10, -52); g.stroke(); g.restore(); }
function arrow(g, pts, k) { if (k <= 0) return; const P = (u) => [bez2(pts[0][0], pts[1][0], pts[2][0], u), bez2(pts[0][1], pts[1][1], pts[2][1], u)];
  g.save(); g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of [[34, INK], [20, YEL]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const [x, y] = P(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  if (k > .9) { const [x, y] = P(k), [x0, y0] = P(k - .05), a = Math.atan2(y - y0, x - x0); for (const [lw, c] of [[34, INK], [20, YEL]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - Math.cos(a - .6) * 60, y - Math.sin(a - .6) * 60); g.lineTo(x, y); g.lineTo(x - Math.cos(a + .6) * 60, y - Math.sin(a + .6) * 60); g.stroke(); } } g.restore(); }
