# Sound Check, second round of ideas. python scenes.py <name> <scale%> <samples> <outdir>    worlds: disc, opera, lava, each with 1 (question) or 2 (stakes moment)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
W, H = 1600, 900; reset(); P = {}; EXPO = 0; PH = False
G, N = name[:-1], name[-1]; cos, sin, pi = math.cos, math.sin, math.pi
gold = mat("#e0a63c", .24, 1); brass = mat("#c98f3a", .32, 1); steel = mat("#aab6bc", .3, 1); dark = mat("#15161c", .45)
XS = [-7.35+i*2.1 for i in range(8)]                     # where eight players stand
def lathe(prof, m, n=96, loc=(0, 0, 0)):
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for p in me.polygons: p.use_smooth = True
    return o
def ground(f, x0, x1, y0, y1, m, nx=120, ny=90):
    V = [(x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny) for j in range(ny+1) for i in range(nx+1)]; me = bpy.data.meshes.new("g"); me.from_pydata([(x, y, f(x, y)) for x, y in V], [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new("g", me))
def cable(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(q, "co", (*p, 1)) for q, p in zip(s.points, pts)]; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def bulbs(p, q, n, sag, c="#ffd98a", r=.09, e=14):
    p, q = Vector(p), Vector(q); L = [p.lerp(q, i/n)-Vector((0, 0, sag*4*(i/n)*(1-i/n))) for i in range(n+1)]; cable(L, .02, dark); m = mat(c, emit=e)
    for a in L[1:-1]: ball(a-Vector((0, 0, r)), r, m, n=12)
def dup(o, loc, rot=None, s=None):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc
    if rot: k.rotation_euler = rot
    if s: k.scale = s if hasattr(s, "__len__") else (s, s, s)
    return k
def tex(fn, w=256, h=256): y, x = np.mgrid[0:h, 0:w]; return fn(x/w, y/h).astype(np.float32)
col = lambda c: np.array(lin(c), np.float32)
def words(t, loc, size, m, rot=(pi/2, 0, 0), ex=.03):
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.size = size; c.extrude = ex; c.align_x = "CENTER"; c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = rot; return o
def tvcam(z=4.9, to=2.95, lens=34): camera((0, -19, z), (0, 0, to), lens)
def stars(n, r=60, c="#ffffff", zmin=2):
    m = mat(c, emit=6); s = ball((0, 0, -500), 1, m, n=8)
    for _ in range(n): a = R.uniform(.12*pi, .88*pi); z = R.uniform(zmin, 40); dup(s, (r*cos(a), r*sin(a), z), s=R.choice((.05, .07, .07, .12)))

def player(i, p): P[f"p{i}"] = p; P[f"u{i}"] = (p[0], p[1], p[2]+1)      # u = one unit up, so the page knows how big to draw the chip
def wave(c, c2, scale, emit=0, rough=.5, dist=2):
    """molten rock: dark crust with glowing cracks"""
    m = bpy.data.materials.new("lava"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 5; n.inputs["Distortion"].default_value = dist; nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = .47; e[0].color = (*lin(c), 1); e[1].position = .68; e[1].color = (*lin(c2), 1); k = e.new(.56); k.color = (*lin("#e03206"), 1); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"]); nt.links.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit; b.inputs["Roughness"].default_value = rough; return m

# ============ A record the size of a football pitch, spinning above the clouds ============
if G == "disc":
    fast = N == "2"; sky([(0, "#ffb45a"), (.06, "#ff7a5a"), (.2, "#c23a9a"), (.5, "#4a1a9a"), (1, "#1a0a4a")] if not fast else [(0, "#ff5a4a"), (.07, "#d0246a"), (.22, "#6a1490"), (.5, "#240a5a"), (1, "#0c0428")], .9)
    ball((-33, 120, 12), 8, mat("#ffe2a0", emit=4)).visible_glossy = False
    cl = [mat(c, .95) for c in (("#fff0ea", "#ffdcd8", "#ffd0e4") if not fast else ("#ffc0dc", "#e0a0e8", "#c898f0"))]; b0 = [ball((0, 0, -300), 1, m, n=20) for m in cl]
    for i in range(520):
        y = R.uniform(-4, 95); x = R.uniform(-1, 1)*(18+y*.75); r = R.uniform(1.2, 3.4)*(1+y*.012); dup(b0[i % 3], (x, y, -7.5+R.uniform(-1.2, 1.0)), s=(r*1.1, r, r)); dup(b0[(i+1) % 3], (x+r*.9, y-.3, -7.6), s=r*.7)
    for cx, cy, cz in ((-24, 45, 6), (22, 50, 9), (-12, 70, 13), (34, 60, 3)): [dup(b0[R.randrange(3)], (cx+R.uniform(-5, 5), cy, cz+R.uniform(-.6, 1.2)), s=R.uniform(1.2, 2.4)) for _ in range(12)]
    # the record: real grooves, three gaps between the songs, a label
    v = bpy.data.materials.new("vinyl"); v.use_nodes = True; nt = v.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin("#0d0b14"), 1); b.inputs["Roughness"].default_value = .22; b.inputs["Coat Weight"].default_value = .6; t = nt.nodes.new("ShaderNodeTexCoord"); w = nt.nodes.new("ShaderNodeTexWave"); w.wave_type = "RINGS"; w.rings_direction = "Z"; w.inputs["Scale"].default_value = 2.6; w.inputs["Distortion"].default_value = 0; bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .55; bp.inputs["Distance"].default_value = .05; nt.links.new(t.outputs["Object"], w.inputs["Vector"]); nt.links.new(w.outputs[1], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    RR = 8.7; tilt = (0, 0, 0) if not fast else (0, .13, 0)
    def rec():
        lathe([(0, -.28), (RR-.1, -.28), (RR, -.14), (RR-.1, .02), (0, .02)], v, 160); gap = mat("#2a2338", .12, coat=1)
        for r in (6.75, 4.9): lathe([(r-.09, .02), (r-.09, .04), (r+.09, .04), (r+.09, .02)], gap, 160)
        lb = mat("#f0b02a" if not fast else "#e02a4a", .5, coat=.4); lathe([(0, .07), (3.1, .07), (3.1, .02)], lb, 120); torus((0, 0, .07), 2.75, .035, mat("#fff4dc", .5)); lathe([(0, .5), (.12, .5), (.2, .35), (.2, .05)], steel, 48); lathe([(.24, .09), (.42, .09), (.42, .07)], mat("#fff4dc", .5), 48)
        words("33" if not fast else "78", (-1.45, -.35, .1), 1.5, mat("#2a1040" if not fast else "#fff4dc", .5), (0, 0, 0), .01); words("RPM", (1.45, -.2, .1), .8, mat("#2a1040" if not fast else "#fff4dc", .5), (0, 0, 0), .01)
    e = group(new(rec), (0, 1.5, 0), tilt)
    # gold arm sweeping in from the back right
    s = lambda x, y, z: (x, y, z-(x*math.tan(.13) if fast else 0)); lathe([(1.5, -9), (1.5, .6), (1.2, 1.0), (.55, 1.1), (.55, 2.2), (0, 2.3)], mat("#ffcf6a", .3, .75, coat=.5), loc=(13.2, 12, 0)); cable([(13.6, 13.5, 2.2), (13.2, 12, 2.2), (10.6, 8.2, 2.0), (7.0, 4.6, 1.6), (5.2, 3.6, 1.0) if not fast else (5.2, 3.6, .7)], .2, gold); cyl((13.5, 13.1, 2.2), (14.2, 15.6, 2.2), .75, steel, b=.1)
    q = (5.0, 3.5, .75 if not fast else .1); o = box(-.75, .75, -.42, .42, -.2, .22, gold, .1); o.location = q; o.rotation_euler = (0, .25, .5); cyl((q[0]-.35, q[1]-.15, q[2]-.15), (q[0]-.45, q[1]-.2, q[2]-.75), .1, mat("#ff4a3a", emit=4), .02)
    def on(i, r, a): x, y = r*cos(math.radians(a)), 1.5+r*sin(math.radians(a)); player(i, (x, y, .05-(x*math.tan(.13) if fast else 0)))
    if not fast: [on(i, r, a) for i, r, a in ((0, 4.0, 205), (1, 4.2, 285), (2, 5.9, 238), (3, 4.2, 246), (4, 5.9, 180), (5, 7.8, 318), (6, 5.9, 300), (7, 4.2, 335))]
    else:
        [on(i, r, a) for i, r, a in ((0, 5.9, 200), (1, 4.2, 262), (3, 5.9, 262), (4, 7.8, 222), (7, 7.8, 300))]; player(5, (11.6, -1.5, 1.0)); player(6, (10.6, 1.4, 3.6)); player(2, (8.6, -.6, -1.1))
    light("AREA", (0, -12, 11), (0, 0, 0), 1700, "#ffe6d8", 12, 4).visible_glossy = False; light("SUN", (-3, -10, 14), (0, 0, 0), 2.6 if not fast else 1.7, "#ffd8d0", 8).visible_glossy = False; light("AREA", (-10, 26, 16), (0, 1, 0), 2600, "#ffb070" if not fast else "#ff4a6a", 12, 5).visible_glossy = False; light("SUN", (-6, 40, 12), (0, 0, 0), 2.2, "#ffb078", 4).visible_glossy = False; camera((0, -19, 6.9), (0, 2, .75), 33)

# ============ The haunted opera house ============
if G == "opera":
    boo = N == "2"; sky([(0, "#2a0a14"), (1, "#14040c")], .5); red = mat("#a3122c", .8, noise=.15, nscale=2); cream = mat("#e8cfa0", .5, coat=.3); wall = mat("#5a1420", .75, noise=.2, nscale=1.5); flame = mat("#ffc25a", emit=26); wax = mat("#fff0d0", .5, emit=.3); blk = mat("#12060a", .9)
    def swag(x0, x1, y, z0, z1, m, f=2.2, a=.3):
        n = int((x1-x0)*18); k = 14; V = [(x0+(x1-x0)*i/n, y+a*sin(i/18*f*pi)*(.6+.4*(1-j/k)), z0+(z1-z0)*j/k) for j in range(k+1) for i in range(n+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k) for i in range(n)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; link(bpy.data.objects.new("cu", me))
    # stage
    box(-6, 6, 7, 16, -1.6, -.5, mat("#6b3a1c", .3, coat=.7, noise=.3, nscale=2), .06); swag(-5.6, 5.6, 9.5, -.5, 9.6, red); box(-5.7, 5.7, 6.7, 7.1, -1.7, -.42, gold, .1)
    for i in range(11): x = -5+i; ball((x, 6.75, -.25), .2, mat("#ffd890", emit=9), (1, .8, 1), 16); lathe([(.26, 0), (.3, .22), (.2, .22), (.2, 0)], gold, 24, loc=(x, 6.65, -.45))
    for d in (-1, 1):
        cyl((d*5.7, 7.4, -1.6), (d*5.7, 7.4, 8.4), .42, gold); [torus((d*5.7, 7.4, z), .46, .12, gold) for z in (-.2, 1.2, 7.4, 8.3)]
    for k in range(5): swag(-5.8+k*2.32, -5.8+(k+1)*2.32, 7.6, 8.0-.5*(k % 2 == 0), 10.5, red, 3.2, .16)
    box(-6.4, 5.9, 7.0, 7.6, 8.4, 8.9, gold, .1)
    # stalls: rows of empty red seats
    sm = mat("#8e1226", .7)
    for r in range(4):
        for i in range(-7, 8): x = i*1.05+(r % 2)*.5; y = 4.6-r*2.1; box(x-.42, x+.42, y, y+.3, -2.4, -1.35, sm, .16); box(x-.46, x+.46, y-.02, y+.32, -1.42, -1.33, gold, .04)
    box(-20, 20, -20, 16, -2.9, -2.6, mat("#2a0a12", .9), 0)
    # eight boxes, four a side
    spots = [(-8.15, -1.0, 3.6), (-6.35, 4.2, 4.2), (-8.15, -1.0, -.7), (-6.35, 4.2, -.4)]; spots += [(-x, y, z) for x, y, z in spots]; out_ = {5, 6, 2} if boo else set()
    lights_on = [3, 3, 1, 2, 3, 1, 2, 3] if not boo else [3, 2, 0, 1, 3, 0, 0, 2]
    for i, (x, y, z) in enumerate(spots):
        gone = lights_on[i] == 0; r = 1.35
        box(x-1.9, x+1.9, y+1.5, y+1.8, z-3, z+4.6, wall, .02); box(x-1.25, x+1.25, y+1.35, y+1.55, z-.6, z+2.35, blk if gone else mat("#7a2a1a", .9), .3); [cyl((x+d*1.62, y+1.35, z-2.2), (x+d*1.62, y+1.35, z+2.9), .17, gold) for d in (-1, 1)]; box(x-1.95, x+1.95, y+1.0, y+1.6, z+2.75, z+3.05, gold, .08)
        for d in (-1, 1): swag(min(x+d*1.45, x+d*.75), max(x+d*1.45, x+d*.75), y+1.2, z-.5, z+2.6, red if not gone else mat("#3a1420", .9), 4, .1)
        lathe([(0, -1.25), (.35, -1.2), (r*.9, -.7), (r, -.5), (r, .0), (r+.1, .05), (r+.1, .18), (r-.08, .18), (r-.08, -.5), (0, -.5)], cream if not gone else mat("#8a7c80", .7), 72, loc=(x, y+.9, z)); torus((x, y+.9, z+.12), r+.06, .075, gold); torus((x, y+.9, z-.48), r+.03, .06, gold)
        for k in range(7): a = pi+pi*(k+.5)/7; ball((x+(r+.02)*cos(a), y+.9+(r+.02)*sin(a), z-.22), .1, gold, n=14)
        for k in range(3): # three candles on the rail
            a = -pi/2+(k-1)*.62; cx, cy = x+(r+.02)*cos(a), y+.9+(r+.02)*sin(a); lathe([(.17, 0), (.17, .04), (.07, .06), (0, .06)], gold, 20, loc=(cx, cy, z+.18)); h = .42; cyl((cx, cy, z+.2), (cx, cy, z+.2+h), .062, wax, n=16)
            if k < lights_on[i]: ball((cx, cy, z+.2+h+.13), .1, flame, (1, 1, 1.9), 12)
            else: cyl((cx, cy, z+.2+h), (cx, cy, z+.26+h), .012, blk, n=6)
        light("POINT", (x, y-.6, z+1.6), (0, 0, 0), 12+22*lights_on[i] if not gone else 14, "#ffb868" if not gone else "#6fb0ff", .3); player(i, (x, y+.25, z+.78)); P[f"b{i}"] = (x, y-.5, z-.35)
    # the chandelier
    cz = 8.6; C = mat("#e6f0ff", .02, coat=1, trans=.7); cyl((0, 4, cz+1.2), (0, 4, 14), .05, gold); lathe([(0, 1.5), (.3, 1.3), (.16, .7), (.42, .2), (.2, -.3), (0, -.5)], gold, 48, loc=(0, 4, cz))
    for r, z, n in ((2.7, 0, 16), (1.6, .75, 10)):
        torus((0, 4, cz+z), r, .07, gold)
        for i in range(n): a = 2*pi*i/n; x, y = r*cos(a), 4+r*sin(a); cyl((x, y, cz+z), (x, y, cz+z+.38), .05, wax, n=10); ball((x, y, cz+z+.5), .085, flame, (1, 1, 1.8), 10); [ball((x, y, cz+z-.18-.2*k), .085-.012*k, C, n=10) for k in range(3)]; cable([(x, y, cz+z), (x*.5, 4+(y-4)*.5, cz+z-.35), (0, 4, cz+z+.1)], .035, gold); [ball((x*(1-t*.0), y, cz+z), .001, C, n=4) for t in ()]
    light("POINT", (0, 3.4, cz-.4), (0, 0, 0), 1000 if not boo else 520, "#ffcf8a", .8); light("AREA", (0, -3, 9), (0, 9, 3), 700 if not boo else 420, "#ffd0a0", 6); light("SPOT", (0, -6, 11), (0, 9, 2), 1200 if not boo else 700, "#ffe0c0", .6, spot=38, blend=.6); light("AREA", (0, -14, 7), (0, 2, 2), 1100 if not boo else 800, "#ffc8a8" if not boo else "#9a9aff", 14, 5); P["ph"] = (0, 6.5, -.4)
    if boo: [smoke((x, 5, -1.0), (4.6, 3, 1.1), .7, "#a8c0ff", 1.2, i) for i, x in enumerate((-5, 0, 5))]
    tvcam(4.6, 3.3, 32)

# ============ Speaker stacks in a lake of lava ============
if G == "lava":
    hot = N == "2"; sky([(0, "#ff7a2a"), (.08, "#e0402a"), (.25, "#7a1a4a"), (1, "#1c0a34")], .8); lz = -1.0 if not hot else -.05
    lv = wave("#16060a", "#ff9a1a", .42, 1.5, .6, 1.2); box(-60, 60, -20, 70, lz-1, lz, lv, 0).visible_diffuse = False; rk = mat("#2c2230", .9, noise=.4, nscale=.8, bump=.6); rk2 = mat("#4a2c34", .9, noise=.4, nscale=.8, bump=.6)
    # the volcano
    n = 120; hv = lambda x, y: 0; V = lathe([(24, -3), (15, 3), (8.5, 9), (4.6, 14.5), (3.6, 15), (2.8, 13.5), (0, 13)], rk2, 128, loc=(6, 52, 0)); tx = bpy.data.textures.new("v", "CLOUDS"); tx.noise_scale = 3; sb = V.modifiers.new("s", "SUBSURF"); sb.levels = sb.render_levels = 3; d = V.modifiers.new("d", "DISPLACE"); d.texture = tx; d.strength = 3; d.texture_coords = "GLOBAL"
    glow = mat("#ff7010", emit=3); q = random.Random(5)
    for a0 in (-1.9, -1.45, -1.1):
        L = []; a = a0
        for r, z in ((3.6, 15.4), (5.2, 13.6), (7, 11), (9.5, 8.4), (12, 6), (15.6, 3), (20, .3)): a += q.uniform(-.09, .09); L.append((6+(r+1.0)*cos(a), 52+(r+1.0)*sin(a), z+.6))
        cable(L, .24, glow)
    for i in range(26): t = i/25; ball((6+q.uniform(-1, 1)*(1+t*6), 50, 15+t*8*q.uniform(.4, 1)), q.uniform(.18, .5), glow, n=12)
    [smoke((6+k*3.2, 54, 21+k*1.6), (6+k, 4, 3.4), 1.3, "#6a4a5a", 1.2, k, .25, "#ff6a2a") for k in range(3)]
    for i in range(26): d = -1 if i % 2 else 1; y = 2+i*1.5; rock((d*(12.6+R.uniform(0, 5)+y*.35), y, lz-.4), (2.2, 2, R.uniform(1.6, 5)), rk, sub=4, k=.7)
    # the stacks
    cc = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]; n = [2, 4, 1, 3, 2, 3, 1, 4] if not hot else [3, 5, 1, 4, 2, 4, 1, 4]; hh = .92
    cone = mat("#17131c", .45, coat=.4); ringm = mat("#d8dbe2", .25, 1)
    for i, x in enumerate(XS):
        x *= .96; y = 0; z = -1.2; wob = 0; body = mat(cc[i], .35, coat=.8); fl = hot and i in (2, 6)
        for k in range(n[i]):
            ox = R.uniform(-.07, .07); a = R.uniform(-.05, .05)
            def cube():
                box(-.74, .74, -.55, .55, 0, hh-.03, body, .1)
                for px, r in ((-.28, .33), (.4, .19)): lathe([(r, 0), (r, .06), (r*.86, .07), (r*.8, .0), (r*.35, -.08), (0, -.02)], cone, 48, loc=(0, 0, 0)).matrix_world = __import__("mathutils").Matrix.Translation((px, -.56, hh*.5)) @ __import__("mathutils").Matrix.Rotation(pi/2, 4, "X"); torus((px, -.6, hh*.5), r, .028, ringm, (pi/2, 0, 0))
            group(new(cube), (x+ox, y, z+k*hh), (0, .22*(1 if i == 2 else -1) if fl else 0, a))
        player(i, (x, y-.1, z+n[i]*hh)); P[f"a{i}"] = (x, y-.6, z+(n[i]-.5)*hh)
    light("AREA", (0, -11, 9), (0, 0, 1), 1500, "#ffe0cc", 14, 4); light("AREA", (0, -4, lz+.1), (0, 0, 6), 160, "#ff6a1a", 16, 3); light("AREA", (4, 12, 6), (0, 0, 1), 1200, "#ff7a3a", 14, 4); tvcam(4.9, 2.95)
if True: render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
