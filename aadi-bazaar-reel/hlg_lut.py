"""Write work/hlg709.cube: iPhone HLG (BT.2020 colours) to ordinary BT.709 video. Same brightness curve, only the colour space changes. No grading."""
import numpy as np
def convert(x):
    l=x**2.2@np.array([[1.6605,-.5876,-.0728],[-.1246,1.1329,-.0083],[-.0182,-.1006,1.1187]]).T
    return np.clip(l,0,1)**(1/2.2)
if __name__=='__main__':
    n=65; g=np.linspace(0,1,n); b,gg,r=np.meshgrid(g,g,g,indexing='ij'); o=convert(np.stack([r,gg,b],-1).reshape(-1,3))
    with open('work/hlg709.cube','w') as f: f.write(f'LUT_3D_SIZE {n}\n'); np.savetxt(f,o,'%.6f')
