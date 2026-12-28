"""Decode and scale the used parts, original colours, of each clip (work/seg/<id>/%04d.jpg)."""
import sys,os,subprocess,numpy as np,cv2,shutil
from edl import *
MEDIA=sys.argv[1]; only=sys.argv[2:]; EXTRA=14; cv2.setNumThreads(1); SC=int(os.environ.get('SCALE','1')); W,H=W*SC,H*SC
HLG="scale=in_color_matrix=bt2020:in_range=tv:out_range=pc,format=gbrp16le,lut3d=work/hlg709.cube:interp=tetrahedral,"   # colour space only, see hlg_lut.py
for s in SEG:
    if only and s['id'] not in only: continue
    d=f"work/seg{SC}/{s['id']}"; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    p=f"{MEDIA}/{s['clip']}.mp4"
    tf=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=color_transfer','-of','csv=p=0',p],capture_output=True,text=True).stdout
    hlg='b67' in tf; n=s['n']+EXTRA
    cmd=['ffmpeg','-v','error','-threads','2','-ss',str(s['a']),'-i',p,'-vf',f"setpts=PTS/{s['speed']},fps={FPS},{HLG if hlg else ''}scale={W}:{H}:flags=bicubic+accurate_rnd+full_chroma_int,format=bgr24",'-frames:v',str(n),'-f','rawvideo','-']
    q=subprocess.Popen(cmd,stdout=subprocess.PIPE); last=None; got=0
    for i in range(n):
        b=q.stdout.read(W*H*3)
        if len(b)==W*H*3:
            last=np.frombuffer(b,'u1').reshape(H,W,3); got+=1
        cv2.imwrite(f'{d}/{i:04d}.jpg',last,[cv2.IMWRITE_JPEG_QUALITY,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    q.kill(); print(s['id'],'hlg' if hlg else '',f'frames {got}/{n}',flush=True)
