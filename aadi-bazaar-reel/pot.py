"""Cut the bamboo pot out of the still work/p.png and give it a white sticker outline (work/pot.png)."""
import cv2,numpy as np
im=cv2.imread('work/p.png')[830:1480,560:1060]; m=np.zeros(im.shape[:2],'u1')
P=[(468,135),(480,121),(540,117),(600,124),(613,140),(611,182),(584,192),(585,225),(615,260),(650,298),(677,335),(676,365),(662,410),(640,445),(590,468),(588,488),(540,497),(485,487),(484,456),(440,430),(415,390),(410,365),(402,335),(430,290),(470,253),(496,215),(496,190),(470,178)]
a=cv2.fillPoly(m,[np.array([(x*1.5-560,y*1.5-130) for x,y in P]).astype('i4')],1)
a=cv2.copyMakeBorder(a,30,30,30,30,0); im=cv2.copyMakeBorder(im,30,30,30,30,cv2.BORDER_REPLICATE)
o=cv2.GaussianBlur(cv2.dilate(a,cv2.getStructuringElement(2,(25,25))).astype('f4'),(0,0),1.2); f=cv2.GaussianBlur(a.astype('f4'),(0,0),1.2)[...,None]
c=im*1.08*f+255*(1-f); r=np.dstack([np.clip(c,0,255),o*255]).astype('u1'); cv2.imwrite('work/pot.png',cv2.resize(r,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
