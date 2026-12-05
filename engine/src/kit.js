// Shop explainer kit: easing, camera, image placement, captions, small drawn effects. Everything is a pure function of time.
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const bez = (x1, y1, x2, y2) => (x) => {
  x = clamp(x); let lo = 0, hi = 1, u = x;
  for (let i = 0; i < 24; i++) { const v = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
};
export const E = { io: bez(.65, 0, .35, 1), out: bez(.16, 1, .3, 1), whip: bez(.7, 0, .2, 1), lin: (x) => clamp(x) };
export const at = (t, t0, d, e = E.out) => (t <= t0 ? 0 : t >= t0 + d ? 1 : e((t - t0) / d));
export const pop = (t, t0, d = .35) => { const x = clamp((t - t0) / d); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }; // overshoot then settle
export const lerp = (a, b, u) => a + (b - a) * u;
export const img = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });

// camera keys {t, x, y, z, r, e}: (x,y) = point of the 1080x1920 world kept at screen centre, z = zoom, r = roll in degrees
export function cam(keys, t) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = a === b ? 0 : (E[b.e] ?? E.io)((t - a.t) / (b.t - a.t));
  const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)); // log zoom feels even
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z, r: lerp(a.r ?? 0, b.r ?? 0, u) };
}
export const apply = (g, c) => { g.translate(W / 2, H / 2); g.rotate(c.r * Math.PI / 180); g.scale(c.z, c.z); g.translate(-c.x, -c.y); };
// draw an image to fill the 1080x1920 world
export const cover = (g, im) => { const s = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); };
// a cut-out placed by its bottom centre, h tall, with squash/stretch sq (1 = none) and a soft floor shadow
export function sprite(g, im, x, y, h, { sc = 1, sq = 1, rot = 0, shadow = true } = {}) {
  if (sc <= 0) return; const w = im.width / im.height * h;
  g.save(); g.translate(x, y);
  if (shadow) { g.save(); g.scale(sc, sc * .25); g.fillStyle = 'rgba(80,40,30,.22)'; g.beginPath(); g.arc(0, 0, w * .38, 0, 7); g.fill(); g.restore(); }
  g.rotate(rot); g.scale(sc / Math.sqrt(sq), sc * sq); g.drawImage(im, -w / 2, -h, w, h); g.restore();
}
// "Z z z" drawn on, letter by letter, floating up
export function zzz(g, x, y, t, t0, s = 1) {
  ['Z', 'z', 'z'].forEach((ch, i) => {
    const k = pop(t, t0 + i * .18, .3); if (k <= 0) return; const f = (t - t0 - i * .18), dy = -f * 40;
    g.save(); g.translate(x + i * 70 * s + Math.sin(f * 3 + i) * 8, y - i * 80 * s + dy); g.scale(k * s * (1 - i * .15), k * s * (1 - i * .15));
    g.font = '900 150px Cap'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#1b1b2e'; g.strokeText(ch, 0, 0); g.fillStyle = '#ffffff'; g.fillText(ch, 0, 0); g.restore();
  });
}
// sweat drop that flicks off a point and falls
export function drop(g, x, y, t, t0, dir = 1) {
  const f = t - t0; if (f < 0 || f > .9) return; const a = 1 - clamp((f - .6) / .3);
  g.save(); g.globalAlpha = a; g.translate(x + dir * f * 120, y - 60 * Math.sin(Math.min(f, .5) * Math.PI) + f * f * 500); g.rotate(dir * .5);
  g.fillStyle = '#7fd3ff'; g.strokeStyle = '#1b1b2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(22, 0, 0, 16); g.quadraticCurveTo(-22, 0, 0, -34); g.fill(); g.stroke(); g.restore();
}
// marker circle drawn on (k 0..1)
export function ring(g, x, y, rx, ry, k, col = '#FFD23C', w = 16) {
  if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.beginPath();
  const n = Math.floor(80 * k); for (let i = 0; i <= n; i++) { const a = -2.3 + i / 80 * 6.9, q = 1 + .04 * Math.sin(a * 3) + i / 80 * .07; const px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.stroke(); g.restore();
}
// word-synced captions: groups of up to 3 words, keywords in yellow, each group pops in
export function caption(g, words, t, KEY = []) {
  if (!words?.length) return; const G = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; if (cur.length === 3 || !nx || nx[1] - w[2] > .15 || /[?!.,]$/.test(w[0])) { G.push(cur); cur = []; } });
  const grp = G.findLast((q) => q[0][1] - .05 <= t); if (!grp || t > grp.at(-1)[2] + .6) return;
  const k = pop(t, grp[0][1] - .05, .22), y = 1430;
  g.save(); g.font = '900 92px Cap'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const ws = grp.map((w) => w[0].replace(/[?!.,]/g, '').toUpperCase()), sp = 26, wid = ws.map((s) => g.measureText(s).width), tot = wid.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const sc = Math.min(1, 980 / tot) * (.85 + .15 * k); g.translate(W / 2, y); g.scale(sc, sc); let x = -tot / 2;
  ws.forEach((s, i) => { const on = t >= grp[i][1] - .03, key = KEY.includes(grp[i][0].replace(/[?!.,]/g, '').toLowerCase());
    g.globalAlpha = on ? 1 : .55; g.lineWidth = 20; g.strokeStyle = '#111'; g.strokeText(s, x, 0); g.fillStyle = key ? '#FFD23C' : '#fff'; g.fillText(s, x, 0); x += wid[i] + sp; });
  g.restore();
}
