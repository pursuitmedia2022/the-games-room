# python3 render.py <dir> <scene> <scale%> <samples> [out.png] : renders an exported scene with Blender's Cycles (pip install bpy)
import bpy, sys, json, math, os
from mathutils import Vector
d, name, pct, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); out = sys.argv[5] if len(sys.argv) > 5 else f'{d}/{name}.png'
M = json.load(open(f'{d}/{name}.json')); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{d}/{name}.glb'); S = bpy.context.scene
V = lambda p: Vector((p[0], -p[2], p[1]))
def aim(o, at): o.rotation_euler = (V(at) - o.location).to_track_quat('-Z', 'Y').to_euler()
lin = lambda c: [((v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in bytes.fromhex(c[1:])]
c = M['cam']; cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); S.collection.objects.link(co); co.location = V(c['eye']); aim(co, c['at']); cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(c['fov']); S.camera = co; cd.clip_end = 500
if c.get('blur'): cd.dof.use_dof = True; cd.dof.focus_distance = c.get('focus') or (V(c['at']) - V(c['eye'])).length; cd.dof.aperture_fstop = c['blur']
for l in M['lights']:
    L = bpy.data.lights.new('l', l['type'].upper()); o = bpy.data.objects.new('l', L); S.collection.objects.link(o); o.location = V(l['pos']); L.color = lin(l['color']); L.energy = l['power']
    if l['type'] == 'area': L.shape = 'RECTANGLE'; L.size, L.size_y = l.get('size', [3, 3])
    elif l['type'] == 'sun': L.angle = l.get('soft', .05)
    else: L.shadow_soft_size = l.get('soft', .1)
    if l['type'] == 'spot': L.spot_size = math.radians(l.get('angle', 40)); L.spot_blend = l.get('blend', .5)
    if 'at' in l: aim(o, l['at'])
    o.visible_camera = False
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (*lin(M['world'][0]), 1); bg.inputs[1].default_value = M['world'][1]
if not any(n.type == 'OUTPUT_WORLD' for n in w.node_tree.nodes): o = w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], o.inputs[0])
if M.get('fog'):
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; f = M['fog']; b.location = V(f['pos']); b.scale = (f['size'][0], f['size'][2], f['size'][1]); m = bpy.data.materials.new('fog'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = f['d']; v.inputs['Color'].default_value = (*lin(f.get('color', '#ffffff')), 1); v.inputs['Anisotropy'].default_value = .4; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], o.inputs['Volume']); b.data.materials.append(m)
S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = spp; C.use_adaptive_sampling = True; C.adaptive_threshold = .03; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 6; C.transparent_max_bounces = 12; C.sample_clamp_indirect = 4; C.volume_step_rate = 4
S.render.resolution_x, S.render.resolution_y = M['size']; S.render.resolution_percentage = pct; S.render.film_transparent = bool(M.get('clear')); S.render.threads_mode = 'AUTO'
S.view_settings.view_transform = 'AgX'; S.view_settings.look = M.get('look', 'AgX - Punchy'); S.view_settings.exposure = M.get('exposure', 0)
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA' if M.get('clear') else 'RGB'; S.render.filepath = out; bpy.ops.render.render(write_still=True); print('done', out)
