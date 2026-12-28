import bpy,sys,math,json,random,mathutils
import numpy as np
from bpy_extras.object_utils import world_to_camera_view as W2C
import os; MAT=os.environ.get('MAT',''); K=sys.argv[1]; SAMP=int(sys.argv[2]) if len(sys.argv)>2 else 32; PC=int(sys.argv[3]) if len(sys.argv)>3 else 133
PW,PH=(1080,1500) if sys.argv[1]=='sqv' else (1920,1080); NB='/tmp/nb/'
F={f['key']:f for f in json.load(open(NB+(('faces40-%s.json'%MAT) if sys.argv[1][:2]=='sq' else 'faces.json')))}
CF=dict(clean=dict(s='w',A=13,D=3,sh=1.53,gap=.07,cam=(0,-2.2,34),fit=(34,1886,96,872)),
 island=dict(s='w',A=13,D=3,sh=1.6,gap=.13,cam=(0,-11,27),fit=(40,1880,150,872)),
 table=dict(s='s',A=11,D=5,sh=1.4,gap=.07,cam=(0,-19,19),fit=(130,1790,196,846)),
 sq=dict(s='q',A=11,D=9,tw=.966,sh=.966,gap=.05,cam=(0,-2.2,34),fit=(36,1004,92,1056)),
 sqw=dict(s='r',A=11,D=9,tw=1.144,sh=.89,gap=.05,cam=(0,-2.2,34),fit=(50,1190,106,1046)),
 sqx=dict(s='r',A=13,D=7,tw=1.4,sh=1.4,cw=1.86,gap=.075,cam=(0,-2.2,34),fit=(120,1462,104,1036)),
 sqb=dict(s='W',A=13,D=7,tw=1.4,sh=1.4,cw=1.86,gap=.075,cam=(0,-2.2,34),fit=(120,1462,104,1036)),
 sqv=dict(s='T',A=9,D=11,tw=1.4,sh=1.4,cw=1.86,gap=.075,cam=(0,-2.2,44),fit=(22,1058,26,1474)),
 squ=dict(s='u',A=11,D=9,tw=1.4,sh=1.4,cw=1.86,gap=.075,cam=(0,-2.2,34),fit=(200,1380,104,1036)),
 sqt=dict(s='r',A=11,D=9,tw=1.144,sh=.89,gap=.05,cam=(0,-15,22),fit=(64,1240,158,1002)),
 street=dict(s='w',cam=(0,-17,14),fit=(675,1245,476,866)))[K]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=SAMP; S.cycles.use_denoising=True; S.cycles.max_bounces=5
S.render.resolution_x=PW; S.render.resolution_y=PH; S.render.resolution_percentage=PC; S.view_settings.view_transform='Standard'
S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
lin=lambda h:[(int(h[i:i+2],16)/255)**2.2 for i in (1,3,5)]+[1]
mixc=lambda a,b,t:'#%02x%02x%02x'%tuple(round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (1,3,5))
made={}
def mat(c,rough=.3,metal=0,emit=0,coat=0):
    k=(c,rough,metal,emit,coat)
    if k not in made:
        m=made[k]=bpy.data.materials.new('m'); m.use_nodes=True; I=m.node_tree.nodes['Principled BSDF'].inputs
        I['Base Color'].default_value=lin(c); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat
        if emit: I['Emission Color'].default_value=lin(c); I['Emission Strength'].default_value=emit
    return made[k]
def pic(path,emit=.45,base=1):
    m=bpy.data.materials.new('p'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; x=t.nodes.new('ShaderNodeTexImage'); x.image=bpy.data.images.load(path)
    t.links.new(x.outputs[0],b.inputs['Base Color']); t.links.new(x.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit; b.inputs['Roughness'].default_value=.6 if MAT=='leather' else .35; b.inputs['Coat Weight'].default_value=dict(leather=0,metal=.2,soft=.3,glass=1).get(MAT,.5); b.inputs['Coat Roughness'].default_value=.05
    return m
def link(me,m): me.materials.append(m); o=bpy.data.objects.new('o',me); S.collection.objects.link(o); return o
def ring(cx,cy,w,h,r,z,k=8): return [(cx+sx*(w/2-r)+r*math.cos((a+j/k)*math.pi/2),cy+sy*(h/2-r)+r*math.sin((a+j/k)*math.pi/2),z) for sx,sy,a in ((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)) for j in range(k+1)]
def slab(cx,cy,w,h,r,z0,z1,m,bev=.02):
    v=ring(cx,cy,w,h,r,z0)+ring(cx,cy,w,h,r,z1); n=len(v)//2; me=bpy.data.meshes.new('s'); me.from_pydata(v,[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
    o=link(me,m)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3; q.limit_method='ANGLE'
    return o
def sheet(cx,cy,w,h,r,z,m):
    v=ring(cx,cy,w,h,r,z); me=bpy.data.meshes.new('f'); me.from_pydata(v,[],[tuple(range(len(v)))]); u=me.uv_layers.new()
    for l in me.loops: p=v[l.vertex_index]; u.data[l.index].uv=((p[0]-cx)/w+.5,(p[1]-cy)/h+.5)
    return link(me,m)
gold=mat('#f3c35a',.22,1,.05 if K in('street','table','sqt') else .3); g2=mat('#ffc75e',.16,1,.12); lit,warm,dark=mat('#ffcf80',.5,0,.95),mat('#e8963a',.5,0,.7),mat('#1a1610',.15,coat=1)
def box(x,y,z,w,d,h,m,parts):
    me=bpy.data.meshes.new('b'); me.from_pydata([(x+i*w/2,y+j*d/2,z+k*h) for k in (0,1) for j in (-1,1) for i in (-1,1)],[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); parts.append(link(me,m))
def homes(cx,cy,z,n,c,sc=.42):
    P=[]; rnd=random.Random(n)
    def tw(x,w,h,nx,nz,zz=0):
        P.append(slab(x,0,w,w,.05,zz,zz+h,mat(mixc('#070a12',c,.25),.05,.2,coat=1),0))
        for r in range(nz):
            for q in range(nx):
                m=rnd.choice([lit,lit,warm]) if rnd.random()<.7 else dark; t=((q+.5)/nx-.5)*w*.86; H=(h-.1)/nz; z1=zz+.05+H*(r+.2)
                box(x+t,-w/2,z1,w/nx*.6,.02,H*.6,m,P); box(x+w/2,t,z1,.02,w/nx*.6,H*.6,m,P)
        P.append(slab(x,0,w+.06,w+.06,.05,zz+h,zz+h+.05,g2,0)); P.append(slab(x,0,w-.04,w-.04,.05,zz+h+.05,zz+h+.13,mat(mixc('#000000',c,.92),.35,0,.42),0))
    if n<4:
        for k in range(n): tw((k-(n-1)/2)*.78,.64,.8+.45*k,3,3+2*k)
    else: tw(0,1.5,.8,6,3); tw(0,1.1,.75,5,3,.93); tw(0,.7,.7,3,3,1.8)
    M=mathutils.Matrix.Translation((cx,cy,z))@mathutils.Matrix.Rotation(math.radians(-18),4,'Z')@mathutils.Matrix.Scale(sc,4)
    for o in P: o.data.transform(M)
Z=.2
def tile(key,x,y,w,h):
    slab(x,y,w,h,.12,0,Z,gold,.035); sheet(x,y,w-.09,h-.09,.085,Z+.003,pic(NB+f'f/{MAT+"-" if MAT else ""}{key}.png'))
R=[]; CW=CF.get('cw',1.5 if K[:2]=='sq' else 1.74); TW=CF.get('tw',1.4)
if K!='street':
    A,D,sh,g=CF['A'],CF['D'],CF['sh'],CF['gap']; tot=2*CW+(A-2)*TW+(A-1)*g; hh=2*CW+D*sh+(D+1)*g
    xs=[-tot/2+CW/2]+[-tot/2+CW+g+TW/2+i*(TW+g) for i in range(A-2)]+[tot/2-CW/2]; ty,by=hh/2-CW/2,-hh/2+CW/2
    w=lambda i:CW if i in (0,A-1) else TW
    R=[(xs[i],ty,w(i),CW) for i in range(A)]+[(xs[-1],hh/2-CW-g-sh/2-i*(sh+g),CW,sh) for i in range(D)]
    R+=[(xs[A-1-i],by,w(i),CW) for i in range(A)]+[(xs[0],-hh/2+CW+g+sh/2+i*(sh+g),CW,sh) for i in range(D)]
    OW=json.load(open(NB+'ownall'+('40' if K[:2]=='sq' else '')+'.json'))
    for i,(x,y,a,b) in enumerate(R): k=CF['s']+str(i); tile('v'+(CF['s'] if K[:2]=='sq' else '')+str(i) if K not in('table','sqt') and OW.get(k,[0,0])[1] else k,x,y,a,b)
    keys=[CF['s']+str(i) for i in range(len(R))]
else:
    keys=['w23','w22','w21','w20','w19','w18','w17']; n0=3  # bottom row read left to right
    R=[((i-n0)*1.56,0,TW,CW) for i in range(7)]
    for k,(x,y,a,b) in zip(keys,R): tile(k,x,y,a,b)
C=json.load(open(NB+'colors.json'))
if K in('table','sqt'):
    for k,(who,f) in json.load(open(NB+'ownall'+('40' if K[:2]=='sq' else '')+'.json')).items():
        if k[0]!=CF['s'] or not f: continue
        i=int(k[1:]); x,y,a,b=R[i]
        if i<A: homes(x,y+CW/2+.42,-.02,f,C[who],(.5 if f<4 else .62)*(.8 if K=='sqt' else 1))
        elif i>=A+D and i<2*A+D: homes(x,y+CW/2+(.5 if f<4 else .74),.06,f,C[who],(.52 if f<4 else .6)*(.8 if K=='sqt' else 1))
pos0={}
if K=='sqw':
    slab(0,0,tot+.34,hh+.34,.2,-.35,-.04,mat('#08080c',.15,0,0,1),.04); slab(0,0,tot+.44,hh+.44,.24,-.5,-.16,gold,.04)
    iw,ih=tot-2*CW-.12,hh-2*CW-.12; slab(0,0,iw,ih,.1,-.04,.05,gold,.02); slab(0,0,iw-.07,ih-.07,.08,-.04,.07,mat('#070a14',.12,0,0,1),.01)
if K in('table','sqt'):
    slab(0,.4,tot+.5,hh+1.3,.25,-.5,-.02,mat('#08080b',.12,0,0,1),.05); slab(0,.4,tot+.62,hh+1.42,.3,-.62,-.42,gold,.04)
    iw,ih=tot-2*CW-.5,hh-2*CW-.5; slab(0,0,iw,ih,.15,-.05,.03,gold,.02); slab(0,0,iw-.1,ih-.1,.12,-.05,.05,mat('#0b0f1c',.1,0,0,1),.01)
    # two card decks, gold bars, dice
    for nm,cx,cy,ro in (('scandal',-3.3,1.9,8),('tip',3.3,1.9,-8)) if K=='sqt' else (('scandal',-4.3,-.15,8),('tip',4.3,-.15,-8)):
        o=[slab(0,0,1.75,2.4,.12,.06+.045*j,.1+.045*j,mat('#f4efe2' if j<12 else '#15151c',.5),0) for j in range(13)]; o.append(sheet(0,0,1.68,2.33,.1,.65,pic(NB+f'f/{[f["key"] for f in F.values() if f["set"]==CF["s"] and f["kind"]==nm and f["side"]=="t" or f["set"]==CF["s"] and f["kind"]==nm and f["side"]=="b"][0]}.png')))
        for q in o: q.data.transform(mathutils.Matrix.Translation((cx,cy,0))@mathutils.Matrix.Rotation(math.radians(ro),4,'Z'))
    pip={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)]}
    for x,y,ro,top,fr in ((-.55,-2.35,14,5,3),(.55,-2.2,-20,6,2)):
        P=[slab(0,0,.66,.66,.08,.06,.72,mat('#f7f0de',.25,0,.15,1),.07)]
        for a,b in pip[top]: P.append(slab(a*.18,b*.18,.13,.13,.064,.715,.725,mat('#101010',.4),0))
        for a,b in pip[fr]: box(a*.18,-.331,.39+b*.18-.055,.11,.01,.11,mat('#101010',.4),P)
        for q in P: q.data.transform(mathutils.Matrix.Translation((x,y,0))@mathutils.Matrix.Rotation(math.radians(ro),4,'Z'))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cam.location=CF['cam']; tgt=mathutils.Vector((0,1.15,0)) if K=='street' else mathutils.Vector((0,0,0))
cam.rotation_euler=(tgt-mathutils.Vector(cam.location)).to_track_quat('-Z','Y').to_euler(); cd.lens=30
def pt(x,y,z): q=W2C(S,cam,mathutils.Vector((x,y,z))); return q.x*PW,(1-q.y)*PH
def bb():
    bpy.context.view_layer.update(); q=[pt(x+i*a/2,y+j*b/2,z) for x,y,a,b in (R[3:4] if K=='street' else R) for i in (-1,1) for j in (-1,1) for z in (0,Z)]; X,Y=zip(*q); return min(X),max(X),min(Y),max(Y)
if CF['fit']:
    f=CF['fit']
    for _ in range(3):
        a=bb(); cd.lens*=min((f[1]-f[0])/(a[1]-a[0]),(f[3]-f[2])/(a[3]-a[2])); a=bb(); cd.shift_x+=((a[0]+a[1])-(f[0]+f[1]))/2/PW; cd.shift_y-=((a[2]+a[3])-(f[2]+f[3]))/2/PW
else: cd.lens=38; cd.shift_y=.12
print('box',[round(v) for v in bb()])
def light(loc,e,c,s):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=lin(c)[:3]; l.size=s; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); o.visible_glossy=False
light((-9,7,9),1100,'#ffe6c0',5); light((10,8,8),650,'#cfe0ff',4); light((0,-10,8),500,'#fff0d8',6)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.045,.05,1)
def em(a,s):
    im=bpy.data.images.new('i',a.shape[1],a.shape[0],float_buffer=True); im.pixels.foreach_set(a.astype(np.float32).ravel()); m=bpy.data.materials.new('e'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); x=t.nodes.new('ShaderNodeTexImage'); x.image=im; e=t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=s; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(x.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],o.inputs[0]); return m
u,v=np.meshgrid(np.linspace(0,1,256),np.linspace(0,1,256)); d=u*.86+v*.5; A_=np.full((256,256,4),.02); A_[...,3]=1
for c,wd,gg in ((.30,.05,.4),(.40,.012,.4),(.72,.06,.35),(.80,.01,.4),(1.05,.06,.3)): A_[...,:3]+=(np.exp(-np.abs((d-c)/wd)**2.4)*gg)[...,None]*np.array([1,.95,.86])
ce=sheet(0,14,60,44,.1,30,em(A_,.5)); ce.visible_camera=ce.visible_diffuse=ce.visible_shadow=False
if K in('street','table','sqt'):
    H=np.full((128,256,4),1.); yy,xx=np.mgrid[0:128,0:256]; g=.25+.55*np.exp(-((yy-78)/16)**2)+.35*np.exp(-((yy-30)/9)**2); g*=.75+.25*np.sin(xx/19.)*np.sin(xx/7.)
    H[...,:3]=g[...,None]*np.array([1,.93,.8]); fr=sheet(0,0,80,44,.1,0,em(H,1.0)); fr.location=(0,-26,-20); fr.rotation_euler=(math.radians(-50),0,0); fr.visible_camera=fr.visible_diffuse=fr.visible_shadow=False
json.dump([dict(key=k,x=x_,q=[[round(c,1) for c in pt(x+i*a/2,y+j*b/2,Z)] for i,j in ((-1,1),(1,1),(1,-1),(-1,-1))]) for k,(x,y,a,b),x_ in zip(keys,R,range(99))],open(NB+f'q-{K}.json','w'))
S.render.filepath=NB+f'r-{K}{MAT}.png'; bpy.ops.render.render(write_still=True)
