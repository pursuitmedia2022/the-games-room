# python over.py <name> <scale%> <samples> <outdir>   the pieces of Odd One Overboard, all see-through PNGs:
# seaday, seadusk (the water; the page paints the sky behind it), seap (phone), balloon0..7, shark, fin, crate, sign, signl, cratew
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
W, H = 1600, 900; reset(); P = {}; LOOK = "AgX - Medium High Contrast" if name.startswith("sea") else "None"; cos, sin, pi = math.cos, math.sin, math.pi
gold = mat("#e0a63c", .24, 1); brass = mat("#c98f3a", .3, 1); steel = mat("#aab6bc", .3, 1); dark = mat("#15161c", .45)
def lathe(prof, m, n=96, loc=(0, 0, 0), wob=0, pick=None):
    v = [(r*(1+wob*abs(sin(i*pi/8)))*cos(2*pi*i/n), r*(1+wob*abs(sin(i*pi/8)))*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); [me.materials.append(q) for q in (m if isinstance(m, list) else [m])]; o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for a, p in enumerate(me.polygons):
        p.use_smooth = True
        if pick: p.material_index = pick(a // n, a % n)
    return o
def cable(pts, r, m, smooth=False):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6
    if smooth: s = c.splines.new("NURBS"); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 16
    else: s = c.splines.new("POLY"); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    c.use_fill_caps = True; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def dup(o, loc, rot=None, s=None):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc
    if rot: k.rotation_euler = rot
    if s: k.scale = s if hasattr(s, "__len__") else (s, s, s)
    return k
def tex(fn, w=512, h=512): y, x = np.mgrid[0:h, 0:w]; return fn(x/w, y/h).astype(np.float32)
col = lambda c: np.array(lin(c), np.float32)
def tvcam(z=4.9, to=2.95, lens=34): camera((0, -19, z), (0, 0, to), lens)


def ortho(p, to, height): c = camera(p, to, 50); c.data.type = "ORTHO"; c.data.ortho_scale = height*max(1, W/H); return c
def painted(me, f, rough=.5, coat=0, trans=0, bump=0, nscale=8):
    """a material that takes its colour from f(x, y, z) at every corner of the mesh"""
    a = me.color_attributes.new("c", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.array([(*f(*v.co), 1) for v in me.vertices], np.float32).ravel())
    m = mat("#fff", rough, coat=coat); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeVertexColor"); t.layer_name = "c"; nt.links.new(t.outputs[0], b.inputs["Base Color"])
    if bump: g = nt.nodes.new("ShaderNodeNewGeometry"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = nscale; bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .05; nt.links.new(g.outputs["Position"], n.inputs["Vector"]); nt.links.new(n.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    me.materials.clear(); me.materials.append(m); return m
if name.startswith("sea"):
    dusk = name == "seadusk"; ph = name == "seap"
    if ph: W, H = 780, 1688
    sky([(0, "#ffd3a0"), (.06, "#ffc9a8"), (.2, "#a9c4ea"), (.5, "#4f8fd8"), (1, "#2360b8")] if not dusk else [(0, "#ffb060"), (.05, "#ff7f6a"), (.18, "#b0508e"), (.45, "#4a3a94"), (1, "#171c56")], 1.0)
    me = bpy.data.meshes.new("s"); o = link(bpy.data.objects.new("s", me)); d = o.modifiers.new("o", "OCEAN"); d.geometry_mode = "GENERATE"; d.repeat_x = 9; d.repeat_y = 7; d.resolution = d.viewport_resolution = 14; d.spatial_size = 34; d.wave_scale = .85; d.choppiness = 1.15; d.wind_velocity = 9; d.wave_scale_min = .02; d.time = 3.2; d.random_seed = 5; d.use_foam = True; d.foam_coverage = .06; d.foam_layer_name = "foam"
    o.location = (-153, -24, 0); m = mat("#0d7f92" if not dusk else "#2a3f8a", .1); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["IOR"].default_value = 1.33
    g = nt.nodes.new("ShaderNodeNewGeometry"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = -.7; mr.inputs[2].default_value = 1.0; e = r.color_ramp.elements; e[0].color = (*lin("#045a7a" if not dusk else "#1c2566"), 1); e[1].color = (*lin("#2fd0c0" if not dusk else "#8a4fa0"), 1)
    nt.links.new(g.outputs["Position"], s.inputs[0]); nt.links.new(s.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], r.inputs[0])
    vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "foam"; n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.6; n.inputs["Detail"].default_value = 8; nt.links.new(g.outputs["Position"], n.inputs["Vector"]); mu = nt.nodes.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; nt.links.new(vc.outputs[0], mu.inputs[0]); nt.links.new(n.outputs[0], mu.inputs[1]); cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = .16; cr.color_ramp.elements[1].position = .42; nt.links.new(mu.outputs[0], cr.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; nt.links.new(cr.outputs[0], mx.inputs[0]); nt.links.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*lin("#f4fffb" if not dusk else "#ffd8d0"), 1); nt.links.new(mx.outputs[2], b.inputs["Base Color"]); nt.links.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = .16 if not dusk else .1
    me.materials.append(m); far = box(-600, 600, 200, 900, -1, -.35, m, 0)
    light("SUN", (-7, 20, 6.5), (0, 0, 0), 2.6, "#ffd6a0" if not dusk else "#ff9a60", 3)
    if ph: camera((0, -20, 4.2), (0, 0, 9.4), 40)
    else: camera((0, -20, 3.4), (0, 0, 5.05), 32)
    P["hz"] = (0, 800, 0)
if name.startswith("balloon"):
    i = int(name[-1]); W, H = 520, 900; c = ["#e3242b", "#1f6fe5", "#14a04c", "#ffd000", "#8638e0", "#f4660f", "#ee3a94", "#0cb0ab"][i]; c2 = ["#8f0f1c", "#0f3f9a", "#0a5f30", "#d98e00", "#4a1690", "#a83808", "#9a1660", "#066a70"][i]
    def tr(h, k=.3):
        m = mat(h, .55, coat=.12); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeBsdfTranslucent"); t.inputs[0].default_value = (*lin(h), 1); x = nt.nodes.new("ShaderNodeMixShader"); x.inputs[0].default_value = k; nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], nt.nodes["Material Output"].inputs[0]); return m
    M = [tr(c), tr("#fffaf0"), tr(c2), gold]; K = [(.46, 2.95), (.62, 3.12), (1.02, 3.62), (1.46, 4.28), (1.7, 4.95), (1.64, 5.55), (1.3, 6.08), (.74, 6.42), (.02, 6.54)]; pf = []
    for a in range(len(K)-1):
        p0, p1, p2, p3 = K[max(0, a-1)], K[a], K[a+1], K[min(len(K)-1, a+2)]
        for j in range(28): t = j/28; pf.append(tuple(.5*(2*p1[d]+(p2[d]-p0[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t*t+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*t**3) for d in (0, 1)))
    pf.append(K[-1]); J = len(pf)-1; NN = 640; tri = lambda x: abs((x % 1)*2-1)
    def pick(j, k):
        u, v = k/NN+.25/16*0, j/J
        if v < .035 or .955 < v: return 2
        if i == 0: return 2 if .60 < v < .625 or .43 < v < .455 else (0 if int(u*16) % 2 else 1) if not .455 <= v <= .60 else (1 if tri(u*16) > abs((v-.5275)/.0725) else 0)
        if i == 1: q = (v*6.5+tri(u*8)*.62) % 2; return 0 if q < 1.0 else 1 if q < 1.72 else 2
        if i == 2: a, b = (u*8+v*4) % 1, (u*8-v*4) % 1; return 0 if (a < .5) != (b < .5) else (1 if v < .5 or v > .5 else 2)
        if i == 3: q = int(v*11); return 2 if q in (3, 7) else 0 if q % 2 else 1
        if i == 4: q = (u*8+v*1.9) % 1; return 0 if q < .5 else 1 if q < .88 else 2
        if i == 5: return (0 if int(u*16) % 2 else 1) if v < .42 else 2 if v < .45 else (0 if tri(u*8) > (v-.45)/.34 else 1) if v < .79 else 0
        if i == 6: r = int(v*9); a = ((u*16+(r % 2)*.5) % 1-.5)*2*.62; b = ((v*9) % 1-.5)*1.5; w = .5; return 1 if a*a*1.6+b*b < w*w*.95 and 1 <= r <= 7 else 0
        return 1 if (.32 < v < .66 and tri(u*8+.5) > abs(v-.49)/.17) else 2 if .29 < v < .32 or .66 < v < .69 else 0
    v_ = [(r*(1+.055*abs(sin(8*2*pi*k/NN))**.7*min(1, 3*(1-j/J)))*cos(2*pi*k/NN), r*(1+.055*abs(sin(8*2*pi*k/NN))**.7*min(1, 3*(1-j/J)))*sin(2*pi*k/NN), z) for j, (r, z) in enumerate(pf) for k in range(NN)]
    me = bpy.data.meshes.new("e"); me.from_pydata(v_, [], [(j*NN+k, j*NN+(k+1) % NN, (j+1)*NN+(k+1) % NN, (j+1)*NN+k) for j in range(J) for k in range(NN)]); [me.materials.append(m) for m in M]; link(bpy.data.objects.new("e", me))
    for a, p in enumerate(me.polygons): p.use_smooth = True; p.material_index = pick(a // NN, a % NN)
    for k in range(16): t = k*pi/8; cable([(r*1.004*cos(t), r*1.004*sin(t), z) for r, z in pf[::7]], .012, M[2])
    # skirt, burner, ropes, and a basket that's really woven
    lathe([(.46, 2.95), (.56, 2.62), (.54, 2.62), (.44, 2.95)], M[0], 96, wob=.06); torus((0, 0, 2.63), .55, .03, gold)
    cyl((0, 0, 2.3), (0, 0, 2.5), .15, steel); cyl((0, 0, 2.5), (0, 0, 3.05), .12, mat("#ffb040", emit=14), .01); light("POINT", (0, 0, 4.2), (0, 0, 0), 70, "#ffe2b8", .5)
    for t in (.62, pi-.62, pi+.5, -.5): cable([(.98*cos(t), .98*sin(t), .9), (.54*cos(t), .54*sin(t), 2.65)], .024, mat("#e2c892", .95))
    rows = 15; n = 288; V = []; prof = lambda z: .84+.16*(z/.88)
    for q in range(rows*4+1): z = .88*q/(rows*4); rr = q // 4; k_ = abs(sin(pi*q/4)); V += [((prof(z)+.026*k_*(1+cos(2*pi*a/n*36+pi*rr)))*cos(2*pi*a/n), (prof(z)+.026*k_*(1+cos(2*pi*a/n*36+pi*rr)))*sin(2*pi*a/n), z) for a in range(n)]
    me = bpy.data.meshes.new("w"); me.from_pydata(V, [], [(q*n+a, q*n+(a+1) % n, (q+1)*n+(a+1) % n, (q+1)*n+a) for q in range(rows*4) for a in range(n)]); link(bpy.data.objects.new("w", me)); [setattr(p, "use_smooth", True) for p in me.polygons]
    a_, b_ = np.array(lin("#7a4416")), np.array(lin("#d99a4e")); painted(me, lambda x, y, z: a_+(b_-a_)*min(1, max(0, (math.hypot(x, y)-prof(z))/.05)), .6, .15)
    lea = mat("#5a2c12", .4, coat=.5, bump=.2, nscale=9); torus((0, 0, .9), 1.02, .085, lea); torus((0, 0, .03), .84, .06, lea); lathe([(0, 0), (.84, 0)], lea, 48)
    for k in range(24): # a scalloped trim in the player's colours
        t = k*pi/12; o = ball((1.055*cos(t), 1.055*sin(t), .78), .15, M[0] if k % 2 else M[1], (1, 1, 1), 20); o.scale = (.95, .25, 1.05); o.rotation_euler = (0, 0, t+pi/2)
    for t in (-.35, -pi+.35): cyl((1.13*cos(t), 1.13*sin(t), .55), (1.13*cos(t), 1.13*sin(t), .82), .02, lea); ball((1.15*cos(t), 1.15*sin(t), .36), .17, mat("#d9bd8c", .95, noise=.25, nscale=9, bump=.3), (1, 1, 1.3), 24)
    sky([(0, "#ffcfa8"), (.5, "#a8c0f0"), (1, "#5a90e0")], .8); light("AREA", (-6, -6, 9), (0, 0, 4), 900, "#ffe2b8", 3.5); light("AREA", (6, -4, 1), (0, 0, 3), 240, "#8fd8ff", 4); light("AREA", (4, 6, 8), (0, 0, 4), 600, "#ffd0a0", 4); ortho((0, -30, 4.2), (0, 0, 3.3), 7.0)
def smooth(V, k=6):
    n = len(V); L = []
    for a in range(n-1):
        p0, p1, p2, p3 = V[max(0, a-1)], V[a], V[a+1], V[min(n-1, a+2)]; L += [tuple(.5*(2*p1[d]+(p2[d]-p0[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t*t+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*t**3) for d in (0, 1)) for t in [j/k for j in range(k)]]
    return L+[V[-1]]
if name == "shark":
    W, H = 900, 1100; q = random.Random(3)
    def loft(R, f, n=72, cap=True):
        """R: rings of (x, z, half-width in x, half-width in y, tilt)"""
        def sm(R, k=9):
            L = []
            for a in range(len(R)-1):
                p0, p1, p2, p3 = R[max(0, a-1)], R[a], R[a+1], R[min(len(R)-1, a+2)]
                for j in range(k): t = j/k; L.append([.5*(2*b+(c-a_)*t+(2*a_-5*b+4*c-d)*t*t+(3*b-a_-3*c+d)*t**3) for a_, b, c, d in zip(p0, p1, p2, p3)])
            return L+[list(R[-1])]
        R = sm(R); V = []
        for x, z, a, b, t in R: V += [(x+a*cos(2*pi*i/n)*cos(t), b*sin(2*pi*i/n), z+a*cos(2*pi*i/n)*sin(t)) for i in range(n)]
        F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(R)-1) for i in range(n)]+[tuple(range(n-1, -1, -1)), tuple(range((len(R)-1)*n, len(R)*n))]
        me = bpy.data.meshes.new("k"); me.from_pydata(V, [], F); painted(me, f, .32, .6, bump=.12, nscale=14); [setattr(p, "use_smooth", len(p.vertices) == 4) for p in me.polygons]; return link(bpy.data.objects.new("k", me))
    top, mid_, bel = np.array(lin("#3d5a78")), np.array(lin("#7f9db8")), np.array(lin("#f2f3ee")); sw = lambda k: (lambda t: top*(1-t)+bel*t)(1/(1+math.exp(-k*9)))
    body = lambda x, y, z: sw(x-.12+.10*sin(z*3.1)+.12*abs(y)-(0 if z < 3 else (z-3)*-.05))
    loft([(-.35, -2.6, .75, .7, 0), (-.2, -1.2, 1.0, .92, 0), (-.05, .4, 1.16, 1.04, 0), (-.05, 1.7, 1.14, 1.04, .05), (-.32, 2.6, .86, .98, .12), (-.5, 3.4, .68, .86, .16), (-.62, 4.15, .5, .66, .2), (-.7, 4.75, .3, .4, .24), (-.74, 5.05, .06, .08, .26)], body)
    loft([(.35, 1.5, .7, .9, -.25), (.75, 2.2, .5, .84, -.45), (1.15, 2.85, .33, .68, -.55), (1.5, 3.4, .2, .46, -.6), (1.68, 3.68, .05, .12, -.62)], lambda x, y, z: bel*.98)
    red = mat("#8c1424", .35, coat=.6); ball((.28, 2.45, 0), .01, red); o = ball((.42, 0, 2.35), 1, red, (.62, .8, .8)); o = ball((.72, -.05, 2.75), 1, mat("#e0566a", .3, coat=.8), (.3, .42, .75), rot=(0, .55, 0))
    tooth = mat("#fffaf0", .2, coat=1)
    def teeth(rim, n, s, d):
        for i in range(n): a = -.96+1.92*i/(n-1); x, y, z, dx, dz = rim(a); k = s*(.75+.35*cos(a*1.4)); cyl((x, y, z), (x+dx*k, y*.97, z+dz*k), .085*s/.3, tooth, 0, 12)
    # each row follows its own jaw: out to the tip and back along the far side
    up = lambda a: (lambda t: (.36-.62*t-.04, (-1 if a < 0 else 1)*(.90*(1-t**2.2)+.10), 2.62+t*2.08, .92, -.12))(1-abs(a))
    lo = lambda a: (lambda t: (.42+1.02*t, (-1 if a < 0 else 1)*(.78*(1-t**2.2)+.08), 2.35+t*1.22, -.62, .62))(1-abs(a))
    teeth(up, 21, .34, 1); teeth(lo, 17, .28, -1)
    for d in (-1, 1): ball((-.42, d*.83, 3.35), .125, mat("#0b0c10", .08, coat=1)); ball((-.45, d*.93, 3.41), .032, mat("#fff", emit=3)); cable([(-.62, d*.84, 3.33), (-.52, d*.88, 3.53), (-.3, d*.85, 3.55), (-.18, d*.8, 3.46)], .035, mat("#2c4258", .5), True)
    for d in (-1, 1): [cable([(-.35+k*.0, d*1.0, .55+k*.2), (.0, d*1.075, .5+k*.2), (.3, d*1.03, .62+k*.2)], .028, mat("#26384c", .8), True) for k in range(4)]
    def finm(V, th, m, loc, rot):
        V = smooth(V)
        n = len(V); me = bpy.data.meshes.new("f"); me.from_pydata([(a, s*th*(1-.85*b/max(p[1] for p in V)), b) for s in (-1, 1) for a, b in V], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); me.materials.append(m); o = link(bpy.data.objects.new("f", me)); o.location = loc; o.rotation_euler = rot; bev(o, .05, 4); return o
    g = mat("#3d5a78", .32, coat=.6); D = [(-.75, 0), (-.5, .55), (-.1, 1.15), (.32, 1.55), (.42, 1.5), (.3, .95), (.4, .4), (.62, 0)]
    finm(D, .13, g, (-1.0, 0, -.1), (0, -pi/2, 0)); finm([(a*1.05, b*1.15) for a, b in D], .11, g, (.25, -.92, -.1), (1.15, .75, 0)); finm([(a*1.05, b*1.15) for a, b in D], .11, g, (.25, .92, -.1), (-1.15, .75, 0))
    sky([(0, "#4fc0c8"), (.5, "#ffd8b8"), (1, "#8fb4f0")], .75); light("AREA", (-5, -7, 9), (0, 0, 2.5), 900, "#ffe6c0", 3); light("AREA", (6, -6, 3), (0, 0, 2), 420, "#ffd8c0", 4); light("AREA", (0, -5, -3), (0, 0, 1), 160, "#5ad8d8", 5); ortho((4, -30, 4), (.15, 0, 1.75), 7.9)
if name == "fin":
    W, H = 520, 460; V = [(-.95, 0), (-.7, .42), (-.35, .88), (.08, 1.3), (.5, 1.55), (.62, 1.5), (.5, 1.1), (.46, .7), (.55, .3), (.78, 0)]; V = smooth(V); n = len(V); me = bpy.data.meshes.new("f"); me.from_pydata([(a, s*.15*(1-.85*b/1.55), b) for s in (-1, 1) for a, b in V], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); me.materials.append(mat("#3d5a78", .25, coat=.8, noise=.15, bump=.1, nscale=6)); o = bev(link(bpy.data.objects.new("f", me)), .05, 4)
    sky([(0, "#4fc0c8"), (.5, "#ffd8b8"), (1, "#8fb4f0")], .75); light("AREA", (-4, -5, 6), (0, 0, .8), 320, "#ffe6c0", 2); ortho((0, -20, 1.4), (-.1, 0, .8), 1.9)
if name == "chute":  # Bargain Barry's parachute: a patched canopy, its lines meeting at the bottom middle
    W, H = 900, 1000; n = 12; m = 14; V = []; F = []; pk = []
    for j in range(m+1):
        t = j/m*pi*.5
        for i in range(n*8+1):
            a = 2*pi*i/(n*8); g = abs(sin(a*n/2)); r = 2.6*sin(t)*(1+.05*g*sin(t)); z = 1.75*cos(t)+.22*(1-g)*sin(t)**6*-1+.1*g*sin(t); V.append((r*cos(a), r*sin(a), z))
    for j in range(m):
        for i in range(n*8): k = j*(n*8+1)+i; F.append((k, k+1, k+n*8+2, k+n*8+1)); pk.append((i//8) % 2 if not (i//8 == 9 and 6 <= j < 10 and 1 <= i % 8 < 6) else 2)
    me = bpy.data.meshes.new("c"); me.from_pydata(V, [], F); [me.materials.append(mat(c, .7, bump=.15, nscale=6)) for c in ("#e0342c", "#fff4e0", "#3f8fd0")]
    for f, q in zip(me.polygons, pk): f.material_index = q; f.use_smooth = True
    o = link(bpy.data.objects.new("c", me)); o.location = (0, 0, 2.2); o.modifiers.new("s", "SOLIDIFY").thickness = .03
    rp = mat("#f3e6cb", .9)
    for i in range(n): a = 2*pi*i/n; cable([(2.6*cos(a), 2.6*sin(a), 2.0), (.45*cos(a), .2*sin(a), -1.6)], .018, rp)
    sky([(0, "#ffd8b8"), (.5, "#cfe4ff"), (1, "#8fb4f0")], .8); light("AREA", (-4, -7, 8), (0, 0, 2), 700, "#fff0d8", 3); light("AREA", (5, -4, -3), (0, 0, 2), 160, "#ffd0a8", 4); ortho((0, -20, -1), (0, 0, 1.2), 6.4)
def wood(c):
    m = mat(c, .6, coat=.15, noise=.5, nscale=1, bump=.35); nt = m.node_tree; n = next(x for x in nt.nodes if x.type == "TEX_NOISE"); g = next(x for x in nt.nodes if x.type == "NEW_GEOMETRY"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55, 1.5, 9); nt.links.new(g.outputs["Position"], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs["Vector"]); n.inputs["Distortion"].default_value = .6; return m
if name in ("crate", "sign", "signl", "cratew"):
    wd = [wood(c) for c in ("#c48a48", "#b0763a", "#d39c5c", "#a86c34")]; q = random.Random(2)
    if name == "crate":
        W, H = 640, 560; bk = mat("#3a2010", .9); box(-1.5, 1.5, -1.1, 1.1, -1.05, 1.05, bk, 0)
        for k in range(5): z = -1.06+k*.43; box(-1.55, 1.55, -1.2, -1.08, z, z+.395, wd[(k*3+1) % 4], .03); box(-1.55+0*k, 1.55, -1.12+k*.45, -.71+k*.45, 1.05, 1.15, wd[k % 4], .03)
        for x in (-1.46, 1.46): box(x-.19, x+.19, -1.32, -1.18, -1.12, 1.16, wd[1], .035)
        for z in (-1.0, 1.05): box(-1.66, 1.66, -1.3, -1.16, z-.13, z+.13, wd[2], .035)
        for x in (-1, 1):
            for z in (-1, 1.05): box(x*1.5-.24, x*1.5+.24, -1.37, -1.28, z-.19, z+.19, brass, .04); [ball((x*1.5+a, -1.38, z), .045, gold, n=12) for a in (-.12, .12)]
        box(-1.14, 1.14, -1.3, -1.2, -.5, .56, mat("#fffaf0", .85, noise=.04, nscale=2), .04)
        rp = mat("#e2c892", .95, bump=.5, nscale=30); [cable([(d*1.5, -.1, 1.15), (d*.06, -.1, 2.25)], .06, rp) for d in (-1, 1)]; [cable([(d*1.5, -1.0, 1.18), (d*1.5, 1.0, 1.18)], .055, rp) for d in (-1, 1)]; torus((0, -.1, 2.32), .12, .055, rp, (pi/2, 0, 0)); ortho((0, -20, 6.4), (0, 0, .42), 4.15)
    elif name == "cratew":  # wider, so that long answers fit its label
        W, H = 800, 640; box(-2.12, 2.12, -1.1, 1.1, -1.05, 1.05, mat("#3a2010", .9), 0)
        for k in range(5): z = -1.06+k*.43; box(-2.17, 2.17, -1.2, -1.08, z, z+.395, wd[(k*3+1) % 4], .03); box(-2.17, 2.17, -1.12+k*.45, -.71+k*.45, 1.05, 1.15, wd[k % 4], .03)
        for x in (-2.08, 2.08): box(x-.17, x+.17, -1.32, -1.18, -1.12, 1.16, wd[1], .035)
        for z in (-1.0, 1.05): box(-2.26, 2.26, -1.3, -1.16, z-.13, z+.13, wd[2], .035)
        for x in (-1, 1):
            for z in (-1, 1.05): box(x*2.1-.22, x*2.1+.22, -1.37, -1.28, z-.19, z+.19, brass, .04); [ball((x*2.1+a, -1.38, z), .045, gold, n=12) for a in (-.1, .1)]
        box(-1.86, 1.86, -1.3, -1.2, -.56, .6, mat("#fffaf0", .85, noise=.04, nscale=2), .04)
        rp = mat("#e2c892", .95, bump=.5, nscale=30); [cable([(d*2.0, -.1, 1.15), (d*.06, -.1, 1.95)], .06, rp) for d in (-1, 1)]; [cable([(d*2.0, -1.0, 1.18), (d*2.0, 1.0, 1.18)], .055, rp) for d in (-1, 1)]; torus((0, -.1, 2.02), .12, .055, rp, (pi/2, 0, 0)); ortho((0, -20, 6.4), (0, 0, .3), 3.95)
    elif name == "signl":  # the tall one down the left of the TV, four planks
        W, H = 1300, 560; box(-3.0, 3.0, 0, .3, -1.05, 1.05, mat("#3a2010", .9), 0)
        for k in range(4): z = -1.12+k*.56; box(-3.12+.1*(k % 2), 3.12-.09*(k == 2), -.2, .1, z, z+.535, wd[(k*3+1) % 4], .05)
        for x in (-2.72, 2.72): box(x-.12, x+.12, -.32, -.18, -1.24, 1.24, brass, .04); [ball((x, -.34, z), .055, gold, n=12) for z in (-.84, -.28, .28, .84)]
        ortho((0, -20, 2.2), (0, 0, 0), 2.8)
    else:
        W, H = 1400, 300; box(-6.1, 6.1, 0, .3, -.78, .78, mat("#3a2010", .9), 0)
        for k in range(3): z = -.84+k*.56; box(-6.25+.12*(k % 2), 6.25-.1*(k == 2), -.2, .1, z, z+.535, wd[(k*2+1) % 4], .05)
        for x in (-5.7, 5.7): box(x-.16, x+.16, -.32, -.18, -.95, .95, brass, .04); [ball((x, -.34, z), .06, gold, n=12) for z in (-.6, 0, .6)]
        ortho((0, -20, 2.2), (0, 0, 0), 2.75)
    sky([(0, "#ffd0b0"), (1, "#a8c4ff")], .8); light("AREA", (-4, -7, 7), (0, 0, 0), 620, "#ffe6c0", 4); light("AREA", (5, -5, 0), (0, 0, 0), 120, "#9fd8ff", 4)
bpy.context.scene.render.film_transparent = True
render(f"{out}/{name}.png", W, H, scale, spp, 0 if name.startswith("sea") else .1, LOOK, P, "AgX" if name.startswith("sea") else "Khronos PBR Neutral")
