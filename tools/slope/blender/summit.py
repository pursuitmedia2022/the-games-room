"""The very top, alone, one picture a frame. python summit.py outdir part parts [frames,...]"""
import bpy, bmesh, sys, math, json, os, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
from camera import cam_at, N, LAND, SUN_AZ
out, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); only = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else None; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(3); samples = 8
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .35; S.cycles.max_bounces = 3; S.render.use_persistent_data = True; S.render.threads_mode = "FIXED"; S.render.threads = 2
S.render.resolution_x, S.render.resolution_y = 1280, 720
src = open("land.py").read(); pr = open("props.py").read()
exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("# --- pines")])
a = np.linspace(0, 2 * np.pi, 720); r = np.r_[np.linspace(0, 6, 190), np.linspace(6.05, 26, 130)]; A, R = np.meshgrid(a, r); X, Y = R * np.cos(A), R * np.sin(A); edge = 2.5 + 1.0 * fbm(np.cos(A) * 1.6 + 5, np.sin(A) * 1.6 + 5, 7, 4)
out_ = np.clip(R - edge, 0, None); crag = fbm(X * .55, Y * .55, 21, 6, True); Z = .10 * fbm(X * .9, Y * .9, 5) - .035 * np.minimum(R, 4) ** 2 - out_ * .9 - out_ ** 2 * .05 + np.clip(out_, 0, 1.4) * crag * 1.3
Z = Z + .34 * np.clip(fbm(X * .8 + 9, Y * .8, 33, 4), 0, 1) * np.clip((R - 1.2) / 1, 0, 1); nz = 1 / np.sqrt(1 + np.gradient(Z, axis=0) ** 2 / np.gradient(R, axis=0) ** 2 + (np.gradient(Z, axis=1) / np.maximum(.02, R * (a[1] - a[0]))) ** 2); snow = np.clip((gaussian_filter(nz, 1.5) - .60 + .25 * fbm(X * .9, Y * .9, 91)) * 5, 0, 1); snow[R < 2.6] = 1
o = grid("top", X, Y, Z, {"snow": snow}); M, n, l, B = mat("top"); at_ = n.new("ShaderNodeAttribute"); at_.attribute_name = "snow"; rk = ramp(n, [(.25, (.07, .075, .1)), (.5, (.2, .195, .21)), (.75, (.42, .37, .33))]); l.new(tex(n, l, 1.1, 12, .7, (1, 1, 2.4)), rk.inputs[0]); l.new(mix(n, l, at_.outputs["Fac"], rk.outputs[0], (.86, .9, .97)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .6
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .6; bp.inputs["Distance"].default_value = .12; l.new(tex(n, l, 3, 12, .7), bp.inputs["Height"]); l.new(bp.outputs[0], B.inputs["Normal"]); o.data.materials.append(M)
for i in range(16): t = rng.uniform(0, 6.28); q = rng.uniform(2.2, 3.4); link(ROCKS[i % 4], "rk", (q * cos(t), q * sin(t), -.35 - .1 * q), tuple(rng.uniform(0, 6, 3)), rng.uniform(.12, .5))
pole = link(cyl(.045, .055, 3.0, WOODU, 20), "pole"); knob = link(mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=20, v_segments=12, radius=.09), GOLD, True), "knob"); U, V = np.meshgrid(np.linspace(0, 1, 70), np.linspace(0, 1, 36)); flag = grid("flag", U, V, U * 0, {}); flag.data.materials.append(RED)
ghost = link(mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=48, radius1=.62, radius2=.62, depth=.2), SNOW), "ghost", (0, 0, 0)); ghost.visible_diffuse = ghost.visible_glossy = False; ghost.visible_camera = False
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.sensor_width = 36
s = bpy.data.lights.new("sun", "SUN"); s.angle = .03; so = bpy.data.objects.new("sun", s); S.collection.objects.link(so); w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]
mixv = lambda p, q, k: tuple(np.array(p) * (1 - k) + np.array(q) * k)
S.render.image_settings.color_mode = "RGBA"
for f in only or range(part, N, parts):
    c = cam_at(f); t = f / 30; cam.location = c["pos"]; cam.rotation_euler = Vector(c["fwd"]).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = c["lens"]; k = c["light"]
    el = math.radians(3 + 8 * k); so.rotation_euler = Vector((0, -math.cos(el), -math.sin(el))).to_track_quat("-Z", "Y").to_euler(); s.energy = .15 + 6.4 * k ** 1.5; s.color = (1, .50, .22); bg.inputs[0].default_value = (*mixv((.16, .26, .72), (.46, .47, .85), k), 1); bg.inputs[1].default_value = .75 - .1 * k
    x, y, zz = c["pole"]; pole.location = (x, y, zz + 1.0); knob.location = (x, y, zz + 2.54); u = U; amp = .13 + .1 * u; wv = np.sin(u * 6.2 - t * 8.5 + V * .8) * amp * u + .05 * np.sin(u * 11 - t * 13) * u; d = np.array([-.94, .34]); co = np.stack([x + d[0] * u * 1.7 - d[1] * wv, y + d[1] * u * 1.7 + d[0] * wv, zz + 2.45 - V * 1.02 - .10 * u - .05 * np.sin(u * 5 - t * 7) * u], -1); flag.data.vertices.foreach_set("co", co.reshape(-1).astype("f")); flag.data.update()
    ghost.location = c["hero"]; ghost.rotation_euler = (math.pi / 2, 0, 0)
    S.render.filepath = f"{os.path.abspath(out)}/{f:04d}.png"; bpy.ops.render.render(write_still=True)
