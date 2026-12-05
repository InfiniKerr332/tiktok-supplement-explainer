// Starter episode. Copy this folder to episodes/<name>/, then replace the placeholder scenes with real art
// (see examples/p5/ep.js for the full set of recipes). Renders as-is, so it doubles as a setup test:
//   node engine/render.mjs template template/test.mp4
import { W, H, E, at, pop, lerp, clamp, img } from 'kit';
export const DUR = 6;
export const KEY = ['tiyan'];
// word times (seconds) straight from words.json, written out by hand
const T = { hook: .3, two: 3.0 };
export async function load() {
  const D = {};
  // D.r_villi = await img('/ep/art/r_villi.png'); D.pouch = await img('/ep/data/pouch.png');
  const words = await fetch('/ep/words.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  const end = words.findIndex((x) => /^Mahalagang/.test(x[0])); D.words = end < 0 ? words : words.slice(0, end); // the reminder is shown on its card, not as captions
  return D;
}
// ---- helpers (same as the examples) ----
const ease = (t, a, d, e = E.io) => at(t, a, d, e);
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const zoomAt = (g, z, fx, fy, rot = 0) => { g.translate(fx, fy); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); };
function glow(g, x, y, r, a, col = '255,214,120') { if (a <= .003 || r <= 1) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); q.addColorStop(.4, `rgba(${col},${Math.min(1, a) * .4})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
function specks(g, t, a, n = 40, sp = 1) { for (let i = 0; i < n; i++) { const z = .3 + hash(i + 300) * 1.2, y = ((hash(i + 301) * (H + 200) - t * 22 * z * sp) % (H + 200) + H + 200) % (H + 200) - 100, x = hash(i + 302) * W + Math.sin(t * .5 + i) * 30 * z; glow(g, x, y, 6 + 16 * z, a * .5, '255,235,225'); } }

// ---- scenes: each draws the full frame; draw() blends neighbours with a zoom-through ----
const X = [[2.8, .7]];          // [start, duration] of each blend
const FOC = [[540, 960], [540, 960]]; // zoom focus of each scene
const SC = [sceneA, sceneB];
export function blur(t) { return X.some(([a, d]) => t > a && t < a + d) ? 5 : 1; }
export function draw(g, t, D) {
  g.fillStyle = '#2a0a14'; g.fillRect(0, 0, W, H);
  SC.forEach((fn, i) => {
    const a = i ? ease(t, X[i - 1][0], X[i - 1][1]) : 1, b = i < X.length ? ease(t, X[i][0], X[i][1]) : 0; if (a <= 0 || b >= 1) return;
    g.save(); g.globalAlpha = a * (1 - b); zoomAt(g, lerp(1.3, 1, a) * lerp(1, 3, b * b), ...FOC[i]); fn(g, t, D); g.restore();
  });
}
function sceneA(g, t, D) { // placeholder: replace with cover(g, D.r_lumen) etc.
  const q = g.createRadialGradient(540, 900, 50, 540, 900, 1200); q.addColorStop(0, '#ffd9c0'); q.addColorStop(1, '#a8323e'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  specks(g, t, .8, 50, 2); const k = pop(t, T.hook, .45); g.save(); g.translate(540, 900); g.scale(k, k); g.rotate(Math.sin(t * 2) * .2); g.fillStyle = '#7b4dff'; g.beginPath(); g.roundRect(-60, -170, 120, 340, 60); g.fill(); g.restore();
}
function sceneB(g, t, D) {
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#ffe3d3'); q.addColorStop(1, '#e88b84'); g.fillStyle = q; g.fillRect(0, 0, W, H); specks(g, t, .6);
  for (let i = 0; i < 12; i++) { const f = clamp((t - T.two - i * .08) / 1.2), x = lerp(540, 120 + (i % 4) * 280, E.out(f)), y = lerp(960, 600 + Math.floor(i / 4) * 300, E.out(f)); glow(g, x, y, 90 * f, .9, '120,230,200'); }
}
