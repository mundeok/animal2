"""Turns character art into the 64x80 frames the game walks with.

New art:      python3 tools/import-characters.py sheet.png
              transparent sheet, two rows (boy, girl), four poses each:
              front, back, left, right
Stand-ins:    python3 tools/import-characters.py --placeholder
              recolours the original explorer until the new art arrives

Writes static/characters/{boy,girl}/{dir}-{frame}.png
(dir: 0 front, 1 left, 2 right, 3 back; frames 0 and 2 stand, 1 and 3 step).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'static/characters'
W, H = 64, 80
ORDER = [0, 3, 1, 2]                     # sheet column -> game direction

def runs(mask, count):
    """The `count` widest filled stretches of a 1-D mask, in order."""
    edges = np.flatnonzero(np.diff(np.concatenate([[0], mask.astype(int), [0]])))
    spans = sorted(zip(edges[::2], edges[1::2]), key=lambda s: s[0] - s[1])[:count]
    if len(spans) < count: raise SystemExit(f'Expected {count} separate figures in a line, found {len(spans)}')
    return sorted(spans)

def step(im, direction, side):
    """A walking frame from a standing pose: the body bobs and one foot lifts."""
    a = np.array(im); out = np.zeros_like(a); hip = H - 17
    out[:hip - 1] = a[1:hip]                                   # body up one pixel
    out[hip - 1:] = a[hip - 1:]
    ys, xs = np.nonzero(a[hip:, :, 3]); mid = int(round(xs.mean()))
    if direction in (0, 3):
        cols = slice(0, mid) if side else slice(mid, W)
        leg = out[hip:, cols].copy(); out[hip:, cols] = 0; out[hip - 3:H - 3, cols] = np.where(leg[..., 3:] > 0, leg, out[hip - 3:H - 3, cols])
    else:                                                      # side view: stride
        leg = a[hip:].copy(); out[hip:] = 0
        for i in range(H - hip):
            reach = round(5 * i / (H - hip))
            for d in (-reach, reach):
                moved = np.roll(leg[i], d, 0); keep = moved[:, 3] > 0
                out[hip + i][keep] = moved[keep]
    return Image.fromarray(out)

def from_sheet(path):
    sheet = Image.open(path).convert('RGBA'); alpha = np.array(sheet.getchannel('A')) > 60
    if alpha.mean() > .9: raise SystemExit('The background must be transparent')
    for name, (y0, y1) in zip(('boy', 'girl'), runs(alpha.any(1), 2)):
        spans = runs(alpha[y0:y1].any(0), 4)
        scale = min((H - 2) / (y1 - y0), min((W - 2) / (b - a) for a, b in spans))
        for direction, (x0, x1) in zip(ORDER, spans):
            fig = sheet.crop((x0, y0, x1, y1))
            fig = fig.resize((max(1, round(fig.width * scale)), max(1, round(fig.height * scale))), Image.BOX)
            still = Image.new('RGBA', (W, H)); still.paste(fig, ((W - fig.width) // 2, H - 1 - fig.height))
            px = np.array(still); px[..., 3] = np.where(px[..., 3] > 110, 255, 0); still = Image.fromarray(px)
            save(name, direction, [still, step(still, direction, 0), still, step(still, direction, 1)])

def save(name, direction, frames):
    (OUT / name).mkdir(parents=True, exist_ok=True)
    for i, f in enumerate(frames): f.save(OUT / name / f'{direction}-{i}.png', optimize=True)

def tint(rgb, mask, dark, light):
    """Recolour masked pixels between two colours, following their brightness."""
    v = rgb[..., :3].max(-1).astype(float)
    if not mask.any(): return
    lo, hi = np.percentile(v[mask], [5, 95]); t = ((v - lo) / max(1, hi - lo)).clip(0, 1)[..., None]
    new = np.array(dark) + (np.array(light) - np.array(dark)) * t
    rgb[mask, :3] = new[mask].astype('uint8')

def placeholder():
    ink = (22, 18, 24, 255)
    for name in ('boy', 'girl'):
        for d in range(4):
            frames = []
            for f in range(4):
                im = Image.open(ROOT / f'static/garden-gpt-v1/explorer-{d}-{f}.png').convert('RGBA')
                a = np.array(im); hsv = np.array(im.convert('RGB').convert('HSV')).astype(int)
                h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]; y = np.arange(H)[:, None]; on = a[..., 3] > 60
                blue = on & (h > 130) & (h < 185) & (s > 80) & (v > 50)
                shirt = on & ((h < 16) | (h > 245)) & (s > 150) & (v > 130) & (y > 42) & (y < 64)
                hair = on & ((h < 20) | (h > 240)) & (v > 45) & (v < 125) & (y < 48)
                tint(a, blue & (y < 42), (150, 116, 66), (240, 218, 164))      # beige hat
                tint(a, blue & (y >= 42), (26, 36, 74), (52, 70, 124))         # navy shorts
                if name == 'boy': tint(a, shirt, (172, 112, 18), (240, 184, 52))
                else:
                    tint(a, shirt, (186, 66, 74), (250, 134, 122))
                    tint(a, hair, (30, 26, 40), (72, 62, 88))
                    head = np.nonzero(on[34:42].any(0))[0]; left, right = head[0], head[-1]
                    spots = {0: [left + 4, right - 4], 3: [left + 4, right - 4], 1: [right - 4], 2: [left + 4]}[d]
                    for cx in spots:                                           # braids
                        for i, r in enumerate([2, 2, 2, 1, 2, 2, 1, 2, 2, 1]):
                            yy = 36 + i * 2
                            a[yy:yy + 2, max(0, cx - r - 1):cx + r + 2] = ink
                            a[yy:yy + 2, max(0, cx - r):cx + r + 1] = (62, 52, 78, 255) if i % 3 else (88, 76, 106, 255)
                        a[54:56, max(0, cx - 2):cx + 3] = (232, 92, 92, 255)
                        a[56:58, max(0, cx - 1):cx + 2] = ink
                frames.append(Image.fromarray(a))
            save(name, d, frames)

if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    placeholder() if sys.argv[1] == '--placeholder' else from_sheet(sys.argv[1])
