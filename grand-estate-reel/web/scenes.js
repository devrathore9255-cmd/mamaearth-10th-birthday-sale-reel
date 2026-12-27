function build(S){const {A,B,C,D1,D2,E1,E2,M1,M2,M3,F,G,H,END}=S,end=s=>s.t+s.dur;
const ring='<svg width=110 height=110 viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="7"><circle cx=38 cy=62 r=25 /><circle cx=64 cy=62 r=25 /><path d="M30 34l8-14 8 14z" fill="#fff" stroke-width="3"/></svg>',
 party='<svg width=110 height=110 viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 90l22-54 32 32z"/><path d="M52 34c2-12 10-14 8-24M66 48c12-2 14-10 24-8M62 38l16-16"/><circle cx=88 cy=16 r=3 /><circle cx=40 cy=14 r=3 /><circle cx=90 cy=62 r=3 /></svg>',
 brief='<svg width=110 height=110 viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"><rect x=10 y=32 width=80 height=52 rx=9 /><path d="M36 32V20h28v12M10 54h80M50 49v11"/></svg>';
// ---- A: Bilaspur mein agar aap kisi GRAND celebration ke liye perfect destination dhoondh rahe hain
{const e1=1.43,h=head('A',.5,A,.6);
 gold('BILASPUR',{x:540,y:560,w:960,h:470,t:.12,end:e1,st:.045});dash({x:540,y:560,w:1010,h:500,t:.42,end:e1});
 word('mein',{x:905,y:880,size:84,t:.70,end:e1,in:'R'});word('agar aap',{x:200,y:262,size:62,cls:'s',t:.86,end:e1});word('kisi',{x:880,y:262,size:62,cls:'s',t:1.22,end:e1});
 const e2=2.80;gold('GRAND',{x:540,y:520,w:900,h:520,t:1.50,end:e2,st:.04});
 arc('M 130 1010 C 220 1420, 800 1460, 960 960',[['celebration',1.78]],{size:142,end:e2,from:-700});word('ke liye',{x:880,y:830,size:66,cls:'s',t:2.42,end:e2});
 const e3=end(A);word('perfect',{x:360,y:440,size:176,t:2.86,end:e3,in:'L'});word('destination',{x:560,y:590,size:186,t:3.32,end:e3,in:'R',color:'#ffb31a'});
 ribbon('M -40 1560 C 260 1240, 760 1640, 1120 1080',{t:3.66,end:e3,stay:1,w:22,d:.5});arc('M 60 1440 C 300 1190, 740 1560, 1060 1030',[['dhoondh ',3.72],['rahe ',3.92],['hain',4.04]],{size:104,end:e3,start:40,from:-500});}
// ---- B: then your perfect destination is THE GRAND ESTATE
{const o=B.t-.92,e1=o+2.62,h=head('B',o+1.2,B,1);
 word('then your',{x:330,y:880,size:58,cls:'s',t:o+1.02,end:e1});word('perfect',{x:660,y:985,size:128,t:o+1.52,end:e1,in:'R'});
 arc('M 300 1330 A 190 190 0 0 1 680 1330',[['destination',o+1.98,1]],{size:92,end:e1,track:h,from:-300});
 word('is',{x:690,y:1420,size:70,cls:'s',t:o+2.34,end:e1});
 const e2=end(B);word('THE',{x:540,y:225,size:96,t:o+2.80,end:e2});gold('GRAND',{x:540,y:480,w:900,h:400,t:o+2.98,end:e2,st:.04});gold('ESTATE',{x:540,y:905,w:960,h:400,t:o+3.36,end:e2,st:.04});
 ribbon('M 1120 1180 C 700 1010, 300 1330, -60 1130',{t:o+3.62,end:e2,stay:1,w:26,d:.45,layer:'back'});}
// ---- C: chahe baat ho dream wedding ki, grand celebration ki, ya corporate event ki | yahan har CELEBRATION ke liye milega aapko
{const o=C.t-1.22,out=o+5.36,h=head('C',o+2,C,.35);
 const cards=[[ring,'Dream<br>Wedding',2.0],[party,'Grand<br>Celebration',2.88],[brief,'Corporate<br>Event',4.42]];
 cards.forEach(([ic,tx,w],i)=>{const c=mk('back');c.innerHTML=`<div class=card>${ic}${tx}</div>`;const q=c.firstChild,X=48+i*336,a=C.t+.10+i*.07;snd('swish',a,.6,i*.4-.4);snd('click',o+w-.02,1);snd('pop',o+w,.9,i*.4-.4);
  reg(c,a,out+.3,t=>{const k=bk((t-a)/.45),f=eo((t-o-w)/.22),press=Math.max(0,1-Math.abs(t-(o+w))/.09)*.07,x=eio((t-out-i*.03)/.28);c.style.transform=`translate(${X}px,${lerp(-420,360,k)-x*900}px)`;q.style.transform=`scale(${lerp(.93,1.03,f)-press})`;q.style.filter=f<.98?`blur(${lerp(9,0,f)}px) brightness(${lerp(.8,1,f)})`:'';q.style.boxShadow=f>.5?'inset 0 0 0 4px rgba(255,245,210,.9),0 0 60px rgba(255,170,20,.65)':''})});
 const cu=mk('front');cu.innerHTML='<svg width=74 height=74 viewBox="0 0 24 24" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))"><path d="M4 2l15 11.5-7 .8 4 7-2.8 1.5-3.8-7L4 20z" fill="#fff" stroke="#111" stroke-width="1.2"/></svg>';
 const P=[[C.t+.1,1100,1000],[o+1.98,250,640],[o+2.86,590,650],[o+4.40,925,640],[out,1130,900]];
 reg(cu,C.t+.1,out+.2,t=>{let i=0;while(i<P.length-2&&t>=P[i+1][0])i++;const a=P[i],b=P[i+1],k=eio((t-(b[0]-.42))/.42),pr=P.slice(1,4).some(p=>Math.abs(t-p[0])<.07);cu.style.transform=`translate(${lerp(a[1],b[1],k)}px,${lerp(a[2],b[2],k)-Math.sin(k*Math.PI)*50}px) scale(${pr?.8:1})`});
 word('chahe baat ho',{x:300,y:268,size:64,cls:'s',t:o+1.32,end:out});word('ya',{x:925,y:268,size:64,cls:'s',t:o+4.22,end:out});
 const e2=end(C);word('yahan',{x:215,y:290,size:74,cls:'s',t:o+5.40,end:e2});word('har',{x:850,y:290,size:74,cls:'s',t:o+5.70,end:e2});
 gold('CELEBRATION',{x:540,y:560,w:970,h:440,t:o+5.90,end:e2,st:.028});word('ke liye',{x:880,y:850,size:78,t:o+6.46,end:e2,in:'R'});
 arc('M 70 1180 C 200 1520, 820 1560, 1010 1120',[['milega ',o+6.70],['aapko',o+7.04,1]],{size:138,end:e2,from:-600});}
// ---- D: beautiful open lawn, elegant indoor space
{const o=14.29-1.57,e=end(D1);word('beautiful',{x:420,y:930,size:150,t:o+1.62,end:e,in:'L'});gold('OPEN LAWN',{layer:'front',x:540,y:1200,w:960,h:380,t:o+2.08,end:e,st:.03});
 const e2=end(D2);word('elegant',{x:300,y:520,size:110,t:o+2.70,end:e2,in:'L',cls:'w'});gold('INDOOR',{x:540,y:760,w:960,h:400,t:o+3.10,end:e2,st:.035});gold('SPACE',{x:540,y:1180,w:960,h:400,t:o+3.54,end:e2,st:.035});}
// ---- E: aur premium accommodation
{const e=end(E1),e2=end(E2);word('aur',{x:150,y:440,size:84,cls:'s',t:17.0,end:e});gold('PREMIUM',{layer:'front',x:540,y:640,w:960,h:380,t:17.18,end:e,st:.03});
 word('accommodation',{x:540,y:620,size:150,t:17.72,end:e2,in:'L'});ribbon('M -40 800 C 300 700, 760 860, 1120 700',{t:17.86,end:e2,stay:1,w:24,d:.4});}
// ---- F: to apne next BIG occasion ko banaiye EXTRAORDINARY at The Grand Estate
{const o=F.t-1.33,e1=o+2.90;word('to apne',{x:330,y:385,size:60,cls:'s',t:o+1.40,end:e1});word('next',{x:330,y:490,size:150,t:o+1.88,end:e1,in:'L'});gold('BIG',{x:690,y:480,w:360,h:310,t:o+2.16,end:e1,st:.04});
 word('occasion',{x:540,y:712,size:165,t:o+2.40,end:e1,in:'R'});
 const e2=o+4.56;word('ko',{x:190,y:250,size:70,cls:'s',t:o+2.92,end:e2});word('banaiye',{x:830,y:250,size:70,cls:'s',t:o+3.06,end:e2});
 gold('EXTRA',{x:540,y:480,w:900,h:330,t:o+3.42,end:e2,st:.04,mode:'alt'});gold('ORDINARY',{x:540,y:840,w:980,h:330,t:o+3.70,end:e2,st:.035,mode:'alt',sfx:'slam'});
 const e3=end(F);word('at',{x:190,y:500,size:110,t:o+4.58,end:e3});snd('shimmer',o+4.8,1);
 ribbon('M 20 650 C 260 540, 860 640, 1056 800 C 1110 960, 960 1050, 690 990 C 300 905, -30 830, 26 650',{t:o+4.66,end:e3,stay:1,w:20,d:.7,layer:'back'});}
// ---- G: The Grand Estate, jahan celebration banta hai GRAND
{const o=G.t-.62,e1=o+2.1,h=head('G',o+1,G,1);arc('M 330 1200 A 215 215 0 0 1 790 1200',[['The ',o+.72],['Grand ',o+.86,1],['Estate',o+1.30,1]],{size:92,end:e1,track:h,from:-300});
 word('jahan',{x:830,y:960,size:78,cls:'s',t:o+1.84,end:o+2.66});word('celebration',{x:540,y:1420,size:200,t:o+2.10,end:o+3.32,in:'L'});word('banta hai',{x:760,y:1560,size:104,t:o+2.68,end:o+3.32,in:'R'});
 const e=end(G);gold('GRAND',{x:540,y:640,w:1000,h:760,t:o+3.32,end:e,st:.05,g:1.4});dash({x:540,y:640,w:1040,h:800,t:o+3.62,end:e});confetti({t:o+3.40,end:e,y:1500,n:170});snd('sparkle',o+3.5,1);}
// ---- H + end card
{const E=$('end'),t0=END.t;E.innerHTML=`<img src="../work/H/b0029.jpg" style="filter:blur(26px) brightness(.20) saturate(1.2);transform:scale(1.15)"><div style="width:1080px;height:1920px;background:radial-gradient(circle at 50% 44%,rgba(255,170,40,.20),transparent 46%)"></div>
 <div id=lg style="top:620px;width:1080px;text-align:center;font-family:Cas;color:#fff"><div style="font-size:74px;letter-spacing:.42em;padding-left:.42em">THE</div><div id=lt style="font-size:300px;line-height:.92;font-weight:600;background:linear-gradient(100deg,#e9a52a 0%,#ffe9a8 40%,#fff 50%,#ffe9a8 60%,#e9a52a 100%);background-size:300% 100%;-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 0 26px rgba(255,176,40,.55))">GRAND<br>ESTATE</div></div>
 <div id=l1 style="top:1300px;width:1080px;text-align:center;font:600 50px IT;letter-spacing:.5em;padding-left:.5em;color:#fff">BILASPUR</div><div id=l2 style="top:1405px;width:1080px;text-align:center;font:500 46px IT;letter-spacing:-.02em;color:#fff">Jahan celebration banta hai <span style="color:#ffb31a;font-weight:800">GRAND</span></div>`;
 snd('boom',t0,1);snd('shimmer',t0+.25,1);snd('tick',t0+.7,.8);snd('tick',t0+1.0,.8);
 reg($('lg'),t0,99,t=>{const k=eo((t-t0)/.7);$('lg').style.transform=`scale(${lerp(2.1,1,k)*(1+.012*(t-t0))})`;$('lg').style.filter=k<.98?`blur(${(1-k)*30}px) brightness(${1+(1-k)*.5})`:'';$('lt').style.backgroundPosition=`${lerp(130,-40,cl((t-t0-.3)/1.3))}% 0`});
 for(const[i,d]of[['l1',.7],['l2',1.0]])reg($(i),t0+d,99,t=>{const k=eo((t-t0-d)/.35);$(i).style.opacity=k;$(i).style.transform=`translateY(${(1-k)*40}px)`;$(i).style.filter=k<.95?`blur(${(1-k)*12}px)`:''})}
// ---- camera [t, zoom, x, y, rot, move time]
const b=B.t-.92,c=C.t-1.22,f=F.t-1.33,g=G.t-.62;
CAM=[[0,1.0,540,960,0],[1.5,1.0,540,900,0,.3],[2.86,1.08,540,860,0,.34],[4.4,1.03,540,960,-1.2,.5],
 [B.t,1.42,500,1290,0],[b+2.86,1.0,540,960,0,.36],
 [C.t,1.0,540,960,0],[c+5.4,1.0,540,960,0,.3],[c+6.7,1.02,540,940,.6,.35],
 [D1.t,1.0,540,960,0],[D2.t,1.12,560,1000,0],[D2.t+.75,1.0,540,960,0,.35],[E1.t,1.02,540,900,-.8],[E2.t,1.0,540,960,.5],
 [M1.t,1.02,540,960,0],[M2.t,1.08,540,960,0],[M3.t,1.03,540,960,0],
 [F.t,1.30,540,980,0],[f+2.95,1.0,540,960,0,.36],[f+4.7,1.05,540,900,-1,.4],
 [G.t,1.32,560,1240,0],[g+2.1,1.12,540,1200,0,.3],[g+3.34,1.0,540,960,0,.3],[H.t,1.05,540,960,0]];
CAM.forEach(k=>k[5]=k[5]||0);
TRN=[[B.t,'flash'],[C.t,'whipL'],[D1.t,'flash'],[D2.t,'zoom'],[E1.t,'whipR'],[E2.t,'zoom'],[M1.t,'whipL'],[M2.t,'zoom'],[M3.t,'whipL'],[F.t,'flash'],[G.t,'whipR'],[H.t,'zoom']];
for(const[t,y]of TRN)snd(y=='flash'?'flash':y=='zoom'?'zoom':'whip',t,1,y=='whipL'?-.3:y=='whipR'?.3:0);
for(const t of[2.8,b+2.8,f+2.9,f+4.6,g+3.3])snd('zoom',t,.7);snd('riser',G.t+2.65,1);snd('riser',D1.t-.05,.7);}
boot();
