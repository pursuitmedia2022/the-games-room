# python turns.py <glbdir> <outdir> <scale%> <samples> <how many> names...   each character turning on the spot: name-00.png is the front, then all the way round (for the intro film's dancers)
import bpy, sys, math, os
gd, od, scale, spp, n, *names = sys.argv[1:]; n = int(n); src = open(os.path.dirname(os.path.abspath(__file__)) + "/../../profile-chips/render.py").read().split("\nfor i, n in")
exec(src[0].replace("gd, od, scale, spp, *names = sys.argv[1:]", ""))
body = src[1].split("\n", 1)[1].replace("bpy.ops.render.render(write_still=True)", "")
import textwrap; body = textwrap.dedent(body)
for who in names:
    k = n; n_ = n; n = who; exec(body); n = k
    tops = [o for o in bpy.context.scene.objects if o.parent is None and o.type not in ("LIGHT", "CAMERA")]; e = bpy.data.objects.new("turn", None); bpy.context.scene.collection.objects.link(e)
    for o in tops: o.parent = e
    for f in range(k):
        e.rotation_euler = (0, 0, f / k * 2 * math.pi); bpy.context.scene.render.filepath = f"{od}/{who}-{f:02d}.png"; bpy.ops.render.render(write_still=True)
