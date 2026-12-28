"""Voice clean-up, song bed with ducking, light synthesised effects -> work/mix.wav. Usage: audio.py MEDIA SONG.wav"""
import sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt
from edl import *
M,SONG=sys.argv[1:3]; SR=48000; T=int(N/FPS*SR); rs=np.random.RandomState(1)
def load(p,a,d,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',p,'-vn','-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(b,'f4').copy()
AF='highpass=f=95,afftdn=nr=12:nf=-42:tn=1,equalizer=f=260:t=q:w=1:g=-2.5,equalizer=f=3400:t=q:w=1:g=3,equalizer=f=9000:t=h:w=1:g=1.5,acompressor=threshold=-24dB:ratio=3.2:attack=6:release=110:makeup=2'
vo=np.zeros(T,'f4')
def put(x,t,g=1):
    i=int(t*SR); n=min(len(x),T-i); vo[i:i+n]+=x[:n]*g
def lev(x):
    e=np.sqrt(np.convolve(x**2,np.ones(4800)/4800,'same')); a=e>e.max()*.2; return 10**(-17/20)/np.sqrt((x[a]**2).mean())
def fade(x,i=.012,o=.05):
    n,m=int(i*SR),int(o*SR); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
for s in SEG:
    if s.get('aud'):
        x=fade(load(f"{M}/{s['clip']}.mp4",s['a'],s['n']/FPS,AF)); put(x,s['t0']/FPS,lev(x))
x=fade(load(f'{M}/c755.mp4',0,VO_LEN,AF)); put(x,by['v1']['t0']/FPS,lev(x))
# song: bar line on the first cut
off=6.512-by['h1']['t0']/FPS
s=subprocess.run(['ffmpeg','-v','error','-ss',str(off),'-t',str(T/SR),'-i',SONG,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
mu=np.frombuffer(s,'f4').reshape(-1,2).copy(); mu=np.pad(mu,((0,max(0,T-len(mu))),(0,0)))[:T]
env=np.zeros(T,'f4')
for s_ in SEG:
    if s_.get('aud'): a=s_['t0']/FPS; env[int(a*SR):int((a+s_['n']/FPS)*SR)]=1
a=by['v1']['t0']/FPS; env[int(a*SR):int((a+VO_LEN)*SR)]=1
k=int(.16*SR); env=np.convolve(np.pad(env,k,mode='edge'),np.hanning(k)/np.hanning(k).sum(),'same')[k:-k]
band=sosfiltfilt(butter(2,[900,4500],'band',fs=SR,output='sos'),mu,axis=0)     # leave room for speech
mu=(mu-band*env[:,None]*.45)*(10**(-3.0/20)*(1-env)+10**(-14.5/20)*env)[:,None]
f=int(.9*SR); mu[-f:]*=np.linspace(1,0,f)[:,None]**1.3; mu[:300]*=np.linspace(0,1,300)[:,None]
fx=np.zeros((T,2),'f4')
def add(x,t,g,pan=0):
    i=int(max(0,t)*SR); n=min(len(x),T-i)
    if n>0: fx[i:i+n,0]+=x[:n]*g*(1-max(0,pan)); fx[i:i+n,1]+=x[:n]*g*(1+min(0,pan))
def whoosh(d=.34,lo=350,hi=5200):
    n=int(d*SR); x=rs.randn(n); u=np.linspace(0,1,n); o=np.zeros(n); B=24; h=n//B
    for b in range(B): 
        c=lo*(hi/lo)**np.sin(np.pi*(b+.5)/B); w=np.zeros(n); w[max(0,(b-1)*h):(b+2)*h]=np.hanning(len(w[max(0,(b-1)*h):(b+2)*h])); o+=sosfilt(butter(2,[c*.7,min(c*1.5,20000)],'band',fs=SR,output='sos'),x)*w
    o*=np.sin(np.pi*u)**1.4; return o/abs(o).max()
def pop(f0=420,d=.13): n=int(d*SR); u=np.arange(n)/SR; return np.sin(2*np.pi*(f0*u+f0*5*u*u))*np.exp(-u*34)*np.minimum(1,u*900)
def thud(): n=int(.45*SR); u=np.arange(n)/SR; return np.sin(2*np.pi*(52*u+7*(1-np.exp(-u*26))))*np.exp(-u*9)+.25*rs.randn(n)*np.exp(-u*60)
def shine(): n=int(.6*SR); u=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*u+i)*np.exp(-u*(6+i)) for i,f in enumerate((2093,2637,3136,4186)))/4*np.minimum(1,u*60)
add(thud(),.12,.55)
for s in SEG[1:]:
    t=s['t0']/FPS
    if s['tr'] in('whip','zoom'): add(whoosh(),t-.17,.15 if s['t0']<by['intro']['t0'] else .10,rs.uniform(-.4,.4))
    if s['tr']=='cutout': add(whoosh(.5,250,6500),t-.05,.15); add(shine(),t+.12,.055)
    if s['tr']=='box': [add(pop(300+90*i),t+.03+i*.07,.13) for i in range(5)]
add(thud(),by['intro']['t0']/FPS+.25,.22)
import re
src=open('render.py').read().split("def curve")[0]; src=src[src.index("end=lambda"):]; ns=dict(by=by,FPS=FPS,vo=globals()['by'] and (lambda q:by['v1']['t0']/FPS+q),I=lambda q:g('intro',q),D=lambda q:g('date',q),A_=lambda q:g('cta',q)); exec(src,ns)
for l in ns['LAB']+ns['BUR']: add(pop(460),l[1],.17); 
p0=by['fun2']['t0']+13; add(whoosh(.3),p0/FPS,.08); [add(pop(260),(p0+q)/FPS,.14/(1+j)) for j,q in enumerate((12,20))]
m=mu+vo[:,None]+fx; sf.write('work/mix.wav',np.tanh(m*.9)/.9*.8,SR,subtype='FLOAT'); sf.write('work/voice.wav',vo,SR); print('ok',T/SR)
