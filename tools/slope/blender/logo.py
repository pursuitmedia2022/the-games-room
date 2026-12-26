"""Uphill Battle's logo: rock letters that are the mountain, snow, gold letters up the slope. BIG, SMALL and STYLE make other names. python logo.py all|rock|flag out width samples"""
import bpy, bmesh, sys, math, os, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
what, out, width, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rng = np.random.default_rng(8)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .55; S.cycles.max_bounces = 3
S.render.resolution_x, S.render.resolution_y = width, width // 2
src = open("land.py").read(); pr = open("props.py").read(); exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("# --- pines")])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.type = "PERSP"; cam.data.lens = 71; cam.location = (-1.6, -24.5, 5.4); cam.rotation_euler = (Vector((0, 0, 2.90)) - cam.location).to_track_quat("-Z", "Y").to_euler()
# rock with snow lying on whatever faces up
def rocky(name, snow_from=.52, light=1):
    M, n, l, B = mat(name); g = n.new("ShaderNodeNewGeometry"); sx = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Normal"], sx.inputs[0]); ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; l.new(tex(n, l, 2.2, 8, .65), ad.inputs[0]); ad.inputs[1].default_value = .75; l.new(sx.outputs[2], ad.inputs[2]); mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = snow_from + .32; mr.inputs[2].default_value = snow_from + .42; l.new(ad.outputs[0], mr.inputs[0])
    rk = ramp(n, [(p, tuple(v * light for v in c)) for p, c in ((.25, (.035, .04, .06)), (.5, (.13, .132, .155)), (.75, (.36, .35, .36)))]); l.new(tex(n, l, 1.9, 13, .74), rk.inputs[0]); ca = n.new("ShaderNodeAttribute"); ca.attribute_name = "cap"; mx = n.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; l.new(mr.outputs[0], mx.inputs[0]); l.new(ca.outputs["Fac"], mx.inputs[1]); l.new(mix(n, l, mx.outputs[0], rk.outputs[0], (.88, .92, .99)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .72
    b2 = n.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 1; b2.inputs["Distance"].default_value = .11; l.new(tex(n, l, 4, 13, .72), b2.inputs["Height"]); l.new(b2.outputs[0], B.inputs["Normal"]); return M
ROCK, CRAG = rocky("rock", light=1.5), rocky("crag", .50, .8)
GOLDM, n, l, B = mat("gold"); B.inputs["Metallic"].default_value = .6; B.inputs["Emission Color"].default_value = (1, .55, .12, 1); B.inputs["Emission Strength"].default_value = .10; B.inputs["Roughness"].default_value = .32; gr = ramp(n, [(.3, (.55, .24, .03)), (.7, (.95, .55, .10))]); l.new(tex(n, l, 3, 6, .6), gr.inputs[0]); l.new(gr.outputs[0], B.inputs["Base Color"]); b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .15; b.inputs["Distance"].default_value = .02; l.new(tex(n, l, 14, 6), b.inputs["Height"]); l.new(b.outputs[0], B.inputs["Normal"])
FONT = bpy.data.fonts.load(os.path.abspath("bebas.ttf"))
def letter(ch, ext, bev, vox=None):
    c = bpy.data.curves.new("c", "FONT"); c.body = ch; c.font = FONT; c.size = 1; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 2; c.resolution_u = 10; o = bpy.data.objects.new("c", c); S.collection.objects.link(o)
    if vox: m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = vox
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); P = np.empty(len(me.vertices) * 3, "f"); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); lo, hi = P.min(0), P.max(0); P = (P - [lo[0], lo[1], 0]) / (hi[1] - lo[1]); return me, P, (hi[0] - lo[0]) / (hi[1] - lo[1])
def putv(me, P): me.vertices.foreach_set("co", np.asarray(P, "f").reshape(-1)); me.update()
TOP = lambda x: np.interp(x, [-4.6, -3.6, -2.7, -1.75, -.9, .1, 1.0, 1.9, 2.8, 3.7, 4.6], [1.65, 1.95, 2.10, 2.60, 2.95, 3.35, 2.95, 2.65, 2.2, 1.95, 1.6])
x = -4.28; GAP = .10; BIG, SMALL, STYLE = os.environ.get("BIG", "BATTLE"), os.environ.get("SMALL", "UPHILL"), os.environ.get("STYLE", "up")
BASE = 1.55 if STYLE == "under" else 0
if STYLE in ("under", "stack"): T0 = TOP; TOP = (lambda x: T0(x) * .72 + .25) if STYLE == "stack" else (lambda x: T0(x) * .80)
if what != "flag":
    LT = [(ch, *letter(ch, .17, .016, .0105)) for ch in BIG if ch != " "]; FAT = {"I": 1.25, "!": 1.25, "L": 1.36, "T": .93}; nat = [r * FAT.get(ch, 1) for ch, _, _, r in LT]; AIR = {"L": (.12, .09), "T": (.03, .03)}; room = sum(sum(AIR.get(c[0], (0, 0))) for c in LT); kw = (8.52 - room - GAP * (len(LT) - 1)) / sum(nat); kw = min(kw, 4.6); x = -(kw * sum(nat) + room + GAP * (len(LT) - 1)) / 2 - .02; WL = [n_ * kw for n_ in nat]
    for i, (ch, me, P, r) in enumerate(LT):
        x += AIR.get(ch, (0, 0))[0]; w = WL[i]; X = P[:, 0] / r * w; Zz = P[:, 1]
        if ch == 'L': Zz = np.interp(Zz, [0, .16, 1], [0, .25, 1]); X = np.interp(X, [0, w * .45, w], [0, w * .38, w]) # a thicker foot and a slimmer back, so it doesn't read as an I
        Y = P[:, 2] * 2.3; gx = x + X; last = i == len(LT) - 1; top = TOP(gx) - (.05 if last else 0)
        jag = .10 * fbm(gx * 1.6, gx * 0 + i, 31, 4); Z = Zz * (top + jag * Zz ** 3)
        # the rock face: big chips off it, little ones too, never enough to hurt the shape of the letter
        q = fbm(gx * 1.1 + Y * .8, Z * 1.1 - Y * .5, 51 + i, 5, True); q2 = fbm(gx * 4 + Y * 3, Z * 4 - Y * 2, 71, 4); n0 = np.empty(len(P) * 3, "f"); putv(me, np.stack([gx, Y, Z], -1)); me.vertices.foreach_get("normal", n0); n0 = n0.reshape(-1, 3); P = np.stack([gx, Y, Z], -1) + n0 * (.045 * q + .018 * q2 - .012)[:, None]; G = np.random.default_rng(90 + i); C = np.c_[G.uniform(x - .1, x + w + .1, 60), G.uniform(-.6, .6, 60), G.uniform(0, 3.5, 60)]; Gd = G.normal(size=(60, 3)) * .22; _, ci = cKDTree(C).query(P + .05 * np.stack([q2, q2, -q2], -1)); P = P + n0 * np.array([.22, 1, .18]) * np.clip(((P - C[ci]) * Gd[ci]).sum(1) + G.uniform(-.03, .02, 60)[ci], -.09, .05)[:, None] # flat faces, as if split off
        lip = .070 + .055 * fbm(gx * 2.6, gx * 0 + 7, 78, 3) + .05 * np.clip(fbm(gx * 7, gx * 0 + 3, 79, 2), 0, 1); cap = np.clip((Zz - 1 + lip) / .012, 0, 1) * (np.abs(Y) < 9); up = np.clip((n0[:, 2] - .35) * 2.5, 0, 1); P = P + n0 * (cap * .055)[:, None]; P[:, 2] += np.maximum(up * .8, cap * .5) * (.10 + .06 * fbm(gx * 3, Y * 3, 77, 3))
        at = me.attributes.new("cap", "FLOAT", "POINT"); at.data.foreach_set("value", np.asarray(cap, "f"))
        if last and STYLE != "under": a = math.radians(-11 if STYLE == "edge" else -6.5); c0 = np.array([x + w / 2, 0, 0]); D = P - c0; P = np.stack([c0[0] + .10 + D[:, 0] * math.cos(a) - D[:, 2] * math.sin(a), D[:, 1], -.02 + D[:, 0] * math.sin(a) + D[:, 2] * math.cos(a) ], -1)
        P[:, 2] += BASE
        putv(me, P); me.materials.append(ROCK); me.shade_smooth(); link(me, ch); x += w + GAP + AIR.get(ch, (0, 0))[1]
    UPK = 1.0 if STYLE not in ('under', 'stack') else .97
    # the mountain behind them
    X, Y = np.meshgrid(np.linspace(-5.6, 5.6, 1500), np.linspace(-.5, 4, 640)); wx, wy = X + .3 * fbm(X * .8, Y * .8, 5, 4), Y + .3 * fbm(X * .8, Y * .8, 6, 4); Z = np.full(X.shape, -.6)
    for px, py, top, sl, k, ph in ((.35, 1.5, 5.05, 1.75, 3, .3), (-1.15, 1.3, 3.05, 1.5, 4, 1), (1.75, 1.35, 3.2, 1.5, 3, 2), (-2.7, 1.0, 2.0, 1.35, 4, .4), (3.1, 1.05, 2.1, 1.35, 3, 1.4), (-4.2, .5, 1.35, 1.3, 4, .8), (4.25, .5, 1.3, 1.3, 4, 2.4), (-4.95, .25, .62, 1.2, 3, .2), (4.95, .25, .66, 1.2, 3, 1.2)):
        dx, dy = wx - px, wy - py; d = np.hypot(dx, dy) + 1e-6; th = np.arctan2(dy, dx); r_ = np.abs(np.sin((th - ph) * k / 2 + .4 * np.sin(d * 1.8 + ph))); Z = np.maximum(Z, top * UPK - sl * d * (.76 + .44 * r_))
    Z = Z + np.clip(Z + .3, 0, .8) * (.30 * (fbm(wx * 1.4, wy * 1.4, 12, 6, True) - .1) + .06 * fbm(X * 6, Y * 6, 15, 4, True)); o = grid("mass", X, Y, Z, {}); o.data.materials.append(CRAG)
    i = np.unravel_index(np.argmax(np.where(abs(X - .35) < .5, Z, -9)), Z.shape); tip = (X[i], Y[i], Z[i])
    open(f"logo-tip-{BIG}{STYLE}.txt", "w").write(repr(tuple(float(v) for v in tip)))
    if STYLE == "up": A_, B_ = np.meshgrid(np.linspace(-2.6, 2.6, 500), np.linspace(-.3, 1.25, 160)); o = grid("wall", A_, .38 + .10 * B_ + .20 * fbm(A_ * 1.6, B_ * 1.6, 23, 6, True), B_, {}); o.data.materials.append(CRAG) # no daylight between the legs of the letters
    ICE, n, l, B = mat("icy"); B.inputs["Base Color"].default_value = (.10, .42, .90, 1); B.inputs["Roughness"].default_value = .10; B.inputs["Transmission Weight"].default_value = .35; B.inputs["Coat Weight"].default_value = 1; B.inputs["Emission Color"].default_value = (.04, .32, .95, 1); B.inputs["Emission Strength"].default_value = .22
    words = SMALL
    def lay(M, H, x0, z0, ang, room, depth=-.15, wob=None, shear=True):
        L = [(ch, *letter(ch, .10, .02)) if ch != " " else (" ", None, None, .22) for ch in words]; sp = .09; nat = sum(r for *_, r in L) * H * .98 + sp * (len(L) - 1); k = min(1.12, room / nat); s_ = 0; H = H * min(1, k ** .5) if k < 1 else H
        for q, (ch, me, P, r) in enumerate(L):
            w = r * H * .98 * k
            if q == 0 and STYLE == 'under': x0 = -(nat * k) / 2
            if ch != " ":
                X, Z, Y = P[:, 0] / r * w, P[:, 1] * H, P[:, 2] * H * 1.6; bx, bz = x0 + s_ * math.cos(ang), z0 + s_ * math.sin(ang)
                if shear: PP = np.stack([bx + X, depth + Y, bz + X * math.tan(ang) + Z], -1)
                else: t = ang + (wob[q % len(wob)] if wob else 0); D0, D1 = X - w / 2, Z; PP = np.stack([bx + w / 2 * math.cos(ang) + D0 * math.cos(t) - D1 * math.sin(t), depth + Y, bz + w / 2 * math.sin(ang) + D0 * math.sin(t) + D1 * math.cos(t)], -1)
                putv(me, PP); me.materials.append(M); link(me, "g")
            s_ += w + sp * k
    if STYLE in ("up", "edge"): lay(GOLDM, .90, -4.36, 2.14, math.atan2(1.86, 3.75), 4.35)
    elif STYLE == "down": lay(ICE, .92, .98, 4.42, math.atan2(-1.78, 3.75), 4.35, -.15, [.05, -.04, .07, -.06, .09, -.10, .13, -.26], False)
    elif STYLE == "under": lay(GOLDM, 1.12, -4.2, .10, 0, 8.4, -.55)
    elif STYLE == "stack":
        # both words cut from the rock: the small one stands on the big one's shoulders
        pass
tip = eval(open(f"logo-tip-{BIG}{STYLE}.txt").read()); tx, ty, tz = tip
if what != "flag": link(cyl(.028, .034, .95, METAL), "pole", (tx, ty, tz + .38))
def flag(k, N): U, V = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 30)); a = 2 * math.pi * (1.2 * U - k / N); y = .10 * U ** .8 * np.sin(a); return grid("flag", tx + .02 + U * .98, ty + y, tz + .84 - (V * .48) * (1 - .82 * U) - .24 * U * .82 + .035 * U * np.sin(a + .8) - .06 * U, {})
s = bpy.data.lights.new("sun", "SUN"); s.angle = .12; so = bpy.data.objects.new("sun", s); S.collection.objects.link(so); so.rotation_euler = Vector((.72, .62, -.60)).to_track_quat("-Z", "Y").to_euler(); s.energy = 4.9; s.color = (1, .95, .88)
s2 = bpy.data.lights.new("rim", "SUN"); so2 = bpy.data.objects.new("rim", s2); S.collection.objects.link(so2); so2.rotation_euler = Vector((-.9, .25, -.35)).to_track_quat("-Z", "Y").to_euler(); s2.energy = 1.6; s2.color = (.42, .60, 1)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.45, .58, .95, 1); b.inputs[1].default_value = .55
S.render.image_settings.color_mode = "RGBA"
if what == "flag":
    for k in range(24): o = flag(k, 24); o.data.materials.append(RED); S.render.filepath = f"{os.path.abspath(out)}-{k:02d}.png"; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
else:
    hold = link(mesh(lambda q: bmesh.ops.create_cube(q, size=1), SNOW), 'cut', (0, 0, -1.02), (0, 0, 0), (30, 30, 2)); hold.is_holdout = True; hold.visible_diffuse = hold.visible_glossy = hold.visible_shadow = False
    if what == "all": o = flag(3, 24); o.data.materials.append(RED)
    S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
