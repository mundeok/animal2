"""Makes the light files the first screen uses. The originals stay in static/.

Outputs static/remaster/title/*.webp and static/remaster/font/{*-core,*-rest}.woff2 plus font.css.
Run: pip install pillow fonttools brotli && python3 tools/build-light-art.py
Run it again when new text uses a syllable outside KS X 1001 or an opening picture changes.
"""
from pathlib import Path
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
S, OUT, FONT = ROOT / 'static', ROOT / 'static/remaster/title', ROOT / 'static/remaster/font'
OUT.mkdir(exist_ok=True)
for name in ['garden', 'pond', 'desert', 'polar', 'sea']:
    Image.open(S / f'op_{name}.png').convert('RGB').save(OUT / f'{name}.webp', quality=98, method=6, use_sharp_yuv=True)
# At most 128 CSS pixels tall on the title, so 256 covers sharp tablet screens too.
for name in ['parrot', 'owl']:
    im = Image.open(S / f'{name}.png').convert('RGBA')
    if im.height > 256: im = im.resize((round(im.width * 256 / im.height), 256), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', lossless=True, quality=100, method=6)

text = ''.join(p.read_text(encoding='utf8') for p in [ROOT / 'index.html', *S.glob('*.js'), *S.glob('*/*.js')])
common = {ord(bytes([a, b]).decode('euc-kr')) for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
big = lambda c: 0x2E80 <= c <= 0x9FFF or 0xAC00 <= c <= 0xD7FF or 0xF900 <= c <= 0xFAFF
def ranges(codes):
    runs = []
    for c in sorted(codes):
        if runs and runs[-1][1] == c - 1: runs[-1][1] = c
        else: runs.append([c, c])
    return ','.join(f'U+{a:X}' + (f'-{b:X}' if b > a else '') for a, b in runs)
WIDE = 'U+2E80-9FFF,U+AC00-D7FF,U+F900-FAFF'
css = ['/* Made by tools/build-light-art.py. Everyday letters come first; rare syllables and Chinese characters load only when shown.\n   The later face wins where ranges overlap. */']
for name, weight in [('Galmuri11', '400'), ('Galmuri11-Bold', '700 900')]:
    have = set(TTFont(FONT / f'{name}.woff2').getBestCmap())
    core = {c for c in have if not big(c) or c in common or chr(c) in text}
    for part, codes in [('rest', have - core), ('core', core)]:
        font = TTFont(FONT / f'{name}.woff2')
        o = subset.Options(flavor='woff2', layout_features=['*'], notdef_outline=True, name_IDs=['*'], hinting=True)
        s = subset.Subsetter(o); s.populate(unicodes=codes); s.subset(font)
        font.flavor = 'woff2'; font.save(FONT / f'{name}-{part}.woff2')
        css.append(f"@font-face {{ font-family: 'Galmuri11'; src: url('{name}-{part}.woff2') format('woff2'); font-weight: {weight}; font-display: swap; unicode-range: {WIDE if part == 'rest' else ranges(codes)}; }}")
(FONT / 'font.css').write_text('\n'.join(css) + '\n', encoding='utf8')
