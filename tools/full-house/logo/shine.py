# python shine.py <name> <tilt back, degrees> <lean> <samples> <outdir>
# Only the light on a record: a black one, shot at the angle spin.html draws it, so its shine can be laid over any colour of vinyl. Kit: ../../trivia-stories/kit.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../trivia-stories"))
from kit import *
from mathutils import Matrix
name, tilt, lean, spp, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
reset(); pi = math.pi; bpy.context.scene.render.film_transparent = True
sky([(0, "#000000"), (.45, "#0a0810"), (.5, "#a0a0a8"), (.6, "#50505a"), (1, "#101014")], .5); light("AREA", (-6, -10, 9), (0, 0, 0), 1500, "#fff0dc", 5); light("AREA", (4, -8, 10), (0, 0, 0), 500, "#ffe2b0", 6)
hub = link(bpy.data.objects.new("hub", None)); blk = mat("#000000", .2, coat=1); own = [cyl((0, .1, 0), (0, -.08, 0), 4, blk, n=200, b=.05), cyl((0, -.05, 0), (0, -.115, 0), 1.42, mat("#000000", .45), n=128, b=.02), cyl((0, -.05, 0), (0, -.2, 0), .16, mat("#dfe6ee", .12, 1), n=48, b=.03)]
own += [torus((0, -.08, 0), 1.62+k*.09, .02, blk, (pi/2, 0, 0)) for k in range(26)]
for o in own: o.parent = hub
hub.matrix_world = Matrix.Rotation(math.radians(lean), 4, "Y") @ Matrix.Rotation(math.radians(-tilt), 4, "X"); camera((0, -24, 0), (0, 0, 0), 95); render(f"{out}/shine-{name}.png", 1000, 1000, 100, spp, 0)
