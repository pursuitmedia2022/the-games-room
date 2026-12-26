# The penthouse: the winner on top of a black glass tower; the others out on the pavement in cardboard boxes
G = GOLD(); BL = M("#0b0b0f", .12, coat=1); WN = M("#ffa62e", .4, emit=.9); DK = M("#1b1712", .3, coat=.6); CB = M("#c08a52", .85, noise=.12, nscale=3); CI = M("#8a5c32", .9); PV = M("#4a4650", .7, noise=.12); RED = M("#b01024", .5)
sky([(0, "#5a4a3a"), (1, "#2a2430")], .8)
box(-E, E, -2.0, 8, .8, 2.7, BL, .08); box(-E-.08, E+.08, -2.1, 8.1, .7, .9, G, .03); box(-E-.08, E+.08, -2.1, 8.1, 2.62, 2.8, PV, .04); box(-E-.1, E+.1, -2.14, -2.0, 2.6, 2.72, G, .02)
if TOP:
    y = 4.4; w = 3.1; T = 9.0; box(-w, w, y, y+3, 2.8, T, BL, .06)
    for j in range(5):
        for i in range(6): x = -w+.32+i*.94; z = 3.35+j*1.1; r = (i*7+j*5) % 11; box(x, x+.72, y-.04, y+.02, z, z+.78, WN if r % 5 else DK, .02)
    [box(q*w-.09, q*w+.09, y-.1, y+.1, 2.8, T, G, .03) for q in (-1, 1)]
    box(-w-.7, w+.7, y-1.3, y+3.2, T, T+.34, BL, .06); box(-w-.76, w+.76, y-1.36, y+3.2, T+.06, T+.2, G, .03)
    box(-w, w, y+2.0, y+2.2, T+.3, T+4.9, M("#7a1428", .7, noise=.1), .02); [cyl((q*(w-.1), y-.6, T+.3), (q*(w-.1), y-.6, T+4.9), .17, G) for q in (-1, 1)]
    box(-w-.5, w+.5, y-1.0, y+3, T+4.85, T+5.2, BL, .06); box(-w-.56, w+.56, y-1.06, y+3, T+4.92, T+5.06, G, .02)
    chandelier(0, y+1, T+4.0, 1.1, 60)
    for q in (-1, 1): heap(q*2.1, y+.4, T+.3, .75, .6, .6, 70, 4+q, .9)
    P["w"] = (0, y-.4, T+2.2); P["cw"] = (0, y-1.5, T-.15); light("AREA", (0, y-6, T+5), (0, y+1, T+2), 420, "#ffe2b0", 4, 2)
def carton(x):
    w = .98; F = 2.8; box(x-w, x+w, -1.15, -1.05, F, F+1.05, CB, .02); box(x-.16, x+.16, -1.17, -1.14, F, F+1.05, M("#e0b478", .6), 0)
    [box(x+q*w-.05, x+q*w+.05, -1.1, .6, F, F+1.05, CB, .02) for q in (-1, 1)]
    a = box(x-w, x+w, -.02, .02, -.42, 0, CB, .01); a.location = (a.location[0], -1.12, F+1.05); a.rotation_euler = (-.5, 0, 0)
for i, x in enumerate(SEATS):
    box(x-.95, x+.95, .5, .6, 2.8, 3.9, CI, .02); front(carton, x); P[f"s{i}"] = (x, -.3, 4.35); P[f"c{i}"] = (x, -2.1, 2.4)
light("AREA", (-7, -16, 20), (0, 3, 7), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 12), (4, 3, 7), 1500, "#ffd9a0", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 700, "#ffe9d0", 26, 3)
