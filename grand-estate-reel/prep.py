"""Decode each shot in edl.json to 1080x1920 frames, grade it, and cut the presenter out (Robust Video Matting).
usage: prep.py CLIP_DIR RVM_MODEL SEG_ID..."""
import sys,json,glob,os,subprocess,numpy as np,cv2,onnxruntime as ort
from PIL import Image
src,model,ids=sys.argv[1],sys.argv[2],sys.argv[3:]
E=json.load(open('edl.json')); W,H=1080,1920; cv2.setNumThreads(1)
yy,xx=np.mgrid[0:H,0:W].astype('f4'); vig=1-.30*np.clip(np.hypot((xx-W/2)/W*1.1,(yy-H*.5)/H)/.75,0,1)**2.2
sess=None
for g in E['segs']:
    if g['id'] not in ids: continue
    f=glob.glob(f"{src}/*{g['clip']}*")[0]; sp=g.get('speed',1); n=round(g['dur']*30)
    hdr=f.endswith('.MOV')
    vf=("zscale=t=linear:npl=240,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.5:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p," if hdr else "eq=contrast=1.07:saturation=1.16,")
    pre="scale=1440:-2,"if hdr else""
    if hdr: vf=vf.replace('zscale=t=linear','zscale=w=1080:h=1920:t=linear',1)
    if g.get('rot'): vf+="transpose=1,"
    if g.get('crop'): vf+=f"crop=ih*9/16:ih:x='(iw-ih*9/16)*{g.get('cx',.36)}':y=0,"
    vf+=f"setpts=(PTS-STARTPTS)/{sp},fps=30,scale={W}:{H}:flags=lanczos"
    p=subprocess.run(['ffmpeg','-v','error','-ss',str(g['in']),'-i',f,'-map','0:v:0','-vf',vf,'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True)
    fr=np.frombuffer(p.stdout,'u1').reshape(-1,H,W,3); print(g['id'],len(fr),n,p.stderr[-300:],flush=True)
    M=g['mul']*vig*(1-g['top']*np.clip(1-yy/(H*.55),0,1)); d=f"work/{g['id']}"; os.makedirs(d,exist_ok=True); trk=[]
    if g.get('matte'):
        if sess is None:
            so=ort.SessionOptions(); so.intra_op_num_threads=2; sess=ort.InferenceSession(model,so)
        r=[np.zeros((1,1,1,1),'f4')]*4
        for k in range(6): r=sess.run(None,{'src':fr[0].transpose(2,0,1)[None].astype('f4')/255,**{f'r{i+1}i':r[i] for i in range(4)},'downsample_ratio':np.array([.4],'f4')})[2:]
    for i in range(n):
        x=fr[min(i,len(fr)-1)].astype('f4')
        if g.get('matte'):
            q=sess.run(None,{'src':x.transpose(2,0,1)[None]/255,**{f'r{j+1}i':r[j] for j in range(4)},'downsample_ratio':np.array([.4],'f4')}); r=q[2:]
            a=np.clip((q[1][0,0]-.06)/.88,0,1)
            nb,lab,st,_=cv2.connectedComponentsWithStats((a>.5).astype('u1'))
            if nb>1:
                b=1+np.argmax(st[1:,4]); keep=cv2.dilate((lab==b).astype('u1'),np.ones((25,25),'u1')); a=a*keep; ys=st[b,1]; m=(lab==b); hd=m[ys:ys+90]; hx=float(np.nonzero(hd)[1].mean()); trk.append([hx,int(ys),int(st[b,0]),int(st[b,0]+st[b,2]),int(ys+st[b,3])])
            else: trk.append(trk[-1] if trk else [540,600,400,700,1700])
            fg=np.clip(q[0][0].transpose(1,2,0)*255*1.03,0,255); fg=.5*fg+.5*np.minimum(255,x*1.03)
            A=a[...,None]; w=1-a; bg=np.dstack([cv2.GaussianBlur(x[...,c]*w,(0,0),3) for c in range(3)])/(cv2.GaussianBlur(w,(0,0),3)[...,None]+1e-3)
            soft=cv2.GaussianBlur(a,(0,0),14)[...,None]
            base=bg*(M[...,None]+(.92-M[...,None])*soft*.35); out=base*(1-A)+fg*A
            Image.fromarray(np.dstack([fg,a*255]).astype('u1')).save(f'{d}/f{i:04d}.webp',quality=92,method=1)
        else: out=x*M[...,None]
        cv2.imwrite(f'{d}/b{i:04d}.jpg',cv2.cvtColor(np.clip(out,0,255).astype('u1'),cv2.COLOR_RGB2BGR),[1,94])
    if trk:
        t=np.array(trk); k=np.hanning(11);k/=k.sum(); t=np.stack([np.convolve(np.pad(t[:,c],5,'edge'),k,'valid') for c in range(5)],1); json.dump(t.round(1).tolist(),open(f'{d}/track.json','w'))
