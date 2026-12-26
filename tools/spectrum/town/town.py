# The toy town in Spectrum's winner's film (site/js/lib/spwinfilm.js), in Blender (pip install bpy). The grey town is made from the same pictures by pack.py.
# usage: python3 town.py <street|tower|fountain|hills> <out.png> [size, 1 = 72 pixels a metre] [samples]     The street takes about 5 minutes at full size.
import bpy, math, random, sys
from mathutils import Vector
what, out, size, samples = sys.argv[1], sys.argv[2], float((sys.argv + ["1"])[3] if len(sys.argv) > 3 else 1), int(sys.argv[4]) if len(sys.argv) > 4 else 40
PX = 72 * size; TILT = math.radians(12); random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
PINK, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE, RED = "ff3f9d", "ff8a1f", "ffc21a", "17c07a", "19b5d8", "2f6bff", "8b3dff", "ff4b3e"
RAINBOW = [RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE, PINK]
def rgb(h, k=1.): return tuple(min(1, (int(h[i:i + 2], 16) / 255) ** 2.2 * k) for i in (0, 2, 4)) + (1,)
MATS = {}
def mat(h, k=1., rough=.42, glow=0.):
    key = (h, k, rough, glow)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(str(key)); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(h, k); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = .25
    if glow: b.inputs["Emission Color"].default_value = rgb(h); b.inputs["Emission Strength"].default_value = glow
    MATS[key] = m; return m
def done(o, m, bevel=0, parent=None):
    o.data.materials.append(m)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4; b.limit_method = "ANGLE"
    for p in o.data.polygons: p.use_smooth = bool(bevel) or len(o.data.polygons) > 50
    if bevel: o.modifiers.new("n", "WEIGHTED_NORMAL")
    if parent: o.parent = parent
    return o
def box(x, y, z, w, d, h, m, bevel=.08, parent=None, turn=0): # x = middle, y = its front face, z = its foot
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y + d / 2, z + h / 2), rotation=(0, turn, 0)); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return done(o, m, bevel, parent)
def ball(x, y, z, r, m, parent=None, squash=1.): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=40, ring_count=24); o = bpy.context.object; o.scale.z = squash; return done(o, m, 0, parent)
def tube(x, y, z, r, h, m, parent=None, r2=None, bevel=.05): bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z + h / 2), vertices=48); return done(bpy.context.object, m, bevel, parent)
def gable(x, y, z, w, d, h, m, parent=None): # a pitched roof whose end faces the street
    v = [(-w / 2, 0, 0), (w / 2, 0, 0), (0, 0, h), (-w / 2, d, 0), (w / 2, d, 0), (0, d, h)]; me = bpy.data.meshes.new("g"); me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); o = bpy.data.objects.new("g", me); S.collection.objects.link(o); o.location = (x, y, z); return done(o, m, .12, parent)
CREAM, FRAME = "ffe9a8", "ffffff"
def window(x, y, z, w, h, p, arch=False):
    box(x, y - .1, z - .08, w + .26, .2, h + .16, mat(FRAME), .06, p); box(x, y - .13, z, w, .2, h, mat(CREAM, .92, .25, .12), .04, p)
    box(x, y - .16, z + h * .47, w, .1, .07, mat(FRAME), .02, p); box(x, y - .16, z, .07, .1, h, mat(FRAME), .02, p); box(x, y - .3, z - .2, w + .4, .34, .13, mat(FRAME), .04, p)
def door(x, y, h, p, c):
    box(x, y - .1, 0, 1.25, .2, h + .15, mat(FRAME), .08, p); box(x, y - .15, 0, 1.0, .2, h, mat(c, .75), .08, p); ball(x + .33, y - .2, h * .45, .07, mat(YELLOW), p); box(x, y - .7, -.02, 1.6, .7, .16, mat("d8d8e2"), .05, p)
def house(x, w, h, c, roof, turn, rows, cols, trim=None):
    e = bpy.data.objects.new("h", None); S.collection.objects.link(e); m, dark = mat(c), mat(trim or c, .5 if not trim else 1.)
    box(0, 0, 0, w, 4.2, h, m, .16, e); box(0, -.12, 0, w + .2, 4.4, .45, dark, .08, e)
    dx = w / cols
    for r in range(rows):
        for k in range(cols):
            if r == 0 and k == cols // 2: continue
            window(-w / 2 + dx * (k + .5), 0, .95 + r * (h - .7) / rows, min(1.0, dx * .55), min(1.25, (h - .7) / rows * .56), e)
    door(-w / 2 + dx * (cols // 2 + .5), 0, 1.75, e, c if trim else BLUE)
    if roof == "gable": gable(0, -.35, h - .05, w + .9, 4.9, w * .42, dark, e); box(w * .24, 1.4, h + w * .1, .7, .7, w * .34, m, .06, e); box(w * .24, 1.3, h + w * .42, .9, .9, .2, dark, .05, e)
    elif roof == "dome": box(0, -.15, h, w + .3, 4.5, .35, dark, .1, e); ball(0, 2, h + .3, w * .42, dark, e, .8); ball(0, 2, h + .35 + w * .34, .2, mat(YELLOW), e)
    else:
        box(0, -.2, h, w + .4, 4.6, .4, dark, .12, e)
        if roof == "awning":
            for i in range(8): box(-w / 2 + w / 8 * (i + .5), -1.05, 2.35, w / 8, 1.1, .16, mat(FRAME if i % 2 else (trim or c)), .03, e, 0)
        for i in range(2): tube((i - .5) * w * .4, 2.4, h + .4, .32, .7, mat("d8d8e2"), e)
    e.location = (x, 0, 0); e.rotation_euler.z = math.radians(turn); return e
def tree(x, y, s, c=GREEN): tube(x, y, 0, .16 * s, 1.5 * s, mat("8a4f2a")); ball(x, y, 2.1 * s, .95 * s, mat(c, .9)); ball(x - .5 * s, y - .2, 1.7 * s, .6 * s, mat(c)); ball(x + .55 * s, y - .1, 1.75 * s, .55 * s, mat(c, .8))
def lamp(x, y): tube(x, y, 0, .22, .3, mat("3a3f6b")); tube(x, y, 0, .08, 3.2, mat("3a3f6b")); ball(x, y, 3.4, .34, mat("fff4c4", 1, .3, 1.2)); tube(x, y, 3.65, .3, .2, mat("3a3f6b"), r2=.05)
def car(x, y, c, k=1):
    box(x, y, .32, 2.7, 1.3, .62, mat(c), .24); box(x - .1, y + .12, .85, 1.5, 1.06, .62, mat(c), .26); box(x - .1, y + .06, .95, 1.2, .1, .4, mat("cfeaff", 1, .1), .08)
    for q in (-.8, .8): bpy.ops.mesh.primitive_cylinder_add(radius=.36, depth=.3, location=(x + q, y + .02, .36), rotation=(math.pi / 2, 0, 0)); done(bpy.context.object, mat("2a2a38"), .06); bpy.ops.mesh.primitive_cylinder_add(radius=.17, depth=.34, location=(x + q, y - .0, .36), rotation=(math.pi / 2, 0, 0)); done(bpy.context.object, mat("e8e8f0"), .03)
    ball(x + k * 1.3, y + .2, .66, .14, mat("fff4c4", 1, .3, .8))
WIDE = 76
def street():
    # what the film needs to know: middle of each house and the top of its roof (ROOFS in spwinfilm.js)
    house(5.5, 5, 4.3, PINK, "gable", 5, 2, 3); house(11.3, 4.4, 7.4, ORANGE, "flat", -5, 3, 3); house(17.2, 5.4, 3.9, YELLOW, "gable", 4, 2, 3)
    e = house(25.8, 9.4, 6.6, TEAL, "flat", 0, 1, 1); [bpy.data.objects.remove(c) for c in list(e.children)]; e.name = "wall"; box(0, 0, 0, 9.4, 4.2, 6.6, mat(TEAL), .16, e); box(0, -.12, 0, 9.6, 4.4, .45, mat(TEAL, .5), .08, e); box(0, -.2, 6.6, 9.8, 4.6, .4, mat(TEAL, .5), .12, e); box(0, -.14, 1.15, 8.4, .2, 4.9, mat(FRAME, 1, .6), .08, e) # the wall to throw paint at
    house(33.9, 4.6, 7.9, PURPLE, "dome", 5, 3, 3); house(40, 5.6, 4.4, GREEN, "gable", -4, 2, 3)
    house(59, 5.4, 5.0, RED, "gable", 5, 2, 3); house(65, 4.6, 7.8, BLUE, "awning", -4, 3, 3, ORANGE); house(71.6, 5.6, 4.4, PINK, "gable", 4, 2, 3, PURPLE)
    box(WIDE / 2, -13, -1.5, WIDE + 8, 24, 1.48, mat("5a628c", 1, .7), 0) # the road
    box(WIDE / 2, -2.6, -.4, WIDE + 8, 14, .4, mat("cdd0e2", 1, .6), .06)
    for i in range(24): box(i * 3.4, -7.4, -.03, 1.7, .22, .03, mat("fff4c4"), .01)
    for x, s in ((8.5, .9), (14.3, .75), (30.8, 1.), (43.6, 1.1), (55.2, 1.1), (62.1, .8), (75, .9), (.8, 1.)): tree(x, -.9, s)
    for x in (3, 20.3, 37, 46, 53, 68.3): lamp(x, -2.1)
    car(13.6, -5.0, RED); car(31.5, -5.1, YELLOW, -1); car(67, -5.0, GREEN, -1)
    box(49.5, -1.2, 0, 13, 6, .12, mat("fff0d0", 1, .6), .05)
def tower():
    for i, c in enumerate(RAINBOW):
        w = 6.4 - i * .3; box(3.6, 0, i * 2.9, w, 5, 2.9, mat(c), .14); box(3.6, -.35, i * 2.9 + 2.68, w + .6, 5.6, .32, mat(c, .5), .1)
        for k in range(3): window(3.6 + (k - 1) * w * .3, 0, i * 2.9 + .8, w * .17, 1.3, None)
    top = 8 * 2.9; tube(3.6, 2.4, top, 1.9, .9, mat(YELLOW)); ball(3.6, 2.4, top + .8, 1.75, mat(YELLOW, .9), squash=.9); tube(3.6, 2.4, top + 2.2, .06, 1.0, mat("ffffff"))
def fountain():
    x = 4.5; stone = mat("f4e6d0", 1, .5); wet = mat("7fd8ff", 1, .08)
    tube(x, 0, 0, 4, .9, stone, bevel=.12); tube(x, 0, .9, 4.15, .22, mat(YELLOW), bevel=.08); tube(x, 0, .96, 3.75, .2, wet, bevel=0); tube(x, 0, .9, .4, 1.6, stone); tube(x, 0, 2.4, .7, .4, stone, r2=1.7); tube(x, 0, 2.76, 1.55, .08, wet, bevel=0)
def hills():
    for i in range(16): c = [GREEN, "6fd35a", "2fbf9a", "9be05a"][i % 4]; r = 5 + random.random() * 4; ball(i * 3.4 - 1, 6 + (i * 7 % 5) * 2, -2.2, r, mat(c, .8, .7), squash=.55 + random.random() * .25)
    for i in range(22): tree(random.random() * 50, -.5 - random.random() * 1.5, .5 + random.random() * .5, random.choice([GREEN, "6fd35a", "2fbf9a"]))
    box(25, -6, -3, 60, 16, 3, mat(GREEN, .8, .7), 0)
W, H, FOOT = dict(street=(WIDE, 14.6, -3.3), tower=(7.2, 27.6, -.8), fountain=(9, 5.2, -1.2), hills=(50, 8, -1.2))[what]
globals()[what]()
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3.4; sun.data.angle = .12; sun.data.color = (1, .95, .86); sun.rotation_euler = (math.radians(48), 0, math.radians(-34)); S.collection.objects.link(sun)
S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; bg = S.world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.72, .84, 1, 1); bg.inputs[1].default_value = .85
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = max(W, H); cam.data.clip_end = 400
cam.rotation_euler = (math.pi / 2 - TILT, 0, 0); c = Vector((W / 2, 0, (FOOT + H / 2) / math.cos(TILT))); cam.location = c + Vector((0, -math.cos(TILT), math.sin(TILT))) * 120 # the picture's foot is FOOT metres up from where the fronts of the houses meet the ground
r = S.render; r.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; r.film_transparent = True; r.resolution_x, r.resolution_y = round(W * PX), round(H * PX); r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; S.view_settings.view_transform = "Standard"; r.filepath = out
bpy.ops.render.render(write_still=True)
