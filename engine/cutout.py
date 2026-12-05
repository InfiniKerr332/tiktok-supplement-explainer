"""cutout.py <episode_dir> <sheet.png ...> [--split a,b,c] [--soft]
Magenta (#FF00FF) key -> transparent PNG cropped tight, written to <episode_dir>/data/.
--split NAMES  one PNG per object on a sheet, in reading order (top row left->right, then next row).
               ChatGPT sometimes reorders objects: ALWAYS check the cut-outs in one composite image and rename.
--soft         distance-from-magenta key; use it for purple/pink/violet objects that the default key eats into."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
a = sys.argv[1:]; ep = a[0]; split = a[a.index('--split') + 1].split(',') if '--split' in a else None; soft = '--soft' in a
files = [f for f in a[1:] if f.endswith('.png') and not f.startswith('--')]; out = os.path.join(ep, 'data'); os.makedirs(out, exist_ok=True)
def key(p):
    x = np.asarray(Image.open(p).convert('RGB')).astype(float)
    if soft:
        d = np.sqrt(((x - [255, 0, 255]) ** 2).sum(-1)); al = np.clip((d - 38) / 50, 0, 1); return x, al, al > .5
    m = np.minimum(x[..., 0], x[..., 2]) - x[..., 1]; s = nd.binary_opening(m < 70); core = nd.binary_erosion(s, iterations=3)
    i = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); c = np.where(core[..., None], x, x[i[0], i[1]]); al = nd.gaussian_filter(nd.binary_erosion(s).astype(float), .8); return c, al, s
for f in files:
    c, al, s = key(f); n = os.path.splitext(os.path.basename(f))[0]
    if split:
        l, k = nd.label(nd.binary_dilation(s, iterations=6)); o = [(q, j + 1) for j, q in enumerate(nd.find_objects(l)) if (l[q] == j + 1).sum() > 15000]; H = s.shape[0]
        o.sort(key=lambda t: ((t[0][0].start + t[0][0].stop) / 2 > H / 2, t[0][1].start))
        for (q, j), nm in zip(o, split): Image.fromarray(np.dstack([c[q], al[q] * 255 * (l[q] == j)]).clip(0, 255).astype('uint8')).save(os.path.join(out, nm + '.png')); print(nm)
        if len(o) != len(split): print('WARNING: found', len(o), 'objects for', len(split), 'names')
    else:
        y, x = np.where(s); im = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype('uint8')).crop((x.min(), y.min(), x.max() + 1, y.max() + 1)); im.save(os.path.join(out, n + '.png')); print(n, im.size)
