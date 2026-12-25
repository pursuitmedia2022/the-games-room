# The event screens in the black glass and gold style: python stage.py <buy|rent|haven|hall|audit|grow|card-K|neon-K> <out.png> <scale%> <samples>
# card-K = the board tile blown up, neon-K = its icon as a neon sign; K = pawn, haven, hall, audit (icon outlines from luxe.html?logos, env ICONS)
# One solid gold centrepiece on black glass, with the characters beside it. mock.cjs adds the words.
from boardkit import *
mode, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
g = M("#f3c35a", .13, metal=1); gs = M("#eab54a", .32, metal=1); blk = M("#050608", .05, coat=1); LIT[0] = 1; win = lit("#ffc878", 1.7); dkw = M("#0b0d12", .04, coat=1); cream = M("#f3ead6", .6)
FLOOR = "floor"; fl_ = box(-60, 60, -30, 70, -.2, 0, M("#040405", .38) if "card" in mode else M("#020304", .06 if "neon" not in mode else .16, coat=0 if "neon" in mode else 1), 0)
if "card" in mode: fl_.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = .1   # Kevin: weaker reflections
fl_.name = FLOOR
def spin(p, r, z0, z1, m, n=48): return cyl((p[0], p[1], z0), (p[0], p[1], z1), r, m, n=n, b=.02)
def pile(x, y, n, r, h, seed=1):
    q = random.Random(seed)
    for i in range(n):
        a = q.uniform(0, TAU); d = r*math.sqrt(q.random()); z = h*max(0, 1-(d/r)**1.6)*q.uniform(.75, 1); c = cyl((0, 0, -.02), (0, 0, .02), .16, g, n=36, b=.008); c.location = (x+d*math.cos(a), y+d*math.sin(a)*.75, z+.03); k = .5*min(1, d/r+.2); c.rotation_euler = (q.uniform(-k, k), q.uniform(-k, k), 0)
def stack(x, y, n, z=0, r=.2):
    q = random.Random(n*7+int(x*10))
    for i in range(n): spin((x+q.uniform(-.012, .012), y+q.uniform(-.012, .012)), r, z+i*.058, z+i*.058+.052, g)
def deco(x, y, floors, s=1, top=False, fin=8):
    """an Art Deco block in black glass with gold fins; floors light up one by one"""
    o = []; W = 1.0*s
    def bl(w, d, z, h, rows, cols, seed):
        q = random.Random(seed); box(x-w/2, x+w/2, y-d/2, y+d/2, z, z+h, dkw, .015*s); cw, rh = w/cols, h/rows
        for j in range(rows):
            for i in range(cols):
                m = win if q.random() < .72 else M("#241a10", .15, coat=1); a = x-w/2+(i+.22)*cw; box(a, a+cw*.56, y-d/2-.012*s, y-d/2, z+(j+.2)*rh, z+(j+.8)*rh, m, 0)
            for sd in (-1, 1):
                for i in range(cols): m = win if q.random() < .6 else M("#241a10", .15, coat=1); a = y-d/2+(i+.22)*d/cols; X = x+sd*w/2; box(min(X, X+sd*.012*s), max(X, X+sd*.012*s), a, a+d/cols*.56, z+(j+.2)*rh, z+(j+.8)*rh, m, 0)
        for i in range(cols+1):
            a = x-w/2+i*cw; box(a-.018*s, a+.018*s, y-d/2-.05*s, y-d/2+.01, z, z+h, g, .006*s); b = y-d/2+i*d/cols
            for sd in (-1, 1): X = x+sd*w/2; box(X-.03*s, X+.03*s, b-.018*s, b+.018*s, z, z+h, g, .006*s)
        box(x-w/2-.07*s, x+w/2+.07*s, y-d/2-.07*s, y+d/2+.07*s, z+h, z+h+.06*s, g, .015*s); return z+h+.06*s
    box(x-.85*s, x+.85*s, y-.85*s, y+.85*s, 0, .08*s, blk, .02*s); box(x-.8*s, x+.8*s, y-.8*s, y+.8*s, .08*s, .12*s, g, .01*s); z = .12*s
    if not floors: return z
    for f in range(min(floors, 3)): z = bl((1.2-f*.03)*s, (1.2-f*.03)*s, z, .5*s, 2, 5, f+3)
    if top:
        for f, (w, h, r, c) in enumerate(((.92, .95, 4, 4), (.68, .8, 3, 3), (.44, .6, 3, 2))): z = bl(w*s, w*s, z, h*s, r, c, f+11)
        lathe([(.2*s, 0), (.15*s, .12*s), (.07*s, .3*s), (.03*s, .5*s), (.012*s, 1.1*s), (0, 1.12*s)], g, (x, y, z), 32); z += 1.12*s
    return z
def temple(x, y, s=1):
    for i in range(4): box(x-(2.05-i*.13)*s, x+(2.05-i*.13)*s, y-(1.2-i*.13)*s, y+(1.1-i*.06)*s, i*.1*s, (i+1)*.1*s, blk if i % 2 == 0 else g, .015*s)
    n = 36; pr = lambda a: .15*s*(1-.07*(math.cos(a*14) > .2))
    for i in range(6):
        cx = x+(-1.4+i*.56)*s; v = [(cx+pr(k*TAU/112)*(1-.12*t)*math.cos(k*TAU/112), y-.62*s+pr(k*TAU/112)*(1-.12*t)*math.sin(k*TAU/112), (.48+t*1.42)*s) for t in (0, 1) for k in range(112)]; me = bpy.data.meshes.new("c"); me.from_pydata(v, [], [(k, (k+1) % 112, 112+(k+1) % 112, 112+k) for k in range(112)]); me.materials.append(g); link(bpy.data.objects.new("c", me))
        box(cx-.2*s, cx+.2*s, y-.82*s, y-.42*s, .4*s, .49*s, g, .02*s); lathe([(.13*s, 0), (.2*s, .07*s), (.2*s, .1*s)], g, (cx, y-.62*s, 1.88*s), 40); box(cx-.21*s, cx+.21*s, y-.83*s, y-.41*s, 1.97*s, 2.03*s, g, .01*s)
    box(x-1.6*s, x+1.6*s, y-.3*s, y+.9*s, .4*s, 2.03*s, dkw, .01); box(x-.3*s, x+.3*s, y-.33*s, y-.29*s, .4*s, 1.5*s, win, 0); [box(x+a*s-.14*s, x+a*s+.14*s, y-.33*s, y-.29*s, .85*s, 1.45*s, win, 0) for a in (-1.12, -.56, .56, 1.12)]
    box(x-1.78*s, x+1.78*s, y-.92*s, y+.95*s, 2.03*s, 2.3*s, g, .02*s); box(x-.95*s, x+.95*s, y-.95*s, y-.9*s, 2.06*s, 2.27*s, blk, .01); txt("CITY HALL", (x, y-.96*s, 2.165*s), .19*s, lit("#ffd27a", 1.4), "Federo", ex=.012); extr([(-1.9*s, 0), (1.9*s, 0), (0, .72*s)], y-.98*s, y+.95*s, g, .02*s, at=(x, 0, 2.3*s)); extr([(-1.5*s, 0), (1.5*s, 0), (0, .5*s)], y-.99*s, y-.97*s, blk, 0, at=(x, 0, 2.38*s)); ball((x, y-.99*s, 2.55*s), .13*s, g, (1, .4, 1), 30)
def icon3(k, H, put, m, thick=1):
    """the tile's own line icon, H high, made of round bars; put(x, z) -> a place"""
    I = [i for i in json.load(open(os.environ["ICONS"]))["icons"] if i["i"] == {"pawn": 1, "haven": 9, "hall": 16, "audit": 25, "rent": 20, "tower": 31, "scandal": 2, "tip": 11, "tax": 7, "divorce": 29, "smoke": 5, "pharma": 13, "oil": 21, "tech": 27}[k]]; 
    if k == "smoke":   # the cigarette needs its filter line, and its smoke nearer the tip
        r = max(I, key=lambda i: len(i["pts"]))["pts"]; X = [p[0] for p in r]; Y = [p[1] for p in r]; rest = [i for i in I if max(p[1] for p in i["pts"]) < min(Y)]; d = min(Y)-max(p[1] for i in rest for p in i["pts"])-1.2; e = max(X)-max(p[0] for i in rest for p in i["pts"])
        I = [i for i in I if i["pts"] is r]+[{**i, "pts": [(p[0]+e, p[1]+d) for p in i["pts"]]} for i in rest]+[{**I[0], "pts": [(min(X)+(max(X)-min(X))*.3, min(Y)), (min(X)+(max(X)-min(X))*.3, max(Y))]}]
    P = [p for i in I for p in i["pts"]]; x0, x1, y0, y1 = min(p[0] for p in P), max(p[0] for p in P), min(p[1] for p in P), max(p[1] for p in P); s = H/max(y1-y0, (x1-x0)*.8)
    for p_, i in enumerate(I): tube([put((a-(x0+x1)/2)*s, ((y0+y1)/2-b)*s) for a, b in i["pts"]], i["w"]*s/2*thick, m(p_, len(I)) if callable(m) else m, 10)
LK = ((0, -16, 2.6), (0, 0, 1.9), 50, .15); DOF = None
if mode == "buy":
    z = 3.2; lathe([(.9, 0), (.92, .06), (.5, .12), (.16, .2), (.09, .4), (.075, 1.4), (.1, 1.5), (.07, 1.6), (.07, 3.5), (.13, 3.6), (.05, 3.75), (.0, 3.95)], g, (0, .5, 0), 64); tube([(-1.25, .5, 3.05), (-1.2, .5, 3.35), (-.7, .5, 3.3), (0, .5, 3.15), (.7, .5, 3.3), (1.2, .5, 3.35), (1.25, .5, 3.05)], .055, g)
    for x, h in ((-1.25, 2.55), (1.25, 2.55), (0, 1.95)): ball((x, .4 if x else .1, h), .56, g, n=72); cyl((x, .4 if x else .1, h+.5), (x, .5 if x else .25, 3.1), .025, g, n=12); torus((x, .4 if x else .1, h+.56), .07, .02, g, (math.pi/2, 0, 0))
    person("tiffany", (-2.5, -.6, 0), .66, .22); [(stack(x, y, n)) for x, y, n in ((1.35, -.9, 5), (1.8, -1.05, 9), (1.62, -.55, 13), (2.15, -.7, 4))]
if mode == "rent":
    deco(.35, 1.2, 3, 1.12, True); person("duchess", (-1.75, -.4, 0), .84, .15); person("rhett", (2.35, -1.2, 0), .55, -.25); [bar(-.55+i*.24-1.9+1.4, -1.65, 0, 1.2, .15) for i in range(3)]; LK = ((0, -17, 3.4), (0, 0, 2.62), 48, .15)
if mode == "haven":
    lathe([(0, .34), (.8, .32), (1.7, .2), (2.35, .05), (2.45, 0)], gs, n=90); [stack(x, y, n, .22-.045*math.hypot(x, y)) for x, y, n in ((.0, -.7, 5), (.42, -.5, 9), (.1, -.25, 13), (.55, -.05, 17), (.95, -.35, 12), (1.3, -.7, 6), (1.4, -.2, 9), (1.0, .15, 14), (-.4, -.45, 4), (1.75, -.45, 4), (.75, -.9, 4))]
    M0 = globals()["M"]; import models; keep = models.M; models.M = lambda c, *a, **k: g; palm(-.95, .5, .2, 2.7, 1.75, 3, .16); palm(-.35, .8, .2, 1.9, 1.35, 5, .3); models.M = keep
    q = random.Random(4); [bar(-.75+i*.42, -1.3, .1, 2.1, .1) for i in range(3)]; [bar(-.54+i*.42, -1.28, .25, 2.1, .1) for i in range(2)]
    for i in range(12): a = q.uniform(0, TAU); wad(1.35+.42*math.cos(a), -1.15+.2*math.sin(a), .08+(i//4)*.1, 1.9, q.uniform(-.5, .5))
    person("chip", (-2.35, -1.0, 0), .78, .2)
if mode == "hall":
    temple(.1, 1.1, 1.18); person("mayor", (-2.15, -1.0, 0), .8, .15)
    e = group(new(lambda: (box(-.85, .85, -.03, .03, 0, 1.1, cream, .015), tube([(-.84, -.04, 1.08), (0, -.05, .42), (.84, -.04, 1.08)], .01, M("#b9a87e", .7)), cyl((0, -.03, .45), (0, -.09, .45), .17, M("#8a0f22", .25, coat=1), n=40, b=.02), txt("$", (0, -.095, .45), .22, g, ex=.01), [box(-.7+i*.02, .7-i*.03, .0+i*.012, .008+i*.012, .5, 1.32+i*.05, M("#86b780", .7), .003) for i in range(4)])), (1.7, -1.4, 0), (-.14, 0, -.2)).scale = (.7, .7, .7)
if mode == "audit":
    q = random.Random(7)
    for i in range(16): o = box(-1.15, 1.15, -.8, .8, 0, .055, M("#efe6d2" if i % 5 else "#0c0d10", .6), .006); o.location = (.45+q.uniform(-.06, .06), .5, i*.062); o.rotation_euler = (0, 0, q.uniform(-.09, .09))
    zz = 16*.062
    for i in range(7): box(-.45, 1.2-(i % 3)*.25, .95-i*.17, 1.0-i*.17, zz, zz+.004, M("#2a2622", .7), 0)
    o = new(lambda: (torus((0, 0, 0), 1.12, .1, g, (math.pi/2, 0, 0)), torus((0, 0, 0), 1.0, .03, gs, (math.pi/2, 0, 0)), cyl((0, 0, -1.2), (0, 0, -1.5), .1, g, n=32, b=.02), cyl((0, 0, -1.5), (0, 0, -2.75), .15, blk, .12, 32), lathe([(.12, 0), (.18, -.06), (.16, -.16), (0, -.2)], g, (0, 0, -2.75), 32))); group(o, (1.25, -1.0, 2.05), (.0, .62, -.12))
    person("tiffany", (1.33, -.55, 1.0), .62, -.1); person("audrey", (-1.85, -.6, 0), .92, .2)
if mode == "grow":
    for i, x in enumerate((-5.2, -2.6, 0, 2.6, 5.2)): deco(x, .6, i, 1.05, i == 4); PTS[str(i)] = (x, -.3, 0)
    person("tiffany", (3.75, -1.0, 0), .5, .2); LK = ((0, -21, 4.2), (0, 0, 2.55), 46, 0)
K = mode.split("-")[-1]
if mode.startswith("card"):
    c = {"pawn": "#c27a4a", "haven": "#12808c", "hall": "#7c1a34", "audit": "#4a5260", "rent": "#1f8f68", "tower": "#d9ab4a", "scandal": "#c81a14", "tip": "#1f55c0", "tax": "#b08a10", "divorce": "#d0407e", "smoke": "#8a4014", "pharma": "#1f9a4c", "oil": "#25262d", "tech": "#6a2fd8"}[K]; y = 1.0
    def up(o): o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, y, 2.35); return o
    for a in (rrect(1.72, 2.12, .2, -.12, .1, g, .05), rrect(1.655, 2.055, .15, 0, .14, blk, .03)): up(a)
    b = rrect(1.655, .42, .15, 0, .19, M("#d8641c" if K == "pawn" else c, .14, metal=.35, coat=1), .05); up(b).location.z = 2.35+1.6
    if K != "tower": icon3(K, 1.9, lambda u, v: (u, y-.2, 2.3+v), g, 1.2)
    else: deco(.2, .02, 3, .74, True)
    GEM = {"pawn": "#ff5a0a", "haven": "#0fb9c9", "hall": "#e0103c", "audit": "#5f7fb8", "rent": "#10b070", "tower": "#ffb21e"}; LAB = {"pawn": "For sale", "haven": "Collect the pot", "hall": "Free floor", "audit": "You're stuck here", "rent": "Pay up", "tower": "Tower built"}.get(K, "For sale").upper(); lb = os.environ.get("LABEL")
    if lb == "tab": txt(LAB, (0, y-.2, 3.95), min(.5, 5.6/len(LAB)), g, "Federo", ex=.03)   # the words in raised gold on the tile's own colour tab
    if lb == "gem":   # the colour tab itself is one huge step-cut stone, with the words set on its face
        import gems; bpy.data.objects.remove(b); a0 = list(S.objects); gems.step(1.5, .37, gems.gemmat(GEM[K], glow=.3), .24); gems.setting(1.5, .37, g, .04, .25); box(-1.4, 1.4, .4, .42, -.3, .3, M("#fff1d0", .3, metal=1), 0)
        for o in list(S.objects):
            if o not in a0: o.scale.y *= .5; o.location.y = o.location.y*.5+y-.25; o.location.z += 2.35+1.6
        txt(LAB, (-.03, y-.38, 3.95), min(.4, 4.0/len(LAB)), M("#fff8e4", .4, emit=.75), "Federo", ex=.012, bev=.004)
    if lb == "tag":   # a price tag on a gold chain, over the corner of the tile
        L = {"pawn": ["FOR", "SALE"], "audit": ["YOU'RE", "STUCK", "HERE"]}.get(K, LAB.split(" ")); e = M("#d8641c" if K == "pawn" else c, .14, metal=.35, coat=1)
        def tag():
            v = lambda t: [(-.56+t, -1.5+t), (.56-t, -1.5+t), (.56-t, -.22-t*.4), (.26-t*.5, .06-t), (-.26+t*.5, .06-t), (-.56+t, -.22-t*.4)]
            extr(v(0), -.03, .03, g, .015); extr(v(.05), -.05, -.028, e, .008); torus((0, -.06, -.13), .075, .022, g, (math.pi/2, 0, 0)); [txt(t, (0, -.06, -.62-i*.34+(len(L)-2)*.14), .33, g, "Federo", ex=.014) for i, t in enumerate(L)]
        group(new(tag), (1.62, y-.34, 3.98), (0, -.1, 0)); n = 9
        for i in range(n): t = i/(n-1); torus((1.62-.02*t, y-.36+.3*t, 3.88+.62*t), .055, .015, g, (0 if i % 2 else math.pi/2, .3, 0))
    root = link(bpy.data.objects.new("root", None))
    for o in list(S.objects):
        if o.parent is None and o is not root and o.type in ("MESH", "CURVE", "FONT") and (K == "tower" or o.location.y+0 >= 0) and o.name != FLOOR: o.parent = root
    root.rotation_euler = (0, 0, .2); root.location.z = -.2; import piles; piles.drop(K, ([(-.45, .85, -.6, .65, 0, 4, .2)] if K == "tower" else [])+[(-1.72, 1.72, .72, 1.3, 0, 4, .2), (-3.0, -1.7, -1.2, -.4, 0, 2, 0)]); person({"pawn": "tiffany", "haven": "chip", "hall": "mayor", "audit": "audrey", "rent": "duchess", "tower": "rhett", "scandal": "tiffany", "tip": "harry", "tax": "banker", "divorce": "rex", "smoke": "rhett", "pharma": "duchess", "oil": "judy", "tech": "max"}[K], (-2.35, -.75, 0), .66, .2)
if mode.startswith("neon"):
    y = .9; c = {"pawn": ("#ff8a2a", "#ffd070"), "haven": ("#10e0b0", "#ff3f98"), "hall": ("#ff3458", "#ffd070"), "audit": ("#58a8ff", "#ffffff")}[K]
    two = {"pawn": lambda j, n: j >= n-3, "haven": lambda j, n: j in (0, n-1), "hall": lambda j, n: j in (0, n-1), "audit": lambda j, n: j == 0}[K]
    icon3(K, 2.9, lambda u, v: (u, y, 2.45+v), (lambda j, n: M(c[1] if two(j, n) else c[0], .4, emit=1.6)), .4); icon3(K, 2.9, lambda u, v: (u+.05, y+.22, 2.45+v), gs, .5)
    I = [i for i in json.load(open(os.environ["ICONS"]))["icons"] if i["i"] == {"pawn": 1, "haven": 9, "hall": 16, "audit": 25}[K]]; P = [p for i in I for p in i["pts"]]; x0, x1, y0, y1 = min(p[0] for p in P), max(p[0] for p in P), min(p[1] for p in P), max(p[1] for p in P); s = 2.9/max(y1-y0, (x1-x0)*.8)
    for j, i in enumerate(I):
        for k, (a, b) in enumerate(i["pts"]): z = 2.45+((y0+y1)/2-b)*s; h = (a-(x0+x1)/2)*s; e = c[1] if two(j, len(I)) else c[0]; PTS[f"{j}|{e}|{k}|u"] = (h, y, z); PTS[f"{j}|{e}|{k}|r"] = (h, y, -z)
    [cyl((x, y+.25, 0), (x, y+.25, 1.1), .035, gs, n=14) for x in (-.5, .5)]; box(-.9, .9, y-.05, y+.55, 0, .12, blk, .03); light("AREA", (0, y-.6, 2.4), (0, y-6, 0), 110, c[0], 2.6).visible_glossy = False
    person({"pawn": "tiffany", "haven": "chip", "hall": "mayor", "audit": "audrey"}[K], (-2.7, -.5, 0), .7, .2)
if mode == "hall": pass
# studio: tall soft strips either side, a big soft top, a dark room between them
light("AREA", (-7, -4, 5), (0, 0, 1.6), 1100, "#ffe6bf", 2.2, 7); light("AREA", (7.5, -3, 5), (0, 0, 1.6), 800, "#fff1dc", 1.4, 7); light("AREA", (0, 5, 8), (0, 0, 1), 900, "#ffd9a0", 8, 2); light("AREA", (0, -11, 7), (0, 0, 1.6), 260, "#fff4e4", 5); light("AREA", (5, 7, 3), (0, 0, 2), 500, "#ffb860", 2, 5); sky([(0, "#a07c50"), (.25, "#5a4630"), (.6, "#1c1814"), (1, "#5a4c40")], .6 if mode.startswith("neon") else 1.1)
NE = mode.startswith("neon")
if not NE: light("AREA", (-3, -13, 9), (0, 0, 1.6), 520, "#fff0d8", 7, 3); light("AREA", (-4.5, -9, 2.6), (0, 0, 1.8), 420, "#ffe2b0", 3, 4); light("AREA", (6.5, -8, 3), (0, 0, 1.8), 380, "#ffe8c4", 2, 5)
for o in S.objects:
    if o.type == "LIGHT":
        o.visible_camera = False
        if NE and o.data.energy > 200: o.data.energy *= .45
        if mode.startswith("card") and o.location.x > 6: o.visible_glossy = False
        if o.location.y > 4 and o.location.z < 4: o.visible_glossy = False   # or the floor shows the lamp
box(-60, 60, 30, 30.2, -1, 40, M("#040405", .9), 0)
c = camera(LK[0], LK[1], LK[2], (LK[3], 0)); render(out, 1600, 900, scale, spp, .0, pts=PTS or None)
