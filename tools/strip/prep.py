import numpy as np, json
from PIL import Image, ImageFilter
from scipy import ndimage as N
S='/mnt/project-files/concepts/main-logo/vegas/moving/src/'
def load(n):
    a=np.array(Image.open(S+n+'.png')); l=a[...,3]; l[l<40]=0
    lab,k=N.label(l>0); sz=N.sum(l>0,lab,range(1,k+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>1500]); l[~keep]=0; return a
def save(a,n): Image.fromarray(a.astype('uint8')).save(n+'.png')
def bulbs(m,lo,hi):
    m=N.binary_opening(m,iterations=2); lab,k=N.label(m); out=[]
    for i,s in enumerate(N.find_objects(lab)):
        ar=(lab[s]==i+1).sum()
        if lo<ar<hi: y,x=N.center_of_mass(lab[s]==i+1); out.append([round(float(x+s[1].start),1),round(float(y+s[0].start),1),round(float((ar/3.14)**.5),1)])
    return out
def path(b):
    b=b[:]; c=b.pop(min(range(len(b)),key=lambda i:b[i][0])); o=[c]
    while b: j=min(range(len(b)),key=lambda i:(b[i][0]-c[0])**2+(b[i][1]-c[1])**2); c=b.pop(j); o.append(c)
    return o
J={}
yy,xx=np.mgrid[0:1152,0:2048]
def dim(a,bs,k,mul):
    m=np.zeros((1152,2048),'float32')
    for x,y,r in bs:
        R=int(r*k); x0,y0=int(x),int(y); s=np.s_[max(0,y0-R):y0+R,max(0,x0-R):x0+R]; d=np.hypot(xx[s]-x,yy[s]-y)/r
        m[s]=np.maximum(m[s],np.clip((k-d)/(k-1),0,1))
    o=a.copy(); o[...,:3]=a[...,:3]*(1-m[...,None]*(1-np.array(mul))); return o
s=load('strip'); r,g,b=[s[...,i].astype(int) for i in range(3)]
B=bulbs((g>205)&(b>120)&(s[...,3]>200),40,900)
def red(q):
    a=np.arange(0,6.28,.3); x=(q[0]+np.cos(a)*q[2]*2.1).astype(int); y=(q[1]+np.sin(a)*q[2]*2.1).astype(int); return ((r[y,x]>90)&(g[y,x]<.42*r[y,x])).mean()>.55
B=path([q for q in B if red(q)]); J['strip']=B; print('strip',len(B),np.median([q[2] for q in B]))
save(s,'strip'); save(dim(s,B,2.2,[.5,.3,.25]),'strip-off')
a=load('arrow'); r,g,b=[a[...,i].astype(int) for i in range(3)]
B=path(bulbs((r>190)&(g>150)&(a[...,3]>200),100,2500)); J['arrow']=B; print('arrow',len(B),B)
save(a,'arrow'); o=dim(a,B,1.6,[.38,.32,.3]); cy=(b>110)&(b>r+50); q=o[...,:3].astype(float); f=N.gaussian_filter(cy.astype('float32'),2)[...,None]; q=q*(1-f)+q*f*np.array([.35,.3,.34]); o[...,:3]=q; save(o,'arrow-off')
n=load('neon'); save(n,'neon'); r,g,b=[n[...,i].astype(int) for i in range(3)]
pk=N.gaussian_filter(((r>170)&(b>g+15)).astype('float32'),2)[...,None]; q=n[...,:3].astype(float); gy=q.mean(2,keepdims=True)
o=n.copy(); o[...,:3]=q*.62*(1-pk)+pk*(gy*np.array([.42,.27,.33])); save(o,'neon-off')
lab,k=N.label(n[...,3]>60); print('neon comps',[(o[1].start,o[0].start,o[1].stop,o[0].stop) for o in N.find_objects(lab) if (o[1].stop-o[1].start)>40])
g=load('gold'); save(g,'gold'); d=load('dice')
print('gold',Image.fromarray(g).getbbox(),'strip',Image.fromarray(s).getbbox(),'arrow',Image.fromarray(a).getbbox())
for i,(x0,x1) in enumerate([(0,1000),(1000,2048)]):
    im=Image.fromarray(d[:,x0:x1]); im=im.crop(im.getbbox()); print('die',im.size); im.save(f'die{i}.png')
json.dump(J,open('bulbs.json','w'))
