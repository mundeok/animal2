"""Cuts the parts of the garden painting that can stand in front of the explorer.

Run:  python3 tools/build-garden-front.py   (needs opencv-python-headless, numpy, Pillow)
Reads static/garden-v3/map.webp, writes static/garden-v3/front/*.webp and prints the
prop list used by static/garden-v3/garden.js. Coordinates are map pixels (56 per tile).
"""
import json
from pathlib import Path
import cv2, numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'static/garden-v3'
T = 56
# name: (foot line in tiles, fade when the explorer is behind it, outline)
PARTS = {
    'shade-tree': (11.2, 1, [(0,470),(45,300),(140,255),(215,255),(265,285),(285,310),(318,345),(330,385),(372,430),(362,495),(300,500),(200,480),(155,520),(150,590),(180,632),(120,634),(100,645),(40,610),(55,520)]),
    'bench': (10.85, 0, [(143,560),(222,550),(228,575),(242,582),(238,612),(176,625),(150,615)]),
    'burrow': (10.7, 0, [(275,560),(300,540),(345,542),(362,575),(355,605),(290,605)]),
    'planter': (10.2, 0, [(422,540),(440,495),(490,474),(545,485),(588,520),(585,545),(530,568),(430,565)]),
    'arch': (6.45, 0, [(832,250),(860,205),(920,176),(985,195),(1020,250),(1015,300),(990,372),(972,368),(972,300),(940,245),(905,232),(880,250),(882,335),(866,352),(850,350),(850,270)]),
    'tree-top': (1.95, 1, [(545,0),(735,0),(728,40),(690,55),(662,110),(622,108),(615,60),(565,45)]),
    'tree-top-right': (2.95, 1, [(1150,0),(1335,0),(1338,70),(1270,95),(1268,165),(1230,168),(1232,105),(1155,75)]),
    'tree-right': (9.4, 1, [(1222,350),(1262,315),(1344,305),(1344,470),(1312,525),(1290,520),(1298,470),(1222,455),(1215,400)]),
    'tree-low-right': (18.9, 1, [(1160,920),(1230,888),(1300,900),(1315,960),(1320,1000),(1272,1030),(1262,1072),(1235,1070),(1245,1025),(1150,1005),(1145,970)]),
    'tomatoes': (14.6, 0, [(874,755),(890,668),(1090,642),(1100,660),(1112,730),(1132,770),(1128,790),(915,822),(872,790)]),
    'cabbages': (17.1, 0, [(718,830),(745,815),(780,802),(860,795),(902,810),(905,850),(962,900),(960,930),(790,962),(718,870)]),
    'can': (15.75, 0, [(934,830),(947,840),(955,822),(975,822),(983,848),(1004,846),(1002,868),(975,880),(945,876)]),
    'lettuces': (16.65, 0, [(1010,825),(1040,808),(1120,795),(1210,795),(1258,870),(1255,890),(1075,932),(1012,870)]),
    'greenhouse': (14.4, 0, [(1140,680),(1190,625),(1294,680),(1292,790),(1230,806),(1140,745)]),
}
art = cv2.imread(str(ART / 'map.webp')); H, W = art.shape[:2]
(ART / 'front').mkdir(exist_ok=True)
props = []
for name, (foot, fade, outline) in PARTS.items():
    poly = np.zeros((H, W), np.uint8); cv2.fillPoly(poly, [np.array(outline, np.int32)], 1)
    k = np.ones((3, 3), np.uint8)
    outer, inner = cv2.dilate(poly, k, iterations=5), cv2.erode(poly, k, iterations=5)
    m = np.full((H, W), cv2.GC_BGD, np.uint8)
    m[outer > 0] = cv2.GC_PR_BGD; m[poly > 0] = cv2.GC_PR_FGD; m[inner > 0] = cv2.GC_FGD
    x, y, w, h = cv2.boundingRect(outer); x0, y0, x1, y1 = max(0, x-40), max(0, y-40), min(W, x+w+40), min(H, y+h+40)
    part = m[y0:y1, x0:x1].copy()
    cv2.grabCut(art[y0:y1, x0:x1], part, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    a = np.zeros((H, W), np.uint8); a[y0:y1, x0:x1] = np.isin(part, (cv2.GC_FGD, cv2.GC_PR_FGD))
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, k)
    x, y, w, h = cv2.boundingRect(a)
    rgba = np.dstack([art[y:y+h, x:x+w, ::-1], a[y:y+h, x:x+w] * 255])
    Image.fromarray(rgba).save(ART / 'front' / f'{name}.webp', quality=88, method=6)
    props.append(dict(name=name, left=round(x/T, 3), top=round(y/T, 3), w=round(w/T, 3), h=round(h/T, 3), foot=foot, fade=fade))
print(',\n'.join(json.dumps(p) for p in props))
