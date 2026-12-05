"""sfx.py <cues.json> <dur> <out.wav> <voice.wav> [--border A|B|C] : layered technical palette. No music, no pen sounds.
Sounds: engine/sfx/kit (CC0, every file has a measured sync point and loudness) and engine/sfx/ui (CC0). Music is mixed in separately (see SKILL.md).
A cue is [time, key, gain dB, duration]. A key is a stack of layers, so one action = low body + crisp top + short tail.
  sound.py --list            every key and its layers"""
import sys, os, json, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(H, 'sfx', 'kit') + '/'; UI = os.path.join(H, 'sfx', 'ui') + '/'; SR = 48000
DB = {s['id']: s for s in json.load(open(KIT + 'sounds.json', encoding='utf8'))['sounds']}
# layer: (sound, gain dB, where, filter). where: 'at' sync point on the cue, 'end' sync point on cue+duration,
#        'fit' starts on the cue and is stretched a little or cut to the duration, or a number of seconds after the cue
BORDER = {
    'A': [('bass-808-short', -3, 'at', 'lowpass=f=420'), ('digital-process-subtle', 1, 'fit', ''), ('data-number-land', -3, 'end', ''), ('bass-808-short', -8, 'end', 'lowpass=f=300')],   # pulses, bass on both ends
    'B': [('bass-sub-drop-short', -6, 'at', ''), ('digital-scan-clear', -3, 'fit', ''), ('shimmer-short-soft', -2, 'end', ''), ('impact-light-firm', 0, 'end', '')],                       # clean rising scan
    'C': [('riser-1s-soft', 1, 'end', ''), ('bass-808-short', -2, 'end', 'lowpass=f=420'), ('mechanical-latch-light', 0, 'end', '')],                                                     # swell into a bass hit
}
K = {
    'border': BORDER['A'],
    'fill': [('whoosh-medium-soft', 1, 'at', ''), ('impact-medium-soft', -4, .16, '')],
    'pop': [('pop-medium-in', 0, 'at', ''), ('impact-light-soft', -2, .01, '')],
    'pop_big': [('pop-large-in', 0, 'at', ''), ('bass-808-short', -11, .0, 'lowpass=f=300')],
    'tick': [('mechanical-switch-light', 0, 'at', '')],
    'text': [('data-bar-grow', -1, 'end', '')],
    'mark': [('zip-in-soft', 2, 'end', ''), ('impact-light-firm', -4, 'end', '')],
    'cross': [('swish-hard', -2, 'at', ''), ('impact-medium-hard', -3, .07, '')],
    'zoom_in': [('move-zoom-in', -1, 'at', ''), ('bass-rumble-short', -5, -.45, 'lowpass=f=160')],
    'zoom_out': [('whoosh-slow-medium', -1, 'at', ''), ('bass-rumble-short', -7, -.4, 'lowpass=f=160')],
    'pan': [('whoosh-medium-soft', 0, 'at', '')],
    'wipe': [('reverse-whoosh-short-soft', -2, 'at', ''), ('whoosh-fast-medium', -1, .05, ''), ('bass-808-short', -12, .12, 'lowpass=f=260')],
    'count': [('data-countup-medium', 2, 'fit', ''), ('data-number-land', 0, 'end', '')],
    'step1': [('tone-step-1', 0, 'at', '')], 'step2': [('tone-step-2', 0, 'at', '')], 'step3': [('tone-step-3', 0, 'at', '')], 'step4': [('tone-step-4', 0, 'at', '')], 'step5': [('tone-step-5', 0, 'at', '')],
    'hit': [('boom-hit-medium', 3, 'at', ''), ('impact-medium-hard', -4, 'at', '')],
    'hit_big': [('cinematic-drum-big', 0, 'at', ''), ('bass-sub-drop-short', -5, .02, '')],
    'stamp': [('impact-heavy-firm', 1, 'at', ''), ('mechanical-shutter-heavy', -2, 'at', '')],
    'slide': [('mechanical-slider-light', 2, 'end', '')],
    'crown': [('shimmer-short-bright', 1, 'at', ''), ('tone-ding-low', -5, 'at', ''), ('impact-light-firm', -1, 'at', '')],
    'split': [('swish-hard', -1, 'at', ''), ('impact-medium-hard', -2, .05, ''), ('bass-808-short', -9, .05, 'lowpass=f=300')],
    'paper': [('whoosh-fast-soft', 0, 'at', ''), ('impact-light-soft', 0, .1, '')],
    'photo': [('whoosh-fast-soft', 1, 'at', ''), ('mechanical-shutter-light', -2, .06, ''), ('impact-light-soft', -2, .08, '')],
    'icon': [('pop-medium-bubble', 0, 'at', ''), ('impact-light-firm', -3, 'at', '')],
    'win': [('shimmer-medium-soft', 1, 'at', ''), ('bass-808-short', -6, 'at', 'lowpass=f=400')],
    # shop keys
    'swipe': [('ui:cinematic/swipe.ogg@0-0.69~0.02', 0, 'at', '')],
    'type': [('ui:cinematic/typing.ogg@0-0.118~0.005', -2, 'at', ''), ('ui:cinematic/typing.ogg@0-0.118~0.005', -4, .09, ''), ('ui:cinematic/typing.ogg@0-0.118~0.005', -3, .17, '')],
    'check': [('ui:glass/check.ogg@0-0.52~0.01', -2, 'at', '')],
    'notif': [('ui:dreamy/notification.ogg@0-0.92~0.01', -3, 'at', '')],
    'click': [('mechanical-switch-light', 0, 'at', '')],
    'clink': [('shimmer-short-bright', -2, 'at', ''), ('tone-ding-low', -8, 'at', '')],
}
def load(f, af=''):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af or 'anull', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
_c = {}
def sound(n, af):
    if (n, af) not in _c:
        if n.startswith('ui:'):  # ui:file@start-end~sync, short CC0 UI sounds
            f, r = n[3:].split('@'); r, sy = r.split('~'); a, b = map(float, r.split('-')); y = load(UI + f, af)[int(a * SR):int(b * SR)].copy(); y /= np.abs(y).max()
            k = int(.004 * SR); y[:k] *= np.linspace(0, 1, k)[:, None]; k = int(.08 * SR); y[-k:] *= np.linspace(1, 0, k)[:, None]; _c[n, af] = (y, float(sy), -14.)
        else:
            s = DB[n]; y = load(KIT + s['file'], af)
            if np.abs(y).max() < .01: raise SystemExit(f'STOP: {n} is silent after its filter')
            _c[n, af] = (y, s['sync']['at'], s['under_voiceover_db'])
    return _c[n, af]
def stretch(y, r): n = int(len(y) / r); x = np.linspace(0, len(y) - 1, n); return np.stack([np.interp(x, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1)
def render(cues, N, log=None):
    fx = np.zeros((N, 2)); last = {}; B = {}
    for n, c in enumerate(sorted(cues, key=lambda c: c[0])):
        t, k = c[0], c[1]; g0 = c[2] if len(c) > 2 else 0; d = c[3] if len(c) > 3 else .35; g0 -= 2 if t - last.get(k, -9) < .4 else 0; last[k] = t
        for name, g, how, af in K[k]:
            y, sync, uv = sound(name, af)
            if how == 'fit':
                r = float(np.clip(len(y) / SR / d, .8, 1.3)); y = stretch(y, r); m = int((d + .04) * SR); y = y[:m].copy(); f = min(len(y), int(.08 * SR)); y[-f:] *= np.linspace(1, 0, f)[:, None]; at = t
            else: at = t + (d if how == 'end' else 0 if how == 'at' else how); at -= sync
            # bass and big hits must not pile up: same low layer within 0.25 s is quieter
            low = 'bass' in name or 'boom' in name or 'cinematic' in name; gg = g0 + g + uv - (6 if low and at - B.get('low', -9) < .25 else 0)
            if low: B['low'] = at
            i = int(round(at * SR)); j = max(0, -i); m = min(len(y), N - i)
            if m > j: fx[i + j:i + m] += y[j:m] * 10 ** (gg / 20)
            if log is not None: log.append((round(at + sync, 4), k, name, round(gg, 1)))
    return fx
def main(a):
    if '--list' in a:
        for k, v in K.items(): print(f'{k:9s}', ' + '.join(x[0] for x in v))
        return
    if '--border' in a: K['border'] = BORDER[a[a.index('--border') + 1]]
    cues = json.load(open(a[0])); N = int(float(a[1]) * SR); log = []; fx = render(cues, N, log); v = np.zeros((N, 2)); x = load(a[3])[:N]; v[:len(x)] = x * 10 ** (-17 / 20) / np.sqrt((x[abs(x[:, 0]) > .02] ** 2).mean())
    # effects dip while the voice speaks; anything still close to the voice is pulled down for that moment only
    e = np.convolve(np.abs(v[:, 0]), np.ones(2400) / 2400, 'same'); fx *= (1 - .3 * np.clip(e / .06, 0, 1))[:, None]; W = 4800; q = lambda z: np.sqrt(np.convolve((z ** 2).mean(1), np.ones(W) / W, 'same') + 1e-12); rv, rf = q(v), q(fx); lim = np.where(rv > .02, np.minimum(1, rv * .62 / rf), 1); lim = np.convolve(lim, np.ones(1200) / 1200, 'same'); fx *= lim[:, None]
    out = v + fx; pk = abs(out).max(); out *= min(1, .84 / pk); w = wave.open(a[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close(); np.save(a[2] + '.fx.npy', fx.astype(np.float32)); json.dump(log, open(a[2] + '.log.json', 'w'))
    s = rv > .02; print(len(cues), 'cues', round(len(cues) / N * SR * 60), 'a minute,', len(log), 'layers | loudest 5% vs voice', round(20 * np.log10(np.percentile(q(fx)[s] / rv[s], 95)), 1), 'dB | moments above voice', int((q(fx)[s][::W] > rv[s][::W]).sum()), '| peak', round(abs(out).max(), 2))
if __name__ == '__main__': sys.stdout.reconfigure(encoding='utf8'); main(sys.argv[1:] or ['--list'])
