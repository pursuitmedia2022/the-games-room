# The yellow trail marker over Uphill Battle's sign, with the question number painted on it (Kevin 2026-12-27: "lets do something with this... a bit different from rest of text").
# usage: python marker.py out.png   (pip install bpy) -> 1000 x 230, see-through; then: cwebp / ffmpeg to site/brand/slope/marker.webp
import sys, bpy, bmesh, numpy as np
from math import pi, sin
out = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = 1000, 230
S.view_settings.view_transform = "Standard"; S.view_settings.exposure = -.75
def mat(name, col, rough):
    M = bpy.data.materials.new(name); M.use_nodes = True; B = M.node_tree.nodes["Principled BSDF"]; B.inputs["Base Color"].default_value = (*col, 1); B.inputs["Roughness"].default_value = rough; return M, M.node_tree.nodes, M.node_tree.links, B
def grain(n, l, scale, stretch, detail=9):
    c = n.new("ShaderNodeTexCoord"); m = n.new("ShaderNodeMapping"); m.inputs["Scale"].default_value = stretch; t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = .66
    l.new(c.outputs["Object"], m.inputs[0]); l.new(m.outputs[0], t.inputs["Vector"]); return t.outputs[0]
def ramp(n, l, src, stops):
    r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1)
    l.new(src, r.inputs[0]); return r.outputs[0]
P, n, l, B = mat("paint", (1, .6, .06), .5) # yellow paint over wood: the grain shows, and it has worn off in thin streaks
g = grain(n, l, 1.5, (.7, 9, 9)); l.new(ramp(n, l, g, [(.27, (.2, .1, .045)), (.33, (.62, .27, .01)), (.5, (.9, .47, .015)), (.75, (1, .6, .03))]), B.inputs["Base Color"])
b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .55; b.inputs["Distance"].default_value = .06; l.new(g, b.inputs["Height"]); l.new(b.outputs[0], B.inputs["Normal"])
SNOW = mat("snow", (.88, .92, .98), .6)[0]; METAL, _, _, Bm = mat("metal", (.45, .46, .5), .3); Bm.inputs["Metallic"].default_value = .9
def add(fn, M, smooth=False, bevel=0):
    b = bmesh.new(); fn(b)
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=3, affect="EDGES", profile=.6)
    me = bpy.data.meshes.new("m"); b.to_mesh(me); b.free(); me.materials.append(M); smooth and me.shade_smooth(); o = bpy.data.objects.new("o", me); S.collection.objects.link(o); return o
W, H, T = 4.55, .74, .55 # half length, half height, how long the point is
def arrow(b):
    f = b.faces.new([b.verts.new((x, -.16, z)) for x, z in ((-W, -H), (W - T, -H), (W, 0), (W - T, H), (-W, H), (-W + .3, 0))]); r = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)], vec=(0, .32, 0)); bmesh.ops.recalc_face_normals(b, faces=b.faces)
add(arrow, P, bevel=.05)
for x in (-W + .66, W - .74):
    o = add(lambda b: bmesh.ops.create_uvsphere(b, u_segments=24, v_segments=14, radius=.105), METAL, True); o.location = (x, -.17, 0); o.scale = (1, .55, 1)
def heap(b): # snow along the top
    rng = np.random.default_rng(5); k = np.linspace(0, 1, 150); ph = rng.uniform(0, 6, 7); wob = sum(np.sin(k * (5 + 6 * i) + ph[i]) / (i + 1.6) for i in range(7)) * .16; h = .2 * (1 + wob) * np.minimum(1, np.minimum(k, 1 - k) * 14) ** .5; drip = .05 + .05 * (np.sin(k * 31 + 1) + np.sin(k * 17)) * np.minimum(1, np.minimum(k, 1 - k) * 14)
    V = [[b.verts.new((-W + .02 + (2 * W - T - .05) * k[i], -np.cos(a) * .21, H - .03 + (sin(a) ** .7 * h[i] if 0 < a < pi else 0) - (max(0, drip[i]) if a == 0 else 0))) for a in np.linspace(0, pi, 14)] for i in range(150)]
    for i in range(149):
        for j in range(13): b.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
add(heap, SNOW, True)
c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(c); S.camera = c; c.data.type = "ORTHO"; c.data.ortho_scale = 9.5; c.location = (0, -10, .75); c.rotation_euler = (pi / 2 - .07, 0, 0)
s = bpy.data.lights.new("s", "SUN"); s.energy = 4.2; s.color = (1, .87, .7); s.angle = .05; o = bpy.data.objects.new("s", s); S.collection.objects.link(o); o.rotation_euler = (.95, -.35, -.3)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.5, .66, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
S.render.filepath = out; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; bpy.ops.render.render(write_still=True)
