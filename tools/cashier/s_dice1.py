# The gold mine: the winner's ore cart is heaped with gold; the others come out of the hill with nothing
G = GOLD(); WD = M("#8a4f26", .65, noise=.3, nscale=2); DW = M("#5a3016", .65, noise=.3, nscale=2); RK = M("#8d6a58", .9, noise=.25, nscale=1.1, bump=.3); DT = M("#c98a4e", .95, noise=.18, nscale=1.2); IR = M("#4c4a50", .45, metal=.8); RU = M("#8c4a2a", .7, noise=.35, nscale=3)
sky([(0, "#ffd2a0"), (.4, "#f0b070"), (1, "#a06a50")], .85)
box(-E, E, -2, 3, .8, 2.5, DW, .06); box(-E-.08, E+.08, -2.1, 3.1, 2.4, 2.75, DT, .08)
def cart(x, y, z, s, body, rim, gold=False):
    """an ore cart, 2 wide at the rim"""
    def go():
        v = [(-.72, -.6, .35), (.72, -.6, .35), (.72, .6, .35), (-.72, .6, .35), (-1.02, -.85, 1.5), (1.02, -.85, 1.5), (1.02, .85, 1.5), (-1.02, .85, 1.5)]
        me = bpy.data.meshes.new("c"); me.from_pydata(v, [], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1)]); me.materials.append(body); o = link(bpy.data.objects.new("c", me)); o.modifiers.new("s", "SOLIDIFY").thickness = .06
        box(-1.08, 1.08, -.94, -.84, 1.4, 1.56, rim, .03); [box(q-.05, q+.05, -.9, -.6, .4, 1.45, rim, .02, rot=None) for q in ()]
        [ball((q, -.93, 1.48), .05, G, n=12) for q in (-.85, 0, .85)]
        for q in (-.45, .45): cyl((q, -.78, .28), (q, -.62, .28), .28, IR, n=32, b=.03); cyl((q, -.82, .28), (q, -.6, .28), .09, G, n=16)
    e = group([o for o in new(go) if o.parent is None], (x, y, z)); e.scale = (s,)*3
if TOP:
    y = 4.4; F = 4.8; r = random.Random(4)
    box(-5.2, 5.2, y-2.4, y+3, 2.6, F, DT, .2)
    for a, b, c, dd, e2 in ((-4.0, 6.0, 1.6, 2.1, 0), (4.0, 6.0, 1.6, 2.1, 0), (-3.6, 9.2, 1.9, 1.9, 0), (3.6, 9.2, 1.9, 1.9, 0), (-1.8, 11.9, 1.9, 1.3, 0), (1.9, 11.9, 1.9, 1.3, 0), (0, 12.4, 1.7, 1.2, 0)): o = ball((a, y+2.0, b), 1, RK, (c, 1.4, dd), 9, (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 3))); o.data = o.data.copy(); o.data.polygons.foreach_set("use_smooth", [False]*len(o.data.polygons))
    box(-2.7, 2.7, y+1.7, y+1.9, F, 11.4, M("#150a06", .95), 0)
    [box(q*2.75-.32, q*2.75+.32, y+.1, y+.8, F, 11.4, WD, .06) for q in (-1, 1)]; box(-3.6, 3.6, y-.1, y+.8, 11.2, 11.95, WD, .07); [ball((q*2.75, y-.13, 11.57), .11, IR, n=16) for q in (-1, 1)]
    lamp(0, y+.2, 10.75, 90, "#ffb050", .16, 6)
    cart(0, y-1.0, F+.05, 1.75, WD, G); heap(0, y-1.0, F+2.5, 1.65, 1.2, .95, 230, 3, 1.1, 0)
    P["w"] = (0, y-1.2, F+5.15); P["cw"] = (0, y-2.6, F+1.6); light("AREA", (0, y-8, 13), (0, y, 8), 500, "#ffe0b0", 4, 3)
if N: [cyl((-E+.1, q, 2.84), (E-.1, q, 2.84), .07, IR) for q in (-1.05, .3)]
for i, x in enumerate(SEATS): front(cart, x, -.4, 2.85, .98, RU, IR); P[f"s{i}"] = (x, -.4, 4.85); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc890", 6, 6)
