"""Mechanically crop GPT atlas cells; nearest-neighbor resizing preserves pixels."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'static/habitat-gpt-v2'
names = ['pond', 'deepsea', 'desert', 'jungle']
for kind, size in [('ground', 32), ('prop', 64)]:
    atlas = Image.open(root / f'{kind}-source.png').convert('RGBA')
    w, h = atlas.size
    for row, name in enumerate(names):
        for col in range(4):
            tile = atlas.crop((round(w*col/4), round(h*row/4),
                               round(w*(col+1)/4), round(h*(row+1)/4)))
            if kind == 'prop':
                bounds = tile.getchannel('A').point(lambda a: 255 if a > 90 else 0).getbbox()
                if not bounds:
                    raise ValueError(f'Empty sprite: {name} {col}')
                tile = tile.crop(bounds)
            else:
                tile = tile.crop((2, 2, tile.width-2, tile.height-2))
            tile.resize((size, size), Image.Resampling.NEAREST).save(root / f'{name}-{kind}-{col}.png')
print('Saved 16 ground tiles and 16 transparent scenery sprites.')
bridge = Image.open(root / 'pond-bridge-source.png').convert('RGBA')
for col, name in enumerate(['west', 'middle', 'east']):
    tile = bridge.crop((round(bridge.width*col/3), 0,
                        round(bridge.width*(col+1)/3), bridge.height))
    tile.resize((32, 32), Image.Resampling.NEAREST).save(root / f'pond-bridge-{name}.png')
print('Saved 3 transparent modular footbridge tiles.')
