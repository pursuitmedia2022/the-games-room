# The catapult: the winner waves from the castle; the loser is about to leave it
G = GOLD(); ST = M("#a39a8e", .85, noise=.2, nscale=1.2); DS = M("#7a7168", .85, noise=.2, nscale=1.2); WD = M("#8a4f26", .6, noise=.3, nscale=2); DW = M("#4a2614", .6, noise=.3, nscale=2); RD = M("#a8142a", .75, noise=.1); RP = M("#e4cc98", .9); GR = M("#5a7a34", .95, noise=.2); IR = M("#4c4a50", .45, metal=.8)
sky([(0, "#ffe0b8"), (.5, "#9ab0d0"), (1, "#5a6a90")], .85); E = 8.6; X, L = -3.9, 4.2
box(-E, E, -2, 6, .8, 2.5, DW, .06); box(-E-.08, E+.08, -2.1, 6.1, 2.4, 2.8, GR, .1)
if TOP:
    y = 3.0; T = 8.9; cyl((X, y, 2.7), (X, y, T-.6), 2.75, ST, n=72); cyl((X, y, T-.7), (X, y, T-.1), 2.75, DS, 3.15, 72); cyl((X, y, T-.1), (X, y, T+.6), 3.15, ST, n=72)
    for k in range(14): a = 2*pi*k/14+.22; o = box(-.42, .42, -.3, .3, 0, .95, ST, .05); o.location = (X+2.88*cos(a), y+2.88*sin(a), T+1.0); o.rotation_euler = (0, 0, a+pi/2)
    r = random.Random(2)
    for j in range(8):
        for k in range(9):
            a = pi+pi*(k+.5*(j % 2)+.3)/9
            if r.random() < .3: o = box(-.42, .42, -.04, .04, -.22, .22, DS, .03); o.location = (X+2.75*cos(a), y+2.75*sin(a), 3.4+j*.72); o.rotation_euler = (0, 0, a+pi/2)
    curve([arch(X, 2.8, 1.9, 2.9)], .3, DW, (0, y-2.95, 0), .04); curve([arch(X, 2.8, 2.4, 3.2), arch(X, 2.75, 1.9, 2.95)], .4, DS, (0, y-3.0, 0), .04); [box(X-.9, X+.9, y-3.05, y-2.95, z, z+.14, IR, .02) for z in (3.5, 4.7)]
    cyl((X+2.2, y+1.4, T), (X+2.2, y+1.4, 15.2), .09, WD); ball((X+2.2, y+1.4, 15.3), .2, G)
    n = 14; V = [(X+2.25+2.3*k/n, y+1.4+.25*sin(k*.9), z+.12*sin(k*.9)) for z in (15.0, 13.4) for k in range(n+1)]; me = bpy.data.meshes.new("f"); me.from_pydata(V, [], [(k, k+1, n+2+k, n+1+k) for k in range(n)]); me.materials.append(RD); me.polygons.foreach_set("use_smooth", [True]*n); o = link(bpy.data.objects.new("f", me)); o.modifiers.new("s", "SOLIDIFY").thickness = .05
    P["w"] = (X, y-.6, T+2.45); P["cw"] = (X, y-3.6, T-.05); light("AREA", (X, y-9, 14), (X, y, 11), 500, "#ffe0b0", 4, 3)
if N or not TOP:
    for q in (0, 2.0):
        box(L-2.9, L+3.1, q-.2, q+.2, 3.4, 3.85, WD, .05); cyl((L-1.6, q, 3.7), (L+.3, q, 7.4), .2, WD); cyl((L+2.2, q, 3.7), (L+.3, q, 7.4), .2, WD)
        for u in (-2.3, 2.5): cyl((L+u, q-.55, 3.45), (L+u, q-.25, 3.45), .7, WD, n=48, b=.05); cyl((L+u, q-.62, 3.45), (L+u, q-.5, 3.45), .2, G, n=24); torus((L+u, q-.42, 3.45), .7, .07, IR, (pi/2, 0, 0))
    cyl((L+.3, -.5, 7.35), (L+.3, 2.5, 7.35), .24, IR); cyl((L+2.9, .9, 9.6), (L-2.0, .9, 5.35), .22, WD); box(L+2.1, L+3.9, .2, 1.7, 8.6, 10.1, DS, .1); [box(L+2.05, L+3.95, .14, 1.76, z, z+.14, IR, .02) for z in (8.85, 9.7)]
    cyl((L-1.3, .7, 5.9), (L-1.3, .7, 3.8), .07, RP)
    def bowl(): lathe([(0, 0), (.6, .08), (1.05, .4), (1.3, .95), (1.2, 1.0), (.95, .5), (0, .2)], WD, 64, (L-2.4, .2, 4.75), rot=(0, -.18, 0)); torus((L-2.57, .2, 5.7), 1.26, .09, IR, (0, -.18, 0))
    front(bowl); P["s0"] = (L-2.5, .2, 6.25); P["c0"] = (L, -2.1, 2.12)
SEATS = []
light("AREA", (-7, -16, 20), (0, 3, 7), 4400, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffd0a0", 6, 6)
