#!/usr/bin/env python3
"""The Island board (Kevin 2026-12-27): the 32 black glass spaces in 3D, blank, ready to lie on the painted island.

  pip install bpy pillow numpy        (Blender as a Python module)
  python3 board.py <wide|tall> <work folder>

Writes ring-<shape>.png (see-through) and quads-<shape>.json (where the four corners of every space land, in picture pixels, and how
far down its colour strip reaches). pack.py then lays the ring on the painting. Names, prices, owners, buildings and players are drawn
by site/js/lib/capisle.js, so nothing here has to change when those do.
"""
import bpy, sys, math, json, mathutils
import numpy as np
from PIL import Image
from bpy_extras.object_utils import world_to_camera_view as W2C

SHAPE, OUT = sys.argv[1], sys.argv[2]
TALL = SHAPE == "tall"
PW, PH = (1080, 1240) if TALL else (1920, 1080)          # the picture, in the board's own units
FIT = (16, 1064, 60, 1180) if TALL else (36, 1884, 107, 861)  # the ring fills this box
ACROSS, DOWN = (9, 7) if TALL else (13, 3)               # spaces along the top and bottom, and up each side
TW, TH, GAP = 1.4, 1.74, .15                             # one space, and the same gap all the way round
DISTRICT = dict(skid="#e0661a", cool="#9db6c4", strip="#d21f34", fin="#14a06c", old="#2f6be0", bill="#e8b545")
STREETS = {1: "skid", 3: "skid", 4: "skid", 6: "cool", 8: "cool", 10: "cool", 12: "strip", 14: "strip", 15: "strip", 17: "fin", 19: "fin",
           20: "fin", 22: "old", 24: "old", 26: "old", 28: "bill", 30: "bill", 31: "bill"}
STRIP = .235                                             # the colour strip, as a share of the tile ("a bit taller")
Z = .2

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.samples = 20; S.cycles.use_denoising = True; S.cycles.max_bounces = 5
S.render.resolution_x = PW * 5 // 4; S.render.resolution_y = PH * 5 // 4; S.view_settings.view_transform = "Standard"
S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"

lin = lambda h: [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return "#%02x%02x%02x" % tuple(round(p * (1 - t) + q * t) for p, q in zip(A, B))
def mat(c, rough=.3, metal=0, emit=0, coat=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; I = m.node_tree.nodes["Principled BSDF"].inputs
    I["Base Color"].default_value = lin(c); I["Roughness"].default_value = rough; I["Metallic"].default_value = metal
    I["Coat Weight"].default_value = coat; I["Coat Roughness"].default_value = .04
    if emit: I["Emission Color"].default_value = lin(c); I["Emission Strength"].default_value = emit
    return m
def ring_pts(cx, cy, w, h, r, z, k=8):
    return [(cx + sx * (w / 2 - r) + r * math.cos((a + j / k) * math.pi / 2), cy + sy * (h / 2 - r) + r * math.sin((a + j / k) * math.pi / 2), z)
            for sx, sy, a in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for j in range(k + 1)]
def add(me, m):
    me.materials.append(m); o = bpy.data.objects.new("o", me); S.collection.objects.link(o); return o
def slab(cx, cy, w, h, r, z0, z1, m, bevel=.02, seg=3):
    v = ring_pts(cx, cy, w, h, r, z0) + ring_pts(cx, cy, w, h, r, z1); n = len(v) // 2; me = bpy.data.meshes.new("s")
    me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    o = add(me, m); q = o.modifiers.new("b", "BEVEL"); q.width = bevel; q.segments = seg; q.limit_method = "ANGLE"
def sheet(cx, cy, w, h, r, z, m):
    v = ring_pts(cx, cy, w, h, r, z); me = bpy.data.meshes.new("f"); me.from_pydata(v, [], [tuple(range(len(v)))]); u = me.uv_layers.new()
    for l in me.loops: p = v[l.vertex_index]; u.data[l.index].uv = ((p[0] - cx) / w + .5, (p[1] - cy) / h + .5)
    return add(me, m)
def picture(a, strength=1, see_through=False):
    im = bpy.data.images.new("i", a.shape[1], a.shape[0], alpha=True, float_buffer=True); im.pixels.foreach_set(a.astype(np.float32).ravel())
    m = bpy.data.materials.new("p"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
    tex = t.nodes.new("ShaderNodeTexImage"); tex.image = im; e = t.nodes.new("ShaderNodeEmission"); e.inputs[1].default_value = strength; o = t.nodes.new("ShaderNodeOutputMaterial"); L(tex.outputs[0], e.inputs[0])
    if see_through:
        p, x = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader"); L(tex.outputs[1], x.inputs[0]); L(p.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0])
    else: L(e.outputs[0], o.inputs[0])
    return m

# ---------- where the spaces lie, clockwise from the top left ----------
px, py = TW + GAP, TH + GAP; X, Y = (ACROSS - 1) / 2, (DOWN + 1) / 2
wave = lambda i: 0 if TALL else -abs(.3 * math.sin(i * 1.05 + .4)) * min(1, min(i, ACROSS - 1 - i) / 2)
bulge = lambda i: 0 if TALL else (.16, .3, .16)[i]
R = [((i - X) * px, Y * py + wave(i)) for i in range(ACROSS)] + [(X * px + bulge(i), (Y - 1 - i) * py) for i in range(DOWN)]
R += [((X - i) * px, -Y * py - wave(i + 1 if i < ACROSS - 1 else i)) for i in range(ACROSS)] + [(-X * px - bulge(i), (i + 1 - Y) * py) for i in range(DOWN)]
assert len(R) == 32

cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); S.collection.objects.link(cam); S.camera = cam
cam.location = (0, -5, 40) if TALL else (0, -11, 27); cam.rotation_euler = (-mathutils.Vector(cam.location)).to_track_quat("-Z", "Y").to_euler(); cd.lens = 30
pt = lambda x, y, z: (lambda q: (q.x * PW, (1 - q.y) * PH))(W2C(S, cam, mathutils.Vector((x, y, z))))
def box():
    bpy.context.view_layer.update(); q = [pt(x + i * TW / 2, y + j * TH / 2, z) for x, y in R for i in (-1, 1) for j in (-1, 1) for z in (0, Z)]
    xs, ys = zip(*q); return min(xs), max(xs), min(ys), max(ys)
a = box(); cd.lens *= min((FIT[1] - FIT[0]) / (a[1] - a[0]), (FIT[3] - FIT[2]) / (a[3] - a[2])); a = box(); big = max(PW, PH)
cd.shift_x = ((a[0] + a[1]) - (FIT[0] + FIT[1])) / 2 / big; cd.shift_y = -((a[2] + a[3]) - (FIT[2] + FIT[3])) / 2 / big; print("ring", [round(v) for v in box()])

def light(loc, e, c, s):
    l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.color = lin(c)[:3]; l.size = s; o = bpy.data.objects.new("l", l); o.location = loc
    o.rotation_euler = (-mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o); o.visible_glossy = False
k = 1.6 if TALL else 1
light((-9, 7, 9), 1300 * k, "#ffe6c0", 5); light((10, 8, 8), 800 * k, "#cfe0ff", 4); light((0, -10, 8), 500 * k, "#fff0d8", 6)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.05, .045, .05, 1)
# soft strips of light only the glass and gold can see
u, v = np.meshgrid(np.linspace(0, 1, 256), np.linspace(0, 1, 256)); d = u * .86 + v * .5; A = np.full((256, 256, 4), .02); A[..., 3] = 1
for c, wd, g in ((.30, .05, .5), (.40, .012, .5), (.72, .06, .45), (.80, .01, .5), (1.05, .06, .4)): A[..., :3] += (np.exp(-np.abs((d - c) / wd) ** 2.4) * g)[..., None] * np.array([1, .95, .86])
ceil = sheet(0, 4 if TALL else 14, 60, 44, .1, 60 if TALL else 30, picture(A, .55)); ceil.visible_camera = ceil.visible_diffuse = ceil.visible_shadow = False
# the diagonal shine painted on every glass face, the same on each
gw, gh = 372, 468; x, y = np.meshgrid(np.arange(gw), np.arange(gh)); an = math.radians(118); dx, dy = math.sin(an), -math.cos(an); L = abs(gw * dx) + abs(gh * dy)
t = ((x - gw / 2) * dx + (y - gh / 2) * dy) / L + .5
al = np.interp(t, [0, .06, .27, .44, .446, .6, .605, .74, 1], [0, 0, .18, .08, 0, 0, .07, 0, 0]); A = np.ones((gh, gw, 4)); A[..., 3] = al; shine = picture(A[::-1], 1, True)

gold, black = mat("#f3c35a", .2, 1, .32), mat("#050506", .07, coat=1)
for i, (x, y) in enumerate(R):
    slab(x, y, TW, TH, .13, 0, Z, gold, .035, 4); slab(x, y, TW - .05, TH - .05, .11, Z - .02, Z + .03, gold)
    W, H, top = TW - .13, TH - .13, Z + .05
    if i in STREETS:
        c = DISTRICT[STREETS[i]]; h = H * STRIP
        slab(x, y + H / 2 - h / 2, W, h - .02, .05, Z, top + .02, mat(c, .2, .25, .32, 1)); slab(x, y - h / 2, W, H - h - .02, .06, Z, top, mat(mix("#030405", c, .24), .08, coat=1), .012)
    else: slab(x, y, W, H, .08, Z, top, black, .012)
    sheet(x, y, TW - .15, TH - .15, .001, Z + .085, shine)
quads = [[[round(c, 1) for c in pt(x + i * TW / 2, y + j * TH / 2, Z + .04)] for i, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))] for x, y in R]
json.dump(dict(w=PW, h=PH, quads=quads), open(f"{OUT}/quads-{SHAPE}.json", "w"))
S.render.filepath = f"{OUT}/ring-{SHAPE}.png"; bpy.ops.render.render(write_still=True)
