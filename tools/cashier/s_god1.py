# Hold it up: the winner stands on top of the temple, and everyone else is a column
G = GOLD(); MB = M("#f1ece2", .35, coat=.4, noise=.1, nscale=.8); MD = M("#d9d0c2", .5, noise=.12); LP = M("#1c3f9a", .35, coat=.6, noise=.15)
sky([(0, "#ffe2c0"), (.1, "#cfe6f4"), (.5, "#6fb4e0"), (1, "#3a84c8")], .85)
box(-E, E, -2, 4, .8, 2.5, LP, .06); box(-E-.08, E+.08, -2.1, 4.1, .7, .95, G, .03); box(-E-.12, E+.12, -2.1, 4.1, 2.45, 2.85, MB, .06)
A = 6.75
if TOP:
    H = 2.9 if N > 3 else 2.4
    box(-E+.1, E-.1, -1.5, 3, A, A+.55, MB, .05); box(-E+.05, E-.05, -1.56, 3, A+.55, A+.7, G, .02); box(-E-.05, E+.05, -1.7, 3.1, A+.7, A+.95, MB, .05)
    curve([[(-E-.05, 0), (E+.05, 0), (0, H)]], 4.4, MB, (0, -1.6, A+.95), .06); curve([[(-E*.8, 0), (E*.8, 0), (0, H*.76)]], .1, LP, (0, -1.75, A+1.2), .01)
    for q in (-1, 1): cyl((q*(E+.05), -1.8, A+1.0), (0, -1.8, A+1.0+H), .1, G); ball((q*(E+.02), -1.5, A+1.25), .3, G)
    box(-1.5, 1.5, -1.6, 2.6, A+.75+H, A+1.2+H, MB, .06); box(-1.56, 1.56, -1.66, 2.6, A+.85+H, A+.98+H, G, .02)
    P["w"] = (0, 0, A+1.25+H+1.65); P["cw"] = (0, -1.9, A+1.0+H*.42)
    if not N: box(-E+.6, E-.6, -.6, 2.6, 2.8, A, MB, .05)
for i, x in enumerate(SEATS):
    [cyl((x+.62*cos(a), .2+.62*sin(a), 3.0), (x+.62*cos(a), .2+.62*sin(a), 4.1), .13, MB, n=16) for a in [k*pi/8 for k in range(16)]]; cyl((x, .2, 2.85), (x, .2, 4.1), .62, MD); box(x-.88, x+.88, -.68, 1.08, 2.84, 3.05, MB, .04); box(x-.9, x+.9, -.7, 1.1, 4.1, 4.38, MB, .05)
    if not ONLY: box(x-.8, x+.8, -.6, 1, A-.3, A, MB, .05)
    P[f"s{i}"] = (x, .1, 5.36); P[f"c{i}"] = (x, -2, 2.32)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1100, "#bfe4ff", 6, 6)
