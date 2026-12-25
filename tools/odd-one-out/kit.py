# Small Blender kit for the One Take story concepts (bpy from pip, Cycles on the CPU). x right, y away, z up.
import bpy, math, random, json, sys
import numpy as np
from mathutils import Vector
R = random.Random(7)
def lin(h):
    h = h.lstrip("#"); h = h if len(h) == 6 else "".join(q*2 for q in h); return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mat(c="#888888", rough=.5, metal=0, emit=0, coat=0, noise=0, nscale=2, bump=0, alpha=1, c2=None, trans=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; col = (*lin(c), 1)
    b.inputs["Base Color"].default_value = col; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Alpha"].default_value = alpha; b.inputs["Transmission Weight"].default_value = trans
    if emit: b.inputs["Emission Color"].default_value = col; b.inputs["Emission Strength"].default_value = emit
    if noise or bump or c2:
        g = nt.nodes.new("ShaderNodeNewGeometry"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = nscale; n.inputs["Detail"].default_value = 6; nt.links.new(g.outputs["Position"], n.inputs["Vector"])
        if noise or c2:
            r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = .35; e[1].position = .65
            e[0].color = (*[x*(1-noise) for x in col[:3]], 1); e[1].color = (*lin(c2), 1) if c2 else col; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"])
        if bump: bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .1; nt.links.new(n.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m
def image(arr, name="i"):
    h, w = arr.shape[:2]; im = bpy.data.images.new(name, w, h); a = np.ones((h, w, 4), np.float32); a[..., :3] = arr; im.pixels.foreach_set(a[::-1].ravel()); im.pack(); return im
def texmat(arr, rough=.6, emit=0, emitarr=None, bump=0, interp="Linear"):
    m = bpy.data.materials.new("t"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = image(arr); t.interpolation = interp; b.inputs["Roughness"].default_value = rough
    nt.links.new(t.outputs[0], b.inputs["Base Color"])
    if emit: e = nt.nodes.new("ShaderNodeTexImage"); e.image = image(emitarr if emitarr is not None else arr); nt.links.new(e.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    if bump: bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .05; nt.links.new(t.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m
def bev(o, w, n=3):
    if w: d = o.modifiers.new("b", "BEVEL"); d.width = w; d.segments = n; d.limit_method = "ANGLE"
    return o
def box(x0, x1, y0, y1, z0, z1, m, b=.03, uv=1.0, rot=None):
    c = ((x0+x1)/2, (y0+y1)/2, (z0+z1)/2); a, d, h = (x1-x0)/2, (y1-y0)/2, (z1-z0)/2
    v = [(sx*a, sy*d, sz*h) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new("b"); me.from_pydata(v, [], f); u = me.uv_layers.new()
    for p in me.polygons:
        n = p.normal
        for li in p.loop_indices: q = me.vertices[me.loops[li].vertex_index].co; u.data[li].uv = ((q.y+d if abs(n.x) > .5 else q.x+a)/uv, (q.y+d if abs(n.z) > .5 else q.z+h)/uv)
    me.materials.append(m); o = link(bpy.data.objects.new("b", me)); o.location = c
    if rot: o.rotation_euler = rot
    return bev(o, b)
def cyl(p, q, r, m, r2=None, n=32, b=0):
    p, q = Vector(p), Vector(q); d = q-p; bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(p+q)/2); o = bpy.context.object; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
    return bev(o, b)
def ball(p, r, m, s=(1, 1, 1), n=32, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n//2, radius=r, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m); o.data.polygons.foreach_set("use_smooth", [True]*len(o.data.polygons))
    if rot: o.rotation_euler = rot
    return o
def torus(p, r, t, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=p, rotation=rot, major_radius=r, minor_radius=t, major_segments=96, minor_segments=20); o = bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set("use_smooth", [True]*len(o.data.polygons)); return o
def rock(p, s, m, seed=0, k=.35, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m); t = bpy.data.textures.new("t", "VORONOI"); t.noise_scale = .9; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.strength = k; d.texture_coords = "GLOBAL"; return o
def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = link(bpy.data.objects.new("e", None))
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = rot; return e
def new(fn, *a, **k):
    """run fn and return the objects it made"""
    s = set(bpy.data.objects); fn(*a, **k); return [o for o in bpy.data.objects if o not in s]
def light(kind, loc, to, energy, color="#ffffff", size=1, sy=None, spot=40, blend=.3):
    l = bpy.data.lights.new("L", kind); l.energy = energy; l.color = lin(color)
    if kind == "AREA": l.shape = "RECTANGLE"; l.size = size; l.size_y = sy or size
    elif kind == "SUN": l.angle = math.radians(size)
    else: l.shadow_soft_size = size
    if kind == "SPOT": l.spot_size = math.radians(spot); l.spot_blend = blend
    o = link(bpy.data.objects.new("L", l)); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def sky(stops, strength=1, lit=None):
    """a painted sky: colours by height, from the horizon (0) up (1)"""
    w = bpy.data.worlds.new("W"); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; b = nt.nodes["Background"]; g = nt.nodes.new("ShaderNodeTexCoord"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, sorted(stops)): q.position = p; q.color = (*lin(c), 1)
    nt.links.new(g.outputs["Generated"], s.inputs[0]); nt.links.new(s.outputs[2], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = strength
def smoke(loc, size, dens=3, c="#ffffff", scale=2.0, seed=0, emit=0, ec="#ff7a20", thr=.45):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc); o = bpy.context.object; o.scale = size; m = bpy.data.materials.new("v"); m.use_nodes = True; nt = m.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"]); v = nt.nodes.new("ShaderNodeVolumePrincipled"); v.inputs["Color"].default_value = (*lin(c), 1); v.inputs["Anisotropy"].default_value = .2
    t = nt.nodes.new("ShaderNodeTexCoord"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 5; mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (seed*3.1, seed*1.7, seed); nt.links.new(t.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs["Vector"])
    L = nt.nodes.new("ShaderNodeVectorMath"); L.operation = "LENGTH"; nt.links.new(t.outputs["Object"], L.inputs[0])
    def M(op, a, b): q = nt.nodes.new("ShaderNodeMath"); q.operation = op; [nt.links.new(x, q.inputs[i]) if hasattr(x, "links") else setattr(q.inputs[i], "default_value", x) for i, x in enumerate((a, b))]; return q.outputs[0]
    d = M("SUBTRACT", M("ADD", n.outputs[0], M("MULTIPLY", M("SUBTRACT", 1, L.outputs["Value"]), .55)), thr+.25); d = M("MULTIPLY", M("MAXIMUM", d, 0), dens*6); nt.links.new(d, v.inputs["Density"])
    if emit: v.inputs["Emission Color"].default_value = (*lin(ec), 1); nt.links.new(M("MULTIPLY", d, emit), v.inputs["Emission Strength"])
    nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"]); o.data.materials.append(m); return o
def camera(loc, to, lens=35, shift=(0, 0), roll=0):
    c = bpy.data.cameras.new("C"); o = link(bpy.data.objects.new("C", c)); bpy.context.scene.camera = o; o.location = loc; q = (Vector(to)-Vector(loc)).to_track_quat("-Z", "Y"); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis("Z", math.radians(roll)); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 2000; return o
def render(out, W, H, scale=100, spp=64, exposure=0, look="AgX - Medium High Contrast", pts=None, view="AgX"):
    s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .07; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.volume_bounces = 1; c.volume_step_rate = 3; c.volume_max_steps = 96; c.transparent_max_bounces = 48
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, scale; s.view_settings.view_transform = view; s.view_settings.look = look; s.view_settings.exposure = exposure; s.render.image_settings.file_format = "PNG"; s.render.filepath = out
    if pts:
        from bpy_extras.object_utils import world_to_camera_view as wc
        bpy.context.view_layer.update(); json.dump({k: [round(wc(s, s.camera, Vector(p)).x, 4), round(1-wc(s, s.camera, Vector(p)).y, 4)] for k, p in pts.items()}, open(out.replace(".png", ".json"), "w"))
    bpy.ops.render.render(write_still=True)
