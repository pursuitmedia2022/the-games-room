# The Last Confession (Kevin 2026-12-26: "Saint of the Pub"): the winner is the saint in the stained-glass window, the others sit in the pew
G = GOLD(); OAK = M("#8a4a24", .5, noise=.3, nscale=2.2); DK = M("#5c2c14", .45, noise=.3, nscale=2); VEL = M("#4b1a86", .8, noise=.12, nscale=5); IV = M("#efe4c8", .5); WAX = M("#f6ecd2", .5, emit=.12); FLAME = M("#ffb53a", .3, emit=9); ST = M("#8d8092", .8, noise=.14, nscale=1.4)
sky([(0, "#4a3a6a"), (1, "#5a4a70")], .8)
def candle(x, y, z, h=.9, r=.17): cyl((x, y, z), (x, y, z+h), r, WAX, n=20, b=.04); ball((x, y, z+h+.2), .1, FLAME, (1, 1, 2), 16)
def lights():
    light("SPOT", (0, -8, 26), (0, 5, 9.5), 6500, "#ffe9b8", .5, spot=34, blend=.6); light("AREA", (-6, -16, 22), (0, 3, 7), 4000, "#ffe3c0", 14, 8); light("AREA", (20, -12, 14), (4, 4, 6), 1300, "#c0a8ff", 5, 9); light("AREA", (0, -16, 5), (0, 0, 3), 1000, "#ffe0b8", 26, 3)
if TOP:
    W, H, Z = 5.6, 7.0, 7.1
    curve([arch(0, Z-.4, W+1.5, H+1.3), arch(0, Z, W, H)], .9, ST, (0, 6, 0), .08); curve([arch(0, Z-.05, W+.25, H+.2), arch(0, Z+.12, W-.25, H-.2)], .5, G, (0, 5.6, 0), .06)
    CC, cz = ["#7a2fd0", "#f2a51c", "#2f6fe0", "#d02848", "#f2a51c", "#1f9a66"], Z+3.6
    n = 24 # rays of coloured glass, cut to the arch
    def edge(a):
        r = 9
        while r > .2:
            x, z = r*cos(a), cz+r*sin(a); top = Z+H-W/2
            if abs(x) < W/2 and z > Z and (z < top or hypot(x, z-top) < W/2): return r
            r -= .03
        return .2
    for i in range(n):
        a = [2*pi*(i+t/6)/n for t in range(7)]; pts = [(1.0*cos(q), cz+1.0*sin(q)) for q in a]+[(edge(q)*cos(q), cz+edge(q)*sin(q)) for q in a[::-1]]
        curve([pts], .1, M(CC[i % 6], .15, coat=1, emit=.5), (0, 6.3, 0), 0); cyl((cos(a[0]), 6.2, cz+sin(a[0])), (edge(a[0])*cos(a[0]), 6.2, cz+edge(a[0])*sin(a[0])), .05, DK, n=8)
    for r in (2.15,): torus((0, 6.2, cz), r, .06, DK, (pi/2, 0, 0))
    torus((0, 6.1, cz), 2.45, .14, M("#ffcf4a", .2, metal=.8, emit=.5), (pi/2, 0, 0))
    lathe([(0, 0), (1.03, 0)], M("#3a1070", .15, coat=1, emit=.5), 48, (0, 6.32, cz), rot=(pi/2, 0, 0)); torus((0, 6.2, cz), 1.0, .06, DK, (pi/2, 0, 0)) # a pint in glass: seen when nobody won
    curve([[(-.38, -.6), (.38, -.6), (.46, .3), (-.46, .3)]], .08, M("#f2a51c", .15, coat=1, emit=.7), (0, 6.2, cz), .02); torus((.55, 6.2, cz-.12), .22, .06, M("#f2a51c", .15, coat=1, emit=.7), (pi/2, 0, 0)); [ball((u, 6.15, cz+.38), .2, M("#fff6e2", .5, emit=.4), (1, .4, 1), 20) for u in (-.32, 0, .32)]
    box(-4.4, 4.4, 3.4, 8, Z-.95, Z-.4, IV, .08); box(-4.0, 4.0, 3.8, 8, 3, Z-.95, ST, .05); box(-1.5, 1.5, 3.25, 5, Z-2.4, Z-.38, VEL, .05); box(-1.5, 1.5, 3.2, 3.3, Z-2.5, Z-2.25, G, .03)
    for k in (-1, 1): [candle(k*x, 4.2, Z-.4, h) for x, h in ((3.9, 1.5), (3.45, .9), (3.0, 1.2))]
    P["w"] = (0, 5, cz-.1); P["cw"] = (0, 3, Z+.25)
def pew():
    box(-E, E, -.3, .1, 1.3, 4.25, OAK, .06); box(-E-.15, E+.15, -.45, .25, 4.2, 4.55, DK, .1); box(-E-.05, E+.05, -.42, .1, 1.2, 1.6, DK, .05)
    for k in (-1, 1): curve([[(-.38, 0), (.38, 0), (.38, 3.6), (.2, 4.0), (-.2, 4.0), (-.38, 3.6)]], 2.6, DK, (k*(E+.1), -.6, 1.2), .08); ball((k*(E+.1), -.1, 5.4), .32, G)
if SEATS: front(pew); front(lambda: [box(x-SP/2+.2, x+SP/2-.2, -.37, -.28, 1.85, 3.98, DK, .04) for x in SEATS]); box(-E, E, .1, 3, 1.3, 2.4, DK, .05)
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .5, 5.45); P[f"c{i}"] = (x, -.4, 3.55)
lights()
