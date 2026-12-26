"""cannonos.py <what> <outdir> [px]: things that can be the O of Close Call. what: muzzle (looking down the barrel), ball (iron cannonball), wheel, barrel (from the side). One unit = 1 em / 1.3 of the picture, the same as letters.py"""
import bpy, sys, math
from math import pi, sin, cos
from mathutils import Vector
what, out, px = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 700
lin = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5)) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
def mat(c, rough=.3, metal=0, coat=.6):
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(c); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; return m
RED, GOLD, WHITE, DARK, WOOD = mat("#d81f2b", .25), mat("#ffc02e", .2, .9), mat("#fff3dc", .3), mat("#1a0a0c", .7, 0, 0), mat("#c8202b", .3)
def lathe(prof, m, n=96, rot=(0, 0, 0)):  # prof: [(radius, z)] turned round z
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; o = bpy.data.objects.new("l", me); s.collection.objects.link(o); o.rotation_euler = rot; e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = .7; return o
def torus(R, r, z, m, rot=(0, 0, 0), loc=None): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc or (0, 0, z), rotation=rot, major_segments=96, minor_segments=24); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def ball(p, r, m, sc=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=64, ring_count=32); o = bpy.context.object; o.scale = sc; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
if what == "muzzle":
    lathe([(.30, -.9), (.30, .1), (.315, .15), (.345, .17), (.375, .15), (.39, .1), (.39, -.02), (.40, -.05)], RED); torus(.318, .03, .155, GOLD); torus(.392, .022, .02, GOLD)
    lathe([(.0, -.88), (.30, -.88)], DARK); lathe([(.296, -.9), (.296, .1)], mat("#4a0c12", .6, 0, .1))
    for i in range(14): a = 2*pi*i/14; ball((.354*cos(a), .354*sin(a), .163), .015, WHITE)
if what == "ball":
    ball((0, 0, 0), .37, mat("#4a5060", .42, .55, .25)); o = lathe([(.0, .1), (.1, .1), (.105, .09), (.105, 0), (.13, -.02)], GOLD); o.rotation_euler = (math.radians(-52), 0, math.radians(-30)); d = o.matrix_basis @ Vector((0, 0, 1)); o.location = Vector((.17, .285, .12))
if what == "wheel":
    torus(.335, .05, 0, RED); torus(.385, .016, 0, GOLD); torus(.285, .014, .02, GOLD); ball((0, 0, .06), .085, GOLD, (1, 1, .6)); ball((0, 0, .11), .035, RED, (1, 1, .6))
    for i in range(10):
        a = 2*pi*i/10; bpy.ops.mesh.primitive_cylinder_add(radius=.024, depth=.27, location=(.18*cos(a), .18*sin(a), 0), rotation=(pi/2, 0, a+pi/2), vertices=24); o = bpy.context.object; o.data.materials.append(WHITE); bpy.ops.object.shade_smooth()
        b = a+pi/10; ball((.335*cos(b), .335*sin(b), .05), .018, WHITE)
if what == "barrel":  # points right
    R = (0, pi/2, 0); lathe([(.0, -.42), (.09, -.41), (.16, -.37), (.185, -.3), (.18, -.1), (.155, .3), (.16, .36), (.2, .38), (.205, .5), (.19, .53), (.14, .53)], RED, rot=R)
    for x, r in ((-.24, .186), (.02, .175), (.2, .163), (.37, .19), (.525, .17)): torus(r, .02, 0, GOLD, R, (x, 0, 0))
    ball((-.45, 0, 0), .05, GOLD)
    for i in range(3): ball((-.17 + i*.075, .02, .182), .017, WHITE)
def light(loc, e, col, size):
    l = bpy.data.lights.new("L", "AREA"); l.energy = e; l.color = lin(col)[:3]; l.size = size; q = bpy.data.objects.new("L", l); s.collection.objects.link(q); q.location = loc; q.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
light((-1.6, 2.6, 4), 84, "#fff4e0", 2.4); light((2.6, .4, 3), 16, "#ffe0c0", 2); light((0, -3, 1.5), 12, "#ffb080", 2.5)
w = bpy.data.worlds.new("W"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, .9, .8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .5
k = bpy.data.cameras.new("C"); k.type = "ORTHO"; k.ortho_scale = 1.3; q = bpy.data.objects.new("C", k); s.collection.objects.link(q); s.camera = q; q.location = (0, 0, 6)
r = s.render; r.engine = "CYCLES"; s.cycles.samples = 40; s.cycles.use_denoising = True; r.film_transparent = True; r.resolution_x = r.resolution_y = px; r.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Khronos PBR Neutral"; r.filepath = f"{out}/o-{what}.png"; bpy.ops.render.render(write_still=True)
