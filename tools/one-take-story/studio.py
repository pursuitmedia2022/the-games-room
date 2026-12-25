# The real game's art for One Take: Live at Eight. python studio.py <what> <samples> <outdir>
#   stage          the empty studio with bleed on every side (2000 x 1260; the 1600 x 900 stage is its middle)
#   disc-<n>       player colour n's trapdoor, shut, on a clear background (n = 0 to 7, theme.css --p1 to --p8)
#   open-<n>       the same trapdoor hanging open
# Then pack.py turns them into site/brand/one-take/*.webp. The camera is the concept's (scenes.py live1), so everything lines up.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
what, spp, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; reset(); os.makedirs(out, exist_ok=True)
C = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
neon = lambda c, e=7: mat(c, .4, emit=e); k = mat("#15131f", .35, .5); GOLD = lambda: mat("#e0a63c", .25, 1); s = bpy.context.scene
if what == "stage":
    sky([(0, "#1a0d44"), (1, "#0b0620")], .3); box(-60, 60, 16, 16.4, 0, 60, mat("#3a1f80", .8, noise=.3), 0)
    [light("AREA", (x, 13.9, .6), (x, 16, 9), 900, c, 5, 1) for x, c in ((-24, "#c03cff"), (-16, "#4f6cff"), (-6, "#c03cff"), (6, "#c03cff"), (16, "#4f6cff"), (24, "#c03cff"))]
    box(-60, 60, -40, 30, -.4, 0, mat("#1a1038", .12, .2, coat=1), 0)
    cyl((0, 5, 0), (0, 5, .5), 14.5, mat("#26164e", .2, .1, coat=1), n=128, b=.05); torus((0, 5, .5), 14.5, .07, neon("#ff4fa0", 9)); torus((0, 5, .03), 15.1, .05, neon("#4fd8ff", 7))
    box(-8.6, 8.6, 13, 13.6, 3.6, 13.0, mat("#1b1058", .4), .1)
    [box(*q, neon("#ffb52e", 8), .05) for q in ((-8.9, 8.9, 12.8, 13.1, 13.0, 13.25), (-8.9, 8.9, 12.8, 13.1, 3.35, 3.6), (-8.9, -8.65, 12.8, 13.1, 3.35, 13.25), (8.65, 8.9, 12.8, 13.1, 3.35, 13.25))]
    for i in range(9):
        for q in (-1, 1): x = q*(11+i*1.75); y = 13-min(i, 6)*1.15; c = ("#ff3d8b", "#b13cff", "#5a5cff", "#22b8ff")[i % 4]; box(x-.32, x+.32, y, y+.4, 0, 13.6-i*.5, mat("#171030", .3, coat=.5), .05); box(x-.1, x+.1, y-.12, y, .8, 12.9-i*.5, neon(c, 5), .03)
    light("AREA", (0, -14, 14), (0, 3, 0), 1700, "#b08cff", 18, 6); light("AREA", (0, 11, 12), (0, 0, 0), 1300, "#ff6ab8", 14, 3); light("SPOT", (0, -9, 15), (0, 0, 1), 5200, "#c9b4ff", .5, spot=70)
    for y in (3.4, 4.2): cyl((-26, y, 14.6), (26, y, 14.6), .08, k)
    for i in range(29): x = -25.2+i*1.8; cyl((x, 3.4, 14.6), (x+.9, 4.2, 14.6), .05, k); (i % 2 == 0) and (cyl((x, 3.6, 14.4), (x, 3.0, 13.5), .3, k, .36), cyl((x, 3.0, 13.5), (x, 2.97, 13.46), .3, neon(("#ffe9c2", "#ff8ad0", "#9fc4ff")[i//2 % 3], 14)))
    camera((0, -29, 7.2), (0, 3, 5.6), 30.4); render(f"{out}/stage.png", 2000, 1260, 85, spp, 0, pts=dict(p=(0, 0, .87), sTL=(-8.6, 13, 13), sBR=(8.6, 13, 3.6)))
else:
    kind, n = what.split("-"); c = C[int(n)]; z = .5; s.render.film_transparent = True
    s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True; s.world.node_tree.nodes["Background"].inputs[0].default_value = (*lin("#3a2a80"), 1); s.world.node_tree.nodes["Background"].inputs[1].default_value = 1.6
    side = mat("#4a30a0", .3, .2, coat=1)
    if kind == "disc":
        cyl((0, 0, z-.3), (0, 0, z+.35), 1.62, side, n=96, b=.05); box(-1.38, -.02, -.02, .02, z+.345, z+.36, k, 0); cyl((0, 0, z+.34), (0, 0, z+.36), 1.38, mat("#3a2a6a", .3, .5), n=64); box(-.02, .02, -1.36, 1.36, z+.355, z+.37, k, 0); [cyl((q*.5, 0, z+.35), (q*.5, 0, z+.38), .07, GOLD(), n=16) for q in (-1, 1)]
    else:
        for a in range(72): t = a*math.pi/36; box(1.55*math.cos(t)-.07, 1.55*math.cos(t)+.07, 1.55*math.sin(t)-.075, 1.55*math.sin(t)+.075, z-.3, z+.35, side, 0, rot=(0, 0, t))
        cyl((0, 0, z-2.6), (0, 0, z-2.55), 1.46, neon("#ff7a2e", 9), n=96)  # the red glow a long way down
        w = mat("#3a2010", .6); [box(1.47*math.cos(t)-.02, 1.47*math.cos(t)+.02, 1.47*math.sin(t)-.075, 1.47*math.sin(t)+.075, z-2.6, z+.3, w, 0, rot=(0, 0, t)) for t in (a*math.pi/36 for a in range(72))]
        light("AREA", (0, 0, z-2.4), (0, 0, 9), 700, "#ff6a2a", 2)
        d = mat("#4a3a86", .3, .5); [box(q*1.3-.04, q*1.3+.04, -.62, .62, z-.75, z+.3, d, .02, rot=(0, q*.16, 0)) for q in (-1, 1)]  # the two doors, hanging
    torus((0, 0, z+.36), 1.5, .08, neon(c, 1.7)); light("SPOT", (0, -9, 13), (0, 0, 1), 4200, "#fff0d8", .3, spot=16); light("AREA", (0, -14, 14), (0, 3, 0), 1700, "#b08cff", 18, 6)
    camera((0, -29, 7.2), (0, 3, 5.6), 38); r = s.render; r.use_border = r.use_crop_to_border = True
    x0, x1, y0, y1 = 680/1600, 920/1600, 670/900, 800/900; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0  # 240 x 130 stage units round the disc
    r.image_settings.color_mode = "RGBA"; render(f"{out}/{what}.png", 3200, 1800, 100, spp, 0, pts=dict(p=(0, 0, .87)))
