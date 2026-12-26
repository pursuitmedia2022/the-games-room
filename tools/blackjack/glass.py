# The champagne glass in Blackjack's winner's film (site/js/lib/club21film.js), made in Blender (pip install bpy).
# It is rendered once on black and once on white, so the difference gives how see-through each spot is. filmpack.py cuts it.
# usage: python3 glass.py <out dir> <black|white>
import bpy, math, sys
out, back = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def lathe(name, pts, mat, n=96):
    v, f = [], []
    for r, z in pts: v += [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for i in range(n)]
    for k in range(len(pts)-1): f += [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for i in range(n)]
    m = bpy.data.meshes.new(name); m.from_pydata(v, [], f); m.update(); o = bpy.data.objects.new(name, m); S.collection.objects.link(o); m.materials.append(mat)
    for p in m.polygons: p.use_smooth = True
    return o
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    for a, v in k.items(): b.inputs[a.replace("_", " ")].default_value = v
    return m
glass = mat("glass", Base_Color=(1, 1, 1, 1), Roughness=.02, IOR=1.3, Transmission_Weight=1); gold = mat("gold", Base_Color=(1, .62, .17, 1), Metallic=1, Roughness=.16)
wine = mat("wine", Base_Color=(1, .74, .26, 1), Roughness=.04, IOR=1.12, Transmission_Weight=.86, Emission_Color=(1, .62, .16, 1), Emission_Strength=.16)
bowl = [(.05, 0), (.35, .05), (.72, .2), (.98, .45), (1.1, .74), (1.13, .92)]
def curve(p, n=40):  # the same shape with plenty of points, so it is round
    q = [p[0], *p, p[-1]]; o = []
    for i in range(n+1):
        u = i/n*(len(p)-1); k = min(int(u), len(p)-2); t = u-k; a, b, c, d = q[k:k+4]; o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in (0, 1)))
    return o
bowl = curve(bowl); inner = [(r-.035, z+.03) for r, z in bowl[1:]]
lathe("bowl", bowl + inner[::-1] + [(.001, .06)], glass); lathe("wine", [(.001, .075)] + [(r-.05, z+.045) for r, z in bowl if r > .3 and z < .84] + [(.001, .87)], wine)
lathe("stem", [(.05, 0), (.045, -.2), (.045, -.3), (.07, -.42), (.2, -.49), (.6, -.54), (.61, -.57), (.001, -.57)], gold); lathe("rim", [(1.10+.035*math.cos(a), .93+.035*math.sin(a)) for a in [i*math.pi/6 for i in range(13)]], gold)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs[0].default_value = (.35, .25, .16, 1); bg.inputs[1].default_value = .5
cam_bg = nt.nodes.new("ShaderNodeBackground"); v = 1 if back == "white" else 0; cam_bg.inputs[0].default_value = (v, v, v, 1); lp = nt.nodes.new("ShaderNodeLightPath"); mx = nt.nodes.new("ShaderNodeMixShader"); add = nt.nodes.new("ShaderNodeMath"); add.operation = "MAXIMUM"
nt.links.new(lp.outputs["Is Camera Ray"], add.inputs[0]); nt.links.new(lp.outputs["Is Transmission Ray"], add.inputs[1]); nt.links.new(add.outputs[0], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(cam_bg.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes["World Output"].inputs[0])
def light(loc, e, size, sy, col=(1, .93, .8)):
    d = bpy.data.lights.new("a", "AREA"); d.shape = "RECTANGLE"; d.size = size; d.size_y = sy; d.energy = e; d.color = col; o = bpy.data.objects.new("a", d); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (__import__("mathutils").Vector((0, 0, 0))-o.location).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; o.visible_transmission = False
light((-4, -3, 2.5), 260, .6, 4); light((4.2, -2, 1.5), 170, .5, 4); light((0, -2, 6), 160, 3, 3); light((1.5, 5, 3), 200, 4, 2, (1, .7, .4))
c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = 2.6; o = bpy.data.objects.new("c", c); S.collection.objects.link(o); o.location = (0, -10*math.cos(.2), 10*math.sin(.2)-.08); o.rotation_euler = (math.pi/2-.2, 0, 0); S.camera = o
S.render.engine = "CYCLES"; S.cycles.samples = 48; S.cycles.use_denoising = True; S.cycles.transparent_max_bounces = 12; S.cycles.max_bounces = 10; S.view_settings.view_transform = "Standard"; S.render.resolution_x = S.render.resolution_y = 640
S.render.threads_mode = "FIXED"; S.render.threads = 2; S.render.filepath = f"{out}/glass-{back}.png"; bpy.ops.render.render(write_still=True)
