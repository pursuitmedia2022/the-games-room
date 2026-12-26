#!/usr/bin/env python3
"""The Welcome to Greedwich letters for the hill, in 3D (Blender).   python3 sign.py <Mr Dafoe .ttf> <work folder>"""
import bpy, sys, math, mathutils
FONT, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.samples = 24; S.cycles.use_denoising = False; S.render.film_transparent = True; S.view_settings.view_transform = "Standard"
S.render.resolution_x, S.render.resolution_y = 1700, 520; S.render.filepath = f"{OUT}/letters.png"; S.render.image_settings.color_mode = "RGBA"
def mat(c, metal, rough, emit=0, glow=None):
    m = bpy.data.materials.new("m"); m.use_nodes = True; I = m.node_tree.nodes["Principled BSDF"].inputs
    I["Base Color"].default_value = (*c, 1); I["Metallic"].default_value = metal; I["Roughness"].default_value = rough; I["Emission Color"].default_value = (*(glow or c), 1); I["Emission Strength"].default_value = emit; return m
def words(depth, bevel, z, m, slim=0):
    c = bpy.data.curves.new("t", "FONT"); c.body = "Welcome to Greedwich"; c.font = bpy.data.fonts.load(FONT); c.extrude = depth; c.bevel_depth = bevel; c.offset = slim; c.align_x = "CENTER"
    o = bpy.data.objects.new("t", c); S.collection.objects.link(o); o.location = (0, 0, z); c.materials.append(m); return o
words(.11, .008, 0, mat((.5, .26, .07), 1, .4)); words(.002, 0, .121, mat((1, .86, .58), 0, .5, .8, (1, .76, .42)), -.006)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.5, .38, .25, 1); b.inputs[1].default_value = .6
for p, e in (((-4, 5, 3), 500), ((5, 3, 4), 250)):
    l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.size = 2; o = bpy.data.objects.new("l", l); o.location = p; o.rotation_euler = (-mathutils.Vector(p)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)
bpy.context.view_layer.update(); wide = max(o.dimensions.x for o in S.objects if o.type == "FONT")
cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = wide * 1.06; o = bpy.data.objects.new("c", cd); S.collection.objects.link(o); S.camera = o
o.location = (0, 3.65, 9); o.rotation_euler = (-math.atan(3.4 / 9), 0, 0); o.rotation_euler.rotate_axis("Z", math.radians(-1.5))  # seen from a little above, a slight upward tilt
bpy.ops.render.render(write_still=True)
