# The podiums for Live at Eight. python podium.py <look> <samples> <outdir> <colour numbers or "all"> [open]
#   look: glass, drum, cut, reed, goblet, bands = green glass lit softly from inside, which goes dark when the player falls
#         flute = a fluted emerald column with a curved glass name plate; deco = black-green lacquer with stepped shoulders and brass rays
# (Kevin 2026-12-28 found the first ones, a desk covered in light bulbs, "a bit tacky", so: no bulbs, no buckets, thin brass, and the player's colour is one fine line.)
# The trapdoor is on top, 731 on the stage. The names and scores are written on the plate by the game.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from math import sin, cos, pi
look, spp, out, ns = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; down = "open" in sys.argv; os.makedirs(out, exist_ok=True)
C = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
def lathe(prof, m, wob=lambda a, z: 0, n=720, a0=0, a1=2*pi, sq=0):
    """a turned shape from (radius, height) points. wob = how far the wall goes in at an angle; sq = how square it is from above; a0, a1 = only a part of the way round"""
    full = a1-a0 > 6.28; k = n if full else n+1; P = []
    for r, z in prof:
        for i in range(k):
            a = a0+(a1-a0)*i/n; q = r-wob(a, z)
            if sq: q *= (abs(cos(a))**sq+abs(sin(a))**sq)**(-1/sq)
            P.append((q*cos(a), q*sin(a), z))
    F = [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(len(prof)-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(P, [], F); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True]*len(F)); o = link(bpy.data.objects.new("l", me)); e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = math.radians(32); return o
def curve(p0, p1, n=16, bulge=0): return [(p0[0]+(p1[0]-p0[0])*t/n+bulge*sin(pi*t/n), p0[1]+(p1[1]-p0[1])*t/n) for t in range(n+1)]
def ring(r, z, t, m, sq=0): return lathe([(r+t*cos(a), z+t*sin(a)) for a in [2*pi*i/20 for i in range(21)]], m, sq=sq)
for n in (range(8) if ns == "all" else map(int, ns.split(","))):
    reset(); s = bpy.context.scene; s.render.film_transparent = True; z = .5; top, bot = z+.36, z-1.62; F = -pi/2
    neon = lambda c, e: mat(c, .4, emit=e); au = mat("#ffcc66", .2, .96, emit=.07); ink = mat("#0a2219", .16, 0, coat=.6); k = mat("#0c0b12", .4, .3)
    sky([(0, "#6a4a5a"), (.3, "#e8c8a0"), (.55, "#6a4a78"), (1, "#3a2a4a")], .6)
    if look == "flute":
        g = mat("#0a8a50", .2, 0, coat=.5); N = 40; fl = lambda a, zz: .11*(1-abs(sin(a*N/2))**1.6)
        lathe(curve((1.46, bot+.2), (1.5, top-.22), 24, -.07), g, fl); lathe([(1.4, bot), (1.58, bot), (1.6, bot+.03), (1.6, bot+.08), (1.54, bot+.12), (1.52, bot+.2), (1.4, bot+.21)], au)
        lathe([(1.4, top-.24), (1.52, top-.23), (1.6, top-.16), (1.63, top-.12), (1.63, top-.02), (1.61, top), (1.4, top)], au); w = .74; lo, hi = bot+.38, top-.4
        lathe([(1.545, lo), (1.545, hi)], au, a0=F-w, a1=F+w); lathe([(1.4, lo), (1.545, lo)], au, a0=F-w, a1=F+w); lathe([(1.545, hi), (1.4, hi)], au, a0=F-w, a1=F+w); lathe([(1.556, lo+.035), (1.556, hi-.035)], ink, a0=F-w+.022, a1=F+w-.022); R0 = 1.52
    elif look == "deco":
        g = mat("#0a6a46", .4, 0, coat=.15); g2 = mat("#0fa062", .22, .05, coat=.8); Q = 5
        for r, a, b, m in ((1.5, bot, bot+.16, g), (1.36, bot+.16, top-.34, g2), (1.44, top-.34, top-.2, g), (1.52, top-.2, top, g)): lathe([(r-.03, a), (r, a+.03), (r, b-.03), (r-.03, b), (.5, b)], m, sq=Q)
        for r, zz in ((1.5, bot+.16), (1.44, top-.33), (1.52, top-.19)): ring(r-.005, zz, .016, au, sq=Q)
        y = -1.375; lo, hi = bot+.3, top-.46; box(-.97, .97, y-.05, y+.1, lo, hi, au, .1); box(-.945, .945, y-.065, y, lo+.025, hi-.025, ink, .08)
        for q in (-1, 1):
            for i in range(4): x = q*(1.05+i*.075); box(x-.012, x+.012, y-.005, y+.03, bot+.18, top-.38-(3-i)*.0, au, 0)
        R0 = 1.42
    else:  # lit glass (Kevin's pick, 2026-12-28, in three tiers: bands): glass = tapered, drum = straight and lit from under the rim, cut = big flat facets, reed = fine upright ribs, goblet = a narrow waist, bands = three glowing tiers between gold rings
        def lit(z0, z1, lo="#0cb86a", hi="#032a20", mid=.8, e=.5):
            g = mat("#1fae6c", .32, 0, coat=.6); nt = g.node_tree; b = nt.nodes["Principled BSDF"]; geo = nt.nodes.new("ShaderNodeNewGeometry"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB"); mp = nt.nodes.new("ShaderNodeMapRange"); mp.inputs[1].default_value = z0; mp.inputs[2].default_value = z1; q = rp.color_ramp.elements
            q[0].color = (*lin("#0a3a28" if down else lo), 1); q[1].position = mid; q[1].color = (*lin("#0a3a28" if down else hi), 1); [nt.links.new(x, y) for x, y in ((geo.outputs["Position"], sp.inputs[0]), (sp.outputs[2], mp.inputs[0]), (mp.outputs[0], rp.inputs[0]), (rp.outputs[0], b.inputs["Emission Color"]), (rp.outputs[0], b.inputs["Base Color"]))]; b.inputs["Emission Strength"].default_value = .02 if down else e; return g
        foot = lambda r: lathe([(r-.2, bot), (r, bot), (r+.02, bot+.03), (r+.02, bot+.1), (r, bot+.13), (r-.2, bot+.13)], au)
        lip = lambda h=.13: lathe([(1.4, top-h), (1.6, top-h+.01), (1.62, top-h+.04), (1.62, top-.03), (1.6, top), (1.4, top)], au); R0 = 1.52
        if look == "glass":
            lathe(curve((1.3, bot+.12), (1.56, top-.12), 40, .05), lit(bot, top)); foot(1.38); lip()
            for i in range(36): a = 2*pi*(i+.5)/36; (abs(cos(a)) > .72 or sin(a) > 0) and lathe([(q+.012, zz) for q, zz in curve((1.3, bot+.13), (1.56, top-.13), 24, .05)], au, n=2, a0=a-.007, a1=a+.007)
        elif look == "drum": lathe([(1.5, bot+.1), (1.5, top-.08)], lit(bot, top, "#04352a", "#12c878", 1, .55)); foot(1.54); lip(.08)
        elif look == "cut":
            N = 14; lathe(curve((1.34, bot+.12), (1.55, top-.1), 2), lit(bot, top, "#0db96c", "#043426", .9, .42), n=N, a0=-pi/2+pi/N, a1=1.5*pi+pi/N-1e-3); foot(1.4); lip(.1)
            for i in range(N): a = -pi/2+pi/N+2*pi*i/N; cyl((1.342*cos(a), 1.342*sin(a), bot+.12), (1.552*cos(a), 1.552*sin(a), top-.1), .013, au, n=10)
        elif look == "reed": lathe(curve((1.42, bot+.12), (1.5, top-.1), 30, .03), lit(bot, top, "#0dbd6e", "#04382a", .9, .45), lambda a, zz: .05*(1-abs(sin(a*36)))); foot(1.48); lip(.1)
        elif look == "goblet": lathe([(1.18+.4*abs(2*t-1)**1.9*(1 if t > .5 else .55), bot+.1+(top-bot-.2)*t) for t in [i/60 for i in range(61)]], lit(bot, top, "#0cb86a", "#032a20", .85)); foot(1.46); lip()
        else:
            for i, (r, z0, z1) in enumerate(((1.62, bot+.08, bot+.36), (1.5, bot+.42, top-.42), (1.56, top-.36, top-.1))): lathe([(r, z0), (r, z1)], lit(z0, z1, *(("#0cb86a", "#075a3a", 1) if i != 1 else ("#06573a", "#043a28", 1, .4)))); lathe([(1.3, z1), (r+.02, z1), (r+.02, z1+.05), (1.3, z1+.05)], au)
            foot(1.64); lip(.08)
    look != "deco" and lathe([(1.4, top), (R0+.08, top), (R0+.08, top-.02)], au); ring(1.42, top+.005, .024, neon(C[n], 1.7)); lathe([(1.4, top+.004), (1.3, top+.004)], k)
    if not down: cyl((0, 0, top), (0, 0, top+.012), 1.38, mat("#0b4a30", .6), n=128); box(-.012, .012, -1.36, 1.36, top+.01, top+.016, k, 0); ring(.98, top+.012, .008, au)
    else: cyl((0, 0, top), (0, 0, top+.012), 1.38, neon("#c23a08", 1.0), n=128)
    light("AREA", (-7, -9, 3), (0, 0, 0), 1200, "#ffe2b8", 1.6, 7); light("AREA", (8, -7, 3), (0, 0, 0), 900, "#e6c8ff", 1.6, 7); light("AREA", (0, -13, 9), (0, 0, 0), 450, "#fff0d8", 7, 2); light("SPOT", (0, 2, 13), (0, 0, 0), 1500, "#fff0d8", .4, spot=22)
    camera((0, -29, 7.2), (0, 3, 5.6), 38); r = s.render; r.use_border = r.use_crop_to_border = True
    x0, x1, y0, y1 = 670/1600, 930/1600, 670/900, 880/900; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0  # 260 x 210 stage units; the floor is at 731, so 61 down
    r.image_settings.color_mode = "RGBA"; render(f"{out}/{look}-{'open-' if down else ''}{n}.png", 3200, 1800, 100, spp, 0)
