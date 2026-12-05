// node engine/render.mjs <episode_dir> <out.mp4|jpg> [--audio mix.wav] [--stills 0.5,3,8]
// Shop explainer renderer: headless Chrome draws <pN>/ep.js on a 1080x1920 canvas, WebCodecs encodes, ffmpeg muxes.
import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn, spawnSync, execFileSync } from 'child_process';
import esbuild from 'esbuild';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const A = process.argv.slice(2), opt = (k) => (A.includes(k) ? A[A.indexOf(k) + 1] : null), [ep, out] = A, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shop-')), t0 = Date.now();
const js = esbuild.buildSync({ entryPoints: [path.join(HERE, 'src/page.js')], bundle: true, write: false, format: 'iife', target: 'chrome120', alias: { EPISODE: path.resolve(ep, 'ep.js'), kit: path.join(HERE, 'src/kit.js') }, logLevel: 'error' }).outputFiles[0].text;
const raw = path.join(tmp, 'v.h264'), log = []; let end; const done = new Promise((r) => (end = r));
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') { const b = []; q.on('data', (d) => b.push(d)); q.on('end', () => { const d = Buffer.concat(b); if (u === '/chunk') fs.appendFileSync(raw, d); else if (u.startsWith('/png/')) fs.writeFileSync(path.join(tmp, u.slice(5).replace(/\D/g, '') + '.png'), d); else if (u === '/log') log.push('' + d); else if (u === '/done') end(null); else if (u === '/fail') end('' + d); s.end(); }); return; }
  if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end('<!doctype html><meta charset=utf-8><body style="margin:0"><script src="/app.js"></script>'); }
  if (u === '/app.js') { s.setHeader('content-type', 'text/javascript; charset=utf-8'); return s.end(js); }
  // files: /ep/... from the episode folder, /font/... from engine/assets
  const f = u.startsWith('/ep/') ? path.resolve(ep, u.slice(4)) : u.startsWith('/font/') ? path.join(HERE, 'assets', u.slice(6)) : '';
  if (!f || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const q = new URLSearchParams(); if (opt('--stills')) q.set('stills', opt('--stills'));
const bin = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((f) => f && fs.existsSync(f));
if (!bin) { console.error('Chrome/Edge not found: set CHROME=/path/to/chrome'); process.exit(1); }
const ch = spawn(bin, ['--headless=new', '--user-data-dir=' + path.join(tmp, 'p'), '--no-first-run', '--window-size=600,600', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `http://127.0.0.1:${srv.address().port}/?${q}`], { stdio: 'ignore' });
const k = setTimeout(() => end('timed out'), 10 * 60e3), e = await Promise.race([done, new Promise((r) => ch.on('exit', (c) => r('browser exit ' + c)))]);
clearTimeout(k); if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore' }); else ch.kill('SIGKILL'); srv.close(); srv.closeAllConnections();
try {
  if (e) throw new Error(e);
  if (opt('--stills')) { const n = opt('--stills').split(',').length; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, '%03d.png'), '-vf', `tile=${Math.min(n, 6)}x${Math.ceil(n / 6)}`, '-frames:v', '1', out]); }
  else { const au = opt('--audio'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-r', '60', '-i', raw, ...(au ? ['-i', au, '-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-movflags', '+faststart', out]); }
  console.log(out, log.join(' | '), Math.round((Date.now() - t0) / 1000) + 's');
} catch (x) { console.error('FAILED', String(x.message).slice(0, 800)); process.exitCode = 1; }
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
