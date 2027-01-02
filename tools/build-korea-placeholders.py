"""Draws the temporary Homigot pictures in static/korea-v1 until GPT's art arrives. Delete this file together with them.
Run: python3 tools/build-korea-placeholders.py"""
import math
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parent.parent
out, thumbs = root / 'static/korea-v1', root / 'static/remaster/thumbs/korea-v1'
thumbs.mkdir(exist_ok=True)
S = 48
def new(): i = Image.new('RGBA', (S, S)); return i, ImageDraw.Draw(i)
def urchin():
    i, d = new(); c = (24, 26)
    for k in range(28):
        a = k / 28 * math.tau; r = 19 if k % 2 else 16
        d.line([c, (c[0] + math.cos(a) * r, c[1] + math.sin(a) * r)], fill='#33204d' if k % 2 else '#5a3a80', width=1)
    d.ellipse([12, 14, 36, 38], fill='#33204d'); d.ellipse([14, 15, 33, 34], fill='#553577')
    for k in range(14):
        a = k * 2.4; r = 2.4 * math.sqrt(k); x, y = 23 + math.cos(a) * r, 24 + math.sin(a) * r
        d.point([(x, y), (x + 1, y)], fill='#a583cf')
    return i
def abalone():
    i, d = new()
    d.ellipse([5, 18, 43, 41], fill='#d2b078', outline='#6b5030'); d.ellipse([3, 12, 44, 37], fill='#4b3a33'); d.ellipse([5, 13, 42, 34], fill='#7d6350')
    for k, color in enumerate(['#8f7560', '#6b5444', '#a08a6c', '#5f7f72']): d.ellipse([10 + k * 5, 14 + k * 2, 40 - k, 32 - k * 2], outline=color)
    for k in range(6): d.rectangle([10 + k * 5, 29 - round(4 * math.sin(k / 5 * 2.4 - .6)), 11 + k * 5, 30 - round(4 * math.sin(k / 5 * 2.4 - .6))], fill='#241a16')
    return i
def cucumber():
    i, d = new()
    d.rounded_rectangle([3, 19, 44, 37], 9, fill='#4a2f22'); d.rounded_rectangle([4, 20, 43, 34], 8, fill='#8a5a3b'); d.rounded_rectangle([7, 21, 40, 26], 3, fill='#a8744d')
    for k in range(8): d.polygon([(7 + k * 5, 21), (9 + k * 5, 17), (11 + k * 5, 21)], fill='#c48f5f', outline='#4a2f22')
    for k in range(7): d.rectangle([9 + k * 5, 27, 10 + k * 5, 28], fill='#d3a070')
    for y in (24, 28, 32): d.line([(43, y), (46, y - 1)], fill='#d9a77c')
    for k in range(9): d.rectangle([7 + k * 4, 37, 8 + k * 4, 38], fill='#d9a77c')
    return i
for name, draw in [('urchin', urchin), ('abalone', abalone), ('cucumber', cucumber)]:
    i = draw(); i.resize((384, 384), 0).save(out / f'{name}.png', optimize=True)
    i.resize((96, 96), 0).quantize(64).save(thumbs / f'{name}.png', optimize=True)
    print(name, [v * 8 for v in i.getbbox()])
o = Image.open(root / 'static/octopus.png').convert('RGBA'); o = o.crop(o.getbbox()); k = 720 / max(o.size)
o = o.resize((round(o.width * k), round(o.height * k)), 0); big = Image.new('RGBA', (768, 768)); big.paste(o, ((768 - o.width) // 2, (768 - o.height) // 2))
big.quantize(128).save(out / 'leader-homigot.png', optimize=True)
b = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(b)
d.ellipse([1, 1, 30, 30], fill='#7a4a12'); d.ellipse([3, 3, 28, 28], fill='#ffd66b'); d.ellipse([5, 5, 26, 26], fill='#ff9a5c')
d.ellipse([10, 9, 21, 20], fill='#fff2b0'); d.pieslice([5, 5, 26, 26], 10, 170, fill='#2b7fb3')
for x in range(8, 24, 4): d.line([(x, 20), (x + 2, 20)], fill='#c9f2ff')
b.resize((256, 256), 0).save(out / 'badge-homigot.png', optimize=True)
