# Welcome to Greedwich on a straight-sided ruby with curved corners: python logojewel.py <designs.json> <number> <out.png> <samples> <scale %> [corner radius] [half height]
# The letterings come from designs.py: outlines in pixels, gold or platinum. The ruby material, lamps and camera are logo.py's.
import sys, os, json, random
HERE = os.path.dirname(os.path.abspath(__file__)); file, num, out, spp, scale = sys.argv[1:6]; RAD = float(sys.argv[6]) if len(sys.argv) > 6 else 1.6; HH = float(sys.argv[7]) if len(sys.argv) > 7 else 2.95
src = open(HERE+"/logo.py").read(); head = src[:src.index('if cut == "emerald"')]; rest = src[src.index("for s in (-1, 1):\n    for k in (0, 1, 2)"):]
sys.argv = ["logo.py", "long", out, spp, scale]; exec(compile(head, HERE+"/logo.py", "exec"))
from shapely.geometry import Polygon
from shapely.ops import unary_union
w, h = 5.75, HH; top = .5
def soft(w, h, r, off, n=7, long=16, side=6):   # one ring of points: straight sides, curved corners; off = half a step along, so the facets are triangles
    r = max(.15, r); P = []
    for sx, sz, a0, m in ((1, 1, 0, long), (-1, 1, 1, side), (-1, -1, 2, long), (1, -1, 3, side)):
        for i in range(n): a = (a0+(i+off)/n)*math.pi/2; P.append((sx*(w-r)+r*math.cos(a), sz*(h-r)+r*math.sin(a)))
        a = (a0+1)*math.pi/2; p = (sx*(w-r)+r*math.cos(a), sz*(h-r)+r*math.sin(a)); s2 = (-sx if a0 % 2 == 0 else sx); z2 = (sz if a0 % 2 == 0 else -sz); q = (s2*(w-r)+r*math.cos(a), z2*(h-r)+r*math.sin(a))
        for i in range(m): t = (i+off)/m; P.append((p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t))
    return P
R = [(.8, .5), (.42, .36), (0, 0), (0, -.08), (.7, -.7), (1.35, -1.1)]; solid([(soft(w-d, h-d*.95, RAD-d*.55, .5*(j % 2)), z) for j, (d, z) in enumerate(R)], RED, True)
q = random.Random(5); X, Y = w-.62, h-.55; nx = round(X*3.6); ny = round(Y*3.6); V = []; F = []; c = max(.3, RAD-.55)
for j in range(ny):
    for i in range(nx):
        x0, x1, y0, y1 = -X+2*X*i/nx, -X+2*X*(i+1)/nx, -Y+2*Y*j/ny, -Y+2*Y*(j+1)/ny; n = len(V); d = q.uniform(.1, .34); a, b = max(abs(x0), abs(x1))-(X-c), max(abs(y0), abs(y1))-(Y-c)
        if a > 0 and b > 0 and math.hypot(a, b) > c: continue
        V += [(x0, 1.15, y0), (x1, 1.15, y0), (x1, 1.15, y1), (x0, 1.15, y1), ((x0+x1)/2, 1.15+d, (y0+y1)/2)]; F += [(n, n+1, n+4), (n+1, n+2, n+4), (n+2, n+3, n+4), (n+3, n, n+4)]
me = bpy.data.meshes.new("foil"); me.from_pydata(V, [], F); me.materials.append(M("#ffffff", .12, metal=1)); link(bpy.data.objects.new("foil", me))
parts = json.load(open(file))[num]; xs = [p[0] for L in parts for g in L.get("p", []) for r in g for p in r]; ys = [p[1] for L in parts for g in L.get("p", []) for r in g for p in r]
k = min(9.2/(max(xs)-min(xs)), 3.9*(HH/2.95)/(max(ys)-min(ys))); CX, CY = (max(xs)+min(xs))/2, (max(ys)+min(ys))/2-(22 if num != "8" else 0); X_ = lambda x: (x-CX)*k; Z_ = lambda y: (CY-y)*k
def leaf(g, plat):
    m = goldleaf(1).copy(); T = m.node_tree; r = [n for n in T.nodes if n.type == "MAP_RANGE"][-1]; r.inputs[1].default_value = Z_(g[1]); r.inputs[2].default_value = Z_(g[0])
    if plat:
        B = T.nodes["Principled BSDF"]; B.inputs["Base Color"].default_value = (*lin("#e6edf5"), 1); E = [n for n in T.nodes if n.type == "VALTORGB"][-1].color_ramp.elements
        for e, c in zip(E, ("#aab4c0", "#e8eef5", "#5f6975", "#a3adb9", "#f0f5fa", "#ffffff")): e.color = (*lin(c), 1)
        assert len(E) == 6
    return m
def letters(P, m, grow, y, deep, bevel, dz=0):
    U = unary_union([Polygon(p[0], p[1:]).buffer(0) for p in P]).buffer(grow/k, join_style=1).simplify(.25); cv = bpy.data.curves.new("word", "CURVE"); cv.dimensions = "2D"; cv.fill_mode = "BOTH"; cv.extrude = deep; cv.bevel_depth = bevel; cv.bevel_resolution = 5; cv.materials.append(m)
    for g in (U.geoms if hasattr(U, "geoms") else [U]):
        for r in [g.exterior, *g.interiors]:
            c = list(r.coords)[:-1]; sp = cv.splines.new("POLY"); sp.points.add(len(c)-1); sp.use_cyclic_u = True
            for a, b in zip(sp.points, c): a.co = (X_(b[0]), Z_(b[1]), 0, 1)
    o = link(bpy.data.objects.new("word", cv)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, y, dz)
def diamond(x, y, r, up):   # a white brilliant, every facet its own grey so it glitters
    m = M("#dfe9f5", .06, metal=1).copy(); T = m.node_tree; N = T.nodes; B = N["Principled BSDF"]; g = N.new("ShaderNodeNewGeometry"); d = N.new("ShaderNodeVectorMath"); d.operation = "DOT_PRODUCT"; d.inputs[1].default_value = Vector((-.5, -.45, .74)).normalized(); c = N.new("ShaderNodeValToRGB"); E = c.color_ramp.elements
    E[0].position = .2; E[0].color = (*lin("#4f86bd"), 1); E[1].position = .92; E[1].color = (1, 1, 1, 1); e = E.new(.6); e.color = (*lin("#cfe5fb"), 1); T.links.new(g.outputs["True Normal"], d.inputs[0]); T.links.new(d.outputs["Value"], c.inputs[0]); T.links.new(c.outputs[0], B.inputs["Emission Color"]); B.inputs["Emission Strength"].default_value = 1
    r *= k; o = solid([(oval(r*a, r*a, 8, .5*(j % 2)), z*r) for j, (a, z) in enumerate(((.5, .62), (.8, .42), (1, 0), (1, -.1)))], m, True); o.location = (X_(x), -top-.1-.12*up, Z_(y))
    s = bpy.ops.mesh.primitive_cylinder_add(radius=r*1.12, depth=.1, vertices=48, location=(X_(x), -top-.03-.12*up, Z_(y)), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(M("#f0bf50", .2, metal=1, emit=.25))
for L in parts:
    if "gem" in L: diamond(*L["gem"][:3], L["gem"][3] if len(L["gem"]) > 3 else 1); continue
    up = L["up"]*.06; big = L["up"] >= .4
    letters(L["p"], DARK, .06, -top-.012-(.12 if L["up"] > 1.3 else 0), .004, 0, -.08); letters(L["p"], leaf(L["g"], L["m"] == "plat"), -.02 if big else -.012, -top-.1-up, .06, .03 if big else .02)
rest = rest.replace('cut != "shield"', "False"); exec(compile(rest, HERE+"/logo.py", "exec"))
