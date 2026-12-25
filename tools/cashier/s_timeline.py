# You broke history: the winner is the museum's new exhibit, on the plinth in the lit arch; the others are still stuck in the past, each in an hourglass
G = GOLD(); CR = M("#f3e6d2", .4, coat=.4); PU = M("#5a2596", .6, noise=.1); MB = M("#e9dcef", .3, coat=.5, noise=.1, nscale=.8); RED = M("#c81e3c", .75, noise=.15)
sky([(0, "#8a76d8"), (1, "#2a1668")], .7); F, Z = 2.7, 5.9  # the bench the hourglasses stand on, and the floor of the arch
def hourglass(x, y, z, fr):
    """2.3 wide and 4 high. fr: only what is in front of the player"""
    bulb = lambda k: [(.13+k*max(0, sin(pi*min(1, u*1.02)))**.55 if u < .98 else .13, u) for u in [i/30 for i in range(31)]]
    low = [(.12+.98*sin(pi*(u*.86+.1))**.6 if u < .93 else .15, z+.2+2.05*u) for u in [i/30 for i in range(31)]]; top = [(.15 if u < .07 else .12+.72*sin(pi*(.96-u*.9))**.6, z+2.25+1.3*u) for u in [i/30 for i in range(31)]]
    gl = mat("#e8d8ff", .05, coat=1, alpha=.16); sand = M("#ff9c1e", .85, noise=.25, nscale=6, emit=.12)
    if fr:
        lathe([(0, .62), (.55, .5), (.93, .3), (1.0, .12), (.9, 0), (0, 0)], sand, 48, (x, y-.35, z+.2), (1, .75, 1)); lathe(low, gl, 64, (x, y, 0)); lathe(top, gl, 64, (x, y, 0))
        sh = mat("#ffffff", .3, emit=1.4, alpha=.6); cable([(x-.82+.12*abs(t)**2, y-.75, z+1.35+t*.42) for t in [i/6-1 for i in range(13)]], .045, sh); cable([(x-.52+.1*abs(t)**2, y-.6, z+2.95+t*.25) for t in [i/6-1 for i in range(13)]], .035, sh)
        [cyl((x+q*1.02, y-.7, z+.15), (x+q*1.02, y-.7, z+3.65), .065, G) for q in (-1, 1)]; [ball((x+q*1.02, y-.7, z+2.0), .13, G) for q in (-1, 1)]; lathe([(0, 0), (1.22, 0), (1.27, .06), (1.27, .16), (1.2, .22), (0, .22)], G, 72, (x, y, z)); lathe([(0, 0), (1.2, 0), (1.27, .06), (1.27, .16), (1.22, .22), (0, .22)], G, 72, (x, y, z+3.6))
    else:
        lathe([(0, 2.72)]+[(r*.94, h) for r, h in top if h < z+3.0]+[(0, z+2.9)], sand, 48, (x, y+.2, 0)) if 0 else lathe([(0, z+2.4)]+[(r*.93, h) for r, h in top if z+2.35 < h < z+2.95]+[(0, z+2.85)], sand, 48, (x, y, 0)); cyl((x, y+.1, z+.5), (x, y+.1, z+2.5), .035, sand)
        lathe([(0, .8), (.6, .62), (1.0, .2), (.95, 0)], sand, 48, (x, y+.35, z+.2), (1, .6, 1)); [cyl((x+q*.62, y+.95, z+.15), (x+q*.62, y+.95, z+3.65), .06, G) for q in (-1, 1)]
def cable(pts, r, m): [cyl(a, b, r, m, n=12) for a, b in zip(pts, pts[1:])]; [ball(p, r, m, n=12) for p in pts]
if TOP:
    y = 5.4; cyl((0, y, 1.2), (0, y, Z-.3), 5.0, PU, n=128); cyl((0, y, Z-.32), (0, y, Z), 5.2, CR, n=128, b=.05); cyl((0, y, Z-.46), (0, y, Z-.36), 5.14, G, n=128)
    w, H = 5.7, 9.6; curve([arch(0, Z, w+1.1, H+.55, 40), arch(0, Z-.4, w, H+.4, 40)], .7, G, (0, 7.0, 0), .1); curve([arch(0, Z, w+.1, H+.05, 40)], .1, mat("#a8247e", .85, emit=.12), (0, 7.5, 0), 0)
    b = 1.55; box(-b-.3, b+.3, 3.2, 5.9, Z, Z+.3, CR, .06); box(-b, b, 3.4, 5.7, Z+.3, Z+2.35, MB, .06); box(-b-.28, b+.28, 3.15, 5.95, Z+2.35, Z+2.65, G, .06); cyl((0, 4.5, Z+2.65), (0, 4.5, Z+2.78), 1.45, RED, n=64, b=.05)
    for q in (-1, 1): # the rope that keeps the crowd back
        cyl((q*3.6, 2.3, Z), (q*3.6, 2.3, Z+.1), .42, G, n=40, b=.03); cyl((q*3.6, 2.3, Z), (q*3.6, 2.3, Z+2.0), .085, G); ball((q*3.6, 2.3, Z+2.15), .2, G); cable([(q*(3.6-1.95*t), 2.3+1.0*t, Z+1.85-.75*sin(pi*t*.55)) for t in [i/16 for i in range(17)]], .11, RED)
    P["w"] = (0, 4.2, Z+4.72); P["cw"] = (0, 3.1, Z+1.75); light("AREA", (0, 3.4, Z+8.6), (0, 6.6, Z+3), 420, "#ffd0e8", 3, 1); light("SPOT", (0, -4, 24), (0, 4.5, Z+3), 5000, "#ffe9c4", .8, spot=26, blend=.7)
if N: box(-E-.15, E+.15, -1.6, 1.6, F-.3, F, CR, .05); box(-E-.12, E+.12, -1.58, 1.5, F-.44, F-.32, G, .02); box(-E, E, -1.4, 1.5, .55, F-.42, PU, 0); box(-E-.08, E+.08, -1.5, 1.5, .4, .62, G, .03)
for i, x in enumerate(SEATS): hourglass(x, 0, F, False); front(hourglass, x, 0, F, True); P[f"s{i}"] = (x, 0, F+1.36); P[f"c{i}"] = (x, -1.6, 1.98)
light("AREA", (-7, -16, 22), (0, 3, 8), 4600, "#fff0dc", 14, 8); light("AREA", (18, -12, 14), (4, 3, 6), 1500, "#d8b0ff", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 700, "#ffe6f4", 26, 3)
