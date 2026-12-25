import sys; sys.path.insert(0,"/tmp/w")
from lib import *
import time, os
from bpy_extras.object_utils import world_to_camera_view as w2c
K,ST=sys.argv[1].split("-"); SCALE=int(sys.argv[2]); SPP=int(sys.argv[3]); OUT=sys.argv[4]
PH=ST in("phone","hero"); rnd=random.Random(7); t0=time.time()
hx=lambda s: lin(tuple(int(s[i:i+2],16)/255 for i in(0,2,4)))
PC=[hx(x) for x in ("E0262F","1F6FE5","18A04A","F2B705","7B3FC4","F07A13","E8368F","0FA3A3")]
W,HT=(390,844) if PH else (1600,900)
MARK={}
reset()
def cam(loc,tgt,px,W=W,HT=HT,ortho=False):
    """px = pixels per unit at the target"""
    sc=bpy.context.scene; cd=bpy.data.cameras.new("C"); o=bpy.data.objects.new("C",cd); sc.collection.objects.link(o); sc.camera=o
    d=Vector(tgt)-Vector(loc); o.location=loc; o.rotation_euler=d.to_track_quat("-Z","Y").to_euler(); cd.sensor_fit="HORIZONTAL"; cd.lens=36*d.length/(W/px); cd.clip_end=900
    if ortho: cd.type="ORTHO"; cd.ortho_scale=W/px
    return o
def finish(transp=False):
    sc=bpy.context.scene; sc.render.resolution_x=W; sc.render.resolution_y=HT; bpy.context.view_layer.update()
    json.dump({k:[round(w2c(sc,sc.camera,Vector(p)).x*W,1),round((1-w2c(sc,sc.camera,Vector(p)).y)*HT,1)] for k,p in MARK.items()},open(OUT.replace(".png",".json"),"w"))
    sc.render.film_transparent=transp; sc.render.image_settings.color_mode="RGBA" if transp else "RGB"
    render(OUT,SCALE,SPP,W,HT); print("DONE",OUT,round(time.time()-t0))
def par(o,p): o.parent=p; return o
def empty(loc,s=1,rot=(0,0,0)):
    e=bpy.data.objects.new("e",None); bpy.context.scene.collection.objects.link(e); e.location=loc; e.scale=(s,s,s); e.rotation_euler=rot; return e
def tube(name,pts,r,m,closed=False,color=None,radii=None):
    cu=bpy.data.curves.new(name,"CURVE"); cu.dimensions="3D"; cu.bevel_depth=r; cu.bevel_resolution=4; cu.use_fill_caps=True; s=cu.splines.new("POLY"); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    s.use_cyclic_u=closed; cu.materials.append(m); o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o)
    if color: o.color=(*color,1)
    return o
def rbox(name,w,d,h,r,m,loc=(0,0,0),color=None,seg=5):
    """rounded box, centred"""
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts); bmesh.ops.bevel(bm,geom=list(bm.edges),offset=r,segments=seg,profile=.5,affect="EDGES")
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(name,me,m,loc,color)
def loft(name,secs,m,n=64,p=3.2,color=None):
    """superellipse sections: (z, half w, half d, y centre)"""
    v=[];f=[]
    for z,a,b,yc in secs:
        for i in range(n):
            t=2*math.pi*i/n; c,s=math.cos(t),math.sin(t); v.append((a*abs(c)**(2/p)*(1 if c>=0 else -1),yc+b*abs(s)**(2/p)*(1 if s>=0 else -1),z))
    for k in range(len(secs)-1):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    v+=[(0,secs[0][3],secs[0][0]),(0,secs[-1][3],secs[-1][0])]; a=len(v)-2; q=(len(secs)-1)*n
    for i in range(n): j=(i+1)%n; f.append((a,j,i)); f.append((a+1,q+i,q+j))
    return obj(name,mesh(name,v,f),m,color=color)
def wood(c1,c2,sx=.4,sy=6,rough=.4,coat=.4,axis="x"):
    m=mat("wood",c1,rough=rough,coat=coat); nt=m.node_tree; b=nt.nodes["Principled BSDF"]; g=nt.nodes.new("ShaderNodeNewGeometry"); mp=nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(sx,sy,sy); n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Detail"].default_value=8; n.inputs["Scale"].default_value=1; n.inputs["Distortion"].default_value=.6
    r=nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68
    nt.links.new(g.outputs["Position"],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs["Vector"]); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs["Base Color"]); return m
def glow(rgb,s):
    m=bpy.data.materials.new("glow"); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=(*rgb,1); b.inputs["Emission Color"].default_value=(*rgb,1); b.inputs["Emission Strength"].default_value=s; return m
def ramp_noise(m,c1,c2,scale,lo=.35,hi=.65,detail=4):
    nt=m.node_tree; b=nt.nodes["Principled BSDF"]; g=nt.nodes.new("ShaderNodeNewGeometry"); n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=detail; r=nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); r.color_ramp.elements[0].position=lo; r.color_ramp.elements[1].position=hi
    nt.links.new(g.outputs["Position"],n.inputs["Vector"]); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs["Base Color"])
GOLD=lambda r=.22: mat("gold",(.86,.55,.2),rough=r,metal=1,coat=0)

# ============ A: PARTY LINE ============
def telephone(e,color,hook="on",cut=False,body=None,steel=None,dark=None,seed=0):
    """a rotary telephone, about 2 wide; e = parent empty; faces -y"""
    s=[]
    s.append(loft("body",[(0,.98,.80,0),(.05,1.03,.85,0),(.16,1.03,.85,0),(.3,.98,.79,.02),(.55,.86,.63,.12),(.8,.74,.48,.22),(1.0,.68,.4,.28),(1.1,.66,.36,.3),(1.15,.6,.3,.3)],body,color=color))
    # dial: a cream plate and a steel finger wheel on the sloped front
    a=math.radians(48); d=empty((0,-.52,.56),1.18,(a,0,0)); s.append(d)
    par(obj("plate",lathe("pl",[(0,.06),(.52,.06),(.56,.04),(.58,-.12)],64),mat("cream",(.86,.78,.62),rough=.3)),d)
    import bmesh
    # finger wheel with ten holes, built as a fine annulus
    v=[];f=[];N=200;M=16;idx={}
    hol=[(.415*math.cos(math.radians(35+i*31)),.415*math.sin(math.radians(35+i*31))) for i in range(10)]
    for i in range(N):
        for j in range(M+1):
            t=2*math.pi*i/N; r=.30+.24*j/M; v.append((r*math.cos(t),r*math.sin(t),.1))
    for i in range(N):
        for j in range(M):
            t=2*math.pi*(i+.5)/N; r=.30+.24*(j+.5)/M; x,y=r*math.cos(t),r*math.sin(t)
            if min((x-p)**2+(y-q)**2 for p,q in hol)>.075**2: q=(i+1)%N; f.append((i*(M+1)+j,q*(M+1)+j,q*(M+1)+j+1,i*(M+1)+j+1))
    w=obj("wheel",mesh("wheel",v,f),steel); mo=w.modifiers.new("s","SOLIDIFY"); mo.thickness=.03; par(w,d)
    par(obj("hub",lathe("hub",[(0,.15),(.27,.15),(.31,.12),(.32,.06)],48),steel),d)
    for x in(-.42,.42):
        for y in(.12,.5): s.append(rbox("pr",.13,.1,.26,.04,body,(x,y,1.2),color))
    h=empty((0,.3,1.42)); s.append(h)
    if hook=="up": h.location=(.12,.05,2.02); h.rotation_euler=(0,math.radians(-16),0)
    if hook=="fly": h.location=(-.35,-.4,2.3); h.rotation_euler=(.2,math.radians(38),.2)
    pts=[(-.95+1.9*i/16, 0, .06+.16*math.sin(math.pi*i/16)) for i in range(17)]
    par(tube("bar",pts,.125,body,color=color,radii=[1.05-.25*math.sin(math.pi*i/16) for i in range(17)]),h)
    for x in(-.95,.95):
        c=obj("cup",lathe("cup",[(0,-.24),(.24,-.24),(.29,-.2),(.29,-.1),(.21,.02),(.15,.14),(0,.17)],40),body,(x,0,.02),color); par(c,h)
        par(obj("cap",lathe("cap",[(0,-.255),(.2,-.255),(.24,-.235)],32),dark,(x,0,.02)),h)
    bpy.context.view_layer.update()
    # curly cord from the handset's left cup to the body
    A=h.matrix_local@Vector((-.95,0,-.2)) if hook!="fly" else h.matrix_local@Vector((-.95,0,-.24)); B=Vector((-.93,-.1,.18))
    ctrl=[A,A+Vector((-.42,-.1,-.45)),B+Vector((-.62,-.12,-.05)),B]
    def bz(t): q=[Vector(p) for p in ctrl]; 
    def bez(t):
        q=[Vector(p) for p in ctrl]
        while len(q)>1: q=[q[i].lerp(q[i+1],t) for i in range(len(q)-1)]
        return q[0]
    def coil(t0,t1,n=26):
        P=[]; NN=n*14
        for i in range(NN+1):
            t=t0+(t1-t0)*i/NN; c=bez(t); g=(bez(min(1,t+.01))-bez(max(0,t-.01))).normalized(); u=g.cross(Vector((0,1,0))).normalized(); w_=g.cross(u); a=2*math.pi*n*i/NN; P.append(c+(u*math.cos(a)+w_*math.sin(a))*.085)
        return P
    if not cut: s.append(tube("cord",coil(0,1),.026,dark))
    else:
        s.append(tube("cord",coil(0,.34,9),.026,dark)); s.append(tube("cord",coil(.68,1,8),.026,dark))
    for o in s: par(o,e)
def party():
    body=mat("bake",objcol=True,rough=.16,coat=1); steel=mat("steel",(.75,.75,.78),rough=.2,metal=1,coat=0); dark=mat("dk",(.02,.018,.02),rough=.35)
    if ST=="hero":
        world((1,.95,.9),.45); light("AREA",(-6,-8,9),(0,0,1),(5,5),520); light("AREA",(7,-5,5),(0,0,1),(2,6),260); light("AREA",(0,4,8),(0,0,1),(5,3),400)
        e=empty((0,0,0)); telephone(e,PC[0],"on",body=body,steel=steel,dark=dark); cam((0,-14,6.2),(-.15,0,.85),138); MARK["dial"]=(0,-.63,.67); return finish(True)
    dkr=ST=="reveal"
    wallc=mat("wall",hx("F0B58C") if not dkr else hx("B4456B"),rough=.7,coat=0)
    plane("w",-40,-40,40,40,0,wallc).rotation_euler=(math.pi/2,0,0)
    # wall panelling: slim vertical ribs
    for i in range(-24,25): tube("rib",[(i*.95,0,-14),(i*.95,0,14)],.05,wallc)
    if PH:
        world((1,.94,.88),.55); light("AREA",(-5,-9,9),(0,0,2),(5,5),900,(1,.93,.84)); cam((0,-20,0),(0,0,0),52)
        wn=wood(hx("5A2E17"),hx("8A4B26")); rbox("sh",12,2.4,.3,.06,wn,(0,-1.2,-5.6)); rbox("sh",12,.2,3,.02,wn,(0,-1.9,-7.3)); return finish()
    world((1,.94,.88) if not dkr else (.9,.6,.85),.62 if not dkr else .22)
    light("AREA",(-10,-16,14),(0,0,0),(9,9),5200 if not dkr else 1100,(1,.93,.84)); light("AREA",(14,-10,4),(4,0,0),(2,10),700 if not dkr else 160,(1,.8,.7))
    cam((0,-30,3.2),(0,-1,-.25),78)
    wn=wood(hx("5A2E17"),hx("8A4B26")); br=GOLD()
    X=[-7.45,-4.85,4.85,7.45]; Z=[.55,-2.95]; k=0
    if ST=="start":
        order=[(-7.5,-3.5),(-5.35,-3.5),(-3.2,-3.5),(-1.05,-3.5),(1.05,-3.5),(3.2,-3.5),(5.35,-3.5),(7.5,-3.5)]
        rbox("sh",18.6,2.5,.26,.06,wn,(0,-1.15,-3.63))
        for i,(x,z) in enumerate(order):
            e=empty((x,-1.15,z),.82,(0,0,-x*.03)); telephone(e,PC[i],"up" if i in(2,6) else "on",body=body,steel=steel,dark=dark); bpy.context.view_layer.update(); MARK[f"d{i}"]=tuple(e.matrix_world@Vector((0,-.63,.67)))
        return finish()
    for side in(-1,1):
        for z in Z:
            rbox("sh",5.3,2.3,.22,.05,wn,(side*6.15,-1.1,z-.11))
            for bx in(-1.9,1.9): tube("br",[(side*6.15+bx,-.05,z-.9),(side*6.15+bx,-.35,z-.55),(side*6.15+bx,-1.5,z-.24)],.05,br)
    TURN,PHO=1,2
    for i in range(8):
        x=X[(i%2)+(0 if (i//2)%2==0 else 2)]; z=Z[i//4]
        hook="on"; cut=False
        if ST=="clue" and i==TURN: hook="up"
        if dkr: hook="fly" if i==PHO else "on"; cut=i==PHO
        e=empty((x+.12,-1.15,z),.95,(0,0,-x*.025)); telephone(e,PC[i],hook,cut,body=body,steel=steel,dark=dark); bpy.context.view_layer.update(); MARK[f"d{i}"]=tuple(e.matrix_world@Vector((0,-.63,.67))); MARK[f"s{i}"]=(x,-2.25,z-.11); MARK[f"t{i}"]=tuple(e.matrix_world@Vector((0,0,1.6)))
        if dkr and i==PHO: light("SPOT",(x-1,-13,8),(x,-1,z+1),0,9000,(1,.93,.8)).data.spot_size=.3
    # the topic sign: a lit box in a gold frame
    if not dkr:
        rbox("fr",5.75,.5,3.3,.24,br,(0,-.3,1.15)); rbox("in",5.35,.5,2.9,.18,glow(hx("FFE9C4"),.62),(0,-.42,1.15))
    else:
        rbox("fr",5.75,.5,3.3,.24,br,(0,-.3,1.15)); rbox("in",5.35,.5,2.9,.18,glow(hx("FFDDA6"),.7),(0,-.42,1.15))
    MARK["sign"]=(0,-.67,1.15); finish()

# ============ C: MASQUERADE ============
def mask_mesh():
    n,mn=150,100; v=[];ok=[];f=[]
    def inside(x,y):
        ax=abs(x)
        top=.50+.16*math.sin(min(1,ax/1.05)*math.pi*.95)+ (.24*max(0,(ax-.72)/.43)**1.6)
        bot=-.36-.12*math.sin(min(1,ax/1.0)*math.pi*1.0)+ .30*max(0,1-(ax/.2)**2)*0 +.55*max(0,(ax-.62)/.5)**2
        if ax<.19: bot=-.36+.2*(ax/.19)**2-.12
        lim=1.13-.55*max(0,.42-y)**1.5-.9*max(0,y-.62)
        return min(top-y,y-bot,(lim-ax))
    def eye(x,y):
        ax=abs(x)-.47; yy=y-.04-ax*.28; return 1-((ax/.29)**2+(yy/(.155*(1-.25*ax)))**2)
    V={}
    def z(x,y): 
        r=math.hypot(x*.85,y*.7); e=eye(x,y); rim=.05*math.exp(-((e+.12)/.13)**2); d=inside(x,y); edge=.045*math.exp(-((d-.035)/.03)**2)
        nose=.26*math.exp(-(x/.15)**2)*max(0,min(1,(.35-y)/.7)); brow=.07*math.exp(-((y-.33-.12*abs(x))/.09)**2)*math.exp(-((abs(x)-.45)/.4)**2)
        return .55-.36*r*r+rim+edge+nose+brow
    N=230; M=140
    for i in range(N+1):
        for j in range(M+1): x=-1.16+2.32*i/N; y=-.62+1.6*j/M; v.append((x,y,z(x,y))); ok.append(inside(x,y)>0 and eye(x,y)<0)
    for i in range(N):
        for j in range(M):
            q=(i*(M+1)+j,(i+1)*(M+1)+j,(i+1)*(M+1)+j+1,i*(M+1)+j+1)
            if all(ok[k] for k in q): f.append(q)
    me=mesh("mask",v,f); import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[x for x in bm.verts if not x.link_faces],context="VERTS")
    for _ in range(3):
        b=[x for x in bm.verts if x.is_boundary]; pos_={x:sum((e.other_vert(x).co for e in x.link_edges if e.is_boundary),Vector())/2 for x in b}
        for x in b: x.co=x.co.lerp(pos_[x],.6)
    bm.to_mesh(me); bm.free(); return me,z
MM=None
def mask(e,gold,gem,feather,color,plume=True,seed=1):
    global MM
    if MM is None: MM=mask_mesh()
    me,z=MM; R=random.Random(seed)
    o=obj("mask",me,gold); 
    if not o.modifiers: s=o.modifiers.new("s","SOLIDIFY"); s.thickness=.05
    par(o,e)
    # curls of gold laid on the brow, and stones
    for sg in(-1,1):
        for (cx,cy,r0,tn,d) in((.5,.42,.13,1.5,1),(.88,.42,.11,1.4,-1),(.2,.36,.08,1.3,-1),(.8,-.12,.1,1.3,1)):
            P=[]
            for i in range(40): t=i/39; a=d*tn*2*math.pi*t; r=r0*(1-t*.85); x=cx+r*math.cos(a); y=cy+r*math.sin(a); P.append((sg*x,y,z(x,y)+.025))
            par(tube("curl",P,.02,GG),e)
    for x,y,r in((0,.4,.085),(-.68,.5,.04),(.68,.5,.04),(-.32,.5,.035),(.32,.5,.035)):
        g=obj("gem",lathe("gem",[(0,.6),(.55,.5),(1,.1),(1,0)],8),gem,(x,y,z(x,y)+.01),color,smooth=False); g.scale=(r,r,r); par(g,e)
    if plume:
        for k,(bx,by,an,L) in enumerate([(.86,.5,84,1.0),(.92,.48,62,.95),(.96,.44,40,.8)]):
            a=math.radians(an); v=[];f=[];n=26
            for i in range(n+1):
                t=i/n; cur=.35*t*t*(1 if an<90 else -1 if an>90 else .3); x=bx+L*t*math.cos(a)+cur*.5; y=by+L*t*math.sin(a)-.25*t*t*abs(math.cos(a)); w=.2*math.sin(math.pi*min(1,t*.93+.07))**.7
                nx,ny=-math.sin(a),math.cos(a); zc=.38-.1*k%2*0+.1*math.sin(t*2)-.05*k
                for q in range(9): u=q/4-1; j=.06*R.uniform(-1,1)*abs(u); v.append((x+nx*w*u+j*.4,y+ny*w*u+j-.1*abs(u)*w,zc-.07*u*u))
            for i in range(n):
                for q in range(8): f.append((i*9+q,(i+1)*9+q,(i+1)*9+q+1,i*9+q+1))
            fo=obj("fe",mesh("fe",v,f),feather,color=color); par(fo,e); 
            P=[]
            for i in range(n+1): P.append(tuple(v[i*9+4][c]+(.012 if c==2 else 0) for c in range(3)))
            par(tube("quill",P,.012,GG),e)
def velvet(c,sheen=(1,1,1)):
    m=mat("velvet",c,rough=.85,coat=0,spec=.1); b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Sheen Weight"].default_value=.45; b.inputs["Sheen Roughness"].default_value=.6; b.inputs["Sheen Tint"].default_value=(*sheen,1); return m
def drape(x0,x1,z0,z1,y,m,folds=9,amp=.5,pinch=0,seed=0):
    R=random.Random(seed); ph=[R.random()*6 for _ in range(4)]; n,k=int(folds*26),40; v=[];f=[]
    for i in range(n+1):
        u=i/n
        for j in range(k+1):
            t=j/k; s=u*folds*2*math.pi+.7*math.sin(u*9+ph[0])+.25*math.sin(t*4+ph[1]); z=z0+(z1-z0)*t
            xx=x0+(x1-x0)*u; yy=y+amp*(math.sin(s)+.28*math.sin(2*s+ph[2]+t))*(.75+.25*(1-t)); 
            if pinch: g=math.exp(-((t-.38)/.17)**2); side=x0 if pinch<0 else x1; xx=xx+(side-xx)*g*.62
            v.append((xx,yy,z))
    for i in range(n):
        for j in range(k): f.append((i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1))
    return obj("drape",mesh("dr",v,f),m)
def swag(x0,x1,z,drop,y,m):
    v=[];f=[];n,k=60,40
    for i in range(n+1):
        u=i/n
        for j in range(k+1):
            t=j/k; sag=4*u*(1-u); zz=z-.2*(1-t)-drop*t*sag-.25*t; fold=.16*math.sin(t*6*2*math.pi)*(.25+.75*sag); v.append((x0+(x1-x0)*u,y-.5*sag*math.sin(math.pi*t)-.25+fold,zz))
    for i in range(n):
        for j in range(k): f.append((i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1))
    o=obj("swag",mesh("sw",v,f),m)
    tube("trim",[(x0+(x1-x0)*i/n,y-.42,z-drop*4*(i/n)*(1-i/n)-.27) for i in range(n+1)],.07,GG); return o
def masque():
    global GG
    GG=GOLD(.2); gold=mat("mk",(.9,.6,.24),rough=.26,metal=1,coat=.4,bump=.1,bscale=9); gem=mat("gem",objcol=True,rough=.05); fe=mat("feather",objcol=True,rough=.6,coat=0)
    b=fe.node_tree.nodes["Principled BSDF"]; b.inputs["Sheen Weight"].default_value=.6
    if ST=="hero":
        world((.8,.85,1),.5); light("AREA",(-5,6,9),(0,0,0),(4,4),700,(1,.93,.82)); light("AREA",(6,2,6),(0,0,0),(2,6),350,(.8,.85,1)); light("AREA",(0,-6,6),(0,0,0),(6,2),160,(1,.7,.4))
        e=empty((0,-.35,0)); mask(e,gold,gem,fe,PC[int(os.environ.get("CI","0"))]); cam((0,0,16),(0,0,0),112); return finish(True)
    dk=ST=="reveal"; vb=velvet(hx("12206B"),(.45,.6,1)); vb2=velvet(hx("0B1550"),(.4,.5,1))
    def frame():
        rbox("f1",6.9,.4,3.0,.2,GG,(0,-1.6,1.75)); rbox("f2",6.45,.4,2.55,.14,mat("f2",hx("7A5522"),rough=.4,metal=1,coat=0),(0,-1.7,1.75)); rbox("f3",6.25,.4,2.35,.12,mat("f3",hx("0D1440"),rough=.35),(0,-1.75,1.75))
        for sx in(-1,1):
            for sz in(-1,1):
                for q in range(3):
                    P=[]
                    for i in range(40): t=i/39; a=(1.6)*2*math.pi*t+q*2.1; r=.42*(1-t*.9); P.append((sx*(3.3+ [0,.1,-.5][q]+r*math.cos(a)),-2.0,1.75+sz*(1.35+[.05,-.45,.12][q]+r*math.sin(a)*.8)))
                    tube("cr",P,.055,GG)
        MARK["sign"]=(0,-1.95,1.75)
    if ST=="frame":
        world((.6,.7,1),.3); light("AREA",(-7,-15,12),(0,0,0),(6,6),4200,(1,.92,.8)); light("AREA",(9,-18,8),(2,0,0),(6,8),500,(.6,.7,1)); cam((0,-34,1),(0,-1.5,0),84); frame(); return finish(True)
    drape(-16,16,-9,12,1.5,vb,folds=22,amp=.42,seed=3)
    if PH:
        world((.6,.7,1),.22); light("AREA",(-6,-12,12),(0,0,2),(5,5),1900,(1,.93,.84)); cam((0,-24,0),(0,0,0),52); return finish()
    drape(-13,-6.6,-9,9,-.6,vb2,folds=6,amp=.42,pinch=-1,seed=5); drape(6.6,13,-9,9,-.6,vb2,folds=6,amp=.42,pinch=1,seed=6)
    for i in range(4): swag(-12+i*6,-6+i*6,5.75,1.25,-1.3,vb2)
    for s in(-1,1): 
        tube("tie",[(s*(10.75+.5*math.sin(a/3)),-1.45+.3*math.cos(a/2),-2.2+a*.06) for a in range(-6,7)],.14,GG)
    fl=mat("floor",hx("0A0E2C"),rough=.1); plane("fl",-40,-20,40,4,-5.55,fl)
    world((.6,.7,1),.26 if not dk else .09)
    light("AREA",(-7,-15,12),(0,0,0),(6,6),4200 if not dk else 900,(1,.92,.8)); light("AREA",(9,-18,8),(2,0,0),(6,8),700 if not dk else 200,(.6,.7,1))
    cam((0,-34,1),(0,-1.5,0),84)
    # candle stands either side
    for s in(-1,1):
        x=s*8.35
        tube("st",[(x,-2.4,-5.5),(x,-2.4,.13)],.07,GG); obj("ft",lathe("ft",[(0,.35),(.12,.3),(.2,.12),(.7,.05),(.72,0)],40),GG,(x,-2.4,-5.55))
        for dx,h in((-.75,.35),(0,.9),(.75,.35)):
            if dx: tube("arm",[(x,-2.4,-.9),(x+dx*.6,-2.4,-1.0),(x+dx,-2.4,-.6),(x+dx,-2.4,h-.75)],.05,GG)
            obj("cu",lathe("cu",[(0,0),(.12,.02),(.2,.14),(.17,.14),(0,.1)],24),GG,(x+dx,-2.4,h-.8)); obj("cn",lathe("cn",[(.085,0),(.085,.62),(.06,.66),(0,.66)],20),mat("wax",(.62,.5,.36),rough=.4),(x+dx,-2.4,h-.7))
            obj("fl",lathe("fl",[(0,0),(.05,.05),(.06,.12),(.035,.22),(0,.34)],16),glow((1,.45,.1),3.2),(x+dx,-2.4,h-.02)); light("POINT",(x+dx,-2.7,h+.3),(0,0,0),0,60,(1,.6,.25))
    if ST in("start","ball"):
        for i,(x,z,r) in enumerate([(-6.1,-1.9,10),(-3.75,-2.9,4),(-1.25,-3.3,1),(1.25,-3.3,-1),(3.75,-2.9,-4),(6.1,-1.9,-10)]): pass
        return finish()
    PHO=2
    X=[-7.2+i*(14.4/7) for i in range(8)]
    for i,x in enumerate(X):
        z=-2.35+.028*x*x*.8; MARK[f"c{i}"]=(x*.93,-3,z)
        if dk and i==PHO: light("SPOT",(x-3,-16,9),(x*.93,-3,z),0,6500,(1,.95,.85)).data.spot_size=.22
    # the topic hangs in a gilt frame
    rbox("f1",6.9,.4,3.0,.2,GG,(0,-1.6,1.75)); rbox("f2",6.45,.4,2.55,.14,mat("f2",hx("7A5522"),rough=.4,metal=1,coat=0),(0,-1.7,1.75)); rbox("f3",6.25,.4,2.35,.12,mat("f3",hx("0D1440"),rough=.35),(0,-1.75,1.75))
    for sx in(-1,1):
        for sz in(-1,1):
            for q in range(3): 
                P=[]
                for i in range(40): t=i/39; a=(1.6)*2*math.pi*t+q*2.1; r=.42*(1-t*.9); P.append((sx*(3.3+ [0,.1,-.5][q]+r*math.cos(a)),-2.0,1.75+sz*(1.35+[.05,-.45,.12][q]+r*math.sin(a)*.8)))
                tube("cr",P,.055,GG)
    MARK["sign"]=(0,-1.95,1.75); finish()

# ============ D: THE FLOCK ============
FL=[]
def fleece_mesh(R,h=.045):
    P=Paint(); 
    for i in range(130):
        z=1-2*(i+.5)/130; a=i*2.39996; r=math.sqrt(1-z*z); q=(1.02*r*math.cos(a),.72*r*math.sin(a),.68*z); k=R.uniform(.95,1.05); P.ball((q[0]*k,q[1]*k,q[2]*k),R.uniform(.15,.2),(1,1,1))
    P.ball((0,0,0),.62,(1,1,1)); P.cap((-.5,0,0),(.5,0,0),.58,.58,(1,1,1)); return P
def sheep(e,wool,dark,R,fleece):
    par(obj("fl",fleece,wool),e)
    for x in(-.5,.5):
        for y in(-.3,.3): par(tube("leg",[(x,y,-.45),(x*1.02,y,-1.12)],.095,dark),e); par(obj("hoof",lathe("hf",[(0,0),(.12,0),(.11,.12),(0,.12)],20),dark,(x*1.02,y,-1.2)),e)
def flock():
    wool=mat("wool",(.90,.87,.80),rough=.95,coat=0,bump=.5,bscale=16); b=wool.node_tree.nodes["Principled BSDF"]; b.inputs["Sheen Weight"].default_value=.5; b.inputs["Subsurface Weight"].default_value=.15; b.inputs["Subsurface Radius"].default_value=(.2,.16,.12)
    dark=mat("dk",(.03,.026,.03),rough=.5,coat=.1); R=random.Random(4)
    o=fleece_mesh(R).build("fleece",.035,42,wool); fl=o.data; bpy.data.objects.remove(o)
    if ST=="hero":
        world((.75,.88,1),.8); light("AREA",(-6,-8,9),(0,0,0),(4,4),900,(1,.92,.8)); e=empty((0,0,0)); sheep(e,wool,dark,R,fl)
        for q_ in(-1,1): er=obj("ear",lathe("er",[(0,1),(.5,.87),(.87,.5),(1,0),(.87,-.5),(.5,-.87),(0,-1)],24),dark,(q_*.7,-.74,.40)); er.scale=(.27,.1,.15); er.rotation_euler=(0,q_*.45,0); par(er,e)
        cam((0,-16,3),(0,0,-.1),132); MARK["head"]=(0,-.8,.35); return finish(True)
    dk=ST=="reveal"
    gz=lambda x,y: .35*math.sin(x*.16+1)+.02*(y+6)+ (.25*math.sin(x*.4+y*.25)) + (max(0,y-14)**1.25)*.045*(1+.35*math.sin(x*.09+.6))
    v=[];f=[];n=140
    for i in range(n+1):
        for j in range(n+1): x=-45+90*i/n; y=-14+70*j/n; v.append((x,y,gz(x,y)))
    for i in range(n):
        for j in range(n): f.append((i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1))
    gm=mat("grass",(.1,.3,.05),rough=.9,coat=0); ramp_noise(gm,hx("3F8A2C") if not dk else hx("2F6B4A"),hx("7CBF3F") if not dk else hx("4F8F5A"),.35); obj("ground",mesh("g",v,f),gm)
    # grass: patches of blades, instanced
    ps=[]
    bl=mat("blade",(.2,.45,.08),rough=.6,coat=0); ramp_noise(bl,hx("3C8A25"),hx("9BD04A"),.6); 
    for p in range(5):
        v=[];f=[]
        for i in range(900):
            x,y=R.uniform(-1.1,1.1),R.uniform(-1.1,1.1); a=R.random()*6.28; h=R.uniform(.12,.3); w=.018; lx,ly=R.gauss(0,.07),R.gauss(0,.07); k=len(v); c,s=math.cos(a)*w,math.sin(a)*w
            v+=[(x-c,y-s,0),(x+c,y+s,0),(x+c*.7+lx*.4,y+s*.7+ly*.4,h*.6),(x-c*.7+lx*.4,y-s*.7+ly*.4,h*.6),(x+lx,y+ly,h)]; f+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]
        ps.append(mesh("patch",v,f))
    for i in range(-15,16):
        for j in range(0,17):
            x,y=i*1.9+R.uniform(-.3,.3),-12.5+j*1.8+R.uniform(-.3,.3); o=obj("p",R.choice(ps),bl,(x,y,gz(x,y)-.02)); o.rotation_euler=(math.atan2(gz(x,y+.5)-gz(x,y-.5),1),-math.atan2(gz(x+.5,y)-gz(x-.5,y),1),0)
    for i in range(170):
        x,y=R.uniform(-15,15),R.uniform(-9,10); d=obj("daisy",lathe("ds",[(0,.02),(.05,.03),(.12,0)],10),mat("ds",(.95,.93,.88),rough=.6,coat=0) if i<1 else bpy.data.materials["ds"],(x,y,gz(x,y)+.26)); obj("dc",lathe("dc",[(0,.03),(.04,.02),(.045,0)],10),mat("dc",hx("F5B81C"),rough=.6,coat=0) if i<1 else bpy.data.materials["dc"],(x,y,gz(x,y)+.275))
    # sky
    w=bpy.data.worlds.new("W"); bpy.context.scene.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes["Background"]; tc=nt.nodes.new("ShaderNodeTexCoord"); sp=nt.nodes.new("ShaderNodeSeparateXYZ"); rp=nt.nodes.new("ShaderNodeValToRGB"); E_=rp.color_ramp.elements
    E_[0].position=0; E_[0].color=(*(hx("CFEBFA") if not dk else hx("F0A46A")),1); E_[1].position=.38; E_[1].color=(*(hx("3FA0E6") if not dk else hx("3B2A6B")),1); nt.links.new(tc.outputs["Generated"],sp.inputs[0]); nt.links.new(sp.outputs["Z"],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.95 if not dk else .8
    sun=light("SUN",(-8,-9,11) if not dk else (-12,-6,5),(0,0,0),0,3.4 if not dk else 3.4,(1,.94,.82) if not dk else (1,.62,.4)); sun.data.angle=.06
    cw=mat("cloud",(1,1,1),rough=1,coat=0,emis=0); cb=cw.node_tree.nodes["Principled BSDF"]; cb.inputs["Emission Color"].default_value=(*(1,1,1),1) if not dk else (1,.6,.45,1); cb.inputs["Emission Strength"].default_value=.35 if not dk else .12
    for cx,cz,s in((-13,8.6,1.0),(15,9.4,1.1),(-24,10.5,1.0),(25,8.2,.8)):
        P=Paint()
        for i in range(16): u=R.uniform(-1,1); P.ball((u*3.4,R.uniform(-.6,.6),R.uniform(0,1.5)*(1-abs(u))),R.uniform(.7,1.25)*(1.15-abs(u)*.6),(1,1,1))
        o=P.build("cl",.16,5,cw); o.location=(cx,48,cz); o.scale=(s,s,s*.85)
    # far trees and a fence
    tr=mat("tree",hx("2E7A35") if not dk else hx("25503F"),rough=.95,coat=0,bump=.6,bscale=3)
    for i in range(34):
        x=R.uniform(-32,32); 
        if abs(x)<8 : continue
        y=R.uniform(38,50); P=Paint(); 
        for q in range(9): P.ball((R.gauss(0,.8),R.gauss(0,.5),1.6+R.gauss(0,.8)),R.uniform(.6,1.0),(1,1,1))
        o=P.build("t",.2,5,tr); o.location=(x,y,gz(x,y)); o.scale=[R.uniform(.9,1.6)]*3
    fw=wood(hx("8B6240"),hx("C29A6C"),sy=5,rough=.8,coat=0)
    for i in range(-9,10):
        if PH: break
        x=i*3.0; y=11; z=gz(x,y); rbox("post",.24,.24,1.7,.05,fw,(x,y,z+.7))
        for h in(.55,1.15): b_=rbox("rail",3.1,.1,.2,.04,fw,(x+1.5,y-.12,(z+gz(x+3,y))/2+h)); b_.rotation_euler=(0,-math.atan2(gz(x+3,y)-z,3),0)
    if PH: cam((0,-22,6),(0,0,3.2),52); return finish()
    cam((0,-27,5.9),(0,0,2.55),80)
    if ST=="start": S=[(-4.4,-6.4),(-1.47,-6.7),(1.47,-6.7),(4.4,-6.4),(-8.3,2.6),(-4.95,2.4),(4.95,2.4),(8.3,2.6)]
    else: S=[(-4.55,-5),(-1.5,-5.3),(1.5,-5.3),(4.55,-5),(-8.3,4.4),(-4.25,4.2),(4.25,4.2),(8.3,4.4)]
    TURN,PHO=1,2
    for i,(x,y) in enumerate(S):
        z=gz(x,y); r=(0,0,R.uniform(-.25,.25)); 
        if dk and i==PHO:
            # the wolf steps out of its fleece
            fur=mat("fur",hx("5E6672"),rough=.9,coat=0,bump=.9,bscale=11); P=Paint(); c=(1,1,1)
            P.cap((-.55,0,.1),(.55,0,.12),.5,.58,c); 
            for x_ in(-.5,.5):
                for y_ in(-.24,.24): P.cap((x_,y_,0),(x_*1.05,y_,-1.0),.24,.12,c); P.ball((x_*1.05,y_-.08,-1.08),.15,c)
            P.curve([(.75,.2,.2),(1.5,.25,.5),(1.75,.2,1.25)],[.16,.32,.05],c,n=12)
            for q in range(46): a=R.random()*6.28; P.cap((.6*math.cos(a)*.8,.2*math.sin(a)-.15,.35),(.8*math.cos(a),.3*math.sin(a)-.2,.35+.35*math.sin(a)*.5+.25),.12,.03,c)
            e=empty((x,y,z+1.25),1.12); par(P.build("wolf",.04,12,fur),e)
            for s_ in(-1,1):
                er=obj("ear",lathe("ear",[(.3,0),(.2,.35),(.0,.72)],24),fur,(s_*.42,-.62,.98)); er.scale=(1,.45,1); er.rotation_euler=(0,s_*.28,0); par(er,e)
                ei=obj("eari",lathe("ear",[(.17,0),(.11,.25),(.0,.5)],24),mat("pink",hx("D98C94"),rough=.8,coat=0),(s_*.42,-.74,1.02)); ei.scale=(1,.35,1); ei.rotation_euler=(0,s_*.28,0); par(ei,e)
            fo=obj("coat",fl,wool,(x-.75,y-2.0,z+.3)); fo.scale=(.8,.9,.4); fo.rotation_euler=(.1,.15,.5)
            MARK[f"h{i}"]=tuple(e.matrix_world@Vector((0,0,0))) if 0 else (x,y-1.0,z+1.25+.6); MARK[f"b{i}"]=(x,y-1,z)
            continue
        e=empty((x,y,z+1.28),1.08,r); sheep(e,wool,dark,R,fl); [par((lambda q:(setattr(q,"scale",(.27,.1,.15)),setattr(q,"rotation_euler",(0,q_*.45,0)),q)[2])(obj("ear",lathe("er",[(0,1),(.5,.87),(.87,.5),(1,0),(.87,-.5),(.5,-.87),(0,-1)],24),dark,(q_*.66,-.74,.40))),e) for q_ in(-1,1)]; MARK[f"h{i}"]=(x+math.sin(r[2])*.9,y-.95,z+1.62); MARK[f"b{i}"]=(x,y-.9,z)
        if ST=="clue" and i==TURN: pass
    if ST!="start":
        sw_=wood(hx("9A6B3F"),hx("D2A470"),sy=4,rough=.75,coat=0)
        for x in(-1.9,1.9): rbox("po",.26,.26,5.2,.05,sw_,(x,6.2,gz(x,6.2)+1.8))
        for k in range(3): b_=rbox("pl",6.6+[.0,.25,-.1][k],.2,.93,.07,sw_,([0,.06,-.05][k],5.95,4.55+k*.98)); b_.rotation_euler=(0,[.01,-.008,.012][k],0)
        MARK["sign"]=(0,5.8,5.53)
    finish()

# ============ B: FUNNY MONEY ============
def img_mat(path,rough=.7,emit=None,es=0,alpha=False):
    m=mat("img",(1,1,1),rough=rough,coat=0,spec=.2); nt=m.node_tree; b=nt.nodes["Principled BSDF"]; t=nt.nodes.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(path); nt.links.new(t.outputs[0],b.inputs["Base Color"])
    if emit: q=nt.nodes.new("ShaderNodeTexImage"); q.image=bpy.data.images.load(emit); nt.links.new(q.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=es
    return m
def note(w,h,m,loc,rot,seed=0,curl=.12,flat=False):
    R=random.Random(seed); p1,p2=R.random()*6,R.random()*6; n,k=44,20; v=[];f=[];uv=[]
    for i in range(n+1):
        for j in range(k+1):
            u,t=i/n,j/k; x,y=(u-.5)*w,(t-.5)*h; z=0 if flat else curl*(.5+.5*math.sin(u*4.2+p1+t*.7))+curl*1.3*(abs(u-.5)*2)**4*(1 if R else 1)*.8+.04*math.sin(t*5+p2); v.append((x,y,z)); uv.append((u,t))
    for i in range(n):
        for j in range(k): f.append((i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1))
    me=mesh("note",v,f); L=me.uv_layers.new(name="UV"); 
    for l in me.loops: L.data[l.index].uv=uv[l.vertex_index]
    o=obj("note",me,m,loc); o.rotation_euler=(0,0,rot); s=o.modifiers.new("s","SOLIDIFY"); s.thickness=.015; return o
def money():
    dk=ST=="reveal"; T="/tmp/w/f/"
    if ST=="hero":
        world((1,.97,.92),.8); light("AREA",(-5,6,9),(0,0,0),(4,4),600); note(2.35,3.6,img_mat(T+"nP.png"),(0,0,0),0,3,.05); cam((0,0,16),(0,0,0),138); return finish(True)
    lea=mat("leather",hx("0E5A3C"),rough=.5,coat=.15,bump=.35,bscale=22); mah=wood(hx("4A1A10"),hx("7A3019"),sx=.3,sy=3.2,rough=.5,coat=.12); br=GOLD(.2)
    plane("desk",-30,-30,30,30,-.12,mah)
    if PH:
        plane("lp",-3.1,-7.3,3.1,6.4,0,lea); tube("gl",[(-2.9,-7.1,.01),(2.9,-7.1,.01),(2.9,6.2,.01),(-2.9,6.2,.01)],.03,br,True)
        world((1,.95,.88),.5); light("AREA",(-6,8,10),(0,0,0),(5,5),1000,(1,.92,.8)); cam((0,0,24),(0,0,0),52); return finish()
    rbox("pad",18.0,8.9,.2,.09,lea,(0,.05,-.04))
    for r_ in(.25,.4): tube("gl",[(-9+r_,-4.4+r_,.065),(9-r_,-4.4+r_,.065),(9-r_,4.5-r_,.065),(-9+r_,4.5-r_,.065)],.022 if r_<.3 else .012,br,True)
    world((1,.95,.88) if not dk else (.25,.1,.9),.55 if not dk else .10)
    if not dk: light("AREA",(-9,12,15),(0,0,0),(9,6),3000,(1,.92,.8)); light("AREA",(12,-4,9),(0,0,0),(3,8),500,(.8,.9,1))
    else: light("AREA",(0,9,9),(0,0,0),(14,2),1100,(.32,.08,1)); light("AREA",(0,-9,9),(0,0,0),(14,2),260,(.2,.1,1))
    cam((0,-7,34),(0,0,0),84)
    # props round the edge: banded stacks, coins, a magnifier
    edge=mat("edge",(.75,.78,.68),rough=.9,coat=0); cm=GOLD(.28)
    coin=lathe("coin",[(0,.045),(.3,.045),(.32,.07),(.36,.07),(.37,.05),(.37,0),(0,0)],48)
    def coins(x,y,n,s=1):
        for i in range(n): obj("c",coin,cm,(x+rnd.gauss(0,.02),y+rnd.gauss(0,.02),.08+i*.072)).scale=(s,s,1)
    def stack(x,y,r,k,h=.55):
        o=rbox("st",2.9,1.4,h,.02,edge,(x,y,h/2),seg=1); o.rotation_euler=(0,0,r); n=note(2.9,1.4,img_mat(T+f"n{k}.png"),(x,y,h+.02),r,1,flat=True); b=rbox("band",.5,1.44,h+.06,.01,mat("bd",hx("C0263A"),rough=.6,coat=0),(x,y,h/2+.02),seg=1); b.rotation_euler=(0,0,r)
    stack(-9.6,-5.1,.25,4,.6); stack(-9.2,5.2,-.2,7,.5); stack(9.7,-5.0,-.35,1,.7)
    coins(9.0,4.9,7); coins(9.8,4.5,4); coins(8.2,5.4,3); coins(-7.7,-5.3,5); coins(-8.6,-4.35,2) 
    for i in range(6): c=obj("c",coin,cm,(rnd.uniform(7.6,9.9),rnd.uniform(-4.9,-3.9) if i>2 else rnd.uniform(3.7,4.1),.09)); 
    # UV lamp: a slim tube along the top
    if ST=="off":
        rbox("lmp",7.6,.62,.5,.2,mat("lb",(.04,.04,.05),rough=.3),(0,4.85,.9)); 
        if dk: tube("uv",[(-3.4,4.52,.8),(3.4,4.52,.8)],.09,glow((.35,.08,1),14))
    if ST=="start":
        for i in range(8): zr=rnd.uniform(-.3,.3); MARK[f"n{i}"]=([-7.2,-4.4,-1.5,1.5,4.4,7.2,-6.0,6.1][i],[-2.9,-3.3,-3.0,-3.2,-3.0,-2.8,-1.3,-1.2][i],.3+.05*i); MARK[f"r{i}"]=(zr,0,0); note(2.9,1.42,img_mat(T+f"n{i%8}.png"),([-7.2,-4.4,-1.5,1.5,4.4,7.2,-6.0,6.1,0][i],[-2.9,-3.3,-3.0,-3.2,-3.0,-2.8,-1.3,-1.2,-1.9][i],.1+.05*i),zr,i,.16)
        return finish()
    PHO=2
    for i in range(8):
        x=-5.7+3.8*(i%4); y=2.95 if i<4 else -2.95; r=[.03,-.04,.02,-.03,-.03,.04,-.02,.03][i]
        em=T+(f"u{'F' if i==PHO else 'R'}.png") if dk else None
        note(3.2,1.55,img_mat(T+f"n{i}.png",emit=em,es=(3.2 if i==PHO else 1.7) if dk else 0),(x,y,.1),r,i,.09); MARK[f"n{i}"]=(x,y,.16); MARK[f"r{i}"]=(r,0,0)
    MARK["sign"]=(0,0,.1)
    rbox("pq",6.6,2.5,.16,.07,br,(0,0,.1)); rbox("pq2",6.3,2.2,.16,.06,mat("pq",hx("F3EBD6") if not dk else hx("1A0F3A"),rough=.6,coat=0),(0,0,.125))
    finish()
{"party":party,"masque":masque,"flock":flock,"money":money}[K]()
