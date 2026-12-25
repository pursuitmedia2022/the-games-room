# The things that pile up round the big tile. Each is built once, then many copies are dropped with real physics.
from boardkit import *
g = M("#ffd071", .36, metal=1); sil = M("#e4e8ee", .34, metal=1); paper = M("#f1e8d4", .7); ink = M("#2a2622", .7); red = M("#8f1226", .3, coat=.8); wood = M("#3a1a0e", .25, coat=1, noise=.3, nscale=3)
def coin(): lathe([(0, -.022), (.17, -.022), (.18, -.014), (.18, .014), (.17, .022), (.15, .022), (.145, .014), (0, .014)], g, n=44); txt("$", (0, -.005, .016), .2, g, ex=.008, rot=(0, 0, 0))
def ingot(): o = extr([(-.17, 0), (.17, 0), (.125, .13), (-.125, .13)], -.33, .33, g, .012); o.location.z = -.065; txt("999.9", (0, 0, .066), .1, g, rot=(0, 0, math.pi/2), ex=.004)
def cash():
    q = random.Random(2)
    for i in range(14): x, y = q.uniform(-.008, .008), q.uniform(-.006, .006); box(-.36+x, .36+x, -.155+y, .155+y, -.1+i*.0145, -.1+i*.0145+.011, M("#5f8a5c" if i % 2 else "#7fa678", .8), 0)
    box(-.07, .07, -.162, .162, -.104, .106, paper, .004); box(-.3, -.1, -.11, .11, .1, .1035, M("#88b081", .8), 0); box(.1, .3, -.11, .11, .1, .1035, M("#88b081", .8), 0); txt("$", (-.2, 0, .104), .17, M("#35583a", .8), rot=(0, 0, 0), ex=.001); txt("$", (.2, 0, .104), .17, M("#35583a", .8), rot=(0, 0, 0), ex=.001)
def ring(c="#dff2ff"):
    torus((0, 0, 0), .15, .02, g, (math.pi/2, 0, 0)); gem = M(c, .02, trans=.85, coat=1); o = lathe([(0, 0), (.085, .075), (.085, .085), (.05, .115), (0, .115)], gem, (0, 0, .15), 8); o.data.polygons.foreach_set("use_smooth", [False]*len(o.data.polygons)); [cyl((a*.045, b*.045, .15), (a*.075, b*.075, .24), .009, g, n=8) for a in (-1, 1) for b in (-1, 1)]
def ruby(): ring("#e0123a")
def watch():
    lathe([(0, -.06), (.24, -.06), (.29, -.03), (.29, .03), (.25, .06), (.235, .045), (0, .045)], g, n=60); cyl((0, 0, .044), (0, 0, .05), .232, paper, n=50); k = ink
    for i in range(12): a = i*TAU/12; o = box(-.006, .006, -.022, .022, .05, .053, k, 0); o.location = (.195*math.cos(a), .195*math.sin(a), 0); o.rotation_euler = (0, 0, a+math.pi/2)
    for l, a in ((.12, .7), (.17, 2.5)): o = box(-.007, .007, 0, l, .053, .057, k, 0); o.rotation_euler = (0, 0, a)
    cyl((0, .28, 0), (0, .36, 0), .035, g, n=20, b=.005); torus((0, .41, 0), .06, .012, g)
def candle(): lathe([(0, -.45), (.2, -.45), (.21, -.42), (.08, -.37), (.045, -.28), (.08, -.2), (.04, -.12), (.055, .15), (.1, .22), (.05, .28), (.13, .36), (.13, .39), (.06, .39), (0, .36)], sil, n=48)
def pearls(): [ball((.27*math.cos(i*TAU/30), .2*math.sin(i*TAU/30), .012*math.sin(i*1.7)), .034, M("#f6eee4", .18, coat=1), n=16) for i in range(30)]
def envelope():
    box(-.42, .42, -.29, .29, -.03, .03, M("#d9b97e", .8), .012); extr([(-.41, .0), (.41, .0), (0, -.27)], -.036, -.03, M("#c9a669", .8), .002).rotation_euler = (-math.pi/2, 0, 0)
    for i in range(3): box(-.33+i*.01, .33-i*.012, .1, .36+i*.03, -.016+i*.011, -.01+i*.011, M("#6d9969", .8), 0)
    cyl((0, .03, .03), (0, .03, .055), .06, red, n=30, b=.008)
def gavel():
    for s in (-1, 1): cyl((s*.02, 0, 0), (s*.3, 0, 0), .15, wood, .165, 40, b=.02); torus((s*.2, 0, 0), .158, .014, g, (0, math.pi/2, 0))
    cyl((0, 0, 0), (0, -.95, 0), .042, wood, .055, 24, b=.01); torus((0, -.2, 0), .046, .012, g, (math.pi/2, 0, 0)); ball((0, -.96, 0), .065, g, n=24)
def passport(): box(-.2, .2, -.28, .28, -.022, .022, M("#0f2348", .45), .012); torus((0, .05, .024), .075, .006, g); txt("$", (0, .05, .024), .11, g, rot=(0, 0, 0), ex=.002); txt("PASSPORT", (0, -.15, .024), .055, g, rot=(0, 0, 0), ex=.002)
def star(): v = [((.2 if i % 2 == 0 else .075)*math.cos(i*TAU/10+.3), (.2 if i % 2 == 0 else .075)*math.sin(i*TAU/10+.3)) for i in range(10)]; o = extr(v, -.03, .03, M("#d9743a", .8, noise=.3, nscale=20), .022); o.rotation_euler = (math.pi/2, 0, 0)
def pen(): cyl((0, -.36, 0), (0, .3, 0), .032, M("#0b0b0f", .08, coat=1), n=24, b=.006); cyl((0, .3, 0), (0, .38, 0), .03, g, .012, 24); cyl((0, .38, 0), (0, .44, 0), .012, g, .002, 12); torus((0, .02, 0), .034, .008, g, (math.pi/2, 0, 0)); box(-.008, .008, -.34, -.08, .032, .044, g, .003)
def folder():
    box(-.42, .42, -.3, .3, -.05, -.04, M("#c99a4a", .75), .003); [box(-.39+i*.006, .39-i*.004, -.27, .28, -.038+i*.012, -.03+i*.012, paper, 0) for i in range(6)]; box(-.42, .42, -.3, .3, .036, .046, M("#d3a656", .75), .003); box(.1, .36, .29, .36, .036, .046, M("#d3a656", .75), .003); o = txt("OVERDUE", (0, -.02, .047), .15, red, rot=(0, 0, .25), ex=.002)
def calc():
    box(-.2, .2, -.3, .3, -.04, .04, M("#23252c", .3, coat=.6), .025); box(-.15, .15, .14, .25, .04, .046, M("#a8c79a", .3, emit=.3), .004); txt("-640", (.03, .195, .047), .085, ink, rot=(0, 0, 0), ex=.001)
    for j in range(4):
        for i in range(4): box(-.155+i*.083, -.095+i*.083, .05-j*.083, .1-j*.083, .04, .058, M("#c8402e" if i == 3 else "#e8e4da", .4), .008)
def receipt():
    n = 26; v = []; f = []
    for i in range(n+1): a = i/n*4.6; r = .1+.055*a/1.3; v += [(r*math.cos(a), -.12, r*math.sin(a)), (r*math.cos(a), .12, r*math.sin(a))]
    f = [(i*2, i*2+1, i*2+3, i*2+2) for i in range(n)]; me = bpy.data.meshes.new("r"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*n); me.materials.append(paper); o = link(bpy.data.objects.new("r", me)); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .006
def stamp(): cyl((0, 0, -.22), (0, 0, -.12), .16, wood, n=36, b=.01); cyl((0, 0, -.25), (0, 0, -.22), .15, red, n=36); lathe([(0, .3), (.08, .27), (.1, .18), (.05, .08), (.05, -.06), (.12, -.13), (0, -.13)], wood, n=36)
SETS = {"pawn": [(coin, 90), (watch, 5), (ring, 6), (ruby, 5), (candle, 3), (pearls, 5), (cash, 7), (ingot, 4)], "haven": [(coin, 80), (ingot, 9), (cash, 18), (passport, 5), (star, 5)],
        "hall": [(envelope, 18), (cash, 16), (coin, 45), (gavel, 2), (pen, 3)], "audit": [(folder, 14), (receipt, 16), (calc, 4), (stamp, 3), (pen, 3), (coin, 10)]}
def drop(k, solid, x=(-1.2, 1.6), y=(-.45, .45), seed=3, frames=170):
    """solid: boxes (x0,x1,y0,y1,z0,z1,turn) the pile leans on"""
    q = random.Random(seed); S = bpy.context.scene; items = []; V = bpy.context.view_layer
    for fn, n in SETS[k]:
        obs = new(fn); bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in obs]; V.objects.active = obs[0]; bpy.ops.object.convert(target="MESH"); obs = list(bpy.context.selected_objects); V.objects.active = obs[0]; bpy.ops.object.join(); o = V.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        for i in range(n): c = o if i == n-1 else link(o.copy()); items.append(c)
    q.shuffle(items); items.sort(key=lambda o: -max(o.dimensions)+q.uniform(-.25, .25))
    if S.rigidbody_world is None: bpy.ops.rigidbody.world_add()
    def rb(o, t, shape="CONVEX_HULL"): bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); V.objects.active = o; bpy.ops.rigidbody.object_add(type=t); r = o.rigid_body; r.collision_shape = shape; r.friction = .85; r.restitution = .05; r.use_margin = True; r.collision_margin = .004; return r
    for i, o in enumerate(items):
        m = (x[0]+x[1])/2; h = (x[1]-x[0])/2; o.location = (m+h*q.uniform(-1, 1)*.95, q.uniform(*y), .4+i*.06); o.rotation_euler = (q.uniform(-.5, .5), q.uniform(-.5, .5), q.uniform(0, 6)); r = rb(o, "ACTIVE"); r.linear_damping = .25; r.angular_damping = .5; r.mass = .3+max(o.dimensions)
    st = [box(-20, 20, -20, 20, -1, 0, g, 0)]
    solid = solid+[(x[0]-1, x[1]+1.5, y[0]-.95, y[0]-.65, 0, 9, 0), (x[1]+.5, x[1]+.8, -3, 3, 0, 9, 0)]   # walls that keep the pile together
    for a in solid: o = box(-(a[1]-a[0])/2, (a[1]-a[0])/2, -(a[3]-a[2])/2, (a[3]-a[2])/2, a[4], a[5], g, 0); o.location = ((a[0]+a[1])/2, (a[2]+a[3])/2, 0); o.rotation_euler = (0, 0, a[6]); st.append(o)
    [rb(o, "PASSIVE") for o in st]
    w = S.rigidbody_world; w.substeps_per_frame = 12; w.solver_iterations = 20; w.point_cache.frame_end = frames
    for f in range(1, frames+1): S.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); mw = [o.evaluated_get(dg).matrix_world.copy() for o in items]; bpy.ops.rigidbody.world_remove()
    for o, a in zip(items, mw): o.matrix_world = a
    [bpy.data.objects.remove(o) for o in st]; return items
