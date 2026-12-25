# Renders a whole Hydra (tools/profile-chips/hydras.js): glb.cjs <dir> beast-dragon,... then python3 beast.py <glbdir> <outdir> <scale%> <samples> beast-dragon ...
# python render.py <glbdir> <outdir> <scale%> <samples> names...   one see-through PNG per character (1200x1372 at 100%)
import bpy, sys, math
from mathutils import Vector
CAM, AIM, HALF, RX, RY = (1, -24, 3.0), (.1, 0, 1.75), 4.35, 1700, 1000
gd, od, scale, spp, *names = sys.argv[1:]
lin = lambda h: tuple(int(h[i:i+2], 16)/255 for i in (1, 3, 5))
def light(loc, to, e, c, s):
    l = bpy.data.lights.new("L", "AREA"); l.energy = e; l.color = lin(c); l.size = s; o = bpy.data.objects.new("L", l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
for i, n in enumerate(names):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{gd}/{n}.glb")
    s = bpy.context.scene; w = bpy.data.worlds.new("W"); s.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.75, .85, 1, 1); b.inputs[1].default_value = .5
    light((-7, -14, 11), (0, 0, .6), 2600, "#fff1dc", 4); light((10, -11, 1), (0, 0, .4), 600, "#cfe0ff", 5); light((5, 9, 10), (0, 0, .8), 1900, "#ffe2b0", 3); light((-9, 7, 3), (0, 0, .4), 900, "#ffd0f0", 3)
    c = bpy.data.cameras.new("C"); o = bpy.data.objects.new("C", c); s.collection.objects.link(o); s.camera = o; o.location = CAM; o.rotation_euler = (Vector(AIM)-o.location).to_track_quat("-Z", "Y").to_euler(); c.sensor_fit = "VERTICAL"; c.angle = 2*math.atan(HALF/24)
    s.render.engine = "CYCLES"; y = s.cycles; y.samples = int(spp); y.use_adaptive_sampling = True; y.adaptive_threshold = .05; y.use_denoising = True; y.denoiser = "OPENIMAGEDENOISE"; y.max_bounces = 5; y.diffuse_bounces = 2; y.glossy_bounces = 3; y.transparent_max_bounces = 12
    r = s.render; r.film_transparent = True; r.resolution_x, r.resolution_y, r.resolution_percentage = RX, RY, int(scale); exr = n.endswith(("-ffffff", "-000000")); r.image_settings.file_format = "OPEN_EXR" if exr else "PNG"; r.image_settings.color_mode = "RGBA"; r.filepath = f"{od}/{n}." + ("exr" if exr else "png"); s.view_settings.view_transform = "Khronos PBR Neutral"
    bpy.ops.render.render(write_still=True)
