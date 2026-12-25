# The square's name in raised gold on its tile's colour bar (Kevin 2026-12-26: "looks a bit basic with nothing written there").
# Drawn on its own with stage.py's camera, see-through, and laid over the finished picture: python names.py <out folder> <scale%> <samples> "key=Name" ...
from boardkit import *
out, scale, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); S = bpy.context.scene
def leaf(z0, z1):
    m = M("#f7c04a", .2, metal=1); T = m.node_tree; N = T.nodes; g = N.new("ShaderNodeNewGeometry"); x = N.new("ShaderNodeSeparateXYZ"); r = N.new("ShaderNodeMapRange"); c = N.new("ShaderNodeValToRGB"); r.inputs[1].default_value = z0; r.inputs[2].default_value = z1
    E = c.color_ramp.elements; E[0].color = (*lin("#ffbe3c"), 1); E[1].color = (*lin("#fff0b4"), 1); e = E.new(.42); e.color = (*lin("#ffd872"), 1)
    T.links.new(g.outputs["Position"], x.inputs[0]); T.links.new(x.outputs[2], r.inputs[0]); T.links.new(r.outputs[0], c.inputs[0]); B = N["Principled BSDF"]; T.links.new(c.outputs[0], B.inputs["Emission Color"]); B.inputs["Emission Strength"].default_value = .85; return m
root = link(bpy.data.objects.new("root", None)); root.rotation_euler = (0, 0, .2); root.location.z = -.2; dark = M("#0c0503", .9)
light("AREA", (-7, -4, 5), (0, 0, 1.6), 1100, "#ffe6bf", 2.2, 7); light("AREA", (0, -11, 7), (0, 0, 1.6), 260, "#fff4e4", 5); sky([(0, "#a07c50"), (.6, "#1c1814"), (1, "#5a4c40")], 1.1)
for o in S.objects:
    if o.type == "LIGHT": o.visible_camera = False
camera((0, -16, 2.6), (0, 0, 1.9), 50, (.15, 0)); S.render.film_transparent = True
def lines(t):
    w = t.split(" ")
    if len(t) <= 13: return [t]
    return min(([" ".join(w[:i]), " ".join(w[i:])] for i in range(1, len(w))), key=lambda p: max(map(len, p)))
for a in sys.argv[4:]:
    k, name = a.split("="); L = lines(name.upper()); made = []; n = len(L); size = .46 if n == 1 else .345; T = []
    for i, t in enumerate(L):
        z = 3.95+(.0 if n == 1 else (.172 if i == 0 else -.165)); o = txt(t, (0, .79, z), size, leaf(z-size*.38-.2, z+size*.4-.2), "Federo", ex=.02, bev=.009); o.data.space_character = 1.06; T.append(o)
    bpy.context.view_layer.update(); f = min(1, 2.75/max(o.dimensions.x for o in T))
    for o in T:
        o.data.size *= f; d = o.copy(); d.data = o.data.copy(); d.data.materials.clear(); d.data.materials.append(dark); d.data.bevel_depth = .022; d.data.extrude = .001; link(d); d.location = (o.location.x+.008, .806, o.location.z-.014); made += [o, d]
    for o in made: o.parent = root
    render(f"{out}/{k}.png", 1600, 900, scale, spp, .0, pts=None)
    for o in made: bpy.data.objects.remove(o)
