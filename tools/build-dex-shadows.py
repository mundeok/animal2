"""Makes static/dex-v1/unknown/<id>.png: black shapes for animals not caught yet, named by number only.
The coloured thumbnails must not be used for them: a long press on a tablet shows the real picture and its file name.
Run again after adding an animal or changing a thumbnail: python3 tools/build-dex-shadows.py"""
import re
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf8')
ids = dict(re.findall(r'"([^"]+)": \{ id: (\d+), icon:', html))
block = html[html.index('const fullFileMap = {'):]
files = dict(re.findall(r'"([^"]+)": "([^"]+\.png)"', block[:block.index('};')]))
korea = (root / 'static/korea-v1/korea.js').read_text(encoding='utf8')      # Korean animals live in their own file
ready = dict(re.findall(r"'([^']+)': '(korea-(?:stories-)?v1/[^']+\.png)'", korea))      # only the animals whose pictures exist
records = (root / 'static/korea-v1/animals.js').read_text(encoding='utf8')
ids |= {k: n for k, n in re.findall(r"^        '([^']+)': \{$.*?dex: \{ id: (\d+)", records, re.S | re.M) if k in ready}
files |= ready
assert ids.keys() == files.keys() and len(set(ids.values())) == len(ids)
out = root / 'static/dex-v1/unknown'
out.mkdir(exist_ok=True)
for name, number in ids.items():
    alpha = Image.open(root / 'static/remaster/thumbs' / files[name]).convert('RGBA').getchannel('A')
    shape = alpha.point(lambda a: 255 if a > 127 else 0).convert('1')      # 0 clear, 1 black
    flat = Image.frombytes('P', shape.size, shape.convert('L').point(lambda v: v and 1).tobytes())
    flat.putpalette([0, 0, 0, 0, 0, 0])
    flat.save(out / f'{number}.png', transparency=0, optimize=True, bits=1)
print(len(ids), 'shapes,', sum(p.stat().st_size for p in out.glob('*.png')), 'bytes')
