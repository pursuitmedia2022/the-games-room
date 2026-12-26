# The things that pile up round the big tile. Each is built once, then many copies are dropped with real physics.
from boardkit import *
from mathutils import Vector, Euler
H = math.pi/2
g = M("#ffcc62", .42, metal=.8); sil = M("#e4e8ee", .34, metal=1); paper = M("#f1e8d4", .7); ink = M("#2a2622", .7); red = M("#8f1226", .3, coat=.8); wood = M("#3a1a0e", .25, coat=1, noise=.3, nscale=3)
def coin(): txt("$", (0, .005, -.016), .2, g, ex=.008, rot=(math.pi, 0, 0)); lathe([(0, -.022), (.17, -.022), (.18, -.014), (.18, .014), (.17, .022), (.15, .022), (.145, .014), (0, .014)], g, n=44); txt("$", (0, -.005, .016), .2, g, ex=.008, rot=(0, 0, 0))
def ingot(): o = extr([(-.17, 0), (.17, 0), (.125, .13), (-.125, .13)], -.33, .33, g, .012); o.location.z = -.065; box(-.07, .07, -.2, .2, .062, .069, g, .006)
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
def bottle():
    gl = M("#0f3d22", .08, coat=1); lathe([(0, -.5), (.15, -.5), (.165, -.47), (.165, .02), (.13, .14), (.06, .27), (.055, .3)], gl, n=48); lathe([(.062, .24), (.06, .47), (.07, .49), (.05, .53), (0, .54)], g, n=40); lathe([(.168, -.32), (.168, -.06)], M("#f0dfae", .5), n=48); [lathe([(.171, a), (.171, a+.018)], g, n=48) for a in (-.34, -.06)]
def case():
    l = M("#3b1d10", .42, coat=.4, noise=.3, nscale=8); box(-.42, .42, -.1, .1, -.3, .24, l, .035); box(-.425, .425, -.012, .012, -.305, .245, g, .004); tube([(-.13, 0, .24), (-.12, 0, .34), (.12, 0, .34), (.13, 0, .24)], .022, l); [box(x-.05, x+.05, -.112, -.09, .06, .15, g, .008) for x in (-.24, .24)]
def key(): torus((0, .2, 0), .11, .028, g); cyl((0, .1, 0), (0, -.32, 0), .026, g, n=20); box(-.0, .1, -.31, -.27, -.02, .02, g, .006); box(0, .075, -.23, -.19, -.02, .02, g, .006)
def hat():
    y = M("#e88a00", .3, coat=.6); lathe([(.4, -.1), (.41, -.085), (.3, -.06), (.285, .04), (.22, .17), (.11, .235), (0, .25)], y, n=60); extr([(-.035, -.02), (.035, -.02), (.035, .05), (-.035, .05)], -.2, .2, y, .015).location.z = .2
def plan():
    b = M("#2a5f9e", .6); cyl((-.5, 0, 0), (.5, 0, 0), .075, b, n=36, b=.004); [cyl((s*.5, 0, 0), (s*.503, 0, 0), .055, M("#dfe9f5", .7), n=30) for s in (-1, 1)]; torus((0, 0, 0), .078, .014, M("#b3122c", .4, coat=.5), (0, math.pi/2, 0))
def flat(s, p, size, m, turn=0): return txt(s, p, size, m, rot=(0, 0, turn), ex=.002)
def paperboy():
    box(-.42, .42, -.3, .3, -.045, .045, paper, .012); [box(-.425, .4, -.302, -.296, -.03+i*.022, -.024+i*.022, M("#b9ae98", .8), 0) for i in range(4)]; flat("SCANDAL", (0, .19, .047), .165, ink); box(-.38, .38, .095, .102, .045, .048, ink, 0); box(-.38, .02, -.25, .06, .045, .049, M("#6b6f78", .7), 0); ball((-.18, -.06, .045), .07, M("#d8d2c6", .7), (1, 1, .1), 20); box(-.27, -.09, -.23, -.13, .045, .051, M("#d8d2c6", .7), .002)
    [box(.07, .38-(i % 3)*.05, .03-i*.055, .045-i*.055, .045, .048, M("#6d675c", .8), 0) for i in range(6)]
def camera():
    k = M("#15161a", .35, coat=.6); box(-.3, .3, -.12, .12, -.18, .16, k, .03); box(-.3, .3, -.124, .124, .06, .1, sil, .004); box(-.11, .11, -.1, .1, .16, .25, k, .02); cyl((0, -.1, -.03), (0, -.3, -.03), .14, k, n=44, b=.012); torus((0, -.3, -.03), .125, .014, g, (H, 0, 0)); ball((0, -.27, -.03), .11, M("#1c2f66", .03, coat=1), (1, .35, 1), 30); box(-.27, -.15, -.13, -.11, .11, .155, M("#fff6da", .3, emit=.6), .004); cyl((.2, 0, .16), (.2, 0, .2), .04, g, n=24, b=.006)
def mic(): lathe([(0, -.5), (.055, -.5), (.075, .12), (.09, .16), (.09, .2)], M("#15161a", .3, coat=.6), n=40); torus((0, 0, .2), .095, .02, g); ball((0, 0, .32), .15, M("#aeb4be", .45, metal=.8, noise=.5, nscale=30), n=36)
def phone(): box(-.18, .18, -.36, .36, -.028, .028, g, .025); box(-.165, .165, -.345, .345, .022, .032, M("#0a0f1c", .05, coat=1), .006); [box(-.13+i*.075, -.075+i*.075, .2-j*.09, .255-j*.09, .031, .035, M(c, .3, emit=.5), .008) for j in range(3) for i, c in enumerate((("#ff4d5e", "#38c172", "#3b82f6", "#ffb020"), ("#a855f7", "#22d3ee", "#ff8a3d", "#f5f5f5"), ("#38c172", "#ff4d5e", "#ffb020", "#3b82f6"))[j])]
def secret(): folder_("TOP SECRET", .11)
def papers(): folder_("DIVORCE", .15)
def folder_(t, s): box(-.42, .42, -.3, .3, -.05, -.04, M("#c99a4a", .75), .003); [box(-.39+i*.006, .39-i*.004, -.27, .28, -.038+i*.012, -.03+i*.012, paper, 0) for i in range(6)]; box(-.42, .42, -.3, .3, .036, .046, M("#d3a656", .75), .003); flat(t, (0, -.02, .047), s, red, .2)
def binos():
    k = M("#1a1b20", .35, coat=.6)
    for s in (-1, 1): cyl((s*.13, -.28, 0), (s*.13, .1, 0), .125, k, .1, 40, b=.01); cyl((s*.13, .1, 0), (s*.13, .26, 0), .07, k, n=36, b=.01); torus((s*.13, -.28, 0), .118, .014, g, (H, 0, 0)); ball((s*.13, -.25, 0), .11, M("#24508c", .03, coat=1), (1, .3, 1), 24); torus((s*.13, .12, 0), .085, .012, g, (H, 0, 0))
    cyl((-.08, -.05, 0), (.08, -.05, 0), .045, g, n=24)
def sack(): c = M("#c2a06a", .85, noise=.25, nscale=25); lathe([(0, -.32), (.24, -.31), (.33, -.2), (.34, -.04), (.27, .13), (.11, .25), (.09, .29), (.13, .36), (.17, .42), (.1, .41), (0, .36)], c, n=48); torus((0, 0, .28), .1, .022, red); txt("$", (0, -.345, -.08), .34, M("#3b2a12", .7), ex=.012)
def heart():
    m = M("#d4123a", .1, coat=1); n = 40; P = [(.028*16*math.sin(t)**3, .028*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in (math.pi*i/n for i in range(n+1))]; z0, z1 = P[-1][1], P[0][1]; zig = [((.05 if i % 2 else -.05), z0+(z1-z0)*i/6) for i in range(1, 6)]
    a = P+zig; b = [(-x, z) for x, z in P[::-1]]+[(x, z) for x, z in zig[::-1]]; h = [extr(a, -.07, .07, m, .02, at=(.035, 0, 0)), extr(b, -.07, .07, m, .02, at=(-.035, 0, 0))]; h[0].rotation_euler = (0, .1, 0); h[1].rotation_euler = (0, -.1, 0)
def cigar(): l = M("#6b3a1c", .6, noise=.4, nscale=14); lathe([(0, -.62), (.06, -.6), (.095, -.52), (.1, .4), (.095, .44)], l, n=40); lathe([(.093, .44), (.09, .55), (.06, .57), (0, .57)], M("#a7a39c", .9, noise=.5, nscale=25), n=40); lathe([(.0965, .425), (.0965, .447)], M("#ff5a14", .5, emit=2), n=40); lathe([(.102, -.32), (.103, -.12)], red, n=40); [lathe([(.106, z), (.106, z+.02)], g, n=40) for z in (-.33, -.13)]
def smokes(): box(-.2, .2, -.09, .09, -.3, .3, M("#f2ede2", .4, coat=.6), .012); box(-.203, .203, -.093, .093, .02, .303, M("#a3121f", .3, coat=.8), .012); txt("BIG", (0, -.095, .16), .15, g, ex=.006); [cyl((-.12+i*.08, 0, .28), (-.12+i*.08, 0, .4+.03*(i % 2)), .034, M("#d99a55", .7), n=20) for i in range(4)]
def lighter(): box(-.12, .12, -.06, .06, -.2, .08, g, .02); box(-.12, .12, -.06, .06, .09, .2, g, .02); txt("$", (0, -.062, -.06), .17, blk_, ex=.005)
blk_ = M("#15161a", .3, coat=.6)
def pill(): a = M("#e0173a", .1, coat=1); b = M("#f6f3ec", .1, coat=1); lathe([(0, -.36), (.08, -.345), (.135, -.29), (.155, -.21), (.155, 0)], a, n=44); lathe([(.147, 0), (.147, .21), (.13, .28), (.08, .335), (0, .35)], b, n=44)
def pill2(): a = M("#1f9d57", .1, coat=1); b = M("#f3c23a", .1, coat=1); lathe([(0, -.36), (.08, -.345), (.135, -.29), (.155, -.21), (.155, 0)], a, n=44); lathe([(.147, 0), (.147, .21), (.13, .28), (.08, .335), (0, .35)], b, n=44)
def tablet(): lathe([(0, -.05), (.15, -.045), (.18, -.02), (.18, .02), (.15, .045), (0, .05)], M("#f6f3ec", .35), n=44); box(-.14, .14, -.008, .008, .045, .053, M("#c9c4b8", .6), 0)
def meds(): lathe([(0, -.4), (.22, -.4), (.235, -.38), (.235, .16), (.19, .22)], M("#f07d12", .08, coat=1), n=50); lathe([(.21, .2), (.215, .22), (.215, .38), (.2, .4), (0, .4)], M("#f8f6f0", .35), n=50); lathe([(.238, -.28), (.238, .08)], M("#fbf8f0", .5), n=50); txt("Rx", (0, -.245, -.1), .24, M("#14532d", .5), ex=.004)
def barrel():
    m = M("#1b1d23", .22, coat=1, metal=.3); lathe([(0, -.5), (.32, -.5), (.34, -.49), (.34, -.47), (.32, -.46), (.32, -.18), (.34, -.165), (.32, -.15), (.32, .15), (.34, .165), (.32, .18), (.32, .46), (.34, .47), (.34, .49), (.32, .5), (.3, .47), (0, .47)], m, n=64); [torus((0, 0, z), .335, .013, g) for z in (-.165, .165)]; txt("OIL", (0, -.325, 0), .22, g, ex=.012); cyl((.16, 0, .47), (.16, 0, .5), .05, g, n=24)
def jerry(): m = M("#b3161f", .25, coat=1); box(-.26, .26, -.11, .11, -.34, .27, m, .04); [box(-.2, .2, -.118, -.108, z, z+.03, M("#7d0d15", .4), .004) for z in (-.2, -.05, .1)]; tube([(-.12, 0, .26), (-.12, 0, .37), (.12, 0, .37), (.12, 0, .26)], .028, m); cyl((.2, 0, .26), (.23, 0, .38), .05, g, n=24, b=.006)
def cpu(): box(-.3, .3, -.3, .3, -.035, .035, M("#12161c", .3, coat=.6), .012); box(-.2, .2, -.2, .2, .03, .05, g, .008); flat("AI", (0, 0, .051), .22, ink); [box(*(v if s else (v[2], v[3], v[0], v[1])), -.03, .005, g, 0) for i in range(8) for d in (-1, 1) for s in (0, 1) for v in [(-.25+i*.066, -.215+i*.066, d*.35-.05, d*.35+.05)]]
def cookie(): q = random.Random(5); lathe([(0, -.05), (.24, -.05), (.29, -.02), (.28, .03), (.2, .065), (0, .075)], M("#c98a45", .85, noise=.3, nscale=12), n=50); [ball((.2*math.sqrt(q.random())*math.cos(a), .2*math.sqrt(q.random())*math.sin(a), .065), q.uniform(.03, .045), M("#3a1c0e", .4), (1, 1, .6), 14) for a in (i*TAU/11 for i in range(11))]
BIG = 1.6   # Kevin: "make the stuff a bit larger and then a bit less of it"
SETS = {"pawn": [(watch, 2), (ring, 1), (ruby, 1), (candle, 1), (pearls, 1), (ingot, 1), (cash, 1), (coin, 7)], "haven": [(ingot, 2), (cash, 4), (star, 1), (passport, 1), (coin, 5)],
        "hall": [(envelope, 4), (cash, 4), (gavel, 1), (coin, 5)], "audit": [(folder, 4), (receipt, 3), (calc, 1), (stamp, 1), (gavel, 1)],
        "rent": [(case, 2), (cash, 5), (bottle, 1), (coin, 7)], "scandal": [(paperboy, 2), (camera, 1), (mic, 1), (phone, 1), (coin, 3)], "tip": [(secret, 1), (envelope, 2), (binos, 1), (phone, 1), (cash, 2), (coin, 4)],
        "tax": [(sack, 1), (receipt, 2), (calc, 1), (cash, 2), (coin, 8)], "divorce": [(papers, 1), (gavel, 1), (ring, 1), (ruby, 1), (case, 1), (coin, 4)],
        "smoke": [(cigar, 4), (smokes, 2), (lighter, 1), (cash, 2), (coin, 4)], "pharma": [(meds, 2), (pill, 4), (pill2, 3), (tablet, 5), (cash, 1)],
        "oil": [(barrel, 2), (jerry, 1), (cash, 2), (ingot, 1), (coin, 5)], "tech": [(cpu, 3), (phone, 1), (cookie, 2), (coin, 3)], "tower": [(hat, 1), (plan, 2), (bottle, 1), (ingot, 2), (coin, 4)]}
LEAN = {"scandal": [(paperboy, 1.05, 1.32)], "tip": [(secret, .95, 1.3)], "divorce": [(heart, .75, -.12)], "tech": [(phone, -.55, 1.3), (cookie, 1.45, 1.25)], "smoke": [], "pharma": []}   # flat things lean on the tile so their faces show: (thing, x, tilt)
PLACED = {"tower": {"hat": [(1.5, -.62, .165, .06, -.1, .5)], "bottle": [(1.32, .12, .8, 0, 0, .3)], "plan": [(-.98, -.72, .125, 0, 0, .16), (-.92, -.42, .125, 1, 0, -.12)], "ingot": [(2.08, -.1, .105, 0, 0, 1.1), (2.1, -.08, .315, 0, 0, .7)], "coin": [(.3, -1.0, .036, 0, 0, 0), (.36, -1.03, .108, 0, 0, 1), (.32, -.99, .18, 0, 0, 2), (.78, -1.12, .036, 0, 0, 0)]}}   # too tight round the tower for a natural fall
def one(fn):
    V = bpy.context.view_layer; obs = new(fn); bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in obs]; V.objects.active = obs[0]; bpy.ops.object.convert(target="MESH"); obs = list(bpy.context.selected_objects); V.objects.active = obs[0]; obs[0].data = obs[0].data.copy(); bpy.ops.object.join(); o = V.objects.active; o.scale = tuple(v*BIG for v in o.scale); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def drop(k, solid, x=(-1.2, 1.6), y=(-.45, .45), seed=3, frames=110, tries=16):
    """solid: boxes (x0,x1,y0,y1,z0,z1,turn) the pile leans on"""
    q = random.Random(seed); best = None; lean = []; S = bpy.context.scene; items = []; V = bpy.context.view_layer
    for fn, n in SETS[k]:
        o = one(fn); o["f"] = fn.__name__
        for i in range(n): c = o if i == n-1 else link(o.copy()); items.append(c)
    if k in PLACED:
        for n, ps in PLACED[k].items():
            for o, a in zip([o for o in items if o["f"] == n], ps): o.location = a[:3]; o.rotation_euler = a[3:]
        return items
    q.shuffle(items); items.sort(key=lambda o: -max(o.dimensions)+q.uniform(-.25, .25))
    def rb(o, t, shape="CONVEX_HULL"): bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); V.objects.active = o; bpy.ops.rigidbody.object_add(type=t); r = o.rigid_body; r.collision_shape = shape; r.friction = .85; r.restitution = .05; r.use_margin = True; r.collision_margin = .004; return r
    solid = solid+[(x[0]-1, x[1]+1.5, y[0]-1.15, y[0]-.85, 0, 9, 0), (x[1]+.9, x[1]+1.2, -3, 3, 0, 9, 0)]; st = [box(-20, 20, -20, 20, -1, 0, g, 0)]   # walls keep the pile together
    for a in solid: o = box(-(a[1]-a[0])/2, (a[1]-a[0])/2, -(a[3]-a[2])/2, (a[3]-a[2])/2, a[4], a[5], g, 0); o.location = ((a[0]+a[1])/2, (a[2]+a[3])/2, 0); o.rotation_euler = (0, 0, a[6]); st.append(o)
    for fn, X, tilt in LEAN.get(k, []):
        o = one(fn); lo = Euler((tilt, 0, .2+q.uniform(-.12, .12))).to_matrix(); bb = [lo @ Vector(c) for c in o.bound_box]; o.rotation_euler = lo.to_euler(); o.location = (X, .74+X*.2-max(v.y for v in bb), -min(v.z for v in bb)+.005); lean.append(o)
    m = (x[0]+x[1])/2; h = (x[1]-x[0])/2
    for go in range(tries):   # drop them a few times and keep the fall where nothing stands on end or hides behind the tile
        if S.rigidbody_world: S.frame_set(1); bpy.ops.rigidbody.world_remove()
        bpy.ops.rigidbody.world_add(); n = len(items)
        for i, o in enumerate(items):
            o.location = (m+h*((i*.618+go*.29) % 1*2-1), q.uniform(*y), .5+i*.16); o.rotation_euler = (q.uniform(-.4, .4), q.uniform(-.4, .4), q.uniform(0, 6)); w = rb(o, "ACTIVE"); w.linear_damping = .25; w.angular_damping = .5; w.mass = .3+max(o.dimensions)
        [rb(o, "PASSIVE") for o in st+lean]; w = S.rigidbody_world; w.substeps_per_frame = 10; w.solver_iterations = 20; w.point_cache.frame_end = frames
        for f in range(1, frames+1): S.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get(); mw = [o.evaluated_get(dg).matrix_world.copy() for o in items]; bad = 0
        for o, a in zip(items, mw):
            bb = [a @ Vector(c) for c in o.bound_box]; zs = [v.z for v in bb]; bad += (min(v.x for v in bb) < -1.75)*4+(o["f"] == "hat")*4*max(0, .8-a.to_3x3().normalized()[2][2]); bad += max(0, max(zs)-min(zs)-.5)*3+max(0, max(zs)-1.1)*3+(a.translation.y > .75)*2+(a.translation.x < -1.5)*1.5+(a.translation.y > .2)*.4
        if best is None or bad < best[0]: best = (bad, mw)
    print("PILE", k, round(best[0], 2)); bpy.ops.rigidbody.world_remove()
    for o, a in zip(items, best[1]): o.matrix_world = a
    [bpy.data.objects.remove(o) for o in st]; return items
