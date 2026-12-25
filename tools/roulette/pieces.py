# The moving pieces of the Palace table for site/js/lib/roulettetable.js. python3 pieces.py <piece> <out dir>
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
sys.argv_=sys.argv; piece,OUT=sys.argv[1],sys.argv[2]; sys.argv=['x','none','8','8','x']
from scenes import *
import kit; from kit import *
random.seed(7); C=(-7.75,-.35,0); R=3.65; CB=(-9.45,-.58,0); RB=4.2; FULL=(-300,-150,1900,1050)
def camA(): return camera((-.35,-17.6,16.2),(-.35,-1.55,0),36,shift=(0,.075))
def camS(): return camera((-6.6,-7.6,3.7),(-7.35,-.5,.55),33,shift=(0,-.03))
def camB(): return camera((0,-3.2,62),(0,0,0),36*62/32)
def lightB(): world('/tmp/r/palace.png',.6,PI/2); area((-7,7,16),(-6,0,0),4,2600); area((9,8,16),(5,0,0),5,2600); area((0,-16,12),(0,0,0),6,900,'#ffc98a'); sparkle((-6,5,13),5,40,70,1)
def lightA(): world('/tmp/r/palace.png',.75,PI/2); area((-6,3,13),(-5,0,0),5,1700); area((6,2,13),(4,0,0),6,1900); area((0,-14,7),(0,-4,0),8,420,'#ffc98a'); sparkle((-7,3,11),4,40,60,1); sparkle((6,5,11),4,30,60,1)
def lightS(): world('/tmp/r/palace.png',.9,PI/2); area((-10,3,9),(-7.7,0,0),4,900); area((-3,-6,8),(-7,0,0),4,520,'#ffc98a'); sparkle((-7.7,6,8),5,60,70,1.5)
WX,WY=2.75,2.55 # the winning number, seen up close
def camW(): x,y=WX,WY-2.3; return camera((x-.2,y-6.9,4.3),(x+.75,y+.1,.62),33)
def lightW(): x,y=WX,WY-2.3; world('/tmp/r/palace.png',.8,PI/2); area((x-4,3,10),(x,0,0),4,1000); area((x+5,-7,8),(x+1,0,0),4,620,'#ffc98a'); sparkle((x,6,9),6,60,70,1.5)
def shot(name,cam,win,k,sm,ex,alpha=True):
    m=window(cam,*win); w,h=round((win[2]-win[0])*k),round((win[3]-win[1])*k); render(f'{OUT}/{name}.png',w,h,sm,alpha,ex); json.dump(m,open(f'{OUT}/{name}.json','w'))
def noboard():
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in('bd','lg'): bpy.data.objects.remove(o)
def base(kind):
    table_A(); bank(-1.2,3.9,[1,2,3,'k']); bank(9.3,3.9,[4,5,6,7,8])
def black():
    for o in PARTS['head']|PARTS['bowl']|PARTS['turret']:
        if o.type=='MESH':
            for m in o.data.materials:
                b=m.node_tree.nodes['Principled BSDF']
                for l in list(b.inputs['Base Color'].links): m.node_tree.links.remove(l)
                b.inputs['Base Color'].default_value=(0,0,0,1)
                if o in PARTS['bowl']: o.is_holdout=True
if piece=='table':
    table_B(); wheel(CB,RB,.5,None,2.2); drop('head','turret','arms','ball'); cyl((CB[0],CB[1],.03),.70*RB,.05,mat('dk','#120805',0,.6)); lightB(); shot('table',camB(),FULL,1.16,40,-.15,False)
if piece in('spin',):
    base(1); wheel(C,R,.5,None,2.2); drop('head','turret','arms','ball'); cyl((C[0],C[1],.03),.70*R,.05,mat('dk','#120805',0,.6)); (lightA if piece=='table' else lightS)()
    shot(piece,(camA if piece=='table' else camS)(),FULL,1.16,40,-.15 if piece=='table' else -.1)
if piece=='winbg': table_A(); noboard(); lightW(); shot('winbg',camW(),FULL,1.16,32,-.15)
if piece in('glossA','glossS','turretA','turretS'):
    A=piece[-1]=='A'; wheel(CB if A else C,RB if A else R,.5,None,2.2); drop('arms','ball'); (lightB if A else lightS)()
    if piece[0]=='g': drop('turret'); black(); win=(150,290,510,650) if A else (180,230,1280,740)
    else: drop('head','bowl'); win=(260,400,410,540) if A else (480,180,980,520)
    shot(piece,(camB if A else camS)(),win,2 if A else 1.3,40,-.15 if A else -.1)
if piece=='rotor':
    wheel((0,0,0),1,0,None,0); drop('bowl','turret','arms','ball')
    for m in bpy.data.materials: b=m.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value=0; b.inputs['Specular IOR Level'].default_value=.1
    w=bpy.data.worlds.new('w'); S().world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.9,.76,1); w.node_tree.nodes['Background'].inputs[1].default_value=.85
    area((1,1.5,3),(0,0,0),1.5,28); camera((0,0,6),(0,0,0),50,ortho=1.42); render(f'{OUT}/rotor.png',1100,1100,64,True,-.1)
if piece=='ball':
    ball((0,0,0),1,M['ivory']); world('/tmp/r/palace.png',.8,PI/2); area((-3,3,6),(0,0,0),3,420); camera((0,-6,5),(0,0,0),50,ortho=2.05); render(f'{OUT}/ball.png',96,96,64,True,-.1)
if piece=='knob':
    ball((0,0,0),1,M['gold']); world('/tmp/r/palace.png',.9,PI/2); area((-3,3,6),(0,0,0),3,420); camera((0,-6,4),(0,0,0),50,ortho=2.05); render(f'{OUT}/knob.png',96,96,64,True,-.1)
if piece=='chips':
    # one chip in every colour, three ways round, as the camera over the table sees it. 90 stage px a cell at x3
    lightA(); cam=camA(); px=(0,0,0)
    window(cam,*FULL); D=(cam.location-Vector((3.2,0,0))).normalized(); bpy.data.objects.remove(cam)
    for i,c in enumerate([1,2,3,4,5,6,7,8]):
        for j in range(3):
            o=chip(0,0,0,c,.27,.085); right=Vector((1,0,0)); up=D.cross(right); q=right*((i-3.5)*.8)+up*((1-j)*.8); o.location=q+Vector((3.2,0,0)); o.rotation_euler=(0,0,.2+j*.27)
    cc=camera(Vector((3.2,0,0))+D*30,(3.2,0,0),50,ortho=6.4); render(f'{OUT}/chips.png',1280,480,64,True,-.15)
if piece=='chiptops':
    world('/tmp/r/palace.png',.6,PI/2); area((-5,6,14),(0,0,0),5,1500); area((6,-3,14),(0,0,0),5,700)
    for i,c in enumerate([1,2,3,4,5,6,7,8,'k']):
        for j in range(2): o=chip(0,0,0,c,.5,.1); o.location=((i-4)*1.1,(.5-j)*1.1,.05); o.rotation_euler=(0,0,.2+j*.4)
    camera((0,0,20),(0,0,0),50,ortho=9.9); render(f'{OUT}/chiptops.png',1620,360,64,True,-.3)
if piece=='board':
    X0,Y1=-3.75,3.0; plane(X0-.2,Y1+.2-7.36,X0+14.2,Y1+.2,.003,imgmat('bd','/tmp/r/boardB.png','/tmp/r/boardB_m.png')); world('/tmp/r/palace.png',.8,PI/2)
    for i in range(5): area((X0+i*3.5,-1,9),(X0+i*3.5,0,0),5,430)
    camera((X0+7,Y1+.2-3.68,20),(X0+7,Y1+.2-3.68,0),50,ortho=14.4); render(f'{OUT}/board.png',3000,round(3000*7.36/14.4),40,False,-.15)
if piece.startswith(('big','few')):
    n=int(piece[3:]); x,y=WX,WY-2.3; f=felt('#0c2a58'); g=plane(-30,-9,30,9,0,f); g.is_shadow_catcher=True; random.seed(3); X,Y=x+2.0,y-.5
    if piece[0]=='b':
        for i,(dx,dy,k) in enumerate([(0,0,19),(.8,.25,15),(.38,.86,22),(1.2,1.0,17),(1.65,.3,12),(-.35,.75,10),(.45,-.65,9),(1.5,-.55,7),(2.05,1.05,9),(2.4,.2,5)]): stack(X+dx,Y+dy,n if i%3 else 'k',k,.37,.115)
    else:
        for i,(dx,dy,k) in enumerate([(.1,.3,6),(.95,.55,4),(.75,-.3,3)]): stack(X+dx,Y+dy,n,k,.37,.115)
    put=[]
    for i in range(24 if piece[0]=='b' else 7):
        px,py=X+random.uniform(-1.4,3.0 if piece[0]=='b' else 1.6),Y+random.uniform(-2.1,-1.05); lv=0
        for (ax,ay,al) in put:
            if (ax-px)**2+(ay-py)**2<.75**2: lv=max(lv,al+1)
        if lv>2: continue
        put.append((px,py,lv)); o=chip(px,py,0,n if i%4 or piece[0]=='f' else 'k',.37,.115); o.location=(px,py,.004+lv*.116+.058)
    lightW(); shot(piece,camW(),(760,40,1640,960),1.1,32,-.15)
if piece=='dolly':
    f=felt('#0c2a58'); g=plane(-30,-9,30,9,0,f); g.is_shadow_catcher=True; x,y=WX+.27,WY-2.3+.35
    for o in (lathe('dol',[(0,.0),(.2,.0),(.2,.05),(.17,.09)],M['gold']),lathe('dol2',[(.17,.09),(.10,.16),(.065,.3),(.07,.42),(.12,.5),(.155,.6),(.15,.7),(.1,.79),(0,.82)],M['crystal'],64),lathe('dol3',arcpts(.075,.42,.03,-90,270,16),M['gold'],64)): o.location=(x,y,.004)
    S().cycles.film_transparent_glass=True; lightW(); shot('dolly',camW(),(620,360,860,600),2.2,64,-.15)
