import cv2,sys,numpy as np
o=sys.argv[1]; w=int(sys.argv[2]); c=int(sys.argv[3]); L=[int(x) for x in sys.argv[4:]]; R=[]
for n in L:
    i=cv2.resize(cv2.imread(f'work/f/{n:05d}.jpg'),(w,w*16//9),interpolation=3); cv2.putText(i,str(n),(4,w*16//9-6),0,.5,(0,255,255),1); R.append(i)
while len(R)%c: R.append(np.zeros_like(R[0]))
cv2.imwrite(o,np.vstack([np.hstack(R[i:i+c]) for i in range(0,len(R),c)]))
