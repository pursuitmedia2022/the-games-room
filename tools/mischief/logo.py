# Cuts the painted Mischief in Colour logo (logo-1.png, Poster Poppies) into the parts that lib/mischieflogo.js moves: python3 logo.py <logo-1.png>, in an empty folder. Kept as a record; the parts are in site/brand/mischief/logo.
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
im=Image.open(sys.argv[1]).convert('RGBA');a=np.asarray(im).copy();A=a.astype(int)
H,W=A.shape[:2];yy,xx=np.mgrid[0:H,0:W];al=A[...,3]>40
l,n=nd.label(A[...,3]>90,np.ones((3,3)))
red=(A[...,0]>105)&(A[...,1]<95)&(A[...,0]-A[...,1]>45)&(A[...,3]>90)
heads=[]
for (x0,y0,x1,y1) in [(232,190,352,294),(924,402,1028,500)]:
  b=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1);m=nd.binary_closing(red&b,iterations=7);m=nd.binary_fill_holes(m);l2,k=nd.label(m);s=nd.sum(m,l2,range(1,k+1));m=l2==1+int(np.argmax(s));gl,gn=nd.label((A[...,1]>88)&(A[...,3]>60));gs=nd.sum(gl>0,gl,range(gn+1));big=nd.binary_dilation(gs[gl]>600,iterations=2)&(gl>=0);m=nd.binary_dilation(m,iterations=3)&b&~big;l2,k=nd.label(m);s=nd.sum(m,l2,range(1,k+1));heads.append(l2==1+int(np.argmax(s)))
def cut(m,name):
  ys,xs=np.where(m);x0,x1,y0,y1=xs.min()-3,xs.max()+4,ys.min()-3,ys.max()+4
  o=a.copy();o[...,3]=(a[...,3]*np.clip(nd.gaussian_filter(m.astype(float),.8)*1.6,0,1)).astype('uint8');Image.fromarray(o[y0:y1,x0:x1]).save(name+'.png');print(name,x0,y0,x1-x0,y1-y0);return m
cut(heads[0],'popl');cut(heads[1],'popr')
id1=l[168,516];ib=l[250,518];dot=nd.binary_dilation(l==id1,iterations=4);ibo=nd.binary_dilation(l==ib,iterations=3)&~dot
cut(dot,'dot');cut(ibo,'ibody')
base=a.copy();rm=heads[0]|heads[1]|dot|ibo;base[...,3][rm]=0
# regions: [mask, seed, start, pixels per second]
S=l>0;S&=~heads[0]&~heads[1];C1=l==l[200,460]
R=np.zeros((H,W),int);regs=[]
def reg(m,seed,t0,sp):
  i=len(regs)+1;R[m&(R==0)&S]=i;regs.append((i,seed,t0,sp))
reg(C1&(xx>=853)&(xx<936)&(yy>415)&(yy<585),(866,440),1.75,620)
reg(C1&((xx>=784)|((xx>=776)&(yy<585)))&(yy>380),(925,436),1.75,760)
reg(C1&(xx>=364)&(yy>=372)&~((xx>555)&(yy<405)),(492,437),1.0,1150)
reg(C1,(313,150),0,1100)
for x,y,t0,sp in [(590,205,.52,650),(690,205,.62,650),(722,125,.7,800),(812,158,1.0,400),(805,190,.82,700),(880,250,.9,700),(1000,160,.98,900),(645,330,1.15,400),(625,390,1.2,400),(645,350,1.2,500),(672,350,1.25,500),(708,385,1.3,500),(540,440,1.35,800),(645,410,1.45,800),(690,440,1.55,800),(770,440,1.65,800),(515,166,.5,300),(518,200,.45,600)]:
  v=l[y-14:y+15,x-14:x+15];v=v[v>0]
  if len(v)==0:print('no',x,y);continue
  k=np.bincount(v).argmax();reg(l==k,(x,y),t0,sp)
for k in range(1,n+1):
  m=(l==k)&(R==0)&S
  if m.sum()>20:
    ys,xs=np.where(m);
    if m.sum()>150:print('left over',k,m.sum(),xs.min(),ys.min())
    reg(m,(xs[0],ys[0]),1.3,500)
T=np.full((H,W),np.nan)
for i,(sx,sy),t0,sp in regs:
  ys,xs=np.where(R==i)
  if len(ys)==0:continue
  ix=np.full((H+1,W+1),-1);ix[ys,xs]=np.arange(len(ys));r=[];c=[];w=[]
  for dx,dy,d in((1,0,1),(0,1,1),(1,1,1.414),(1,-1,1.414)):
    q=ix[ys+dy,xs+dx];g=q>=0;r+=list(np.where(g)[0]);c+=list(q[g]);w+=[d]*int(g.sum())
  s=int(np.argmin((xs-sx)**2+(ys-sy)**2));D=dijkstra(coo_matrix((w,(r,c)),shape=(len(ys),)*2),directed=False,indices=s)
  f=np.isfinite(D);D[~f]=D[f].max();T[ys,xs]=t0+D/sp
print('longest',np.nanmax(T))
for i,s,t0,sp in regs[:4]:print(i,np.nanmax(T[R==i]))
idx=nd.distance_transform_edt(np.isnan(T),return_distances=False,return_indices=True);T=T[idx[0],idx[1]];T=nd.gaussian_filter(T,1)
mx=3.0;v=np.clip(T/mx*65535,0,65535).astype(int);m8=np.dstack([v>>8,v&255,v*0]).astype('uint8')
x0,y0,x1,y1=190,60,1070,660
Image.fromarray(base[y0:y1,x0:x1]).save('base.png');Image.fromarray(m8[y0:y1,x0:x1]).save('map.png')
