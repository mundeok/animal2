"""Mechanically slice the GPT-generated coastal terrain atlas."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'static/coast-gpt-v2'
image = Image.open(root / 'terrain-source.png').convert('RGBA')
w, h = image.size
for row in range(2):
    for col in range(4):
        tile = image.crop((round(w*col/4),round(h*row/2),round(w*(col+1)/4),round(h*(row+1)/2)))
        tile.resize((64,64),Image.Resampling.NEAREST).save(root/f'terrain-{col}-{row}.png')
