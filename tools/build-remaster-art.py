"""Bakes the remaster art from artwork already in this repository.

Outputs static/remaster/{scenes,thumbs}/ plus the rival sprites, and removes
stray sheet lines from animal sprites. Run: python3 tools/build-remaster-art.py
"""
import re
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
S = ROOT / 'static'
OUT = S / 'remaster'
W, H, HORIZON = 384, 216, 104
rng = np.random.default_rng(7)

def load(p): return Image.open(S / p).convert('RGBA')

def clean_lines(path):
    """Drop thin, sprite-wide lines left on the edge by the original sheet cut."""
    im = Image.open(path).convert('RGBA'); a = np.array(im); h, w = a.shape[:2]
    solid = a[..., 3] > 40; changed = False
    for y in list(range(0, max(2, h // 25))) + list(range(h - max(2, h // 25), h)):
        row = solid[y]
        if row.mean() > .55 and a[y][row][:, :3].mean() < 70:
            a[y, :, 3] = 0; changed = True
    if changed: Image.fromarray(a).save(path, optimize=True)
    return changed

def thumb(path, dest, size=96):
    im = Image.open(path).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    im = im.crop(box); k = size / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.BOX)
    out = Image.new('RGBA', (size, size)); out.paste(im, ((size - im.width) // 2, size - im.height))
    out.quantize(128, method=Image.Quantize.FASTOCTREE).save(dest, optimize=True)

def gradient(stops, h):
    ys = np.linspace(0, 1, h); px = np.array([s[0] for s in stops]); c = np.array([s[1] for s in stops], float)
    col = np.stack([np.interp(ys, px, c[:, i]) for i in range(3)], 1)
    col = np.round(col / 6) * 6
    return Image.fromarray(np.repeat(col[:, None], W, 1).astype('uint8')).convert('RGBA')

def plane(tile, tint=1.0, scale=1.0):
    """Project a ground tile onto a receding floor."""
    t = np.array(load(tile).resize((64, 64), Image.BOX).convert('RGB')).astype(float)
    n = H - HORIZON; out = np.zeros((n, W, 3)); mean = t.mean((0, 1))
    for i in range(n):
        d = (i + 7) / (n + 7); z = 60 / d * scale
        xs = ((np.arange(W) - W / 2) / d * .62 * scale + 4096).astype(int) % 64
        row = t[int(z * 1.6) % 64, xs]
        k = min(1, .25 + d * 1.1)                      # far rows settle into one colour
        out[i] = (mean + (row - mean) * k) * (.86 + .2 * d) * tint
    return Image.fromarray(out.clip(0, 255).astype('uint8')).convert('RGBA')

def put(img, sprite, cx, foot, height, shade=1.0):
    s = load(sprite); s = s.crop(s.getchannel('A').getbbox()); w = max(1, round(s.width * height / s.height))
    s = s.resize((w, height), Image.BOX)
    if shade != 1: s = Image.merge('RGBA', (*ImageEnhance.Brightness(s.convert('RGB')).enhance(shade).split(), s.getchannel('A')))
    s.putalpha(s.getchannel('A').point(lambda v: 255 if v > 110 else 0))
    img.paste(s, (round(cx - w / 2), foot - height), s)

def scene(name, sky, ground, props=(), tint=1.0, scale=1.0):
    img = Image.new('RGBA', (W, H)); img.paste(sky.crop((0, 0, W, HORIZON)), (0, 0))
    img.paste(plane(ground, tint, scale), (0, HORIZON))
    for p in props: put(img, *p)
    img.convert('RGB').quantize(160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(OUT / 'scenes' / f'{name}.png', optimize=True)

def art(name, top, bottom):
    """The far half of an opening illustration, used as the backdrop."""
    im = load(f'op_{name}.png'); im = im.crop((6, 6, im.width - 6, im.height - 6))
    im = im.crop((0, round(im.height * top), im.width, round(im.height * bottom)))
    k = max(W / im.width, HORIZON / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.BOX)
    x = (im.width - W) // 2; return im.crop((x, im.height - HORIZON, x + W, im.height))

def row(sprites, heights, foot, shade=1.0, step=26, jitter=8):
    return [(sprites[int(rng.integers(len(sprites)))], x + int(rng.integers(-jitter, jitter + 1)), foot + int(rng.integers(-2, 3)),
             int(rng.integers(*heights)), shade) for x in range(-6, W + 20, step)]

def main():
    for d in ('scenes', 'thumbs'): (OUT / d).mkdir(parents=True, exist_ok=True)
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    files = re.findall(r'"([^"]+\.png)"', re.search(r'const fullFileMap = \{(.*?)\};', html, re.S)[1])
    for f in files:
        if clean_lines(S / f): print('cleaned', f)
        thumb(S / f, OUT / 'thumbs' / f)

    hp, wp, g2 = 'habitat-gpt-v2/', 'world-gpt-v1/', 'garden-gpt-v2/'
    day = [(0, (92, 178, 232)), (.7, (176, 224, 244)), (1, (226, 244, 240))]
    trees = [g2 + 'tree-0.png', g2 + 'tree-1.png']
    H0 = HORIZON
    scene('garden', art('garden', 0, .5), 'garden-gpt-v1/grass-0.png')
    scene('pond', art('pond', 0, .5), hp + 'pond-ground-0.png', [(wp + 'wet-prop-0-0.png', 14, 150, 46), (wp + 'wet-prop-0-0.png', 372, 140, 36)])
    scene('desert', art('desert', .1, .58), hp + 'desert-ground-0.png', [(hp + 'desert-prop-0.png', 20, 138, 46), (hp + 'desert-prop-3.png', 366, 126, 22)])
    scene('polar', art('polar', 0, .7), wp + 'dry-1-0.png', [(wp + 'dry-prop-1-1.png', 12, 136, 32), (wp + 'dry-prop-1-0.png', 368, 126, 20)], tint=.9)
    scene('deepsea', art('sea', 0, .62), hp + 'deepsea-ground-0.png', [(hp + 'deepsea-prop-0.png', 16, 150, 44), (hp + 'deepsea-prop-1.png', 362, 136, 30), (hp + 'deepsea-prop-2.png', 330, 128, 28)], tint=.72)

    sea = gradient(day, H); a = np.array(sea)
    for y in range(66, HORIZON):
        d = (y - 66) / 38; base = np.array([42, 128, 178]) * (1 - d) + np.array([92, 196, 204]) * d
        wave = (np.sin(np.arange(W) / (5 + 16 * d) + y * 2.3) > .82)[:, None] * 34
        a[y, :, :3] = (base + wave).clip(0, 255)
    a[HORIZON - 3:HORIZON, :, :3] = (236, 248, 240)
    scene('sea', Image.fromarray(a), 'coast-gpt-v2/terrain-0-0.png', [('sea-tiles-v1/rock-1.png', 16, 138, 34), ('sea-tiles-v1/rock-3.png', 366, 128, 22), ('sea-tiles-v1/shell.png', 60, 206, 12)])
    scene('forest', gradient([(0, (120, 188, 190)), (1, (196, 226, 178))], H), wp + 'dry-3-0.png',
          row(trees, (62, 80), H0 - 6, .5, 20) + row(trees, (72, 96), H0 + 3, .74, 34) + [(trees[0], 6, 150, 124), (trees[1], 384, 138, 112)], tint=.92)
    palm, fern = wp + 'wet-prop-3-0.png', [hp + f'jungle-prop-{i}.png' for i in range(3)]
    scene('jungle', gradient([(0, (58, 120, 104)), (1, (150, 200, 130))], H), hp + 'jungle-ground-0.png',
          row([palm], (62, 84), H0 - 8, .42, 22) + row([palm], (66, 90), H0, .68, 38) + row(fern, (22, 34), H0 + 5, .8, 22) + [(palm, 8, 146, 104), (palm, 380, 134, 96)], tint=.95)

    # Underground: a lit cave wall made of the same soil as the floor.
    soil = np.array(load(wp + 'dry-2-0.png').resize((48, 48), Image.BOX).convert('RGB')).astype(float)
    wall = np.tile(soil, (H // 48 + 1, W // 48 + 1, 1))[:H, :W]
    yy, xx = np.mgrid[0:H, 0:W]; glow = (1.05 - np.hypot((xx - W / 2) / W * 1.5, (yy - 80) / H * 1.7)).clip(.25, 1)
    wall = Image.fromarray((wall * (np.round(glow * 8) / 8)[..., None] * .8).clip(0, 255).astype('uint8')).convert('RGBA')
    root = wp + 'dry-prop-2-0.png'
    scene('underground', wall, wp + 'dry-2-0.png', [(root, 30, 40, 52, .7), (root, 210, 26, 40, .6), (root, 350, 44, 58, .75), (wp + 'dry-prop-0-1.png', 14, 134, 28, .55), (wp + 'dry-prop-0-1.png', 372, 126, 22, .5)], tint=1.05)

    # Rivals: the game's own explorer with a different cap and shirt.
    base = load('garden-gpt-v1/explorer-0-0.png'); hsv = np.array(base.convert('RGB').convert('HSV')).astype(int)
    alpha = base.getchannel('A')
    for name, (blue, orange) in {'rival-a': (0, 28), 'rival-b': (200, 120)}.items():
        h = hsv.copy(); hue, sat = hsv[..., 0], hsv[..., 1]
        shirt = np.arange(h.shape[0])[:, None] > 42        # leave the face alone
        h[..., 0] = np.where((hue > 130) & (hue < 185) & (sat > 90), blue, h[..., 0])
        h[..., 0] = np.where(((hue < 14) | (hue > 245)) & (sat > 150) & shirt, orange, h[..., 0])
        im = Image.fromarray(h.astype('uint8'), 'HSV').convert('RGBA'); im.putalpha(alpha)
        im.save(OUT / f'{name}.png', optimize=True)

if __name__ == '__main__': main()
