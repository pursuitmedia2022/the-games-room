# The winner at the top of a showgirl staircase under a bulb-lit star, everybody else on the bottom step (Live at Eight, Kevin 2026-12-28: the Gold theatre)
neon = lambda c, e=6: mat(c, .4, emit=e); au = mat("#ffc24d", .3, .5, emit=.35); bulb = neon("#ffe2a0", 7); vio = mat("#4a22a0", .2, .1, coat=1); sky([(0, "#4a3a90"), (1, "#1a1040")], .7); D = 4.0
def star(x, y, z, R0, d, m, k=.46):
    v = [(cos(pi/2+i*pi/5)*(R0 if i % 2 == 0 else R0*k), sin(pi/2+i*pi/5)*(R0 if i % 2 == 0 else R0*k)) for i in range(10)]; me = bpy.data.meshes.new("s"); me.from_pydata([(x+a, y, z+b) for a, b in v]+[(x+a, y+d, z+b) for a, b in v], [], [tuple(range(10)), tuple(range(19, 9, -1))]+[(i, i+10, (i+1) % 10+10, (i+1) % 10) for i in range(10)]); me.materials.append(m); bev(link(bpy.data.objects.new("s", me)), .06); return [(x+a, z+b) for a, b in v]
if TOP:
    H = 5
    for i in range(H): w = 6.6-i*.75; z1 = D+(i+1)*.85; y = 1.9+i*1.15; box(-w, w, y, 9, z1-.85, z1, vio, .05); box(-w-.03, w+.03, y-.06, y+.02, z1-.2, z1-.05, au, .02); [ball((-w+.3+(2*w-.6)*j/(16-i*2), y-.05, z1-.52), .15, bulb, n=12) for j in range(17-i*2) if j % 2 == i % 2]
    zt = D+H*.85; star(0, 8.4, zt+2.7, 4.7, .5, au); pts = star(0, 8.2, zt+2.7, 4.27, .3, mat("#b0207a", .7, emit=.35)); 
    for a, b in zip(pts, pts[1:]+pts[:1]): [ball((a[0]+(b[0]-a[0])*t/4, 8.05, a[1]+(b[1]-a[1])*t/4), .17, bulb, n=12) for t in range(4)]
    P["w"] = (0, 6.6, zt+2.15); P["cw"] = (0, 4.5, D+3.0); light("SPOT", (0, -10, 20), (0, 7, zt+2), 5200, "#fff0d0", .4, spot=30)
if N:
    box(-E, E, -1.7, 1.9, 1.2, D, vio, .08); box(-E-.12, E+.12, -1.82, -1.6, D-.16, D+.04, au, .04); box(-E-.12, E+.12, -1.82, -1.6, 1.1, 1.3, au, .04)
    for i, x in enumerate(SEATS): box(x-SP*.43, x+SP*.43, -1.8, -1.68, 1.65, 3.5, mat("#0d0626", .2, coat=1), .1); P[f"s{i}"] = (x, 0, D+1.05); P[f"c{i}"] = (x, -1.8, 3.12)
light("AREA", (0, -16, 14), (0, 0, 5), 1900, "#ffe6d0", 16, 6)
