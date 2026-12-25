import sys,random; sys.path.insert(0,'/tmp/r')
from kit import *
import kit
W=sys.argv[1]; w=int(sys.argv[2]); sm=int(sys.argv[3]); out=sys.argv[4]
reset(); mats(); random.seed(7)
from bpy_extras.object_utils import world_to_camera_view as w2c
def pr(cam,pts):
    bpy.context.view_layer.update()
    for n,p in pts: q=w2c(S(),cam,Vector(p)); print('PX',n,round(q.x*1600),round((1-q.y)*900))
def spot(n,X0,Y1,sx,RH,D):
    # centre of a betting spot; X0,Y1 = top left of the layout
    if isinstance(n,int):
        if n==0: return X0+.58*sx,Y1-1.5*RH
        return X0+(1.5+(n-1)//3)*sx,Y1-(2-(n-1)%3+.5)*RH
    t={'c3':(13.5,.5*RH),'c2':(13.5,1.5*RH),'c1':(13.5,2.5*RH),'d1':(3,3*RH+D/2),'d2':(7,3*RH+D/2),'d3':(11,3*RH+D/2),'low':(2,3*RH+1.5*D),'even':(4,3*RH+1.5*D),'red':(6,3*RH+1.5*D),'black':(8,3*RH+1.5*D),'odd':(10,3*RH+1.5*D),'high':(12,3*RH+1.5*D)}[n]
    return X0+t[0]*sx,Y1-t[1]
BETS=[(17,5,4),(8,1,3),(23,3,2),(23,7,3),(32,2,5),(5,6,2),(11,4,3),(20,8,2),(29,5,2),(0,4,2),(36,1,2),(14,3,1),(26,2,2),(3,7,2),(34,6,2),
 ('red',1,5),('red',6,3),('black',2,4),('black',5,6),('d2',8,3),('d2',3,3),('d3',7,4),('d1',4,4),('odd',7,3),('even',8,4),('high',4,5),('low',6,3),('c2',2,3),('c1',3,2)]
def lay(f,scale=1):
    # f(name, side) -> x,y ; first chip on a spot goes to one corner, the second to the other
    seen={}
    for n,c,k in BETS:
        i=seen.get(n,0); seen[n]=i+1; f(n,c,k,i)
def flatbets(X0,Y1,sx,RH,D,r,h):
    def g(n,c,k,i):
        x,y=spot(n,X0,Y1,sx,RH,D)
        if isinstance(n,int): x+=(.2,-.24)[i]*sx*(n!=0); y+=(-.31,-.31)[i]*RH*(1 if n else 1.8)
        elif n[0]=='d' : x+=(1.5,-1.5)[i]*sx
        elif n[0]=='c' : y-=.26*RH; x+=.2*sx
        elif n in('red','black'): x+=(.72,-.72)[i]*sx
        else: x+=(.74 if n not in('low','high') else .78)*sx; y-=.05*D
        stack(x,y,c,k,r,h)
    lay(g)
def felt(col): return mat('felt',col,0,.92,sheen=.08,bump=(70,.35,3))
def table_A():
    f=felt('#0c2a58'); plane(-30,-5.2,30,4.6,0,f)
    X0,Y1,RH,D=-3.75,3.0,1.62,1.05
    plane(X0-.2,Y1+.2-7.36,X0+14.2,Y1+.2,.003,imgmat('bd','/tmp/r/boardB.png','/tmp/r/boardB_m.png'))
    plane(1.5,3.5,6.4,4.23,.003,imgmat('lg','/tmp/r/logo.png',alpha=True,rough=.6))
    for y in (-4.55,): box((0,y,.0),(60,.05,.012),M['gold'],0)
    # front: brass strip, wood, padded leather. back: wood rail
    lea=mat('lea','#4a0710',0,.36,.35,bump=(26,.35,6))
    p=[(-30,-5.2),(30,-5.2)]
    rail(p,[(0,0),(0,.16),(.03,.2),(.14,.2),(.17,.16),(.17,0)],M['gold']); rail(p,[(.17,0),(.17,.12),(.24,.17),(.9,.17),(.97,.12)],M['wood']); rail(p,[(.97,.1),(1.0,.2),(1.08,.2),(1.11,.1)],M['gold'])
    rail(p,[(1.11,0)]+arcpts(2.2,-.1,1.05,172,20,24)+[(3.4,-1.5)],lea)
    q=[(30,4.6),(-30,4.6)]
    rail(q,[(0,0),(0,.16),(.03,.2),(.14,.2),(.17,.16)],M['gold']); rail(q,[(.17,.1),(.17,.3),(.25,.4),(.8,.4),(.9,.3),(.9,-2)],M['wood']); 
    return X0,Y1,RH,D
def marble(name,scale):
    mb=mat(name,'#0a0a0c',0,.3,.4); nt=mb.node_tree
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=12; n.inputs['Distortion'].default_value=2.4
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.485; e[0].color=srgb('#0c0a0a'); e[1].position=.515; e[1].color=srgb('#0c0a0a'); q=r.color_ramp.elements.new(.5); q.color=srgb('#7a5a30')
    tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return mb
def table_B():
    marb=marble('mb2',.25); plane(-40,-30,40,30,-1.52,marb)
    obj('fl',[(-16.6,-9.4,-1.5),(16.6,-9.4,-1.5),(16.6,9.4,-1.5),(-16.6,9.4,-1.5)],[(0,1,2,3)],imgmat('cp','/tmp/r/carpet.png',rough=.9),False,uv=lambda c:((c.x+16.6)/33.2,(c.y+9.4)/18.8))
    ox,y0,y1=15.6,-8.75,7.6; ix=ox-1.75
    f=felt('#0c2a58'); P_=rrect(-ix,y0+1.75,ix,y1-1.75,2.2); obj('ft',[(x,y,0) for x,y in P_],[tuple(range(len(P_)))],f,False)
    rail(P_,[(0,0),(0,.16),(.03,.22),(.13,.22),(.16,.16)],M['gold'],True)
    rail(P_,[(.16,.1),(.18,.3),(.3,.42),(.9,.5),(1.45,.42),(1.6,.25),(1.62,-.6),(1.5,-1.5)],M['wood'],True); rail(P_,[(1.5,.36),(1.52,.42),(1.58,.42),(1.61,.34)],M['gold'],True); rail(P_,[(.3,.42),(.31,.445),(.35,.445),(.36,.42)],M['gold'],True)
    rail(rrect(-ix+.3,y0+2.05,ix-.3,y1-2.05,1.9),[(0,.002),(0,.008),(.05,.008),(.05,.002)],M['gold'],True)
    s=1.25; RH,D=2.02,1.32; X0,Y1=-4.75,y1-1.75-2.45
    tw,th=14.4*s,(3*1.62+2*1.05+.4)
    # the print: rows 1.5 -> RH, lower boxes 1.05 -> D, drawn as two stretched pieces
    bm=imgmat('bd','/tmp/r/boardB.png','/tmp/r/boardB_m.png'); T=th
    def piece(v0,v1,Ya,Yb): obj('bp',[(X0-.2*s,Yb,.003),(X0+14.2*s,Yb,.003),(X0+14.2*s,Ya,.003),(X0-.2*s,Ya,.003)],[(0,1,2,3)],bm,False,uv=lambda c:((c.x-X0+.2*s)/tw,1-(v0+(Ya-c.y)/(Ya-Yb)*(v1-v0))/T))
    piece(.18,5.06,Y1+.02,Y1-3*RH); piece(5.06,7.18,Y1-3*RH,Y1-3*RH-2*D-.02)
    return X0,Y1,s,RH,D
def bank(x,y,cols,n=20):
    # the croupier's rack: chips lying on edge in a gold tray
    k=len(cols); box((x,y,.05),(k*.74+.3,2*.52,.1),M['woodd'],.04)
    for i,c in enumerate(cols):
        for j in range(n):
            o=chip(0,0,0,c,.3,.09); o.rotation_euler=(PI/2,random.uniform(0,6),0); o.location=(x+(i-(k-1)/2)*.74,y-.46+j*.048+.02,.3)
            o.scale=(.3,.3,.047)
if W in('A','win','spin'):
    X0,Y1,RH,D=table_A(); C=(-7.75,-.35,0)
if W=='A':
    wheel(C,3.65,.5,None,2.2); 
    flatbets(X0,Y1,1,RH,D,.27,.085)
    bank(-1.2,3.9,[1,2,3,'k']); bank(9.3,3.9,[4,5,6,7,8])
    world('/tmp/r/palace.png',.75,PI/2)
    area((-6,3,13),(-5,0,0),5,1700); area((6,2,13),(4,0,0),6,1900); area((0,-14,7),(0,-4,0),8,420,'#ffc98a'); sparkle((-7,3,11),4,40,60,1); sparkle((6,5,11),4,30,60,1)
    cam=camera((-.35,-17.6,16.2),(-.35,-1.55,0),36,shift=(0,.075)); pr(cam,[('board tl',(X0,Y1,0)),('board tr',(X0+14,Y1,0)),('board br',(X0+14,Y1-6.14,0)),('wheel l',(C[0]-3.55,C[1],.6)),('wheel top',(C[0],C[1]+3.5,.7)),('far edge',(0,5.5,.4)),('front felt',(0,-5.2,0)),('front rail',(0,-6.3,.2)),('leather',(0,-7.4,.9))])
    render(out,w,w*9//16,sm,exposure=-.15)
if W=='spin':
    wheel(C,3.65,-1.15,None,.62,spin=.016)
    flatbets(X0,Y1,1,RH,D,.27,.085)
    bank(-1.2,3.9,[1,2,3,'k'])
    world('/tmp/r/palace.png',.9,PI/2)
    area((-10,3,9),(-7.7,0,0),4,900); area((-3,-6,8),(-7,0,0),4,520,'#ffc98a'); sparkle((-7.7,6,8),5,60,70,1.5)
    cam=camera((-6.6,-7.6,3.7),(-7.35,-.5,.55),33,fstop=.22,focus=(-7.2,-1.6,.4),shift=(0,-.03)); pr(cam,[('hub',(C[0],C[1],1.4)),('far',(0,5.5,.4))])
    render(out,w,w*9//16,sm,exposure=-.1)
if W=='win':
    wheel(C,3.65,1.9,17)
    x,y=spot(17,X0,Y1,1,RH,D)
    # the crystal marker on the winning number
    lathe('dol',[(0,.0),(.2,.0),(.2,.05),(.17,.09)],M['gold']).location=(x+.24,y+.32,.004)
    d=lathe('dol2',[(.17,.09),(.10,.16),(.065,.3),(.07,.42),(.12,.5),(.155,.6),(.15,.7),(.1,.79),(0,.82)],M['crystal'],64); d.location=(x+.24,y+.32,.004); lathe('dol3',arcpts(.075,.42,.03,-90,270,16),M['gold'],64).location=(x+.24,y+.32,.004)
    m=mat('gl','#ffd36a',emit=9)
    for a,b,sx,sy in ((x,y+RH/2,1.06,.05),(x,y-RH/2,1.06,.05),(x-.5,y,.05,RH),(x+.5,y,.05,RH)): box((a,b,.02),(sx,sy,.03),m,0)
    random.seed(3)
    X,Y=x+2.0,y-.5
    for i,(dx,dy,k) in enumerate([(0,0,19),(.8,.25,15),(.38,.86,22),(1.2,1.0,17),(1.65,.3,12),(-.35,.75,10),(.45,-.65,9),(1.5,-.55,7),(2.05,1.05,9),(2.4,.2,5)]):
        stack(X+dx,Y+dy,5 if i%3 else 'k',k,.37,.115)
    put=[]
    for i in range(24):
        px,py=X+random.uniform(-1.4,3.0),Y+random.uniform(-2.1,-1.05); lv=0
        for (ax,ay,al) in put:
            if (ax-px)**2+(ay-py)**2<.75**2: lv=max(lv,al+1)
        if lv>2: continue
        put.append((px,py,lv)); o=chip(px,py,.004+lv*.116,5 if i%4 else 'k',.37,.115); o.location=(px,py,.004+lv*.116+.058)
    stack(x-.02,y-.42+.0,5,4,.3,.1) if 0 else None
    world('/tmp/r/palace.png',.8,PI/2)
    area((x-4,3,10),(x,0,0),4,1000); area((x+5,-7,8),(x+1,0,0),4,620,'#ffc98a'); sparkle((x,6,9),6,60,70,1.5)
    cam=camera((x-.2,y-6.9,4.3),(x+.75,y+.1,.62),33,fstop=.16,focus=(x+.6,y-.4,.6)); pr(cam,[('cell',(x,y,0)),('dolly top',(x,y,.82)),('far',(0,5.5,.4)),('tower',(X+.38,Y+.86,2.5))])
    render(out,w,w*9//16,sm,exposure=-.15)
if W=='B':
    X0,Y1,s,RH,D=table_B()
    wheel((-9.45,-.58,0),4.2,.35,None,2.3)
    flatbets(X0,Y1,s,RH,D,.36,.12)
    world('/tmp/r/palace.png',.6,PI/2)
    area((-7,7,16),(-6,0,0),4,2600); area((9,8,16),(5,0,0),5,2600); area((0,-16,12),(0,0,0),6,900,'#ffc98a'); sparkle((-6,5,13),5,40,70,1)
    cam=camera((0,-3.2,62),(0,0,0),36*62/32*1.0)
    render(out,w,w*9//16,sm,alpha=False,exposure=-.15)
if W=='C':
    s=5; f=felt('#07382c'); uvr=lambda c:(.5+c.x/(4*s),.5+c.y/(4*s))
    lathe('ring',[(1.0*s,0),(1.92*s,0)],imgmat('rg','/tmp/r/ring.png','/tmp/r/ring_m.png'),256,uv=uvr)
    R0=1.92*s; mb=mat('marb','#0a0a0c',0,.08,1); nt=mb.node_tree; 
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.55; n.inputs['Detail'].default_value=12; n.inputs['Distortion'].default_value=2.4
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.485; e[0].color=srgb('#08080a'); e[1].position=.515; e[1].color=srgb('#08080a'); q=r.color_ramp.elements.new(.5); q.color=srgb('#e0b060')
    tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    lathe('g1',[(R0,0),(R0,.18),(R0+.04,.24),(R0+.2,.24),(R0+.24,.18)],M['gold'],256); lathe('mb',[(R0+.24,.1),(R0+.24,.2),(R0+.34,.3),(R0+1.05,.3),(R0+1.15,.2)],mb,256); lathe('g2',[(R0+1.15,.15),(R0+1.17,.28),(R0+1.3,.28),(R0+1.34,.15),(R0+1.34,-.2)],M['gold'],256)
    lathe('side',[(R0+1.3,-.1),(R0+1.2,-.5),(R0+.9,-2.6),(R0+.7,-3)],M['black'],256)
    for i in range(96):
        a=i*2*PI/96; box(((R0+1.13)*math.cos(a),(R0+1.13)*math.sin(a),-1.4),(.12,.10,2.3),M['gold'],.03,(0,0,a)) if i%2 else None
    wheel((0,0,-.95),s,.0,None,2.35)
    def rs(n,r=1.36): a=PI/2-WH.index(n)*2*PI/37; return r*s*math.cos(a),r*s*math.sin(a)
    O=['even','d1','d2','d3','odd','high','black','c3','c2','c1','red','low']
    def os_(k,d=0,r=1.7): a=PI/2-(O.index(k)-1)*PI/6-d; return r*s*math.cos(a),r*s*math.sin(a)
    def g(n,c,k,i):
        if isinstance(n,int): x,y=rs(n,(1.455,1.155)[i]); stack(x,y,c,k,.3,.09)
        else: x,y=os_(n,(.212,-.212)[i],1.7); stack(x,y,c,min(k,4),.33,.09)
    lay(g)
    world('/tmp/r/penth.png',.8,PI/2)
    area((-8,6,17),(0,0,0),5,2600,'#ffe2b0'); area((9,5,16),(0,0,0),5,2300,'#ffe2b0'); area((0,-17,9),(0,-4,0),8,800,'#ffc98a'); sparkle((0,3,14),7,60,60,1)
    cam=camera((0,-31,27),(0,-.6,0),45,shift=(0,.0)); pr(cam,[('left',(-R0-1.3,0,0)),('right',(R0+1.3,0,0)),('top',(0,R0+1.3,.2)),('bottom',(0,-R0-1.3,.2)),('hub',(0,0,2))])
    render(out,w,w*9//16,sm,exposure=-.15)

if W=='croup':
    g=bpy.data.objects.new('g',None); S().collection.objects.link(g)
    gr=mat('gr','#0a6b3c',0,.35,.6); iv=mat('iv','#fbf3df',0,.35,.6); fc=mat('fc','#f3d2ad',0,.5,.3); hr=mat('hr','#0c0a0a',0,.22,1); rd=mat('rd','#b80d22',0,.5,.2,sheen=.4); wh=mat('wh','#ffffff',0,.4)
    def fr(o): o.rotation_euler=(PI/2,0,0); return o
    fr(lathe('b',[(0,.16),(.93,.16),(.975,.145),(1,.11),(1,-.11),(.975,-.145),(.93,-.16),(0,-.16)],gr,128))
    for i in range(8):
        a=i*PI/4; fr(lathe('s',[(.79,.164),(.932,.164),(.979,.149),(1.004,.112),(1.004,-.11)],iv,16,a0=a-.13,a1=a+.13))
    fr(lathe('f',[(0,.172),(.755,.172),(.765,.16)],fc,128)); fr(lathe('fg',arcpts(.775,.165,.018,-10,190,10),M['gold'],128))
    # slicked hair, centre parting
    for d in (1,-1):
        for i in range(7):
            pts=[]; 
            for j in range(14):
                t=j/13; a=PI/2-d*(.03+t*(1.0-i*.02)); r=.70-i*.055*(1-t*.55)+.05*math.sin(t*PI); pts.append((r*math.cos(a),-.2-.03*math.sin(t*PI),r*math.sin(a)))
            c=bpy.data.curves.new('h','CURVE'); c.dimensions='3D'; c.bevel_depth=.052; c.bevel_resolution=6; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
            for q,p in zip(sp.bezier_points,pts): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'; 
            for z,q in enumerate(sp.bezier_points): q.radius=1-.55*(z/13)
            o=bpy.data.objects.new('h',c); S().collection.objects.link(o); c.materials.append(hr)
    def tube(pts,r,m,tap=True):
        c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); n=len(pts)-1
        for i,(q,p) in enumerate(zip(sp.bezier_points,pts)): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'; q.radius=(1-.8*i/n) if tap else 1
        o=bpy.data.objects.new('t',c); S().collection.objects.link(o); c.materials.append(m)
    for d in (1,-1):
        ball((d*.24,-.2,.12),.07,hr,(1,.55,1)); ball((d*.24+.022,-.238,.146),.019,wh)
        tube([(d*.13,-.2,.29),(d*.25,-.215,.345),(d*.38,-.2,.30)],.028,hr)
        tube([(d*.015,-.2,-.115),(d*.14,-.225,-.165),(d*.28,-.22,-.13),(d*.36,-.215,-.04),(d*.31,-.21,.0)],.047,hr)
    ball((0,-.19,-.0),.065,mat('ns','#e9b98f',0,.5,.3),(1,.7,.9))
    tube([(-.15,-.19,-.27),(0,-.2,-.315),(.17,-.19,-.25)],.02,hr,False)
    for d in (1,-1):
        o=obj('bw',[(d*.05,-.3,-.68+.07),(d*.05,-.3,-.68-.07),(d*.40,-.3,-.68-.2),(d*.40,-.3,-.68+.2),(d*.05,-.18,-.68+.07),(d*.05,-.18,-.68-.07),(d*.36,-.18,-.68-.2),(d*.36,-.18,-.68+.2)],[(0,1,2,3),(4,7,6,5),(0,3,7,4),(1,5,6,2),(3,2,6,7),(0,4,5,1)],rd); bv=o.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=5
    ball((0,-.27,-.68),.095,rd,(.85,.7,1.05))
    world('/tmp/r/palace.png',.9,PI/2); area((-3,-6,4),(0,0,0),3,330); area((4,-5,2),(0,0,0),3,150); area((0,4,5),(0,0,0),3,330)
    camera((.9,-9,1.1),(0,0,-.02),110); render(out,w,w,sm,exposure=.1)

if W=='phone':
    # 390 x 844 screen, 42 px a unit
    f=felt('#06402c'); plane(-6,-13,6,13,0,f); bx,by=-4.0,8.3
    plane(bx-.2,by-14.2,bx+8.2,by+.2,.003,imgmat('bd','/tmp/r/phone.png','/tmp/r/phone_m.png'))
    def at(n): return bx+((n-1)%3+.5)*1.9,by-1-((n-1)//3)-.5
    for n,k in ((17,4),(29,2)): x,y=at(n); stack(x+.62,y-.12,5,k,.36,.1)
    stack(bx+5.7+1.15*1.5,by-8.62,5,6,.36,.1)
    for x in(-4.35,4.35): box((x,0,.0),(.04,40,.012),M['gold'],0)
    box((0,-7.48,.1),(12,2.6,.2),M['wood'],.05); box((0,-6.2,.12),(12,.07,.26),M['gold'],.02); box((0,-8.76,.12),(12,.07,.26),M['gold'],.02)
    for i,(c,k) in enumerate(((1,5),(3,8),(2,4),('k',3))): stack(-3.05+i*2.03,-7.6,c,k,.76,.17,.2)
    world('/tmp/r/palace.png',.8,PI/2); area((-3,6,16),(0,0,0),6,1700); area((3,-14,12),(0,-4,0),6,900); sparkle((0,2,14),6,40,50,1)
    cam=camera((0,-7,60),(0,0,0),36,ortho=844/42); render(out,w,w*844//390,sm,alpha=False,exposure=-.1)
