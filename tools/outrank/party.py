# The bucket and the trapdoor of Outrank's winner's film, The Dungeon Party (site/js/lib/orwinfilm.js). The two rooms, the bell and the crown are the game's own pictures.
# usage: python3 party.py bucket|lid <scale%> <samples> <outdir>, then python3 party.py pack <outdir>   -> site/brand/outrank/film/bucket.webp, lid.webp
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD+"/../motive", HD+"/../one-take-story"]; O = HD+"/../../site/brand/outrank/film/"
if sys.argv[1] == "pack":
    from PIL import Image
    for n in ("bucket", "lid"): i = Image.open(f"{sys.argv[2]}/{n}.png").convert("RGBA"); i = i.crop(i.getbbox()); i.thumbnail((460, 460)); i.save(O+n+".webp", quality=86, method=5); print(n, i.size, os.path.getsize(O+n+".webp"))
    sys.exit()
from rooms import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; reset(); sky([(0, "#ffffff"), (1, "#ffe9d0")], .5); r = random.Random(4)
iron = M("#3a3c48", .4, coat=.4)
if name == "bucket": # open at the top, 2 wide, its rim at z = 1
    for i in range(18):
        a, b = 2*math.pi*i/18, 2*math.pi*(i+.94)/18; c = random.Random(i).choice(["#a8622f", "#b86d35", "#9a5829", "#c0763c"]); v = [(R*math.cos(t), R*math.sin(t), z) for z, k in ((-.95, .74), (1, 1)) for R in (k, k-.1) for t in (a, (a+b)/2, b)]
        f = [(0, 1, 7, 6), (1, 2, 8, 7), (3, 9, 10, 4), (4, 10, 11, 5), (6, 7, 10, 9), (7, 8, 11, 10), (0, 6, 9, 3), (2, 5, 11, 8), (0, 3, 4, 1), (1, 4, 5, 2)]; me = bpy.data.meshes.new("s"); me.from_pydata(v, [], f); me.materials.append(M(c, .6, noise=.2, nscale=4, bump=.2)); link(bpy.data.objects.new("s", me))
    cyl((0, 0, -.93), (0, 0, -.85), .7, M("#5a3115", .8), n=48)
    for z, k in ((-.62, .795), (.62, .96)): [cyl((k*math.cos(t), k*math.sin(t), z), (k*math.cos(t+.14), k*math.sin(t+.14), z), .062, iron, n=10) for t in [i*.1309 for i in range(48)]]
    for s in (-1, 1): ball((s*1.0, -.12, .72), .12, iron, n=20)
    cam = ((0, -13, 4.2), (0, 0, 0), 190)
else: # a square wooden lid with a ring, seen from the front, 2 x 2
    for i in range(5): x = -1+i*.4; box(x+.012, x+.388, 0, .16, -1, 1, M(["#a8622f", "#b86d35", "#94552a", "#bd7239", "#a05c2c"][i], .6, noise=.2, nscale=4, bump=.2), .03)
    for z in (-.62, .62): box(-1.02, 1.02, -.07, 0, z-.11, z+.11, iron, .03); [ball((x, -.09, z), .06, iron, n=14) for x in (-.8, -.4, 0, .4, .8)]
    torus((0, -.12, 0), .24, .05, iron, rot=(math.pi/2, 0, 0)); ball((0, -.12, .25), .09, iron, n=16); cam = ((0, -14, 0), (0, 0, 0), 190)
light("AREA", (-4, -7, 6), (0, 0, 0), 620, "#ffe9c8", 3); light("AREA", (5, -5, 1), (0, 0, 0), 180, "#c9b4ff", 3)
bpy.context.scene.render.film_transparent = True; camera(*cam); bpy.context.scene.render.image_settings.color_mode = "RGBA"; render(f"{out}/{name}.png", 640, 640, scale, spp, 0)
