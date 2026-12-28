"""Composite frames [a,b) step -> work/f/%05d.jpg. Usage: render.py FONTDIR a b [step]"""
import sys,os,math,numpy as np,cv2
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from edl import *
SC=int(os.environ.get('SCALE','1')); W,H=W*SC,H*SC   # pixel size; layout numbers below stay in 1080x1920 units
FD=sys.argv[1]; cv2.setNumThreads(1); os.makedirs('work/f',exist_ok=True)
F=lambda n,s: ImageFont.truetype(f'{FD}/{n}.ttf',s)
RED=(238,28,37); YEL=(255,228,56); WHITE=(255,255,255); PINK=(247,14,110)
clamp=lambda x,a=0,b=1:max(a,min(b,x)); eo=lambda x:1-(1-clamp(x))**3
def back(x,s=1.7): x=clamp(x)-1; return x*x*((s+1)*x+s)+1
# ---------- sprites (premultiplied float BGRA) ----------
def spr(im):
    a=np.asarray(im.convert('RGBA')).astype('f4'); al=a[...,3:]/255
    return np.dstack([a[...,2::-1]*al,al])
def text(lines,font,size,layers,lh=1.0,skew=0,rot=0,align='center',shadow=None,pad=60):
    f=F(font,size*2); ls=[lines] if isinstance(lines,str) else lines
    ws=[f.getlength(l) for l in ls]; w=int(max(ws))+pad*4; h=int(size*2*lh*len(ls)+size*.8)+pad*4
    im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im)
    pos=[((w-ws[i])/2,pad*2+i*size*2*lh) for i in range(len(ls))]
    if shadow:
        sh=Image.new('RGBA',(w,h)); sd=ImageDraw.Draw(sh)
        for (x,y),l in zip(pos,ls): sd.text((x+shadow[0]*2,y+shadow[1]*2),l,font=f,fill=(0,0,0,shadow[3]),stroke_width=int(layers[0][0]*2),stroke_fill=(0,0,0,shadow[3]))
        a=np.asarray(sh).copy(); a[...,3]=cv2.GaussianBlur(a[...,3],(0,0),shadow[2]*2); a[...,:3]=0; im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for sw,c in layers:
        for (x,y),l in zip(pos,ls): d.text((x,y),l,font=f,fill=c,stroke_width=int(sw*2),stroke_fill=c)
    if skew: im=im.transform((w+int(h*skew),h),Image.AFFINE,(1,skew,-h*skew,0,1,0),Image.BICUBIC)
    if rot: im=im.rotate(rot,Image.BICUBIC,expand=True)
    return spr(im if SC==2 else im.resize((im.width//2,im.height//2),Image.LANCZOS))
def place(img,s,cx,cy,sc=1,rot=0,al=1):
    if al<=0 or sc<=0: return
    cx*=SC; cy*=SC; h,w=s.shape[:2]; r=math.hypot(w,h)*sc/2+2
    x0,x1=int(max(0,cx-r)),int(min(W,cx+r)); y0,y1=int(max(0,cy-r)),int(min(H,cy+r))
    if x1<=x0 or y1<=y0: return
    M=cv2.getRotationMatrix2D((w/2,h/2),rot,sc); M[0,2]+=cx-w/2-x0; M[1,2]+=cy-h/2-y0
    p=cv2.warpAffine(s,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR if sc>.6 else cv2.INTER_AREA)
    R=img[y0:y1,x0:x1]; R*=1-p[...,3:]*al; R+=p[...,:3]*al
def reveal(s,k):
    if k>=1: return s
    m=np.clip((k*1.15-np.linspace(0,1,s.shape[1]))*14,0,1).astype('f4')[None,:,None]; return s*m
@lru_cache(None)
def label(t,size=78,lh=.92): return text(t.split('|'),'wideit',size,[(9,WHITE),(0,RED)],lh=lh,shadow=(3,6,5,130))
@lru_cache(None)
def burst(size,seed=3,n=11):
    rs=np.random.RandomState(seed); c=size*SC; im=Image.new('RGBA',(2*c,2*c)); d=ImageDraw.Draw(im); P=[]
    for i in range(2*n):
        a=i*math.pi/n+rs.uniform(-.07,.07); r=c*(rs.uniform(.78,.97) if i%2==0 else rs.uniform(.46,.55)); P.append((c+r*math.cos(a),c+r*math.sin(a)*.8))
    d.polygon([(x+10*SC,y+12*SC) for x,y in P],fill=(255,255,255,255)); d.polygon(P,fill=(255,230,70,255)); return spr(im.rotate(12,Image.BICUBIC))
@lru_cache(None)
def btext(t,size=104): return text(t.split('|'),'pop',size,[(11,WHITE),(0,(240,30,44))],lh=1.0,shadow=(3,7,5,120))
@lru_cache(None)
def word(w): return text(w,'cap',54,[(4.5,(0,0,0)),(0,YEL)],shadow=(2,4,4,150),pad=14)
@lru_cache(None)
def hook():
    s=text('Bilaspur!','brush',235,[(30,WHITE),(20,RED),(0,WHITE)],skew=.14,rot=4,shadow=(0,8,14,110)); return s
@lru_cache(None)
def scratch():
    rs=np.random.RandomState(5); im=Image.new('RGBA',(1080*SC,760*SC)); d=ImageDraw.Draw(im)
    for _ in range(620):
        x,y=rs.normal(540,230),rs.normal(380,130); a=rs.choice([math.pi/2+rs.normal(0,.12),rs.normal(0,.15)]); L=rs.uniform(30,190); c=rs.choice([255,255,235,70])
        d.line([(x*SC,y*SC),((x+L*math.cos(a))*SC,(y+L*math.sin(a))*SC)],fill=(c,c,c,int(rs.uniform(60,190))),width=rs.randint(1,4)*SC)
    return spr(im)
# ---------- cloth banner ----------
BH=246
@lru_cache(None)
def banner0():
    im=Image.new('RGBA',(W+80*SC,(BH+60)*SC),PINK+(255,)); d=ImageDraw.Draw(im)
    f=F('wide',122*SC); t='AADI BAZAAR 2026'
    while f.getlength(t)>W-70*SC: f=F('wide',f.size-1)
    d.text((40*SC+W/2,66*SC),t,font=f,fill=(255,231,60),anchor='mm'); d.text((40*SC+W/2,172*SC),'BILASPUR',font=F('wide',112*SC),fill=(255,231,60),anchor='mm')
    return np.asarray(im)[...,2::-1].astype('f4')
XX,YY=np.meshgrid(np.arange(W,dtype='f4')/SC,np.arange((BH+40)*SC,dtype='f4')/SC)
def banner(img,t,k):
    b=banner0(); v=YY/BH
    dy=(5*np.sin(XX/150-t*3.1)+3.5*np.sin(XX/71+t*2.3))*(.25+v)
    dx=3*np.sin(YY/60+t*2)
    src=cv2.remap(b,(XX+40+dx)*SC,(YY+dy)*SC,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    sh=1+.085*np.sin(XX/118-t*3.1+YY/90)+.05*np.sin(XX/47+t*2.2-YY/60); src=np.clip(src*sh[...,None],0,255)
    edge=BH-8+7*np.sin(XX/150-t*3.1+1)+4*np.sin(XX/83+t*2.4); a=np.clip((edge-YY)*SC,0,1)
    src*=np.clip(.72+(edge-YY)/45,.72,1)[...,None]
    off=min(0,int(round(-(BH+50)*SC*(1-k)))); h=(BH+40)*SC+off
    if h<=0: return
    sha=np.clip(1-(YY-edge)/26,0,1)*(YY>=edge)*.32
    R=img[:h]; A=a[-off:][...,None]; R*=1-sha[-off:][...,None]; R[:]=R*(1-A)+src[-off:]*A
# ---------- footage ----------
@lru_cache(20)
def raw(id,i): 
    n=by[id]['n']+13; return cv2.imread(f"work/seg{SC}/{id}/{max(0,min(n,i)):04d}.jpg")
def zoom_of(s,i):
    k=clamp(i/s['n'],0,1.15); z=s['z'][0]+(s['z'][1]-s['z'][0])*k
    if 'punch' in s and i>=s['punch'][0]:
        p=i-s['punch'][0]; z0=s['z'][0]+(s['z'][1]-s['z'][0])*s['punch'][0]/s['n']; z=z0+(s['punch'][1]-z0)*eo((p+1)/5)+.0003*p
    return z
def mat(s,i,ez=1,rot=0):
    z=zoom_of(s,i); fx,fy=s['f'][0]*W,s['f'][1]*H; M=np.array([[z,0,fx*(1-z)],[0,z,fy*(1-z)]],'f4')
    if ez!=1 or rot:
        R=np.vstack([cv2.getRotationMatrix2D((W/2,H/2),rot,ez),[0,0,1]]); M=(R@np.vstack([M,[0,0,1]]))[:2]
    return M
def foot(s,i,ez=1,rot=0): return cv2.warpAffine(raw(s['id'],i),mat(s,i,ez,rot),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def whip(s,i,amt,sgn):
    im=cv2.resize(foot(s,i),(W//2,H//2)).astype('f4'); acc=0; n=11
    for j in range(n):
        q=(j/(n-1)-.3)*amt; M=cv2.getRotationMatrix2D((W*.15,H*.3),sgn*5*q,1+.16*q); M[0,2]+=sgn*34*SC*q
        acc=acc+cv2.warpAffine(im,M,(W//2,H//2),borderMode=cv2.BORDER_REFLECT)
    return cv2.resize(acc/n,(W,H))
def base(n):
    k=max(j for j,s in enumerate(SEG) if s['t0']<=n); s=SEG[k]; i=n-s['t0']; P=SEG[k-1] if k else None; nx=SEG[k+1] if k+1<len(SEG) else None
    if nx and nx['tr']=='whip' and s['n']-i<=3: return whip(s,i,[1,.6,.3][s['n']-i-1],1)
    tr=s['tr']
    if tr=='whip' and i<4: return whip(s,i,[1,.65,.35,.14][i],-1)
    if tr=='zoom' and i<6:
        u=(i+1)/7; a=foot(P,P['n']+i,1+.5*u*u).astype('f4'); b=foot(s,i,1+.35*(1-eo(u))).astype('f4'); w=u*u*(3-2*u)
        return np.minimum(a*(1-w)+b*w+70*math.sin(math.pi*u),255)
    if tr=='box' and i<13:
        A=foot(P,P['n']+i).astype('f4'); st=[.2,.2,.24,.40,.42,.60,.62,.80,.82,.93,.95,.99,1][i]; b=foot(s,i)
        w,h=int(W*st),int(H*st); x,y=(W-w)//2,int((H-h)*.52); A[y:y+h,x:x+w]=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA); return A
    if tr=='cutout' and i<14:
        b=foot(s,i).astype('f4'); m=cv2.imread(f"work/seg{SC}/{s['id']}/m{i:04d}.png",0).astype('f4')/255; m=cv2.warpAffine(m,mat(s,i),(W,H))
        A=foot(P,P['n']+i).astype('f4'); wx=(clamp((i-2)/9)**1.2)*(W+260*SC)-60*SC
        ax=np.arange(W,dtype='f4'); wipe=np.clip((wx-ax)/(6*SC),0,1)[None,:,None] if i>=2 else np.zeros((1,W,1),'f4')
        bg=A*(1-wipe)+b*wipe
        if 2<=i<12:
            bar=(np.clip(1-abs(ax-wx-18*SC)/(46*SC),0,1)**.55)[None,:,None]; vf=np.clip(1.25-np.arange(H)/H*.55,0,1)[:,None,None]; bg=bg+(255-bg)*bar*vf*.96
        ez=1+.10*(1-eo((i+1)/5)); fade=1-clamp((i-10)/4); ent=clamp((i+1)/3)
        if ez>1.002:
            cx,cy=W*.5,H*.62; Z=np.array([[ez,0,cx*(1-ez)],[0,ez,cy*(1-ez)]],'f4'); b2=cv2.warpAffine(b,Z,(W,H)); m=cv2.warpAffine(m,Z,(W,H))
        else: b2=b
        if i<3: q=[9,5,2][i]*SC; m=cv2.GaussianBlur(m,(0,0),q); b2=cv2.GaussianBlur(b2,(0,0),q)
        sm=cv2.resize(m,(W//2//SC,H//2//SC)); ol=cv2.GaussianBlur(cv2.dilate(sm,cv2.getStructuringElement(2,(19,19))),(0,0),1.3); gl=cv2.GaussianBlur(ol,(0,0),12)
        ol,gl=[cv2.resize(v,(W,H))[...,None]*fade*ent for v in(ol,gl)]
        bg=bg+(255-bg)*np.maximum(np.clip(ol,0,1),gl*.45); m=(m*ent)[...,None]; return bg*(1-m)+b2*m
    return foot(s,i).astype('f4')
# ---------- timed overlays ----------
def cue(fn,rows,end): return dict(y=730 if fn in (C,A_) else 338,rows=[[(w,fn(t)) for w,t in r] for r in rows],t0=fn(rows[0][0][1]),t1=fn(end))
pass
I=lambda x:g('intro',x); D=lambda x:g('date',x); C=lambda x:g('culture',x); A_=lambda x:g('cta',x)
CUES=[
 cue(I,[[('Ab',1.62),('aap',1.80),('man',1.94),('ke',2.08)],[('shopping',2.2),('hohi',2.56)]],2.78),
 cue(I,[[('bilkul',2.8),('desi',3.16),('andaaz',3.5),('ma,',3.84)]],3.98),
 cue(I,[[('kaabar',4.0),('ki',4.32),('aap',4.48),('ke',4.66)],[('shahar',4.82),('ma',5.08)]],5.22),
 cue(I,[[('lag',5.24),('chuke',5.44),('he',5.74)]],7.2),
 cue(D,[[('Au',2.32),('sangwari',2.48),('man,',2.9)],[('e',3.18),('bazaar',3.34),('lagi',3.7)]],4.0),
 cue(vo,[[('Ihan',.15),('aap',.35),('man',.52),('la',.70)],[('ek',.86),('hi',1.0),('jagah',1.12),('ma',1.36)]],1.48),
 cue(vo,[[('dekhe',1.5),('bar',1.74),('mil',1.9),('jahi',2.08)]],2.28),
 cue(vo,[[('desh',2.32),('bhar',2.58),('ke',2.76)],[('janjati',2.96),('karigar',3.5),('ke',3.96)]],4.12),
 cue(vo,[[('shandar',4.14)]],5.6), cue(vo,[[('khubsurat',5.7)]],6.85),
 cue(vo,[[('au',9.12),('Bharat',9.32),('ke',9.78)]],11.2),
 cue(C,[[('Ta',.48),('sangwari',.62),('man,',1.02)],[('sirf',1.28),('shopping',1.42),('nahi',1.88)]],2.15),
 cue(C,[[('balki',2.18),('Bharat',2.58),('ke',2.96)],[('sanskriti',3.14),('au',3.78),('kala',4.0),('la',4.28)]],4.5),
 cue(C,[[('kareeb',4.52),('se',4.82),('jaane',4.96),('ke',5.26)],[('mauka',5.42),('he!',5.76)]],6.0),
 cue(A_,[[('Ta',.72),('apan',.86),('dost',1.1),('au',1.38)],[('family',1.52),('man',1.86),('sang',2.08)]],2.36),
 cue(A_,[[('aaj',2.4),('aawa',2.64)]],3.2),
]
end=lambda id:(by[id]['t0']+by[id]['n'])/FPS
CAPTIONS=False   # word-by-word captions, off at the client's request
LOC0=A_(3.0)
LAB=[ # text, start, end, x, y, curve start/ctrl/end
 ('Andhra|Pradesh',end('v1')+.08,end('st1')-.05,540,1290,None),('Madhya|Pradesh',end('st1')+.08,end('st2')-.05,360,1290,None),('Assam',end('st2')+.08,end('st3')-.05,540,1300,None),
 ('Handicrafts',vo(4.70),end('craft'),400,600,((560,660),(590,860),(425,985))),
 ('Handloom',vo(6.05),end('loom'),390,560,((250,625),(150,860),(330,1080))),
 ('Ethnic|Wear',vo(7.0),end('wear'),290,600,((200,705),(150,1010),(415,1120))),
 ('Organic|Products',vo(8.2),end('organic'),330,600,((470,700),(560,860),(425,985))),
]
BUR=[('Desi|Andaaz!',I(3.16),I(4.05),560,560,104),('26 Dec 2026 se|4 Jan 2027 tak',D(4.0),end('date'),540,490,80),('Aadi Bazaar|2026!',I(6.2),end('intro'),540,545,104),('Anokhi|Kalakriti!',vo(10.0),end('art2'),640,575,92)]
def curve(img,c,k,al):
    p=[np.array(q,'f4') for q in c]; n=max(2,int(28*k)); pts=[(1-u)**2*p[0]+2*u*(1-u)*p[1]+u*u*p[2] for u in np.linspace(0,1,29)[:n+1]]
    m=np.zeros((H,W),'u1'); pts=np.array(pts)*SC; q=(pts*8).astype('i4')
    for j in range(len(q)-1): cv2.line(m,tuple(map(int,q[j])),tuple(map(int,q[j+1])),255,int(4+7*(1-j/28))*SC,cv2.LINE_AA,3)
    if k>=1: cv2.circle(m,tuple(map(int,q[-1])),11*8*SC,255,-1,cv2.LINE_AA,3)
    x0,y0=pts.min(0).astype(int)-24*SC; x1,y1=pts.max(0).astype(int)+24*SC; x0,y0=max(0,x0),max(0,y0)
    a=m[y0:y1,x0:x1].astype('f4')/255; s=cv2.GaussianBlur(a,(0,0),5*SC)[...,None]*.4*al; R=img[y0:y1,x0:x1]; R*=1-s; a=a[...,None]*al; R[:]=R*(1-a)+255*a
@lru_cache(None)
def foot_text():
    return text('26 Dec 2026 – 4 Jan 2027 • 10 AM – 10 PM','wideit',37,[(4,(20,10,0)),(0,(255,205,20))],shadow=(2,4,4,150)),text('E. Raghvendra Rao Hall, Near Company Garden, Bilaspur','info',33,[(3.5,(0,0,0)),(0,WHITE)],shadow=(1,3,4,150))
@lru_cache(None)
def pin():
    im=Image.new('RGBA',(360,440)); d=ImageDraw.Draw(im)
    for g,c in ((16,WHITE),(0,RED)):
        d.ellipse((80-g,60-g,280+g,260+g),fill=c); d.polygon([(92-g,205+g/2),(268+g,205+g/2),(180,380+g*1.6)],fill=c)
    d.ellipse((140,120,220,200),fill=WHITE); return spr(im if SC==2 else im.resize((180,220),Image.LANCZOS))
@lru_cache(None)
def locs(): return [text(x,'wideit',74,[(9,WHITE),(0,RED)],shadow=(3,6,5,130)) for x in('Raghvendra Bhawan','Company Garden ke paas','Bilaspur')]
@lru_cache(None)
def pot():
    im=cv2.imread(f'work/pot{SC}.png',-1).astype('f4'); al=im[...,3:]/255; return np.dstack([im[...,:3]*al,al])
def frame(n):
    t=n/FPS; img=np.clip(base(n),0,255).astype('f4'); B=by['h1']['t0']/FPS
    if n<by['h1']['t0']:
        k=clamp(n/6); sc=(5.2*(1-k)**2.4+.90) if n<6 else .90-.05*clamp((n-6)/30); al=1 if n<by['h1']['t0']-2 else .5
        place(img,scratch(),540,420,1+.8*(1-k),(n//3)%2*180,.75*al*clamp((n+2)/5)); place(img,hook(),540,420,sc,0,al)
    if os.path.exists(f'work/pot{SC}.png'):
        q=n-POT0; L=30
        if 0<=q<L+9:
            if q<L:
                u=clamp(q/12); w=max(0,q-12); x=-170+480*u; y=1270-330*math.sin(u*math.pi)-(70*abs(math.sin(w/8*math.pi))*math.exp(-w/10)); sc,ro=1,-25+25*u
            else: v=(q-L+1)/10; x,y=310+540*v,1270-90*v+70*math.sin(v*math.pi); sc,ro=1-.93*v,-200*v
            place(img,pot(),x,y,sc,ro)
    for tx,a,b,x,y,sz in BUR:
        if a<=t<b:
            f=(t-a)*FPS; s=back((f+1)/7,2.6); r=2.0*math.sin(t*5); w=btext(tx,sz); e=clamp((99 if b>90 else (b-t)*FPS)/2+.5)
            place(img,burst(430,3),x+60,y+5,(.8 if '26' in tx else .72 if 'Kala' in tx else 1)*s*(1+.02*math.sin(t*7)),r*1.6-(1-min(s,1))*60,e); place(img,w,x,y,back((f-1)/6,2.2) if f>1 else 0,-3,e)
    for tx,a,b,x,y,c in LAB:
        if a<=t<b:
            f=(t-a)*FPS; e=clamp((b-t)*FPS/2+.3)
            if c: curve(img,c,eo(f/8),e); place(img,reveal(label(tx),clamp((f+2)/11)),x,y,1,0,e)
            else: place(img,label(tx,84),x,y,back((f+1)/6,2.4),-3,e)
    if t>=LOC0:   # location card, one line per spoken phrase
        f=(t-LOC0)*FPS; place(img,pin(),104,1322-26*abs(math.sin(min(f,14)/14*math.pi)),.72*back((f+1)/6,2.4))
        for s,w,y in zip(locs(),(3.32,4.38,5.22),(1335,1405,1475)):
            u=(t-A_(w))*FPS
            if u>-1: place(img,s,585,y,min(1,850/(s.shape[1]/SC-120))*back((u+2)/6,2),-2)
    for c in CUES if CAPTIONS else ():
        if c['t0']-.03<=t<c['t1']+.02:
            nl=len(c['rows']); 
            for r,row in enumerate(c['rows']):
                sp=[word(w) for w,_ in row]; gap=15; ws=[s.shape[1]/SC-28 for s in sp]; x=540-(sum(ws)+gap*(len(ws)-1))/2; y=c['y']+r*62
                for (w,tw),s,wd in zip(row,sp,ws):
                    u=clamp(((t-tw)*FPS+1.5)/4); place(img,s,round(x+wd/2),y+8*(1-u),1,0,u); x+=wd+gap
    if t>=B:
        k=(t-B)*FPS; u=clamp((k-3)/8); a,b=foot_text(); place(img,a,540,1590+30*(1-eo(u)),1,0,u); place(img,b,540,1652+30*(1-eo(clamp((k-6)/8))),1,0,clamp((k-6)/8)); banner(img,t,back((k+1)/14,1.1))
    return np.clip(img,0,255).astype('u1')
if __name__=='__main__':
    a,b=int(sys.argv[2]),min(int(sys.argv[3]),N); st=int(sys.argv[4]) if len(sys.argv)>4 else 1
    if len(sys.argv)>5:   # encode a contiguous range straight to a video chunk
        import subprocess
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','2','-preset','fast','-crf','19','-maxrate','36M','-bufsize','72M','-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',sys.argv[5]],stdin=subprocess.PIPE)
        for n in range(a,b): p.stdin.write(frame(n).tobytes())
        p.stdin.close(); sys.exit(p.wait())
    for n in range(a,b,st): cv2.imwrite(f'work/f/{n:05d}.jpg',frame(n),[1,96])
