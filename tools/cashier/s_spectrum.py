# The winner in a giant tin of gold paint, the others in tins of their own colour
C = ["#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]; R7 = random.Random(11); STEEL = M("#c9d2dc", .22, metal=1)
sky([(0, "#c9d4ff"), (1, "#8fa0e8")], .55); wall = M("#f4f1ea", .85, noise=.04); curve([[(-E+.2+.9*(1-cos(t)), 15.3-.9*(1-sin(t))) for t in [k*pi/16 for k in range(9)]]+[(E-.2-.9*(1-cos(t)), 15.3-.9*(1-sin(t))) for t in [k*pi/16 for k in range(8, -1, -1)]]+[(E-.2, 5.6), (-E+.2, 5.6)]], .4, wall, (0, 14, 0), .08); box(-E, E, -.2, 14.5, 5.5, 5.8, postex(planktex("#2c3f7a", "#141f48", 6), 6, .5), 0)
def splat(x, z, s, c, seed, y=13.95):
    r = random.Random(seed); m = M(c, .15, coat=1); n = 90; a0 = [r.uniform(.72, 1.0) for _ in range(12)]; k = [r.randrange(n) for _ in range(9)]; q = []
    for i in range(n): t = i*2*pi/n; f = i/n*12; u = f % 1; w = (1-cos(u*pi))/2; rr = a0[int(f) % 12]*(1-w)+a0[(int(f)+1) % 12]*w+sum(.55*math.exp(-((min(abs(i-j), n-abs(i-j)))/1.7)**2) for j in k); q.append((x+cos(t)*rr*s, z+sin(t)*rr*s))
    curve([q], .05, m, (0, y-.05, 0), .06)
    for j in k: t = j*2*pi/n; d = r.uniform(1.65, 2.1)*s; ball((x+cos(t)*d, y, z+sin(t)*d), s*r.uniform(.08, .2), m, (1, .3, 1), 18)
    for _ in range(3): u = x+r.uniform(-.5, .5)*s; L = r.uniform(1.4, 3.2)*s; cyl((u, y, z), (u, y, z-L), .1*s, m, n=12); ball((u, y, z-L), .15*s, m, n=16)
for i, (x, z, s, c) in enumerate(((-7.6, 12.2, 1.35, "#ec3c96"), (-4.4, 10.1, .95, "#1f6fe5"), (7.4, 12.2, 1.35, "#0fb5b0"), (4.6, 10.0, .9, "#f26b12"), (-9.2, 9.0, .8, "#18a04a"), (9.3, 9.2, .8, "#8a3fe0"))): splat(x, z, s, c, i+2)
def tin(x, y, z, r, h, c, seed=1, lid=False, drips=7):
    q = random.Random(seed); p = M(c, .1, coat=1); L = M("#fbfaf6", .5)
    lathe([(0, 0), (r, 0), (r+.03*r, .03), (r, .07), (r, h-.09), (r*1.05, h-.05), (r*1.05, h), (r*.92, h), (r*.92, h-.12)], STEEL, 72, (x, y, z)); lathe([(r*1.012, h*.16), (r*1.012, h*.8)], L, 72, (x, y, z)); lathe([(r*1.016, h*.3), (r*1.016, h*.66)], p, 72, (x, y, z))
    if lid: cyl((x, y, z+h-.03), (x, y, z+h+.02), r*.9, STEEL, n=64)
    else: cyl((x, y, z+h-.16), (x, y, z+h-.12), r*.92, p, n=64)
    if drips:
        o = torus((x, y, z+h), r*.98, r*.075, p); o.scale = (1, 1, .8)
        for i in range(drips): a = -pi+pi*(i+.5+q.uniform(-.3, .3))/drips; l = h*q.uniform(.18, .72); u, v = x+cos(a)*r*1.05, y+sin(a)*r*1.05; w = r*q.uniform(.06, .1); cyl((u, v, z+h), (u, v, z+h-l), w, p, n=14); ball((u, v, z+h-l), w*1.3, p, n=16); ball((u, v, z+h), w*1.25, p, n=16)
# the winner's tower
GP = "#ffc21c"; b = 5.8
for i, (x, y, c) in enumerate(((-3.1, 4.2, "#ec3c96"), (0, 3.8, "#1f6fe5"), (3.1, 4.2, "#18a04a"))): tin(x, y, b, 1.5, 1.75, c, i+3, True, 0)
def gold():
    global M; keep = M; g = mat("#ffc21c", .16, .55, coat=1, emit=.05); M = lambda c, *a, **k: g if c == GP else keep(c, *a, **k); tin(0, 4, b+1.78, 2.75, 2.35, GP, 9, False, 13); r = random.Random(6)
    for x, l in ((-2.1, 2.2), (-.7, 3.2), (.9, 2.7), (2.2, 1.9)): cyl((x, 1.6+abs(x)*.42, b+3.9), (x, 1.6+abs(x)*.42, b+4.1-l), .2, g, n=16); ball((x, 1.6+abs(x)*.42, b+4.1-l), .27, g)
    M = keep
front(gold)
for x, y, q in ((-5.6, 2.6, 1.0), (5.4, 2.2, 1.2), (-.6, .9, 1.5), (1.2, 1.3, 1.0)): ball((x, y, b), q, mat("#ffc21c", .16, .55, coat=1, emit=.05), (1.35, .7, .1), 40)
P["w"] = (0, 4, b+5.35); P["cw"] = (0, 1.2, b+1.6)
for i, (x, y, z, r, h, c) in enumerate(((-7.6, 5, b, 1.35, 2.1, "#f26b12"), (-7.3, 5.4, b+2.12, 1.2, 1.7, "#0fb5b0"), (-10.0, 6, b, 1.3, 1.9, "#8a3fe0"), (7.5, 5, b, 1.35, 2.1, "#8a3fe0"), (10.0, 5.6, b, 1.3, 1.8, "#ec3c96"), (9.9, 5.8, b+1.82, 1.15, 1.6, "#f6b80f"))): tin(x, y, z, r, h, c, i+20, i in (0, 7, 6), 0 if i in (0, 6, 7) else 7)
def brush(x, y, z, c, a): w = M("#d8a860", .5, coat=.5); L = [cyl((0, 0, 0), (0, 0, 2.6), .13, w, .2), box(-.42, .42, -.16, .16, 2.5, 3.1, STEEL, .04), box(-.4, .4, -.13, .13, 3.1, 4.0, M("#f0dfc0", .9), .05), box(-.42, .42, -.15, .15, 3.6, 4.15, M(c, .15, coat=1), .1)]; group(L, (x, y, z), (0, a, 0))
brush(-4.6, 1.6, b+.2, "#e0262f", 1.45); brush(8.6, 1.4, b+.2, "#1f6fe5", -1.5)
# the front bench and the others
box(-E-.15, E+.15, -1.2, 1.6, 3.15, 3.4, M("#3d52a0", .5, noise=.15, nscale=2), .06); box(-E, E, -1.0, 1.7, 1.3, 3.2, postex(planktex("#24356e", "#101a40", 5, 8), 5.5, .6), 0); box(-E, E, 1.6, 2, 3, 5.7, M("#1a2656", .7), 0)
[front(tin, x, .1, 3.4, 1.06, 1.25, C[i], i+40, False, 5) for i, x in enumerate(SEATS)]
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .1, 5.15); P[f"c{i}"] = (x, -1.1, 2.75)
light("AREA", (-8, -16, 24), (0, 3, 8), 5200, "#fff4e0", 14, 8); light("AREA", (18, -12, 14), (4, 3, 6), 1500, "#cfd8ff", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 600, "#ffffff", 26, 3)
