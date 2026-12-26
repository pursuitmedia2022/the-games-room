# The Cashier concepts in Capitalism's black glass and gold: python cashier.py <booth|tiles|card> <out.png> <scale%> <samples> [front]
import sys, os; sys.path.insert(0, "/home/user/the-games-room/tools/capitalism/world"); os.environ["FONTS"] = "/tmp/f"
from boardkit import *
import models
def txt(s, p, size, m, font="Federo", rot=(math.pi/2, 0, 0), ex=.02, align="CENTER", bev=.006):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = bpy.data.fonts.load(f"/tmp/f/{font}.ttf", check_existing=True); c.size = size; c.extrude = ex; c.bevel_depth = bev; c.align_x = align; c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = p; o.rotation_euler = rot; return o
mode, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); FRONT = "front" in sys.argv
g = M("#f3c35a", .13, metal=1); gs = M("#eab54a", .32, metal=1); blk = M("#050608", .05, coat=1)
F = box(-60, 60, -30, 70, -.2, 0, M("#040405", .38), 0); F.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = .1; F.name = "floor"
front = []
def spin(p, r, z0, z1, m, n=48): return cyl((p[0], p[1], z0), (p[0], p[1], z1), r, m, n=n, b=.012)
def stack(x, y, n, z=0, r=.2):
    q = random.Random(n*7+int(x*10)); return [spin((x+q.uniform(-.014, .014), y+q.uniform(-.014, .014)), r, z+i*.062, z+i*.062+.052, g) for i in range(n)]
def cash(x, y, z, n=1, rot=0, s=1.15):
    o = []
    for j in range(n):
        def f():
            r = [box(-.36, .36, -.155, .155, i*.0145, i*.0145+.011, M("#5f8a5c" if i % 2 else "#7fa678", .8), 0) for i in range(14)]
            return r+[box(-.07, .07, -.16, .16, -.002, .208, M("#f1e8d4", .7), .004)]
        e = group(new(f), (x+.02*(j % 2), y, z+j*.24*s), (0, 0, rot+.06*(j % 3))); e.scale = (s, s, s); o.append(e)
    return o
def ingots(x, y, z, rows=(3, 2, 1), rot=0):
    def f():
        r = []
        for j, n in enumerate(rows):
            for i in range(n):
                o = extr([(-.17, 0), (.17, 0), (.125, .15), (-.125, .15)], -.36, .36, g, .014); o.location = ((i-(n-1)/2)*.37, 0, j*.155); r.append(o)
        return r
    return group(new(f), (x, y, z), (0, 0, rot))
def ring(cx, cz, r0, r1, y0, y1, m, b=.02, n=64, a0=0, a1=math.pi):
    p = [(cx+r1*math.cos(a0+(a1-a0)*i/n), cz+r1*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]+[(cx+r0*math.cos(a1+(a0-a1)*i/n), cz+r0*math.sin(a1+(a0-a1)*i/n)) for i in range(n+1)]
    v = [(x, y, z) for y in (y0, y1) for x, z in p]; N = len(p); h = n+1; f = []
    for i in range(n): a, b_, c, d = i, i+1, N-2-i, N-1-i; f += [(a, b_, c, d), (N+a, N+d, N+c, N+b_)]
    f += [(i, N+i, N+(i+1) % N, (i+1) % N) for i in range(N)]
    me = bpy.data.meshes.new("ring"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("ring", me)); import bmesh; q = bmesh.new(); q.from_mesh(me); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(me); q.free(); return bev(o, b)
LK = ((0, -16, 2.6), (0, 0, 1.9), 50, .15); PT = {}
def tile(cx, cy, hw, hh, z, c, y=1.0, turn=0):
    def up(o): o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, 0, z); return o
    def f():
        r = [up(rrect(hw+.07, hh+.07, .2, -.12, .1, g, .05)), up(rrect(hw, hh, .15, 0, .14, blk, .03))]
        b = up(rrect(hw, .42, .15, 0, .19, M(c, .14, metal=.35, coat=1), .05)); b.location.z = z+hh-.45; return r+[b]
    return group(new(f), (cx, cy, 0), (0, 0, turn))
if mode == "booth":
    LK = ((0, -18, 2.7), (0, 0, 2.22), 50, .15); W, R, Z = 2.35, 1.62, 2.75
    # the back wall of the booth: warm light and shelves of bullion
    box(-2.3, 2.3, 1.5, 1.6, 0, 4.7, M("#20140a", .5), 0)
    for z in (1.75, 2.65, 3.5):
        box(-1.9, 1.9, 1.0, 1.5, z-.05, z, gs, .01)
    for x, z, r in ((-1.25, 1.75, (2, 1)), (1.25, 1.75, (3, 2)), (-1.3, 2.65, (3, 2)), (1.35, 2.65, (2, 1)), (0, 3.5, (2, 1))): ingots(x, 1.2, z, r)
    light("AREA", (0, .9, 4.3), (0, 1.4, 2.4), 90, "#ffb45a", 2.4).visible_glossy = False
    # the face of the booth: an arch of black glass with a gold lip, between two fluted columns
    n = 48; arch = [(-W, 1.0), (-W, 4.75), (W, 4.75), (W, 1.0), (R, 1.0)]+[(R*math.cos(math.pi*i/n), Z+R*math.sin(math.pi*i/n)) for i in range(n+1)]+[(-R, 1.0)]
    me = bpy.data.curves.new("face", "CURVE"); me.dimensions = "2D"; me.fill_mode = "BOTH"; me.extrude = .15; me.bevel_depth = .02; s = me.splines.new("POLY"); s.points.add(len(arch)-1); s.use_cyclic_u = True
    for p, q in zip(s.points, arch): p.co = (q[0], q[1], 0, 1)
    me.materials.append(M("#08080b", .42)); o = link(bpy.data.objects.new("face", me)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, 0, 0)
    ring(0, Z, R, R+.1, -.3, -.1, g); [box(min(a, a+s_*.1), max(a, a+s_*.1), -.3, -.1, 1.0, Z, g, .02) for a, s_ in ((R, 1), (-R, -1))]
    for s_ in (-1, 1):
        x = s_*2.16; spin((x, -.3), .2, 1.15, 4.42, blk); [cyl((x+.2*math.cos(a), -.3+.2*math.sin(a), 1.15), (x+.2*math.cos(a), -.3+.2*math.sin(a), 4.42), .022, g, n=10) for a in [i*TAU/14 for i in range(14)]]
        lathe([(.0, 0), (.32, 0), (.32, .07), (.24, .14), (.24, .2), (0, .2)], g, (x, -.3, 1.0)); lathe([(0, 0), (.24, 0), (.24, .06), (.34, .16), (.34, .23), (0, .23)], g, (x, -.3, 4.38))
    # the name of the place on a ruby band
    sg = rrect(2.6, .36, .14, 0, .2, M("#7c0418", .42, metal=.5), .05); sg.rotation_euler = (math.pi/2, 0, 0); sg.location = (0, -.3, 4.98)
    rm = rrect(2.67, .43, .18, -.12, .14, g, .05); rm.rotation_euler = (math.pi/2, 0, 0); rm.location = (0, -.3, 4.98); txt("CASHIER", (0, -.54, 4.98), .52, g, ex=.03)
    # the gold grille, pulled up for business
    a = [o for o in S.objects]
    for i in range(-5, 6): x = i*.29; t = Z+math.sqrt(max(0, R*R-x*x)); cyl((x, -.02, 3.72), (x, -.02, t), .028, g, n=14); lathe([(0, 0), (.03, .02), (.05, .09), (.0, .2)], g, (x, -.02, 3.56), 14)
    k = 1.27; box(-k, k, -.05, .01, 3.72, 3.78, g, .01)
    # the counter
    box(-2.75, 2.75, -1.35, .3, .98, 1.12, blk, .04); box(-2.79, 2.79, -1.39, .3, .93, .985, g, .012); box(-2.6, 2.6, -1.15, .25, 0, .94, blk, .03)
    for i in range(-3, 4): [box(i*.72-.27, i*.72+.27, -1.175, -1.15, z0, z0+.02, g, .004) for z0 in (.2, .78)]; [box(i*.72+q*.27-.01, i*.72+q*.27+.01, -1.175, -1.15, .2, .8, g, .004) for q in (-1, 1)]
    lathe([(0, 0), (.3, 0), (.3, .05), (.1, .08), (0, .08)], blk, (1.12, -1.0, 1.12)); lathe([(.26, .08), (.25, .17), (.17, .27), (.05, .31), (.04, .37), (0, .38)], g, (1.12, -1.0, 1.12))
    for x, y, n_ in ((1.68, -.8, 9), (2.05, -1.0, 5), (2.3, -.75, 12)): stack(x, y, n_, 1.12, .17)
    cash(-2.15, -.75, 1.12, 3, .08); cash(-1.45, -.98, 1.12, 1, -.12); ingots(-2.0, -1.12, 1.12, (1,), 1.45)
    front = [o for o in S.objects if o not in a]
    PT = {"l": (-R, 0, 1.12), "r": (R, 0, 1.12), "topc": (0, -1.35, 1.12), "apex": (0, 0, Z+R)}
if mode == "tiles":
    LK = ((0, -18, 2.6), (0, 0, 2.0), 47, .0)
    for cx, turn, c, a, p, cents, sub in ((-.45, .1, "#1f55c0", "MONTHLY", "$3", ".99", "moon"), (3.75, -.1, "#8c0a20", "YEARLY", "$29", ".99", "sun")):
        e = tile(cx, .6, 1.72, 2.12, 2.3, c, turn=turn)
        def f():
            r = [txt(a, (0, -.22, 3.97), .5, g, ex=.03)]
            big = txt(p, (0, -.17, 2.55), 1.55, g, "Oranienbaum", ex=.05, bev=.012); bpy.context.view_layer.update(); w = big.dimensions.x; k = txt(cents, (0, -.17, 2.95), .72, g, "Oranienbaum", ex=.04, bev=.008); bpy.context.view_layer.update(); w2 = k.dimensions.x
            big.location.x = -(w2+.08)/2; k.location.x = w/2+.04
            return r+[big, k]
        group(new(f), (cx, .6, 0), (0, 0, turn))
    q = random.Random(4); [stack(x, y, n) for x, y, n in ((-1.3, -.6, 3), (-.9, -.85, 6), (.75, -.75, 2))]; cash(.1, -.85, 0, 1, .15)
    ingots(4.6, -.75, 0, (3, 2, 1), .2); cash(3.1, -.95, 0, 3, -.1); [stack(x, y, n) for x, y, n in ((2.4, -.7, 9), (2.6, -1.2, 5), (3.85, -1.1, 13), (5.3, -.6, 11), (5.4, -1.05, 6))]
    PT = {"m": (-.35, .4, 2.3), "y": (4.15, .4, 2.3)}
if mode == "card":
    def f():
        r = [rrect(2.35, 1.48, .17, -.03, .03, g, .012), rrect(2.32, 1.45, .15, -.042, .042, M("#0c0d12", .5, metal=.6), .008)]
        y = .05; r += [txt("THE GAMES ROOM", (-2.02, 1.06, y), .27, g, rot=(0, 0, 0), ex=.008, align="LEFT", bev=.003), txt("House", (1.36, -.56, y), .64, g, "MrDafoe", rot=(0, 0, 0), ex=.008, align="CENTER", bev=.003), txt("Member", (1.36, -1.0, y), .64, g, "MrDafoe", rot=(0, 0, 0), ex=.008, align="CENTER", bev=.003)]
        # the chip on the card is a gold die
        def d():
            z = [rrect(.33, .33, .08, .0, .07, g, .02)]; z += [ball((a*.17, b*.17, .075), .055, blk, (1, 1, .4), 20) for a, b in ((-1, -1), (1, 1), (0, 0), (-1, 1), (1, -1))]; return z
        r.append(group(new(d), (-1.65, .25, .04), (0, 0, .0)))
        for i in range(9): r.append(ring(0, 0, 0, 0, 0, 0, g)) if False else None
        return [o for o in r if o]
    E = group(new(f), (1.12, .1, 2.42), (math.pi/2-.1, -.1, -.2)); E.scale = (.84, .84, .84); bpy.context.view_layer.update(); from mathutils import Vector; PT = {k: tuple(E.matrix_world @ Vector((x, y, .05))) for k, x, y in (('tl', -2.35, 1.48), ('tr', 2.35, 1.48), ('br', 2.35, -1.48), ('bl', -2.35, -1.48))}
    ingots(.1, -.35, 0, (3, 2), .15); ingots(1.35, -.1, 0, (3, 2, 1), -.1); cash(2.25, -.55, 0, 3, .1); cash(-.55, -.6, 0, 2, -.2); [stack(x, y, n) for x, y, n in ((.75, -.95, 4), (1.2, -1.0, 7), (2.9, -.6, 10), (1.7, -1.15, 3), (0, -1.05, 5), (2.8, -1.05, 4))]
light("AREA", (-7, -4, 5), (0, 0, 1.6), 1100, "#ffe6bf", 2.2, 7); r = light("AREA", (7.5, -3, 5), (0, 0, 1.6), 800, "#fff1dc", 1.4, 7); light("AREA", (0, 5, 8), (0, 0, 1), 900, "#ffd9a0", 8, 2); light("AREA", (0, -11, 7), (0, 0, 1.6), 260, "#fff4e4", 5); light("AREA", (5, 7, 3), (0, 0, 2), 500, "#ffb860", 2, 5); sky([(0, "#a07c50"), (.25, "#5a4630"), (.6, "#1c1814"), (1, "#5a4c40")], 1.1)
light("AREA", (-3, -13, 9), (0, 0, 1.6), 520, "#fff0d8", 7, 3); light("AREA", (-4.5, -9, 2.6), (0, 0, 1.8), 420, "#ffe2b0", 3, 4); light("AREA", (6.5, -8, 3), (0, 0, 1.8), 380, "#ffe8c4", 2, 5)
for o in S.objects:
    if o.type == "LIGHT":
        o.visible_camera = False
        if o.location.x > 6 or (o.location.y > 4 and o.location.z < 4): o.visible_glossy = False
box(-60, 60, 30, 30.2, -1, 40, M("#040405", .9), 0)
if FRONT:
    S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"
    def kids(o): return [o]+[k for c in o.children for k in kids(c)]
    keep = {k for o in front for k in kids(o)}
    for o in S.objects:
        if o.type != "LIGHT" and o not in keep: o.visible_camera = False
camera(LK[0], LK[1], LK[2], (LK[3], 0)); render(out, 1600, 900, scale, spp, .0, pts=PT or None)
