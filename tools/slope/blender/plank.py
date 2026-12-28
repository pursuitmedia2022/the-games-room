"""The wooden boards the climbers' comments are on (chat.py's scenes), like the big question sign. python plank.py box|tail out.png"""
import sys, bpy, bmesh, numpy as np
from math import pi, sin
what, out = sys.argv[1], sys.argv[2]; src = open("marker.py").read(); keep = sys.argv; sys.argv = ["marker.py", out]
exec(src[:src.index("P, n, l, B = mat(")]); rng = np.random.default_rng(4)
def wood(name, k): # dark, with a strong grain, as on the sign
    M, n, l, B = mat(name, (.3, .15, .07), .75); g = grain(n, l, 1.3, (.6, 10, 10)); l.new(ramp(n, l, g, [(.28, tuple(k * c for c in (.022, .008, .003))), (.45, tuple(k * c for c in (.10, .040, .014))), (.62, tuple(k * c for c in (.17, .072, .026))), (.8, tuple(k * c for c in (.25, .12, .05)))]), B.inputs["Base Color"])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .7; b.inputs["Distance"].default_value = .07; l.new(g, b.inputs["Height"]); l.new(b.outputs[0], B.inputs["Normal"]); return M
exec(src[src.index("SNOW = mat("):src.index("W, H, T =")]); ICE, _, _, Bi = mat("ice", (.62, .86, .97), .08); Bi.inputs["Transmission Weight"].default_value = .4
def scene(rx, ry, scale, z): # the camera, the light
    S.render.resolution_x, S.render.resolution_y = rx, ry; exec(src[src.index('c = bpy.data.objects.new("cam"'):src.index("S.render.filepath")].replace("ortho_scale = 9.5", f"ortho_scale = {scale}").replace("(0, -10, .75)", f"(0, -10, {z + .7})"))
W, H = 4.0, 1.42
if what == "box":
    for i, (z, dx) in enumerate(((.95, .05), (.0, -.08), (-.95, .10))): o = add(lambda b: bmesh.ops.create_cube(b, size=1, matrix=__import__("mathutils").Matrix.Diagonal((2 * W + (i - 1) * .06, .3, .92, 1))), wood(f"w{i}", (1.0, .85, 1.1)[i]), bevel=.045); o.location = (dx, 0, z); o.rotation_euler = (0, (.004, -.006, .005)[i], 0)
    for x in (-W + .42, W - .42):
        for z in (.95, 0, -.95): o = add(lambda b: bmesh.ops.create_uvsphere(b, u_segments=24, v_segments=14, radius=.085), METAL, True); o.location = (x, -.16, z); o.scale = (1, .55, 1)
    T = 0; W2, W = W, W - .02; H = 1.40; heap_ = src[src.index("def heap(b)"):src.index("c = bpy.data.objects.new(")]; exec(heap_)
    for x in np.r_[rng.uniform(-3.7, 3.7, 16)]:
        L = rng.uniform(.12, .42); o = add(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=12, radius1=.0, radius2=rng.uniform(.035, .06), depth=L), ICE, True); o.location = (x, -.05, -1.40 - L / 2)
    scene(880, 400, 8.8, 0)
else: # the pointer under it: a wooden arrow head
    def tip(b): f = b.faces.new([b.verts.new((x, -.12, z)) for x, z in ((-.62, .9), (.62, .9), (0, -.9))]); r = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)], vec=(0, .24, 0)); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    add(tip, wood("t", .95), bevel=.04); scene(150, 200, 2.0, 0)
S.render.filepath = out; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; bpy.ops.render.render(write_still=True)
