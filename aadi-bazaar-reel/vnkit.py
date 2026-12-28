"""Make the VN project kit in work/vnkit: numbered clips, transparent text PNGs, audio stems and a guide. Usage: SCALE=1 vnkit.py FONTDIR (after build.sh)"""
import sys,os,subprocess,json,shutil,numpy as np,cv2,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
import render as r
from edl import *
K='work/vnkit/Aadi_Bazaar_VN_Kit'; 
for d in ('1_Clips','2_Text_PNG','3_Audio'): os.makedirs(f'{K}/{d}',exist_ok=True)
NAME=dict(hook='Anchor_Jai_Johar',h1='Gate',h2='Kapde',intro='Anchor_Shopping',b1='Anchor_Flute',b2='Orange_Saree',b3='Suits',b4='Latakte_Kapde',b5='Handbag',b6='Tribal_Murti',b7='Bamboo_Tray',b8='Shawl',b9='Tokri',b10='Shawl_Stall',b11='Anchor_Organic_Stall',v1='Fabric_Stall',st1='Andhra_Pradesh',st2='Madhya_Pradesh',st3='Assam',craft='Handicrafts',loom='Handloom',wear='Ethnic_Wear',organic='Organic_Products',art1='Metal_Art',art2='Anokhi_Kalakriti',c1='Tokri_Anchor',c2='Bamboo_Pots',c3='Anchor_Craft',c4='Anchor_Flute_2',c5='Bags_Stall',c6='Van_Dhan_Stall',date='Anchor_Date',culture='Anchor_Culture',cta='Anchor_Gate_Address',out='Gate_Walk')
def clip(j):
    i,s=j; o=f"{i:02d}_{NAME[s['id']]}.mp4"      # creation times step by a minute, so a phone gallery keeps the order
    if 'skip-clips' not in sys.argv: subprocess.run(['ffmpeg','-y','-v','error','-threads','2','-framerate',str(FPS),'-i',f"work/seg2/{s['id']}/%04d.jpg",'-frames:v',str(s['n']),'-vf','scale=1080:1920:flags=lanczos:in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','2','-preset','medium','-crf','16','-maxrate','30M','-bufsize','60M','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-metadata',f'creation_time=2026-12-28T10:{i:02d}:00Z','-movflags','+faststart',f'{K}/1_Clips/{o}'],check=True)
    return dict(i=i,file=o,id=s['id'],t0=s['t0']/FPS,d=s['n']/FPS)
with ThreadPoolExecutor(2) as p: clips=list(p.map(clip,enumerate(SEG,1)))
# text: draw the same frame over black and over white, recover the transparency
bn,ft=r.banner,r.foot_text; none=np.zeros((4,4,4),'f4')
def png(name,t,strip,pot=False):
    r.POT0=round(t*FPS)-24 if pot else 10**9
    r.banner,r.foot_text=(bn,ft) if strip else (lambda *a:None,lambda:(none,none)); v=[]
    for c in (0,255): r.base=lambda n,c=c:np.full((r.H,r.W,3),c,'f4'); v.append(r.frame(round(t*FPS)).astype('f4'))
    a=np.clip(1-(v[1]-v[0]).mean(-1)/255,0,1); a[a<.004]=0; col=np.where(a[...,None]>0,v[0]/np.maximum(a[...,None],1e-3),0)
    cv2.imwrite(f'{K}/2_Text_PNG/{name}',np.dstack([np.clip(col,0,255),a*255]).round().astype('u1'))
txt=[]; png('00_Banner_Date_Address.png',10,True); txt.append(dict(file='00_Banner_Date_Address.png',a=0,b=N/FPS))
L=sorted([(l[1],l[2],l[0]) for l in r.LAB+r.BUR])
for i,(a,b,x) in enumerate(L,1):
    o=f"{i:02d}_{x.replace('|',' ').replace('!','').replace(' ','_')}.png"; png(o,a+(b-a)*.62,False); txt.append(dict(file=o,a=a,b=b))
p=f'{len(L)+1:02d}_Matka_Sticker.png'; lb=r.LAB,r.BUR; r.LAB=r.BUR=[]; png(p,40,False,True); r.LAB,r.BUR=lb; txt.append(dict(file=p,a=(POT0+12)/FPS,b=(POT0+30)/FPS))
m,sr=sf.read('work/mix.wav'); v,_=sf.read('work/voice.wav'); n=min(len(m),len(v)); m,v=m[:n],np.repeat(v[:n,None],2,1)
full,_=sf.read('work/mix_n.wav'); g=float((m*v).sum()/(v*v).sum()); up=float(np.sqrt((full**2).mean()/(m**2).mean()))
for i,(k,x) in enumerate({'Full_Audio':full,'Sirf_Voice':v*g*up,'Sirf_Song_Effects':(m-v*g)*up}.items(),1):
    sf.write('work/t.wav',x,sr,subtype='FLOAT'); lim=[] if i==1 else ['-af','aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=0,aresample=48000']
    subprocess.run(['ffmpeg','-y','-v','error','-i','work/t.wav',*lim,'-c:a','aac','-b:a','320k',f'{K}/3_Audio/{i}_{k}.m4a'],check=True)
json.dump(dict(clips=clips,text=txt,total=N/FPS),open('work/vnkit/kit.json','w')); print(len(clips),len(txt),'gain',round(g,3),'total',round(sum(c['d'] for c in clips),3))
