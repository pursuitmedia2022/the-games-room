"""Red and yellow bulbs round the painted sign's border, and Kevin's dice icon at the bottom."""
import numpy as np
from PIL import Image,ImageDraw
import dice
L=[(908,1001),(825,964),(744,930),(660,894),(579,858),(508,829),(440,800),(378,772),(304,742),(230,707),(192,638),(228,572),(302,534),(378,499),(450,464),(483,446)]
R=[(1132,1004),(1215,967),(1292,934),(1372,898),(1456,862),(1530,831),(1601,801),(1670,772),(1742,740),(1815,707),(1852,639),(1816,572),(1743,536),(1667,499),(1592,464),(1558,445)]
TL=[(752,328),(789,313),(830,297),(863,281),(905,264),(982,244)];TR=[(1284,327),(1250,313),(1210,295),(1176,280),(1135,263),(1060,246)]
RED=[(0,0,0,0),(.25,95,2,4),(.5,205,12,18),(.75,250,30,22),(.92,255,78,50),(1,255,190,150)]
YEL=[(0,0,0,0),(.25,92,54,0),(.5,205,138,6),(.75,255,205,36),(.92,255,232,95),(1,255,250,200)]
def lights(im,dim=1):
  a=np.array(im).astype(np.float32);yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32);o=a.copy()
  lum=(a@np.array([.42,.45,.13],np.float32))/255
  for S,rr in((L,46),(R,46),(TL,23),(TR,23),([(1024,-200),(1024,1044)],46)):
    for i,(x,y) in enumerate(S):
      if y<0:continue
      r=rr*(.55 if (x,y) in((483,446),(1558,445)) else 1);x0,x1,y0,y1=int(x-r),int(x+r)+1,int(y-r),int(y+r)+1
      d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y);k=16 if rr>30 else 12;w=np.clip(1-(d-k)/(r-k),0,1)**1.3
      T=RED if i%2==0 else YEL;w=w*(1 if i%2==0 else .8);v=np.clip(lum[y0:y1,x0:x1],0,1)*dim
      # glow falling on the green felt stays felt, only tinted
      c=np.stack([np.interp(v,[t[0] for t in T],[t[j] for t in T]) for j in(1,2,3)],-1)
      p=a[y0:y1,x0:x1];warm=np.clip((p[...,0]-p[...,1]*.9+20)/60,0,1);w=(w*np.maximum(warm,(d<k)))[...,None]
      o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-w)+c*w
  # the light each red bulb throws on what is round it
  for S in(L,R):
    for i,(x,y) in enumerate(S[:-1]):
      if i%2==0:
        r=90;x0,x1,y0,y1=max(0,x-r),x+r,max(0,y-r),min(1152,y+r);d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y);g=np.clip(1-d/r,0,1)**2.4*np.clip((d-10)/12,0,1)
        o[y0:y1,x0:x1]=255-(255-o[y0:y1,x0:x1])*(1-g[...,None]*(dim==1)*np.array([.42,.03,.03]))
  return Image.fromarray(o.clip(0,255).astype(np.uint8))
