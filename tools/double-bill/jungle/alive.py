# The lettering of the Snakes Alive! logo as a font: heavy, leaning, flared strokes with flat cut ends. Capitals; small letters are smaller capitals. python3 alive.py <out.woff2>
import sys,math,numpy as np
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
H=700; T,B=118,160 # a stem at its top and at its foot
P=lambda *p:Polygon(p).buffer(0)
def stem(xt,xb,wt=T,wb=B,y1=H,y0=0): return P((xb,y0),(xb+wb,y0),(xt+wt,y1),(xt,y1))
def arm(x0,x1,y,h0,h1,cut=0): return P((x0,y-h0/2),(x1-cut,y-h1/2),(x1+cut,y+h1/2),(x0,y+h0/2)) # gets fatter to the right
def top(x0,x1,h0,h1,cut=14): return P((x0,H),(x1+cut,H),(x1-cut,H-h1),(x0,H-h0))
def foot(x0,x1,h0,h1,cut=14): return P((x0,0),(x1-cut,0),(x1+cut,h1),(x0,h0))
def bz(pts,n=26):
    out=[]; 
    for k in range(0,len(pts)-1,3):
        a,b,c,d=[np.array(p,float) for p in pts[k:k+4]]
        for t in np.linspace(0,1,n)[(k>0):]: out.append(a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3)
    return np.array(out)
def brush(pts,ws,clip=True):
    c=bz(pts); d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; q=np.c_[-d[:,1],d[:,0]]; w=np.interp(np.linspace(0,1,len(c)),np.linspace(0,1,len(ws)),ws)[:,None]/2
    g=unary_union([Polygon([c[i]+q[i]*w[i],c[i+1]+q[i+1]*w[i+1],c[i+1]-q[i+1]*w[i+1],c[i]-q[i]*w[i]]).buffer(.6) for i in range(len(c)-1)]); return g
def ring(x0,x1,wl,wr,ht,hb,y0=0,y1=H,k=.86,nib=26): # an O: heavy sides, lighter top and foot
    def sup(cx,cy,a,b,n): t=np.linspace(0,2*math.pi,96,endpoint=False); return Polygon(np.c_[cx+a*np.sign(np.cos(t))*np.abs(np.cos(t))**(2/n),cy+b*np.sign(np.sin(t))*np.abs(np.sin(t))**(2/n)])
    o=sup((x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2,2.5); i=sup((x0+wl+x1-wr)/2,(y0+hb+y1-ht)/2,(x1-x0-wl-wr)/2,(y1-y0-ht-hb)/2,2.3); return o.difference(i)
def bowl(x0,x1,y0,y1,w,ht,hb): # the round part of B, D, P, R, from the stem outwards
    r=ring(x0-(x1-x0)*.9,x1,w,w,ht,hb,y0,y1); return r.intersection(box(x0,y0,x1+50,y1)).union(box(x0-2,y1-ht,x0+12,y1)).union(box(x0-2,y0,x0+12,y0+hb))
U=lambda *g:unary_union(g)
cut=lambda g,*p:g.difference(P(*p))
S=lambda:brush([(500,740),(400,585),(172,640),(172,505),(172,385),(402,350),(390,205),(376,60),(190,95),(20,-30)],[190,176,150,176,192,176,150,176,190]).intersection(box(-20,0,506,H))
G={}
G['A']=(U(P((-30,0),(130,0),(330,H),(215,H)),P((330,0),(500,0),(385,H),(240,H)),arm(110,400,205,105,105)),490)
G['B']=(U(stem(22,8),bowl(130,430,330,H,140,112,100),bowl(130,466,0,400,150,100,122)),470)
G['C']=(U(ring(8,480,160,160,140,140).difference(P((300,215),(620,150),(620,520),(300,480))),P((300,452),(470,440),(480,660),(330,650))),462)
G['D']=(U(stem(22,8),bowl(130,482,0,H,156,128,136)),490)
G['E']=(U(stem(22,8),top(60,392,122,148),arm(70,340,362,112,128,10),foot(60,404,128,164)),398)
G['F']=(U(stem(22,8),top(60,400,122,152),arm(70,346,350,114,132,10)),386)
G['G']=(U(ring(8,484,160,160,140,140).difference(P((300,320),(620,330),(620,520),(300,480))),P((300,462),(470,450),(480,660),(330,650)),P((268,365),(492,385),(484,60),(350,60),(350,262),(262,258))),492)
G['H']=(U(stem(22,8),stem(352,330,T,B),box(100,295,400,412)),490)
G['I']=(stem(22,8,122,164),172)
G['J']=(U(stem(196,186,122,150,H,190),brush([(262,230),(262,60),(150,52),(-20,90)],[150,146,140,190]).intersection(box(6,0,400,400))),332)
G['K']=(U(stem(22,8),P((110,250),(318,H),(470,H),(236,300)),P((150,390),(262,440),(482,0),(300,0))),466)
G['L']=(U(stem(22,8),foot(60,382,130,176,18)),372)
G['M']=(U(P((8,0),(150,0),(196,H),(60,H)),P((62,H),(206,H),(358,190),(272,60)),P((272,60),(358,190),(462,H),(596,H),(350,40)),P((500,0),(660,0),(604,H),(472,H))),660)
G['N']=(U(stem(22,8,112,150),P((22,H),(168,H),(470,0),(330,0)),stem(352,336,122,136)),482)
G['O']=(ring(8,508,162,162,132,136),516)
G['P']=(U(stem(22,8),bowl(130,456,262,H,150,118,112)),446)
G['Q']=(U(ring(8,508,162,162,132,136),P((270,210),(400,250),(560,-60),(390,-60))),516)
G['R']=(U(stem(22,8),bowl(130,446,290,H,146,116,106),P((190,330),(330,350),(492,0),(312,0))),474)
G['S']=(S(),470)
G['T']=(U(stem(150,134,130,166),P((-14,H-146),(0,H),(452,H),(428,H-146),(300,H-124),(130,H-124))),416)
G['U']=(U(stem(22,16,T,146,H,200),stem(352,344,122,146,H,200),ring(16,490,146,146,100,146,0,420).intersection(box(0,-5,600,212))),490)
G['V']=(P((-14,H),(136,H),(236,215),(326,H),(462,H),(300,0),(150,0)),426)
G['W']=(U(P((-10,H),(134,H),(208,220),(290,0),(120,0)),P((130,0),(280,0),(404,H),(276,H)),P((276,H),(404,H),(470,215),(540,0),(384,0)),P((390,0),(540,0),(716,H),(582,H))),688)
G['X']=(U(P((0,H),(160,H),(474,0),(296,0)),P((306,H),(452,H),(168,0),(-20,0))),442)
G['Y']=(U(P((-12,H),(140,H),(262,350),(220,230),(150,260)),P((300,H),(446,H),(300,250),(180,300)),P((146,0),(302,0),(302,330),(158,330))),420)
G['Z']=(U(P((10,H),(420,H),(420,H-110),(196,100),(0,100),(236,H-126),(24,H-146)),foot(0,420,130,160)),420)
G['zero']=(ring(8,460,154,154,130,136),468); G['one']=(U(stem(120,108,124,162),P((10,470),(150,H),(180,H),(180,560),(20,560-40))),290)
G['two']=(U(brush([(30,560),(120,720),(420,690),(350,430),(310,300),(160,190),(70,60)],[170,150,150,160,150,140,130]).intersection(box(-20,0,520,704)),foot(8,424,132,160)),424)
G['three']=(U(ring(-10,430,150,146,122,110,330,H).difference(box(-40,400,200,560)),ring(-14,452,150,156,110,130,0,410).difference(box(-40,170,200,330))),446)
G['four']=(U(P((236,H),(400,H),(150,270),(-6,270)),box(-6,150,450,272),stem(262,244,130,160)),446)
G['five']=(U(P((50,H),(420,H),(400,H-140),(180,H-126),(170,330),(30,330)),ring(-20,446,150,156,116,132,0,452).difference(box(-40,170,190,352))),440)
G['six']=(U(ring(8,456,152,152,112,130,0,440),P((8,220),(160,220),(250,520),(400,H),(210,H),(60,480))),462)
G['seven']=(U(P((4,H),(420,H),(420,H-110),(262,0),(90,0),(258,H-134),(20,H-150))),404)
G['eight']=(U(ring(24,434,140,140,112,100,320,H),ring(4,458,152,152,96,126,0,402)),462)
G['nine']=(affinity.rotate(G['six'][0],180,origin=(232,350)),462)
def dot(x,y,r): t=np.linspace(0,2*math.pi,40,endpoint=False); return Polygon(np.c_[x+r*np.cos(t),y+r*np.sin(t)])
G['exclam']=(U(P((40,240),(150,240),(206,H),(40,H)),dot(96,88,90)),204)
G['question']=(U(brush([(20,540),(90,720),(430,720),(360,480),(330,390),(230,380),(215,240)],[176,150,156,160,140,130,120]).intersection(box(-30,232,520,704)),dot(210,88,90)),410)
G['period']=(dot(92,82,86),184); COMMA=P((20,130),(170,150),(120,-110),(20,-110)); G['comma']=(COMMA,184); G['quoteright']=(P((20,H),(160,H),(110,440),(20,440)),168); G['quotesingle']=G['quoteright']; G['quoteleft']=(P((20,450),(160,450),(150,H),(60,H)),168)
G['quotedblleft']=(U(G['quoteleft'][0],affinity.translate(G['quoteleft'][0],160,0)),326); G['quotedblright']=(U(G['quoteright'][0],affinity.translate(G['quoteright'][0],160,0)),326); G['quotedbl']=G['quotedblright']
G['colon']=(U(dot(92,82,82),dot(92,390,82)),184); G['semicolon']=(U(COMMA,dot(98,390,82)),184); G['hyphen']=(box(14,270,264,400),278); G['ellipsis']=(U(dot(88,80,80),dot(268,80,80),dot(448,80,80)),538)
G['slash']=(P((-30,0),(110,0),(330,H),(200,H)),300); G['percent']=(U(ring(0,240,84,84,76,76,370,H),ring(300,540,84,84,76,76,0,330),P((90,0),(200,0),(450,H),(340,H))),546)
G['plus']=(U(box(10,285,370,405),box(130,165,250,525)),380); G['ampersand']=(U(ring(60,400,130,130,110,100,340,H),ring(0,430,150,140,100,130,0,430).difference(P((290,215),(520,260),(520,420),(290,330))),P((190,400),(330,440),(560,0),(380,0))),540)
G['dollar']=(U(G['S'][0],P((170,-80),(270,-80),(290,790),(190,790))),446); G['numbersign']=(U(P((60,0),(170,0),(220,H),(110,H)),P((280,0),(390,0),(440,H),(330,H)),box(0,180,470,280),box(20,420,490,520)),490)
G['parenleft']=(brush([(230,720),(60,560),(60,140),(230,-60)],[110,150,110]),230); G['parenright']=(brush([(0,720),(170,560),(170,140),(0,-60)],[110,150,110]),240)
SL=math.tan(math.radians(13)); R=7
def shape(g,k=1): 
    g=g.buffer(-R).buffer(2*R,join_style=1).buffer(-R) # corners a touch soft, like the logo
    g=affinity.affine_transform(g,[k,SL*k,0,k,SP*k/2,0]); return g.simplify(.9)
NAMES={**{chr(c):chr(c) for c in range(65,91)}}
CH={48+i:n for i,n in enumerate('zero one two three four five six seven eight nine'.split())}; CH.update({33:'exclam',63:'question',46:'period',44:'comma',39:'quotesingle',0x2019:'quoteright',0x2018:'quoteleft',0x201c:'quotedblleft',0x201d:'quotedblright',34:'quotedbl',58:'colon',59:'semicolon',45:'hyphen',0x2013:'hyphen',0x2026:'ellipsis',47:'slash',37:'percent',43:'plus',38:'ampersand',36:'dollar',35:'numbersign',40:'parenleft',41:'parenright'})
gl={};adv={};cm={}
def put(name,g,w,k=1,extra=None):
    p=TTGlyphPen(None); s=shape(g,k)
    if extra is not None: s=s.union(extra)
    for q in (s.geoms if hasattr(s,'geoms') else [s]):
        for r,cw in[(q.exterior,True)]+[(i,False) for i in q.interiors]:
            pts=list(r.coords)[:-1]; ccw=r.is_ccw
            if ccw==cw: pts=pts[::-1]
            if len(pts)<3: continue
            p.moveTo(tuple(round(v) for v in pts[0])); [p.lineTo(tuple(round(v) for v in a)) for a in pts[1:]]; p.closePath()
    gl[name]=p.glyph(); adv[name]=(round((w+SP)*k),0)
SP=44; SM=.84
e=TTGlyphPen(None).glyph(); gl['.notdef']=e; adv['.notdef']=(300,0); gl['space']=TTGlyphPen(None).glyph(); adv['space']=(190,0); cm[32]='space'; cm[0xa0]='space'
for n,(g,w) in G.items(): put(n,g,w)
for c in range(65,91): cm[c]=chr(c); put(chr(c)+'.sm',G[chr(c)][0],G[chr(c)][1],SM); cm[c+32]=chr(c)+'.sm'
for a,b in CH.items(): cm[a]=b
ACC={'acute':P((150,760),(270,760),(330,900),(190,900)),'grave':P((200,760),(320,760),(260,900),(110,900)),'uml':U(dot(130,830,62),dot(330,830,62)),'circ':P((90,760),(190,760),(235,830),(280,760),(380,760),(290,910),(180,910)),'tilde':P((80,770),(180,800),(290,770),(390,820),(390,900),(280,850),(180,890),(80,850)),'ced':P((190,20),(290,20),(260,-150),(150,-150))}
import unicodedata
for c in list(range(0xc0,0x180)):
    d=unicodedata.normalize('NFD',chr(c))
    if len(d)!=2 or d[0].upper() not in G: continue
    a={'\u0301':'acute','\u0300':'grave','\u0308':'uml','\u0302':'circ','\u0303':'tilde','\u0327':'ced'}.get(d[1])
    if not a: continue
    g,w=G[d[0].upper()]; n='u%04X'%c; put(n,U(g,affinity.translate(ACC[a],w/2-235,0)),w,1 if d[0].isupper() else SM); cm[c]=n
# pairs that would leave a hole
KP={}
for a,l in {'A':'TVWY','L':'TVWY','F':'AJ','P':'AJ','T':'AJO','V':'AJO','W':'AJ','Y':'AJO','R':'TVWY'}.items():
    for b in l: KP[(a,b)]=-70 if a in'LAFP' and b!='W' or a in 'TVY' and b in 'AJ' else -34
fea='feature kern {\n'+''.join(f'pos {x} {y} {round(v*(1 if x==a else SM))};\n' for (a,b),v in KP.items() for x,y in((a,b),(a+'.sm',b+'.sm'),(a,b+'.sm')))+'} kern;\n'
fb=FontBuilder(1000,isTTF=True); order=['.notdef','space']+[n for n in gl if n not in('.notdef','space')]; fb.setupGlyphOrder(order); fb.setupCharacterMap(cm); fb.setupGlyf(gl); fb.setupHorizontalMetrics({n:(adv[n][0],fb.font['glyf'][n].xMin if hasattr(fb.font['glyf'][n],'xMin') else 0) for n in order}); fb.setupHorizontalHeader(ascent=900,descent=-200); fb.setupNameTable(dict(familyName='Snakes Alive',styleName='Regular')); fb.setupOS2(sTypoAscender=900,sTypoDescender=-200,usWinAscent=930,usWinDescent=200,sCapHeight=700); fb.setupPost(); fb.addOpenTypeFeatures(fea); fb.font.flavor='woff2'; fb.save(sys.argv[1]); print(len(order),'letters')
