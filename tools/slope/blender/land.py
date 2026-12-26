"""Uphill Battle: the mountain and its trail, built in Blender. python land.py out.png scale samples"""
import bpy, bmesh, sys, math, json, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
out, scale, samples = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.device = "CPU"; S.render.film_transparent = True
S.render.resolution_x, S.render.resolution_y = int(1600 * scale), int(900 * scale); S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .35
S.cycles.max_bounces = 5
# --- camera: 50 px a unit at the foot of the mountain
CAM = np.array([0., -62., 21.]); AIM = np.array([0., 4., 8.6]); LENS = 72.
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = LENS; cam.location = CAM; cam.data.clip_end = 2000
fwd = (AIM - CAM) / np.linalg.norm(AIM - CAM); right = np.cross(fwd, [0, 0, 1]); right /= np.linalg.norm(right); up = np.cross(right, fwd)
cam.rotation_euler = Vector(fwd).to_track_quat("-Z", "Y").to_euler()
F = LENS / 36 * 1600
def ray(u, v): d = fwd + right * ((u - 800) / F) - up * ((v - 450) / F); return d / np.linalg.norm(d)
def proj(p): q = np.asarray(p) - CAM; z = q @ fwd; return np.stack([800 + (q @ right) / z * F, 450 - (q @ up) / z * F], -1)
# --- noise
def lattice(seed): return np.random.default_rng(seed).random((64, 64))
def noise(x, y, seed): return map_coordinates(lattice(seed), [np.mod(y, 64), np.mod(x, 64)], order=3, mode="grid-wrap") * 2 - 1
def fbm(x, y, seed, oct=5, ridged=False):
    a, f, s, w = 1., 1., 0., 0.
    for o in range(oct):
        n = noise(x * f + o * 7.3, y * f + o * 3.1, seed + o); n = 1 - 2 * np.abs(n) if ridged else n; s += a * n; w += a; a *= .5; f *= 2.03
    return s / w
K = 1.25
SKY = [(-300, 700), (0, 676), (150, 668), (330, 690), (520, 668), (610, 590), (690, 462), (800, 420), (900, 330), (985, 222), (1080, 188), (1200, 168), (1290, 132), (1368, 112), (1420, 130), (1490, 214), (1550, 330), (1640, 372), (1800, 450), (2100, 560)] # the skyline, on the screen
def face(u, v): d = ray(u, v); t = (K * CAM[1] - CAM[2]) / (d[2] - K * d[1]); return CAM + d * t
SK = np.array([face(*p) for p in SKY]); Rx, Rz = SK[:, 0], SK[:, 2]
def ridge(x): return np.interp(x, Rx, Rz)
def base(x, y):
    R = ridge(x); yr = R / K; return np.where(y < 0, y * .16, np.where(y < yr, K * y, R - 1.0 * (y - yr)))
def hit(u, v):
    d = ray(u, v); t = np.linspace(45, 110, 6000); p = CAM + d * t[:, None]; below = p[:, 2] < base(p[:, 0], p[:, 1]); i = np.argmax(below); return p[i] if below.any() else None
# --- the trail, drawn on the screen and laid on the mountain
PTS = [(40, 838), (200, 806), (420, 822), (640, 796), (860, 818), (1100, 790), (1330, 790), (1500, 742), (1528, 672), (1400, 634), (1200, 640), (980, 604), (790, 590), (706, 530), (770, 470), (940, 474), (1130, 446), (1320, 452), (1452, 408), (1440, 348), (1300, 324), (1130, 326), (1010, 280), (1050, 226), (1180, 226), (1290, 190), (1366, 140)]
def catmull(P, n=40):
    P = np.array(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [P[-2][None]])
scr = catmull(PTS); W = np.array([hit(*p) for p in scr]); W = np.stack([gaussian_filter(W[:, i], 7, mode="nearest") for i in range(3)], 1)
seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(proj(W), axis=0), axis=1))]
step = np.array([[np.interp(s, seg, W[:, i]) for i in range(3)] for s in np.linspace(seg[-1] * .012, seg[-1], 21)]) # 0 = the start, 20 = the summit
json.dump([[round(float(a), 1) for a in p] for p in proj(step)], open("steps.json", "w"))
# --- the mountain itself
nx, ny = (2600, 2000) if scale >= 1 else (1500, 1000)
gx, gy = np.meshgrid(np.linspace(-26, 27, nx), np.r_[np.linspace(-14, 0, ny // 6, endpoint=False), np.linspace(0, 22, ny - ny // 6)])
z = base(gx, gy); m = np.clip((z - .3) / 3, 0, 1)
wx, wy = gx + 1.2 * fbm(gx * .22, gy * .22, 3), gy + 1.2 * fbm(gx * .22, gy * .22, 13)
rough = 1.3 * fbm(wx * .2, wy * .24, 21, 6, True)
z = z + m * rough * .55 + (1 - m) * .35 * fbm(gx * .3, gy * .4, 41)
tree = cKDTree(W[:, :2]); dist, idx = tree.query(np.stack([gx, gy], -1).reshape(-1, 2)); dist = dist.reshape(gx.shape); idx = idx.reshape(gx.shape); tz = W[idx, 2]
along = seg[idx]; at = lambda k: seg[-1] * (.012 + .988 * k / 20) # how far along, in screen pixels
knife = np.exp(-((along - at(17)) / 75) ** 2); ice = np.exp(-((along - at(13)) / 105) ** 4)
hw = (1.12 + .22 * fbm(gx * .8, gy * .8, 55, 2)) * (1 - .52 * knife); uphill = gy > W[idx, 1]; side = np.clip((dist - hw) / np.where(uphill, .8, .6), 0, 1); side = side * side * (3 - 2 * side)
flat = tz + .05 * fbm(gx * 2.5, gy * 2.5, 61); z = flat * (1 - side) + z * side
trail = np.clip(1.25 - dist / (hw * .74), 0, 1)
# the crack under the rope bridge, running down the mountain
T5 = W[np.argmin(abs(seg - at(5)))]; cw = .95 + .3 * fbm(gy * 1.3, gy * 0 + 4, 71) + .16 * (T5[1] - gy).clip(0, 6); cx = T5[0] + .5 * fbm(gy * .5, gy * 0 + 9, 73) * np.clip(abs(gy - T5[1]) - .3, 0, 2)
crack = np.clip((cw - abs(gx - cx)) / .35, 0, 1) * np.clip((T5[1] + 1.55 - gy) / .5, 0, 1) * np.clip((gy + 13) / 3, 0, 1); z = z - crack * 5.5; trail = trail * (1 - crack)
# spread each column's points evenly along its length, so that the sheer walls between two legs of the trail get their share
Z0, Y0, keep = z.copy(), gy.copy(), dict(dist=dist, trail=trail, crack=crack, hw=hw); gy = gy.copy(); keep = {k: v.copy() for k, v in keep.items()}; src = {k: v.copy() for k, v in keep.items()}
for i in range(nx):
    s_ = np.r_[0, np.cumsum(np.hypot(np.diff(Y0[:, i]), 1.25 * np.diff(Z0[:, i] + 5.5 * crack[:, i])))]; g_ = np.linspace(0, s_[-1], ny); gy[:, i] = np.interp(g_, s_, Y0[:, i]); z[:, i] = np.interp(g_, s_, Z0[:, i])
    for k in keep: keep[k][:, i] = np.interp(g_, s_, src[k][:, i])
gy = gaussian_filter(gy, (0, 3)); z = gaussian_filter(z, (0, 3)); gx = gx + .012 * noise(gx * 3, gy * 3, 5)
dist, trail, crack, hw = (keep[k] for k in ("dist", "trail", "crack", "hw")); idx = tree.query(np.stack([gx, gy], -1).reshape(-1, 2))[1].reshape(gx.shape); uphill = gy > W[idx, 1]; along = seg[idx]; ice = np.exp(-((along - at(13)) / 105) ** 4)
off = abs(z - W[idx, 2]) # how far above or below the trail
# crags: push the cliffs in and out, never the trail
free = np.where(uphill, np.clip((dist - hw * .95) / .3, 0, 1), np.clip((dist - hw * .8) / .7, 0, 1)) * np.clip(z / 1.2 + .15, 0, 1); q = z * 1.0
big = fbm(gx * .33 + 5, q * .26 + gy * .1, 81, 4, True); mid = fbm(gx * .95, q * .6, 85, 6, True); strata = np.abs(((q + .5 * gx * .2 + 1.2 * fbm(gx * .4, q * .3, 87)) / .85) % 1 - .5) * 2
push = free * (1.35 * big + .75 * mid + .32 * strata); free = np.maximum(free, np.clip((off - .12) / .5, 0, 1)) * np.clip(z / 1.2 + .15, 0, 1); near = uphill & (dist < hw + 1.1); wall = .22 * strata + .5 * fbm(gx * .9, q * .75, 95, 6, True) - .1; push = np.where(near, np.clip(1.3 * wall + .5 * big, -.7, .5), push); push = gaussian_filter(push, 1.2); X = gx + free * .5 * fbm(gx * .8 + 30, q * .8, 89, 4); Y = gy - push * .8; z = z + free * .35 * mid
def normals(X, Y, Z):
    P = np.stack([X, Y, Z], -1); a = np.gradient(P, axis=1); b = np.gradient(P, axis=0); N = np.cross(a, b); return N / np.linalg.norm(N, axis=-1, keepdims=True)
nz = normals(X, Y, z)[..., 2]; soft = gaussian_filter(nz, 2.2)
snow = np.clip((soft - .47 + .24 * fbm(gx * .8, q * .8, 91)) * 5, 0, 1); snow = np.where(near, np.clip((soft - .66 + .2 * fbm(gx * 1.2, q * 1.6, 97)) * 6, 0, 1), snow); led = (dist < hw + .25) & (off < .3); snow[led] = np.maximum(snow, .8 + .3 * fbm(gx, gy, 98))[led]; snow[(z < .9) & (crack < .2)] = 1
trail = trail * np.clip(1.6 - off / .25, 0, 1); z = z + snow * .13 * (1 - trail) * (1 - crack)
def grid(name, X, Y, Z, attrs):
    h, w = X.shape; me = bpy.data.meshes.new(name); v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(h * w).reshape(h, w); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel().astype("f")); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype("i")); me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype="i"))
    me.update(calc_edges=True); me.shade_smooth()
    for k, a in attrs.items(): at = me.attributes.new(k, "FLOAT", "POINT"); at.data.foreach_set("value", a.ravel().astype("f"))
    ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob); return ob
land = grid("land", X, Y, z, {"snow": snow, "trail": trail, "ice": ice * np.clip(1.9 - dist / (hw * .7), 0, 1) * np.clip(1.8 - off / .3, 0, 1)})
GT = cKDTree(np.stack([X, Y], -1).reshape(-1, 2))
def ground(x, y): i = GT.query([x, y])[1]; return float(z.ravel()[i]), float(nz.ravel()[i]), float(dist.ravel()[i])
# --- materials
def mat(name):
    M = bpy.data.materials.new(name); M.use_nodes = True; n = M.node_tree.nodes; l = M.node_tree.links; return M, n, l, n["Principled BSDF"]
def ramp(n, stops):
    r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1)
    return r
def mix(n, l, f, a, b):
    m = n.new("ShaderNodeMix"); m.data_type = "RGBA"; l.new(f, m.inputs[0])
    for i, c in ((6, a), (7, b)):
        if isinstance(c, tuple): m.inputs[i].default_value = (*c, 1)
        else: l.new(c, m.inputs[i])
    return m.outputs[2]
def tex(n, l, sc, det=8, rough=.6, stretch=None):
    c = n.new("ShaderNodeTexCoord"); t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = sc; t.inputs["Detail"].default_value = det; t.inputs["Roughness"].default_value = rough
    if stretch: mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; l.new(c.outputs["Object"], mp.inputs[0]); l.new(mp.outputs[0], t.inputs["Vector"])
    else: l.new(c.outputs["Object"], t.inputs["Vector"])
    return t.outputs["Fac"]
M, n, l, B = mat("land")
rock = ramp(n, [(.25, (.07, .075, .1)), (.45, (.2, .195, .21)), (.62, (.36, .32, .29)), (.8, (.55, .48, .42))]); l.new(tex(n, l, .9, 12, .68, (1, 1, 2.6)), rock.inputs[0])
dirt = ramp(n, [(.3, (.2, .125, .075)), (.55, (.36, .235, .14)), (.75, (.52, .37, .24))]); l.new(tex(n, l, 2.2, 9, .7), dirt.inputs[0])
a = n.new("ShaderNodeAttribute"); a.attribute_name = "snow"; tr = n.new("ShaderNodeAttribute"); tr.attribute_name = "trail"
def sharpen(v, sc, lo, hi, amt):
    m = n.new("ShaderNodeMath"); m.operation = "MULTIPLY_ADD"; l.new(tex(n, l, sc, 8, .7), m.inputs[0]); m.inputs[1].default_value = amt; l.new(v, m.inputs[2]); r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi; l.new(m.outputs[0], r.inputs[0]); return r.outputs[0]
sn = sharpen(a.outputs["Fac"], 2.4, .72, .95, .8); td = sharpen(tr.outputs["Fac"], 1.7, .62, .85, .55)
c = mix(n, l, sn, rock.outputs[0], (.86, .9, .97)); c = mix(n, l, td, c, dirt.outputs[0]); ia = n.new("ShaderNodeAttribute"); ia.attribute_name = "ice"; ic = sharpen(ia.outputs["Fac"], 1.5, .6, .8, .5); c = mix(n, l, ic, c, (.30, .62, .86)); l.new(c, B.inputs["Base Color"])
r = n.new("ShaderNodeMapRange"); r.inputs[3].default_value = .85; r.inputs[4].default_value = .55; l.new(sn, r.inputs[0]); r2 = n.new("ShaderNodeMix"); l.new(ic, r2.inputs[0]); l.new(r.outputs[0], r2.inputs[2]); r2.inputs[3].default_value = .08; l.new(r2.outputs[0], B.inputs["Roughness"])
b1 = n.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = .75; b1.inputs["Distance"].default_value = .22; l.new(tex(n, l, 2.6, 13, .72, (1, 1, 1.8)), b1.inputs["Height"]); l.new(b1.outputs[0], B.inputs["Normal"])
land.data.materials.append(M)
exec(open("props.py").read())
# --- light: low sun from the left, blue sky
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 5.2; sun.color = (1, .78, .55); sun.angle = .02; so = bpy.data.objects.new("sun", sun); S.collection.objects.link(so); so.rotation_euler = Vector((.86, .42, -.5)).to_track_quat("-Z", "Y").to_euler()
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.36, .55, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .85
S.render.filepath = out; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"
import time; t0 = time.time(); bpy.ops.render.render(write_still=True); print("render", round(time.time() - t0), "s")
