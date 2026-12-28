# python render.py texdir outdir px-per-unit samples names... : lays the maps on a real bevelled slab and photographs it (Blender, Cycles)
import bpy, sys, math
from mathutils import Vector
td, od, ppu, spp, *names = sys.argv[1:]
W, H, T = 3.4, 2.2, .2; TILT = math.radians(16)
lin = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5))+(1,)
SIDE = {'lacquer': '#ecb45a', 'pearl': '#ecb45a', 'enamel': '#ecb45a', 'vegas': '#ecb45a'}
def mat(name): m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def area(loc, e, c, sx, sy):
    l = bpy.data.lights.new('L', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = sx, sy, e, lin(c)[:3]
    o = bpy.data.objects.new('L', l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def bead(x, y, r, m, z=0, sq=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale.z = sq; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def ring(i, r, n):
    w, h = W-2*i, H-2*i; q = r*math.pi/2; segs = [w-2*r, q, h-2*r, q]*2; L = sum(segs)
    for k in range(n):
        t = (k+.5)/n*L; j = 0
        while t > segs[j]: t -= segs[j]; j += 1
        x0, x1, y0, y1 = -W/2+i, W/2-i, H/2-i, -H/2+i
        arc = lambda cx, cy, a: (cx+math.cos(a-t/r)*r, cy+math.sin(a-t/r)*r)
        yield [lambda: (x0+r+t, y0), lambda: arc(x1-r, y0-r, math.pi/2), lambda: (x1, y0-r-t), lambda: arc(x1-r, y1+r, 0), lambda: (x1-r-t, y1), lambda: arc(x0+r, y1+r, -math.pi/2), lambda: (x0, y1+r+t), lambda: arc(x0+r, y0-r, math.pi)][j]()
for name in names:
    kind = name.split('-')[0]; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    # the slab: a rounded rectangle, front face at z = 0
    r, pts = .18, []
    for cx, cy, a0 in ((W/2-r, H/2-r, 0), (-W/2+r, H/2-r, 90), (-W/2+r, -H/2+r, 180), (W/2-r, -H/2+r, 270)):
        for k in range(17): a = math.radians(a0+90*k/16); pts.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    n = len(pts); me = bpy.data.meshes.new('slab'); me.from_pydata([(x, y, 0) for x, y in pts]+[(x, y, -T) for x, y in pts], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(k, k+n, (k+1) % n+n, (k+1) % n) for k in range(n)])
    o = bpy.data.objects.new('slab', me); s.collection.objects.link(o)
    b = o.modifiers.new('b', 'BEVEL'); b.width = .045; b.segments = 5; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); b.material = 1
    m, N, L, B = mat('face'); geo = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (1/W, 1/H, 1); L.new(geo.outputs['Object'], mp.inputs[0])
    def tex(sfx, raw=True): t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{td}/{name}-{sfx}.png'); t.extension = 'EXTEND'; t.interpolation = 'Cubic'; L.new(mp.outputs[0], t.inputs[0]); t.image.colorspace_settings.name = 'Non-Color' if raw else 'sRGB'; return t.outputs[0]
    col, g, h = tex('col', False), tex('gold'), tex('h')
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(g, mix.inputs[0]); L.new(col, mix.inputs[6]); mix.inputs[7].default_value = lin('#f4bd62'); L.new(mix.outputs[2], B.inputs['Base Color'])
    # gold is metal; enamel under glass also gets a share of metal so the engraving flashes
    mr = N.new('ShaderNodeMapRange'); L.new(g, mr.inputs[0]); mr.inputs[3].default_value = .55 if kind == 'enamel' else 0; mr.inputs[4].default_value = 1; L.new(mr.outputs[0], B.inputs['Metallic'])
    rr = N.new('ShaderNodeMapRange'); L.new(g, rr.inputs[0]); rr.inputs[3].default_value = .3; rr.inputs[4].default_value = .24; L.new(rr.outputs[0], B.inputs['Roughness'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = .03; L.new(h, bp.inputs['Height']); L.new(bp.outputs[0], B.inputs['Normal'])
    B.inputs['Specular IOR Level'].default_value = .12; B.inputs['Coat Weight'].default_value = 0; B.inputs['Coat Roughness'].default_value = .06
    gm, _, _, G = mat('gold'); G.inputs['Base Color'].default_value = lin(SIDE.get(kind, '#ecb45a')); G.inputs['Metallic'].default_value = 1; G.inputs['Roughness'].default_value = .22
    me.materials.append(m); me.materials.append(gm)
    for f in me.polygons: f.material_index = 0 if f.index == 0 else 1
    if kind == 'vegas':
        bm, _, _, Q = mat('bulb'); Q.inputs['Base Color'].default_value = (.2, .1, .02, 1); Q.inputs['Emission Strength'].default_value = 1.5; lw = bm.node_tree.nodes.new('ShaderNodeLayerWeight'); cr = bm.node_tree.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (1, .93, .7, 1); cr.color_ramp.elements[1].color = (1, .3, .02, 1); cr.color_ramp.elements[1].position = .75; bm.node_tree.links.new(lw.outputs['Facing'], cr.inputs[0]); bm.node_tree.links.new(cr.outputs[0], Q.inputs['Emission Color']); Q.inputs['Roughness'].default_value = .1
        for x, y in ring(.155, .1, 52): bead(x, y, .062, gm, -.03, .7); bead(x, y, .046, bm, .015)
    if kind in ('lacquer', 'calmstep'):
        jm, _, _, J = mat('ruby'); J.inputs['Base Color'].default_value = lin('#c0061f' if name.endswith('top') else '#0c0c10'); J.inputs['Roughness'].default_value = .05; J.inputs['Coat Weight'].default_value = 1
        for x, y in ((0, H/2-.185), (0, -H/2+.185), (W/2-.185, 0), (-W/2+.185, 0)): bead(x, y, .088, gm, -.01, .5); bead(x, y, .064, jm, .03, .6)
    w = bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .93, .82, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    area((-3.2, 3.6, 5), 430, '#fff3dc', 3, 1.4); area((3.8, 1.2, 3.4), 90, '#ffe3b8', .8, 3); area((-1, -4.5, 2.6), 70, '#fff0dd', 4, .7); area((-4.2, 5.2, 6.5), 60, '#ffffff', 1, 4)
    c = bpy.data.cameras.new('C'); co = bpy.data.objects.new('C', c); s.collection.objects.link(co); s.camera = co; c.type = 'ORTHO'; c.ortho_scale = 3.56; co.location = (0, -10*math.sin(TILT), 10*math.cos(TILT)); co.rotation_euler = (TILT, 0, 0); c.shift_y = -.008
    s.render.engine = 'CYCLES'; y = s.cycles; y.samples = int(spp); y.use_adaptive_sampling = True; y.adaptive_threshold = .03; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.max_bounces = 4
    q = s.render; q.film_transparent = True; q.resolution_x, q.resolution_y = int(356*float(ppu)), int(232*float(ppu)); q.image_settings.file_format = 'PNG'; q.image_settings.color_mode = 'RGBA'; q.filepath = f'{od}/{name}.png'; s.view_settings.view_transform = 'Khronos PBR Neutral'
    bpy.ops.render.render(write_still=True)
