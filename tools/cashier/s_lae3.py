# Live at Eight end page idea 3 (arena): the winner on a tall green tower in front of a giant golden 8 (the logo's), the others down their glowing trapdoors
neon = lambda c, e=6: mat(c, .4, emit=e); au = mat("#ffb52e", .28, .3, emit=.25, coat=1); k = mat("#0b1030", .25, .1, coat=1); bulb = neon("#fff0c0", 7); G = mat("#12b85c", .22, coat=1); sky([(0, "#4a3a90"), (1, "#1a1040")], .7); D = 4.0
if TOP:
    b0 = 1.2 if N else 3.4
    for i, (r0, z0, z1) in enumerate(((6.2, b0, D+.9), (5.0, D+.9, D+1.9), (3.7, D+1.9, D+3.6))): cyl((0, 6.6, z0), (0, 6.6, z1), r0, G if i != 1 else k, n=128, b=.06); torus((0, 6.6, z1), r0-.03, .1, neon("#6dffa8", 5))
    for i in range(40): a = -pi*i/39; cyl((3.72*cos(a), 6.6+3.72*sin(a), D+2.0), (3.72*cos(a), 6.6+3.72*sin(a), D+3.45), .06, neon("#29e07a", 2.2), n=8)
    zt = D+3.6
    for zc, r0 in ((zt+5.65, 2.1), (zt+2.25, 2.95)):
        cyl((0, 9.4, zc), (0, 10.1, zc), r0, au, n=100, b=.12); cyl((0, 9.2, zc), (0, 9.6, zc), r0*.66, mat("#2a3fd0", .5, emit=.5), n=80, b=.05); [ball((cos(a)*r0*.83, 9.35, zc+sin(a)*r0*.83), .15, bulb, n=12) for a in (2*pi*i/18 for i in range(18))]
    zc = zt+5.65; cyl((0, 9.05, zc), (0, 9.3, zc), 1.24, mat("#fff8ea", .4, emit=.3), n=64); cyl((0, 9.0, zc), (0, 9.0, zc+.9), .08, k); cyl((0, 8.98, zc), (-.58, 8.98, zc-.33), .12, neon("#e8193c", 1.5)); ball((0, 8.95, zc), .18, k)
    P["w"] = (0, 5.6, zt+2.35); P["cw"] = (0, 2.8, D+2.95); light("SPOT", (0, -10, 20), (0, 6, zt+3), 5000, "#f0fff4", .4, spot=30)
if N:
    box(-E, E, -1.6, 1.7, 1.2, D, k, .1); box(-E-.06, E+.06, -1.7, -1.58, D-.16, D-.04, neon("#2bf08a", 5), 0); box(-E-.06, E+.06, -1.7, -1.58, 1.2, 1.3, neon("#22c8ff", 4), 0)
    def rim(x):
        n = 40; pts = [(x+1.12*cos(pi+pi*t/n), 1.0*sin(pi+pi*t/n), D+.06) for t in range(n+1)]; [cyl(pts[t], pts[t+1], .1, neon("#6dffa8", 4), n=12) for t in range(n)]
        V = [(a, b, D+.012) for a, b, _ in pts]+[(a, -1.6, D+.012) for a, _, _ in pts]; me = bpy.data.meshes.new("f"); me.from_pydata(V, [], [(t, n+1+t, n+2+t, t+1) for t in range(n)]); me.materials.append(k); link(bpy.data.objects.new("f", me))
    for i, x in enumerate(SEATS): cyl((x, 0, D), (x, 0, D+.02), 1.08, neon("#c23a08", 1.0), n=64).scale; torus((x, 0, D+.05), 1.12, .1, neon("#6dffa8", 4)).scale = (1, .89, 1); front(rim, x); P[f"s{i}"] = (x, 0, D+.78); P[f"c{i}"] = (x, -1.7, 3.15)
light("AREA", (0, -16, 14), (0, 0, 5), 1900, "#dcecff", 16, 6)
