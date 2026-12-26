# Popcorn: the winner is on top of the giant golden bucket; the others got the small
G = GOLD(); RD = M("#c01c28", .5, coat=.3); CR = M("#fff2dc", .55, coat=.2); WN = M("#3a0d12", .5, coat=.4); PC = [M(c, .75, noise=.15, nscale=5) for c in ("#fff0c0", "#ffe08a", "#fff6dc")]
sky([(0, "#ffd8b0"), (1, "#5a3a48")], .8)
box(-E, E, -2, 2.6, .8, 2.5, WN, .06); box(-E-.08, E+.08, -2.1, 2.7, .7, .93, G, .03); box(-E-.08, E+.08, -2.1, 2.7, 2.4, 2.7, WN, .05); box(-E-.12, E+.12, -2.14, -2.0, 2.46, 2.6, G, .02)
def corn(p, s, r):
    m = r.choice(PC); [ball((p[0]+r.uniform(-.2, .2)*s, p[1]+r.uniform(-.2, .2)*s, p[2]+r.uniform(-.2, .2)*s), .2*s*r.uniform(.8, 1.2), m, n=14) for _ in range(4)]
def tub(x, y, z, r0, r1, H, n, a, b):
    """a striped bucket, wider at the top, with a scalloped lip"""
    k = 6
    for i in range(n):
        A = [2*pi*(i+t/k)/n for t in range(k+1)]; V = [(r0*cos(t), r0*sin(t), 0) for t in A]+[(r1*cos(t), r1*sin(t), H+.09*r1*sin(pi*j/k)) for j, t in enumerate(A)]; me = bpy.data.meshes.new("t"); me.from_pydata(V, [], [(j, j+1, k+2+j, k+1+j) for j in range(k)]); me.materials.append(b if i % 2 else a); me.polygons.foreach_set("use_smooth", [True]*k); o = link(bpy.data.objects.new("t", me)); o.location = (x, y, z); o.modifiers.new("s", "SOLIDIFY").thickness = .05
if TOP:
    y = 5.2; cyl((0, y, 1), (0, y, 4.4), 4.3, WN, n=96, b=.08); cyl((0, y, 4.15), (0, y, 4.32), 4.38, G, n=96); Z = 4.4; H = 4.9
    tub(0, y, Z, 2.35, 3.15, H, 20, G, RD); r = random.Random(5); ball((0, y, Z+H-.1), 1, PC[1], (2.9, 2.9, 1.0), 40)
    for _ in range(330): a = r.uniform(0, 2*pi); q = r.random()**.5; corn((2.95*q*cos(a), y+2.95*q*sin(a), Z+H+1.0*max(0, 1-q*q)**.5), 1, r)
    for _ in range(26): a = r.uniform(pi, 2*pi); corn((r.uniform(2.7, 3.9)*cos(a), y+r.uniform(2.7, 3.9)*sin(a), Z+.2), .95, r)
    text("BIG", (0, y-2.95, Z+3.0), 1.5, CR, .06, HD+"/josefin.ttf") if 0 else None
    P["w"] = (0, y-1.4, Z+H+2.7); P["cw"] = (0, y-3.4, Z+2.9); light("AREA", (0, y-9, 14), (0, y, 9), 500, "#ffe0b0", 5, 3)
def small(x, s): tub(x, -.6, 2.7, .72, 1.0, 1.45, 14, CR, RD); r = random.Random(s); [corn((x+.85*q*cos(a), -.6-abs(.8*q*sin(a)), 4.1), .55, r) for q, a in [(r.uniform(.6, 1), r.uniform(0, 2*pi)) for _ in range(9)]]
for i, x in enumerate(SEATS): front(small, x, i); P[f"s{i}"] = (x, -.4, 4.75); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc8a0", 6, 6)
