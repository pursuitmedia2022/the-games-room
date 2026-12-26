# The stagecoach: the winner rides out on the roof with the strongbox; the others are up to their necks in sand
G = GOLD(); RD = M("#a8241a", .35, coat=.6); DR = M("#741510", .4, coat=.5); WD = M("#8a4f26", .6, noise=.3, nscale=2); DW = M("#5a3016", .65, noise=.3, nscale=2); DT = M("#dca05e", .95, noise=.15, nscale=1.4); YL = M("#f0b83c", .5); BK = M("#2a1610", .7); LE = M("#7a4424", .55)
sky([(0, "#ffd2a0"), (.4, "#f0b070"), (1, "#a06a50")], .85)
box(-E, E, -2, 6.6, .8, 2.5, DW, .06); box(-E-.08, E+.08, -2.1, 6.7, 2.4, 2.75, DT, .08)
def wheel(x, y, z, r):
    torus((x, y, z), r, .16, YL, (pi/2, 0, 0)); torus((x, y, z), r+.1, .09, M("#4c4a50", .4, metal=.8), (pi/2, 0, 0)); cyl((x, y-.25, z), (x, y+.15, z), .32, YL, n=32, b=.05); cyl((x, y-.32, z), (x, y-.2, z), .14, G, n=20)
    [cyl((x, y, z), (x+r*cos(a), y, z+r*sin(a)), .075, YL, n=12) for a in [k*pi/6 for k in range(12)]]
if TOP:
    y = 4.0; F = 2.75
    prof = [(-3.1, 6.0), (-2.5, 5.0), (-1.4, 4.65), (1.4, 4.65), (2.5, 5.0), (3.1, 6.0), (3.35, 9.3), (-3.35, 9.3)]
    curve([prof], 2.6, RD, (0, y, 0), .1); box(-3.6, 3.6, y-.25, y+2.8, 9.25, 9.6, DR, .1); box(-3.65, 3.65, y-.3, y+2.8, 9.36, 9.48, G, .03)
    box(-1.05, 1.05, y-.2, y, 5.1, 9.0, DR, .06); torus((.75, y-.24, 6.8), .13, .04, G, (pi/2, 0, 0))
    for x, w in ((0, .72), (-2.2, .62), (2.2, .62)): box(x-w-.1, x+w+.1, y-.24, y, 7.25, 8.95, G, .05); box(x-w, x+w, y-.3, y-.1, 7.35, 8.85, BK, .02); curtain(x-w, x-w*.45, y-.36, 7.4, 8.85, "#f0d8a0"); curtain(x+w*.45, x+w, y-.36, 7.4, 8.85, "#f0d8a0")
    wheel(-3.0, y-.5, F+1.55, 1.45); wheel(3.0, y-.5, F+1.55, 1.45); box(-3.4, 3.4, y+.2, y+.6, 4.2, 4.5, DW, .05)
    [box(a, b, y, y+1.8, 9.6, c, m, .12) for a, b, c, m in ((-3.3, -1.75, 11.0, LE), (1.85, 3.3, 10.7, WD))]; [box(a-.05, b+.05, y-.06, y+1.85, z, z+.12, G, .02) for a, b, z in ((-3.3, -1.75, 9.95), (-3.3, -1.75, 10.5), (1.85, 3.3, 10.2))]
    bag(2.55, y+.7, 10.65, .62, .2)
    box(-1.5, 1.5, y+.2, y+1.8, 9.6, 10.35, WD, .06); box(-1.55, 1.55, y+.1, y+.24, 10.2, 10.38, G, .03)
    P["w"] = (0, y-.1, 11.95); P["cw"] = (0, y-.7, 9.75); light("AREA", (0, y-9, 14), (0, y, 9), 500, "#ffe0b0", 5, 3)
def sand(x, s): [lathe([(cos(k*pi/24), sin(k*pi/24)) for k in range(13)], DT, 48, (x+d, y, 2.76), (w, e, h)) for d, y, w, e, h in ((0, -.75, 1.2, .75, .78), (-.5, -1.05, .75, .6, .45), (.6, -1.0, .66, .6, .52))]
for i, x in enumerate(SEATS): front(sand, x, i); P[f"s{i}"] = (x, -.4, 4.0); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc890", 6, 6)
