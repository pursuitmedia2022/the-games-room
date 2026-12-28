import sys,os,time
gd,od,scale,spp=("/tmp/cs/glb","/tmp/cs/t","60","20"); jobs=sys.argv[1:]
import textwrap
src=open("/home/user/gr/tools/profile-chips/render.py").read().split("\nfor i, n in")
exec(src[0].replace("gd, od, scale, spp, *names = sys.argv[1:]","")); body=textwrap.dedent(src[1].split("\n",1)[1].replace("bpy.ops.render.render(write_still=True)",""))
for j in jobs:
    n,*A=j.split(","); exec(body)
    tops=[o for o in bpy.context.scene.objects if o.parent is None and o.type not in("LIGHT","CAMERA")]; e=bpy.data.objects.new("turn",None); bpy.context.scene.collection.objects.link(e)
    for o in tops:o.parent=e
    for a in A:
        a=int(a)
        if os.path.exists(f"{od}/{n}_{a}.png"):continue
        t=time.time(); e.rotation_euler=(0,0,math.radians(a)); bpy.context.scene.render.filepath=f"{od}/{n}_{a}.png"; bpy.ops.render.render(write_still=True); print("T",n,a,round(time.time()-t,1))
