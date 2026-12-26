# The name plate, the laurel wreath and the storm cloud of Sum of the Gods (Kevin 2026-12-26 picked "B, marble and laurels"), cut
# out of two painted sheets on magenta: concepts/gods-maths/tags/src/ in the project files, with the four sets he did not pick.
# Usage: python tools/gods-maths/tags.py <that folder> <where the pictures go>. The game uses t_marble as nameplate.webp (420 wide),
# g_laurel as laurel.webp (264) and b_cloud as storm.webp (270).
import os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
os.chdir(sys.argv[1]); O=sys.argv[2].rstrip('/')+'/'
def key(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    m=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=1-np.clip((m-95)/(225-95),0,1)
    bg=np.array([255,0,255],np.float32); c=np.clip((a-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),0,255)
    # take leftover pink off the edges
    e=nd.binary_dilation(al<.98,iterations=3); lim=np.maximum(c[...,1:2]*1.25+12,0)
    sp=(np.minimum(c[...,0],c[...,2])>c[...,1]*1.25+12)&e
    c[...,2]=np.where(sp,np.minimum(c[...,2],c[...,1]+10),c[...,2]); c[...,0]=np.where(sp&(c[...,0]>c[...,1]+90),c[...,1]+60,c[...,0])
    return np.dstack([c,al*255]).astype(np.uint8)
def main(im):
    l,n=nd.label(im[...,3]>40); sz=nd.sum(im[...,3]>40,l,range(1,n+1)); k=int(np.argmax(sz))+1; im=im.copy(); im[...,3]=np.where(nd.binary_dilation(l==k,iterations=2),im[...,3],0); return im
def save(im,n,w=None,box=None):
    ys,xs=np.where(im[...,3]>40); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    if box: x0,y0,x1,y1=box
    i=Image.fromarray(im[y0:y1,x0:x1]); print(n,i.size,(x0,y0))
    if w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(O+n+'.webp',quality=90,method=6); return (x0,y0,x1,y1)
t=key('tagsheet.png')
for n,(x,y,X,Y) in dict(t_blue=(0,40,768,330),t_marble=(768,40,1536,330),t_vase=(0,350,768,620),t_banner=(768,350,1536,640),t_scroll=(0,630,768,1000),t_gold=(768,650,1536,1000)).items(): save(t[y:Y,x:X].copy(),n,560)
p=key('popsheet.png'); P=p.copy(); p[540:808,290:314,3]=0; p[540:900,309:314,3]=0
for n,(x,y,X,Y) in dict(g_block=(0,90,300,460),g_laurel=(300,90,615,460),g_plate=(615,90,925,460),g_coin=(925,90,1205,460),g_sun=(1205,90,1536,460),b_block=(0,540,314,900),b_cloud=(306,540,615,900),b_coin=(925,540,1210,900),b_shield=(1210,540,1536,900)).items(): save(main(P[y:Y,x:X]) if n in ('b_cloud','b_shield') else p[y:Y,x:X].copy(),n)
s=p[540:900,612:925].copy(); box=save(s,'b_plate'); s=s[box[1]:box[3],box[0]:box[2]]
l,n=nd.label(s[...,3]>60); sz=nd.sum(s[...,3]>60,l,range(1,n+1)); big=np.argsort(-sz)[:6]+1
own=np.zeros(l.shape,int); d=[nd.distance_transform_edt(l!=k) for k in big]; near=np.argmin(d,0)
for j in range(6): q=s.copy(); q[...,3]=np.where(near==j,q[...,3],0); Image.fromarray(q).save(O+f'shard{j}.webp',quality=90); cy,cx=nd.center_of_mass(near==j,l,big[j]) if 0 else nd.center_of_mass(l==big[j]); print(j,round(cx/l.shape[1],2),round(cy/l.shape[0],2))
