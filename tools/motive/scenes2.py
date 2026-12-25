# Lights Out and The Night Train (run from scenes.py)
def hall(e=0, w=13, h=6.2, d=6.5):
    shell(0, 0, texmat(paper("#5a1a2c", "#b98a44", "fan", 5), .7), texmat(paper("#d9ccb4", "#1c1416", "check", 4), .22), w, d, h); wd = M("#5a2a16", .35, coat=.6); rug(6.5, 2.2, 0, 3.6, 1.6, "#8a1a2c")
    for i in range(9): box(4.4+i*.05, 8.6-i*.05, 4.0+i*.25, 6.5, i*.26, (i+1)*.26, wd, .02); box(5.3, 7.7, 3.97+i*.25, 6.4, i*.26+.2, (i+1)*.26+.015, M("#a31a30", .9), .01)
    for q in (4.35, 8.65): cyl((q, 4.0, 0), (q, 4.0, 1.3), .13, wd); ball((q, 4.0, 1.45), .2, GOLD())
    window(2.2, 6.5, 1.7, 1.7, 3.2, "#4a68b0", .8); window(10.8, 6.5, 1.7, 1.7, 3.2, "#4a68b0", .8)
    for q in (2.2, 10.8): curtain(q-1.35, q-.8, 6.25, .1, 5.5); curtain(q+.8, q+1.35, 6.25, .1, 5.5)
    frame(6.5, 6.5, 4.3, 2.0, 2.4, "#24323c"); ch = M("#d9a27a", .6); cyl((6.5, 6.36, 4.4), (6.5, 6.42, 4.4), .55, M("#c9a24a", .5), n=48); cyl((6.5, 6.33, 4.4), (6.5, 6.4, 4.4), .42, ch, n=48); [ball((6.5+q*.14, 6.32, 4.48), .05, M("#1a1010", .3), n=12) for q in (-1, 1)]; box(6.2, 6.8, 6.3, 6.38, 4.18, 4.26, M("#f4f0e6", .8), .03); box(6.15, 6.85, 6.33, 6.42, 4.92, 5.35, M("#17171d", .3), .03); box(5.95, 7.05, 6.33, 6.42, 4.86, 4.95, M("#17171d", .3), .03)
    c = M("#4a2412", .3, coat=.8); box(.35, 1.25, 4.9, 5.5, 0, 3.1, c, .06); cyl((.8, 4.86, 2.55), (.8, 4.92, 2.55), .33, M("#f4ecd8", .5)); torus((.8, 4.86, 2.55), .34, .04, GOLD(), (math.pi/2, 0, 0)); box(.79, .815, 4.83, 4.86, 2.55, 2.82, M("#111", .4), 0); box(.55, 1.05, 4.87, 4.9, .5, 1.95, M("#201008", .2), 0); ball((.8, 4.84, .95), .15, GOLD(), (1, .3, 1))
def fore(m, w=30): box(-w/2, w/2+7, -8, 0, -.12, -.001, m, 0, 1.6)
def chalk(x, y, s=1):
    m = M("#fbfbf4", .9, emit=.4); torus((x, y+1.0*s, .04), .8*s, .035*s, m).scale = (1, 1, .3); [cyl(a, b, .034*s, m, n=8) for a, b in (((x-.55*s, y+.42*s, .04), (x-.95*s, y-.55*s, .04)), ((x+.55*s, y+.42*s, .04), (x+.95*s, y-.55*s, .04)), ((x-.95*s, y-.55*s, .04), (x+.95*s, y-.55*s, .04)))]
def torch(p, to, e, c="#fff0cc", spot=13): return light("SPOT", p, to, e, c, .06, spot=spot, blend=.22)
if name in ("dark1", "dark2", "darkp"): sky([(0, "#1a2550"), (1, "#0a1030")], .10)
if name == "dark1":
    hall(); fore(texmat(paper("#d9ccb4", "#1c1416", "check", 4), .22)); light("AREA", (6.5, -4, 7), (6.5, 3, 0), 210, "#7088e0", 9, 4); [light("AREA", (q, 6.2, 3.6), (q+(6.5-q)*.4, 1, 0), 170, "#8098ff", 1.6, 3) for q in (2.2, 10.8)]
    armchair(11.2, 3.0, 0, "#2f5c4a", 1.35, -.35); put("dottie", 11.0, 4.3, 0, .78, -.2, key="d"); table(2.4, 2.8, 0, .8, .95, cloth="#e9dcc6"); salmon(2.4, 2.6, 1.22, .78, (0, 0, .2)); chalk(6.5, 1.25, 1.05); P["chalk"] = (6.5, 1.6, 0); P["fish"] = (2.4, 2.6, 1.22); put("bags", 8.6, 5.2, 1.3, .55, .1); plant(4.0, 5.4, 0, 1.5)
    for i in range(7): u = i/6; [ball((3.4+u*2.2, 2.3-u*.9+(i % 2)*.22, .012), .09, M("#bfe6ff", .05, coat=1, emit=.12), (1.5, .7, .06), 14)]
    for k, p, t, c, e in (("t0", (1.5, -7, 1.2), P["fish"], "#bcd6ff", 1500), ("t1", (6.5, -7, 1.6), (6.5, 1.9, 0), "#ffc9c4", 1900), ("t2", (11.5, -7, 1.2), (11.0, 3.9, 1.5), "#e2c8ff", 2300)): torch(p, t, e*4, c, 14 if k != "t1" else 17); P[k] = t
    camera((6.5, -9.6, 3.7), (6.5, 3, 2.3), 35)
if name == "dark2":
    shell(-3, 0, texmat(paper("#26364a", "#1d2a3c", "stripe", 7), .8), M("#4a2c1c", .5, noise=.35, nscale=3), 12, 5, 5); fore(M("#4a2c1c", .5, noise=.35, nscale=3)); w = M("#6b3a1c", .35, coat=.6)
    box(1.0, 5.0, .6, 1.9, .95, 1.08, w, .04); [box(a, a+.18, b, b+.18, 0, .95, w, .02) for a in (1.15, 4.67) for b in (.7, 1.6)]; put("quackett", 3, 2.35, .55, .98, 0, True)
    cyl((3, 1.2, 4.55), (3, 1.2, 6), .025, M("#111", .5), n=8); cyl((3, 1.2, 4.2), (3, 1.2, 4.62), .8, M("#1f6a45", .35, coat=.8), .14, 48); ball((3, 1.2, 4.2), .16, M("#ffe2a0", .4, emit=24)); light("SPOT", (3, 1.0, 4.1), (3, 1.5, 0), 900, "#ffd59a", .15, spot=88, blend=.5)
    cyl((4.3, 1.1, 1.08), (4.3, 1.1, 1.1), .24, M("#f4efe4", .3), n=40); cyl((4.3, 1.1, 1.1), (4.3, 1.1, 1.36), .13, M("#f4efe4", .3, coat=.7), .16, 32); box(1.35, 2.1, .85, 1.35, 1.08, 1.11, M("#e8d2a0", .8), .01, rot=(0, 0, .2)); box(1.4, 2.05, .9, 1.35, 1.11, 1.12, M("#fbf8ee", .8), 0, rot=(0, 0, .12)); salmon(3.05, .95, 1.28, .48, (0, 0, -.12))
    [torch((a, -5, b), (3, 2.0, 2.0), 420, c, 20) for a, b, c in ((-1.5, 1.0, "#bcd6ff"), (7.5, 1.0, "#e2c8ff"), (3, .6, "#ffc9c4"))]; put("weeds", -.4, 3.9, 0, .9, .3); put("fiasco", 6.3, 3.9, 0, .9, -.3); light("AREA", (3, 4.5, 4.4), (3, 2, 1), 190, "#6a86e0", 6, 1); light("AREA", (-3, -2, 4), (0, 4, 1), 190, "#7a90e8", 3); light("AREA", (9, -2, 4), (6, 4, 1), 190, "#7a90e8", 3)
    camera((3, -7.2, 2.7), (3, 2, 2.15), 37)
if name == "darkp":
    rug(0, 0, 0, 3.2, 4.2, "#7a1a2c"); box(-6, 6, -9, 9, -.12, -.005, M("#6b3a1c", .4, coat=.4, noise=.35, nscale=3), 0); salmon(0, .9, .3, 1.05, (1.15, 0, .45)); torch((.6, -7, 6.5), (0, .9, 0), 9000, "#e6ecff", 25); light("AREA", (0, 0, 8), (0, 0, 0), 120, "#6a80d8", 6); P["fish"] = (0, .9, .3)
    for i in range(6): ball((-1.4+i*.35+(i % 2)*.2, -1.2-i*.55, .03), .11, M("#bfe6ff", .05, coat=1), (1.4, .8, .15), 16)
    camera((0, -5.6, 9.5), (0, -.55, 0), 44)
# ---- the night train
CARS = {}
def carriage(x, kind, w=7.6, e=1):
    z, d, h = 1.5, 2.9, 3.1; g = GOLD(); body = M("#12463c", .3, coat=.9); cream = M("#efe0bd", .4, coat=.6); k = M("#1a1a20", .4, metal=.6)
    wall = {"dine": ("#7a1626", "#c99a48", "fan", 5), "bar": ("#1c2350", "#c99a48", "diamond", 9), "sleep": ("#2c5a6a", "#d8b070", "stripe", 9), "bags": ("#7a5030", "#6b4326", "stripe", 9)}[kind]; shell(x+.2, z, texmat(paper(*wall), .7), M("#6b3a1c", .35, coat=.5, noise=.3, nscale=4), w-.4, d, h)
    box(x, x+w, -.12, d+.1, z-.62, z-.02, body, .06); box(x, x+w, -.16, -.1, z-.36, z-.28, g, .01); box(x, x+w, -.12, d+.1, z+h, z+h+.26, cream, .05); box(x+.05, x+w-.05, .1, d-.1, z+h+.26, z+h+.55, body, .2); box(x, x+.2, -.12, d, z, z+h, body, .03); box(x+w-.2, x+w, -.12, d, z, z+h, body, .03); box(x+.3, x+w-.3, -.14, -.1, z+h+.09, z+h+.15, g, 0)
    [(cyl((x+q, -.1, .5), (x+q, .12, .5), .46, k, n=40), cyl((x+q, -.16, .5), (x+q, -.08, .5), .34, M("#a31a30", .4), n=40), cyl((x+q, -.2, .5), (x+q, -.1, .5), .1, g, n=16)) for q in (1.0, 2.15, w-2.15, w-1.0)]; box(x+.5, x+w-.5, .1, d-.2, .5, z-.6, k, .04); box(x+w, x+w+.45, .6, d-.6, z-.4, z+h-.3, M("#22222a", .8), .08)
    for q in (.27, .73): window(x+w*q, d, z+1.15, 1.3, 1.25, "#30477e", .8); curtain(x+w*q-.95, x+w*q-.7, d-.1, z+.95, z+2.6, "#c9a24a"); curtain(x+w*q+.7, x+w*q+.95, d-.1, z+.95, z+2.6, "#c9a24a")
    if kind == "dine":
        for q in (1.7, 5.9): table(x+q, 1.5, z, .52, .8, cloth="#fbf4e4"); cyl((x+q, 1.5, z+.82), (x+q, 1.5, z+1.05), .03, g, n=8); cyl((x+q, 1.5, z+1.02), (x+q, 1.5, z+1.28), .2, M("#ffcf8a", .6, emit=4), .11, 24)
        chandelier(x+w/2, 1.4, z+2.35, .6, 60*e)
    if kind == "bar":
        box(x+2.5, x+5.4, 1.7, 2.2, z, z+1.0, M("#17162c", .2, coat=1), .05); box(x+2.4, x+5.5, 1.6, 2.3, z+1.0, z+1.1, g, .02); [bottle(x+2.8+i*.3, 1.95, z+1.1, .7, ("#1d6a3c", "#a3301c", "#c98a1c", "#2a4a9a")[i % 4]) for i in range(9)]; armchair(x+1.3, 1.4, z, "#a3203c", .85, .4); armchair(x+6.4, 1.4, z, "#a3203c", .85, -.4)
    if kind == "sleep":
        [(box(x+.5, x+3.3, 1.7, 2.8, z+b, z+b+.16, M("#5a2a16", .4, coat=.5), .03), box(x+.55, x+3.25, 1.65, 2.75, z+b+.16, z+b+.4, M(c, .8), .1), box(x+.6, x+1.2, 1.8, 2.7, z+b+.36, z+b+.56, M("#fbf4ec", .9), .09)) for b, c in ((.25, "#b3203c"), (1.6, "#c9a24a"))]; box(x+4.1, x+4.24, .3, d, z, z+h, M("#5a2a16", .4, coat=.5), .02); armchair(x+5.9, 1.7, z, "#3a5a7a", .9, -.3)
    if kind == "bags":
        r = random.Random(6)
        for i in range(12): a = .5+(i % 6)*1.12; b = .1+(i//6)*.78; box(x+a, x+a+r.uniform(.8, 1.05), 1.4, 2.3, z+b-.1, z+b+r.uniform(.5, .68), M(r.choice(("#7a4522", "#2f6a5e", "#a8762e", "#6b2a4a", "#34507a")), .5, coat=.4), .07)
    for q in (.5,): light("POINT", (x+w*q, .7, z+2.5), (0, 0, 0), 135*e, "#ffca8a", .4)
    light("AREA", (x+w/2, -2.6, z+2.6), (x+w/2, 1.5, z+.8), 55*e, "#ffdcae", w*.8, .8)
def loco(x):
    b = M("#12463c", .25, coat=1); k = M("#17171d", .35, metal=.6); g = GOLD(); r = M("#a31a30", .4)
    box(x, x+2.2, -.1, 2.9, .9, 4.9, b, .08); box(x-.2, x+2.5, -.3, 3.1, 4.9, 5.15, k, .08); box(x+.5, x+1.7, -.14, -.08, 3.0, 4.3, M("#ffc070", .4, emit=2.6), .02); cyl((x+2.2, 1.4, 2.9), (x+8.2, 1.4, 2.9), 1.15, b, n=64); [torus((x+q, 1.4, 2.9), 1.16, .05, g, (0, math.pi/2, 0)) for q in (3.2, 5, 6.8)]; cyl((x+8.2, 1.4, 2.9), (x+8.5, 1.4, 2.9), 1.05, k, .8, 48); cyl((x+7.4, 1.4, 3.9), (x+7.4, 1.4, 5.2), .28, k, .42); torus((x+7.4, 1.4, 5.2), .42, .06, g); ball((x+5.4, 1.4, 4.0), .42, g); ball((x+3.9, 1.4, 4.0), .34, g); box(x, x+8.4, .1, 2.7, .9, 1.7, k, .05); cyl((x+8.5, 1.4, 3.7), (x+8.9, 1.4, 3.7), .26, g, .34); ball((x+8.9, 1.4, 3.7), .27, M("#fff0c0", .4, emit=30), (.4, 1, 1)); P["lamp"] = (x+8.9, 1.4, 3.7)
    for q in (1.2, 3.2, 5.2): cyl((x+q, -.15, .95), (x+q, .1, .95), .9, k, n=56); cyl((x+q, -.2, .95), (x+q, -.1, .95), .72, r, n=56); cyl((x+q, -.28, .95), (x+q, -.1, .95), .16, g, n=20)
    [cyl((x+q, -.15, .5), (x+q, .1, .5), .45, r, n=40) for q in (6.9, 7.9)]; box(x+1.1, x+5.4, -.36, -.26, .72, .88, g, .03); [smoke((x+7.0-i*2.6, 1.8, 6.1+i*.75), (1.6+i*.5, 1.1, .8+i*.22), 2.2, "#dfe6ff", 1.7, i) for i in range(4)]
if name.startswith("train"): night(1)
if name == "train1":
    ks = ["sleep", "bar", "dine"]; [carriage(i*8.1, k, e=3.4) for i, k in enumerate(ks)]; loco(24.4); put("ida", 5.9, .7, 1.5, .66, 0, True); put("fiasco", 9.8, .7, 1.5, .62); put("weeds", 14.0, .7, 1.5, .62); put("flambe", 20.1, .5, 1.5, .62, 0, True)
    for i in range(3): P[f"c{i}"] = (i*8.1+3.8, -.3, 1.0)
    P.update(p0=(2.6, -.2, 1.5), p1=(12.0, -.2, 1.5), p2=(17.8, -.2, 1.5), p3=(22.4, -.2, 1.5))
    sn = M("#dfe8ff", .8, noise=.08, nscale=.4); box(-60, 110, -.7, 3.4, -.25, -.02, M("#5a5668", .9), .02); [box(q*1.0, q*1.0+.45, -.9, 3.5, -.12, .0, M("#3a2a24", .9), .02) for q in range(-20, 66)]; [box(-60, 110, y, y+.1, .0, .07, M("#c8ccd8", .2, metal=1), 0) for y in (0, 2.4)]
    st = texmat(_brick("#7a7690", "#4a4660", 5, 10), .9, bump=.4); box(-60, 110, -.8, 3.5, -1.5, -.25, st, .02, 3)
    for i in range(-3, 9): # each arch is a slab with a round-topped hole cut through it
        o = box(i*7, i*7+7, -.6, 3.3, -16, -1.45, st, 0, 3)
        for c in (cyl((i*7+3.5, -3, -5.2), (i*7+3.5, 6, -5.2), 2.75, st, n=48), box(i*7+.75, i*7+6.25, -3, 6, -18, -5.2, st, 0)): c.hide_render = True; d = o.modifiers.new("h", "BOOLEAN"); d.object = c; d.operation = "DIFFERENCE"; d.solver = "EXACT"
    r = random.Random(9)
    for i in range(17):
        x = -56+i*10+r.uniform(-3, 3); h = r.uniform(17, 32); y = r.uniform(46, 64); w = r.uniform(11, 15); f = r.random()*3
        for c, k, q in (("#7486c4", 1, 0), ("#f2f5ff", .45, .012)): o = cyl((x, y-q*20, -9+h*(1-k)), (x, y-q*20, -9+h+q*9), w*k*(1+q*3), M(c, .9), .02, 9); o.rotation_euler.z = f; d = o.modifiers.new("s", "SUBSURF"); d.subdivision_type = "SIMPLE"; d.levels = d.render_levels = 4; t = bpy.data.textures.new("t", "CLOUDS"); t.noise_scale = 4; v = o.modifiers.new("d", "DISPLACE"); v.texture = t; v.texture_coords = "GLOBAL"; v.strength = .22; o.data = o.data.copy(); o.data.polygons.foreach_set("use_smooth", [False]*len(o.data.polygons))
    light("SUN", (-40, -60, 50), (0, 0, 0), 1.5, "#b8c8ff", 4)
    box(-120, 170, 10, 90, -9, -8.4, sn, 0)
    for i in range(60): x = r.uniform(-45, 80); y = r.uniform(11, 32); h = r.uniform(5, 9.5); [cyl((x, y, -8.6+h*.18*j), (x, y, -8.6+h*(.18*j+.42)), h*.25*(1-.2*j), M(("#1f4450", "#27505c")[i % 2], .9), .03, 12) for j in range(4)]; cyl((x, y, -8.6+h*.72), (x, y, -8.6+h*1.0), h*.09, sn, .02, 12)
    ball((5, 120, 27), 4.6, M("#ffeebc", .9, emit=.9)); camera((16.1, -34, 5.2), (16.1, 0, 3.0), 39)
if name in ("train2", "trainp"):
    if PH: TALL[0] = 5.4
    w = 14; shell(0, 0, texmat(paper("#7a1626", "#c99a48", "fan", 5), .7), M("#7a4622", .35, coat=.5, noise=.3, nscale=4), w, 3.6, 5.4); box(0, w, -5, 0, -.12, 0, M("#7a4622", .35, coat=.5, noise=.3, nscale=4), 0); box(0, w, 3.5, 3.6, 0, 1.15, M("#5a2a16", .3, coat=.8), 0); box(0, w, 3.42, 3.6, 1.12, 1.24, GOLD(), .02)
    for q in range(5): u = 1.4+q*2.8; window(u, 3.6, 1.5, 1.75, 1.75, "#4260a8", .95); curtain(u-1.3, u-.92, 3.42, 1.25, 3.5, "#c9a24a"); curtain(u+.92, u+1.3, 3.42, 1.25, 3.5, "#c9a24a"); lamp(u+1.4, 3.35, 2.7, 45, r=.1)
if name == "train2":
    for i, (k, t) in enumerate((("quackett", 0), ("weeds", 0), ("fiasco", 1), ("ida", 0), ("bags", 1))):
        x = 2.2+i*2.4; put(k, x, 1.9, .5, .74, (2-i)*.09, t == 1); table(x, .75, 0, .82, .88, cloth="#fbf4e4"); cyl((x+.42, .7, .9), (x+.42, .7, 1.12), .03, GOLD(), n=8); cyl((x+.42, .7, 1.1), (x+.42, .7, 1.4), .22, M("#ffcf8a", .6, emit=3), .12, 24); cyl((x-.2, .55, .9), (x-.2, .55, .92), .26, M("#fff", .2, coat=1), n=36); P[f"v{i}"] = (x, -.1, .55)
    light("AREA", (7, -4, 4.6), (7, 1.8, 1.4), 420, "#ffdcae", 10, 2); light("AREA", (7, 1.4, 5.1), (7, 1.8, 0), 260, "#ffd09a", 11, 1); camera((7, -11, 2.3), (7, 1.8, 1.75), 36)
if name == "trainp":
    put("weeds", 7, 1.2, 0, .72, .05, True); light("AREA", (7, -4, 4.8), (7, 1.2, 1.6), 200, "#ffdcae", 3); light("POINT", (7, 1.8, 4), (0, 0, 0), 90, "#ffca8a", .4); camera((7, -5.9, 1.95), (7, 1.5, .95), 44)
if name.startswith("cast"):
    sky([(0, "#4a3a50"), (1, "#1a1428")], .4); ids = {"cast1": ("flambe", "ida", "donna"), "cast2": ("fiasco", "quackett", "weeds"), "cast3": ("bags", "dottie", "hunch")}[name]
    box(-20, 20, 3.4, 3.6, -5, 12, texmat(paper("#651527", "#a87a3c", "fan", 5), .75), 0, 4.2); box(-20, 20, 3.3, 3.45, -5, 1.0, M("#4a2012", .3, coat=.8), 0); box(-20, 20, 3.2, 3.45, 1.0, 1.14, GOLD(), .02)
    for i, k in enumerate(ids): c = (i-1)*7.6; x = c-1.75; put(k, x, 0, 0, 1, 0, i != 1); lamp(c+3.3, 3.0, 4.1, 150, r=.17); light("AREA", (x-2.6, -6, 5.6), (x, 0, 1.4), 520, "#ffe6c4", 2.4); light("AREA", (x+3, -3, 3), (x, 0, 1.6), 90, "#a8c0ff", 2)
    light("AREA", (0, 2.6, 7), (0, 0, 1), 420, "#ffcf98", 20, 1); W, H = 2280, 1.0; W, H = 2280, 600; c = camera((0, -40, 2.62), (0, 0, 2.62), 50); c.data.type = "ORTHO"; c.data.ortho_scale = 22.8
