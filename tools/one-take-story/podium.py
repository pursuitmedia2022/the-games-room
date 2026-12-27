# The game show podiums for Live at Eight. python podium.py <look> <samples> <outdir> <colour numbers or "all"> [open]
#   look: drum = a tall round drum with a dark glass display; desk = a slanted quiz desk with bulbs round the display; tower = glass tiers lit from inside
# The trapdoor on top is studio.py's, so the chip stands and falls as before. The names and scores are written on the display by the game.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
look, spp, out, ns = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; down = "open" in sys.argv; os.makedirs(out, exist_ok=True)
C = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
for n in (range(8) if ns == "all" else map(int, ns.split(","))):
    reset(); s = bpy.context.scene; s.render.film_transparent = True; c = C[n]; z = .5
    neon = lambda c, e=7: mat(c, .4, emit=e); k = mat("#15131f", .35, .5); au = mat("#ffc24d", .3, .5, emit=.35); G = mat("#12b85c", .25, 0, coat=1); G2 = mat("#0b8a44", .3, 0, coat=1); glass = mat("#03130b", .12, .1, coat=1)
    s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True; b = s.world.node_tree.nodes["Background"]; b.inputs[0].default_value = (*lin("#4a4a80"), 1); b.inputs[1].default_value = 1.2
    top, bot = z+.35, z-1.55
    if look == "drum":
        cyl((0, 0, bot+.22), (0, 0, top-.02), 1.56, G, n=128, b=.04); cyl((0, 0, bot), (0, 0, bot+.24), 1.72, G2, n=128, b=.05); torus((0, 0, bot+.25), 1.6, .05, au); torus((0, 0, top-.12), 1.57, .045, au)
        N = 40; a0 = math.radians(56)  # the display, bent round the front
        for i in range(N): a = -math.pi/2-a0+2*a0*(i+.5)/N; box(1.58*math.cos(a)-.045, 1.58*math.cos(a)+.045, 1.58*math.sin(a)-.05, 1.58*math.sin(a)+.05, bot+.42, top-.3, glass, 0, rot=(0, 0, a+math.pi/2))
        for zz in (bot+.4, top-.28):
            for i in range(N): a = -math.pi/2-a0+2*a0*(i+.5)/N; box(1.6*math.cos(a)-.05, 1.6*math.cos(a)+.05, 1.6*math.sin(a)-.05, 1.6*math.sin(a)+.05, zz-.025, zz+.025, neon("#5dffa0", 3), 0, rot=(0, 0, a+math.pi/2))
    elif look == "desk":
        v = [(-1.5, -1.5, top-.05), (1.5, -1.5, top-.05), (1.3, -1.75, bot), (-1.3, -1.75, bot), (-1.5, 1, top-.05), (1.5, 1, top-.05), (1.3, 1, bot), (-1.3, 1, bot)]; me = bpy.data.meshes.new("d"); me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)]); me.materials.append(G); bev(link(bpy.data.objects.new("d", me)), .12, 5)
        P = lambda u, w, o=0: Vector((u*(1.3+.2*w), -1.75+.25*w-o, bot+(top-.05-bot)*w))
        def slab(u, w0, w1, o, m): me = bpy.data.meshes.new("s"); me.from_pydata([P(-u, w0, o), P(u, w0, o), P(u, w1, o), P(-u, w1, o), P(-u, w0, 0), P(u, w0, 0), P(u, w1, 0), P(-u, w1, 0)], [], [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]); me.materials.append(m); link(bpy.data.objects.new("s", me))
        slab(.94, .06, .93, .03, au); slab(.915, .08, .91, .05, G2); slab(.76, .2, .79, .07, glass)
        B = [(-.84+1.68*i/11, w) for i in range(12) for w in (.14, .85)] + [(q*.84, .14+.71*j/5) for j in range(1, 5) for q in (-1, 1)]
        for i, (u, w) in enumerate(B): ball(P(u, w, .09), .052, neon("#ffe9b0" if i % 2 else "#ffb93c", 5), n=14)
        cyl((0, 0, z-.2), (0, 0, top), 1.62, G2, n=96, b=.04)
    else:
        for i, (r, a, e) in enumerate(((1.9, bot, .3), (1.68, bot+.42, .42), (1.5, bot+.94, .92))): cyl((0, 0, a), (0, 0, a+(.4 if i < 2 else top-bot-.96)), r, mat("#0c9a4a", .15, 0, emit=.3, coat=1), n=128, b=.05); torus((0, 0, a+(.4 if i < 2 else top-bot-.96)), r-.02, .04, neon("#7dffb0", 5))
        for i in range(34): a = -math.pi*i/33; cyl((1.51*math.cos(a), 1.51*math.sin(a), bot+1.0), (1.51*math.cos(a), 1.51*math.sin(a), top-.1), .035, neon("#29e07a", 2.2), n=10)
        box(-1.22, 1.22, -1.86, -1.7, bot+.5, top-.12, au, .12); box(-1.14, 1.14, -1.9, -1.8, bot+.57, top-.19, glass, .06)
    if not down: cyl((0, 0, z+.34), (0, 0, z+.36), 1.38, mat("#0c4a2a", .3, .5), n=64); box(-1.38, -.02, -.02, .02, z+.355, z+.365, k, 0); box(.02, 1.38, -.02, .02, z+.355, z+.365, k, 0); box(-.02, .02, -1.36, 1.36, z+.355, z+.37, k, 0); [cyl((q*.5, 0, z+.35), (q*.5, 0, z+.38), .07, au, n=16) for q in (-1, 1)]
    else: cyl((0, 0, z+.355), (0, 0, z+.362), 1.44, neon("#c23a08", 1.1), n=96)
    torus((0, 0, z+.36), 1.5, .08, neon(c, 1.7)); light("SPOT", (0, -9, 13), (0, 0, 0), 4200, "#fff0d8", .3, spot=20); light("AREA", (0, -14, 9), (0, 0, 0), 1500, "#d8d0ff", 12, 5)
    camera((0, -29, 7.2), (0, 3, 5.6), 38); r = s.render; r.use_border = r.use_crop_to_border = True
    x0, x1, y0, y1 = 670/1600, 930/1600, 670/900, 880/900; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0  # 260 x 210 stage units; the floor is at 731, so 61 down
    r.image_settings.color_mode = "RGBA"; render(f"{out}/{look}-{'open-' if down else ''}{n}.png", 3200, 1800, 100, spp, 0)
