"""Slice the saved GPT atlases; no artwork is painted by this script."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / 'static/world-gpt-v1'
for group in ('wet', 'dry'):
    terrain = Image.open(ROOT / f'{group}-terrain-source.png').convert('RGBA')
    w, h = terrain.size
    for row in range(4):
        for col in range(4):
            tile = terrain.crop((round(w*col/4), round(h*row/4), round(w*(col+1)/4), round(h*(row+1)/4)))
            if group == 'dry' and row == 3 and col == 2:
                # The source trail has grass edges. Keep its dirt center so a
                # multi-cell trail does not repeat grass stripes down the middle.
                tw, th = tile.size
                tile = tile.crop((round(tw*.35), 0, round(tw*.65), th))
            tile.resize((64, 64), Image.Resampling.NEAREST).save(ROOT / f'{group}-{row}-{col}.png')
    source = ROOT / f'{group}-props-source.png'
    if not source.exists():
        continue
    props = Image.open(source).convert('RGBA')
    w, h = props.size
    for row in range(4):
        for col in range(2):
            sprite = props.crop((round(w*col/2), round(h*row/4), round(w*(col+1)/2), round(h*(row+1)/4)))
            bounds = sprite.getchannel('A').point(lambda p: 255 if p > 90 else 0).getbbox()
            if not bounds:
                raise ValueError(f'Empty sprite: {group} {row} {col}')
            sprite = sprite.crop(bounds)
            sprite.thumbnail((96, 96), Image.Resampling.NEAREST)
            sprite.save(ROOT / f'{group}-prop-{row}-{col}.png')
