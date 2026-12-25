# python scenes.py <name> <scale%> <samples> <outdir>    names: doll1 doll2 dark1 dark2 train1 train2 (TV) dollp darkp trainp (phone) cast1..3
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD, HD+"/../one-take-story"]
from rooms import *; from rooms import _brick; import rooms
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; PH = name.endswith("p"); W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0
S = .6
def put(id, x, y, z, s=S, turn=0, talk=False, key=None): person(id, (x, y, z), s, turn, talk); P[key or id] = (x, y-.3, z+1.62*s); P[(key or id)+"_top"] = (x, y, z+3.9*s)

def dolls(e=1, people=True):
    """the hotel with its front off: three floors of three rooms"""
    X = [0, 6.35, 12.7]; Z = [0, 3.95, 7.9]
    kitchen(X[0], Z[0], e); lobby(X[1], Z[0], e*1.5); cellar(X[2], Z[0], e*2.4); cards(X[0], Z[1], e*1.7); bar(X[1], Z[1], e); bath(X[2], Z[1], e); pent(X[0], Z[2], e); roof(X[1], Z[2], e); film(X[2], Z[2], e)
    st = M("#e6d3ae", .75, noise=.12, nscale=1.2); tr = M("#f6e9cc", .6); R = 12.35+6.7
    for x in (-.35, 6.0, 12.35, R-.35): box(x, x+.35, -.25, 4.1, -.3, 11.7 if x in (-.35, 6.0, 12.35, R-.35) else 0, st, .03)
    for z in (-.35, 3.6, 7.55): box(-.55, R+.2, -.35, 4.2, z, z+.33, tr, .04)
    for a, b in ((-.6, 6.4), (12.3, R+.25)): # the two towers' roofs
        box(a, b, -.45, 4.4, 11.5, 11.9, tr, .05); sl = M("#2f4a5c", .5, noise=.3, nscale=3); o = cyl(((a+b)/2, 2, 11.9), ((a+b)/2, 2, 14.0), 4.95, sl, 2.6, 4); o.rotation_euler = (0, 0, math.pi/4); o.scale = (4.95, 3.37, 2.1); box((a+b)/2-1.85, (a+b)/2+1.85, .75, 3.25, 13.95, 14.15, GOLD(), .04)
        for u in (-1.5, 1.5): q = (a+b)/2+u; box(q-.5, q+.5, -.05, 1.5, 11.95, 13.2, tr, .04); box(q-.32, q+.32, -.1, .0, 12.15, 12.95, M("#ffd08a", .4, emit=2.2), .02)
        cyl(((a+b)/2, 2, 14.1), ((a+b)/2, 2, 15.4), .04, GOLD(), n=8); ball(((a+b)/2, 2, 15.4), .13, GOLD())
    k = M("#2a2228", .4, metal=.5); [cyl((7.0+i*4.7, 3.9, 8.7), (7.0+i*4.7, 3.9, 13.0), .06, k, n=8) for i in (0, 1)]; P["sign0"] = (6.6, 3.8, 13.4); P["sign1"] = (12.1, 3.8, 11.9)
    for i in range(9): box(4+i*.1-1.2, 14.9-i*.1+1.2-.0, -1.0-(8-i)*.32, -.3, -.4-(9-i)*.12, -.3-(9-i)*.12+.02, M("#d8c6a0", .7), .02) if i > 5 else None
    box(-40, 60, -40, 60, -1.0, -.8, M("#2f4a3c", .95, noise=.4, nscale=.6), 0); r = random.Random(5)
    for i in range(26):
        x = r.choice((r.uniform(-16, -2.5), r.uniform(21.5, 36))); y = r.uniform(1, 12); h = r.uniform(3, 7.5); g = M(r.choice(("#1c3a34", "#234840", "#16302c")), .9); [cyl((x, y, -1+h*.18*j), (x, y, -1+h*(.18*j+.42)), h*.24*(1-.2*j), g, .03, 14) for j in range(4)]
    if people:
        put("flambe", 1.5, 1.4, Z[0], talk=True); put("bags", X[1]+1.6, 1.2, Z[0]); put("weeds", X[2]+3.7, 1.4, Z[0]); put("fiasco", 4.3, .8, Z[1]); put("donna", X[1]+3.0, .9, Z[1], talk=True); put("quackett", X[2]+1.4, .7, Z[1]); put("ida", 1.0, 1.0, Z[2], talk=True); put("dottie", X[1]+1.7, .9, Z[2])
        for k, x, z in (("k0", 4.2, 0), ("k1", X[1]+4.3, 0), ("k2", X[1]+4.6, Z[1]), ("k3", X[2]+3, Z[2])): P[k] = (x, .5, z)
    for i, n in enumerate(("kitchen", "lobby", "cellar", "cards", "bar", "bath", "pent", "roof", "film")): P["r_"+n] = (X[i % 3]+.2, -.35, Z[i//3]-.18); P["q_"+n] = (X[i % 3]+5.8, -.35, Z[i//3]+3.5)
def cloud(x, y, z, s, seed=1, c="#27325c"):
    r = random.Random(seed); m = M(c, .95); [ball((x+r.uniform(-1, 1)*s*2.0, y+r.uniform(-.4, .4)*s, z+r.uniform(-.1, .5)*s*(1-abs(q)*.5)), r.uniform(.35, .85)*s, m, (1.15, .8, .8), 24) for q in [r.uniform(-1, 1) for _ in range(30)]]
def bolt(x, y, z, L, seed=2, w=.16):
    r = random.Random(seed); m = M("#dfe6ff", .5, emit=16); p = (x, y, z)
    for i in range(9): q = (p[0]+r.uniform(-1, .8)*L*.1, y, p[2]-L/9); cyl(p, q, w*(1-i*.08), m, n=8); (i in (3, 5)) and [cyl(q, (q[0]+u*L*.09*k, y, q[2]-L*.08*k), w*.45, m, w*.15, 8) for u, k in (((-1, 1)[i == 5], 1.3),)]; p = q
def night(e=1):
    sky([(0, "#5a6ea6"), (.10, "#35488a"), (.3, "#1d2b60"), (1, "#0c1438")], .6*e); light("SUN", (-20, -30, 26), (0, 0, 0), .9*e, "#a9c0ff", 6)

if name == "doll1":
    night(); dolls(2.6); light("AREA", (9, -26, 14), (9, 0, 6), 2600, "#ffe9cc", 16, 8); person("hunch", (-8.6, -3.2, -1), 2.55, .2, True); P["hunch"] = (-8.6, -3.2, 3); P["hunch_top"] = (-8.6, -3.2, 8.2); light("AREA", (-13, -15, 9), (-8.6, -3, 3), 1500, "#ffdcb0", 4)
    [cloud(*a) for a in ((-22, 40, 15, 4.6, 1), (-6, 44, 21, 4.8, 2), (12, 46, 22.5, 4.5, 3), (32, 40, 19, 5, 4), (-32, 42, 8, 4, 5), (38, 44, 9, 4, 6))]; bolt(-4.5, 39, 19, 15); light("POINT", (-6, 30, 12), (0, 0, 0), 9000, "#b8c8ff", 3)
    camera((2.1, -46, 8.6), (2.1, 0, 6.95), 45)
if name == "doll2":
    night(); kitchen(0, 0, 1); light("AREA", (3, -4.5, 4.4), (3, 1, 1), 230, "#ffe2b8", 4, 2)
    put("flambe", 1.45, .7, 0, .6, .25, True); put("donna", 4.5, .55, 0, .56, -.22, True); salmon(2.95, .3, 1.62, .62, (0, -.55, .15)); P["fish"] = (2.95, .3, 1.75)
    cyl((4.2, 2.0, .98), (4.2, 2.0, 1.02), .42, M("#e8ecef", .2, metal=.9)); [ball((3.95+i*.14, 2.0, 1.08), .1, M(c, .5), n=14) for i, c in enumerate(("#c8d43c", "#e0452a", "#c8d43c", "#e0a01c"))]
    box(-3, 9, -4, 0, -.12, 0, texmat(paper("#f1ead8", "#2f5c62", "check", 4), .3), 0, 1.6); camera((3.0, -5.6, 2.0), (3.0, 1.5, 1.42), 37)
if name == "dollp":
    rooms.TALL[0] = 5.2; night(); bar(0, 0, 1.5); box(0, 6, -5, 0, -.12, 0, texmat(paper("#20253f", "#c9b27a", "check", 4), .2), 0, 1.6); light("AREA", (3, -4, 4.5), (3, 1, 1.5), 170, "#ffe2b8", 3); put("donna", 3.0, .5, .0, .62, 0, True); camera((3, -5.6, 1.75), (3, 1.5, .82), 43)
exec(open(HD+"/scenes2.py").read()) if os.path.exists(HD+"/scenes2.py") else None
exec(open(HD+"/scenes3.py").read())
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
