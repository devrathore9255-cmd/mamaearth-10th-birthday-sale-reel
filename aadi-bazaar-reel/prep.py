"""Decode, colour-match and scale the used parts of each clip (work/seg/<id>/%04d.jpg); person mattes for cutout transitions."""
import sys,os,subprocess,numpy as np,cv2,shutil
from edl import *
MEDIA,MODEL=sys.argv[1],sys.argv[2]; only=sys.argv[3:]; EXTRA=14; cv2.setNumThreads(1); SC=int(os.environ.get('SCALE','1')); W,H=W*SC,H*SC
def grade(f,hlg,gm):
    x=(f.astype('f4')/255)**gm
    if hlg: x=x+.055*np.sin(2*np.pi*(x-.5))            # contrast for the flat HLG clips
    else: x=x+.045*np.sin(2*np.pi*(x-.5))
    l=x@np.array([.114,.587,.299],'f4'); sat=1.17 if hlg else 1.2
    return np.clip((l[...,None]+(x-l[...,None])*sat)*255,0,255)
for s in SEG:
    if only and s['id'] not in only: continue
    d=f"work/seg{SC}/{s['id']}"; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    p=f"{MEDIA}/{s['clip']}.mp4"
    tf=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=color_transfer','-of','csv=p=0',p],capture_output=True,text=True).stdout
    hlg='b67' in tf; n=s['n']+EXTRA
    cmd=['ffmpeg','-v','error','-threads','2','-ss',str(s['a']),'-i',p,'-vf',f"setpts=PTS/{s['speed']},fps={FPS},scale={W}:{H}:flags=lanczos,format=bgr24",'-frames:v',str(n),'-f','rawvideo','-']
    q=subprocess.Popen(cmd,stdout=subprocess.PIPE); gm=None; last=None; got=0; sess=None
    for i in range(n):
        b=q.stdout.read(W*H*3)
        if len(b)==W*H*3:
            f=np.frombuffer(b,'u1').reshape(H,W,3); got+=1
            if gm is None: m=f.mean()/255; gm=float(np.clip(np.log(.51 if not hlg else .60)/np.log(m),.78,1.25))*s.get('lift',1)
            o=grade(f,hlg,gm)
            bl=cv2.GaussianBlur(o,(0,0),(1.6 if not hlg else 1.0)*SC if SC>1 else 1.6); last=np.clip(o+(o-bl)*(.55 if not hlg else .3),0,255).astype('u1')
        cv2.imwrite(f'{d}/{i:04d}.jpg',last,[1,95])
        if s['tr']=='cutout' and i<16:
            if sess is None:
                import onnxruntime as ort; so=ort.SessionOptions(); so.intra_op_num_threads=2; sess=ort.InferenceSession(MODEL,so); r=[np.zeros((1,1,1,1),'f4')]*4
            x=cv2.resize(last,(720,1280))[:,:,::-1].transpose(2,0,1)[None].astype('f4')/255
            for _ in range(4 if i==0 else 1): _,a,*r=sess.run(None,dict(src=x,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4],'f4')))
            a=(a[0,0]>.25).astype('u1'); k,lab,st,_=cv2.connectedComponentsWithStats(a)   # keep the main person only
            soft=_c=None
            m=(lab==1+np.argmax(st[1:,4])).astype('f4') if k>1 else a.astype('f4')
            m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1.5)
            if s['id']=='craft': m*=np.clip((.785-np.arange(720)/720)/.012,0,1)[None]   # drop the bystander
            cv2.imwrite(f'{d}/m{i:04d}.png',(cv2.resize(m,(W,H))*255).astype('u1'))
    q.kill(); print(s['id'],'hlg' if hlg else '',f'gamma {gm:.2f}',f'frames {got}/{n}',flush=True)
