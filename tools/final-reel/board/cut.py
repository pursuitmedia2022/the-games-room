# cuts the four holders out of holders-sheet.png: no glow, clear hole for the jewel
import numpy as np,cv2
s=cv2.imread('sheet.png').astype(np.uint8);H=1024
B=[('wings',0,0),('statue',1,0),('tower',0,1),('fan',1,1)]
for n,cx,cy in B:
  im=s[cy*H:cy*H+H,cx*H:cx*H+H].copy();b,g,r=[im[...,i].astype(int) for i in range(3)]
  mag=((r-g>90)&(b-g>60)).astype(np.uint8)
  # the disc: a circle through its left, right and top edge
  mg=cv2.morphologyEx(mag,cv2.MORPH_OPEN,np.ones((9,9)));ys,xs=np.where(mg);x0,x1,y0=xs.min(),xs.max(),ys.min();R=(x1-x0)/2;c=((x0+x1)/2,y0+R)
  Y,X=np.mgrid[0:H,0:H];D=np.hypot(X-c[0],Y-c[1]);mag=((g<.56*r)&(r>70)&(b>.3*r)&(D<R*1.12)).astype(np.uint8);mag=cv2.morphologyEx(mag,cv2.MORPH_CLOSE,np.ones((5,5)))
  sm=cv2.bilateralFilter(im,7,18,5);m=np.zeros((H+2,H+2),np.uint8);
  for p in [(2,2),(H-3,2),(2,H-3),(H-3,H-3)]+([(439,366),(583,366)] if n=='statue' else [(424,629),(600,629)] if n=='wings' else []): cv2.floodFill(sm,m,p,0,(3,)*3,(3,)*3,4|cv2.FLOODFILL_MASK_ONLY|(1<<8))
  bg=m[1:-1,1:-1];ob=1-bg;ob=cv2.morphologyEx(ob,cv2.MORPH_OPEN,np.ones((5,5)))
  k,l,st,_=cv2.connectedComponentsWithStats(ob);j=1+np.argmax(st[1:,4]);ob=(l==j).astype(np.uint8)
  print(n,c,R,ob.mean());a=cv2.GaussianBlur(cv2.erode(ob,np.ones((3,3)))*255.,(0,0),1.1)
  hole=cv2.GaussianBlur(cv2.dilate(mag,np.ones((3,3)))*255.,(0,0),1.);a=np.clip(a-hole,0,255)
  # take the pink out of the rims
  pink=np.clip(np.minimum(r,b)-g,0,255);b2=np.where(pink>0,np.minimum(b,(g*.55).astype(int)),b);
  cv2.imwrite(n+'.png',np.dstack([b2,g,r,a]).astype(np.uint8))
  open(n+'.txt','w').write(f'{c[0]} {c[1]} {R}')
