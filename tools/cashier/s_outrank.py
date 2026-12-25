# The winner on the throne with gold and bags of money; the others in the dungeon underneath, one barred cell each.
# -pw: the throne alone (the winner's phone). -pl: one cell (everybody else's phone).
G = GOLD(); V = M("#a3122c", .8, noise=.12, nscale=5); ST = M("#86797c", .8, noise=.12, nscale=1.2); PALE = M("#e2d5be", .4); PH = PHONE and name[-1]
sky([(0, "#4a4570"), (1, "#5a4a70")], .8)
if PH != "l":
    for w, y, z in ((5.4, 2.2, 6.2), (4.2, 3.1, 6.65)): box(-w, w, y, 8.4, z, z+.46, PALE, .06)
    box(-1.7, 1.7, 2.1, 8, 6.2, 6.7, V, .03); box(-1.7, 1.7, 3.0, 8, 6.65, 7.13, V, .03); box(-2.6, 2.6, 3.8, 8, 7.1, 7.56, PALE, .06)
    T = 7.55; Y = 5.6
    def throne():
        back = [(-2.05, 0), (2.05, 0), (2.25, 4.6), (2.1, 5.5), (1.4, 6.25), (0, 6.75), (-1.4, 6.25), (-2.1, 5.5), (-2.25, 4.6)]; curve([back], .5, G, (0, Y+1, T+.3), .12); curve([[(a*.78, b*.82+.7) for a, b in back]], .16, V, (0, Y+.72, T+.3), .1)
        r = 0
        for j in range(7):
            for i in range(4+j % 2): x = (i-(3+j % 2)/2)*.72; None
        box(-2.1, 2.1, Y-1.9, Y+1.2, T, T+.75, G, .12); box(-1.8, 1.8, Y-1.8, Y+1, T+.7, T+1.25, V, .2)
        for q in (-1, 1): box(q*2.1-.3, q*2.1+.3, Y-1.8, Y+1, T+1.9, T+2.3, G, .14); box(q*2.1-.24, q*2.1+.24, Y-1.7, Y+.9, T+2.2, T+2.42, V, .1); cyl((q*2.1, Y-1.6, T), (q*2.1, Y-1.6, T+2), .2, G, .26); ball((q*2.1, Y-1.75, T+2.12), .42, G); cyl((q*2.25, Y+1.2, T+4.6), (q*2.25, Y+1.2, T+5.9), .2, G, .13); ball((q*2.25, Y+1.2, T+6.15), .36, G); ball((q*2.25, Y+1.2, T+6.6), .12, M("#e01838", .1, coat=1))
        torus((0, Y+.95, T+7.25), .62, .13, G, (pi/2, 0, 0)); ball((0, Y+.9, T+7.25), .55, M("#c4122a", .08, coat=1, emit=.15), (1, .5, 1))
    e = group([o for o in new(throne)], (0, 0, T*.16)); e.scale = (.84, .95, .84)
    P["w"] = (0, Y-1.4, T+2.75); P["cw"] = (0, 2.0, 7.55)
    heap(-4.0, 4.6, 7.0, 1.5, 1.1, 1.25, 230, 2, 1.15); heap(4.0, 4.6, 7.0, 1.5, 1.1, 1.25, 230, 3, 1.15); bag(-3.6, 3.6, 7.1, 1.05, .15, -.05); bag(3.6, 3.6, 7.1, 1.05, -.15, .05)
CELLS = SEATS if not PH else [0] if PH == "l" else []; EE = E if not PH else 1.9; B = 1.3 if not PH else 2.7
if CELLS:
    curve([[(-EE, B), (EE, B), (EE, 6.0), (-EE, 6.0)]]+[arch(x, 3.3, 2.3, 2.3) for x in CELLS], .7, ST, b=.05); box(-EE, EE, 2.6, 2.8, B, 6, M("#2c242c", .9), 0); box(-EE, EE, .7, 2.7, 3.0, 3.3, M("#4a4048", .9), 0)
    box(-EE-.2, EE+.2, -.35, 8.6 if not PH else 3, 5.9, 6.24, PALE, .08); [light("POINT", (x, 1.3, 5.0), (0, 0, 0), 60, "#ffa050", .3) for x in CELLS]
def bars(x): [cyl((x+u, .05, 3.28), (x+u, .05, 3.3+1.15+(1.32-u*u)**.5), .06, M("#2a2a32", .35, metal=.9), n=14) for u in (-.58, 0, .58)]
[front(bars, x) for x in CELLS]
if PH == "w": box(-5.7, 5.7, 1.4, 8.8, 5.7, 6.24, V, .1)
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .6, 4.35); P[f"c{i}"] = (x, 0, 2.5)
light("SPOT", (0, -8, 26), (0, 5, 9.5), 9000, "#ffe9b8", .5, spot=32, blend=.6); light("AREA", (-4, -18, 19), (0, 2, 7), 3600, "#ffdcb4", 16, 6); light("AREA", (0, -14, 7), (0, 0, 2.5), 1300, "#ffd8b0", 26, 4)
