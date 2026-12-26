# The piggy bank: the winner sits on a giant gold pig; the others are the small change, in tip jars
G = GOLD(); BL = M("#0b0b0f", .12, coat=1); PG = M("#f0b040", .22, metal=1); PK = M("#c87820", .3, metal=1); EY = M("#120c08", .2, coat=1)
sky([(0, "#8a6a40"), (.5, "#e8c890"), (1, "#5a4a50")], .9)
box(-E, E, -2.0, 2.4, .8, 2.7, BL, .08); box(-E-.08, E+.08, -2.1, 2.45, .7, .9, G, .03); box(-E-.08, E+.08, -2.1, 2.45, 2.6, 2.76, G, .03)
if TOP:
    y = 5.6; cyl((0, y, 1), (0, y, 4.6), 4.9, BL, n=96, b=.08); cyl((0, y, 4.5), (0, y, 4.68), 4.98, G, n=96); Z = 7.6
    [cyl((q*1.7, y-1.7, 4.6), (q*1.7, y-1.7, 6.4), .72, PG, .8) for q in (-1, 1)]; [cyl((q*1.7, y-1.75, 4.6), (q*1.7, y-1.75, 4.95), .76, PK) for q in (-1, 1)]
    ball((0, y, Z), 1, PG, (3.6, 3.1, 2.75), 64)
    cyl((0, y-3.5, Z-.25), (0, y-2.6, Z-.25), 1.1, PG, n=48, b=.1); [ball((q*.4, y-3.55, Z-.25), .22, PK, (.75, .4, 1.1)) for q in (-1, 1)]
    [ball((q*1.75, y-2.62, Z+.75), .24, EY) for q in (-1, 1)]
    for q in (-1, 1): ball((q*2.35, y-1.5, Z+2.35), 1, PG, (.62, .24, .85), 40, (.3, q*.55, 0)); ball((q*2.38, y-1.72, Z+2.32), 1, PK, (.38, .1, .56), 32, (.3, q*.55, 0)); ball((q*2.35, y-2.35, Z-.45), .4, PK, (1, .3, .8))
    box(-1.0, 1.0, y-1.0, y-.5, Z+2.6, Z+2.78, M("#201408", .6), .02)
    P["w"] = (0, y-.8, Z+4.35); P["cw"] = (0, y-3.8, Z-1.95); light("AREA", (0, y-9, Z+5), (0, y, Z), 700, "#ffe9c0", 5, 4)
    r = random.Random(3); [coin((r.choice((-1, 1))*r.uniform(2.7, 4.5), y-r.uniform(1.5, 3.2), 4.72+.07*(k % 3)), (0, 0, k), 1.1) for k in range(34)]
gl = mat("#dfeeff", .05, coat=1, alpha=.2); rim = M("#eef6ff", .1, coat=1)
def jar(x):
    F = 2.76; lathe([(0, 0), (.9, 0), (1.0, .12), (1.0, 1.7), (.94, 1.85), (1.0, 1.95)], gl, 64, (x, -.6, F)); torus((x, -.6, F+1.95), .99, .06, rim); torus((x, -.6, F+.08), .95, .05, rim)
    cyl((x-.72, -1.4, F+.3), (x-.72, -1.4, F+1.6), .035, M("#ffffff", .3, emit=1.2), n=10)
    r = random.Random(int(x*9)); [coin((x+r.uniform(-.5, .5), -1.0+r.uniform(-.25, .2), F+.12+.09*k), (r.uniform(-.3, .3), r.uniform(-.3, .3), 0), .8, M("#c47a48", .35, metal=1)) for k in range(5)]
for i, x in enumerate(SEATS): front(jar, x); P[f"s{i}"] = (x, -.6, 4.2); P[f"c{i}"] = (x, -2.1, 2.36)
light("AREA", (-7, -16, 20), (0, 3, 7), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 12), (4, 3, 7), 1500, "#ffd9a0", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 900, "#ffe9d0", 26, 3)
