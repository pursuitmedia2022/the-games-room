# The logo carved into Greek marble: python3 carve.py <caesar.ttf> <out.png> <slab|tablet|temple|ranks> [samples] [none|gold|blue|red]
# ranks = the leaderboard's temple front, seen from straight above so that its rows can be cut apart (ranks.py): roof 0 to 310, eight rows of 96, steps from 1078 to 1170
# The lettering is cut like a chisel does it, in a V: the further from a letter's edge, the deeper. Every point of the stone is a height, then Blender lights it.
import bpy, sys, math, numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
FONT, OUT, KIND, SPP, PAINT = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 48, sys.argv[5] if len(sys.argv) > 5 else "none"
W, H = 1600, 1170 if KIND == "ranks" else 1040; rng = np.random.default_rng({"slab": 5, "tablet": 8, "temple": 12, "ranks": 21}[KIND])
def noise(s, n=4):
    a = np.zeros((H, W), np.float32)
    for k in range(n): q = max(1.2, s / 2 ** k); g = rng.standard_normal((int(H / q) + 4, int(W / q) + 4)).astype(np.float32); a += nd.zoom(g, (H / (g.shape[0] - 3), W / (g.shape[1] - 3)), order=3)[:H, :W] / 2 ** k
    return a / 1.4
def word(m, t, cx, base, w, h):
    f = ImageFont.truetype(FONT, 600); b = f.getbbox(t); i = Image.new("L", (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(i).text((-b[0], -b[1]), t, font=f, fill=255)
    m.paste(255, (round(cx - w / 2), round(base - h)), i.resize((w, h), Image.LANCZOS))
def poly(p): i = Image.new("L", (W, H)); ImageDraw.Draw(i).polygon(p, fill=255); return np.asarray(i) > 127
L = Image.new("L", (W, H)); extra = np.zeros((H, W), bool)
if KIND == "slab":
    word(L, "SUM OF", 790, 486, 830, 262); word(L, "THE GODS", 800, 862, 1180, 322)
    S = poly([(150, 170), (420, 120), (700, 138), (980, 96), (1330, 130), (1440, 230), (1470, 470), (1510, 640), (1470, 930), (1180, 960), (900, 940), (560, 975), (170, 945), (105, 760), (128, 480)]); rough, chip = 13, 1.0
elif KIND == "tablet":
    word(L, "SUM OF", 800, 488, 760, 236); word(L, "THE GODS", 800, 822, 1090, 288)
    S = poly([(110, 100), (1490, 100), (1490, 960), (110, 960)]); rough, chip = 3, .55
    d = ImageDraw.Draw(K := Image.new("L", (W, H))); u = 64
    for y in (142, 854):
        for x in range(162, 1440 - u // 2, u): # the Greek key, top and bottom
            q = 8; X = x; d.line([(X, y + 62), (X, y), (X + 52, y), (X + 52, y + 44), (X + 24, y + 44), (X + 24, y + 24)], fill=255, width=q); d.line([(X, y + 62), (X + 64, y + 62)] if x + u < 1440 - u // 2 else [(X, y + 62), (X + 52, y + 62)], fill=255, width=q)
    extra = np.asarray(K) > 127
    S = S & True
elif KIND == "ranks":
    word(L, "LEADERBOARD", 800, 298, 700, 76); d = ImageDraw.Draw(L); d.polygon([(800 + x * 38, 112 - y * 42) for x, y in ((.1, 1), (-.5, -.12), (-.08, -.12), (-.28, -1), (.52, .2), (.1, .2), (.42, 1))], fill=255)
    S = poly([(800, 12), (1590, 172), (1590, 216), (1548, 216), (1548, 1084), (1572, 1084), (1572, 1124), (1594, 1124), (1594, 1160), (6, 1160), (6, 1124), (28, 1124), (28, 1084), (52, 1084), (52, 216), (10, 216), (10, 172)]); rough, chip = 2, .4
    d = ImageDraw.Draw(K := Image.new("L", (W, H))); [d.line([(176, 310 + 96 * i), (1424, 310 + 96 * i)], fill=255, width=7) for i in range(9)]; extra = np.asarray(K) > 127
else:
    word(L, "SUM OF", 800, 520, 610, 216); word(L, "THE GODS", 800, 858, 1150, 290)
    S = poly([(800, 40), (1540, 470), (1540, 560), (1480, 560), (1480, 960), (120, 960), (120, 560), (60, 560), (60, 470)]); rough, chip = 3, .6
# broken edges
wob = noise(150, 3) * rough + noise(34, 2) * rough * .16
inside = nd.distance_transform_edt(S) - nd.distance_transform_edt(~S) + wob
bites = noise(130, 3); inside -= np.clip(bites - 1.25, 0, 1) * 60 * chip * np.exp(-np.clip(inside, 0, None) / 40)
S = nd.gaussian_filter(inside, 1.2) > 0; lab, n = nd.label(S); S = lab == 1 + np.argmax(nd.sum(S, lab, range(1, n + 1)))
E = nd.distance_transform_edt(S)
text = np.asarray(L).astype(np.float32) / 255; T = nd.distance_transform_edt(text > .5); Kd = np.minimum(nd.distance_transform_edt(extra), 5)
z = np.zeros((H, W), np.float32)
bev = (38 + noise(60, 3) * 13).clip(8, 70) if KIND == "slab" else 15; z -= np.clip(bev - E, 0, bev) * (1.0 if KIND == "slab" else .8)              # worn edges
z += noise(150, 3) * (3.2 if KIND == "slab" else 1.2) + noise(5, 2) * .13                                                   # hand finished
pits = noise(11, 2); z -= np.clip(pits - 1.9, 0, 1) * 7 * chip
if KIND == "temple": # a raised frame round the roof, and a ledge under it
    Y, X = np.mgrid[0:H, 0:W]; roof = 40 + np.abs(X - 800) * 430 / 740; r = (Y - roof) * .865
    z += np.where((Y < 560) & (r < 40), 26, 0) + np.where((Y >= 520) & (Y < 560) & ((X < 420) | (X > 1180)), 26, 0); z = nd.gaussian_filter(z, 1.5)
if KIND == "ranks": # a raised roof and ledge, a fluted column either side, and two steps
    Y, X = np.mgrid[0:H, 0:W]; r = (Y - 12 - np.abs(X - 800) * 160 / 790) * .98
    up = np.where((Y < 172) & (r < 24), 24, 0) + np.where((Y >= 168) & (Y < 200), 24, 0) + np.where((Y >= 1084) & (Y < 1124), 16, 0) + np.where(Y >= 1124, 32, 0)
    c = np.minimum(np.abs(X - 110), np.abs(X - 1490)); shaft = (Y > 240) & (Y < 1052) & (c < 44); up = up + np.where(shaft, 6 + np.sqrt(np.clip(44 ** 2 - c ** 2, 0, None)) * .55 - np.abs(np.cos(np.arcsin(np.clip(c / 44, 0, 1)) * 5)) ** .6 * 6, 0) + np.where(((Y > 212) & (Y <= 240) | (Y >= 1052) & (Y < 1084)) & (c < 54), 34, 0)
    z += nd.gaussian_filter(up, 1.4)
tw = nd.gaussian_filter(T + noise(7, 2) * .5 * (T > 1), .8); z -= tw * 1.5; z -= nd.gaussian_filter(Kd, .8) * 1.9
z -= np.clip(noise(26, 2) - 1.5, 0, 1) * 9 * chip * np.exp(-nd.distance_transform_edt(text < .5) / 5) * (text < .5)                 # little chips along the letters
THICK = 150; z = np.where(S, z, -THICK); u = 1 / 100
ok = nd.binary_dilation(S, iterations=2); idx = -np.ones((H, W), np.int64); idx[ok] = np.arange(ok.sum()); yy, xx = np.nonzero(ok)
co = np.stack([(xx - W / 2) * u, (H / 2 - yy) * u, z[ok] * u], 1).astype(np.float32)
q = ok[:-1, :-1] & ok[1:, :-1] & ok[:-1, 1:] & ok[1:, 1:]; a = np.stack([idx[:-1, :-1][q], idx[1:, :-1][q], idx[1:, 1:][q], idx[:-1, 1:][q]], 1)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
me = bpy.data.meshes.new("m"); me.vertices.add(len(co)); me.vertices.foreach_set("co", co.ravel()); me.loops.add(a.size); me.loops.foreach_set("vertex_index", a.ravel().astype(np.int32)); me.polygons.add(len(a)); me.polygons.foreach_set("loop_start", np.arange(0, a.size, 4, dtype=np.int32)); me.update(calc_edges=True); me.shade_smooth()
cut = nd.gaussian_filter(np.clip(T / 5, 0, 1), .7); dirt = np.clip(cut * (.9 if PAINT == "none" else .55) + np.clip(Kd / 3, 0, 1) * .5 + np.clip(1 - E / 16, 0, 1) * .15 + np.clip(pits - 1.7, 0, 1) * .8, 0, 1)
for n, v in (("cut", cut), ("dirt", dirt)): at = me.attributes.new(n, "FLOAT", "POINT"); at.data.foreach_set("value", v[ok].astype(np.float32))
ob = bpy.data.objects.new("o", me); s.collection.objects.link(ob)
lin = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
M = bpy.data.materials.new("m"); M.use_nodes = True; N = M.node_tree.nodes; K_ = M.node_tree.links; P = N["Principled BSDF"]
def tex(scale, det, dist): t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = det; t.inputs["Distortion"].default_value = dist; g = N.new("ShaderNodeTexCoord"); K_.new(g.outputs["Object"], t.inputs["Vector"]); return t.outputs[0]
def ramp(src, stops): r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position, e[0].color = stops[0]; e[1].position, e[1].color = stops[-1]; [setattr(e.new(p), "color", c) for p, c in stops[1:-1]]; K_.new(src, r.inputs[0]); return r.outputs[0]
def mix(f, a, b, mode="MIX"):
    m = N.new("ShaderNodeMix"); m.data_type = "RGBA"; m.blend_type = mode; m.inputs[0].default_value = 1
    for v, i in ((f, 0), (a, 6), (b, 7)):
        if isinstance(v, (tuple, float)): m.inputs[i].default_value = v
        else: K_.new(v, m.inputs[i])
    return m.outputs[2]
attr = lambda n: (lambda x: (setattr(x, "attribute_name", n), x.outputs["Fac"])[1])(N.new("ShaderNodeAttribute"))
g = lambda v: (v, v, v, 1)
base = ramp(tex(.35, 6, .5), [(.3, lin("#f0ebe1")), (.7, lin("#fbf8f1"))]); vein = ramp(tex(.2, 10, .7), [(.44, g(0)), (.492, g(.5)), (.5, g(.8)), (.508, g(.35)), (.56, g(0))]); thin = ramp(tex(.5, 10, .9), [(.485, g(0)), (.5, g(.3)), (.515, g(0))])
c = mix(vein, base, lin("#cfd0d3" if KIND == "ranks" else "#a7aab2")); c = mix(thin, c, lin("#b9ac98")); c = mix(attr("dirt"), c, lin("#4a3826" if PAINT == "none" else "#a08a68"), "MULTIPLY")
rough_ = .42; P.inputs["Roughness"].default_value = rough_; P.inputs["Subsurface Weight"].default_value = .12; P.inputs["Subsurface Radius"].default_value = (.3, .22, .16); P.inputs["Subsurface Scale"].default_value = .12
if PAINT != "none":
    wear = ramp(tex(5, 6, .4), [(.33, g(.45)), (.4, g(1))]); f = N.new("ShaderNodeMath"); f.operation = "MULTIPLY"; K_.new(attr("cut"), f.inputs[0]); K_.new(wear, f.inputs[1])
    c = mix(f.outputs[0], c, lin({"gold": "#ffd257", "blue": "#1a4aa8", "red": "#a8201a"}[PAINT]))
    if PAINT == "gold": K_.new(f.outputs[0], P.inputs["Metallic"]); r = N.new("ShaderNodeMapRange"); K_.new(f.outputs[0], r.inputs[0]); r.inputs[3].default_value = rough_; r.inputs[4].default_value = .38; K_.new(r.outputs[0], P.inputs["Roughness"])
K_.new(c, P.inputs["Base Color"]); me.materials.append(M)
def light(loc, e, col, size): l = bpy.data.lights.new("L", "AREA"); l.energy = e; l.color = lin(col)[:3]; l.size = size; o = bpy.data.objects.new("L", l); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
light((-9, 11, 7), 2100, "#fff0d6", 2.2); light((9, -3, 9), 330, "#c9d8ff", 9); light((0, -9, 6), 160, "#ffe4c0", 8)
w = bpy.data.worlds.new("W"); s.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.8, .87, 1, 1); b.inputs[1].default_value = .55
cam = bpy.data.cameras.new("C"); o = bpy.data.objects.new("C", cam); s.collection.objects.link(o); s.camera = o; cam.lens = 85
if KIND == "ranks": cam.type = "ORTHO"; cam.ortho_scale = W * u; o.location = (0, 0, 30)
else: o.location = (0, -11, 39.5); o.rotation_euler = (Vector((0, -.25, -.3)) - o.location).to_track_quat("-Z", "Y").to_euler()
s.render.engine = "CYCLES"; y = s.cycles; y.samples = SPP; y.use_adaptive_sampling = True; y.adaptive_threshold = .04; y.use_denoising = True; y.max_bounces = 5
r = s.render; r.film_transparent = True; r.resolution_x, r.resolution_y = (W, H) if KIND == "ranks" else (1400, 910); r.image_settings.color_mode = "RGBA"; r.filepath = OUT; s.view_settings.view_transform = "Khronos PBR Neutral"; bpy.ops.render.render(write_still=True)
