// Acht erfundene Figuren: Farben, Gesichtszüge, Frisur, Haltung, Tracht.
import * as THREE from 'three';
export const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647);
const HIP={hip:[.215,.070,.110],pole:[1,-.05,-.45],fd:[-.80,-.30,.25],bk:[.25,.45,.85],g:.95,clear:.080};
const FIST={sh:[.17,.19,.17],pole:[.75,-1,-.15],fd:[-.05,1,.05],bk:[.85,0,-.35],g:1};
const HANG={sh:[.19,-.50,.075],pole:[.45,.1,-1],fd:[.02,-1,.18],bk:[1,.1,.25],g:.86,clear:.085};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/** Haarfeld: Strähnen wachsen von jedem Punkt der Kopfhaut entlang einer Richtung. o.dir(p,az,el) → Vektor */
function field(S,ch,r,o){const L=[],R=.112,ds=o.ds||16,dz=o.dz||14;for(let y=(o.el0??-34);y<=88;y+=ds/R/17.45){const c=Math.max(.06,Math.cos(y*.01745)),n=Math.max(3,Math.round(6.283*R*c*1000/dz));for(let i=0;i<n;i++){const az=((i+(((y/3)|0)%2)*.5+(r()-.5)*.55)/n)*360-180,el=y+(r()-.5)*4;let p=S.p(az,el,0);const g=ch.reg(p);if(g<(o.g0??.12)||(o.keep&&!o.keep(az,el,p,g)))continue;
  const ln=(typeof o.len==='function'?o.len(az,el,p):o.len)*(1+(r()-.5)*(o.jl??.35)),N=o.N||4,P=[];let u=p.clone().sub(S.c).normalize();const hh=typeof o.h==='function'?o.h(az,el,p):o.h,hj=1+(r()-.5)*(o.jh??.5),sw=(r()-.5)*(o.jd??.35);
  for(let k=0;k<=N;k++){const t=k/N,a=Math.atan2(u.x,u.z)*57.2958,e=Math.asin(Math.max(-1,Math.min(1,u.y)))*57.2958;let h=(o.hp?o.hp(t):Math.pow(t,.8))*hh*hj+(o.h0??1.5);P.push([a,e,h]);const q=S.p(a,e,0),d=o.dir(q,a,e).clone();d.addScaledVector(u,-d.dot(u));if(d.lengthSq()<1e-6)d.set(0,0,-1).addScaledVector(u,u.z);d.normalize();const s=V().crossVectors(u,d);d.addScaledVector(s,sw+(o.curl||0)*Math.sin(t*5+az)).normalize();u.addScaledVector(d,ln/N/1000/R).normalize();}
  for(let k=1;k<P.length;k++){while(P[k][0]-P[k-1][0]>180)P[k][0]-=360;while(P[k][0]-P[k-1][0]<-180)P[k][0]+=360;}
  L.push({p:P,b:(o.b||13)*(1+(r()-.5)*.4),d:o.d||6,t0:o.t0??.55,tip:o.tip??.35,pw:o.pw||2,fine:1,rn:.62});}}return L;}
/** Kurz gestutzter Bart: kleine Strähnen entlang des Kiefers */
function trimmed(S,ch,r,o={}){const L=[],e=ch.eyeP,k=o.len||17;const top=x=>x<30?-55:-55-Math.min(1,(x-30)/12)*18;for(let el=-8;el>=-58;el-=4)for(let az=-88;az<=88;az+=6.2/Math.cos(el*.01745)){const a=az+(r()-.5)*4+((el/4)%2)*3,p=S.p(a,el,0),x=Math.abs(p.x-e.x)*1000,y=(p.y-e.y)*1000,z=(p.z-e.z)*1000;const t=top(x)+Math.max(0,Math.min(1,(-z-30)/50))*62;if(y>t||z<-82||y<-((o.low||122)-52*Math.pow(Math.abs(a)/88,2)))continue;if(x<27&&y>-(o.b?95:88))continue;const s=Math.sign(a);L.push({p:[[a,el,.8],[a-s*1.2,el-4,4.5+r()*1.5],[a-s*2.4,el-8,(o.h||6)+r()*2]],b:(o.b||12)+r()*4,d:o.b?4:5.5,t0:.5,tip:.4,pw:2,fine:1,rn:.5});}
  for(const s of[1,-1])for(let i=0;i<7;i++)L.push({p:[[s*(1+i*3.0),-33.8-i*.25,1],[s*(3.5+i*3.3),-36-i*.6,4.6],[s*(6+i*3.5),-38.4-i*.8,4.5]],b:o.b?7:9.5,d:o.b?3.4:5,t0:.5,tip:.4,pw:2,fine:1,rn:.5});return L;}
export const LEINEN='#cdbb98',BRAUN='#7a5138',NACHT='#26242c',TAN='#c2763a';
export const CAST=[
{name:'Nino',line:'Der Jungstar aus dem Entlebuch',v:'athlet',skin:'#f3bd96',hair:'#7d4c2a',eye:'#3f7d57',shirt:'#a9cdee',ed:'#274b86',ed2:'#fdfaf0',pat:1,open:92,zw:LEINEN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,head:1.27,hand:1.14,bg:['#ffcf3a','#f59a23'],wh:15,we:29,
 f:{eye:{w:17.1,h:8.4,tilt:1.6},brow:{y:6.4,th:5.8,ang:2.2,arch:3.2,len:1.02},noseT:-43,noseB:-54,noseW:14.5,mouth:-72,mouthW:18.5,chin:-113,curl:1.6,skew:2.2,mouthType:'zu',ruddy:.20,calm:{lid:.92}},
 tracht:{tr:{pasp:'#ffffff',tie:'#1c1a22',hose:'#5d4230'},shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hq:[0,-.10,0],sp:[-.03+b*.008,.10,0],hd:[-.04,.06,.05],aL:HIP,aR:{...FIST,sh:[.20,.16+b*.006,.17]},fL:[.05,0,.30],fR:[.05,.02,.25],clav:{R:[0,0,-.12]}}),
 hairdo(S,_,b,q,ch){const r=rnd(11);const top=(a,e)=>e>34-Math.max(0,Math.abs(a)-40)*-.25&&Math.abs(a)<150;
  const A=field(S,ch,r,{ds:13,dz:12,len:(a,e)=>e>30?46:20,h:(a,e,p)=>Math.abs(a)<60&&e<62?24:e>40?13:3.2,h0:1.2,b:13,d:7,keep:(a,e)=>e>26+Math.max(0,Math.abs(a)-48)*.22,dir:(p,a,e)=>V(-.45,.5,-.55),jd:.5,hp:t=>Math.pow(t,.62)});
  const F=field(S,ch,r,{ds:13,dz:10.5,g0:.02,len:50,h:30,h0:2,b:12.5,d:7.5,jh:.35,keep:(a,e,p,g)=>g<1.25&&Math.abs(a)<46&&e>10,dir:()=>V(-.55,.9,-.35),jd:.4,hp:t=>Math.sin(Math.min(1,t*1.15)*1.5708)});
  return[[A,null,.5],[F,null,.6]];}},
{name:'Baschi',line:'140 Kilo Ruhe aus dem Emmental',v:'koloss',skin:'#f0b08a',hair:'#c9541f',eye:'#4a6f9c',shirt:'#7c2438',ed:'#1f1219',ed2:'#c08a93',pat:3,open:70,zw:BRAUN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,tape:'R',stub:2,head:1.22,hand:1.18,bald:1,bg:['#8ed0c0','#3b9a94'],wh:7,we:33,
 f:{eye:{w:15.2,h:6.8,tilt:-.4},brow:{y:6.8,th:7.6,ang:3.4,arch:2.2,len:1.05,hair:8},noseT:-43,noseB:-56,noseW:18.5,mouth:-76,mouthW:19,chin:-118,curl:1.0,mouthType:'zu',bag:1,nl:.6,foreh:2,crow:1,blush:.42,ruddy:.42,noseBump:1,calm:{lid:.86}},
 tracht:{tr:{pasp:'#c8242c',hose:'#2a2830'},shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({sp:[-.05+b*.01,0,0],hd:[.05,0,0],aL:{...HANG,sh:[.23,-.49,.07]},aR:{...HANG,sh:[.23,-.49,.07]},fL:[.07,0,.32],fR:[.07,0,.32]}),
 hairdo(S,_,b,q,ch){const r=rnd(5);const L=trimmed(S,ch,r,{len:20,h:10,low:134});
  const K=field(S,ch,r,{ds:12,dz:12,len:17,h:4,h0:.8,b:12,d:5,el0:-30,g0:.05,keep:(a,e)=>Math.abs(a)>84&&e<20-Math.max(0,118-Math.abs(a))*.25,dir:(p,a)=>V(-Math.sign(a)*.3,-.9,-.5)});
  const W=[];for(const s of[1,-1])for(let i=0;i<7;i++)W.push({p:[[s*(82+(i%2)*4),10-i*5,.6],[s*(80+(i%2)*3),4-i*5,3.4],[s*(78),-2-i*5,4.6]],b:12,d:5,t0:.5,tip:.4,pw:2,fine:1,rn:.5});
  return[[[...L,...W],null,.55],[K,null,.5]];}},
{name:'Vreni',hl:.054,line:'Flink, frech und kaum zu halten',v:'schwingerin',skin:'#f8c9a8',hair:'#eebb4e',eye:'#3c86b8',shirt:'#2f6f73',ed:'#0f2b33',ed2:'#8fc3bd',pat:1,open:46,zw:LEINEN,hose:NACHT,shoe:'#ece8de',sport:1,belt:TAN,browC:'#b5792b',head:1.33,hand:1.10,bg:['#ff9d86','#e5583f'],wh:24,we:31,
 f:{fem:1,eye:{w:17.4,h:10.8,tilt:2.2,lash:1},brow:{y:6.4,th:4.2,ang:.6,arch:3.4,len:1.0,hair:6},noseT:-29,noseB:-43,noseW:11,mouth:-62.5,mouthW:18.5,chin:-102,curl:2.2,skew:1.2,lip:'#d9685c',freck:5,blush:.40,mouthType:'zu'},
 tracht:{tr:{rock:'#24222b',schurz:'#4f74c4',schurz2:'#a9c0ee',schurz3:'#f4e3b0',latz:'#1c1922',rose:'#e2487c',rose2:'#a92558',lace:'#dfe3e8'},hose:'#f6f2ea',shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hq:[0,.08,0],sp:[-.04+b*.008,-.06,.02],hd:[-.02,-.05,-.07],hip:[.012,0,0],aL:HIP,aR:HIP,fL:[.045,.02,.28],fR:[.05,0,.35]}),
 hairdo(S,_,braid,q,ch){const r=rnd(3);const A=field(S,ch,r,{ds:15,dz:12,g0:.02,len:46,h:6.5,h0:1.4,b:14,d:7,jh:.4,jl:.3,jd:.16,t0:.6,pw:3,keep:(a,e,p)=>Math.abs(p.x)>.004,dir:(p,a,e)=>p.z>S.c.z+.03?V(Math.sign(p.x)*1.7,-.35,-.7):V(Math.sign(p.x)*.85,p.y>S.c.y+.055?-.05:-.25,-1)});
  const E=[];for(const s of[1,-1]){E.push({p:[[s*60,8,2],[s*66,-6,7],[s*63,-20,8],[s*57,-32,11]],b:5,d:3,t0:.5});E.push({p:[[s*65,5,2],[s*71,-9,6],[s*70,-25,8]],b:4.5,d:3,t0:.5});E.push({p:[[s*30,20,2],[s*41,23,11],[s*52,14,14],[s*58,4,13]],b:4,d:3,t0:.4});}
  const path=[];for(let i=0;i<=22;i++){const u=i/22*2-1,a=u*114;path.push(S.p(a,60-Math.pow(Math.abs(u),2)*56,13));}
  const W=braid(path,25,25,25,p=>p.clone().sub(S.c).normalize());const w=(p,a,e)=>0;
  // kleiner Knoten hinten
  const B=[],c=S.p(180,-4,16);for(let i=0;i<9;i++){const f=i/9*6.283;B.push({w:[0,1,2,3].map(k=>c.clone().add(V(Math.cos(f+k*.75)*.030,Math.sin(f+k*.75)*.028,-.004-.014*Math.sin((k+.4)*.8)))),b:17,d:12,t0:.4,tip:.45,pw:2.6});}
  B.push({w:[S.p(180,-4,-8),S.p(180,-4,2),c.clone().add(V(0,0,-.002)),c.clone().add(V(0,0,-.010))],b:46,d:42,t0:.95,tip:.75,pw:6});return[[A,null,.5],[W],[E,null,.45],[B]];}},
{name:'Ueli',line:'Turnerschwinger mit Dauergrinsen',v:'stier',skin:'#dc9b6d',hair:'#4b352b',eye:'#7a4d24',shirt:'#3f679c',ed:'#dfe9f5',ed2:'#1c2f4e',pat:2,open:60,under:'#c8302f',stub:2,zw:BRAUN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,head:1.25,hand:1.16,bg:['#7fc3ef','#2f7fc6'],wh:12,we:31,
 f:{eye:{w:16.5,h:7.5,tilt:.6},brow:{y:6.2,th:6.8,ang:.6,arch:3.4,len:1.04,hair:8},noseT:-45,noseB:-55,noseW:16,mouth:-72,mouthW:19,chin:-113,mouthType:'lachen',ruddy:.22,calm:{lid:.86,low:.3,cheek:1},nl:.3},
 tracht:{pose:(b)=>({hq:[0,-.08,0],sp:[-.04+b*.008,.05,0],hd:[-.02,.05,.05],aR:HIP,aL:{...HANG,sh:[.21,-.48,.08]},fL:[.05,0,.32],fR:[.05,.02,.32]}),tr:{pasp:'#c8242c',tie:'#1c1a22',hose:'#5d4230'},shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hip:[0,-.115+b*.004,-.05],hq:[.20,0,0],sp:[.30+b*.01,0,0],hd:[-.42,0,.04],aL:{sh:[.10,-.17,.42],pole:[1,-.35,-.2],fd:[-.25,-.1,1],bk:[.5,.85,.1],g:.32},aR:{sh:[.10,-.12,.42],pole:[1,-.35,-.2],fd:[-.25,.05,1],bk:[.5,.85,.1],g:.32},fL:[.13,.05,.42],fR:[.13,-.05,.42]}),
 hairdo(S,_,b,q,ch){const r=rnd(21);const A=field(S,ch,r,{ds:13,dz:12,g0:.05,len:(a,e)=>e>34?24:15,h:(a,e)=>e>30?11:3,h0:1,b:12,d:6.5,jd:.9,jh:.7,keep:(a,e)=>e>19+Math.max(0,Math.abs(a)-52)*.16,dir:(p,a,e)=>e>55?V(.25,.2,1):V(Math.sign(a)*.1,.9,.35),pw:1.7});
  return[[A,null,.55],[trimmed(S,ch,r,{h:3.6,low:119,b:9}),null,.5]];}},
{name:'Lena',hl:.055,line:'Die Bärin vom Schwarzsee',v:'baerin',skin:'#c98a62',hair:'#5b3040',eye:'#7b5a2c',shirt:'#6d2a55',ed:'#f0d9e6',ed2:'#d59dbd',pat:1,open:64,zw:LEINEN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,browC:'#3a1f2a',head:1.30,hand:1.10,bg:['#c9a5ea','#7a56b8'],wh:15,we:31,ribbon:-128,
 f:{fem:1,eye:{w:18.0,h:9.9,tilt:3.2,lash:1},brow:{y:6.4,th:4.6,ang:3.2,arch:3.2,len:1.03,hair:6},noseT:-31,noseB:-45,noseW:12.5,mouth:-64.5,mouthW:19.5,chin:-103,curl:1.4,skew:2.6,lip:'#a8443f',blush:.26,mouthType:'zu',calm:{lid:.88}},
 tracht:{tr:{rock:'#b52534',schurz:'#8c1a2b',schurz2:'#e2a13f',schurz3:'#f6e6c0',latz:'#1c1922',schnur:'#e0323c',rose:'#c91f37',rose2:'#7d0f22',lace:'#d9b24a'},hose:'#f6f2ea',shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hq:[0,.12,0],sp:[-.04+b*.008,-.10,-.02],hd:[-.03,-.06,.07],aR:HIP,aL:{sh:[.10,.43+b*.006,.05],pole:[1,-.2,.1],fd:[.05,1,.05],bk:[.3,0,-1],g:1},fL:[.05,0,.35],fR:[.05,.03,.30],clav:{L:[0,0,.30]}}),
 hairdo(S,_,b0,q,ch){const r=rnd(8),T=[],base=S.p(180,46,6);const A=field(S,ch,r,{ds:15,dz:12,g0:.02,len:(a,e,p)=>Math.min(62,p.distanceTo(base)*1150),h:6.5,h0:1.3,b:13.5,d:7,jh:.4,jl:.15,jd:.10,t0:.6,pw:3,dir:p=>base.clone().sub(p)});
  const E=[];for(const s of[1,-1]){E.push({p:[[s*58,9,2],[s*64,-4,8],[s*62,-18,9],[s*56,-31,11]],b:6,d:3.5,t0:.5});E.push({p:[[s*64,6,2],[s*70,-8,6],[s*69,-22,8]],b:5,d:3,t0:.5});}
  for(let i=0;i<6;i++)E.push({p:[[14-i*2.4,24,3],[2-i*8,28-i,14],[-20-i*8,20-i*2.4,15],[-38-i*7,6-i*4,12-i*.8]],b:11-i*.6,d:6,t0:.5,tip:.35});
  const b=S.p(180,50,14);for(let i=0;i<22;i++){const u=i/21*2-1,w=Math.cos(u*1.4)*(i%2?1:.55),k=.75+.5*r();T.push({w:[b.clone(),b.clone().add(V(.035+u*.026,.050+w*.020,-.050-w*.02)),b.clone().add(V(.100+u*.040,.030-u*.030,-.090-w*.02)),b.clone().add(V(.130+u*.050,-.090+r()*.02,-.080-w*.02)),b.clone().add(V(.112+u*.060+r()*.012,-.210-k*.055,-.055))],b:17,d:11,t0:.35,tip:.4,pw:2.4,n:V(u*.8,.1,1).normalize(),rn:.35});}
  const R=[{w:[-1,-.4,.4,1].map(u=>b.clone().add(V(.010+u*.020,.020-u*.010,-.012-.006*u))),b:22,d:20,t0:.9,tip:.1,pw:5}];
  return[[A,null,.5],[E,null,.5],[T,null,.6,{p:b,d:V(.115,-.17,-.06)}],[R,'#d9463a']];}},
{name:'Köbi',line:'Dreifacher Eidgenosse im Unruhestand',v:'ref',skin:'#eaae88',hair:'#dcd7cb',eye:'#5d7f8c',shirt:'#e9e6df',ed:'#4c6a9a',ed2:'#8aa0c4',pat:2,susp:'#7d8791',open:58,zw:LEINEN,hose:NACHT,shoe:'#40291c',belt:TAN,browC:'#bdb6a8',head:1.25,hand:1.14,bg:['#d6d98a','#93a33c'],wh:14,we:30,
 f:{eye:{w:15.4,h:6.9,tilt:-1.6},brow:{y:6.6,th:7.6,ang:-1.4,arch:3.2,len:1.12,hair:9},noseT:-46,noseB:-55,noseW:17,mouth:-76,mouthW:16,chin:-113,curl:1,mouthType:'zu',bag:1.2,nl:1,foreh:3,crow:1,blush:.44,ruddy:.25,noseBump:1,calm:{lid:.88,low:.2}},
 tracht:{tr:{pasp:'#c8242c',tie:'#1c1a22',hose:'#2a2830'},shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hq:[0,-.08,0],sp:[-.02+b*.008,.05,0],hd:[.02,.06,-.05],aR:{...HANG,sh:[.17,-.50,.07]},aL:HIP,fL:[.04,0,.30],fR:[.05,.03,.32]}),
 hairdo(S,_,b,q,ch){const r=rnd(17),M=[],px=.034;const A=field(S,ch,r,{ds:14,dz:12,g0:.04,len:(a,e,p)=>e>24&&p.x<px?52:22,h:(a,e,p)=>e>20&&p.x<px?11:4,h0:1.2,b:13,d:7,jd:.18,jh:.35,pw:2.8,t0:.55,dir:(p,a,e)=>p.x>px?V(.5,-.75,-.55):p.y>S.c.y+.03?V(-1,.05,-.42):V(-.2,-.8,-.7),hp:t=>Math.sin(Math.min(1,t*1.3)*1.5708)});
  const L=[];for(const s of[1,-1]){for(let i=0;i<4;i++)L.push({p:[[s*(80-i),8-i*7,1],[s*79,0-i*7,4],[s*77,-9-i*6,4]],b:11,d:5,t0:.5,fine:1});
   for(let i=0;i<9;i++)M.push({p:[[s*(-2.4+i*1.4),-32.8-i*.45,3],[s*(9+i*1.1),-34.6-i*.6,10],[s*(20+i*.9),-39.5-i*.15,12],[s*(28+i*.5),-41.5+i*.6,13.5],[s*(33-i*.8),-38.5+i*1.1,14.5]],b:10-i*.35,d:8,t0:.3,tip:.42,pw:2});}
  return[[A,null,.5],[L,null,.5],[M,null,.6]];}},
{name:'Res',line:'Der Koloss mit den roten Backen',v:'koloss',skin:'#f5bd9c',hair:'#8a6238',eye:'#5b86a8',shirt:'#8fb4dd',ed:'#f7f9fc',ed2:'#2f5793',pat:3,open:54,zw:BRAUN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,head:1.22,hand:1.18,bg:['#f7b267','#dd6e42'],wh:13,we:32,
 f:{eye:{w:15.6,h:7.2,tilt:.4},brow:{y:6.8,th:6.2,ang:.6,arch:3.0,len:1.0,hair:7},noseT:-43,noseB:-56,noseW:17.5,mouth:-76,mouthW:20,chin:-118,curl:2.4,mouthType:'lachen',nl:.4,blush:.40,ruddy:.40,cleft:1,calm:{lid:.84,low:.3,cheek:1}},
 tracht:{tr:{pasp:'#c8242c',hose:'#2a2830'},shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({sp:[-.05+b*.01,0,0],hd:[.02,.05,.06],aL:HIP,aR:{...HANG,sh:[.23,-.49,.07]},fL:[.07,0,.32],fR:[.07,0,.32]}),
 hairdo(S,_,b,q,ch){const r=rnd(29);const A=field(S,ch,r,{ds:13,dz:12.5,g0:.03,len:(a,e)=>e>30?30:18,h:(a,e)=>e>26?9:3,h0:1.1,b:13,d:6.5,jd:.7,jh:.6,keep:(a,e)=>e>17+Math.max(0,Math.abs(a)-52)*.10,dir:(p,a,e)=>e>40?V(-.35,-.1,1):Math.abs(a)<60?V(-.75,.35,.2):V(0,-.4,.6),pw:1.8});
  return[[A,null,.55]];}},
{name:'Sereina',hl:.056,line:'Bodenkampf ist ihr Lieblingsfach',v:'baerin',skin:'#f3c09f',hair:'#a8763f',eye:'#6a8a4f',shirt:'#5d6a75',ed:'#1f262c',ed2:'#aab6bf',pat:1,open:50,zw:LEINEN,hose:NACHT,shoe:'#2b2a31',sport:1,belt:TAN,browC:'#7a5230',head:1.30,hand:1.12,bg:['#a8dcb0','#4a9d74'],wh:14,we:31,
 f:{fem:1,eye:{w:17.2,h:9.4,tilt:1.2,lash:1},brow:{y:6.4,th:4.6,ang:.8,arch:2.8,len:1.0,hair:6},noseT:-31,noseB:-45,noseW:13,mouth:-64.5,mouthW:20.5,chin:-103,curl:2.4,lip:'#c9655a',blush:.34,ruddy:.42,mouthType:'lachen',calm:{lid:.88,low:.2,cheek:1}},
 tracht:{tr:{rock:'#6f2f3c',rock2:'#2a2028',rock3:'#d6b25a',rockP:2,schurz:'#3c3340',schurz2:'#8f7fa0',schurz3:'#e8d9b0',latz:'#8c2233',schnur:'#e9ecef',rose:'#f08aa0',rose2:'#c44a68',lace:'#dfe3e8'},hose:'#c92f35',shoe:'#1f1c22',schnalle:1,sport:0},
 pose:(b)=>({hq:[0,-.10,0],sp:[-.03+b*.008,.06,0],hd:[-.02,.05,-.05],aR:HIP,aL:{...HANG,sh:[.18,-.47,.08]},fL:[.05,0,.32],fR:[.05,.02,.32]}),
 hairdo(S,_,b0,q,ch){const r=rnd(41),base=S.p(180,2,6);const A=field(S,ch,r,{ds:15,dz:12,g0:.02,len:(a,e,p)=>Math.min(60,p.distanceTo(base)*1100),h:6.5,h0:1.3,b:13.5,d:7,jh:.4,jl:.15,jd:.12,t0:.6,pw:3,dir:p=>base.clone().sub(p).add(V(-.02,.02,0))});
  const E=[];for(let i=0;i<9;i++)E.push({p:[[30-i*2,25,3],[14-i*7,30-i*.6,13],[-14-i*7,23-i*2,16],[-36-i*5.4,9-i*3.2,13-i*.5],[-52-i*3.6,-3-i*3.6,10]],b:10.5-i*.4,d:6,t0:.45,tip:.35,pw:2.2});for(let i=0;i<3;i++)E.push({p:[[33+i*4,24,2],[44+i*6,19,10],[58+i*4,6,11],[62+i*3,-10-i*5,9]],b:8,d:5,t0:.5});
  const B=[],c=S.p(180,2,20);for(let i=0;i<13;i++){const f=i/13*6.283,R=i%2?.034:.024;B.push({w:[0,1,2,3].map(k=>c.clone().add(V(Math.cos(f+k*.7)*R,Math.sin(f+k*.7)*R*.95,-.002-.020*Math.sin((k+.5)*.75)-(i%2?0:.010)))),b:15,d:12,t0:.4,tip:.45,pw:2.6});}
  B.push({w:[S.p(180,2,-8),S.p(180,2,4),c.clone().add(V(0,0,-.004)),c.clone().add(V(0,0,-.014))],b:52,d:48,t0:.95,tip:.75,pw:6});return[[A,null,.5],[E,null,.5],[B,null,.6]];}},
];
