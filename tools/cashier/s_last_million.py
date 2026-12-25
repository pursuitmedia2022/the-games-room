# The winner on a mountain of cash in front of the open vault; the others have an empty deposit box each
G = GOLD(); S1 = M("#aeb9b8", .3, metal=.9); S2 = M("#5f7472", .35, metal=.7); DK = M("#1c2e2c", .6, metal=.3)
sky([(0, "#8fb8b0"), (1, "#3f6f69")], .6); F = 5.9
def boxes(x0, x1, y, z0, z1, w=1.5, h=.72, skip=lambda x, z: False):
    box(x0, x1, y, y+.3, z0, z1, DK, 0); n = int((x1-x0)/w)
    for i in range(n):
        for j in range(int((z1-z0)/h)):
            x, z = x0+(i+.5)*w, z0+(j+.5)*h
            if skip(x, z): continue
            box(x-w/2+.04, x+w/2-.04, y-.1, y, z-h/2+.04, z+h/2-.04, (S1, S2)[(i*7+j*3) % 5 == 0], .03); box(x-.2, x+.2, y-.17, y-.09, z-.16, z-.08, G, .02); cyl((x, y-.13, z+.12), (x, y-.09, z+.12), .055, G, n=12)
boxes(-E+.25, E-.25, 13, F, F+8.65); box(-E, E, 12.8, 13.4, F+8.6, F+9.0, S1, .06); [box(q*(E-.12)-.22, q*(E-.12)+.22, 12.75, 13.4, F, F+9.0, S1, .06) for q in (-1, 1)]
box(-E, E, 1.6, 13.4, F-.3, F, mat("#dfe8e4", .16, noise=.08, nscale=.6, coat=.6), 0)
# the round door, standing open: the golden room behind it
Zc = 10.6; Rr = 4.4
def ring(r0, r1, y0, y1, m, n=96): o = lathe([(r0, y0), (r1, y0), (r1, y1), (r0, y1), (r0, y0)], m, n); o.rotation_euler = (-pi/2, 0, 0); o.location = (0, 12.4, Zc); return o
ring(Rr, Rr+.95, -.5, .7, S1); ring(Rr+.12, Rr+.3, -.62, -.4, G); [cyl((cos(a)*(Rr+.62), 11.75, Zc+sin(a)*(Rr+.62)), (cos(a)*(Rr+.62), 12, Zc+sin(a)*(Rr+.62)), .17, G, n=16) for a in [i*2*pi/24 for i in range(24)]]
cyl((0, 12.35, Zc), (0, 12.5, Zc), Rr, mat("#e0a63c", .45, .5, emit=.55), n=96)
for j in range(14):
    for i in range(14):
        x, z = (i-6.5)*.8+(j % 2)*.4, Zc-4.9+j*.36
        if hypot(x, z-Zc) < Rr-.4: box(x-.36, x+.36, 11.7, 12.3, z-.15, z+.15, M("#ffc83c", .25, metal=1), .05)
light("POINT", (0, 10.4, Zc+2.2), (0, 0, 0), 900, "#ffd070", 1.0)
# the mountain of money
r = random.Random(2)
for k in range(15):
    q = 1-k/15; w, dd = 7.6*q**.85, 2.6*q**.8; n = int(18*q+3)
    for i in range(n*2):
        a = r.uniform(pi, 2*pi) if i % 4 else r.uniform(0, pi); u = r.uniform(.82, 1.0); cash((cos(a)*w*u, 5.6+sin(a)*dd*u, F+.12+k*.235+r.uniform(0, .05)), r.uniform(-.5, .5)+(a-1.5*pi)*.4, r.uniform(-.12, .12), r.uniform(-.12, .12), 1.05)
    if k < 14: box(-w*.86, w*.86, 5.6-dd*.72, 5.6+dd*.7, F+k*.235, F+(k+1)*.235, M("#a9bf9c", .85, noise=.2), 0)
top = F+15*.235; P["w"] = (0, 4.6, top+1.55); P["cw"] = (0, 2.2, F+2.0)
[cashpile(x, y, F, a, 1.05, s, .1) for x, y, a, s in ((-9.4, 4.6, ((2, 3), (2, 3), (2, 2), (1, 2), (1, 1)), 1), (9.4, 4.6, ((2, 3), (2, 3), (2, 3), (2, 2), (1, 1)), 2))]
heap(-6.6, 3.0, F, 1.4, .8, .65, 130, 3); heap(6.4, 3.0, F, 1.5, .8, .7, 140, 5); bag(7.7, 3.1, F, .95, -.2, .06, sign="$", tie="#1f5a50"); bag(-7.9, 3.1, F, 1.0, .2, -.06, tie="#1f5a50"); [coin((r.uniform(-10, 10), r.uniform(1.9, 2.7), F+.03), (0, 0, 0)) for _ in range(40)]
# the counter of deposit boxes, seven of them pulled open and empty
box(-E-.1, E+.1, -.45, 1.7, F-.32, F+.02, mat("#eef3ef", .2, coat=.5), .05); box(-E-.1, E+.1, -.5, -.44, F-.26, F-.08, G, .01); box(-E, E, 1.5, 1.7, 1.3, F, DK, 0); box(-E, E, 0, .3, 1.3, 3.45, S2, 0)
for x in [s+SP/2 for s in SEATS]+[SEATS[0]-SP/2]: box(x-.16, x+.16, -.06, 1.6, 3.2, F-.3, S1, .03)
for i in range(0): x = SEATS[-1]+SP*(i+1); box(x-SP/2+.2, x+SP/2-.2, -.06, .3, 3.4, F-.4, S1, .04); box(x-.35, x+.35, -.18, -.05, 4.2, 4.36, G, .03); cyl((x, -.14, 4.9), (x, -.05, 4.9), .12, G); box(x+SP/2-.16, x+SP/2+.16, -.06, .3, 3.2, F-.3, S2, .03)
box(-E-.1, E+.1, -.12, .1, 3.2, 3.42, S1, .03); box(-E, E, -.05, .2, 1.3, 3.2, mat("#2f5550", .5, .3, noise=.12), 0)
def drawer(x, i):
    box(x-1.24, x+1.24, -1.75, -1.6, 3.42, 4.42, S1, .05); box(x-1.05, x+1.05, -1.79, -1.7, 3.56, 4.28, S2, .03); box(x-.38, x+.38, -1.98, -1.74, 3.72, 3.88, G, .05); [box(x+q*1.2-.05, x+q*1.2+.05, -1.65, .2, 3.45, 4.36, S1, .02) for q in (-1, 1)]; box(x-.42, x+.42, -1.84, -1.78, 4.0, 4.2, M("#f6efe0", .7), .01); text(f"{(i+3)*113}", (x, -1.86, 4.1), .2, M("#24302e", .8), .005)
    q = random.Random(i+2)
for i, x in enumerate(SEATS): front(drawer, x, i); P[f"s{i}"] = (x, -.7, 5.0); P[f"c{i}"] = (x, -1.4, 2.75); light("POINT", (x, -.3, 5.4), (0, 0, 0), 18, "#ffe0b0", .3)
light("AREA", (-6, -16, 24), (0, 4, 8), 5200, "#fff2dc", 14, 8); light("AREA", (20, -10, 14), (4, 4, 6), 1300, "#bfe6dc", 5, 9); light("AREA", (0, -16, 4), (0, 0, 3.4), 750, "#ffffff", 26, 3)

[box(q*(E-.35)-.4, q*(E-.35)+.4, -.1, 1.6, 1.3, F-.3, S1, .05) for q in (-1, 1)]; box(-E-.1, E+.1, -.2, .3, 1.15, 1.45, S1, .05)
