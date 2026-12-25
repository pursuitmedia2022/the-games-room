# The winner in a giant tin of gold paint, the others in tins of their own colour
C = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]; R7 = random.Random(11); STEEL = M("#c9d2dc", .22, metal=1)
sky([(0, "#c9d4ff"), (1, "#8fa0e8")], .7); b = 6.0
def tin(x, y, z, r, h, c, seed=1, lid=False, drips=7):
    q = random.Random(seed); p = M(c, .1, coat=1); L = M("#fbfaf6", .5)
    lathe([(0, 0), (r, 0), (r+.03*r, .03), (r, .07), (r, h-.09), (r*1.05, h-.05), (r*1.05, h), (r*.92, h), (r*.92, h-.12)], STEEL, 72, (x, y, z)); lathe([(r*1.012, h*.16), (r*1.012, h*.8)], L, 72, (x, y, z)); lathe([(r*1.016, h*.3), (r*1.016, h*.66)], p, 72, (x, y, z))
    if lid: cyl((x, y, z+h-.03), (x, y, z+h+.02), r*.9, STEEL, n=64)
    else: cyl((x, y, z+h-.16), (x, y, z+h-.12), r*.92, p, n=64)
    if drips:
        o = torus((x, y, z+h), r*.98, r*.075, p); o.scale = (1, 1, .8)
        for i in range(drips): a = -pi+pi*(i+.5+q.uniform(-.3, .3))/drips; l = h*q.uniform(.18, .72); u, v = x+cos(a)*r*1.05, y+sin(a)*r*1.05; w = r*q.uniform(.06, .1); cyl((u, v, z+h), (u, v, z+h-l), w, p, n=14); ball((u, v, z+h-l), w*1.3, p, n=16); ball((u, v, z+h), w*1.25, p, n=16)
GP = "#ffc21c"
def gold():
    global M; keep = M; g = mat("#ffc21c", .16, .55, coat=1, emit=.05); M = lambda c, *a, **k: g if c == GP else keep(c, *a, **k); tin(0, 4, b, 3.0, 2.9, GP, 9, False, 9); r = random.Random(6)
    for x, l in (): cyl((x, 1.6+abs(x)*.42, b+2.8), (x, 1.6+abs(x)*.42, b+3.0-l), .2, g, n=16); ball((x, 1.6+abs(x)*.42, b+3.0-l), .27, g)
    M = keep
if TOP: front(gold); P["w"] = (0, 4, b+4.2); P["cw"] = (0, 1.0, b+1.4)
# the front bench and the others
if N and which[0] != "t": box(-E-.15, E+.15, -1.2, 1.8, 3.15, 3.4, M("#3d52a0", .5, noise=.15, nscale=2), .06); box(-E, E, -1.0, 1.7, 1.3, 3.2, M("#26376f", .7), 0)
if TOP: cyl((0, 4.2, 3.2), (0, 4.2, 5.8), 4.6, M("#26376f", .7), n=96, b=.06); cyl((0, 4.2, 5.78), (0, 4.2, 6.0), 4.75, M("#3d52a0", .5), n=96, b=.05)
if which[0] == "t": tin(0, .1, 3.4, 1.06, 1.25, C[int(which[1])-1], int(which[1])+40, False, 4)
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .1, 5.15); P[f"c{i}"] = (x, -1.1, 2.75)
light("AREA", (-8, -16, 24), (0, 3, 8), 5200, "#fff4e0", 14, 8); light("AREA", (18, -12, 14), (4, 3, 6), 1500, "#cfd8ff", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 600, "#ffffff", 26, 3)
