# The throne on top, gold and bags of money all round it; the dungeon underneath, one barred cell for each of the others.
G = GOLD(); V = M("#a3122c", .8, noise=.18, nscale=5); st = postex(blocks("#a89890", "#4a3e44", 6, 9), 9); st2 = postex(blocks("#7d7078", "#2a222a", 7, 11, 9), 8)
sky([(0, "#3a3560"), (1, "#5a4a70")], .8)
# the hall behind
PH = PHONE and name[-1]  # w: the winner's phone gets the throne alone, l: the others get one cell
if not PH: curve([[(-E, 5.9)]+[(E, 5.9)]+[q for i in range(8) for x in (E-i*2*E/7.5,) for q in ((x, 15.6), (x-E/7.5, 15.6), (x-E/7.5, 14.7), (x-2*E/7.5, 14.7))][:-2]], .5, st, (0, 12, 0), .06)
if not PH: box(-E, E, 0, 12.4, 5.8, 6.2, texmat(paper("#e8dcc4", "#4a2a30", "check", 4), .16), 0, 7)
def glass(x):
    w = curve([arch(x, 9.4, 2.7, 4.7)], .1, M("#0a0c18", .5), (0, 11.8, 0), .16); r = random.Random(int(x*7)+3); C = ("#2f6fe8", "#8fb8ff", "#6a42c8", "#e0324a", "#f5b93c", "#2fa078")
    for j in range(9):
        for i in range(5):
            u, z = x-1.04+i*.52, 9.72+j*.52; t = z-(9.4+3.35)
            if t > 0 and hypot(u-x, t) > 1.12: continue
            box(u-.23, u+.23, 11.5, 11.6, z-.23, z+.23, M(r.choice(C), .3, emit=1.5), .02)
[glass(x) for x in (-8.7, -4.55, 4.55, 8.7) if not PH]
def pillar(x): m = M("#b3a49a", .7, noise=.15, nscale=2); cyl((x, 10.4, 6), (x, 10.4, 15.2), .6, m); cyl((x, 10.4, 6.1), (x, 10.4, 7), .9, m, .78); cyl((x, 10.4, 14.8), (x, 10.4, 15.5), .75, m, .95); ball((x, 10.4, 15.9), .5, G)
[pillar(x) for x in (-10.7, -6.6, 6.6, 10.7) if not PH]
def banner(x):
    b = [(-1, 0), (0, -.7), (1, 0), (1, 4.6), (-1, 4.6)]; curve([b], .05, M("#7a1028", .9), (x, 9.5, 9.6)); curve([[(q[0]*.86, q[1]*.95+.16) for q in b], [(q[0]*.78, q[1]*.92+.26) for q in b]], .03, G, (x, 9.42, 9.6), .01); curve([[(-.5, 0), (-.62, .9), (-.28, .5), (0, 1.1), (.28, .5), (.62, .9), (.5, 0)]], .04, G, (x, 9.4, 11.2), .02)
[banner(x) for x in (-6.6, 6.6) if not PH]
RICH = r"""
# steps and throne
for i, (w, z) in enumerate(((7.4, 6.2), (6.2, 6.65), (5.0, 7.1))): box(-w, w, 2.2+i*.8, 9, z, z+.45, M("#d9cbb4", .35, noise=.08), .05); box(-w-.04, w+.04, 2.14+i*.8, 9, z+.36, z+.44, G, .02); box(-1.9, 1.9, 2.1+i*.8, 9, z, z+.47, M("#8c1026", .95), .03)
T = 7.55; Y = 5.6
def throne():
    back = [(-2.05, 0), (2.05, 0), (2.25, 4.6), (2.1, 5.5), (1.4, 6.25), (0, 6.75), (-1.4, 6.25), (-2.1, 5.5), (-2.25, 4.6)]; curve([back], .5, G, (0, Y+1, T+.3), .12); curve([[(a*.78, b*.82+.7) for a, b in back]], .16, V, (0, Y+.72, T+.3), .1)
    r = 0
    for j in range(7):
        for i in range(4+j % 2): x = (i-(3+j % 2)/2)*.72; ball((x, Y+.6, T+1.5+j*.62), .075, G, n=14)
    box(-2.1, 2.1, Y-1.9, Y+1.2, T, T+.75, G, .12); box(-1.8, 1.8, Y-1.8, Y+1, T+.7, T+1.25, V, .2)
    for q in (-1, 1): box(q*2.1-.3, q*2.1+.3, Y-1.8, Y+1, T+1.9, T+2.3, G, .14); box(q*2.1-.24, q*2.1+.24, Y-1.7, Y+.9, T+2.2, T+2.42, V, .1); cyl((q*2.1, Y-1.6, T), (q*2.1, Y-1.6, T+2), .2, G, .26); ball((q*2.1, Y-1.75, T+2.12), .42, G); cyl((q*2.25, Y+1.2, T+4.6), (q*2.25, Y+1.2, T+5.9), .2, G, .13); ball((q*2.25, Y+1.2, T+6.15), .36, G); ball((q*2.25, Y+1.2, T+6.6), .12, M("#e01838", .1, coat=1))
    torus((0, Y+.95, T+7.25), .62, .13, G, (pi/2, 0, 0)); ball((0, Y+.9, T+7.25), .55, M("#c4122a", .08, coat=1, emit=.15), (1, .5, 1))
e = group([o for o in new(throne)], (0, 0, T*.16)); e.scale = (.84, .95, .84)
P["w"] = (0, Y-1.4, T+2.75); P["cw"] = (0, 2.0, 7.55)
# riches
heap(-4.5, 4.4, 6.9, 2.7, 1.5, 1.9, 520, 2, 1, 9); heap(4.6, 4.4, 6.9, 2.8, 1.5, 1.7, 520, 3, 1, 9); heap(-8.0, 3.2, 6.2, 1.9, 1.2, .9, 240, 4, 1, 4); heap(8.3, 3.2, 6.2, 1.9, 1.2, .9, 240, 5, 1, 4)
bag(-3.0, 3.1, 6.95, 1.0, .25, -.06); bag(-6.6, 3.0, 6.3, 1.2, .1, .05); bag(3.2, 3.2, 6.95, 1.05, -.2, .06); bag(-5.4, 5.2, 8.3, 1.0, .1, -.12, "#b58a50"); bag(5.4, 5.0, 8.1, 1.05, -.1, .12, "#b58a50"); bag(8.9, 3.4, 6.7, 1.1, -.2, .08)
chest(6.3, 2.5, 6.25, .95, -.16, 7); r = random.Random(4)
for i in range(70): x = r.uniform(-10, 10); y = r.uniform(.5, 2.1); coin((x, y, 6.25), (r.uniform(-.1, .1), r.uniform(-.1, .1), 0))
def goblet(x, y, z, s=1, rot=None): lathe([(0, 0), (.42, 0), (.4, .08), (.1, .2), (.09, .62), (.2, .75), (.46, 1.0), (.5, 1.5), (.45, 1.5), (.4, 1.05), (0, .85)], G, 40, (x, y, z), (s,)*3, rot)
goblet(-9.0, 2.0, 6.2, .8); goblet(1.9, 1.5, 6.55, .75, (0, 1.4, .4))
def candle(x, y):
    cyl((x, y, 6.2), (x, y, 11.4), .09, G); cyl((x, y, 6.2), (x, y, 6.4), .55, G, .4)
    for i in (-1, 0, 1): z = 11.4+(i == 0)*.3; cyl((x, y, 10.9), (x+i*.62, y, z), .05, G, n=10); cyl((x+i*.62, y, z), (x+i*.62, y, z+.1), .2, G); cyl((x+i*.62, y, z+.1), (x+i*.62, y, z+.65), .1, M("#f7eed8", .6, emit=.3)); ball((x+i*.62, y, z+.84), .09, M("#ffb24a", .5, emit=20), (1, 1, 2), 12)
    light("POINT", (x, y-.6, 12.8), (0, 0, 0), 260, "#ffa84a", .3)
[candle(x, 7.2) for x in (-9.9, 9.9) if not PH]
"""
if PH == "w": RICH = RICH.replace("heap(-8.0", "0 and heap(-8.0").replace("heap(8.3", "0 and heap(8.3").replace("bag(-6.6", "0 and bag(-6.6").replace("bag(8.9", "0 and bag(8.9").replace("chest(6.3", "0 and chest(6.3").replace("r.uniform(-10, 10)", "r.uniform(-5, 5)").replace("goblet(-9.0", "0 and goblet(-9.0").replace("[candle(x", "0 and [candle(x").replace("for i, (w, z) in enumerate(((7.4", "for i, (w, z) in enumerate(((5.3").replace("(6.2, 6.65)", "(4.6, 6.65)").replace("(5.0, 7.1)", "(3.9, 7.1)").replace("heap(-4.5, 4.4, 6.9, 2.7", "heap(-3.6, 4.4, 6.9, 1.9").replace("heap(4.6, 4.4, 6.9, 2.8", "heap(3.6, 4.4, 6.9, 1.9").replace("bag(-5.4, 5.2", "bag(-4.2, 5.2").replace("bag(5.4, 5.0", "bag(4.2, 5.0")
if PH != "l": exec(RICH)
if PH: st = postex(blocks("#a89890", "#4a3e44", 6, 9), 9)
# the dungeon: a wall with seven arched cells
CELLS = SEATS if not PH else [0]
if PH == "w": CELLS = []
if not PH: box(-E-.2, E+.2, -.5, 3.2, 1.1, 1.5, M("#8a7c80", .7, noise=.2), .06); [box(q*E-.45, q*E+.45, -.3, 3.2, 1.4, 6.0, st, .06) for q in (-1, 1)]
if PH == "w": box(-5.6, 5.6, .6, 9, 5.6, 6.24, M("#d9cbb4", .4, noise=.1), .08); box(-5.65, 5.65, .55, .62, 5.8, 6.1, G, .02)
if PH != "w":
    cells = [arch(x, 3.35, 2.3, 2.25) for x in CELLS]; B = 1.35 if not PH else 2.7; EE = E if not PH else 1.9; W = [(-EE, B), (EE, B), (EE, 6.1), (-EE, 6.1)]
    wall = curve([W]+cells, .7, st2, (0, 0, 0), .05)
    box(-EE, EE, 3, 3.2, B, 6, st2, 0, 9); box(-EE, EE, .7, 3, 3.0, 3.35, M("#4a4048", .9, noise=.3), 0); box(-EE-.15, EE+.15, -.35, 9 if not PH else 3.4, 5.95, 6.24, M("#d9cbb4", .4, noise=.1), .06); box(-EE-.15, EE+.15, -.4, -.3, 6.0, 6.18, G, .02)
    for x in CELLS: curve([arch(x, 3.35, 2.72, 2.5), arch(x, 3.35, 2.3, 2.25)], .12, M("#8a7c80", .7, noise=.2), (0, -.16, 0), .04); box(x-1.45, x+1.45, -.32, .1, 3.12, 3.36, M("#8a7c80", .7, noise=.2), .04); light("POINT", (x, 1.4, 5.0), (0, 0, 0), 70, "#ffa050", .3)
def bars(x):
    k = M("#23232a", .35, metal=.9); [cyl((x+u, .05, 3.3), (x+u, .05, 3.35+1.1+(1.32-u*u)**.5), .055, k, n=12) for u in (-.76, -.38, 0, .38, .76)]; cyl((x-1.15, .02, 3.95), (x+1.15, .02, 3.95), .05, k, n=10)
[front(bars, x) for x in CELLS]
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .6, 4.32); P[f"c{i}"] = (x, -.2, 2.6)
light("SPOT", (0, -8, 26), (0, 5, 9.5), 9000, "#ffe9b8", .5, spot=32, blend=.6); light("AREA", (-4, -18, 19), (0, 2, 7), 3600, "#ffdcb4", 16, 6); light("AREA", (22, -8, 14), (4, 4, 8), 900, "#8fb0ff", 4, 9); light("AREA", (0, -14, 7), (0, 0, 2.5), 1500, "#ffc890", 26, 4)
