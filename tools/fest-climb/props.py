# The intro film's props and its little stage (site/js/lib/typfilm.js): python props.py <loo|drums|mic|stage|deck|crowd|puff> <outdir>
# Each one is packed at the end into site/brand/take-your-pick/film/<name>.webp. Needs pip bpy, fonttools and brotli.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, "../../site")
name, out = sys.argv[1:3]; big = float(sys.argv[3]) if len(sys.argv) > 3 else 1; reset(); PI = math.pi
from fontTools.ttLib import TTFont
f = TTFont(f"{SITE}/fonts/shrikhand.woff2"); f.flavor = None; f.save(f"{out}/{name}-font.ttf"); FONT = bpy.data.fonts.load(f"{out}/{name}-font.ttf")
def words(t, loc, size, m, ex=.012, rot=(PI/2, 0, 0), off=0):
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.font = FONT; c.size = size; c.extrude = ex; c.bevel_depth = ex*.4; c.offset = off; c.align_x = "CENTER"; c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = rot; return o
def lathe(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), n=128):
    """a turned shape: prof = [(radius, height)]"""
    v = [(r*math.cos(2*PI*k/n), r*math.sin(2*PI*k/n), z) for r, z in prof for k in range(n)]; L = len(prof)
    fc = [(a*n+k, a*n+(k+1) % n, (a+1)*n+(k+1) % n, (a+1)*n+k) for a in range(L-1) for k in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], fc); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True]*len(fc)); me.update(); o = link(bpy.data.objects.new("l", me)); o.location = loc; o.rotation_euler = rot; bev(o, .006, 2); return o
def wire(pts, r, m, closed=False, smooth=True):
    c = bpy.data.curves.new("w", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new("NURBS" if smooth else "POLY"); s.points.add(len(pts)-1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = closed; s.use_endpoint_u = True; s.order_u = 4; c.materials.append(m); return link(bpy.data.objects.new("w", c))
def sparkle(a, b):
    """glitter drum wrap: thousands of little flakes, each catching the light its own way"""
    m = mat(a, .22, .75, coat=1); nt = m.node_tree; p = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeTexCoord"); v = nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 46; nt.links.new(g.outputs["Object"], v.inputs["Vector"])
    s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(v.outputs["Color"], s.inputs[0]); r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = (*lin(a), 1); e[1].color = (*lin(b), 1); e[0].position = .35; e[1].position = 1; nt.links.new(s.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs["Base Color"])
    n = nt.nodes.new("ShaderNodeNormalMap"); n.inputs["Strength"].default_value = .35; n.space = "TANGENT"; bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .25; bp.inputs["Distance"].default_value = .02; nt.links.new(s.outputs[1], bp.inputs["Height"]); nt.links.new(bp.outputs[0], p.inputs["Normal"]); nt.nodes.remove(n); return m
def cymbal_mat():
    m = mat("#ffcf5e", .27, 1, emit=.1); nt = m.node_tree; p = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeTexCoord"); w = nt.nodes.new("ShaderNodeTexWave"); w.wave_type = "RINGS"; w.rings_direction = "Z"; w.inputs["Scale"].default_value = 11; w.inputs["Distortion"].default_value = .25; nt.links.new(g.outputs["Object"], w.inputs["Vector"])
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .16; b.inputs["Distance"].default_value = .02; nt.links.new(w.outputs[1], b.inputs["Height"]); nt.links.new(b.outputs[0], p.inputs["Normal"]); return m
white = mat("#f3f1ec", .35, coat=.4); black = mat("#111217", .3, coat=.6); rubber = mat("#17181d", .7); chrome = mat("#dfe4ea", .09, 1); satin = mat("#b9c0c8", .28, 1); gold = mat("#ffc23f", .24, 1, emit=.12); plum = mat("#4a1161", .4, coat=.5)
def planks(x0, x1, y0, y1, z, w=.62, along="x", cols=("#b8743c", "#a86431", "#c4824a", "#9b5a2b")):
    k = 0; ms = [mat(c, .38, coat=.35, noise=.35, nscale=5, bump=.05) for c in cols]; a, b = (y0, y1) if along == "x" else (x0, x1)
    while a < b-.01:
        c = min(a+w-.025, b); m = ms[R.randrange(4)]; box(*((x0, x1, a, c) if along == "x" else (a, c, y0, y1)), z-.18, z, m, .015); a += w; k += 1
def studio(k=1, warm="#fff0e0", rim="#ff9a5c", cool="#c77dff"):
    light("AREA", (-5, -8, 9), (0, 0, 2), 1050*k, warm, 3.5, 5); light("AREA", (7, -7, 3.5), (0, 0, 2), 330*k, cool, 2, 7); light("AREA", (-8, 2, 4), (0, 0, 2), 500*k, rim, 1.5, 7); light("AREA", (6, 7, 7), (0, 0, 2.4), 1200*k, rim, 3, 5); light("AREA", (0, -14, 1), (0, 0, 2), 130*k, "#ffffff", 9, 1.5); light("AREA", (0, -3, 12), (0, 0, 2), 900*k, "#fff4e2", 7, 5)
    sky([(0, "#2a1238"), (.42, "#4a2858"), (.6, "#caa6c4"), (1, "#fff1e2")], .42)
clear, size, W, H, sp = True, 1000, 900, 1100, 48
if name == "loo":
    blue = mat("#1287d6", .34, coat=.45, bump=.02, nscale=60); deep = mat("#0b62ab", .4, coat=.3, bump=.02, nscale=60); roof = mat("#f7f4ea", .3, coat=.5); red = mat("#ff1f2d", .35, emit=.6); wood = mat("#8a5a34", .7, noise=.4, nscale=4)
    for x in (-1.05, .85): box(x-.05, x+.35, -1.55, 1.5, 0, .2, wood, .03)                                           # it stands on skids
    box(-1.42, 1.42, -1.42, 1.42, .2, .42, rubber, .06); box(-1.24, 1.24, -1.2, 1.24, .4, 4.75, blue, .05)
    for x in (-1, 1):
        for y in (-1, 1): box(x*1.24-.17, x*1.24+.17, y*1.24-.17, y*1.24+.17, .4, 4.75, blue, .13)
    for k in range(6): box(-1.33, -1.2, -.86+k*.32, -.66+k*.32, .75, 3.7, deep, .05)                                     # moulded ribs down the side
    for k in range(4): box(-1.32, -1.2, -.86, .94, 4.02+k*.14, 4.09+k*.14, black, .015)
    box(-1.08, 1.08, -1.36, -1.2, .46, 4.66, white, .05); box(-.96, .96, -1.44, -1.3, .52, 4.56, blue, .06)              # the frame and the door
    box(-.78, .78, -1.475, -1.4, .7, 1.95, deep, .05); [box(-.62+k*.27, -.48+k*.27, -1.52, -1.46, .84, 1.81, blue, .03) for k in range(5)]
    for z in (.95, 2.5, 4.05): box(-1.09, -.9, -1.5, -1.36, z-.14, z+.14, satin, .02); cyl((-1.01, -1.5, z-.16), (-1.01, -1.5, z+.16), .045, chrome)
    for k in range(4): box(-.58, .58, -1.5, -1.42, 4.02+k*.12, 4.075+k*.12, black, .012, rot=(.5, 0, 0))
    v = [(r*math.sin(k*PI/5), 0, r*math.cos(k*PI/5)) for k in range(10) for r in [(.47 if k % 2 == 0 else .205)]]; me = bpy.data.meshes.new("s"); me.from_pydata(v+[(x, -.1, z) for x, y, z in v], [], [tuple(range(10)), tuple(range(19, 9, -1))]+[(k, 10+k, 10+(k+1) % 10, (k+1) % 10) for k in range(10)]); me.materials.append(gold); me.validate(); o = link(bpy.data.objects.new("s", me)); o.location = (0, -1.42, 3.42); bev(o, .03) # tonight's star
    box(-.72, .36, -1.5, -1.42, 2.2, 2.78, white, .05); words("Loo", (-.18, -1.51, 2.48), .52, plum, .015)
    box(.5, .84, -1.52, -1.42, 2.12, 2.84, satin, .05); cyl((.67, -1.5, 2.62), (.67, -1.56, 2.62), .13, chrome, b=.015); cyl((.67, -1.55, 2.62), (.67, -1.575, 2.62), .1, red); cyl((.67, -1.5, 2.32), (.67, -1.68, 2.32), .045, chrome); cyl((.72, -1.67, 2.32), (.4, -1.67, 2.32), .05, chrome, b=.02)
    box(-1.56, 1.56, -1.6, 1.56, 4.7, 4.9, roof, .09); box(-1.4, 1.4, -1.42, 1.4, 4.84, 5.2, roof, .17, rot=None); box(-1.0, 1.0, -1.0, 1.0, 5.12, 5.34, roof, .1); [box(-.75+k*.42, -.57+k*.42, -.95, .95, 5.3, 5.4, roof, .04) for k in range(4)]
    cyl((1.0, .95, 5.1), (1.0, .95, 6.05), .1, black); lathe([(.0, .22), (.2, .12), (.22, 0), (.1, -.02)], black, (1.0, .95, 6.05))
    studio(1.0); camera((-4.4, -15, 4.4), (0, 0, 3.02), 76); W, H = 900, 1450
elif name == "drums":
    shell = sparkle("#d3125f", "#ff8fc0"); skin = mat("#f8f5ee", .42, coat=.15, bump=.01, nscale=80); brass = cymbal_mat()
    def drum(p, r, d, to, lugs=8, hoop=chrome, m=shell, bass=False):
        """a proper drum: glitter shell, hoops, lugs and tension rods"""
        s = []
        def add(o): s.append(o); return o
        add(lathe([(r*.985, 0), (r, .02), (r, d-.02), (r*.985, d)], m))
        for z, up in ((d, 1), (0, -1)):
            add(lathe([(0, z+up*.035), (r*.9, z+up*.035), (r*.985, z+up*.02), (r*1.0, z)], skin))
            if bass: add(lathe([(r*1.0, z-up*.12), (r*1.06, z-up*.12), (r*1.065, z+up*.1), (r*1.05, z+up*.13), (r*.985, z+up*.12), (r*.98, z+up*.02)], hoop)); add(torus((0, 0, z+up*.0), r*1.064, .018, chrome))
            else: add(lathe([(r*1.0, z-up*.05), (r*1.075, z-up*.05), (r*1.085, z-up*.02), (r*1.045, z-up*.01), (r*1.04, z+up*.09), (r*1.0, z+up*.1), (r*.99, z+up*.03)], hoop))
        for k in range(lugs):
            a = 2*PI*(k+.5)/lugs; ca, sa = math.cos(a), math.sin(a); R1 = r*1.055
            for z, up in ((d, 1), (0, -1)):
                add(cyl((ca*R1, sa*R1, z+up*.05), (ca*R1, sa*R1, z-up*d*.36), .016*(1.4 if bass else 1), chrome, n=12)); add(cyl((ca*R1, sa*R1, z+up*.03), (ca*R1, sa*R1, z+up*.11), .032*(1.4 if bass else 1), chrome, n=8, b=.006))
                o = add(ball((ca*r*1.02, sa*r*1.02, z-up*d*.33), .06, chrome, (.9, .9, 1.7), 16)); o.rotation_euler = (0, 0, a)
        e = link(bpy.data.objects.new("e", None)); [setattr(o, "parent", e) for o in s]; e.location = p; e.rotation_euler = Vector(to).to_track_quat("Z", "Y").to_euler(); return e
    def stand(x, y, top, sp=.62):
        cyl((x, y, .32), (x, y, top), .036, chrome); cyl((x, y, .5), (x, y, top*.52), .055, chrome); cyl((x, y, top*.5), (x, y, top*.5+.16), .085, black, b=.02); ball((x+.13, y-.02, top*.5+.08), .05, chrome, (1.6, .6, 1))
        for a in (-1.2, .9, 3.0):
            q = (x+math.cos(a)*sp, y+math.sin(a)*sp); cyl((x, y, 1.0), (*q, .1), .03, chrome); cyl((x, y, .36), (x+math.cos(a)*sp*.55, y+math.sin(a)*sp*.55, .48), .022, chrome); ball((*q, .09), .075, rubber, (1.2, 1.2, .9), 16)
    def cymbal(p, r, rot, two=False):
        prof = [(.02, .19), (.07, .185), (.15, .15), (.2, .1), (.24, .088), (r*.5, .055), (r*.85, .008), (r, -.022), (r, -.034), (r*.5, .04), (.2, .08)]
        lathe(prof, brass, p, rot); d = Vector((0, 0, 1)); d.rotate(__import__("mathutils").Euler(rot)); q = Vector(p); cyl(q+d*.17, q+d*.25, .075, rubber, b=.02); cyl(q+d*.24, q+d*.42, .02, chrome); ball(q+d*.33, .05, chrome, (1.7, .7, .8), 16, rot)
        if two: lathe([(a, -z-.07) for a, z in prof], brass, p, rot)
    # the round riser, with bulbs round its edge
    lathe([(0, .0), (3.72, 0), (3.78, -.03), (3.78, -.1)], mat("#3a1a4c", .5, bump=.12, nscale=30, noise=.3)); lathe([(3.78, -.06), (3.86, -.06), (3.86, -.5), (3.78, -.5)], black); torus((0, 0, -.07), 3.84, .035, gold); torus((0, 0, -.49), 3.84, .035, gold)
    bulb = mat("#ffd890", .3, emit=7)
    for k in range(44): a = 2*PI*k/44; ball((math.cos(a)*3.9, math.sin(a)*3.9, -.28), .075, bulb, n=12)
    drum((0, .95, 1.42), 1.32, 1.35, (0, -1, 0), 10, black, bass=True); torus((0, -.44, 1.42), 1.1, .012, gold, (PI/2, 0, 0)); words("Ouch!", (.0, -.455, 1.46), .86, plum, .01, (PI/2, 0, 0)).rotation_euler = (PI/2, -.1, 0)
    for x in (-1, 1): cyl((x*1.15, -.05, .75), (x*1.5, -.4, .06), .035, chrome); ball((x*1.5, -.4, .07), .07, rubber, n=16)
    cyl((0, .35, 2.7), (0, .35, 3.12), .06, chrome); [cyl((0, .35, 3.05), (x*.42, .3, 3.12), .045, chrome) for x in (-1, 1)]
    drum((-.76, .42, 2.92), .62, .62, (.12, -.42, 1), 6); drum((.76, .42, 2.92), .66, .66, (-.12, -.42, 1), 6)
    drum((2.32, -.05, .62), .86, 1.15, (-.03, -.12, 1), 8); [(cyl((2.32+math.cos(a)*.93, -.05+math.sin(a)*.93, .04), (2.32+math.cos(a)*.93, -.05+math.sin(a)*.93, 1.35), .034, chrome), ball((2.32+math.cos(a)*.93, -.05+math.sin(a)*.93, .06), .07, rubber, n=16), box(2.32+math.cos(a)*.9-.07, 2.32+math.cos(a)*.9+.07, -.05+math.sin(a)*.9-.06, -.05+math.sin(a)*.9+.06, 1.0, 1.24, chrome, .02)) for a in (-2.4, -.7, 1.4)]
    drum((-2.3, -.2, 1.42), .8, .4, (.05, -.2, 1), 8, m=mat("#e8edf2", .13, 1)); stand(-2.3, -.15, 1.36, .75); [cyl((-2.3, -.15, 1.2), (-2.3+math.cos(a)*.7, -.15+math.sin(a)*.7, 1.42), .025, chrome) for a in (-2.2, -.2, 1.9)]
    st = mat("#e0ad6c", .45, coat=.3); [(cyl((-2.73+k*.16, -.85, 1.98), (-2.03+k*.34, .3, 2.13), .034, st, .022), ball((-2.03+k*.34, .3, 2.13), .045, st, n=12)) for k in (0, 1)]
    stand(-3.1, .75, 2.75, .5); cymbal((-3.1, .75, 2.75), .74, (.2, .06, 0), True); stand(-1.95, 1.35, 4.15, .7); cymbal((-1.95, 1.35, 4.15), .98, (.42, .24, 0)); stand(2.3, 1.3, 4.0, .7); cymbal((2.3, 1.3, 4.0), 1.12, (.42, -.24, 0))
    studio(1.15); camera((0, -17, 4.4), (0, 0, 1.75), 72); W, H, size = 1500, 1180, 1300
elif name == "mic":
    grille = mat("#0d0e13", .55); D, Z = Vector((0, 0, 0)), 4.55                                                             # an old crooner's microphone, all ribs and chrome
    se = lambda t, e: math.copysign(abs(t)**e, t)
    def sec(x, a=.62, b=.94, c=.5, n=40): s = max(0, 1-(abs(x)/a)**3)**(1/3); return [(x, c*s*se(math.cos(2*PI*k/n), .72), b*s**.8*se(math.sin(2*PI*k/n), .72)) for k in range(n)]
    s = [ball((0, 0, 0), 1, grille, (.555, .43, .86), 48)]
    for k in range(-6, 7): s.append(wire(sec(k*.088), .026 if k else .02, chrome, True))
    ring = lambda z, w: [(.62*max(0, 1-(abs(z)/.94)**3)**(1/3)*w*se(math.cos(2*PI*k/48), .72), .52*max(0, 1-(abs(z)/.94)**3)**(1/3)*w*se(math.sin(2*PI*k/48), .72), z) for k in range(48)]
    for z in (-.46, -.36, .06, .16): s.append(wire(ring(z, 1.02), .036, chrome, True))
    for k in range(5): s.append(wire(ring(-.15+k*.0-.12+k*.07, .99), .02, satin, True))
    for x in (-.05, 0, .05): s.append(wire([(x, -.53*max(0, 1-(abs(z)/.95)**2.6)**.5-.02, z) for z in np.linspace(-.93, .93, 30).tolist()], .034, chrome))
    s += [box(-.17, .17, -.6, -.5, -.24, -.06, gold, .04)]
    s += [lathe([(.0, -.86), (.36, -.86), (.4, -.93), (.36, -1.0), (.16, -1.04), (.14, -1.2)], chrome)]
    group(s, (0, -.12, Z), (-.3, 0, .28)); ball((0, .06, Z-1.18), .15, chrome); cyl((-.2, .06, Z-1.18), (.2, .06, Z-1.18), .1, satin, b=.02); lathe([(.1, 0), (.13, -.05), (.13, -.3), (.09, -.36), (.075, -.4)], chrome, (0, .06, Z-1.24))
    cyl((0, .06, 1.7), (0, .06, Z-1.5), .055, chrome); cyl((0, .06, .2), (0, .06, 1.75), .078, chrome); lathe([(.08, 0), (.13, .02), (.135, .3), (.1, .36), (.06, .38)], black, (0, .06, 1.62)); torus((0, .06, 1.68), .135, .02, gold); torus((0, .06, 1.9), .137, .02, gold)
    lathe([(.08, .5), (.12, .42), (.2, .36), (.5, .27), (.84, .2), (.93, .15), (.95, .07), (.93, 0), (0, 0)], chrome, (0, .06, 0)); torus((0, .06, .245), .62, .02, gold)
    wire([(.0, .2, Z-1.1), (.1, .45, Z-1.3), (.22, .3, Z-1.9), (-.2, .05, Z-2.4), (-.08, -.12, Z-2.7), (.2, .0, Z-3.0), (.05, .24, Z-3.3), (-.2, .05, Z-3.6), (.1, -.15, Z-3.9), (.6, -.3, .32), (1.0, -.1, .1), (1.5, .3, .05)], .035, rubber)
    studio(1.0); camera((-1.6, -15, 4.2), (.1, 0, 2.78), 84); W, H = 700, 1450
elif name == "stage":                                                                                                # the little stage the acts try out on: boards, a curtain and lamps
    clear = False; velvet = mat("#8f1048", .72); velvet.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = .12; n = 520; fold = lambda x: .3*math.sin(x*3.1+.5*math.sin(x*.9))+.09*math.sin(x*7.7)
    def curtain(x0, x1, y, z0, z1, m, amp=1, pull=0): v = [(x+pull*(1-abs(2*(z-z0)/(z1-z0)-1))*.0, y+fold(x)*amp*(1.15-.3*(z-z0)/(z1-z0)), z) for z in np.linspace(z0, z1, 14) for x in np.linspace(x0, x1, n)]; me = bpy.data.meshes.new("c"); me.from_pydata([tuple(map(float, q)) for q in v], [], [(a*n+k, a*n+k+1, (a+1)*n+k+1, (a+1)*n+k) for a in range(13) for k in range(n-1)]); me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); me.materials.append(m); link(bpy.data.objects.new("c", me))
    curtain(-11, 11, 5.6, 0, 10, velvet); dark = mat("#4a0d5c", .7); curtain(-11, -6.6, 3.4, 0, 10, dark, 1.2); curtain(6.6, 11, 3.4, 0, 10, dark, 1.2); planks(-12, 12, -9, 6, 0, .7)
    for z, y in ((7.35, 1.6), (6.75, 1.6), (7.05, 2.1)): cyl((-12, y, z), (12, y, z), .055, satin)
    for k in range(-13, 14): cyl((k*.85, 1.6, 6.75), (k*.85+.42, 1.6, 7.35), .03, satin); cyl((k*.85+.42, 1.6, 7.35), (k*.85+.85, 1.6, 6.75), .03, satin)
    for k, c in zip((-5.4, -3.2, 3.2, 5.4), ("#ff5fa8", "#ffb347", "#ffb347", "#ff5fa8")):
        d = Vector((-k*.12, -.75, -1)).normalized(); p = Vector((k, 1.3, 6.45)); cyl(p-d*.1, p+d*.62, .2, black, .3, b=.02); cyl(p+d*.6, p+d*.63, .27, mat(c, .3, emit=9)); cyl((k, 1.5, 6.8), p, .05, black); light("SPOT", p+d*.8, (-k*.25, 2.2, 0), 2600, c, .15, spot=46, blend=.6)
    for x in (-7.3, 7.3):
        for z in (0, 1.75): box(x-1.05, x+1.05, 1.4, 2.6, z+.05, z+1.72, black, .06); lathe([(.72, 0), (.7, .08), (.55, -.02), (.25, -.14), (.22, -.06), (0, .02)], rubber, (x, 1.36, z+.78), (PI/2, 0, 0)); torus((x, 1.36, z+.78), .72, .035, chrome, (PI/2, 0, 0)); box(x-.75, x+.75, 1.34, 1.42, z+1.56, z+1.64, rubber, .02)
    light("AREA", (0, -9, 9), (0, 3, 1.5), 1500, "#ffd9b0", 7, 3); light("SPOT", (0, -9, 10), (0, 1, 0), 5200, "#fff2dc", .4, spot=30, blend=.5); sky([(0, "#2a0d38"), (1, "#5a2a6a")], .5); camera((0, -15.5, 3.6), (0, 0, 3.25), 34); W, H, size, sp = 1600, 900, 1600, 40
elif name == "deck":                                                                                                 # the front corner of the main stage, for diving off
    planks(-5, 2, -3, 4, 3.6, .55, "y"); box(-5, 2.08, -3.1, -2.98, 3.36, 3.63, satin, .02); box(1.98, 2.1, -3.1, 4, 3.36, 3.63, satin, .02)
    cloth = mat("#3a1454", .75)
    for k in range(34): x = -5+k*.21; cyl((x, -2.9, 0), (x, -2.9, 3.38), .115, cloth, n=20)
    for k in range(32): y = -2.9+k*.21; cyl((1.88, y, 0), (1.88, y, 3.38), .115, cloth, n=20)
    for x, r in ((-1.9, .1), (-4.0, .1)):
        s = new(box, -.8, .8, -.5, .5, 0, .82, black, .07); s += new(box, -.7, .7, -.56, -.48, .1, .72, rubber, .03); s += [torus((-.32, -.55, .41), .25, .02, satin, (PI/2, 0, 0)), torus((.38, -.55, .41), .16, .02, satin, (PI/2, 0, 0))]; group(s, (x, -2.2, 3.65), (-.35, 0, r))
    bulb = mat("#ffd890", .3, emit=7)
    for k in range(14): ball((-4.75+k*.5, -3.13, 3.49), .07, bulb, n=12)
    studio(1.6); camera((9, -14, 7.2), (-.7, 0, 2.0), 62); W, H, size = 1100, 1000, 900
elif name == "crowd":                                                                                                # the crowd from behind: chips in hats, the sunset on their edges
    clear = True; cols = ["#e5392f", "#2f6fe0", "#27a35a", "#f0a92c", "#8a3fd1", "#12a5a5"]
    N = 512; yy, xx = np.mgrid[0:N, 0:N]; X, Y = (xx+.5)/N*2-1, 1-(yy+.5)/N*2; rr = np.hypot(X, Y); an = (np.arctan2(Y, X)/(2*PI)*8) % 1
    for k, c in enumerate(cols):
        a = np.ones((N, N, 3), np.float32)*lin(c); cream = lin("#fff6e6"); a[(rr > .7) & (an < .36)] = cream; a[(rr < .7) & (rr > .665)] = cream; a[(rr < .5) & (rr > .475)] = cream; a = np.where(a > 0, a, a); srgb = np.where(a <= .0031308, a*12.92, 1.055*np.power(a, 1/2.4)-.055)
        m = texmat(srgb, .38); nt = m.node_tree; m.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = .4; tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.5, .5, .5); mp.inputs["Location"].default_value = (.5, .5, 0); t = [q for q in nt.nodes if q.type == "TEX_IMAGE"][0]; nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0])
        x = (k-2.5)*3; o = lathe([(0, .16), (.66, .16), (.68, .2), (.94, .2), (1, .14), (1, -.14), (.94, -.2), (0, -.2)], m, (x, 0, 1), (PI/2, 0, 0)); hat = [mat(c, .8, bump=.1, nscale=20) for c in ("#ff5fa8", "#ffd23f", "#3fc7ff")]
        if k == 0: lathe([(.0, 1.05), (.12, .85), (.5, .02), (.5, 0)], hat[1], (x+.12, 0, 1.86), (0, .15, 0)); ball((x+.27, 0, 2.9), .13, hat[0])
        if k == 2: lathe([(0, .52), (.44, .5), (.55, .4), (.62, .1), (1.0, -.16), (1.0, -.2), (.6, .02)], hat[0], (x, 0, 1.74), (.05, -.08, 0))
        if k == 3: lathe([(0, .6), (.3, .55), (.56, .3), (.66, 0), (.7, -.02), (.7, -.22), (.6, -.22)], hat[2], (x, 0, 1.78)); ball((x, 0, 2.48), .19, white)
        if k == 5: [(torus((x+s*.42, 0, 2.16), .2, .07, hat[0], (PI/2, 0, 0))) for s in (-1, 1)]
    light("AREA", (0, 9, 8), (0, 0, 1), 2200, "#ff9a4d", 16, 4); light("AREA", (-12, 4, 3), (0, 0, 1), 700, "#ff6fa0", 3, 5); light("AREA", (0, -14, 9), (0, 0, 1), 1100, "#b98cff", 14, 4); sky([(0, "#2a0d38"), (1, "#7a4a9a")], .5)
    c = camera((0, -20, 2.4), (0, 0, 1.45), 50); c.data.type = "ORTHO"; c.data.ortho_scale = 18; W, H, size = 1800, 340, 1800
else:                                                                                                                # one puff of the dust cloud; the film piles them up
    m = mat("#fbe9d2", .95); [rock((0, 0, 0), (1, 1, 1), m, k=0) for _ in (0,)]
    for k in range(16): z = 1-2*(k+.5)/16; a = k*2.4; q = math.sqrt(1-z*z); ball((q*math.cos(a)*.7, q*math.sin(a)*.7, z*.7), .46+R.random()*.14, m)
    light("AREA", (-3, -6, 8), (0, 0, 0), 620, "#fff6e6", 7); light("AREA", (5, -7, 1), (0, 0, 0), 260, "#ffe0c0", 6); sky([(0, "#f0c8a0"), (1, "#fff6ea")], 1.0); camera((0, -10, 1), (0, 0, 0), 110); W, H, size = 500, 500, 420
s = bpy.context.scene; s.render.film_transparent = clear; f = f"{out}/{name}.png"; render(f, W, H, int(100*big), sp)
a = Image.open(f).convert("RGBA"); a = a if name in ("crowd", "stage") else a.crop(a.getbbox()); a.thumbnail((size, size), Image.LANCZOS); print("packed", name, a.size)
(a if clear else a.convert("RGB")).save(f"{SITE}/brand/take-your-pick/film/{name}.webp", quality=88, alpha_quality=92, method=6)
