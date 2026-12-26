# The stocks: the winner is on the plinth; the loser is in the stocks, and lunch has been thrown
G = GOLD(); ST = M("#a39a8e", .85, noise=.2, nscale=1.2); MB = M("#efe4d0", .4, coat=.4, noise=.08); WD = M("#9a5a2c", .6, noise=.3, nscale=2); DW = M("#5a3016", .6, noise=.3, nscale=2); RD = M("#a8142a", .75, noise=.1); TO = M("#d8281c", .25, coat=.8); GN = M("#3f8f3c", .6); IR = M("#4c4a50", .45, metal=.8); GR = M("#5a7a34", .95, noise=.2); CB = M("#7fae4a", .7)
sky([(0, "#ffe0b8"), (.5, "#9ab0d0"), (1, "#5a6a90")], .85); E = 8.6; X, L = -3.9, 4.0
box(-E, E, -2, 5, .8, 2.5, DW, .06); box(-E-.08, E+.08, -2.1, 5.1, 2.4, 2.8, ST, .08)
if TOP: # the foot of a white king, big enough to stand on
    lathe([(0, 0), (3.0, 0), (3.05, .5), (2.7, .8), (2.75, 1.1), (2.3, 1.5), (1.65, 2.2), (1.4, 3.6), (1.45, 4.6), (2.0, 5.2), (2.1, 5.45), (0, 5.45)], MB, 96, (X, 2, 2.8)); [torus((X, 2, 2.8+z), r, .11, G) for z, r in ((.62, 2.92), (1.3, 2.52), (4.75, 1.55), (5.3, 2.1))]; cyl((X, 2, 8.2), (X, 2, 8.42), 1.8, RD, n=64, b=.06)
    P["w"] = (X, 1.6, 10.3); P["cw"] = (X, -.6, 6.5); light("AREA", (X, -8, 14), (X, 2, 9), 500, "#ffe0b0", 4, 3)
if N or not TOP:
    [box(L+q*2.9-.28, L+q*2.9+.28, .2, .8, 2.8, 8.6, DW, .06) for q in (-1, 1)]; [ball((L+q*2.9, .5, 8.75), .34, G) for q in (-1, 1)]
    def board():
        hole = lambda x, r: [(L+x+r*cos(2*pi*k/48), 6.0+r*sin(2*pi*k/48)) for k in range(48)][::-1]
        curve([[(L-2.65, 4.1), (L+2.65, 4.1), (L+2.65, 7.95), (L-2.65, 7.95)], hole(0, 1.32)], .5, WD, (0, 0, 0), .05); [box(L+min(q*1.45, q*2.65), L+max(q*1.45, q*2.65), -.06, 0, 5.97, 6.05, DW, 0) for q in (-1, 1)]
        box(L-2.35, L-2.0, -.12, .02, 4.1, 7.95, IR, .03); box(L+2.0, L+2.35, -.12, .02, 4.1, 7.95, IR, .03)
        for x, z, s in ((-1.55, 7.3, .5), (1.5, 4.75, .44)): ball((L+x, -.1, z), s, TO, (1.15, .25, 1), 28); [ball((L+x+s*1.35*cos(a), -.08, z+s*1.25*sin(a)), s*.24, TO, (1, .5, 1.3), 14) for a in (.4, 1.5, 2.5, 3.7, 4.6, 5.6)]
    front(board)
    for x, y in ((-2.0, -1.0), (.2, -1.35), (1.9, -.9)): ball((L+x, y, 3.2), .42, TO, (1, 1, .88), 32); ball((L+x, y-.05, 3.58), .14, GN, (1.4, 1.2, .4), 12)
    ball((L-.9, -.9, 3.3), .52, CB, n=24); P["s0"] = (L, .6, 6.0); P["c0"] = (L, -2.1, 2.12)
SEATS = []
light("AREA", (-7, -16, 20), (0, 3, 7), 4400, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffd0a0", 6, 6)
