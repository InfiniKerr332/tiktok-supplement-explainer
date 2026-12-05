import * as ep from 'EPISODE';
import { W, H, caption } from './kit.js';
const P = new URLSearchParams(location.search), post = (p, b) => fetch(p, { method: 'POST', body: b }), FPS = 60;
(async () => {
  const f = new FontFace('Cap', 'url(/font/Cap.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const D = await ep.load(), acc = mk(), A = acc.getContext('2d', { alpha: false }), fr = mk(), g = fr.getContext('2d', { alpha: false });
  // motion blur only while the camera moves fast (ep.blur(t) gives samples)
  const draw = (t) => {
    const n = ep.blur ? ep.blur(t) : 1;
    for (let i = 0; i < n; i++) { g.save(); ep.draw(g, t + (i / n) * 0.5 / FPS, D); g.restore(); A.globalAlpha = 1 / (i + 1); A.drawImage(fr, 0, 0); }
    A.globalAlpha = 1; caption(A, D.words, t, ep.KEY);
  };
  if (P.get('stills')) { let i = 0; const s = document.createElement('canvas'); s.width = 360; s.height = 640; const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; for (const x of P.get('stills').split(',')) { draw(+x); q.drawImage(acc, 0, 0, 360, 640); q.fillStyle = '#000'; q.fillRect(0, 0, 70, 30); q.fillStyle = '#fff'; q.font = '20px sans-serif'; q.fillText(x + 's', 6, 22); await post('/png/' + String(i++).padStart(3, '0'), await new Promise((r) => s.toBlob(r))); } return post('/done', ''); }
  const out = []; let size = 0, sent = Promise.resolve(), err; const flush = () => { if (!size) return; const b = new Blob(out.splice(0)); size = 0; sent = sent.then(() => post('/chunk', b)); };
  const enc = new VideoEncoder({ error: (e) => (err = e), output: (k) => { const b = new Uint8Array(k.byteLength); k.copyTo(b); out.push(b); size += b.length; if (size > 4e6) flush(); } });
  const cfg = { codec: 'avc1.640033', width: W, height: H, framerate: FPS, bitrate: 20e6, latencyMode: 'quality', avc: { format: 'annexb' } };
  enc.configure(cfg); const N = Math.round(ep.DUR * FPS), t0 = performance.now();
  for (let i = 0; i < N; i++) { if (err) throw err; draw(i / FPS); const v = new VideoFrame(acc, { timestamp: Math.round(i * 1e6 / FPS), duration: 16667 }); enc.encode(v, { keyFrame: i % 120 === 0 }); v.close(); while (enc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 2)); }
  await enc.flush(); flush(); await sent; await post('/log', `${N} frames in ${Math.round((performance.now() - t0) / 1000)}s`); await post('/done', '');
})().catch((e) => post('/fail', String(e?.stack ?? e)));
