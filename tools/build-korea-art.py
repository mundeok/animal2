"""Measures the Korean pictures for the game. Run after any picture in static/korea-v1 changes, then tools/build-dex-shadows.py.
Writes static/korea-v1/art.js (picture size and the part that is really drawn) and the 96 x 96 thumbnails."""
import json, re
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
korea = (root / 'static/korea-v1/korea.js').read_text(encoding='utf8')
thumbs = root / 'static/remaster/thumbs'
art = {}
# GPT's pictures arrive with a faint haze around the drawing. It shows as a pale box on dark ground, so clear it.
# The pictures use a palette, so only the transparency list changes and every colour stays as GPT made it.
for p in [*(root / 'static/korea-v1').glob('*.png'), *(root / 'static/korea-stories-v1').glob('*.png')]:
    i = Image.open(p); clear = i.info.get('transparency')
    if i.mode != 'P' or not isinstance(clear, bytes) or not any(0 < v < 48 for v in clear): continue
    i.load(); i.save(p, transparency=bytes(0 if v < 48 else v for v in clear), optimize=True)
def measure(file):
    i = Image.open(root / 'static' / file).convert('RGBA')
    l, t, r, b = i.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    art[file] = [*i.size, l, t, r - l, b - t]
    return i.crop((l, t, r, b))
for file in sorted(set(re.findall(r"'(korea-(?:stories-)?v1/[a-z]+\.png)'", korea))):
    i = measure(file); k = 92 / max(i.size); i = i.resize((max(1, round(i.width * k)), max(1, round(i.height * k))), 0 if k < 1 and len(i.getcolors(1 << 20) or ()) < 64 else Image.LANCZOS)
    small = Image.new('RGBA', (96, 96)); small.paste(i, ((96 - i.width) // 2, (96 - i.height) // 2)); small.quantize(64).save(thumbs / file, optimize=True)
for file in re.findall(r"'([a-z_]+\.png)'", korea[korea.index('const shared'):].split('\n')[0]): measure(file)
for p in sorted((root / 'static/korea-v1').glob('leader-*.png')): measure(f'korea-v1/{p.name}')
(root / 'static/korea-v1/art.js').write_text('// Made by tools/build-korea-art.py: [너비, 높이, 그려진 곳의 왼쪽, 위, 너비, 높이]\nglobalThis.KoreaArt = ' + json.dumps(art, indent=1).replace('\n  ', ' ').replace('\n ]', ' ]') + ";\nif (typeof module !== 'undefined') module.exports = globalThis.KoreaArt;\n", encoding='utf8')
print(len(art), 'pictures')
