import numpy as np,cv2
src=cv2.imread('/mnt/project-files/concepts/five-dice/src/gods2.png');c=cv2.imread('p-clean.png')
k=2048/1680
# rebuild the bit behind the score card from the mirrored clouds next to it
x0=int(1272*k);yt=int(150*k);yb=int(1125*k)-int(480*k)
seg=c[:, :x0][:, ::-1][:, :2048-x0]
yy=np.arange(1152)[:,None];xx=np.arange(2048-x0)[None]
a=np.clip((yy-(int(98*k)+30))/90.,0,1)*np.clip(xx/40.,0,1); a=np.broadcast_to(a,(1152,2048-x0)).copy()
right=np.clip((xx-(1640*k-x0))/40.,0,1); a*=1-right*0
c2=c.copy().astype(np.float32); r=c2[:,x0:]; c2[:,x0:]=r*(1-a[...,None])+seg*a[...,None]
cv2.imwrite('s/sky.jpg',c2.astype(np.uint8),[1,93])
# column
P=np.array([(577,229),(588,226),(689,226),(700,229),(700,241),(695,246),(692,252),(694,264),(687,270),(677,273),(676,285),(677,612),(684,622),(686,650),(591,650),(593,622),(599,612),(600,285),(599,273),(589,270),(585,264),(585,252),(582,246),(577,241)],np.int32)
m=np.zeros(src.shape[:2],np.uint8);cv2.fillPoly(m,[P*16],255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m,(0,0),.7)
f=np.clip((650-np.arange(1152))/34.,0,1)[:,None];m=(m*f).astype(np.uint8)
o=np.dstack([src,m])[222:650,570:707]
cv2.imwrite('s/cap.png',o[:78]);cv2.imwrite('s/shaft.png',o[78:382]);cv2.imwrite('s/foot.png',o[382:])
s=src[136:894,1564:2010];cv2.imwrite('s/slab.png',s)
cv2.imwrite('s/view.jpg',np.vstack([c2.astype(np.uint8),np.pad(s,((0,0),(0,2048-s.shape[1]),(0,0)))])[::2,::2])
