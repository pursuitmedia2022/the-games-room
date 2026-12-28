# eight letterings for the Greedwich jewel -> designs.json: {n: [{p: polygons, m: gold|plat, g: [top, bottom] of the shading, up: how proud}], gem: [x, y, r]}
import json, math, os
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
from PIL import ImageFont
def glyph(f, gs, n, x, y, k):
    p = DecomposingRecordingPen(gs); gs[n].draw(p); C = []; P = None
    for op, a in p.value:
        if op == "moveTo": C.append([a[0]]); P = a[0]
        elif op == "lineTo": C[-1].append(a[0]); P = a[0]
        elif op == "qCurveTo":
            a = list(a)
            if a[-1] is None: a = a[:-1]; s = ((a[-1][0]+a[0][0])/2, (a[-1][1]+a[0][1])/2); C.append([s]); P = s; a.append(s)
            pts = []
            for i in range(len(a)-1): e = a[i+1] if i == len(a)-2 else ((a[i][0]+a[i+1][0])/2, (a[i][1]+a[i+1][1])/2); pts.append((a[i], e))
            for q, e in pts:
                C[-1] += [tuple((1-t)**2*P[j]+2*t*(1-t)*q[j]+t*t*e[j] for j in (0, 1)) for t in (i/12 for i in range(1, 13))]; P = e
        elif op == "curveTo":
            b, c, e = a; C[-1] += [tuple((1-t)**3*P[j]+3*t*(1-t)**2*b[j]+3*t*t*(1-t)*c[j]+t**3*e[j] for j in (0, 1)) for t in (i/14 for i in range(1, 15))]; P = e
    ar = lambda q: sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q)))
    C = [q for q in C if len(q) > 2]; sg = ar(max(C, key=lambda q: abs(ar(q)))) > 0; T = lambda q: Polygon([(x+a*k, y-b*k) for a, b in q]).buffer(0)
    return unary_union([T(q) for q in C if (ar(q) > 0) == sg]).difference(unary_union([T(q) for q in C if (ar(q) > 0) != sg]))
def text(path, t, size, cx, cy, sp, ref=None):
    f = TTFont(path); gs = f.getGlyphSet(); cm = f.getBestCmap(); pf = ImageFont.truetype(path, size); k = size/f["head"].unitsPerEm; asc = pf.getmetrics()[0]; b = pf.getbbox(ref or t)
    if ref: ws = [pf.getlength(c) for c in t]; tot = sum(ws)+sp*(len(t)-1); x = cx-tot/2; ys = cy-(b[1]+b[3])/2+asc; xs = []; [(xs.append(x), x := x+w+sp) for w in ws]
    else: x0 = cx-(b[0]+b[2])/2; xs = [x0+pf.getlength(t[:i+1])-pf.getlength(t[i]) for i in range(len(t))]; ys = cy-(b[1]+b[3])/2+asc; tot = b[2]-b[0]
    return unary_union([glyph(f, gs, cm[ord(c)], x, ys, k) for c, x in zip(t, xs) if c != " "]), cx-tot/2, cx+tot/2
from shapely import affinity as A
from shapely.geometry import box, LineString, Point
D, OS, LI = "dafoe.ttf", "os7.ttf", "lime.ttf"   # Mr Dafoe, Open Sans at weight 700, Limelight, from Google Fonts, in the folder it runs in
J = lambda g: [[[list(q) for q in p.exterior.coords][:-1]]+[[list(q) for q in r.coords][:-1] for r in p.interiors] for p in (g.geoms if hasattr(g, "geoms") else [g])]
def fit(path, t, w, sp=0, ref=None):
    g, *_ = text(path, t, 300, 0, 0, sp, ref); b = g.bounds; k = w/(b[2]-b[0]); g = A.scale(g, k, k, origin=(0, 0)); b = g.bounds; return A.translate(g, -(b[0]+b[2])/2, -b[1])   # centred on x=0, top at y=0
def part(g, m, up=0, fat=5, bot=None): g = g.buffer(fat).simplify(.35); b = g.bounds; return dict(p=J(g), m=m, g=[b[1], bot or b[3]], up=up)
name = A.translate(fit(D, "Greedwich", 1560), 1000, 480); caps = lambda w, y, x=1000: A.translate(fit(OS, "WELCOME TO", w, 100, "H"), x, y)
base = 800   # the script's shading ends here, the G's tail stays honey gold
wc = caps(1370, 330)   # bigger, now the lines are gone
O = {}
O[1] = [part(name, "gold", 1, bot=base), part(wc, "gold")]
O[2] = [part(name, "plat", 1, bot=base), part(wc, "plat")]
O[3] = [part(name, "gold", 1, bot=base), part(wc, "plat")]
dot = min(name.geoms, key=lambda p: p.area); c = dot.centroid; nodot = MultiPolygon([p for p in name.geoms if p is not dot]) if hasattr(name, "geoms") else name
O[4] = [part(nodot, "gold", 1, bot=base), part(wc, "gold"), dict(gem=[c.x+4, c.y-24, 58])]
# a small crown, tipped on the G
W, H = 250, 165; cr = Polygon([(-W/2, 0), (-W/2-14, -H*.72), (-W*.27, -H*.36), (0, -H), (W*.27, -H*.36), (W/2+14, -H*.72), (W/2, 0)]); cr = cr.union(box(-W/2, 8, W/2, 40)).union(unary_union([Point(x, y).buffer(19) for x, y in ((-W/2-14, -H*.72-10), (0, -H-10), (W/2+14, -H*.72-10))]))
put = lambda g: A.translate(A.rotate(g, -17, origin=(0, 0)), 480, 456)
q = put(Point(0, -45).buffer(1)).centroid
O[5] = [part(name, "gold", 1, bot=base), part(caps(1060, 366, 1225), "gold"), part(put(cr), "plat", 1.6, 2), dict(gem=[q.x, q.y, 40, 1.6])]
# the welcome on an arch, a sweep under the name
def arch(w, R, cx, topy):
    f = TTFont(OS); gs = f.getGlyphSet(); cm = f.getBestCmap(); pf = ImageFont.truetype(OS, 150); k = 150/f["head"].unitsPerEm; t = "WELCOME TO"; ws = [pf.getlength(c) for c in t]; sp = (w-sum(ws))/(len(t)-1); s = -w/2; out = []
    for ch, a in zip(t, ws):
        th = (s+a/2)/R
        if ch != " ": out.append(A.translate(A.rotate(glyph(f, gs, cm[ord(ch)], -a/2, -R, k), math.degrees(th), origin=(0, 0)), cx, topy+R+110))
        s += a+sp
    return unary_union(out)
pts = [(480+1300*t, 950-125*t-50*math.sin(math.pi*t)) for t in (i/120 for i in range(121))]; sw = unary_union([LineString(pts[i:i+2]).buffer(1+15*math.sin(math.pi*min(1, (i+.5)/120))**.7) for i in range(120)])
O[6] = [part(name, "gold", 1, bot=base), part(arch(1480, 2300, 1030, 258), "gold")]
def wel(w, x, y):
    a, b = fit(D, "Welcome", 1000), fit(D, "to", 1000*.205); ab, bb = a.bounds, b.bounds; g = unary_union([a, A.translate(b, ab[2]-bb[0]+45, ab[3]-bb[3])]); g = A.scale(g, w/1250, w/1250, origin=(0, 0)); b = g.bounds; return A.translate(g, x-(b[0]+b[2])/2, y-b[1])
O[7] = [part(name, "gold", 1, bot=base), part(wel(1080, 900, 222), "plat", .4, 4)]
O[8] = [part(A.translate(fit(LI, "GREEDWICH", 1700, 14, "H"), 1000, 520), "gold", 1, 1), part(wel(1060, 1000, 215), "plat", 1.4, 4)]
json.dump(O, open(os.path.dirname(os.path.abspath(__file__))+"/greedwich.json", "w"))
