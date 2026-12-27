"""Voice clean-up, synthesised 120 bpm music and sound effects, final mix -> work/mix.wav. usage: audio.py CLIP_DIR"""
import sys,json,glob,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;E=json.load(open('edl.json'));SF=json.load(open('work/sfx.json'))
DUR=sum(round(s['dur']*30) for s in E['segs'])/30+E['endcard'];N=int(DUR*SR);rng=np.random.default_rng(5)
T=lambda d:np.arange(int(d*SR))/SR
f_=lambda x,b,k,o=2:sosfilt(butter(o,b,k,fs=SR,output='sos'),x)
nz=lambda d:rng.normal(0,1,int(d*SR));bp=lambda x,a,b:f_(x,[a,b],'band');mf=lambda m:440*2**((m-69)/12)
def add(B,x,t,g=1,p=0):
    i=int(t*SR);j=max(0,-i);i=max(0,i)
    if i>=N:return
    x=x[j:][:N-i];B[i:i+len(x),0]+=x*g*min(1,1-p);B[i:i+len(x),1]+=x*g*min(1,1+p)
vo=np.zeros(N)
for c,a,d,t in E['voice']:
    f=glob.glob(f'{sys.argv[1]}/*{c}*')[0]
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-ac','1','-ar',str(SR),'-af','highpass=f=95,afftdn=nr=12:nf=-38,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1.1:g=3,acompressor=threshold=-22dB:ratio=3.2:attack=6:release=90:makeup=2','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,'f4').astype('f8')[int(a*SR):int((a+d)*SR)];L=np.sqrt((x[np.abs(x)>.04]**2).mean());x=np.tanh(x/L*.19*1.1);r=int(.012*SR);x[:r]*=np.linspace(0,1,r);x[-3*r:]*=np.linspace(1,0,3*r);i=int(t*SR);x=x[:N-i];vo[i:i+len(x)]+=x
# ---- music: Am9-Fmaj7-C-G house groove
mus=np.zeros((N,2));B=.5
kick=np.sin(2*np.pi*(46*T(.32)+105*(1-np.exp(-T(.32)*32))/32))*np.exp(-T(.32)*10)
clap=sum(np.r_[np.zeros(int(q*SR)),bp(nz(.22),1000,5200)*np.exp(-T(.22)*z)][:int(.22*SR)] for q,z in((0,95),(.012,90),(.024,24)))*.5
hat=f_(nz(.05),8000,'high')*np.exp(-T(.05)*85);oh=f_(nz(.2),7500,'high')*np.exp(-T(.2)*18)
def stab(m,d=.34):
    t=T(d);f=mf(m);y=sum(np.sign(np.sin(2*np.pi*f*q*t+i))*.25+np.sin(2*np.pi*f*q*t) for i,q in enumerate((.997,1.003)));e=np.exp(-t*9);return f_(y,2600,'low')*e*np.minimum(1,t*400)
def keys(m,d=.9): t=T(d);f=mf(m);return (np.sin(2*np.pi*f*t+1.4*np.exp(-t*7)*np.sin(2*np.pi*f*2*t)))*np.exp(-t*3.6)*np.minimum(1,t*300)
def bass(m,d=.24): t=T(d);f=mf(m);return np.tanh(2*np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t))*np.minimum(1,t*250)*np.minimum(1,(d-t)*60)
CH=[(57,60,64,71),(53,57,60,64),(60,64,67,71),(55,59,62,69)];BA=[33,29,36,31];LEAD=[76,None,79,None,83,81,None,79,76,None,72,None,74,76,None,None]
END=DUR-E['endcard']
for b in range(int(END/B)+1):
    t=b*B
    if t>=END-.02:break
    bar=b//4;q=b%4;c=CH[bar%4];lv=0 if t<8 else 1 if t<14.25 else 2 if t<21.7 else 1 if t<26.4 else 2
    if t>=1.45 or q==0:add(mus,kick,t,.5 if lv else .36)
    if q%2 and t>=4.5:add(mus,clap,t,.26,.05)
    for h in(0,.25,.5,.75):add(mus,oh if h==.5 and lv else hat,t+h*B,.10 if h==.5 else .05,.35 if h%.5 else -.2)
    for h in((0,.75) if q%2==0 else(.5,)):
        for i,m in enumerate(c):add(mus,keys(m+12) if lv<2 else stab(m+12),t+h*B+i*.004,.055 if lv<2 else .036,(i-1.5)*.35)
    if lv or t>=4.5:
        for h in(.5,.75):add(mus,bass(BA[bar%4]+(12 if h==.75 and q==3 else 0)),t+h*B,.17)
    if lv==2:
        for h in(0,1):
            m=LEAD[(b*2+h)%16]
            if m:add(mus,keys(m+12,.5),t+h*B/2,.045,.3 if h else -.3)
for i,m in enumerate((45,57,64,71,72,76)):add(mus,keys(m,2.4),END+i*.02,.15,(i-2.5)*.2)
# ---- effects
def sweep(a,b,d,w=1):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**((t/d)**w))/SR)
def whoosh(d,lo,hi,pk=.5):
    x=nz(d);t=T(d)/d;o=np.zeros_like(x);K=9
    for i in range(K):
        c=lo*(hi/lo)**(i/(K-1));o+=bp(x,c*.72,c*1.38)*np.exp(-((t-(i/(K-1))*pk*1.5-.05)/.17)**2)
    return o*np.where(t<pk,(t/pk)**2,((1-t)/(1-pk))**1.6)
thud=sweep(150,40,.4,.45)*np.exp(-T(.4)*9)
def bell(f,d,k):t=T(d);return(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8))*np.exp(-t*k)
def spark(n,sp,up=1):
    o=np.zeros(int((n*sp+1.2)*SR));sc=[0,2,4,7,9,12,14,16,19,21,24,26,28,31]
    for i in range(n):b=bell(mf(84+sc[i%14]),1.1,5);j=int(i*sp*SR);o[j:j+len(b)]+=b*.5
    return o
tick=np.r_[bp(nz(.012),2500,9000)*.6,np.zeros(1500)]+np.r_[np.sin(2*np.pi*1900*T(.012))*np.exp(-T(.012)*260),np.zeros(1500)]
click=np.zeros(int(.09*SR));q=bp(nz(.01),1800,7000)*np.exp(-T(.01)*300);click[:len(q)]+=q;click[int(.055*SR):int(.055*SR)+len(q)]+=q*.7
S={'tick':(tick,0,.20),'click':(click,0,.42),'pop':(sweep(420,1150,.08)*np.exp(-T(.08)*32),0,.30),'swish':(whoosh(.30,900,8000,.4),-.08,.42),'whoosh':(whoosh(.42,350,6500,.5),-.15,.55),
 'whip':(whoosh(.55,220,8500,.55),-.30,.95),'zoom':(whoosh(.6,120,3200,.6)+np.pad(thud*.35,(int(.3*SR),0))[:int(.6*SR)],-.30,.70),
 'slam':(np.r_[thud,np.zeros(2000)]+np.r_[bp(nz(.16),900,6500)*np.exp(-T(.16)*38)*.3,np.zeros(int(.4*SR)+2000-int(.16*SR))],0,.62),
 'flash':(np.concatenate([whoosh(.35,300,9000,.92),bp(nz(.5),1500,11000)*np.exp(-T(.5)*9)*.55]),-.32,.62),
 'shimmer':(spark(9,.05),0,.075),'sparkle':(spark(14,.035),0,.085),
 'riser':(f_(nz(.8),900,'high')*(T(.8)/.8)**2.6*.5+sweep(220,1500,.8)*(T(.8)/.8)**3*.18,-.1,.42),
 'boom':(np.tanh(sweep(120,30,1.5,.35)*np.exp(-T(1.5)*2.6)*1.8)+np.pad(bp(nz(.9),300,5000)*np.exp(-T(.9)*6)*.3,(0,int(.6*SR)))[:int(1.5*SR)],0,.72)}
sfx=np.zeros((N,2))
for n,t,g,p in SF:x,o,k=S[n];add(sfx,x/np.abs(x).max(),t+o,k*g,p)
ir=nz(1.1)*np.exp(-T(1.1)*5.5);ir=f_(ir,250,'high');ir/=np.sqrt((ir**2).sum());wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,c],ir)[:N] for c in(0,1)],1)
if '--stems' in sys.argv: wavfile.write('work/vo.wav',SR,vo.astype('f4'))  # VO_ONLY
sfx=wet(sfx,.16);mus=wet(mus,.10);V=wet(np.stack([vo,vo],1),.03)
env=np.sqrt(np.maximum(0,f_(vo**2,5,'low',1)));dk=(1-.74*np.clip(env/.08,0,1))[:,None];dk=np.minimum(dk,np.r_[dk[2400:],np.ones((2400,1))])
M=mus*.74*dk;X=sfx*.62*(.35+.65*dk);on=np.abs(vo)>.03;db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('voice %.1f | music under %.1f | fx under %.1f | music alone %.1f dB'%(db(V[on]),db(M[on]),db(X[on]),db(M[~on])))
y=np.tanh((V*1.15+M+X)*1.05);n=int(.3*SR);y[-n:]*=np.linspace(1,0,n)[:,None];wavfile.write('work/mix.wav',SR,y.astype('f4'))
