"""Draws the temporary Korean pictures in static/korea-v1 until GPT's art arrives: animals, leaders, badges and encounter scenes.
A file named in DONE (static/korea-v1/final.txt, one file name per line) is GPT's own picture and is never drawn over.
Run: python3 tools/build-korea-placeholders.py  then  python3 tools/build-korea-art.py"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
root = Path(__file__).resolve().parent.parent
out = root / 'static/korea-v1'
DONE = set((out / 'final.txt').read_text(encoding='utf8').split()) if (out / 'final.txt').exists() else set()
def save(image, name, **how):
    if name not in DONE: image.save(out / name, **how)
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
old = { 'urchin': urchin, 'abalone': abalone, 'cucumber': cucumber }

# ---- 64칸 도트. 모두 왼쪽을 본다. 이름: 파일 이름, 그리는 함수 ----
N = 64
class Pen:
    def __init__(s): s.i = Image.new('RGBA', (N, N)); s.d = ImageDraw.Draw(s.i)
    def e(s, x, y, rx, ry, c): s.d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=c)
    def p(s, c, *q): s.d.polygon(q, fill=c)
    def l(s, c, w, *q): s.d.line(q, fill=c, width=w, joint='curve')
    def dot(s, c, *q):
        for x, y in q: s.d.rectangle([x, y, x + 1, y + 1], fill=c)
    def eye(s, x, y, r=1): s.d.rectangle([x, y, x + r, y + r], fill='#111111'); s.d.point([(x, y)], fill='#ffffff')
    def done(s, line='#1d1713'):      # 바깥 테두리 한 칸
        a = s.i.getchannel('A'); o = Image.new('RGBA', (N, N)); o.paste(line, mask=a.filter(ImageFilter.MaxFilter(3))); o.alpha_composite(s.i); return o

def bird(body, belly, head=None, beak='#e0a030', leg='#c98a3a', wing=None, size=1, neck=0, legs=7, bill=6, tail=10, curve=0, extra=None):
    """size 몸 크기, neck 목 길이, legs 다리 길이, bill 부리 길이, curve 부리 끝이 처지는 정도"""
    s = Pen(); head = head or body; wing = wing or body; w, h = 14 * size, 9 * size
    base = 60; cy = base - legs - h; cx = 36; hr = 6 * (size + 1) / 2 if neck < 8 else 5
    hx, hy = cx - w * .85 - neck * .25, cy - h * .55 - neck
    for dx in (-2, 4): s.l(leg, 2, (cx + dx, cy + h - 2), (cx + dx, base)); s.l(leg, 2, (cx + dx - 4, base), (cx + dx + 1, base))
    s.p(wing, (cx + w * .6, cy - h * .5), (cx + w + tail, cy + h * .1), (cx + w + tail - 2, cy + h * .5), (cx + w * .5, cy + h * .7))
    s.e(cx, cy, w, h, body); s.e(cx - w * .15, cy + h * .35, w * .78, h * .62, belly)
    if neck: s.l(head, max(4, int(hr)), (cx - w * .65, cy), (cx - w * .9, cy - h * .5), (hx + 1, hy + 1))
    s.p(beak, (hx - hr + 2, hy - 2), (hx - hr - bill, hy + curve), (hx - hr - bill + 1, hy + curve + 1), (hx - hr + 2, hy + 3))
    s.e(hx, hy, hr, hr, head)
    s.p(wing, (cx - w * .45, cy - h * .45), (cx + w * .5, cy - h * .6), (cx + w + 4, cy + h * .25), (cx + w * .1, cy + h * .5))
    if extra: extra(s, hx, hy, hr, cx, cy, w, h)
    s.eye(int(hx - 2), int(hy - 1)); return s.done()

def beast(fur, belly, head=None, leg=None, size=1, long=1, legs=12, ear='round', tail='short', tailc=None, snout=4, extra=None):
    s = Pen(); head = head or fur; leg = leg or fur; tailc = tailc or fur; w, h = 15 * size * long, 9 * size
    base = 60; cy = base - legs - h * .7; cx = 37; hx, hy = cx - w - 1, cy - h * .55; hr = 7.5 * size
    if tail == 'bushy': s.l(tailc, 8, (cx + w - 2, cy), (cx + w + 6, cy - 6), (cx + w + 6, cy - 16)); s.e(cx + w + 5, cy - 17, 5, 6, tailc)
    elif tail == 'long': s.l(tailc, 5, (cx + w - 3, cy - 2), (cx + w + 7, cy + 3), (cx + w + 11, cy + 9))
    elif tail == 'short': s.e(cx + w, cy - h * .4, 3, 3, tailc)
    for dx in (-.72, -.35, .4, .74): s.l(leg, max(3, int(4 * size)), (cx + w * dx, cy + h * .3), (cx + w * dx, base))
    s.e(cx, cy, w, h, fur); s.e(cx - 1, cy + h * .5, w * .75, h * .45, belly)
    s.p(head, (cx - w * .5, cy - h * .8), (hx, hy - hr * .6), (hx, hy + hr * .8), (cx - w * .5, cy + h * .7))
    if ear == 'round': s.e(hx + 3, hy - hr + 1, 3, 3, head); s.e(hx + 3, hy - hr + 1, 1, 1, '#e9b9a0')
    if ear in ('sharp', 'tuft'): s.p(head, (hx - 2, hy - hr + 2), (hx + 1, hy - hr - 6), (hx + 6, hy - hr + 4)); s.p('#7a5a48', (hx + 1, hy - hr + 1), (hx + 1, hy - hr - 2), (hx + 3, hy - hr + 2))
    if ear == 'tuft': s.l('#3b2c24', 2, (hx + 1, hy - hr - 5), (hx + 2, hy - hr - 10))
    if ear == 'leaf': s.e(hx + 6, hy - hr - 1, 2, 6, head); s.e(hx + 6, hy - hr - 1, 1, 4, '#e0b9a0')
    s.e(hx, hy, hr, hr * .9, head); s.e(hx - hr * .7, hy + 2, snout, 3, head); s.dot('#1a1210', (hx - hr * .7 - snout, hy))
    if extra: extra(s, hx, hy, hr, cx, cy, w, h, base)
    s.eye(int(hx - 3), int(hy - 2)); return s.done()

def fish(body, belly, fin, rx=25, ry=9, extra=None, tail=1):
    s = Pen(); cx, cy = 29, 34
    s.p(fin, (cx + rx - 5, cy), (cx + rx + 8, cy - 9 * tail), (cx + rx + 5, cy), (cx + rx + 8, cy + 9 * tail))
    s.p(fin, (cx - 6, cy - ry + 2), (cx + 2, cy - ry - 6), (cx + 12, cy - ry + 3)); s.p(fin, (cx + 2, cy + ry - 2), (cx + 7, cy + ry + 5), (cx + 11, cy + ry - 2))
    s.e(cx, cy, rx, ry, body); s.e(cx - 2, cy + ry * .45, rx * .82, ry * .5, belly)
    s.p(fin, (cx - 8, cy + 2), (cx, cy + 5), (cx - 2, cy + 9)); s.l('#00000055', 1, (cx - rx * .55, cy - ry * .6), (cx - rx * .48, cy), (cx - rx * .55, cy + ry * .6))
    if extra: extra(s, cx, cy, rx, ry)
    s.eye(int(cx - rx * .78), cy - 3); s.l('#1a1210', 1, (cx - rx, cy + 2), (cx - rx + 5, cy + 3)); return s.done()

def crab(shell, rim, claw, big=0):
    s = Pen()
    for k in range(4):
        for m in (-1, 1): s.l(rim, 2, (32 + m * 12, 40 + k), (32 + m * (20 + k), 36 + k * 5), (32 + m * (22 + k * 1), 46 + k * 4))
    w = 17 if not big else 13
    s.d.rounded_rectangle([32 - w, 30, 32 + w, 48], 6, fill=rim); s.d.rounded_rectangle([32 - w + 2, 30, 32 + w - 2, 44], 5, fill=shell)
    for m in (-1, 1): s.l(rim, 2, (32 + m * 5, 31), (32 + m * 7, 21)); s.e(32 + m * 7, 20, 2, 2, '#15110f')
    for m, r in ((-1, 9 if big else 5), (1, 4)):
        x = 32 + m * (w + 3); s.l(rim, 3, (32 + m * (w - 2), 42), (x, 38)); s.e(x, 34 - r // 2, r, r - 1, claw); s.l(rim, 2, (x, 34 - r // 2), (x - m * r, 34 - r // 2 - 4))
    for x, y in ((25, 36), (36, 35), (31, 40)): s.dot(rim, (x, y))
    return s.done()

def snail():
    s = Pen(); s.p('#c9a77c', (6, 54), (12, 44), (20, 47), (56, 52), (60, 56), (8, 57)); s.l('#c9a77c', 3, (11, 47), (8, 36)); s.l('#c9a77c', 3, (15, 46), (15, 35)); s.dot('#1a1210', (7, 34), (14, 33))
    s.p('#8a4527', (18, 48), (26, 32), (36, 24), (46, 32), (54, 48), (36, 53))
    for k, c in enumerate(['#b0623a', '#c77a4c', '#dc9a68']): s.l(c, 3, (22 + k * 4, 45 - k * 7), (36, 49 - k * 7), (51 - k * 4, 45 - k * 7))
    return s.done()

def clam():
    s = Pen(); s.p('#e7d3b0', (6, 40), (4, 34), (12, 30), (58, 22), (60, 32), (16, 42)); s.p('#b99868', (6, 40), (5, 36), (60, 27), (60, 32), (16, 42))
    for k in range(6): s.l('#cdb185', 1, (16 + k * 7, 30 - k * 1.2), (18 + k * 7, 40 - k * 1.4))
    s.e(6, 37, 4, 4, '#f3e6d4'); s.l('#f0dcc4', 3, (58, 25), (62, 20)); s.l('#f0dcc4', 3, (59, 29), (63, 26)); return s.done()

def longhorn():
    s = Pen()
    for dx in (0, 1): s.l('#25282b', 2, (14, 32 + dx * 4), (20, 16 + dx * 3), (40, 8 + dx * 3), (60, 12 + dx * 5))
    for x in (20, 30, 42): s.l('#25282b', 2, (x, 40), (x - 5, 50), (x - 7, 56))
    s.e(38, 37, 21, 8, '#4a4f52'); s.e(19, 36, 6, 7, '#3a3f42'); s.e(12, 36, 5, 5, '#2c3033')
    for x, y in ((26, 33), (33, 38), (40, 32), (47, 37), (53, 34), (40, 41)): s.dot('#d9bd6a', (x, y))
    s.eye(9, 34); return s.done('#111111')

def firefly():
    s = Pen(); s.e(50, 42, 12, 12, '#f4ff7a44'); s.e(48, 41, 8, 8, '#e8ff5a88')
    for x in (20, 29, 38): s.l('#1a1a1a', 2, (x, 40), (x - 4, 50))
    s.l('#1a1a1a', 2, (13, 32), (6, 24)); s.l('#1a1a1a', 2, (15, 31), (12, 22))
    s.e(32, 36, 15, 7, '#2a2624'); s.e(46, 39, 7, 5, '#e9ff62'); s.e(18, 35, 6, 6, '#e0793a'); s.e(13, 35, 4, 4, '#1c1a19'); s.l('#4b4440', 1, (20, 35), (46, 35)); s.eye(11, 33); return s.done('#111111')

def snake():
    s = Pen(); c = '#b98a4f'; q = [(13, 26), (20, 24), (26, 32), (22, 42), (30, 50), (42, 47), (46, 38), (54, 36), (60, 44)]
    s.l('#d9b77c', 8, *q); s.l(c, 6, *q)
    for x, y in q[1:-1]: s.e(x, y, 3, 3, c)
    s.e(11, 25, 6, 4, '#40302a'); s.e(18, 24, 3, 3, '#40302a'); s.l('#d0433a', 1, (5, 26), (1, 24)); s.l('#d0433a', 1, (5, 26), (1, 28)); s.eye(8, 23); return s.done()

def newt():
    s = Pen(); c = '#8a6a45'
    for x in (20, 36): s.l(c, 4, (x, 40), (x - 6, 47), (x - 10, 47)); s.l('#6f5437', 4, (x + 3, 36), (x - 1, 29))
    s.l(c, 7, (40, 37), (52, 36), (60, 28)); s.e(30, 38, 15, 6, c); s.e(11, 36, 8, 6, c); s.e(28, 41, 13, 3, '#b9976a')
    for x, y in ((16, 34), (24, 34), (31, 36), (38, 34), (45, 35), (52, 33)): s.dot('#4e3a26', (x, y))
    s.eye(7, 33); return s.done()

def spot(c, *q): return lambda s, *a: s.dot(c, *q)
def strip(c, w, *q): return lambda s, *a: s.l(c, w, *q)
def pecker():
    s = Pen(); s.d.rectangle([4, 2, 15, 62], fill='#7a5a3c'); s.l('#5d4229', 2, (8, 2), (8, 62)); s.p('#1c1c20', (36, 48), (40, 62), (30, 60))
    s.e(33, 36, 9, 15, '#1c1c20'); s.e(27, 34, 6, 12, '#f1ece0'); s.e(29, 46, 6, 5, '#d8392f'); s.e(30, 18, 8, 7, '#f1ece0'); s.p('#1c1c20', (26, 11), (36, 12), (40, 22), (34, 20)); s.e(36, 15, 4, 3, '#d8392f')
    s.p('#4a4a4a', (24, 16), (15, 18), (24, 20)); s.l('#1c1c20', 2, (26, 23), (34, 26))
    for y in (30, 36, 42): s.dot('#f1ece0', (36, y), (39, y + 2))
    s.l('#555555', 2, (26, 44), (15, 43)); s.eye(27, 16); return s.done()
def crane_x(s, hx, hy, hr, cx, cy, w, h): s.e(hx, hy - 3, 4, 2, '#d8392f'); s.l('#1b1b1b', 4, (hx + 2, hy + 4), (cx - w * .9, cy - h * .3)); s.p('#1b1b1b', (cx + w * .5, cy - 2), (cx + w + 8, cy + 3), (cx + w + 4, cy + 10), (cx + w * .5, cy + 5))
def naped_x(s, hx, hy, hr, cx, cy, w, h): s.e(hx - 2, hy, 3, 3, '#d8392f'); s.l('#7d848c', 2, (hx - 1, hy + 5), (cx - w * .95, cy - h * .4))
def mallard_x(s, hx, hy, hr, cx, cy, w, h): s.l('#ffffff', 2, (hx - 2, hy + hr), (hx + 6, hy + hr - 2)); s.p('#3a62b8', (cx + 4, cy + 1), (cx + 13, cy), (cx + 11, cy + 4), (cx + 4, cy + 4))
def merg_x(s, hx, hy, hr, cx, cy, w, h):
    for k in range(4): s.l('#1f4a3a', 1, (hx + 3, hy - 3 + k * 2), (hx + 13, hy - 5 + k * 3))
    for k in range(4): s.l('#555b60', 1, (cx - 6 + k * 5, cy + 5), (cx - 3 + k * 5, cy + 8), (cx + k * 5, cy + 5))
def goose_x(s, hx, hy, hr, cx, cy, w, h): s.p('#1c1c1c', (hx - hr + 2, hy - 2), (hx - hr - 6, hy + 1), (hx - hr + 2, hy + 3)); s.dot('#f08a2a', (hx - hr - 2, hy))
def spoon_x(s, hx, hy, hr, cx, cy, w, h): s.l('#1c1c1c', 2, (hx - 3, hy + 1), (hx - 13, hy + 7)); s.e(hx - 14, hy + 8, 3, 2, '#1c1c1c'); s.e(hx - 3, hy, 2, 3, '#1c1c1c')
def ibis_x(s, hx, hy, hr, cx, cy, w, h): s.l('#1c1c1c', 2, (hx - 4, hy), (hx - 11, hy + 3), (hx - 14, hy + 9)); s.dot('#d8392f', (hx - 15, hy + 9)); s.e(hx - 2, hy, 3, 3, '#d8392f'); s.p('#f4ece4', (hx + 3, hy - 3), (hx + 12, hy + 3), (hx + 4, hy + 4))
def oyster_x(s, *a): s.l('#f5f5f0', 2, (34, 46), (46, 46))
def coot_x(s, hx, hy, hr, *a): s.e(hx - hr + 2, hy - 2, 2, 3, '#ffffff')
def grebe_x(s, hx, hy, hr, *a): s.e(hx + 1, hy + 2, 4, 3, '#a44a2a')
def white_x(s, hx, hy, hr, *a): s.e(hx - 1, hy, 3, 3, '#ffffff')
def rosy_x(s, hx, hy, hr, *a): s.e(hx - 1, hy + 3, 4, 2, '#e9e0cf'); s.p('#1c1c1c', (hx - 4, hy + 2), (hx - 1, hy + 2), (hx - 2, hy + 6))
def pigeon_x(s, hx, hy, hr, cx, cy, w, h): s.e(hx + 4, hy + 6, 4, 3, '#4fa37c'); s.e(hx + 9, hy + 7, 3, 2, '#8a5aa8')
def petrel_x(s, hx, hy, hr, *a): s.dot('#555555', (hx - hr - 1, hy - 3))
def shear_x(s, hx, hy, hr, *a): s.dot('#6a5f55', (hx - 3, hy - 4), (hx, hy - 3), (hx + 1, hy - 5))
def gull_x(s, hx, hy, hr, *a): s.dot('#1c1c1c', (hx - hr - 4, hy)); s.dot('#d8392f', (hx - hr - 6, hy)); s.p('#1c1c1c', (50, 42), (60, 44), (58, 47))
def murre_x(s, hx, hy, hr, *a): s.l('#ffffff', 2, (hx, hy - 3), (hx + 6, hy + 2)); s.l('#1c1c20', 1, (hx, hy - hr), (hx + 4, hy - hr - 6)); s.l('#1c1c20', 1, (hx + 2, hy - hr), (hx + 7, hy - hr - 4))
def pitta_x(s, hx, hy, hr, cx, cy, w, h): s.l('#1c1c1c', 3, (hx - 5, hy), (hx + 6, hy)); s.l('#7a4a28', 3, (hx - 3, hy - 5), (hx + 4, hy - 5)); s.p('#2f8fe0', (cx + 7, cy - 4), (cx + 19, cy), (cx + 11, cy + 3)); s.e(cx - 1, cy + h * .7, 5, 3, '#d8392f'); s.e(hx + 1, hy + 6, 4, 2, '#f7efd8')
def marten_x(s, hx, hy, hr, cx, cy, w, h, b): s.e(hx + 8, hy + 7, 7, 4, '#f3c83a'); s.e(hx - 4, hy + 4, 3, 2, '#f7efe0')
def sable_x(s, hx, hy, hr, *a): s.e(hx + 3, hy + 6, 4, 2, '#a87a4a')
def badger_x(s, hx, hy, hr, *a): s.l('#f1ece0', 3, (hx - 9, hy), (hx + 5, hy - 6)); s.l('#2a2624', 3, (hx - 6, hy + 1), (hx + 6, hy - 2)); s.l('#f1ece0', 2, (hx - 8, hy + 4), (hx + 6, hy + 3))
def goral_x(s, hx, hy, hr, *a): s.l('#2a2624', 3, (hx, hy - hr + 1), (hx + 2, hy - hr - 6), (hx + 7, hy - hr - 9)); s.e(hx - 1, hy + 6, 3, 2, '#f1ece0')
def roe_x(s, hx, hy, hr, cx, cy, w, h, b): s.l('#6b4a30', 2, (hx, hy - hr), (hx - 1, hy - hr - 8), (hx - 4, hy - hr - 11)); s.l('#6b4a30', 2, (hx - 1, hy - hr - 7), (hx + 3, hy - hr - 11)); s.e(cx + w - 1, cy - 2, 3, 5, '#ffffff')
def water_x(s, hx, hy, hr, *a): s.p('#ffffff', (hx - 6, hy + 4), (hx - 3, hy + 4), (hx - 5, hy + 11))
def boar_x(s, hx, hy, hr, cx, cy, w, h, b): s.p('#ffffff', (hx - 7, hy + 4), (hx - 4, hy + 4), (hx - 8, hy - 1)); s.l('#2c211b', 2, (hx + 4, hy - hr), (cx, cy - h - 1), (cx + w * .6, cy - h * .7)); s.e(hx - hr * .7 - 6, hy + 2, 2, 3, '#b98a78')
def cat_x(s, hx, hy, hr, cx, cy, w, h, b):
    s.l('#4f3d28', 1, (hx - 2, hy - 7), (hx - 1, hy - 3)); s.l('#4f3d28', 1, (hx + 1, hy - 7), (hx + 2, hy - 3))
    for k in range(9): s.dot('#4f3d28', (cx - 12 + k * 3 % 25, cy - 6 + k * 5 % 9))
def glider():
    s = Pen(); s.l('#9a8c7c', 7, (46, 38), (56, 32), (61, 22)); s.p('#b9ab98', (12, 22), (30, 26), (52, 20), (50, 50), (32, 46), (10, 52)); s.p('#f1e8da', (16, 27), (32, 30), (48, 26), (46, 46), (32, 43), (15, 47))
    s.e(33, 36, 14, 7, '#8a7c6c'); s.e(15, 35, 8, 7, '#a5988a'); s.p('#a5988a', (16, 30), (21, 24), (22, 32)); s.e(12, 34, 3, 3, '#15110f'); s.dot('#ffffff', (11, 32)); s.e(8, 37, 2, 1, '#e6b9a8'); return s.done()
def tiger_x(s, *a): pass
def bitter(s, cx, cy, rx, ry): s.e(cx - rx * .62, cy - ry - 1, 7, 6, '#c9705a')
def trout(s, cx, cy, rx, ry):
    for k in range(14): s.dot('#7a3f78', (cx - 14 + k * 11 % 36, cy - 6 + k * 3 % 8))
def head_x(s, cx, cy, rx, ry):
    for k in range(7): s.e(cx - 14 + k * 6, cy - 2 + (k % 2) * 4, 3, 3, '#2e271f')
    s.l(fin_c, 3, (cx - 8, cy - ry), (cx + 20, cy - ry + 1)); s.l('#f5f0e0', 1, (cx - rx + 1, cy + 3), (cx - rx + 8, cy + 4))
fin_c = '#3c342a'
ANIMALS = {
 'pika': lambda: beast('#a8794f', '#d9b892', size=.95, long=.85, legs=5, ear='round', tail='', snout=3),
 'sable': lambda: beast('#4a3226', '#6b4a36', legs=7, size=.78, long=1.35, tail='bushy', tailc='#33221a', extra=sable_x),
 'woodpecker': pecker,
 'merganser': lambda: bird('#e9ebe8', '#ffffff', '#1f4a3a', '#d0392f', '#e0602a', '#3a4044', neck=3, legs=4, bill=10, extra=merg_x),
 'mallard': lambda: bird('#b5aea2', '#d6d0c4', '#1f7a4a', '#e8c02a', '#f08a2a', '#8f8a80', neck=2, legs=4, bill=7, extra=mallard_x),
 'beangoose': lambda: bird('#7d6a58', '#b5a490', '#5d4b3d', '#1c1c1c', '#f08a2a', '#64533f', size=1.15, neck=9, legs=5, extra=goose_x),
 'napedcrane': lambda: bird('#8d959d', '#a9b0b7', '#f1f1ee', '#c9b46a', '#c77a7a', '#c5cbd0', size=.95, neck=20, legs=16, bill=8, tail=6, extra=naped_x),
 'redcrane': lambda: bird('#f7f7f4', '#ffffff', '#f7f7f4', '#8a8a5a', '#2c2c2c', '#eceeea', size=.95, neck=20, legs=16, bill=8, tail=4, extra=crane_x),
 'marten': lambda: beast('#c98f3a', '#e6b85a', '#33241c', '#33241c', legs=8, size=.8, long=1.3, tail='bushy', tailc='#33241c', extra=marten_x),
 'badger': lambda: beast('#8f877c', '#3a332e', '#8a8278', '#2a2522', size=1.1, legs=6, extra=badger_x),
 'lenok': lambda: fish('#a7b2b5', '#e3e8e4', '#b9756a', extra=trout),
 'goral': lambda: beast('#8a7d70', '#a89c8c', leg='#b9ae9c', size=.95, legs=14, ear='leaf', extra=goral_x),
 'mudcrab': lambda: crab('#8a6f4f', '#5a452f', '#b98f62'),
 'fiddler': lambda: crab('#6a6f78', '#3f4450', '#fbfaf4', 1),
 'oystercatcher': lambda: bird('#1e1e22', '#f5f5f0', '#1e1e22', '#e0392a', '#e08a8a', legs=10, bill=13, extra=oyster_x),
 'spoonbill': lambda: bird('#f7f7f2', '#ffffff', beak='#f7f7f2', leg='#1f1f1f', wing='#e6e8e4', neck=12, legs=15, bill=0, tail=3, extra=spoon_x),
 'coot': lambda: bird('#2d2f36', '#3b3e47', '#1c1d22', '#ffffff', '#8a9a6a', neck=1, legs=5, bill=5, tail=2, extra=coot_x),
 'grebe': lambda: bird('#6a4f3a', '#b99c78', '#3a2c24', '#e6d9a8', '#5a6a5a', size=.9, neck=2, legs=3, bill=4, tail=0, extra=grebe_x),
 'ibis': lambda: bird('#f4e6de', '#fbf3ee', beak='#f4e6de', leg='#c24a3a', wing='#f0cfc2', neck=8, legs=12, bill=0, tail=4, extra=ibis_x),
 'leopardcat': lambda: beast('#b98f5a', '#efe2c8', legs=10, size=.95, tail='long', ear='round', snout=2, extra=cat_x),
 'flyingsquirrel': glider,
 'longhorn': longhorn, 'ulleungsnail': snail,
 'russetsparrow': lambda: bird('#a8502c', '#d9d0c0', '#a8502c', '#3a3330', '#c99a7a', '#8a4226', size=.95, legs=5, bill=4, extra=rosy_x),
 'woodpigeon': lambda: bird('#23252b', '#31343c', '#23252b', '#3a4450', '#d0392f', '#1a1c22', size=1.1, legs=5, bill=5, extra=pigeon_x),
 'stormpetrel': lambda: bird('#4b4038', '#5d5046', '#3f352e', '#1c1c1c', '#2c2622', '#362d27', size=.9, legs=5, bill=5, tail=14, extra=petrel_x),
 'shearwater': lambda: bird('#6b5f55', '#fbf8f0', '#e9e4da', '#b9a8a0', '#d9b0a8', '#5a4f46', legs=4, bill=9, tail=14, curve=1, extra=shear_x),
 'gull': lambda: bird('#fbfbf8', '#ffffff', '#fbfbf8', '#f0c02a', '#e8c02a', '#7d8790', size=1.05, legs=7, bill=8, tail=8, extra=gull_x),
 'roedeer': lambda: beast('#a8743f', '#d9b888', leg='#8f5f33', size=.9, legs=20, ear='leaf', tail='', extra=roe_x),
 'jejusalamander': newt, 'firefly': firefly,
 'pitta': lambda: bird('#2f8f5a', '#f2dc9a', '#a8693a', '#2c2420', '#d9a890', '#1f7a4c', size=1, legs=9, bill=6, tail=1, extra=pitta_x),
 'waterdeer': lambda: beast('#b98d5a', '#e0c79c', leg='#a37a4c', size=.9, legs=19, ear='leaf', tail='short', extra=water_x),
 'murrelet': lambda: bird('#5d6670', '#ffffff', '#1c1c20', '#c5d0d8', '#8a94a0', '#3f464f', legs=4, bill=4, tail=2, extra=murre_x),
 'boar': lambda: beast('#5a4436', '#70574a', size=1.25, legs=9, ear='sharp', tail='short', snout=7, extra=boar_x),
 'redsquirrel': lambda: beast('#4f4742', '#f5f1e8', size=.85, long=.85, legs=7, ear='tuft', tail='bushy', snout=2),
 'razorclam': clam,
 'whiteeye': lambda: bird('#8fae3a', '#efe9d0', '#8fae3a', '#2c2c2c', '#6a7480', '#7a9a2e', size=.9, legs=6, bill=4, extra=white_x),
 'wrasse': lambda: fish('#c0634f', '#e0957a', '#a04a3c', rx=23, ry=13, extra=bitter),
 'blackheadsnake': snake,
 'snakehead': lambda: fish('#5d5240', '#a89a78', '#3c342a', rx=27, ry=7, extra=head_x, tail=.7),
}

for name, draw in {**old, **ANIMALS}.items():
    save(draw().resize((384, 384), 0), f'{name}.png', optimize=True)

# ---- 대장: 동물 그림을 768칸에 크게. 긴 변 720 ----
def leader(area, source):
    o = Image.open(root / source).convert('RGBA'); o = o.crop(o.getbbox()); k = 720 / max(o.size)
    o = o.resize((round(o.width * k), round(o.height * k)), 0); big = Image.new('RGBA', (768, 768)); big.paste(o, ((768 - o.width) // 2, (768 - o.height) // 2))
    save(big.quantize(128), f'leader-{area}.png', optimize=True)
LEADERS = { 'homigot': 'static/octopus.png', 'jiri': 'static/guardians-v1/animals/forest.png', **{a: f'static/korea-v1/{n}.png' for a, n in
    { 'baekdu': 'merganser', 'cheorwon': 'redcrane', 'seorak': 'goral', 'seocheon': 'spoonbill', 'upo': 'ibis', 'ulleung': 'woodpigeon', 'dokdo': 'gull', 'jeju': 'pitta' }.items()} }
for area, source in LEADERS.items(): leader(area, source)

# ---- 배지: 둥근 금속 안에 지역마다 다른 간단한 무늬 ----
def badge(area, sky, paint):
    b = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(b)
    d.ellipse([1, 1, 30, 30], fill='#7a4a12'); d.ellipse([3, 3, 28, 28], fill='#ffd66b')
    inside = Image.new('RGBA', (32, 32)); q = ImageDraw.Draw(inside); q.rectangle([0, 0, 32, 32], fill=sky); paint(q)
    mask = Image.new('1', (32, 32)); ImageDraw.Draw(mask).ellipse([5, 5, 26, 26], fill=1); b.paste(inside, mask=mask)
    save(b.resize((256, 256), 0), f'badge-{area}.png', optimize=True)
def sunrise(q):
    q.ellipse([10, 9, 21, 20], fill='#fff2b0'); q.rectangle([0, 18, 32, 32], fill='#2b7fb3')
    for x in range(8, 24, 4): q.line([(x, 21), (x + 2, 21)], fill='#c9f2ff')
def lake(q): q.polygon([(2, 22), (9, 9), (14, 17), (20, 8), (30, 22)], fill='#6c6f78'); q.ellipse([6, 16, 26, 25], fill='#1f66c9'); q.rectangle([8, 10, 10, 11], fill='#ffffff'); q.rectangle([19, 9, 21, 10], fill='#ffffff')
def field(q):
    q.rectangle([0, 18, 32, 32], fill='#d9a94e')
    for x in range(6, 27, 4): q.line([(x, 26), (x, 15)], fill='#8a6224'); q.point([(x - 1, 15), (x + 1, 14)], fill='#8a6224')
    for x, y in ((9, 9), (16, 7), (22, 11), (13, 12)): q.point([(x, y)], fill='#ffffff')
def peak(q): q.polygon([(4, 26), (10, 10), (14, 18), (18, 7), (28, 26)], fill='#d9d5cc'); q.polygon([(18, 7), (28, 26), (19, 26)], fill='#a9a59c'); q.ellipse([4, 21, 12, 28], fill='#d8452f'); q.ellipse([20, 21, 28, 28], fill='#f08a2a')
def mud(q):
    q.rectangle([0, 15, 32, 32], fill='#a58a78'); q.line([(16, 15), (13, 19), (18, 23), (14, 28)], fill='#3a8fc0', width=3)
    for x, y in ((9, 21), (22, 19), (21, 24)): q.rectangle([x, y, x + 1, y + 1], fill='#4a362c')
def mist(q):
    q.rectangle([0, 17, 32, 32], fill='#2f7fae'); q.ellipse([8, 19, 16, 23], fill='#5fb04a'); q.ellipse([17, 22, 24, 25], fill='#5fb04a')
    for y, x in ((9, 6), (12, 11), (15, 7)): q.line([(x, y), (x + 13, y)], fill='#ffffff', width=1)
def moon(q): q.polygon([(2, 27), (12, 14), (20, 21), (25, 16), (31, 27)], fill='#2f6a44'); q.ellipse([12, 6, 21, 15], fill='#fff3c0'); q.ellipse([12, 4, 21, 11], fill='#31456e')
def wood(q): q.rectangle([0, 23, 32, 32], fill='#2b7fb3'); q.ellipse([6, 10, 18, 22], fill='#2f7d3c'); q.ellipse([14, 7, 26, 22], fill='#3f9a4a'); q.rectangle([11, 20, 13, 24], fill='#6b4427'); q.rectangle([19, 20, 21, 24], fill='#6b4427')
def rocks(q): q.rectangle([0, 21, 32, 32], fill='#1f66a9'); q.polygon([(5, 23), (9, 11), (14, 23)], fill='#8a6f58'); q.polygon([(13, 23), (20, 8), (27, 23)], fill='#a5876c'); q.line([(5, 24), (26, 24)], fill='#ffffff')
def plume(q):
    for k, c in enumerate(['#d8392f', '#f0a02a', '#ffe15a', '#3fa45a', '#2f8fe0', '#7a4fb0']): q.arc([6 + k, 7 + k, 30 - k, 31 - k], 180, 300, fill=c, width=2)
    q.line([(8, 25), (20, 13)], fill='#ffffff')
for area, sky, paint in [('homigot', '#ff9a5c', sunrise), ('baekdu', '#a9d8f0', lake), ('cheorwon', '#7f9fc4', field), ('seorak', '#8fd0ea', peak), ('seocheon', '#f2c48a', mud), ('upo', '#9cc9c4', mist),
    ('jiri', '#31456e', moon), ('ulleung', '#a9e0f0', wood), ('dokdo', '#8fd0ea', rocks), ('jeju', '#bfe8b0', plume)]: badge(area, sky, paint)

# ---- 만나는 장면: 지피티의 지도 한 부분을 1536×1024로 크게. [왼쪽, 위], 폭 840 ----
for area, (x, y) in { 'baekdu': (250, 200), 'cheorwon': (500, 150), 'seorak': (150, 140), 'seocheon': (400, 130), 'upo': (100, 250), 'jiri': (300, 130), 'ulleung': (350, 150), 'dokdo': (330, 200), 'jeju': (380, 60) }.items():
    save(Image.open(root / f'static/{area}-v1/map.webp').convert('RGB').crop((x, y, x + 840, y + 560)).resize((1536, 1024), Image.LANCZOS), f'scene-{area}.webp', quality=78, method=6)
