import bpy, math, random
from mathutils import Vector, Euler
PI=math.pi
VT=['Standard','Medium High Contrast']
WH=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
def srgb(h):
    h=h.lstrip('#'); return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (0,2,4)))+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
S=lambda:bpy.context.scene
def mat(name,color='#888888',metal=0,rough=.5,coat=0,sheen=0,emit=0,trans=0,ior=1.5,bump=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(color); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.06; b.inputs['Sheen Weight'].default_value=sheen
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior
    if emit: b.inputs['Emission Color'].default_value=srgb(color); b.inputs['Emission Strength'].default_value=emit
    if bump:
        sc,st,det=bump; tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=.02
        nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def wood(name,a='#2a0d05',c='#7a3214',scale=(1,1,1),sc=2.2):
    m=mat(name,rough=.32,coat=1); nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=1.6
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[0].color=srgb(a); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=srgb(c)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    return m
def imgmat(name,path,mask=None,rough=.9,sheen=.08,coat=0,felt=True,alpha=False,gold=False):
    m=mat(name,rough=rough,sheen=sheen,coat=coat,bump=(70,.35,3) if felt else None); nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if alpha: nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    if gold: b.inputs['Metallic'].default_value=.9
    if mask:
        k=nt.nodes.new('ShaderNodeTexImage'); k.image=bpy.data.images.load(mask); k.image.colorspace_settings.name='Non-Color'
        nt.links.new(k.outputs['Color'],b.inputs['Metallic'])
        mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=rough; mr.inputs['To Max'].default_value=.3
        nt.links.new(k.outputs['Color'],mr.inputs['Value']); nt.links.new(mr.outputs[0],b.inputs['Roughness'])
    return m
def obj(name,verts,faces,m,smooth=True,uv=None,parent=None):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(name,me); S().collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if uv:
        l=me.uv_layers.new(name='u')
        for p in me.polygons:
            for i in p.loop_indices: l.data[i].uv=uv(me.vertices[me.loops[i].vertex_index].co)
    if parent: o.parent=parent
    return o
def lathe(name,pts,m,n=192,uv=None,parent=None,a0=0,a1=2*PI,round_=0):
    # pts: (r,z). sharp corners stay crisp because each segment gets a doubled ring
    full=abs(a1-a0-2*PI)<1e-6; V=[];F=[]; seg=n if full else n+1
    for i in range(seg):
        a=a0+(a1-a0)*i/n
        for r,z in pts: V.append((r*math.cos(a),r*math.sin(a),z))
    k=len(pts)
    for i in range(n):
        j=(i+1)%seg
        for q in range(k-1): F.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    o=obj(name,V,F,m,uv=uv,parent=parent)
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(32)
    return o
def arcpts(cx,cz,r,a0,a1,n=10): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def ball(p,r,m,s=(1,1,1),parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=p); o=bpy.context.object; o.scale=s; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=True
    if parent: o.parent=parent
    return o
def cyl(p,r,d,m,rot=(0,0,0),parent=None,bev=.0,n=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=p,rotation=rot); o=bpy.context.object; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=len(f.vertices)==4
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    if parent: o.parent=parent
    return o
def box(p,s,m,bev=.03,rot=(0,0,0),parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4
    for f in o.data.polygons: f.use_smooth=True
    if parent: o.parent=parent
    return o
def plane(x0,y0,x1,y1,z,m):
    w,h=x1-x0,y1-y0
    return obj('pl',[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m,False,uv=lambda c:((c.x-x0)/w,(c.y-y0)/h))
def rail(poly,prof,m,closed=False):
    # sweep a (offset,z) profile along points of an xy path; offset is outward (right of travel)
    n=len(poly);V=[];F=[];k=len(prof)
    for i,(x,y) in enumerate(poly):
        a=poly[(i-1)%n] if (closed or i>0) else poly[i]; b=poly[(i+1)%n] if (closed or i<n-1) else poly[i]
        t=Vector((b[0]-a[0],b[1]-a[1])).normalized(); nx,ny=t.y,-t.x
        for o,z in prof: V.append((x+nx*o,y+ny*o,z))
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for q in range(k-1): F.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    o=obj('rail',V,F,m); e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(35); return o
def rrect(x0,y0,x1,y1,r,n=20):
    P=[]
    for cx,cy,a in [(x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)]:
        for i in range(n+1): t=math.radians(a+90*i/n); P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
M={}
def mats():
    M['gold']=mat('gold','#e8b04a',1,.17); M['goldr']=mat('goldr','#c98f34',1,.34); M['chrome']=mat('chrome','#f0ece4',1,.08)
    M['wood']=wood('wood'); M['woodd']=wood('woodd','#120503','#3d1408'); M['burl']=wood('burl','#3a1406','#a8561f',sc=3.5); M['black']=mat('black','#070708',0,.12,1)
    M['ivory']=mat('ivory','#fbf6ea',0,.14,1); M['crystal']=mat('crystal','#ffffff',0,.0,0,trans=1,ior=1.6)
def chipmat():
    m=mat('chip',rough=.4,coat=.35); nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    oi=N.new('ShaderNodeObjectInfo'); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sp.inputs[0])
    def ma(op,a,c=None,v=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,q in enumerate((a,c)):
            if q is None: continue
            if isinstance(q,(int,float)): n.inputs[i].default_value=q
            else: L.new(q,n.inputs[i])
        return n.outputs[0]
    x,y=sp.outputs[0],sp.outputs[1]; ang=ma('ARCTAN2',y,x); r=ma('SQRT',ma('ADD',ma('MULTIPLY',x,x),ma('MULTIPLY',y,y)))
    f=ma('FRACT',ma('ADD',ma('MULTIPLY',ang,8/(2*PI)),8)); seg=ma('MULTIPLY',ma('GREATER_THAN',f,.62),ma('GREATER_THAN',r,.70))
    g1=ma('MULTIPLY',ma('GREATER_THAN',r,.635),ma('LESS_THAN',r,.685)); g2=ma('MULTIPLY',ma('GREATER_THAN',r,.30),ma('LESS_THAN',r,.33)); 
    f3=ma('FRACT',ma('ADD',ma('MULTIPLY',ang,24/(2*PI)),24)); dots=ma('MULTIPLY',ma('MULTIPLY',ma('GREATER_THAN',f3,.5),ma('GREATER_THAN',r,.53)),ma('LESS_THAN',r,.565))
    gold=ma('MAXIMUM',ma('MAXIMUM',g1,g2),dots)
    def mix(fac,a,c):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; L.new(fac,n.inputs[0])
        for s,q in ((6,a),(7,c)):
            if isinstance(q,tuple): n.inputs[s].default_value=q
            else: L.new(q,n.inputs[s])
        return n.outputs[2]
    c=mix(gold,mix(seg,oi.outputs['Color'],srgb('#fbf3df')),srgb('#f0c060')); L.new(c,b.inputs['Base Color']); L.new(gold,b.inputs['Metallic']); return m
PARTS={}
P={1:'#d0141f',2:'#1459d8',3:'#0f8a3c',4:'#f0a808',5:'#7327d0',6:'#ee5f0a',7:'#e82a8a',8:'#08a8a4','k':'#101014'}
CH=None
def chip(x,y,z,col,r=.33,h=.1):
    global CH
    if CH is None:
        e=.06; pr=[(0,.5),(.60,.5),(.61,.44),(.69,.44),(.70,.5),(1-e,.5),(1-e*.3,.5-.1),(1,.3),(1,-.3),(1-e*.3,-.4),(1-e,-.5),(0,-.5)]
        o=lathe('chip',pr,chipmat(),64); CH=o.data; bpy.data.objects.remove(o)
    o=bpy.data.objects.new('c',CH); S().collection.objects.link(o); o.scale=(r,r,h); o.location=(x+random.uniform(-.02,.02)*r*3,y+random.uniform(-.02,.02)*r*3,z+h/2); o.rotation_euler=(0,0,random.uniform(0,6)); o.color=srgb(P[col]); 
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(32); return o
def stack(x,y,col,n,r=.33,h=.1,z=.004):
    for i in range(n): chip(x,y,z+i*h,col,r,h)
def wheel(loc,R,rot=0,win=None,ball_track=None,spin=0,tex='/tmp/r/wheel.png'):
    E=lambda n:bpy.data.objects.new(n,None)
    g=E('wheel'); S().collection.objects.link(g); g.location=loc; g.scale=(R,R,R)
    W=M; snap=lambda: set(bpy.data.objects); s0=snap()
    # bowl
    lathe('apron',[(1.0,0),(1.0,.10),(.995,.115),(.98,.12)],W['woodd'],parent=g)
    lathe('b1',[(.98,.12),(.978,.135),(.965,.145),(.952,.135),(.95,.12)],W['gold'],parent=g)
    lathe('body',[(1.0,.0),(1.005,.05),(1.0,.12),(.985,.2)]+arcpts(.945,.215,.045,0,180,16)+[(.898,.19)],W['burl'],parent=g)
    lathe('b2',arcpts(.898,.192,.009,-60,220,10),W['gold'],parent=g)
    lathe('track',[(.892,.19),(.885,.165),(.868,.155),(.85,.152),(.72,.092),(.705,.088)],W['wood'],parent=g)
    lathe('b3',arcpts(.708,.09,.008,-20,200,10),W['gold'],parent=g)
    for i in range(16):
        a=i*2*PI/16+.1; r=.79; slope=math.atan2(.06,.13)
        o=ball((r*math.cos(a),r*math.sin(a),.125),.016,W['gold'],(1.0,.42,.5) if i%2 else (.42,1.0,.5),parent=g); o.rotation_euler=(0,-slope,a)
        o.scale=(1.7,.5,.5) if i%2 else (.5,1.7,.5)
    s1=snap()
    # head
    h=E('head'); S().collection.objects.link(h); h.parent=g; h.rotation_euler=(0,0,rot)
    tm=imgmat('nums',tex,rough=.22,sheen=0,coat=1,felt=False); uv=lambda c:(.5+c.x/1.4,.5+c.y/1.4)
    lathe('nums',[(.70,.086),(.69,.09),(.565,.07)],tm,222,uv=uv,parent=h)
    lathe('b4',arcpts(.562,.070,.006,-20,200,8),W['gold'],parent=h)
    lathe('pock',[(.556,.066),(.552,.030),(.545,.022),(.44,.028),(.425,.036),(.42,.075)],tm,222,uv=uv,parent=h)
    lathe('b5',arcpts(.418,.075,.008,-20,200,8),W['gold'],parent=h)
    for i in range(37):
        a=PI/2-(i+.5)*2*PI/37; box((.488*math.cos(a),.488*math.sin(a),.05),(.136,.006,.044),W['gold'],.002,(0,0,a),h)
    lathe('cone',[(.412,.078),(.405,.085),(.30,.108),(.295,.112)],W['burl'],parent=h)
    lathe('b6',arcpts(.292,.112,.006,-20,200,8),W['gold'],parent=h)
    lathe('cone2',[(.286,.112),(.17,.145)],W['woodd'],parent=h)
    # inlay star on the cone
    for i in range(16):
        a=i*PI/8; r0,r1=.18,.28; z0,z1=.1437,.1152; w=.05*(1 if i%2 else .6)
        obj('in',[(r0*math.cos(a),r0*math.sin(a),z0+.0015),(.235*math.cos(a-w),.235*math.sin(a-w),.1282+.0015),(r1*math.cos(a),r1*math.sin(a),z1+.0015),(.235*math.cos(a+w),.235*math.sin(a+w),.1282+.0015)],[(0,1,2,3)],W['gold'],False,parent=h)
    s2=snap()
    lathe('turret',[(.17,.143),(.168,.155),(.15,.162),(.12,.165),(.10,.18),(.092,.20),(.098,.212),(.092,.224),(.06,.235),(.045,.26),(.042,.30),(.055,.312),(.06,.325),(.05,.34),(.03,.352),(.034,.372),(.036,.39),(.026,.41),(.012,.418),(0,.42)],W['gold'],96,parent=h)
    s3=snap()
    for i in range(4):
        a=i*PI/2+.4; o=cyl((.10*math.cos(a),.10*math.sin(a),.325),.0095,.17,W['gold'],(0,PI/2,a),h,n=24); ball((.19*math.cos(a),.19*math.sin(a),.325),.021,W['gold'],parent=h); ball((.165*math.cos(a),.165*math.sin(a),.325),.013,W['gold'],(.6,1,1),h)
    s4=snap()
    b=E('bp'); S().collection.objects.link(b)
    if win is not None:
        b.parent=h; a=PI/2-WH.index(win)*2*PI/37; ball((.50*math.cos(a),.50*math.sin(a),.049),.0225,W['ivory'],parent=b)
    else:
        b.parent=g; a=ball_track or 0; ball((.858,0,.186),.032,W['ivory'],parent=b); b.rotation_euler=(0,0,a)
    s5=snap(); PARTS.update(bowl=s1-s0,head=s2-s1,turret=s3-s2,arms=s4-s3,ball=s5-s4)
    if spin:
        for o,d in ((h,spin),(b,-spin*2.2)):
            if o is b and win is not None: continue
            z=o.rotation_euler.z
            for fr,q in ((0,-d),(2,d)): o.rotation_euler.z=z+q; o.keyframe_insert('rotation_euler',index=2,frame=fr)
            for c in (o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves): 
                for kp in c.keyframe_points: kp.interpolation='LINEAR'
        S().frame_set(1); S().render.use_motion_blur=True; S().render.motion_blur_shutter=1.0
    return g,h
def area(loc,target,size,power,color='#fff0da'):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=power; d.color=srgb(color)[:3]; o=bpy.data.objects.new('a',d); S().collection.objects.link(o); o.location=loc; o.visible_glossy=False
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def sparkle(c,rad,n,power,z=0,col='#ffe0ae'):
    m=mat('sp',col,emit=power)
    random.seed(4)
    for i in range(n):
        a=random.uniform(0,2*PI); r=rad*math.sqrt(random.random()); o=ball((c[0]+r*math.cos(a),c[1]+r*math.sin(a),c[2]+random.uniform(-z,z)),.16,m); o.visible_camera=False
def world(img,k,rot=0):
    w=bpy.data.worlds.new('w'); S().world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; bg.inputs['Strength'].default_value=k
    e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(img); mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,0,rot)
    nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],bg.inputs[0])
def camera(loc,target,lens,fstop=None,focus=None,shift=(0,0),ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); S().collection.objects.link(o); S().camera=o; o.location=loc; c.lens=lens; c.clip_end=500
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.shift_x,c.shift_y=shift
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus)-Vector(loc)).length
    return o
def render(path,w,h,samples,alpha=True,exposure=0):
    s=S(); s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=6; s.cycles.adaptive_threshold=.03
    s.cycles.sample_clamp_indirect=6; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=alpha; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform=VT[0]; s.view_settings.look=VT[1]; s.view_settings.exposure=exposure; s.render.filepath=path; bpy.ops.render.render(write_still=True)

def drop(*names):
    # leaves pieces of the wheel out of a picture
    for n in names:
        for o in PARTS[n]:
            if o.type!='EMPTY': o.hide_render=True
def window(cam,x0,y0,x1,y1):
    # the same camera, looking at another part of the 1600 x 900 stage; returns the 3x4 matrix from the table to the stage
    c=cam.data; bpy.context.view_layer.update(); f=c.lens/36*1600; sx,sy=c.shift_x*1600,c.shift_y*1600; V=cam.matrix_world.inverted(); cx,cy=800-sx,450+sy
    m=[[f*V[0][j]-cx*V[2][j] for j in range(4)],[-f*V[1][j]-cy*V[2][j] for j in range(4)],[-V[2][j] for j in range(4)]]
    w,h=x1-x0,y1-y0; big=max(w,h); c.sensor_fit='HORIZONTAL'; c.lens=c.lens*1600/w; c.shift_x=(sx+(x0+x1)/2-800)/w; c.shift_y=(sy-((y0+y1)/2-450))/w
    return m
