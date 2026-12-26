#!/usr/bin/env python3
"""The luxury floors on the Island board: one, two and three lit glass towers, then a landmark, with roofs in the owner's colour.

  python3 buildings.py <work folder> <tycoon=#colour,tycoon=#colour,...>      (pip install bpy pillow; 4 tycoons take about 40 s)

Writes site/brand/capitalism/island/b/<tycoon>-<1..4>.webp, each 247 x 420 with the ground at the same height (lib/capisle.js homes()).
"""
import bpy, sys, os, math, random, mathutils
import numpy as np
from PIL import Image
WORK, WHO = sys.argv[1], [p.split("=") for p in sys.argv[2].split(",")]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/capitalism/island/b"); os.makedirs(OUT, exist_ok=True)
N, STEP, PX = len(WHO) * 4, 3, 82.42  # pictures side by side, how far apart, pixels per unit
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.samples = 40; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.film_transparent = True
S.view_settings.view_transform = "Standard"; S.render.image_settings.color_mode = "RGBA"; S.render.resolution_x = round((N * STEP + .4) * PX); S.render.resolution_y = 420
lin = lambda h: [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [1]
mix = lambda a, b, t: "#%02x%02x%02x" % tuple(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (1, 3, 5))
made = {}
def mat(c, rough=.3, metal=0, emit=0, coat=0):
    k = (c, rough, metal, emit, coat)
    if k not in made:
        m = made[k] = bpy.data.materials.new("m"); m.use_nodes = True; I = m.node_tree.nodes["Principled BSDF"].inputs
        I["Base Color"].default_value = lin(c); I["Roughness"].default_value = rough; I["Metallic"].default_value = metal; I["Coat Weight"].default_value = coat
        if emit: I["Emission Color"].default_value = lin(c); I["Emission Strength"].default_value = emit
    return made[k]
def mesh(v, f, m, bevel=0):
    me = bpy.data.meshes.new("m"); me.from_pydata(v, [], f); me.materials.append(m); o = bpy.data.objects.new("o", me); S.collection.objects.link(o); parts.append(o)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
def box(x, y, z, w, d, h, m): mesh([(x + i * w / 2, y + j * d / 2, z + k * h) for k in (0, 1) for j in (-1, 1) for i in (-1, 1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m)
def slab(x, z, w, d, h, r, m):
    p = [(x + sx * (w / 2 - r) + r * math.cos((a + j / 6) * math.pi / 2), sy * (d / 2 - r) + r * math.sin((a + j / 6) * math.pi / 2)) for sx, sy, a in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for j in range(7)]; n = len(p)
    mesh([(a, b, z) for a, b in p] + [(a, b, z + h) for a, b in p], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, .012)
gold, lit, warm, dark = mat("#ffc75e", .16, 1, .12), mat("#ffcf80", .5, 0, .95), mat("#e8963a", .5, 0, .7), mat("#1a1610", .15, coat=1)
def tower(x, w, h, nx, nz, c, seed, z=.08):
    slab(x, z, w, w, h, .06, mat(mix("#070a12", c, .2), .05, .2, coat=1)); R = random.Random(seed)
    for r in range(nz):
        for q in range(nx):
            for side in (0, 1):
                m = R.choice([lit, lit, warm]) if R.random() < .62 else dark; t = ((q + .5) / nx - .5) * w * .86; H = (h - .1) / nz; zz = z + .05 + H * (r + .2)
                box(*((x + w / 2, t, zz, .02, w / nx * .6, H * .6) if side else (x + t, -w / 2, zz, w / nx * .6, .02, H * .6)), m)
    for sx, sy in ((-1, -1), (1, -1), (1, 1)): box(x + sx * w * .4925, sy * w * .4925, z, .035, .035, h, gold)
    slab(x, z + h, w + .05, w + .05, .05, .06, gold); slab(x, z + h + .05, w - .04, w - .04, .07, .06, mat(mix("#000000", c, .92), .35, 0, .42))
for i in range(N):
    ox, c, n, parts = (i - (N - 1) / 2) * STEP, WHO[i // 4][1], i % 4 + 1, []
    slab(ox, 0, (1.1, 1.75, 2.3, 1.9)[n - 1], 1.1 if n < 4 else 1.75, .08, .12, gold)
    if n < 4:
        for k in range(n): tower(ox + (k - (n - 1) / 2) * .72, .6, .8 + .45 * k, 3, 3 + 2 * k, c, k + n)
    else:
        tower(ox, 1.5, .8, 6, 3, c, 1); tower(ox, 1.1, .75, 5, 3, c, 2, 1.0); tower(ox, .7, .6, 3, 3, c, 4, 1.87)
        mesh([(ox + .08 * math.cos(math.pi * k / 5), .08 * math.sin(math.pi * k / 5), 2.59) for k in range(10)] + [(ox, 0, 3.14)], [(k, (k + 1) % 10, 10) for k in range(10)], gold)
    for o in parts: o.data.transform(mathutils.Matrix.Translation((ox, 0, 0)) @ mathutils.Matrix.Rotation(math.radians(-28), 4, "Z") @ mathutils.Matrix.Translation((-ox, 0, 0)))  # turned a little, so a side shows
cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = S.render.resolution_x / PX; cam = bpy.data.objects.new("c", cd); S.collection.objects.link(cam); S.camera = cam
el, t = math.radians(28), mathutils.Vector((0, 0, 1.6)); cam.location = t + mathutils.Vector((0, -math.cos(el) * 30, math.sin(el) * 30)); cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
for a, e, c in (((-1, -1.5, 2), 3.0, "#ffe6c0"), ((1.6, -.8, .9), 1.5, "#cfe0ff")):  # suns, so every picture is lit the same
    l = bpy.data.lights.new("l", "SUN"); l.energy = e; l.color = lin(c)[:3]; l.angle = .3; o = bpy.data.objects.new("l", l); o.rotation_euler = (-mathutils.Vector(a)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)
# soft boxes for the gold to shine with
H, W = 128, 256; A = np.ones((H, W, 4), np.float32); yy, xx = np.mgrid[0:H, 0:W]; g = yy / H
for k, (lo, up) in enumerate(((.12, .75), (.09, .62), (.08, .5))): A[..., k] = lo + up * g
for cx, cy, rx, ry, e in ((40, 80, 14, 30, 3.2), (100, 70, 5, 40, 2.2), (150, 84, 22, 18, 2.6), (215, 76, 8, 34, 2.4)): A[..., :3] += (np.exp(-((xx - cx) / rx) ** 4 - ((yy - cy) / ry) ** 4) * e)[..., None] * np.array([1, .9, .76])
im = bpy.data.images.new("e", W, H, float_buffer=True); im.pixels.foreach_set(A.ravel()); w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
tx = w.node_tree.nodes.new("ShaderNodeTexEnvironment"); tx.image = im; bg = w.node_tree.nodes["Background"]; bg.inputs[1].default_value = .7; w.node_tree.links.new(tx.outputs[0], bg.inputs[0])
S.render.filepath = f"{WORK}/homes-{WHO[0][0]}.png"; bpy.ops.render.render(write_still=True)
sheet = Image.open(S.render.filepath)
for i in range(N):
    x = round(((i - (N - 1) / 2) * STEP) * PX + sheet.width / 2 - 123.5); sheet.crop((x, 0, x + 247, 420)).save(f"{OUT}/{WHO[i // 4][0]}-{i % 4 + 1}.webp", quality=86, method=6)
