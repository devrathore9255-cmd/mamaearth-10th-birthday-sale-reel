import {cv,rng,rr,PI,TAU,lerp} from './lib.js';
const BL='#0a93e0',GR='#4fae2f',MR='#4a1a2e';
export async function loadFonts(){const F=[['Logo','Fredoka',"600"],['Lab','JosefinSans','600'],['LabB','JosefinSans','700'],['It','Lora-Italic','500'],['Ral','Raleway','900'],['RalB','Raleway','800'],['RalI','Raleway-Italic','900'],['Slab','Caprasimo-Regular','400'],['Chg','Chango-Regular','400'],['Bow','BowlbyOneSC-Regular','400'],['Bal','Baloo2','800'],['Dos','Dosis','800'],['Nun','Nunito','900'],['Gord','Gorditas-Bold','700']];
 for(const [n,f,w] of F){const ff=new FontFace(n,`url(fonts/${f}.ttf)`,{weight:/^(Fredoka|JosefinSans|Raleway|Baloo2|Dosis|Nunito|Raleway-Italic|Lora-Italic)$/.test(f)?'100 900':'400'});await ff.load();document.fonts.add(ff)}}
export function logo(x,cx,y,w,o={}){x.save();x.textBaseline='alphabetic';x.textAlign='left';const f=s=>`700 ${s}px Dos`;x.font=f(100);x.letterSpacing='0px';const W=x.measureText('mamaearth').width,s=100*w/W;x.font=f(s);const a=x.measureText('mama').width;x.lineJoin='round';x.lineWidth=s*.035;let X=cx-w/2;
 if(o.outline){x.strokeStyle=o.outline;x.lineWidth=s*.22;x.strokeText('mamaearth',X,y);x.lineWidth=s*.035}
 x.fillStyle=x.strokeStyle=o.a||BL;x.fillText('mama',X,y);x.strokeText('mama',X,y);x.fillStyle=x.strokeStyle=o.b||GR;x.fillText('earth',X+a,y);x.strokeText('earth',X+a,y);x.font=`600 ${s*.2}px Lab`;x.fillText('®',X+w*1.005,y-s*.55);x.restore();return s}
const gold=(x,x0,x1)=>{const g=x.createLinearGradient(x0,0,x1,0);[[0,'#a8743a'],[.22,'#f7dfae'],[.42,'#5a3a1c'],[.65,'#fdf0cf'],[.85,'#a8743a'],[1,'#e9c98c']].forEach(a=>g.addColorStop(...a));return g};
const tx=(x,s,cx,y,font,c,ls=0)=>{x.save();x.textAlign='center';x.textBaseline='alphabetic';x.font=font;x.letterSpacing=ls+'px';x.fillStyle=c;x.fillText(s,cx,y);x.restore()};
function rosemary(x,cx,by,s,R){ // sprig cluster with purple flowers + methi powder, base at by
 const leaf=(X,Y,a,l,c)=>{x.save();x.translate(X,Y);x.rotate(a);const g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,'#2f4a1e');g.addColorStop(1,c);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-l*.11,l,0);x.quadraticCurveTo(l*.5,l*.09,0,0);x.fill();x.restore()};
 const stem=(x0,y0,x1,y1)=>{x.strokeStyle='#5b5a2c';x.lineWidth=s*.012;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();const a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<26;i++){const u=i/26,X=lerp(x0,x1,u),Y=lerp(y0,y1,u);leaf(X,Y,a+(i%2?1:-1)*(.45+R()*.6),s*(.13+R()*.09)*(1-u*.35),['#6d9440','#88ab4f','#4f7a33'][i%3])}};
 const fl=(X,Y,r)=>{const a0=R()*6;for(let k=0;k<5;k++){const a=a0+k*TAU/5;x.save();x.translate(X,Y);x.rotate(a);const g=x.createLinearGradient(0,0,r,0);g.addColorStop(0,'#5d2fa0');g.addColorStop(1,['#b38cf0','#9a6be6','#c9a9f8'][k%3]);x.fillStyle=g;x.beginPath();x.ellipse(r*.55,0,r*.55,r*.24,0,0,TAU);x.fill();x.restore()}x.fillStyle='#f3e6ff';x.beginPath();x.arc(X,Y,r*.13,0,TAU);x.fill()};
 stem(cx-s*.1,by,cx-s*.62,by-s*.32);stem(cx-s*.05,by,cx-s*.38,by-s*.5);stem(cx+s*.05,by,cx+s*.12,by-s*.72);stem(cx,by,cx+s*.3,by-s*.5);stem(cx-s*.2,by,cx-s*.75,by-s*.08);
 for(let i=0;i<34;i++){const u=R();fl(cx-s*.45+u*s*.5+(R()-.5)*s*.12,by-s*.08-u*s*.42-(R())*s*.12,s*(.055+R()*.035))}
 for(let i=0;i<14;i++)fl(cx+s*(.06+R()*.2),by-s*(.45+R()*.27),s*(.055+R()*.03));
 // methi powder heap
 x.save();x.beginPath();x.moveTo(cx+s*.02,by);x.quadraticCurveTo(cx+s*.25,by-s*.12,cx+s*.4,by-s*.24);x.quadraticCurveTo(cx+s*.48,by-s*.29,cx+s*.56,by-s*.22);x.quadraticCurveTo(cx+s*.72,by-s*.08,cx+s*.86,by);x.closePath();x.fillStyle='#eaa61c';x.fill();x.clip();for(let i=0;i<900;i++){x.fillStyle=['#ffd35a','#f2b32a','#c97f0e','#ffe28a','#a8650a'][R()*5|0];x.beginPath();x.arc(cx+R()*s*.88,by-R()*s*.3,s*(.004+R()*.008),0,TAU);x.fill()}x.restore()}
function rice(x,cx,by,s,R){ // rice stalks + golden drop
 const stalk=(x0,y0,x1,y1,n)=>{const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle='#c98a3a';x.lineWidth=s*.012;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();for(let i=0;i<n;i++){const u=i/n,X=lerp(x0,x1,u),Y=lerp(y0,y1,u),b=a+(i%2?1:-1)*.28,l=s*.17;x.save();x.translate(X,Y);x.rotate(b);const g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,'#c47a24');g.addColorStop(.5,'#f0b45c');g.addColorStop(1,'#fbd999');x.fillStyle=g;x.beginPath();x.ellipse(l*.5,0,l*.5,l*.13,0,0,TAU);x.fill();x.strokeStyle='#d99a48';x.lineWidth=s*.004;x.beginPath();x.moveTo(l,0);x.lineTo(l*1.7,-l*.1);x.stroke();x.restore()}};
 stalk(cx+s*.1,by-s*.18,cx-s*.75,by-s*.42,14);stalk(cx+s*.12,by-s*.3,cx-s*.35,by-s*.72,11);stalk(cx+s*.05,by-s*.08,cx-s*.35,by-s*.14,8);
 const X=cx+s*.3,Y=by-s*.26,r=s*.25,g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.05,X,Y,r);g.addColorStop(0,'#fffbe6');g.addColorStop(.35,'#ffdf8f');g.addColorStop(.8,'#f5ac3d');g.addColorStop(1,'#e08d22');x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(X-r*.4,Y-r*.5,r*.24,r*.13,-.6,0,TAU);x.fill();tx(x,'B3+',X,Y+r*.22,`600 ${r*.62}px Lab`,'#a8501c')}
const specks=(x,w,y0,y1,n,R,cs)=>{for(let i=0;i<n;i++){x.save();x.translate(R()*w,lerp(y0,y1,R()));x.rotate(R()*TAU);x.fillStyle=cs[i%cs.length];x.globalAlpha=.75;const l=14+R()*26;x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*.22,l,0);x.quadraticCurveTo(0,l*.22,-l,0);x.fill();x.restore()}};
function icons(x,cx,y,s,kind){const D='#5a1c28';const it=(X,l,f)=>{x.save();x.translate(X,y);f();x.restore();l.forEach((a,i)=>tx(x,a,X,y+s*.95+i*s*.33,`700 ${s*.215}px Lab`,D))};
 const lf=(c)=>{x.strokeStyle=c;x.lineWidth=s*.05;x.beginPath();x.moveTo(-s*.25,s*.25);x.quadraticCurveTo(-s*.25,-s*.2,s*.25,-s*.25);x.quadraticCurveTo(s*.25,s*.2,-s*.12,s*.12);x.moveTo(-s*.25,s*.25);x.lineTo(s*.08,-s*.08);x.stroke()};
 const disc=()=>{x.fillStyle=D;x.beginPath();x.arc(0,0,s*.5,0,TAU);x.fill()};
 it(cx-s*2.0,['SULFATE &','PARABEN FREE'],()=>{disc();lf('#f0dcd8')});
 if(kind==='sh')it(cx,['ANTI-FRIZZ','CARE COMPLEX™'],()=>{x.strokeStyle=D;x.lineWidth=s*.06;x.beginPath();x.moveTo(-s*.5,-s*.42);x.quadraticCurveTo(-s*.2,-s*.42,0,-s*.58);x.quadraticCurveTo(s*.2,-s*.42,s*.5,-s*.42);x.quadraticCurveTo(s*.55,s*.3,0,s*.6);x.quadraticCurveTo(-s*.55,s*.3,-s*.5,-s*.42);x.stroke();x.lineWidth=s*.12;x.beginPath();x.moveTo(-s*.35,s*.35);x.quadraticCurveTo(0,s*.1,s*.38,-s*.5);x.stroke()});
 else it(cx,['FOR ALL','SKIN TYPES'],()=>{disc();x.strokeStyle='#f0dcd8';x.lineWidth=s*.05;x.beginPath();x.moveTo(-s*.3,.06*s);x.quadraticCurveTo(0,s*.28,s*.3,.06*s);x.moveTo(-s*.18,-s*.14);x.lineTo(-s*.02,0);x.lineTo(s*.22,-s*.26);x.stroke()});
 it(cx+s*1.95,['MADE','SAFE'],()=>{x.fillStyle='#8a2c26';x.beginPath();x.ellipse(0,0,s*.34,s*.56,0,0,TAU);x.fill();x.strokeStyle='#f3dcd6';x.lineWidth=s*.05;x.beginPath();x.moveTo(0,s*.5);x.lineTo(0,-s*.3);for(let i=0;i<3;i++){const Y=s*(.28-i*.22);x.moveTo(-s*.2,Y-s*.14);x.lineTo(0,Y);x.lineTo(s*.2,Y-s*.14)}x.stroke()})}
// px per unit arc; canvas width W covers full circumference
export function shampooLabel(W,H,mode){const c=cv(W,H),x=c.getContext('2d'),R=rng(3),cx=W/2;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fdfcff');g.addColorStop(1,'#f3efff');x.fillStyle=g;x.fillRect(0,0,W,H);
 const vis=W/PI; // visible diameter-equivalent
 if(mode==='real'){const u=vis*1.0; // u = visible width of bottle ; layout proportional to reference (H spans body)
  const Y=f=>H*f; logo(x,cx,Y(.155),u*.98);
  tx(x,'Rosemary',cx,Y(.214),`600 ${u*.132}px Lab`,MR);tx(x,'Anti-Hair Fall',cx,Y(.260),`600 ${u*.132}px Lab`,MR);tx(x,'SHAMPOO',cx,Y(.303),`600 ${u*.112}px Lab`,MR,2);
  x.fillStyle=gold(x,cx-u*.15,cx+u*.15);x.fillRect(cx-u*.15,Y(.328),u*.3,H*.006);
  tx(x,'with Rosemary &',cx,Y(.378),`500 ${u*.082}px It`,MR);tx(x,'Methi Dana',cx,Y(.41),`500 ${u*.082}px It`,MR);
  specks(x,W,Y(.72),Y(.99),46,R,['#a9cf58','#cdbbe8','#8fbf45']);
  rosemary(x,cx-u*.05,Y(.602),u*.62,R);x.fillStyle='#8a5fdc';x.fillRect(0,Y(.6),W,H*.06);tx(x,'REDUCES HAIR LOSS & BREAKAGE',cx,Y(.641),`700 ${u*.071}px Lab`,'#fff',2);
  for(let i=0;i<4;i++){x.fillStyle=gold(x,i*W/4,(i+1)*W/4);x.fillRect(i*W/4,Y(.672),W/4,H*.009)}
  icons(x,cx,Y(.745),u*.175,'sh');tx(x,'NET CONTENT',cx-u*.16,Y(.925),`700 ${u*.075}px Lab`,MR);tx(x,'250 ml',cx+u*.33,Y(.925),`700 ${u*.075}px Lab`,MR);
 }else{const u=vis,Y=f=>H*f; // character: face lives in y .08-.50
  logo(x,cx,Y(.650),u*1.04);tx(x,'Rosemary',cx,Y(.722),`700 ${u*.128}px Lab`,MR);tx(x,'Anti-Hair Fall',cx,Y(.790),`700 ${u*.128}px Lab`,MR);tx(x,'SHAMPOO',cx,Y(.846),`700 ${u*.1}px Lab`,MR,3);
  specks(x,W,Y(.55),Y(.86),22,R,['#a9cf58','#cdbbe8','#8fbf45'].map(c=>c+'88'));
  rosemary(x,cx-W*.17,Y(.905),u*.27,R);rosemary(x,cx+W*.15,Y(.905),u*.27,R);
  x.fillStyle='#8a5fdc';x.fillRect(0,Y(.90),W,H*.055);for(let i=0;i<4;i++){x.fillStyle=gold(x,i*W/4,(i+1)*W/4);x.fillRect(i*W/4,Y(.962),W/4,H*.009)}}
 return c}
// tube: u across front half = W/2 ; canvas covers full loop
export function riceLabel(W,H,mode){const c=cv(W,H),x=c.getContext('2d'),R=rng(5),cx=W/2;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffdfb');g.addColorStop(1,'#fdeee4');x.fillStyle=g;x.fillRect(0,0,W,H);const u=W*.5*.86,Y=f=>H*f;
 if(mode==='real'){logo(x,cx,Y(.17),u*.80);tx(x,'Rice',cx,Y(.255),`600 ${u*.115}px Lab`,MR);tx(x,'Dewy Bright',cx,Y(.312),`600 ${u*.115}px Lab`,MR);tx(x,'FACE WASH',cx,Y(.362),`600 ${u*.092}px Lab`,MR,2);
  x.fillStyle=gold(x,cx-u*.14,cx+u*.14);x.fillRect(cx-u*.14,Y(.385),u*.28,H*.007);tx(x,'with Rice Water & Niacinamide',cx,Y(.445),`500 ${u*.066}px It`,MR);
  specks(x,W,Y(.75),Y(.97),30,R,['#eec07c','#f3d2a0']);rice(x,cx+u*.06,Y(.635),u*.40,R);
  x.fillStyle='#c99a75';x.fillRect(0,Y(.63),W,H*.062);tx(x,'FOR GLASS SKIN',cx,Y(.673),`700 ${u*.07}px Lab`,'#fff',2);for(let i=0;i<4;i++){x.fillStyle=gold(x,i*W/4,(i+1)*W/4);x.fillRect(i*W/4,Y(.703),W/4,H*.009)}
  icons(x,cx,Y(.785),u*.145,'rw')}
 else{logo(x,cx,Y(.635),u*.80);tx(x,'Rice',cx,Y(.712),`700 ${u*.115}px Lab`,MR);tx(x,'Dewy Bright',cx,Y(.784),`700 ${u*.115}px Lab`,MR);tx(x,'FACE WASH',cx,Y(.843),`700 ${u*.095}px Lab`,MR,3);
  specks(x,W,Y(.55),Y(.86),16,R,['#eec07c99','#f3d2a099']);rice(x,cx-u*.47,Y(.91),u*.24,R);rice(x,cx+u*.42,Y(.91),u*.24,R);
  x.fillStyle='#c99a75';x.fillRect(0,Y(.90),W,H*.055);for(let i=0;i<4;i++){x.fillStyle=gold(x,i*W/4,(i+1)*W/4);x.fillRect(i*W/4,Y(.962),W/4,H*.009)}}
 return c}
// "10th Birthday Sale" lockup, transparent
export function birthdayLogo(S=1024){const c=cv(S,S*1.12),x=c.getContext('2d'),k=S/850;x.scale(k,k);x.translate(0,-40);x.lineJoin='round';
 logo(x,385,172,590,{a:'#1c9fe8',b:'#6cc02c'});
 let g=x.createLinearGradient(0,220,0,575);g.addColorStop(0,'#4db1ea');g.addColorStop(.45,'#4bb5a8');g.addColorStop(1,'#7cc82f');x.fillStyle=g;rr(x,170,220,62,354,[24,30,4,24]);x.fill();
 x.fillStyle='#1b8fc4';x.beginPath();x.moveTo(170,222);x.lineTo(108,250);x.quadraticCurveTo(84,262,92,284);x.quadraticCurveTo(102,304,130,292);x.lineTo(172,274);x.fill();
 x.lineWidth=52;x.strokeStyle='#3fa9ea';x.beginPath();x.arc(432,397,152,PI*1.0,PI*1.95);x.stroke();x.strokeStyle='#1ea2ea';x.beginPath();x.arc(432,397,152,-.12*PI,PI*.52);x.stroke();
 g=x.createLinearGradient(255,380,460,560);g.addColorStop(0,'#8ccb3f');g.addColorStop(.55,'#5cb887');g.addColorStop(1,'#2aa6dc');x.fillStyle=g;x.beginPath();x.moveTo(260,350);x.quadraticCurveTo(310,385,385,402);x.quadraticCurveTo(462,430,460,530);x.lineTo(445,575);x.quadraticCurveTo(330,580,280,490);x.quadraticCurveTo(245,420,260,350);x.fill();
 x.strokeStyle='#fff';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(325,442);x.quadraticCurveTo(415,480,440,578);x.stroke();
 x.font='700 84px Dos';x.fillStyle='#2ba4e8';x.textAlign='left';x.fillText('th',588,285);
 x.shadowColor='rgba(60,30,120,.25)';x.shadowBlur=18;x.shadowOffsetY=6;x.fillStyle='#fff';rr(x,104,596,540,124,30);x.fill();rr(x,194,690,360,124,30);x.fill();x.shadowColor='transparent';rr(x,104,596,540,124,30);x.fill();
 tx(x,'Birthday',376,686,'900 92px RalI','#1c9fe8');tx(x,'Sale',374,790,'900 98px RalI','#6cc02c');return c}
