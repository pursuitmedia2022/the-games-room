# The new sheriff: the winner is up on the saloon's balcony; the others were thrown out and landed on the cactuses
G = GOLD(); WD = M("#a8602e", .65, noise=.3, nscale=2); DW = M("#5a3016", .65, noise=.3, nscale=2); LT = M("#d69a5a", .65, noise=.25, nscale=2); DT = M("#c98a4e", .95, noise=.18, nscale=1.2); CG = M("#3f8f3c", .6, noise=.12); SP = M("#fff2cf", .5); RD = M("#a8281a", .5, coat=.2); GL = M("#ffb84a", .3, emit=1.0)
sky([(0, "#ffd2a0"), (.4, "#f0b070"), (1, "#a06a50")], .85); FT = HD+"/josefin.ttf"
box(-E, E, -2, 7, .8, 2.5, DW, .06); box(-E-.08, E+.08, -2.1, 7.1, 2.4, 2.75, DT, .08)
if TOP:
    y = 4.6; w = 4.4; F = 2.7; B = 8.5
    box(-w, w, y, y+2.5, F, 13.2, WD, .04); [box(-w+.05, w-.05, y-.05, y+.02, F+.5+k*.52, F+.56+k*.52, DW, 0) for k in range(19)]
    curve([[(-w-.2, 0), (w+.2, 0), (w+.2, 1.0), (2.6, 1.0), (2.2, 2.0), (-2.2, 2.0), (-2.6, 1.0), (-w-.2, 1.0)]], .4, LT, (0, y-.4, 12.6), .06); curve([[(-2.1, .15), (2.1, .15), (1.9, 1.75), (-1.9, 1.75)]], .1, RD, (0, y-.52, 12.6), .03); text("SALOON", (0, y-.6, 13.5), .98, M("#ffe2a0", .5, emit=.15), .05, FT)
    box(-w-.3, w+.3, y-2.0, y+.1, B-.25, B, LT, .05); [cyl((q*w, y-1.8, F), (q*w, y-1.8, B), .16, LT) for q in (-1, 1)]
    def rail(): box(-w-.2, w+.2, y-2.0, y-1.85, B+1.15, B+1.32, LT, .03); [cyl((-w+k*w/7, y-1.92, B), (-w+k*w/7, y-1.92, B+1.2), .07, LT, n=12) for k in range(15)]
    rail()
    for q in (-1, 1): box(q*2.95-.75, q*2.95+.75, y-.1, y+.05, B+.9, B+3.0, LT, .04); box(q*2.95-.58, q*2.95+.58, y-.14, y-.05, B+1.05, B+2.85, GL, .02); box(q*2.95-.04, q*2.95+.04, y-.18, y-.1, B+1.05, B+2.85, LT, 0)
    box(-1.3, 1.3, y-.08, y+.05, F, 7.4, M("#2a130a", .8), 0); [box(min(q*.06, q*1.25), max(q*.06, q*1.25), y-.3, y-.18, F+1.3, F+3.6, LT, .05) for q in (-1, 1)]; [box(min(q*.2, q*1.1), max(q*.2, q*1.1), y-.35, y-.28, F+1.5+k*.33, F+1.62+k*.33, WD, .02) for q in (-1, 1) for k in range(6)]
    P["w"] = (0, y-2.4, B+1.95); P["cw"] = (0, y-2.4, B-.05); light("AREA", (0, y-9, 14), (0, y, 10), 600, "#ffe0b0", 5, 3)
def cactus(x, fr):
    def post(p, q, r):
        cyl(p, q, r, CG, n=28); ball(q, r, CG, n=28); ball(p, r, CG, n=28); a, b = Vector(p), Vector(q); k = max(1, int((b-a).length/.36))
        for j in range(k+1):
            c = a.lerp(b, j/k)
            for t in (-.6, 0, .6):
                if abs((b-a).normalized().z) > .5: o = c+Vector((sin(t)*r, -cos(t)*r, 0)); cyl(o, o+Vector((sin(t)*.13, -cos(t)*.13, .03)), .022, SP, .005, 8)
    if fr: post((x, -1.0, 3.2), (x, -1.0, 3.6), .42)
    for q in (-1, 1):
        if fr: post((x+q*.42, -1.0, 3.2), (x+q*.98, -1.0, 3.3), .2); post((x+q*.98, -1.0, 3.35), (x+q*1.0, -1.0, 4.1), .2)
for i, x in enumerate(SEATS): front(cactus, x, True); P[f"s{i}"] = (x, -.5, 4.7); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc890", 6, 6)
