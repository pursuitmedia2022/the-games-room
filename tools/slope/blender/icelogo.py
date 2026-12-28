"""Uphill Battle's logo (Kevin 2026-12-28: "Logo 2", the ice one of four new looks): letters carved from blue ice, icicles, snow on every ledge, a waving flag.
python icelogo.py all|rock|flag out width samples   (pip install bpy; needs land.py, props.py and bebas.ttf beside it; "flag" draws 24 pictures; then tools/slope/logo_pack.py)"""
import bpy, bmesh, sys, math, os, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
what, out, width, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rng = np.random.default_rng(8)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .55; S.cycles.max_bounces = 3
S.render.resolution_x, S.render.resolution_y = width, width // 2
src = open("land.py").read(); pr = open("props.py").read(); exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("# --- pines")])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.type = "PERSP"; cam.data.lens = 71; cam.location = (0, -26.5, 4.1); cam.rotation_euler = (Vector((0, 0, 2.90)) - cam.location).to_track_quat("-Z", "Y").to_euler(); S.view_settings.view_transform = "Standard"; S.view_settings.look = "None"; S.view_settings.exposure = -.25
# rock with snow lying on whatever faces up
def rocky(name, snow_from=.52, light=1):
    M, n, l, B = mat(name); g = n.new("ShaderNodeNewGeometry"); sx = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Normal"], sx.inputs[0]); ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; l.new(tex(n, l, 2.2, 8, .65), ad.inputs[0]); ad.inputs[1].default_value = .75; l.new(sx.outputs[2], ad.inputs[2]); mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = snow_from + .32; mr.inputs[2].default_value = snow_from + .42; l.new(ad.outputs[0], mr.inputs[0])
    rk = ramp(n, [(p, tuple(v * light for v in c)) for p, c in ((.25, (.035, .04, .06)), (.5, (.13, .132, .155)), (.75, (.36, .35, .36)))]); l.new(tex(n, l, 1.9, 13, .74), rk.inputs[0]); ca = n.new("ShaderNodeAttribute"); ca.attribute_name = "cap"; mx = n.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; l.new(mr.outputs[0], mx.inputs[0]); l.new(ca.outputs["Fac"], mx.inputs[1]); l.new(mix(n, l, mx.outputs[0], rk.outputs[0], (.88, .92, .99)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .72
    b2 = n.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 1; b2.inputs["Distance"].default_value = .11; l.new(tex(n, l, 4, 13, .72), b2.inputs["Height"]); l.new(b2.outputs[0], B.inputs["Normal"]); return M
ROCK, CRAG = rocky("rock", light=1.15), rocky("crag", .50, .8)

FONTS = {}
def glyph(ch, font, ext, bev, vox=None, off=0):
    F_ = FONTS.setdefault(font, bpy.data.fonts.load(font)); c = bpy.data.curves.new("c", "FONT"); c.body = ch; c.font = F_; c.size = 1; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 3; c.resolution_u = 14; c.offset = off; o = bpy.data.objects.new("c", c); S.collection.objects.link(o)
    if vox: m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = vox
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); P = np.empty(len(me.vertices) * 3, "f"); me.vertices.foreach_get("co", P); return me, P.reshape(-1, 3)
def putv(me, P): me.vertices.foreach_set("co", np.asarray(P, "f").reshape(-1)); me.update()
def subdiv(me, cuts):
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.triangulate(b, faces=b.faces[:]); 
    for _ in range(cuts): bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .05], cuts=1)
    b.to_mesh(me); b.free(); P = np.empty(len(me.vertices) * 3, "f"); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
SHARP = [.09]
def word(text, font, H, W, gap, M, warp=lambda X, Y, Z: (X, Y, Z), y=0, deep=.12, bev=.02, snow=0, plate=None, dense=False, rough=0, seed=3, lipz=.16):
    """letters of one word, height H, spread over the width W, bent by warp; snow lies on every ledge; plate = a dark outline behind"""
    raw = [glyph(ch, font, deep, bev) for ch in text]; bare = [glyph(ch, font, deep, 0)[1] for ch in text]; lo = [P[:, 0].min() for P in bare]; ws = [np.ptp(P[:, 0]) for P in bare]; capz = [P[:, 1].min() for P in bare]; hs = [np.ptp(P[:, 1]) for P in bare]
    k = (W - gap * (len(text) - 1)) / sum(ws); q = -W / 2
    for i, (ch, (me, P)) in enumerate(zip(text, raw)):
        def place(P): return q + (P[:, 0] - lo[i]) * k, y + P[:, 2] * 1.4 * H, (P[:, 1] - capz[i]) / hs[i] * H
        if dense: bpy.data.meshes.remove(me); me, P = glyph(ch, font, deep, bev, .012)
        X, Y, Z = place(P)
        if rough:
            putv(me, np.stack([X, Y, Z], -1)); n0 = np.empty(len(P) * 3, "f"); me.vertices.foreach_get("normal", n0); n0 = -n0.reshape(-1, 3); G = np.random.default_rng(90 + i); Q = np.stack([X, Y, Z], -1); C = np.c_[G.uniform(X.min(), X.max(), 46), G.uniform(-.5, .5, 46), G.uniform(0, H, 46)]; Gd = G.normal(size=(46, 3)) * .3; dd, ci = cKDTree(C).query(Q, k=2); pl = lambda c: np.clip(((Q - C[c]) * Gd[c]).sum(1), -.12, .10); wt = .5 + .5 * np.clip((dd[:, 1] - dd[:, 0]) / SHARP[0], 0, 1); Q = Q + n0 * np.array([.4, 1, .4]) * rough * (pl(ci[:, 0]) * wt + pl(ci[:, 1]) * (1 - wt))[:, None]; X, Y, Z = Q.T
        putv(me, np.stack(warp(X, Y, Z), -1)); me.materials.clear(); me.materials.append(M); me.shade_smooth() if dense else me.shade_auto_smooth(angle=.6) if hasattr(me, "shade_auto_smooth") else None; link(me, "w")
        if plate:
            m2, P2 = glyph(ch, font, deep * 1.0, bev, None, plate[1] / k); X, Y, Z = place(P2); putv(m2, np.stack(warp(X, Y + plate[2], Z), -1)); m2.materials.clear(); m2.materials.append(plate[0]); link(m2, "p")
        if snow:
            m3, P3 = glyph(ch, font, deep, bev, .013); X, Y, Z = place(P3); n0 = np.empty(len(P3) * 3, "f"); putv(m3, np.stack([X, Y, Z], -1)); m3.vertices.foreach_get("normal", n0); n0 = -n0.reshape(-1, 3)
            bs = .03; ix = ((X - X.min()) / bs).astype(int); iz = (Z / bs).astype(int).clip(0); G = np.zeros((ix.max() + 1, iz.max() + 2), bool); G[ix, iz] = True
            from scipy.ndimage import binary_closing; G = binary_closing(np.pad(G, 3), iterations=2)[3:-3, 3:-3]; D = np.zeros(G.shape)
            for jz in range(G.shape[1] - 2, -1, -1): D[:, jz] = np.where(G[:, jz], D[:, jz + 1] + bs, 0)
            D = gaussian_filter(D, .7); d = D[ix, iz]; top = np.where(Z > H * .8, 1, .55); gx = X + i * 3.1
            lip = snow * top * (lipz * 1.0 + .10 * fbm(gx * 1.7, gx * 0 + seed, 78, 3) + .16 * np.clip(fbm(gx * 4.2, gx * 0 + 3, 79, 2), 0, 1)); f = np.clip((lip - d) / np.maximum(.09, lip), -1, 1); keep = (f > -.12) & ((Z > H * .74) | ((np.abs(n0[:, 0]) < .55) & (ch != 'A')))
            puff = .10 * snow * np.sqrt(np.clip(f, 0, 1)) - .03 * (f <= 0); Q = np.stack([X, Y, Z], -1) + n0 * puff[:, None]; Q[:, 2] += np.clip(n0[:, 2], 0, 1) * puff * (.9 + .8 * fbm(gx * 2.5, Y * 3, 77, 3)); putv(m3, np.stack(warp(*Q.T), -1))
            b = bmesh.new(); b.from_mesh(m3); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[j] for j in np.flatnonzero(~keep)], context="VERTS"); b.to_mesh(m3); b.free(); m3.materials.clear(); m3.materials.append(SNOWY); m3.shade_smooth(); link(m3, "snow")
        q += ws[i] * k + gap
def paint(name, grad, side=None, rough=.35, coat=.6, metal=0, glow=0, mottle=0, bump=0, bs=8):
    """a colour that runs from the bottom to the top (z, colour), with darker sides"""
    M, n, l, B = mat(name); g = n.new("ShaderNodeNewGeometry"); sp = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Position"], sp.inputs[0]); z0, z1 = grad[0][0], grad[-1][0]; mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = z0; mr.inputs[2].default_value = z1 + 1e-4
    if mottle: ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; l.new(tex(n, l, bs / 4, 6, .6), ad.inputs[0]); ad.inputs[1].default_value = mottle; l.new(sp.outputs[2], ad.inputs[2]); l.new(ad.outputs[0], mr.inputs[0])
    else: l.new(sp.outputs[2], mr.inputs[0])
    rr = ramp(n, [((z - z0) / (z1 - z0 + 1e-4), c) for z, c in grad]); l.new(mr.outputs[0], rr.inputs[0]); colr = rr.outputs[0]
    if side: nn = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["True Normal"], nn.inputs[0]); m2 = n.new("ShaderNodeMapRange"); m2.inputs[1].default_value = -.55; m2.inputs[2].default_value = -.35; l.new(nn.outputs[1], m2.inputs[0]); colr = mix(n, l, m2.outputs[0], colr, side)
    l.new(colr, B.inputs["Base Color"]); B.inputs["Roughness"].default_value = rough; B.inputs["Coat Weight"].default_value = coat; B.inputs["Coat Roughness"].default_value = .08; B.inputs["Metallic"].default_value = metal
    if glow: l.new(colr, B.inputs["Emission Color"]); B.inputs["Emission Strength"].default_value = glow
    if bump: b2 = n.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = .7; b2.inputs["Distance"].default_value = bump; l.new(tex(n, l, bs, 8, .6), b2.inputs["Height"]); l.new(b2.outputs[0], B.inputs["Normal"])
    return M
SNOWY = paint("snowy", [(0, (.90, .94, 1)), (6, (.95, .97, 1))], None, .6, 0, 0, .06, 0, .03, 9)
SHEET = paint("sheet", [(0, (.62, .012, .015)), (6, (.70, .016, .016))], None, .5, .2, 0, .05)
def slab(pts, y0, y1, M, bev=.04, smooth=True):
    c = bpy.data.curves.new("s", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = abs(y1 - y0) / 2; c.bevel_depth = bev; c.bevel_resolution = 3; sp = c.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for a, p in zip(sp.points, pts): a.co = (p[0], p[1], 0, 1)
    c.materials.append(M); o = bpy.data.objects.new("s", c); S.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, (y0 + y1) / 2, 0); return o
def flagpole(x, y, z0, z1, f=1.35, r=.036):
    global tx, ty, tz, FL; tx, ty, tz, FL = x, y, z1 - .87, f
    if what != "flag": link(cyl(r, r * 1.1, z1 - z0, METAL), "pole", (x, y, (z0 + z1) / 2)); link(mesh(lambda q: bmesh.ops.create_uvsphere(q, u_segments=20, v_segments=12, radius=r * 1.9), GOLD, True), "ball", (x, y, z1 + .03))
def flag(k, N): U, V = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 30)); a = 2 * math.pi * (1.2 * U - k / N); y = .12 * U ** .8 * np.sin(a); f = FL; return grid("flag", tx + .03 + U * f, ty + y, tz + .84 - f * ((V * .48) * (1 - .82 * U) + .20 * U * .82 - .05 * U * np.sin(a + .8)), {})
BB = os.path.abspath("bebas.ttf")
# letters carved from glowing ice, icicles under them, snow on every ledge
if what != "flag":
    def ice(name, lo, mid, hi, z0, z1): return paint(name, [(z0, lo), ((z0 + z1) / 2, mid), (z1, hi)], tuple(v * .45 for v in mid), .12, 1, 0, .16, .5, .02, 5)
    I1 = ice("i1", (.01, .16, .62), (.05, .48, .92), (.45, .85, 1), .55, 3.0); I2 = ice("i2", (.02, .30, .75), (.12, .62, .95), (.65, .93, 1), 3.2, 4.6)
    dome = lambda z0, a: (lambda X, Y, Z: (X, Y, z0 + Z + a * np.cos(X / 4.6 * np.pi / 2)))
    SHARP[0] = .075
    word("BATTLE", BB, 2.3, 8.3, .20, I1, lambda X, Y, Z: (X, Y, .55 + Z * (1 + .16 * np.cos(X / 4.6 * np.pi / 2))), 0, .16, .008, snow=1, dense=True, rough=1.15)
    word("UPHILL", BB, 1.2, 5.0, .15, I2, dome(3.0, .42), -.1, .16, .008, snow=.62, dense=True, rough=.6)
    g = np.random.default_rng(4); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); IC = paint("ic", [(-.3, (.25, .70, 1)), (.7, (.04, .40, .90))], None, .1, 1, 0, .15); todo = []
    for x in np.arange(-4.2, 4.25, .115):
        x = x + g.uniform(-.04, .04); y = g.uniform(-.28, .05); hit, loc, *_ = S.ray_cast(dg, (x, y, -2), (0, 0, 1)); L = g.uniform(.14, .72) * g.choice([1, .55, .4])
        if hit and loc[2] < 1.0: todo.append((x, y, loc[2] + .05 - L / 2, L))
    for x, y, z, L in todo:
        def f(b): bmesh.ops.create_cone(b, cap_ends=True, segments=12, radius1=.004, radius2=.045 + .07 * L, depth=L)
        link(mesh(f, IC, True), "ic", (x, y, z))
flagpole(0, .3, 4.2, 5.9, 1.2)

FL = globals().get("FL", 1)
s = bpy.data.lights.new("sun", "SUN"); s.angle = .12; so = bpy.data.objects.new("sun", s); S.collection.objects.link(so); so.rotation_euler = Vector((.72, .62, -.60)).to_track_quat("-Z", "Y").to_euler(); s.energy = 4.9; s.color = (1, .95, .88)
s2 = bpy.data.lights.new("rim", "SUN"); so2 = bpy.data.objects.new("rim", s2); S.collection.objects.link(so2); so2.rotation_euler = Vector((-.9, .25, -.35)).to_track_quat("-Z", "Y").to_euler(); s2.energy = 1.6; s2.color = (.42, .60, 1)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.45, .58, .95, 1); b.inputs[1].default_value = .55
S.render.image_settings.color_mode = "RGBA"
S.render.image_settings.color_mode = "RGBA"
if what == "flag":
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); a, b_ = wv(S, cam, Vector((tx - .1, ty, tz + .1))), wv(S, cam, Vector((tx + 1.6, ty, tz + 1.1))); R = S.render; R.use_border = True; R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = a.x, b_.x, a.y, min(1, b_.y)
if what == "flag":
    for k in range(24): o = flag(k, 24); o.data.materials.append(SHEET); S.render.filepath = f"{os.path.abspath(out)}-{k:02d}.png"; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
else:
    if what == "all" and tx is not None: o = flag(3, 24); o.data.materials.append(SHEET)
    S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
