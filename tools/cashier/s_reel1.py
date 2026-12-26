# Now showing: the winner is up on the big screen; the others are in the cheap seats
G = GOLD(); RD = M("#a01526", .8, noise=.12, nscale=5); DR = M("#5e0b16", .85); WN = M("#3a0d12", .5, coat=.4); BK = M("#120808", .6); SC = M("#fff3d8", .8, emit=.55); BL = M("#ffe2a0", .3, emit=7)
sky([(0, "#ffd8b0"), (1, "#5a3a48")], .75)
box(-E, E, -2, 3, .8, 2.5, WN, .06); box(-E-.08, E+.08, -2.1, 3.1, .7, .93, G, .03); box(-E-.08, E+.08, -2.1, 3.1, 2.4, 2.7, WN, .05); box(-E-.12, E+.12, -2.14, -2.0, 2.46, 2.6, G, .02)
if TOP:
    y = 5.2; w = 5.0; F = 4.6; H = 14.2
    box(-w-.9, w+.9, y-1.4, y+1.4, 2.4, F, WN, .08); box(-w-.95, w+.95, y-1.45, y+1.4, F-.25, F-.08, G, .03)
    box(-w-.7, w+.7, y+.3, y+.7, F, H, BK, .1); box(-3.7, 3.7, y+.1, y+.3, F+1.1, H-1.3, SC, .02)
    [box(q*(w+.45)-.35, q*(w+.45)+.35, y-.7, y+.6, F, H, G, .08) for q in (-1, 1)]; box(-w-1.0, w+1.0, y-.8, y+.6, H-.3, H+.55, G, .1); [ball((-w-.6+k*(2*w+1.2)/14, y-.84, H+.12), .15, BL, n=16) for k in range(15)]
    curtain(-w-.1, -3.0, y-.25, F, H-.3, "#b01828"); curtain(3.0, w+.1, y-.25, F, H-.3, "#b01828")
    for k in range(5): x = -4+k*2; curve([[(x-1.05, 0)]+[(x-1.05+2.1*t/12, -1.0*sin(pi*t/12)**.7) for t in range(13)][1:-1]+[(x+1.05, 0)]], .2, RD, (0, y-.5, H-.28), .06)
    P["w"] = (0, y-.4, F+4.85); P["cw"] = (0, y-1.6, F+1.35); light("AREA", (0, y-9, 14), (0, y, 9), 400, "#ffe0b0", 5, 3)
def seat(x, fr):
    if fr: box(x-.98, x+.98, -1.1, -.2, 2.7, 3.55, RD, .2); [box(x+q*1.12-.15, x+q*1.12+.15, -1.1, .4, 2.7, 4.15, WN, .08) for q in (-1, 1)]; [box(x+q*1.12-.17, x+q*1.12+.17, -1.12, .4, 4.1, 4.24, G, .04) for q in (-1, 1)]
    else: curve([[(x-1, 2.8), (x+1, 2.8), (x+1, 5.0), (x+.7, 5.55), (x-.7, 5.55), (x-1, 5.0)]], .4, RD, (0, .5, 0), .14)
for i, x in enumerate(SEATS): seat(x, False); front(seat, x, True); P[f"s{i}"] = (x, 0, 4.45); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc8a0", 6, 6)
