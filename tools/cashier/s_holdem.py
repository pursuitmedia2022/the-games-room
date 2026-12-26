# Cone of shame (Kevin's pick, 2026-12-26): the winner is best in show, everybody else wears the vet's cone
G = GOLD(); WD = M("#7a3b1c", .4, noise=.3, nscale=2, coat=.4); DW = M("#43200f", .45, noise=.25, nscale=2, coat=.3); BUR = M("#8c1a26", .75, noise=.1, nscale=5); CR = M("#fff0d6", .55); FONT = HD+"/abril.ttf"
def lit(): light("AREA", (-7, -16, 22), (0, 3, 7), 4300, "#ffe9c8", 14, 8); light("AREA", (18, -12, 12), (4, 3, 6), 1200, "#ffd0a8", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 850, "#fff0dc", 26, 3); sky([(0, "#6a3a24"), (1, "#8a6a58")], .8)
def panelled(z1=3.4, d=3.0):
    box(-E, E, -.3, d, 1.3, z1, WD, .06); box(-E-.12, E+.12, -.5, d+.1, z1-.05, z1+.2, DW, .06); box(-E-.12, E+.12, -.5, d+.1, 1.1, 1.45, DW, .06)
    for x in SEATS: curve([[(x-SP/2+.18, 1.62), (x+SP/2-.18, 1.62), (x+SP/2-.18, z1-.2), (x-SP/2+.18, z1-.2)], [(x-SP/2+.26, 1.7), (x+SP/2-.26, 1.7), (x+SP/2-.26, z1-.28), (x-SP/2+.26, z1-.28)]], .06, G, (0, -.36, 0), .01)

lit(); N and panelled(3.4, 3.2); F = 3.6
if TOP:  # best in show: the rosette behind, a velvet cushion on a plinth below
    box(-4.2, 4.2, 3.4, 8, 1.3 if N else 5.2, 7.2, M("#1f4a34", .7, noise=.1), .06); box(-4.35, 4.35, 3.2, 8, 7.1, 7.4, G, .06); BL = M("#1c4fae", .55, coat=.2); Zc = 11.0
    for q in (-1, 1): curve([[(q*.4, Zc-2), (q*2.2, Zc-1.5), (q*3.5, Zc-4.0), (q*2.6, Zc-3.75), (q*2.3, Zc-4.5)]], .12, BL, (0, 6.9, 0), .02)
    for R, r, m, y, n in ((3.7, 2.4, BL, 6.7, 36), (3.0, 1.8, CR, 6.45, 32), (2.4, 1.0, M("#d8302f", .5), 6.2, 28)):
        for k in range(n): a = 2*pi*k/n; b = a+2*pi/n; c_ = (a+b)/2; me = bpy.data.meshes.new("p"); me.from_pydata([(r*cos(a), .12, r*sin(a)), (r*cos(b), .12, r*sin(b)), (R*cos(b), .1, R*sin(b)), (R*1.03*cos(c_), -.32, R*1.03*sin(c_)), (R*cos(a), .1, R*sin(a)), (r*cos(c_), -.12, r*sin(c_))], [], [(0, 5, 3, 4), (5, 1, 2, 3)]); me.materials.append(m); link(bpy.data.objects.new("p", me)).location = (0, y, Zc)
    cyl((0, 6.2, Zc), (0, 5.95, Zc), 1.9, G, n=64, b=.05); o = ball((0, 4.6, 7.75), 1, BUR, (2.7, 1.0, .55)); [ball((q*2.6, 4.6, 7.75), .2, G) for q in (-1, 1)]
    P["w"] = (0, 4.4, Zc-.1); P["cw"] = (0, 3.2, 8.2)
PL = M("#f4f8fa", .25, coat=.7); ED = M("#9fc6da", .35, coat=.5); SN = M("#d8b98a", .4)
def cone(x, i):  # the front half of the collar
    t = (-.62, 0, 0); g = []
    def part(a0, a1):
        n = 48; v = [(r*cos(a0+(a1-a0)*k/n), r*sin(a0+(a1-a0)*k/n), z) for r, z in ((.8, 0), (1.42, 1.0)) for k in range(n+1)]; me = bpy.data.meshes.new("k"); me.from_pydata(v, [], [(k, k+1, n+2+k, n+1+k) for k in range(n)]); me.polygons.foreach_set("use_smooth", [True]*n); me.materials.append(PL); o = link(bpy.data.objects.new("k", me)); o.modifiers.new("s", "SOLIDIFY").thickness = .05
        e = [cyl((1.43*cos(a0+(a1-a0)*k/n), 1.43*sin(a0+(a1-a0)*k/n), 1.0), (1.43*cos(a0+(a1-a0)*(k+1)/n), 1.43*sin(a0+(a1-a0)*(k+1)/n), 1.0), .06, ED, n=8) for k in range(n)]; return [o]+e
    return part
for i, x in enumerate(SEATS):
    part = cone(x, i); at = (x, 1.3, F+1.75); tilt = (1.12, 0, 0); group(new(part, 0, pi), at, tilt)
    front(lambda: group(part(pi, 2*pi), at, tilt)); cyl((x, 1.2, F), (x, 1.2, F+1.2), .5, BUR, n=40, b=.1); cyl((x, 1.2, F), (x, 1.2, F+.25), .9, BUR, n=40, b=.1); P[f"s{i}"] = (x, .4, F+1.95); P[f"c{i}"] = (x, -.5, 3.05)
