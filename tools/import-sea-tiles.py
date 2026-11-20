"""Slice the GPT atlas, preserving alpha and using nearest-neighbor only."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
folder = root / 'static/sea-tiles-v1'
names = ['rock-1', 'rock-2', 'rock-3', 'foam-rock', 'pier-end',
         'boat', 'shell', 'starfish', 'seaweed', 'crab-hole']
atlas = Image.open(folder / 'source-atlas.png').convert('RGBA')
w, h = atlas.size
strip = Image.new('RGBA', (320, 32))
for i, name in enumerate(names):
    col, row = i % 5, i // 5
    tile = atlas.crop((round(w*col/5), round(h*row/2),
                       round(w*(col+1)/5), round(h*(row+1)/2)))
    tile = tile.resize((32, 32), Image.Resampling.NEAREST)
    tile.save(folder / f'{name}.png')
    strip.paste(tile, (i*32, 0))
strip.save(root / 'static/sea-tiles-v1.png')
print(f'Saved 10 RGBA 32x32 tiles and 320x32 strip from {w}x{h} atlas.')
