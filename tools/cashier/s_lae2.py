# Live at Eight end page idea 2 (late night): the winner is the guest of honour behind the green desk under a neon number one, the others are squeezed onto the sofa
neon = lambda c, e=6: mat(c, .4, emit=e); au = mat("#ffc24d", .3, .5, emit=.35); sofa = mat("#19b264", .75, coat=.1); sofa2 = mat("#0f8f4c", .8); navy = mat("#1c2470", .25, .1, coat=1); sky([(0, "#4a3a90"), (1, "#1a1040")], .7); D = 4.0
if TOP:
    box(-6.4, 6.4, 1.9, 9, 1.2 if N else 3.2, D+.5, navy, .1); box(-6.45, 6.45, 1.82, 1.95, D+.3, D+.45, neon("#ff4fa0", 5), 0)
    z = D+.5; box(-4.6, 4.6, 3.4, 5.0, z, z+2.7, mat("#12b85c", .25, coat=1), .25); box(-4.9, 4.9, 3.1, 5.3, z+2.7, z+3.05, au, .12); box(-3.9, 3.9, 3.3, 3.45, z+.5, z+2.2, mat("#0b8a44", .3, coat=1), .1); [box(-3.9, 3.9, 3.2, 3.32, zz-.05, zz+.05, neon("#ffd98a", 4), 0) for zz in (z+.5, z+2.2)]
    cyl((3.7, 4, z+3.05), (3.7, 4, z+4.0), .42, mat("#ff4fa0", .3, coat=1), n=40, b=.05); torus((4.2, 4, z+3.55), .26, .08, mat("#ff4fa0", .3, coat=1), (pi/2, 0, 0)); cyl((-3.8, 4, z+3.05), (-3.8, 4, z+3.15), .5, mat("#15131f", .3), n=32); cyl((-3.8, 4, z+3.1), (-3.5, 3.7, z+4.6), .06, au); ball((-3.45, 3.65, z+4.75), .3, mat("#c9ccd8", .3, .9), (1, 1, 1.2))
    n = 60; R0 = 4.0; c = z+5.6; [cyl((R0*cos(2*pi*i/n), 8.4, c+R0*sin(2*pi*i/n)), (R0*cos(2*pi*(i+1)/n), 8.4, c+R0*sin(2*pi*(i+1)/n)), .13, neon("#ffcf5a", 6), n=10) for i in range(n)]; cyl((0, 8.6, c), (0, 9.0, c), 3.9, mat("#3a1fa0", .8, emit=.4), n=80)
    for i in range(16): a = 2*pi*i/16; cyl((4.4*cos(a), 8.5, c+4.4*sin(a)), ((5.2 if i % 2 else 4.9)*cos(a), 8.5, c+(5.2 if i % 2 else 4.9)*sin(a)), .1, neon("#ff4fa0", 6), n=10)
    P["w"] = (0, 5.4, z+4.9); P["cw"] = (0, 3.1, z+2.25); light("SPOT", (0, -10, 20), (0, 5, z+3), 4600, "#fff0e0", .4, spot=30)
if N:
    w = E-.25; box(-w, w, -.9, 1.7, 2.5, 3.75, sofa2, .3, 4) if 0 else box(-w, w, -.9, 1.7, 2.5, 3.8, sofa2, .3); box(-w, w, 1.0, 1.85, 2.6, 5.6, sofa, .35); [box(q*w-.45, q*w+.45, -1.1, 1.8, 2.0, 4.9, sofa, .4) for q in (-1, 1)]
    for i, x in enumerate(SEATS): box(x-SP/2+.04, x+SP/2-.04, -1.05, 1.1, 3.6, 4.25, sofa, .25); P[f"s{i}"] = (x, .1, 5.15); P[f"c{i}"] = (x, -1.4, 2.95)
    box(-w-.2, w+.2, -1.3, 1.8, 1.0, 1.25, navy, .06); box(-w-.2, w+.2, -1.36, -1.28, 1.12, 1.22, neon("#27e07c", 5), 0); box(-w+.1, w-.1, -1.15, 1.6, 1.25, 3.3, mat("#0d0a34", .3, coat=.6), .1)
light("AREA", (0, -16, 14), (0, 0, 5), 1900, "#ece4ff", 16, 6)
