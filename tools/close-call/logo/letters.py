"""letters.py <style> <outdir> [px]: Close Call's logo letters in 3D, one see-through PNG each (Rye, seen a little from below). styles: gold, stripe, red, cream"""
import bpy, sys, math, json
from mathutils import Vector
style, out, px = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 520
lin = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5)) + (1,)
def mat(c, rough=.3, metal=0, coat=.6):
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(c); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; return m
def stripes(a, c):
    m = mat(a, .32); t = m.node_tree; g = t.nodes.new("ShaderNodeTexCoord"); s = t.nodes.new("ShaderNodeSeparateXYZ"); q = t.nodes.new("ShaderNodeMath"); q.operation = "MULTIPLY"; q.inputs[1].default_value = 7.2; f = t.nodes.new("ShaderNodeMath"); f.operation = "FRACT"; k = t.nodes.new("ShaderNodeMath"); k.operation = "GREATER_THAN"; k.inputs[1].default_value = .5; x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.inputs[6].default_value = lin(a); x.inputs[7].default_value = lin(c)
    for u, v in ((g.outputs["Object"], s.inputs[0]), (s.outputs["X"], q.inputs[0]), (q.outputs[0], f.inputs[0]), (f.outputs[0], k.inputs[0]), (k.outputs[0], x.inputs[0]), (x.outputs[2], t.nodes["Principled BSDF"].inputs["Base Color"])): t.links.new(u, v)
    return m
info = {}
for ch in "CLOSEA":
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    face, rim, side = {"gold": lambda: (mat("#ffc02e", .24, .85), mat("#ffe08a", .15, 1), mat("#8c1019", .8, 0, 0)), "stripe": lambda: (stripes("#d3202c", "#fff3dc"), mat("#ffc83c", .18, 1), mat("#8c1019", .8, 0, 0)), "red": lambda: (mat("#d81f2b", .22), mat("#ffc83c", .18, 1), mat("#6a0c14", .8, 0, 0)), "cream": lambda: (mat("#fff1d2", .35), mat("#ffc83c", .18, 1), mat("#a81722", .8, 0, 0))}[style]()
    c = bpy.data.curves.new("t", "FONT"); c.font = bpy.data.fonts.load(str(__import__("pathlib").Path(__file__).resolve().parent / "rye2.ttf")); c.body = ch; c.size = 1; c.extrude = .1; c.bevel_depth = .018; c.bevel_resolution = 3; c.offset = .012; c.align_x = "LEFT"; o = bpy.data.objects.new("t", c); s.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target="MESH"); o = bpy.context.object; me = o.data
    xs = [v.co.x for v in me.vertices]; cx = (min(xs)+max(xs))/2; info[ch] = max(xs)-min(xs)
    for v in me.vertices: v.co.x -= cx; v.co.y -= .36
    me.materials.clear(); [me.materials.append(m) for m in (face, rim, side)]
    for p in me.polygons: z = p.normal.z; p.material_index = 0 if z > .985 else 1 if z > .12 else 2
    o.rotation_euler = (math.radians(-13), 0, 0)
    def light(loc, e, col, size):
        l = bpy.data.lights.new("L", "AREA"); l.energy = e; l.color = lin(col)[:3]; l.size = size; q = bpy.data.objects.new("L", l); s.collection.objects.link(q); q.location = loc; q.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    light((-1.6, 2.6, 4), 84, "#fff4e0", 2.4); light((2.6, .4, 3), 16, "#ffe0c0", 2); light((0, -3, 1.5), 12, "#ffb080", 2.5)
    w = bpy.data.worlds.new("W"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, .9, .8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .5
    k = bpy.data.cameras.new("C"); k.type = "ORTHO"; k.ortho_scale = 1.3; q = bpy.data.objects.new("C", k); s.collection.objects.link(q); s.camera = q; q.location = (0, 0, 6)
    r = s.render; r.engine = "CYCLES"; s.cycles.samples = 32; s.cycles.use_denoising = True; r.film_transparent = True; r.resolution_x = r.resolution_y = px; r.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Khronos PBR Neutral"; r.filepath = f"{out}/{style}-{ch}.png"; bpy.ops.render.render(write_still=True)
json.dump(info, open(f"{out}/widths.json", "w"))
