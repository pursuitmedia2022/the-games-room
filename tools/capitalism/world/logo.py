# The game's logo as a cut ruby with the gold name on it (Kevin 2026-12-26): python logo.py <emerald|cushion|shield> <out.png> <samples> [scale %]
# another font: env WORD=<json from wordfont.py>, BOLD (thickens, % of the letters' height), BAR (half the $ line's width), LEAF (height of the gold's shading)
import sys, os, json, re, runpy
from boardkit import *
from mathutils import Vector
import gems
from gems import solid, octo, oval, gemmat
S = bpy.context.scene; cut, out, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H = 12.08, 7.76
RED = gemmat("#f00a2c", 1.76, .06); 
def facets(m):   # every facet its own shade of red, by which way it faces
    T = m.node_tree; N = T.nodes; g = N.new("ShaderNodeNewGeometry"); d = N.new("ShaderNodeVectorMath"); d.operation = "DOT_PRODUCT"; d.inputs[1].default_value = Vector((-.12, -.3, .9)).normalized(); c = N.new("ShaderNodeValToRGB"); E = c.color_ramp.elements; r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = -.85; r.inputs[2].default_value = .95
    E[0].position = 0; E[0].color = (*lin("#3a0008"), 1); E[1].position = 1; E[1].color = (*lin("#ff8f98"), 1)
    for p, q in ((.45, "#5a000e"), (.6, "#70000f"), (.8, "#ff2040")): e = E.new(p); e.color = (*lin(q), 1)
    T.links.new(g.outputs["True Normal"], d.inputs[0]); T.links.new(d.outputs["Value"], r.inputs[0]); T.links.new(r.outputs[0], c.inputs[0]); B = N["Principled BSDF"]; T.links.new(c.outputs[0], B.inputs["Emission Color"]); x = N.new("ShaderNodeSeparateXYZ"); k = N.new("ShaderNodeMath"); k.operation = "LESS_THAN"; k.inputs[1].default_value = -.001; v = N.new("ShaderNodeMath"); v.operation = "MULTIPLY"; v.inputs[1].default_value = .3   # the front of the stone only
    T.links.new(g.outputs["Position"], x.inputs[0]); T.links.new(x.outputs[1], k.inputs[0]); T.links.new(k.outputs[0], v.inputs[0]); T.links.new(v.outputs[0], B.inputs["Emission Strength"])
facets(RED)
DARK = M("#2c0004", .8)
def word(width, z, m, grow=0, y=0, deep=.07):
    D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../logo-frame/word.json") if not os.environ.get("WORD") else os.environ["WORD"])); Y = D.get("y", [0, 100]); mid = sum(Y)/2; k = min(width/D["w"], 2.05/(Y[1]-Y[0])); C = []; P = None
    for c, a in re.findall(r"([MLHVQZ])([^MLHVQZ]*)", D["d"]):
        n = [float(v) for v in re.findall(r"-?[\d.]+", a)]
        if c == "M": C.append([tuple(n[i:i+2]) for i in range(0, len(n), 2)]); P = n[-2:]; continue
        if c in "HV": n = [n[0], P[1]] if c == "H" else [P[0], n[0]]
        if c == "Q":
            for e in range(0, len(n), 4):
                for j in range(1, 13): t = j/12; C[-1].append(tuple((1-t)**2*P[i]+2*t*(1-t)*n[e+i]+t*t*n[e+i+2] for i in (0, 1)))
                P = n[e+2:e+4]
            continue
        if c != "Z": C[-1] += [tuple(n[i:i+2]) for i in range(0, len(n), 2)]; P = n[-2:]
    from shapely.geometry import Polygon, MultiPolygon
    e = float(os.environ.get("BOLD", 0)); s = D["s"]; bar = float(os.environ.get("BAR", 4.3))
    ar = lambda q: sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q))); big = [q for q in C if (ar(q) > 0) == (ar(max(C, key=lambda q: abs(ar(q)))) > 0)]; holes = [q for q in C if q not in big]
    U = Polygon()
    for q in big: U = U.union(Polygon(q).buffer(0))   # the letters' overlapping strokes joined up, and the dollar's line with them
    for q in holes: U = U.difference(Polygon(q).buffer(0))
    U = U.buffer(e)
    if s: U = U.union(Polygon([(s-bar, -17), (s+bar, -17), (s+bar, 117), (s-bar, 117)]))
    U = U.buffer((grow or -float(os.environ.get('THIN', .022)))/k, join_style=1).simplify(.1); U = U if hasattr(U, "geoms") else MultiPolygon([U])
    cv = bpy.data.curves.new("word", "CURVE"); cv.dimensions = "2D"; cv.fill_mode = "BOTH"; cv.extrude = deep; cv.bevel_depth = .03 if not grow else 0; cv.bevel_resolution = 5; cv.materials.append(m)
    for g in U.geoms:
        for r in [g.exterior, *g.interiors]:
            q = list(r.coords)[:-1]; sp = cv.splines.new("POLY"); sp.points.add(len(q)-1); sp.use_cyclic_u = True
            for a, b in zip(sp.points, q): a.co = ((b[0]-D["w"]/2)*k, (mid-b[1])*k, 0, 1)
    o = link(bpy.data.objects.new("word", cv)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, y, z)
def goldleaf(h):
    """polished gold lettering: bright at the top, a dark horizon under the middle, bright again (a flat face alone would mirror nothing)"""
    m = M("#f7c04a", .2, metal=1); T = m.node_tree; N = T.nodes; g = N.new("ShaderNodeNewGeometry"); x = N.new("ShaderNodeSeparateXYZ"); r = N.new("ShaderNodeMapRange"); c = N.new("ShaderNodeValToRGB"); r.inputs[1].default_value = -h/2; r.inputs[2].default_value = h/2
    E = c.color_ramp.elements; E[0].position = 0; E[0].color = (*lin("#e9ac3c"), 1); E[1].position = 1; E[1].color = (*lin("#fff3cc"), 1)
    for p, q in ((.3, "#ffd983"), (.42, "#b9781f"), (.52, "#e6a93a"), (.75, "#ffdf92")): e = E.new(p); e.color = (*lin(q), 1)
    T.links.new(g.outputs["Position"], x.inputs[0]); T.links.new(x.outputs[2], r.inputs[0]); T.links.new(r.outputs[0], c.inputs[0]); B = N["Principled BSDF"]; T.links.new(c.outputs[0], B.inputs["Emission Color"]); B.inputs["Emission Strength"].default_value = .8; return m
if cut == "emerald":     # the long cut of the labels, bigger
    w, h = 5.75, 1.95; solid([(octo(w-d, h-d, max(.3, .95-d*.5)), z) for d, z in ((.62, .42), (.42, .34), (.2, .19), (0, 0), (0, -.08), (.3, -.5), (.62, -.8), (.95, -1.0))], RED, False); bk = octo(w-.9, h-.75, .3); L = 9.3
if cut == "cushion":     # rounded, with little triangle facets all round
    w, h = 5.75, 2.35; R = [(.8, .5), (.42, .36), (0, 0), (0, -.08), (.7, -.7), (1.35, -1.1)]; solid([(oval(w-d, h-d*.9, 36, .5*(j % 2), 3.4), z) for j, (d, z) in enumerate(R)], RED, True); bk = oval(w-1.3, h-1.1, 60, 0, 3.4); L = 9.1
if cut == "shield":      # pointed ends, like an arrow-cut stone
    w, h = 5.9, 2.0; q = lambda d: [(w-d*1.5, 0), (w-1.45-d*.7, h-d), (0, h-d), (-w+1.45+d*.7, h-d), (-w+d*1.5, 0), (-w+1.45+d*.7, -h+d), (0, -h+d), (w-1.45-d*.7, -h+d)]; solid([(q(d), z) for d, z in ((.62, .45), (.4, .36), (.2, .2), (0, 0), (0, -.08), (.3, -.5), (.62, -.8), (.95, -1.0))], RED, False); bk = q(1.0); L = 8.4
top = {"emerald": .42, "cushion": .5, "shield": .45}[cut]; 
# behind the stone, a mirror cut into little pyramids: that's what makes it glitter as facets instead of looking like jelly
import random; q = random.Random(5); nx, ny = 18, 6; X, Y = w-(2.0 if cut == "shield" else .9), h-.55; V = []; F = []
for j in range(ny):
    for i in range(nx):
        x0, x1, y0, y1 = -X+2*X*i/nx, -X+2*X*(i+1)/nx, -Y+2*Y*j/ny, -Y+2*Y*(j+1)/ny; n = len(V); d = q.uniform(.1, .34)
        V += [(x0, 1.15, y0), (x1, 1.15, y0), (x1, 1.15, y1), (x0, 1.15, y1), ((x0+x1)/2, 1.15+d, (y0+y1)/2)]; F += [(n, n+1, n+4), (n+1, n+2, n+4), (n+2, n+3, n+4), (n+3, n, n+4)]
me = bpy.data.meshes.new("foil"); me.from_pydata(V, [], F); me.materials.append(M("#ffffff", .12, metal=1)); link(bpy.data.objects.new("foil", me))
word(L, -.07, DARK, .055, -top-.012, .004); word(L, .02, goldleaf(float(os.environ.get('LEAF', L*.135))), 0, -top-.12)
for s in (-1, 1):
    for k in (0, 1, 2): light("AREA", (s*(W/2+1.3*k), -5, 2.6+.7*(k % 2 == 0)), (s*W/2*.7, 0, 0), 130, "#fff6e6", .3, 1.8).visible_glossy = cut != "shield"
light("AREA", (0, -6, 5), (0, 0, 0), 260, "#fff1d8", 7, .8).visible_glossy = False; light("AREA", (0, -6, -3), (0, 0, 0), 110, "#ffe2b0", 6, .5); light("AREA", (-5, -5, 4), (0, 0, 0), 150, "#ffffff", 1)
sky([(0, "#c09080"), (.45, "#8a6c5c"), (.55, "#fff4e0"), (.62, "#3a322c"), (1, "#c8baa8")], 1.1); S.world.cycles_visibility.glossy = False   # the big soft sky would lie on the top facets like chalk
for o in S.objects:
    if o.type == "LIGHT": o.visible_camera = False; o.visible_transmission = abs(o.location.x) > 5.5
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); link(cam); cam.data.type = "ORTHO"; cam.data.ortho_scale = W; cam.location = (0, -12, 0); cam.rotation_euler = (math.pi/2, 0, 0); S.camera = cam
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.max_bounces = 14; S.cycles.transmission_bounces = 12; S.render.film_transparent = True; S.render.resolution_x = 1208; S.render.resolution_y = 776; S.render.resolution_percentage = int(sys.argv[4]) if len(sys.argv) > 4 else 100
S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
