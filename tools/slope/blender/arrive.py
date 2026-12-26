"""The intro's scenery: a huge mountain, and the snowy meadow in front of it. python arrive.py mount|meadow out.png width samples"""
import bpy, bmesh, sys, math, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
what, out, width, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rng = np.random.default_rng(8)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .35; S.cycles.max_bounces = 3
S.render.resolution_x, S.render.resolution_y = width, round(width * 9 / 16)
src = open("land.py").read(); pr = open("props.py").read(); exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("sp = proj(step)")])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 29; cam.data.clip_end = 3000; cam.location = (0, 0, 2.6); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.shift_y = (.70 - .5) * 9 / 16 # the horizon sits 70 % down the picture
if what == "mount":
    X, Y = np.meshgrid(np.linspace(-150, 150, 2400), np.linspace(70, 215, 1500)); wx, wy = X + 6 * fbm(X * .03, Y * .03, 5, 4), Y + 6 * fbm(X * .03, Y * .03, 6, 4); Z = np.full(X.shape, -9.)
    # (x, y, top, slope, ridges, turn)
    for px, py, top, sl, k, ph in ((14, 150, 60, 1.02, 3, .1), (-9, 163, 45, .95, 3, 1.1), (39, 158, 40, .9, 4, 2.2), (-42, 168, 36, .85, 4, .2), (72, 172, 34, .85, 3, 1.9), (-82, 178, 33, .8, 4, 2.6), (106, 185, 33, .8, 4, .9), (-122, 188, 32, .8, 3, .4), (3, 122, 21, .75, 4, 1.7), (31, 124, 18, .7, 3, .3), (-30, 130, 15, .7, 4, 2.2), (60, 130, 14, .6, 4, 1.3), (-66, 135, 12, .6, 4, 1.)):
        dx, dy = wx - px, wy - py; d = np.hypot(dx, dy) + 1e-6; th = np.arctan2(dy, dx); r_ = np.abs(np.sin((th - ph) * k / 2 + .4 * np.sin(d * .09 + ph))); Z = np.maximum(Z, top - sl * d * (.72 + .46 * r_) - 3 * np.exp(-d / 5))
    lift = np.clip((Z + 2) / 10, 0, 1); Z = Z + lift * (6.5 * (fbm(wx * .07, wy * .07, 12, 7, True) - .1) + 1.0 * fbm(X * .35, Y * .35, 15, 4, True))
    P = np.stack([X, Y, Z], -1); N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N /= np.linalg.norm(N, axis=-1, keepdims=True); nz = gaussian_filter(N[..., 2], 1.5); snow = np.clip((nz - .40 + .26 * fbm(X * .12, Y * .12, 91) + .10 * (Z - 25) / 30) * 7, 0, 1)
    o = grid("range", X, Y, Z, {"snow": snow}); M, n, l, B = mat("range"); at_ = n.new("ShaderNodeAttribute"); at_.attribute_name = "snow"; rk = ramp(n, [(.25, (.06, .065, .09)), (.5, (.13, .13, .155)), (.78, (.27, .235, .22))]); l.new(tex(n, l, .35, 12, .72, (1, 1, 2.6)), rk.inputs[0]); l.new(mix(n, l, at_.outputs["Fac"], rk.outputs[0], (.86, .9, .97)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .7
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .7; bp.inputs["Distance"].default_value = .7; l.new(tex(n, l, 1.1, 12, .7), bp.inputs["Height"]); l.new(bp.outputs[0], B.inputs["Normal"])
    cd = n.new("ShaderNodeCameraData"); mr2 = n.new("ShaderNodeMapRange"); mr2.inputs[1].default_value = 120; mr2.inputs[2].default_value = 520; mr2.inputs[4].default_value = .8; l.new(cd.outputs["View Distance"], mr2.inputs[0]); e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (.62, .66, .86, 1); e.inputs[1].default_value = .8; m = n.new("ShaderNodeMixShader"); l.new(mr2.outputs[0], m.inputs[0]); l.new(B.outputs[0], m.inputs[1]); l.new(e.outputs[0], m.inputs[2]); l.new(m.outputs[0], n["Material Output"].inputs[0]); o.data.materials.append(M)
    i = np.unravel_index(np.argmax(np.where(np.abs(X - 14) < 12, Z, -99)), Z.shape); tx, ty, tz = X[i], Y[i], Z[i]; F = width * 29 / 36; print("SUMMIT", (width / 2 + tx / ty * F) / width, .70 - (tz - 2.6) / ty * F / (width * 9 / 16))
    link(cyl(.10, .12, 5.4, WOODU), "pole", (tx, ty, tz + 2.2)); fl = grid("flag", *(lambda a, b: (tx - a * 3.6, ty + .4 * np.sin(a * 6) * a, tz + 4.8 - b * 2.2 - .2 * a + .14 * np.sin(a * 6)))(*np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 20))), {}); fl.data.materials.append(RED)
else:
    path = lambda y: -1.2 + 3.4 * np.sin(y * .075 + .5) + .10 * np.clip(y - 30, 0, 80) # the trail winding to the foot of the mountain
    def H(x, y): d = abs(x - path(y)); return .55 * fbm(x * .07, y * .07, 41, 4) + .035 * np.clip(abs(x) - 6, 0, 40) + 1.6 * np.clip((y - 40) / 50, 0, 1) - .16 * np.exp(-(d / 1.3) ** 4) + .05 * fbm(x * .5, y * .5, 44, 4)
    ys = 5 * (100 / 5) ** np.linspace(0, 1, 1300); X, Y = np.meshgrid(np.linspace(-1, 1, 1500), ys); X = X * (Y * .62 + 3); Z = H(X, Y); d = abs(X - path(Y)); worn = np.clip(1.2 - d / 1.25, 0, 1) * np.clip(.75 + 1.6 * fbm(X * 1.1, Y * .7, 47, 5), .0, 1)
    k = np.clip(worn * 2, 0, 1); Z = Z - .07 * k * (fbm(X * 2.2, Y * 2.2, 49, 4, True) > .12)
    o = grid("meadow", X, Y, Z, {"worn": worn}); M, n, l, B = mat("meadow"); at_ = n.new("ShaderNodeAttribute"); at_.attribute_name = "worn"; rr = ramp(n, [(.35, (.30, .22, .16)), (.7, (.62, .54, .47))]); l.new(tex(n, l, 5, 8, .7), rr.inputs[0]); mm = n.new("ShaderNodeMix"); mm.data_type = "RGBA"; l.new(at_.outputs["Fac"], mm.inputs[0]); mm.inputs[6].default_value = (.86, .9, .97, 1); l.new(rr.outputs[0], mm.inputs[7]); l.new(mm.outputs[2], B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .6
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .06; l.new(tex(n, l, 5, 10, .7), bp.inputs["Height"]); l.new(bp.outputs[0], B.inputs["Normal"]); o.data.materials.append(M)
    HH = H; H = lambda x, y: float(HH(np.array([float(x)]), np.array([float(y)]))[0])
    for i in range(520):
        y = 13 + 82 * rng.random() ** .8; side = rng.choice([-1, 1]); gap = 2.6 + .19 * y + (2.6 if side > 0 else 1.6); x = path(y) * .4 + side * (gap + abs(rng.normal(0, .22 * y + 3))); 
        if abs(x) > y * .62 + 2: continue
        h = rng.uniform(2.6, 5.4); link(PINES[rng.integers(5)], "pine", (x, y, H(x, y) - .15), (0, 0, rng.uniform(0, 6)), (h * 1.05, h * 1.05, h))
    for x, y, h in ((-9.6, 15.5, 6.8), (-7.6, 17.5, 5.0), (9.9, 16, 6.2), (8.4, 19, 4.6)): link(PINES[int(h) % 5], "pine", (x, y, H(x, y) - .2), (0, 0, h), (h * 1.05, h * 1.05, h))
    for i in range(46): y = rng.uniform(9, 50); x = path(y) + rng.choice([-1, 1]) * rng.uniform(1.5, 4); q = rng.uniform(.08, .34); link(ROCKS[i % 4], "rk", (x, y, H(x, y)), tuple(rng.uniform(0, 6, 3)), q)
s = bpy.data.lights.new("sun", "SUN"); s.angle = .02; so = bpy.data.objects.new("sun", s); S.collection.objects.link(so); so.rotation_euler = Vector((.80, .42, -.46)).to_track_quat("-Z", "Y").to_euler(); s.energy = 5.2; s.color = (1, .80, .60)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.42, .56, .95, 1); b.inputs[1].default_value = .75
S.render.filepath = out; S.render.image_settings.color_mode = "RGBA"; bpy.ops.render.render(write_still=True)
