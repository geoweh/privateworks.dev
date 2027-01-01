// Schwingfest V1 (Comic): Ablauf, Regeln, Kamera-Regie und Oberfläche.
import * as THREE from 'three';
import{parseChars,DATA}from'./rig.js';import{G as GX,Figure,GEST,carry}from'./comic.js';import{CAST,BRAUN,LEINEN}from'./cast.js';
import{Arena,parseMuni,RR}from'./arena.js';import{Duel,Fighter,STAND,THROWS,GY}from'./duel.js';import{Post}from'./post.js';import{audio}from'./audio.js';
import{FESTE,MOVES,OMV,OSL,OSM,STYLE,STATS}from'./data.js';import{SHIRTS,dress,foes,REFC,MATES}from'./roster.js';
const $=q=>document.querySelector(q),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t);},rnd=Math.random,PI=Math.PI;
const Q=new URLSearchParams(location.search),TEST=Q.has('test');
// ---------- Spielstand
const KEY='schwingfest-v1',DEF={v:1,me:0,shirt:-1,zw:0,st:{kraft:0,technik:0,ausdauer:0,stand:0},pts:0,done:{},fs:{},kr:0,feste:0,best:{},win:0,platt:0,mv:{},kont:0,boden:0,rein:0,run:null,tut:false,set:{fx:true,mu:true,vib:true,q:'auto'}};
let D0=null;try{D0=JSON.parse(localStorage.getItem(KEY));}catch(e){}
const SV={...DEF,...D0,st:{...DEF.st,...D0?.st},set:{...DEF.set,...D0?.set}};
let OPP=[];const fem=()=>!!CAST[SV.me].f.fem;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV));}catch(e){}};
const vib=p=>{if(SV.set.vib)try{navigator.vibrate?.(p);}catch(e){}};
// ---------- Szene
const G={ph:'load',T:0,ts:1,p:0,vp:0,kr:100,t:40,os:'normal',osT:1,cool:2,lock:0,pullCd:0,att:0,res:[],gi:0,q:null,gnd:null,ex:.15,exT:.15,taps:[],shake:0,flash:0,mode:'career'};
let R,S,C,ar,duel,solo,ref,post,scale=1,W=1,H=1,Lo=null,mood='',warm=false,show_=[],grp=null,poster=false,wantPrep=[];const T={};
const cam={p:V(0,1.5,5),t:V(0,1,0),f:46,off:0,P:V(0,1.5,5),TT:V(0,1,0),F:46,O:0,k:4};
const qual=()=>{const q=SV.set.q,m=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;const hi=q==='hoch'||(q==='auto'&&c>=6&&m>=4),lo=q==='tief'||(q==='auto'&&(c<=4&&m<=3));return{hi,lo,sh:lo?1024:2048,ms:4,ao:!lo,pr:q==='hoch'?3:q==='mittel'?2:lo?1.6:2.75};};
const fail=t=>{$('#lt').textContent=t;$('.lb').hidden=true;$('#load').classList.add('err');};
async function boot(){
  try{R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true,powerPreference:'high-performance',stencil:false});}catch(e){return fail('Dein Gerät unterstützt die nötige 3D-Grafik (WebGL 2) nicht.');}
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0,0);Figure.R=R;GX.uSt.value=1;const q=qual();
  const tx=[['tFs','cl_shirt'],['tFh','cl_hose'],['tFz','cl_zw'],['crowd','crowd']],L=Lo=new THREE.TextureLoader();let n=0;const N=tx.length+4,tick=()=>{$('#lb').style.width=(++n/N*100)+'%';};
  const bin=async f=>{const r=await fetch('assets/'+f);if(!r.ok)throw Error(f);const b=await r.arrayBuffer();tick();return b;};
  try{await Promise.all([bin('chars.bin').then(parseChars),bin('muni.bin').then(b=>T.muniG=parseMuni(b)),document.fonts?.load('900 20px Archivo').then(tick,tick),...tx.map(([k,f])=>L.loadAsync('assets/'+f+'.webp').then(t=>{t.colorSpace=THREE.NoColorSpace;if(k==='crowd')T.crowd=t;else{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;GX[k].value=t;}tick();}))]);}catch(e){console.error(e);return fail('Laden fehlgeschlagen. Bitte das Spiel neu öffnen.');}
  $('#lt').textContent='Das Publikum nimmt Platz';await new Promise(r=>setTimeout(r,30));
  S=new THREE.Scene();C=new THREE.PerspectiveCamera(46,1,.2,220);ar=new Arena(R,S,q,T);ar.mood('tag');mood='tag';post=new Post(R);grp=new THREE.Group();S.add(grp);
  duel=new Duel(ar);duel.onStep=()=>audio.step();solo=new Duel(ar);const rf=new Figure(REFC,512,'richter');S.add(rf.root);ref=new Fighter(rf.rig,{});ref.fig=rf;rf.setMood('fokus');solo.c.set(0,0,0);solo.yaw=0;ref.P=STAND(1.8,-1.7,0);ref.pos=V(1.8,0,-1.7);
  OPP=foes(SV.me);mkMe();setOpp(OPP[0]);
  resize();addEventListener('resize',resize);tick();
  // Shader vorwärmen, damit im Kampf nichts ruckelt
  duel.pose=[STAND(0,0,0),STAND(0,-3,0)];duel.mode='free';for(let i=0;i<2;i++){duel.update(.016);refUp(.016);ar.burst(V(0,.3,0),4);ar.puff(V(0,.2,0),1);ar.update(.016,0);G.ph='fight';stage(false);camSnap();lights();post.render(S,C);}
  menu();camSnap();tune();$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),650);warm=true;requestAnimationFrame(loop);
}
const setMood=m=>{if(mood===m)return;ar.mood(m);mood=m;};
function resize(){const q=qual();W=innerWidth;H=innerHeight;const D=Math.min(devicePixelRatio||1,3),pr=Math.max(.8,Math.min(D,q.pr)*scale);R.setPixelRatio(pr);R.setSize(W,H,false);GX.uDpr.value=pr;GX.uRes.value.set(Math.floor(W*pr),Math.floor(H*pr));post.u.px.value=pr;post.u.asp.value=W/H;C.aspect=W/H;dotsBg();}
/** Rasterverlauf hinter der Figur (Menü, Duell) */
let bgK='';function dotsBg(k=bgK){bgK=k;const[a,b,a2,b2]=k.split('|');if(!a)return;const c=$('#dots'),K=Math.min(2,devicePixelRatio||1);c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);const fill=(A,B)=>{g.fillStyle=A;g.fillRect(0,0,W,H);g.fillStyle=B;const p=11;for(let j=0;j*p<H+p;j++){const t=Math.max(0,(j*p/H-.16)/.84),r=Math.pow(t,.8)*6.4;if(r<.5)continue;for(let i=-1;i*p*2<W+p*2;i++){g.beginPath();g.arc(i*p*2+(j%2)*p,j*p,r,0,7);g.fill();}}};
  fill(a,b);if(a2){const x0=W*.60,x1=W*.40;g.save();g.beginPath();g.moveTo(x0,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(x1,H);g.closePath();g.clip();fill(a2,b2);g.restore();g.strokeStyle='#1a1013';g.lineWidth=5;g.beginPath();g.moveTo(x0,-5);g.lineTo(x1,H+5);g.stroke();}}
/** true: Plakatbühne ohne Arena */
function stage(on,k){poster=on;ar.g.visible=!on;document.body.classList.toggle('poster',on);if(on&&k)dotsBg(k);}
function lights(){C.updateMatrixWorld();if(poster){GX.uL.value.set(-.55,.62,.56).normalize();const w=GX.uL.value.clone().transformDirection(C.matrixWorld);ar.sun.target.position.set(cam.t.x,1,cam.t.z);ar.sun.position.copy(ar.sun.target.position).addScaledVector(w,8);ar.light(false);}else{GX.uL.value.copy(ar.dir).transformDirection(C.matrixWorldInverse);ar.light(true);}}
const meCh=()=>({...dress(CAST[SV.me],SV.shirt),...(SV.zw?{zw:SV.zw===1?LEINEN:'#7a5138'}:{})}),fpx=()=>{const q=qual();return q.lo?512:q.hi?1024:768;};
function mkF(ch,o){const g=new Figure(ch,fpx(),o||'schwingen'),F=new Fighter(g.rig,{});F.fig=g;S.add(g.root);return F;}
function kill(f){if(!f)return;f.fig.root.removeFromParent();f.fig.dispose();}
const FIGHT=['fokus','biss','wut','schmerz','muede','staunen','lachen','ruhig','jubel'];
function mkMe(){if(duel.F[0])unshow();kill(duel.F[0]);duel.set(0,mkF(meCh()));tr_=null;wantPrep=[...FIGHT];}
// Gegnerhemd deutlich anders als das eigene
function optShirt(ch){const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),me=rgb(meCh().shirt),d=h=>{const x=rgb(h);return Math.hypot(x[0]-me[0],x[1]-me[1],x[2]-me[2]);};if(d(ch.shirt)>.42)return ch;const i=[0,1,2,3,4,5,6,7].sort((a,b)=>d(SHIRTS[b][0])-d(SHIRTS[a][0]))[(ch.shirt.charCodeAt(2)+ch.hair.charCodeAt(3))%3];return dress(ch,i);}
function setOpp(o){if(duel.F[1])unshow();kill(duel.F[1]);G.o=o;duel.set(1,mkF(optShirt(o.ch)));wantPrep=[...FIGHT];}
/** Schaubühne: Figuren mit Gesten statt Kampfposen. L=[[Figur,Geste,x,z,Gier],…] */
function show3(L){unshow();show_=L;for(const[f,g,x,z,y]of L){grp.add(f.root);f.gest=g;f.root.position.set(x||0,0,z||0);f.root.rotation.set(0,y||0,0);f.root.scale.setScalar(1);f.root.visible=true;}for(const F of duel.F)if(F&&!L.some(q=>q[0]===F.fig))F.fig.root.visible=false;ref.fig.root.visible=false;}
function unshow(){for(const[f]of show_){f.root.removeFromParent();f.root.position.set(0,0,0);f.root.rotation.set(0,0,0);if(duel.F.some(F=>F&&F.fig===f)){S.add(f.root);}}show_=[];grp.rotation.y=0;for(const F of duel.F)if(F)F.fig.root.visible=true;}
let tr_=null,mates_=[];const tracht=()=>tr_||(tr_=new Figure(meCh(),fpx(),'tracht'));
const onm=o=>o.n,first=o=>o.n.split(' ')[0],ttl=()=>fem()?{s:'Schwingerin',g:'Gegnerin',f:'Festsiegerin',k:'Königin',er:'sie',Er:'Sie',ihn:'sie'}:{s:'Schwinger',g:'Gegner',f:'Festsieger',k:'König',er:'er',Er:'Er',ihn:'ihn'};
// ---------- Haltungen ausserhalb des Kampfs
const HIP={aL:[.235,-.395,.03],aR:[-.235,-.395,.03],pl:{L:[1,.05,-.45],R:[-1,.05,-.45]},on:{L:['me','torso',.17,1.20,[-.25,-.30,1],.34],R:['me','torso',.17,-1.20,[.25,-.30,1],.34]}},
 REL={aL:[.27,-.70,.06],aR:[-.27,-.70,.06],fd:{L:[0,-1,.15],R:[0,-1,.15]},bk:{L:[1,0,.1],R:[-1,0,.1]},pl:{L:[.3,0,-1],R:[-.3,0,-1]},gp:.4},
 WIN={aL:[.36,.52,.06],aR:[-.36,.52,.06],fd:{L:[.1,1,0],R:[-.1,1,0]},bk:{L:[0,0,-1],R:[0,0,-1]},pl:{L:[1,.0,.15],R:[-1,.0,.15]},gp:.12};
const idle=(P,t,k=1)=>{P.s[0]+=.018*Math.sin(t*1.9)*k;P.h[1]+=.10*Math.sin(t*.43)*k;P.h[0]+=.03*Math.sin(t*.61);P.r[2]+=.012*Math.sin(t*.7);P.p[0]+=.008*Math.sin(t*.7);P.aL[1]+=.006*Math.sin(t*1.9);P.aR[1]+=.006*Math.sin(t*1.9);return P;};
const cp=o=>({...o,aL:[...o.aL],aR:[...o.aR]});
function freePose(){
  const t=G.T,k=G.free;let A,B;
  A=STAND(0,0,0);B=STAND(0,60,0);if(k==='wipe'){const w=G.w>=0,z=Math.sin(t*7)*.10,Wp=idle(STAND(0,-.52,0,cp(REL)),t),Lp=idle(STAND(.02,.02,0,cp(REL)),t+2);Wp.s[0]=.16;Wp.on={R:['opp','torso',.66+Math.cos(t*7)*.10,3.14+z*2.2,[.25,.75,.5],.06]};Wp.h[0]=.12;Lp.h[0]=.22;Lp.s[0]=.10;[A,B]=w?[Wp,Lp]:[Lp,Wp];}
  duel.pose=[A,B];
}
function refUp(dt){
  // Kampfrichter bleibt der Kamera gegenüber und beugt sich zum Geschehen
  if(show_.length||G.free==='wipe'){ref.r.root.visible=false;return;}ref.r.root.visible=true;
  // Immer hinter den Schwingern auf einem Kreis gehen: nie im Bild davor, nie durch sie hindurch
  const c=duel.mid(),ca=Math.atan2(cam.P.x-c.x,cam.P.z-c.z),TW=PI*2,wa=PI-.62,wr=2.35;let rx=ref.pos.x-c.x,rz=ref.pos.z-c.z,rr=Math.hypot(rx,rz)||wr,ra=((Math.atan2(rx,rz)-ca)%TW+TW)%TW;
  if(ra<1.15||ra>TW-1.15||rr>5){ra=wa;rr=wr;}else{const da=wa-ra,k=Math.min(1,dt*1.7),far=Math.abs(da)*rr+Math.abs(wr-rr);if(far>.45||ref.mv){ref.mv=far>.1;const mx=dt*2.4/wr;ra+=Math.max(-mx,Math.min(mx,da*k));rr+=(wr-rr)*k;}}
  rr=Math.max(rr,2.1);ref.pos.set(c.x+Math.sin(ca+ra)*rr,0,c.z+Math.cos(ca+ra)*rr);
  const yaw=Math.atan2(c.x-ref.pos.x,c.z-ref.pos.z),cr=(duel.mode==='ground'||duel.mode==='throw')?1:.45,up=G.refUp||0;ref.cr=lp(ref.cr??0,cr*(1-up),1-Math.exp(-dt*5));const k=ref.cr,P=STAND(ref.pos.x,ref.pos.z,yaw,cp(REL));
  P.p[1]=lp(.955,.80,k);P.s[0]=.05+.55*k;P.r[0]=.22*k;P.h[0]=-.35*k;for(const s of['L','R']){const q=s==='L'?1:-1;P['a'+s]=[q*lp(.27,.20,k),lp(-.70,-.58,k),lp(.06,.30,k)];}
  if(up){P.aR=[lp(P.aR[0],-.22,up),lp(P.aR[1],.62,up),.1];P.fd={L:P.fd.L,R:[0,lp(-1,1,up),.15]};P.pl={L:P.pl.L,R:[-1,.1,.2]};P.gp=.05;}idle(P,G.T);
  solo.apply(ref,P,null,dt,true,true);ref.lim.body.snap();solo.apply(ref,P,null,dt,true,false,true);ref.lim.body.snap();solo.hands(ref,P,null,dt);ref.lim.fresh=false;ref.lim.n++;ref.fig.live(dt);
}
// ---------- Kamera
const half=()=>Math.tan(cam.F*PI/360);
function dist(w,h){const a=W/H;return Math.max(w/(half()*a),h/half()*(a>1?1.22:1));}
// ---------- Mimik je nach Situation
function lookAt(f,p){const h=f.r.wp.head,v=p.clone().sub(h).applyQuaternion(f.r.wq.head.clone().invert()).normalize();f.gx=cl(v.x*1.6,-1,1);f.gy=cl(v.y*1.4,-1,1);}
function faces(){
  const[a,b]=duel.F,p=G.ph,w=G.w,push=G.taps.filter(t=>G.T-t<.7).length,A=m=>mo(a,m),B=m=>mo(b,m);if(show_.length)return;
  if(p==='fight'){A(G.kr<24?'muede':push>=2||G.p<-45?'biss':'fokus');B({normal:'fokus',holt:'fokus',drueckt:'biss',muede:'muede',lauert:'ruhig',wackelt:'staunen',zieht:'fokus',setzt:'wut'}[G.os]);}
  else if(p==='qte'){const at=G.q.k==='atk';(at?A:B)(G.q.i?'wut':'biss');(at?B:A)(G.q.i?'schmerz':'staunen');}
  else if(p==='throw'||p==='replay'){const at=duel.att===0,l=duel.u>duel.th.land-.05;(at?A:B)(l?'biss':'wut');(at?B:A)(l?'schmerz':'staunen');}
  else if(p==='ground'){A('biss');B('biss');}
  else if(p==='pin'||p==='pin0'||p==='res0'){const e=G.pt>.9;A(w>0?(e?'lachen':'biss'):w<0?'schmerz':'muede');B(w<0?(e?'lachen':'biss'):w>0?'schmerz':'muede');}
  else if(p==='result'){A(w>0?'lachen':w<0?'muede':'ruhig');B(w<0?'lachen':w>0?'muede':'ruhig');}
  lookAt(a,b.r.wp.head);lookAt(b,a.r.wp.head);
}
/** Mienen nicht flackern lassen */
function mo(f,m){if(f.mo===m){f.mt=0;return;}f.mt=(f.mt||0)+1;if(f.mt>5||!f.mo){f.mo=m;f.mt=0;f.fig.setMood(m);}}
// ---------- Kamera (Einstellungen)
function camera(dt){
  const c=duel.c,t=G.T,p=G.ph,ls=W>H;let az,el,d,ty=.78,f=46,k=3.2,off=ls?0:.05,look=null,wide=1;
  const y=duel.yaw-PI/2,m=duel.mode==='throw'||duel.mode==='ground'?duel.mid():c;
  cam.F=44;
  if(p==='fight'){az=y+.36+.10*Math.sin(t*.21);el=.075+.02*Math.sin(t*.3);ty=.66;const b=band(1.52,.86-.05*G.ex);d=b.d;off=b.off;}
  else if(p==='qte'){cam.F=44;az=y+.36+(G.q.k==='def'?-.30:.36)*sm(G.q.age*1.2);el=.09;ty=.80;const b=band(1.86,.82);d=b.d;off=b.off;k=4.5;}
  else if(p==='throw'){cam.F=44;az=y+.36+(G.thA||0);el=.12;d=dist(.98,.95);ty=lp(.75,.45,sm(duel.u/duel.th.land));k=5;look=m;}
  else if(p==='ground'){cam.F=42;az=y+.2+.35*Math.sin(t*.3);el=.34;ty=.32;look=m;k=4;const b=band(1.25,1.0);d=b.d;off=b.off;}
  else if(p==='pin'){cam.F=38;az=y+.9+t*.12;el=.26;d=dist(.98,.8);ty=.28;look=m;k=2.2;}
  else if(p==='replay'){const r=G.rp;cam.F=36;az=y+(r.i?PI*.62:-.75)+r.t*.10;el=r.i?.42:.05;d=dist(1.05,1.0);ty=lp(.8,.4,sm(duel.u/duel.th.land));look=m;k=r.cut?1e3:6;r.cut=false;off=0;}
  else if(show_.length){const s=G.sh||{};cam.F=s.F||24;const b=band2(s.h||2.05,s.w||1.3);az=(s.az||0)+(s.sw??.10)*Math.sin(t*.31);el=s.el??.035;ty=s.ty??((s.h||2.05)/2-.06);d=b.d;off=b.off;look=s.at||V();k=2.6;}
  else if(p==='result'){cam.F=40;az=duel.yaw+1.72+.14*Math.sin(t*.2);el=.05;d=dist(.76,1.10);ty=1.16;off=ls?0:.17;k=2.2;}
  else{az=.3;el=.1;d=5;}
  
  const L=look||c;cam.TT.set(L.x,ty+GY,L.z);cam.P.set(L.x+Math.sin(az)*Math.cos(el)*d*wide,Math.max(.32,ty+GY+Math.sin(el)*d),L.z+Math.cos(az)*Math.cos(el)*d*wide);cam.O=off;cam.sx=ls&&(show_.length||p==='result')&&!panel.hidden?.22:0;
  const e=1-Math.exp(-dt*k);
  // Umkreisen statt Durchfahren: Winkel und Abstand getrennt dämpfen
  const v0=cam.p.clone().sub(cam.t),a0=Math.atan2(v0.x,v0.z),r0=Math.hypot(v0.x,v0.z),v1=cam.P.clone().sub(cam.TT),a1=Math.atan2(v1.x,v1.z),r1=Math.hypot(v1.x,v1.z);let da=a1-a0;da-=Math.round(da/(2*PI))*2*PI;const a=a0+da*e,r=lp(r0,r1,e),yy=lp(v0.y,v1.y,e);cam.t.lerp(cam.TT,Math.min(1,e*1.35));cam.p.set(cam.t.x+Math.sin(a)*r,cam.t.y+yy,cam.t.z+Math.cos(a)*r);cam.f=lp(cam.f,cam.F,e);cam.off=lp(cam.off,cam.O,e);cam.sX=lp(cam.sX||0,cam.sx,e);
  const h=.006,sh=G.shake*G.shake*.11;C.position.copy(cam.p).add(V(Math.sin(t*1.1)*h+Math.sin(t*47)*sh,Math.sin(t*1.37)*h+Math.sin(t*53+1)*sh,Math.sin(t*41+2)*sh));C.fov=cam.f;C.lookAt(cam.t.x,cam.t.y,cam.t.z);C.rotateZ(Math.sin(t*39)*sh*.25);C.setViewOffset(W,H,W*cam.sX,H*cam.off,W,H);C.updateProjectionMatrix();C.updateMatrixWorld();
  ar.shadowAt(L);
}
// freier Bildbereich in Pixeln (oben Anzeige, unten Knöpfe) -> Abstand und Versatz, sodass h Meter hineinpassen
let bandB=190;function band(h,w){const el=$('#ctrl');if(!el.hidden&&el.offsetHeight)bandB=innerHeight-el.getBoundingClientRect().top;const top=($('#hud').hidden?100:$('#state').getBoundingClientRect().bottom)+6,bot=H-bandB-8,f=Math.max(.25,(bot-top)/H);return{d:Math.max(dist(w,0),h/(2*half())/f),off:.5-(top+bot)/2/H};}
/** wie band, aber zwischen Titel und Tafel */
function band2(h,w){const top=(poster&&!$('#ttl').hidden?$('#ttl').getBoundingClientRect().bottom:H*.04)+6,ls=W>H,bot=panel.hidden||ls?H*.965:Math.max(H*.34,panel.getBoundingClientRect().top)-6,f=Math.max(.2,(bot-top)/H);return{d:Math.max(dist(w/2,0)/(ls?.56:1),h/(2*half())/f),off:.5-(top+bot)/2/H};}
const camSnap=()=>{const k=cam;camera(1e3);k.p.copy(k.P);k.t.copy(k.TT);k.off=k.O;camera(1e3);};
// ---------- Anzeige
const memo={},set=(k,v,f)=>{if(memo[k]!==v){memo[k]=v;f(v);}};
$('#moves').innerHTML=MOVES.map((m,i)=>`<button class="mv" data-i="${i}"><i></i><svg viewBox="0 0 24 24">${m.i}</svg><b>${m.n}</b></button>`).join('');
$('#tug').insertAdjacentHTML('beforeend',MOVES.filter(m=>m.min>0).map(m=>`<u style="left:${50+m.min/2}%"></u>`).join(''));
const mvE=[...document.querySelectorAll('.mv')],E={kr:$('#kr'),fill:$('#fill'),knob:$('#knob'),state:$('#state'),stS:$('#state span'),zone:$('#qz'),core:$('#qc'),mark:$('#qm'),bar:$('#qf'),qte:$('#qte')};
function hud(){
  const f=['fight','qte','ground'].includes(G.ph);set('hud',f||(G.ph==='throw'&&!G.rp),v=>$('#hud').hidden=!v);set('ctrl',f,v=>$('#ctrl').hidden=!v);if(!f)return;
  const g=G.ph==='ground',q=G.ph==='qte'?G.q:null;
  set('time','0:'+String(Math.ceil(G.t)).padStart(2,'0'),v=>{$('#time').textContent=v;$('.clock').classList.toggle('hot',G.t<=10);if(G.t<=5&&G.t>0&&G.ph==='fight')audio.count();});
  E.kr.style.transform=`scaleX(${G.kr/100})`;set('krl',G.kr<25,v=>E.kr.parentNode.classList.toggle('low',v));const x=(G.vp+100)/200;E.fill.style.transform=`scaleX(${x})`;E.knob.style.transform=`translateX(${x*100}%)`;
  set('os',G.ph==='fight'?G.os+(G.tut&&G.os==='normal'?'|'+G.tut.i:''):'',v=>{const k=v.split('|'),o=k[1]&&TUT[k[1]]?[TUT[k[1]].h,'']:OSL[k[0]]||['',''];E.stS.textContent=o[0];E.state.dataset.c=o[1];E.state.classList.remove('pop');void E.state.offsetWidth;E.state.classList.add('pop');});
  set('cm',q?(q.k==='atk'?'now':'two'):g?'gnd':'std',v=>{$('#moves').hidden=$('.acts').hidden=v!=='std';$('#now').hidden=v!=='now';$('#two').hidden=v!=='two'&&v!=='gnd';$('#two').classList.toggle('gnd',v==='gnd');});
  if(G.ph==='fight'){MOVES.forEach((m,i)=>{const ok=G.p>=m.min&&G.lock<=0&&G.kr>=m.cost,fit=ok&&m.fit.split(',').includes(G.os);set('m'+i,(ok?1:0)+(fit?2:0)+(G.lock>0||G.kr<m.cost?4:0),v=>{const c=mvE[i].classList;c.toggle('ready',!!(v&1)&&!(v&2));c.toggle('fit',!!(v&2));c.toggle('off',!!(v&4));});const b=mvE[i].firstChild,pr=m.min<0?1:cl((G.p+20)/(m.min+20));b.style.transform=`scaleY(${pr})`;});
    set('ph',G.os==='drueckt'&&G.pullCd<=0,v=>$('#pull').classList.toggle('hot',v));set('po',G.pullCd>0,v=>$('#pull').classList.toggle('off',v));set('pn',G.os==='zieht',v=>$('#push').classList.toggle('no',v));}
  if(q&&q.k==='def')set('sd',q.side,v=>{$('#tl').classList.toggle('go',v<0);$('#tr').classList.toggle('go',v>0);});
  if(g)set('sd','g'+G.gnd.nx,()=>{$('#tl').classList.toggle('go',G.gnd.nx<0);$('#tr').classList.toggle('go',G.gnd.nx>0);});
}
function qteUI(){
  const q=G.ph==='qte'?G.q:null,g=G.ph==='ground'?G.gnd:null;set('qv',!!(q||g&&g.on),v=>E.qte.hidden=!v);if(!q&&!g)return;
  if(q){const pc=v=>v*100+'%';set('qc',q.k,v=>E.qte.className=v);set('qz',q.zw,v=>{E.zone.style.left=pc(HIT-v);E.zone.style.width=pc(v*2);});set('qw',q.cw,v=>{E.core.style.left=pc(HIT-v);E.core.style.width=pc(v*2);});E.mark.style.left=pc(Math.min(1,q.t/q.dur));
    set('ql',q.lab,v=>$('#qlab').textContent=v);set('pp',q.n+':'+q.res.join(),()=>$('#pips').innerHTML=Array.from({length:q.n},(_,i)=>`<i class="${q.res[i]||''}"></i>`).join(''));}
  else{set('qc','gnd'+g.m,()=>E.qte.className='gnd '+(g.m==='def'?'def':''));set('pp','',()=>$('#pips').innerHTML='');set('ql',(g.m==='att'?'Drehen: links, rechts!':'Befreien: links, rechts!'),v=>$('#qlab').textContent=v);E.bar.style.transform=`scaleX(${cl(g.v/100)})`;}
}
let tT=0;function toast(t,c=''){const e=$('#toast');$('#hud').classList.add('msg');clearTimeout(tT);tT=setTimeout(()=>$('#hud').classList.remove('msg'),1050);e.textContent=t;e.className='';void e.offsetWidth;e.className='go '+c;}
// ---------- Kampf-KI
const st=k=>SV.st[k],str=()=>Math.min(1,G.o.str*1.12+.02);
function setOS(s){G.os=s;duel.st.o=s;G.osT={normal:.7+rnd()*.9,holt:.72,drueckt:1.2+rnd()*.6,muede:1.5-str()*.45,lauert:1.4+rnd(),wackelt:1.75-str()*.55,zieht:1.0,setzt:.75-str()*.25}[s];if(s==='setzt'){vib(25);audio.warn();}if(s==='drueckt')audio.grunt(fem()?1.7:.9);G.zh=false;}
function nextOS(){
  if(G.tut)return tutOS();const o=G.o,y=STYLE[o.st],s=G.os;
  if(s==='holt')return setOS('drueckt');if(s==='drueckt')return setOS(G.p<-15&&G.cool<=0&&rnd()<.6?'setzt':'muede');if(s==='setzt'){setOS('normal');return oppAtk();}
  if(s==='normal'||s==='lauert'){const r=rnd(),rate=G.taps.filter(t=>G.T-t<1).length,pa=G.cool>0?0:2.4*y.pa*(G.p<0?1.5:G.p>55?.75:1)*(.7+o.str*.8)*(s==='lauert'?1.4:1),pz=y.pz*(rate>=5?2.2:1);if(r<pa)return setOS('setzt');if(r<pa+pz)return setOS('zieht');if(s==='normal'){if(r<pa+pz+y.pd)return setOS('holt');if(r<pa+pz+y.pd+y.pl)return setOS('lauert');}}
  setOS('normal');
}
function push(){
  if(G.ph!=='fight')return;G.taps.push(G.T);if(G.taps.length>12)G.taps.shift();vib(8);tutEv('push');
  if(G.os==='zieht'){G.p=Math.max(-100,G.p-6);if(!G.zh){G.zh=true;toast('Ins Leere!','bad');vib(40);audio.miss();}duel.st.jolt=.9;return;}
  const ok=G.kr>=4,b=G.os==='muede'||G.os==='wackelt'?1.4:1,re=1-Math.max(0,G.p)/160;G.p=Math.min(100,G.p+(ok?6+st('kraft')*.38:2)*b*re);if(ok)G.kr-=4;duel.st.jolt=Math.min(1,duel.st.jolt+.55);audio.push();if(rnd()<.16)audio.grunt(fem()?1.8:1.05);
  if(rnd()<.6){const f=duel.F[0].feet.R.p;ar.burst(f,3,.5);ar.puff(f,1,.3,.25);}G.exT=Math.min(.55,G.exT+.012);
}
function pull(){
  if(G.ph!=='fight'||G.pullCd>0)return;G.pullCd=1.2;duel.st.jolt=-.9;audio.grab();
  if(G.os==='drueckt'){G.p=Math.min(100,G.p+25-str()*7);setOS('wackelt');duel.st.ojolt=1;toast('Ausgehebelt!');vib([20,30,40]);audio.good();G.exT=.6;tutEv('pull');}
  else if(G.os==='holt'){G.p=Math.max(-100,G.p-5);toast('Zu früh!','bad');}else{G.p=Math.max(-100,G.p-13);toast('Verzogen!','bad');audio.miss();}
}
// ---------- Takt-Ring
const HIT=.70,uAt=(T,i)=>T.b[i]??lp(T.b[T.b.length-1],T.land,.30*(i-T.b.length+1));
const LAB={kurz:['Anreissen','Hochziehen'],huefter:['Eindrehen','Über die Hüfte'],brienzer:['Übergreifen','Abrollen'],uebersprung:['Reinspringen']};
function atk(i){
  const m=MOVES[i];if(G.ph!=='fight')return;if(G.lock>0)return toast('Kurz gesperrt','bad');if(G.p<m.min){toast('Mehr Druck!','bad');vib(20);return;}if(G.kr<m.cost){toast('Zu müde!','bad');vib(20);return;}
  if(G.tut&&!G.tut.atk)return;G.kr-=m.cost;G.att++;const fit=m.fit.split(',').includes(G.os);
  if(!fit&&!['muede','wackelt'].includes(G.os)&&rnd()<str()*.38){toast('Abgeblockt!','bad');audio.miss();G.lock=1.3;G.p=Math.max(-100,G.p-14);duel.st.jolt=1;duel.st.ojolt=.8;vib(40);return;}
  const z=(m.z+cl((G.p-Math.max(0,m.min))/100)*.03+st('technik')*.005)*(1-str()*.42)*(fit?1.22:1),T=THROWS[m.id],nb=T.b.length+(str()>.42?1:0);
  G.q={k:'atk',m,fit,i:0,n:nb,t:0,age:0,dur:m.dur*(1-str()*.32)*(fit?1.08:1),zw:z,cw:z*.34,res:[],lab:LAB[m.id][0],u0:0};G.ph='qte';duel.startThrow(m.id,0);G.thA=.42;setOS('normal');toast(fit?'Passt!':m.n,fit?'gold':'');audio.grab();audio.grunt(fem()?1.8:1);vib(20);
}
function oppAtk(){
  const[id,n]=OMV[rnd()*OMV.length|0],z=(.092+(G.p+100)/200*.04+st('stand')*.006)*(1.08-str()*.42);
  G.q={k:'def',id,mn:n,side:rnd()<.5?-1:1,i:0,n:2,t:0,age:0,dur:1.10-str()*.36,zw:z,cw:z*.4,res:[],lab:'',u0:0};G.q.lab=n+': '+(G.q.side<0?'links!':'rechts!');G.ph='qte';duel.startThrow(id,1);G.thA=-.35;G.cool=3;audio.warn();vib([30,40,30]);G.exT=.55;
}
function tapQ(side){
  const q=G.q;if(!q||G.ph!=='qte')return;const X=q.t/q.dur,e=Math.abs(X-HIT),ok=q.k==='atk'||side===q.side,r=ok&&e<=q.cw?'perfect':ok&&e<=q.zw?'good':'miss';if(q.t<.10&&r==='miss')return;q.res[q.i]=r;q.near=ok&&e<=q.zw*1.9;
  if(r==='perfect'){audio.gold();vib(30);G.flash=.10;}else if(r==='good'){audio.good();vib(18);}else{audio.miss();vib(60);}
  if(q.k==='atk'){
    if(r==='miss'){const late=q.i>0;toast(late?'Konter!':'Abgewehrt!','bad');back(late?-40:Math.max(-60,G.p-24));if(!G.tut&&rnd()<cl(G.o.ag+(late?.25:-.15)))setTimeout(()=>{if(G.ph==='fight'&&!G.paused)oppAtk();},420);return;}
    if(++q.i>=q.n){if(r!=='perfect'&&!q.res.includes('perfect')&&!q.fit&&!G.tut&&rnd()<str()*.75){toast('Entwunden!','bad');audio.ooh();back(-10);return;}return launch(r==='perfect'?'platt':'ground',1);}step(q,.88,.93);q.lab=LAB[q.m.id][q.i]||'Nachsetzen';audio.grab();audio.grunt(fem()?1.9:1.1);
  }else{
    if(r!=='miss'){toast(r==='perfect'?'Gekontert!':'Abgewehrt!',r==='perfect'?'gold':'');const pf=r==='perfect';back(pf?Math.max(32,G.p):Math.max(G.p,4));G.cool=2.6;if(pf){SV.kont++;setOS('wackelt');}G.exT=.6;tutEv('def');return;}
    if(++q.i>=q.n){if(G.tut){back(0);return tutEv('defFail');}return launch(q.near||rnd()<.25+st('stand')*.03?'ground':'platt',-1);}step(q,.86,.95);q.side=rnd()<.5?-1:1;q.lab=(q.side<0?'Links':'Rechts')+' halten!';audio.warn();
  }
}
function step(q,d,z){q.t=0;q.dur*=d;q.zw*=z;q.cw*=z;q.u0=duel.u;}
function back(p){G.p=p;G.q=null;G.ph='fight';duel.go('stance',.42);G.lock=1.1;setOS('normal');duel.st.ojolt=.8;}
function launch(kind,w){
  G.k={kind,w,mv:G.q.k==='atk'?G.q.m.n:G.q.mn,id:duel.tn,u:duel.u};G.q=null;G.ph='throw';G.rp=null;duel.belly=kind==='ground'?1:0;G.landed=false;audio.whoosh();audio.grunt(fem()?1.7:.95);audio.crowd(.8);G.exT=.85;
}
const BOOM=['WUMM!','RUMMS!','TÄTSCH!','PÄNG!'];let bT=0;
/** Lautmalerei am oberen Bildrand, nie vor den Figuren */
function boom(p){const e=$('#boom');e.firstElementChild.textContent=p>=1?'PLATT!':BOOM[Math.random()*BOOM.length|0];e.className='';void e.offsetWidth;e.className='go'+(p>=1?' big':'');$('#hud').classList.add('msg');$('#toast').className='';clearTimeout(bT);bT=setTimeout(()=>e.className='',1150);}
function landFx(p=1){
  const T=duel.th,L=duel.F[duel.att===0?1:0],Wn=duel.F[duel.att],c=L.r.wp.spine3.clone();c.y=.13;const h=L.r.wp.pelvis,d=L.r.wp.head;ar.burst(c,qual().lo?70:130,1.15*p);ar.puff(c,7,.8,.34);ar.stamp(c.x,c.z,.34,1,.26,0);ar.stamp(h.x,h.z,.26,.9,.22,0);ar.stamp(d.x,d.z,.13,.8,.13,0);audio.slam(p);vib([90,40,50]);G.shake=1*p;G.flash=.16;
  L.fig.ch.uDust.value=Math.min(2,Math.max(1.55,L.fig.ch.uDust.value+.35));Wn.fig.ch.uDust.value=Math.min(1.5,Math.max(1.15,Wn.fig.ch.uDust.value));if(!G.rp)boom(p);
}
function toGround(){const w=G.k.w;G.ph='ground';G.gnd={m:w>0?'att':'def',v:w>0?8:14,t:3.6,on:true,nx:1,r:0,st:'on'};duel.gr.r=0;duel.gr.sh=1;duel.go('ground',.25);toast(w>0?'Nicht platt!':'Am Boden!',w>0?'':'bad');}
function tapG(side){const g=G.gnd;if(!g||!g.on)return;const ok=G.kr>=2;g.v+=(side===g.nx?(ok?9:5):2.2)*(g.m==='def'?1+st('stand')*.04:1+st('kraft')*.04);if(side===g.nx)g.nx=-g.nx;if(ok)G.kr-=2;vib(8);audio.push();if(rnd()<.2)audio.grunt(1);const c=duel.mid();ar.burst(V(c.x,.15,c.z),4,.6);if(rnd()<.4)ar.puff(c,1,.5,.25);}
function ground(dt){
  const g=G.gnd;
  if(g.st==='on'){g.t-=dt;if(!G.tut)G.t=Math.max(0,G.t-dt);G.kr=Math.min(100,G.kr+10*dt);g.v=Math.max(0,g.v-(14+str()*36)*dt);const tr=g.m==='att'?g.v/100*.40:(1-g.t/3.6)*.42*(1-g.v/130);duel.gr.r=lp(duel.gr.r,tr,1-Math.exp(-dt*8));
    if(g.v>=100){g.on=false;if(g.m==='att'){g.st='roll';toast('Gedreht!','gold');audio.gold();}else up('Befreit!');}else if(g.t<=0){g.on=false;if(g.m==='att')up('Entwischt!');else{g.st='roll';}}}
  else if(g.st==='roll'){duel.gr.r=Math.min(1,duel.gr.r+dt*1.8);if(duel.gr.r>=1){g.st='x';duel.belly=0;duel.gr.sh=0;landFx(.7);const w=g.m==='att'?1:-1;if(G.tut){up('');audio.roar(.6);return tutEv('land');}if(w>0)SV.boden++;finish(w,w>0?9.75:lossN(),G.k.mv);}}
}
function up(t){if(t)toast(t);G.gnd=null;G.ph='fight';duel.go('stance',.9);G.p=0;G.cool=2.2;G.lock=.8;setOS('normal');duel.gr.sh=0;}
const gestN=()=>8.75+.25*Math.min(2,G.att),lossN=()=>G.att?8.75:8.5;
function finish(w,note,mv){
  G.w=w;G.note=note;G.mv=mv;G.ph=w?'pin':'pin0';G.pt=0;G.k=G.k||{};G.gnd&&(G.gnd.on=false);G.canRp=!!(w&&G.k.kind==='platt');
  if(w>0){if(!G.tut){SV.win++;SV.mv[mv]=(SV.mv[mv]||0)+1;if(note===10)SV.platt++;}audio.roar(1);G.exT=1;}else if(w<0){audio.ooh();audio.roar(.5);G.exT=.6;}else{toast('Gestellt');audio.roar(.35);G.exT=.35;}
  if(G.mode!=='quick')G.res.push({n:onm(G.o),w,note,mv,sg:G.sg});
}
// ---------- Update
function update(rt){
  const dt=rt*G.ts;G.T+=dt;
  if(G.ph==='fight'){const y=STYLE[G.o.st];if(!G.tut)G.t-=dt;G.lock=Math.max(0,G.lock-dt);G.pullCd=Math.max(0,G.pullCd-dt);G.cool-=dt;
    if(G.t<=0){G.t=0;finish(0,gestN(),'');}
    else{G.osT-=dt;if(G.osT<=0)nextOS();if(G.ph==='fight'){const f=(13+str()*34)*(1-st('stand')*.025)*OSM[G.os]*(1+.15*Math.sin(G.T*1.7))*(1+Math.max(0,G.p)/100*.55)*(G.tut?.45:1);G.p=Math.max(G.tut?-30:-100,G.p-f*dt);G.kr=Math.min(100,G.kr+(17+st('ausdauer')*1.3+G.ex*5)*dt);
      if(!G.tut&&G.os!=='wackelt'&&G.os!=='muede'&&(G.p<=-100&&G.cool<=0||G.p<-25&&G.cool<=0&&rnd()<G.o.ag*y.ax*.55*(G.os==='drueckt'?1.8:1)*dt))oppAtk();}}
    G.exT=lp(G.exT,.24+Math.max(0,G.p)*.002,dt*.4);}
  else if(G.ph==='qte'){const q=G.q;q.t+=dt;q.age+=dt;const x=q.t/q.dur;duel.u=lp(q.u0,uAt(duel.th,q.i),sm(Math.min(1,x/HIT)));if(x>HIT+q.zw+.02)tapQ(q.k==='atk'?0:-q.side);}
  else if(G.ph==='throw'){const T=duel.th,pl=G.k.kind==='platt',near=duel.u>T.land-.34&&duel.u<T.land-.05;G.ts=lp(G.ts,near&&pl?.30:1,1-Math.exp(-rt*14));duel.u=Math.min(T.end,duel.u+dt);
    if(!G.landed&&duel.u>=T.land){G.landed=true;G.ts=1;landFx(pl?1:.75);if(pl)finish(G.k.w,G.k.w>0?10:lossN(),G.k.mv);}else if(!pl&&duel.u>=T.end)toGround();}
  else if(G.ph==='ground')ground(dt);
  else if(G.ph==='pin'||G.ph==='pin0'){G.pt+=rt;if(duel.mode==='throw')duel.u=Math.min(duel.th.end,duel.u+dt);if(G.ph==='pin0'&&duel.mode!=='stance')duel.go('stance',.8);G.refUp=sm((G.pt-.7)*2);
    if(G.pt>(G.w?2.3:1.5)){if(G.canRp&&!TEST)replay();else jubel();}}
  else if(G.ph==='replay'){const r=G.rp;r.t+=rt;const T=duel.th;const near=duel.u>T.land-.25&&duel.u<T.land+.05;G.ts=1;duel.u+=rt*(near?.16:.42);if(!r.l&&duel.u>=T.land){r.l=true;ar.burst(V(duel.F[duel.att?0:1].r.wp.spine3.x,.14,duel.F[duel.att?0:1].r.wp.spine3.z),80,1);ar.puff(duel.mid(),5,.9,.5);audio.slam(.45);G.shake=.35;}
    if(duel.u>=T.land+.22){if(r.i===0){r.i=1;r.t=0;r.cut=true;r.l=false;duel.u=0;duel.blend=1;}else jubel();}}
  else if(G.ph==='jubel'){G.pt+=rt;if(G.pt>2.7)result();}
  else if(G.ph==='end'&&G.rank>0){G.cf=(G.cf||0)-rt;if(G.cf<=0){G.cf=2.4;ar.confetti(G.sh?.at);}}
  if(G.tut)tutUp(dt);
  G.vp=lp(G.vp,G.p,1-Math.exp(-dt*11));duel.st.p=G.vp/100;duel.yT=1.45+.38*Math.sin(G.T*.10);if(duel.mode==='stance')duel.yaw=lp(duel.yaw,duel.yT,1-Math.exp(-dt*.5));
  G.ex=lp(G.ex,G.exT,1-Math.exp(-rt*2));ar.ex.value=G.ex;audio.crowd(poster?.10:G.ex);if(G.ph==='pin')G.exT=lp(G.exT,.7,rt*.2);
  G.shake=Math.max(0,G.shake-rt*2.2);G.flash=Math.max(0,G.flash-rt*.9);
  if(show_.length){for(const[f]of show_)f.update(dt,G.lx||0,G.ly||0);}else{if(duel.mode==='free')freePose();faces();duel.update(dt);}refUp(dt);ar.update(dt,G.T);
  // fehlende Mienen nebenbei zeichnen, eine pro Bild
  if(wantPrep.length&&(G.pk=(G.pk||0)+1)%3===0){const m=wantPrep[0];const a=duel.F[0].fig.prep([m]);if(!a&&!duel.F[1].fig.prep([m]))wantPrep.shift();}
}
let last=0,acc=0,fr=0,slow=0;
function loop(t){
  requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const rt=Math.min(.05,Math.max(.001,raw));if(G.paused||document.hidden)return;
  update(rt);camera(rt);hud();qteUI();
  const u=post.u;u.time.value=(t*.001)%10;u.flash.value=G.flash*1.6;u.rad.value=lp(u.rad.value,G.ph==='throw'&&!G.landed?.62:G.ph==='jubel'?.34:G.ph==='replay'?.30:G.ph==='qte'?.18:0,Math.min(1,rt*8));u.fade.value=lp(u.fade.value,G.fade??1,1-Math.exp(-rt*12));if(Math.abs(u.fade.value-(G.fade??1))<.004)u.fade.value=G.fade??1;u.ctr.value.set(.5,.5+cam.off);
  lights();if(!(TEST&&window.X.nr))post.render(S,C);
  // Auflösung nur senken, wenn wirklich die Grafikeinheit bremst (nicht, wenn der Stromsparmodus die Bildrate deckelt)
  if(raw<.25&&SV.set.q==='auto'&&!TEST){acc+=raw;if(++fr>=80){const ms=acc/fr*1000;acc=fr=0;if(ms>30||scale<1){const g=gpuMs(1);if(g>27&&scale>MINS){scale=Math.max(MINS,scale*.88);resize();}else if(g<17&&scale<1&&slow++>2){slow=0;scale=Math.min(1,scale*1.1);resize();}}}}
}
/** echte Rechenzeit der Grafikeinheit: Bild zeichnen und auf das Ergebnis warten */
const MINS=.62,px4=new Uint8Array(4);
function gpuMs(n){const g=R.getContext(),a=[];for(let i=0;i<n;i++){const t=performance.now();post.render(S,C);R.setRenderTarget(null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px4);a.push(performance.now()-t);}return a.sort((x,y)=>x-y)[n>>1];}
function tune(){if(SV.set.q!=='auto'||TEST)return;gpuMs(2);for(let k=0;k<2;k++){const m=gpuMs(3);if(m<=25)break;const n=Math.max(MINS,scale*Math.sqrt(24/m));if(n>=scale-.01)break;scale=n;resize();}}
const cut=f=>{G.fade=0;setTimeout(()=>{f();ar.D.forEach(d=>d.l=0);duel.F.forEach(x=>{x.off.set(0,0,0);x.sw.L=x.sw.R=0;});camSnap();G.fade=1;},230);};
// ---------- Tafeln
const X='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>',panel=$('#panel');let acts={};
function show(h,a={},c=''){panel.className=c;panel.innerHTML=h;panel.hidden=false;panel.scrollTop=0;panel.style.animation='none';void panel.offsetWidth;panel.style.animation='';acts=a;}
const hide=()=>{panel.hidden=true;acts={};};
panel.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;audio.init(SV.set);audio.ui();acts[b.dataset.a]?.(b.dataset.v,b);});
const title=(a,b='')=>{$('#ttl').hidden=!a;if(a){$('#ttl h1').textContent=a;$('#ttl p').textContent=b;}};
const head=(t,s='')=>`<div class="head"><div><h2>${t}</h2>${s?`<p class="mut">${s}</p>`:''}</div><button class="x" data-a="x" aria-label="Zurück">${X}</button></div>`;
const fm=n=>n.toFixed(2),tot=()=>G.res.reduce((a,r)=>a+r.note,0),dots=s=>{const n=Math.max(1,Math.round(s*5.2));return'●'.repeat(n)+'○'.repeat(5-n);};
const bgOf=i=>CAST[i].bg.join('|');
function menu(){
  G.ph='menu';G.free='';G.tut=null;$('#skip').hidden=true;$('#bars').className='';duel.mode='free';duel.blend=1;G.exT=.16;G.q=G.gnd=null;G.ts=1;muni(false);dust0();const r=SV.run,f=r&&FESTE[r.f],me=duel.F[0].fig;
  stage(true,bgOf(SV.me));me.setMood('ruhig');show3([[me,'',0,0,-.10]]);G.sh={h:2.10,w:1.35};title('Schwingfest',SV.kr?`${SV.kr} ${SV.kr===1?'Kranz':'Kränze'}, ${Object.keys(SV.fs).length} von 4 Festsiegen`:'Vom Dorfschwinget zum Eidgenössischen');
  if(audio.ready&&SV.set.mu)audio.music(true);
  show(`<button class="btn col" data-a="go">${r?`Weiterschwingen<small>${f.n}, ${r.res.length+1}. Gang</small>`:SV.tut?'Karriere':'Losschwingen'}</button>
  <div class="g2"><button class="b2" data-a="fig">Figur wählen</button><button class="b2" data-a="quick">Einzelgang</button></div><div class="g3"><button class="b2" data-a="train">Training${SV.pts?` (${SV.pts})`:''}</button><button class="b2" data-a="troph">Gaben</button><button class="b2" data-a="opt">Mehr</button></div>`,
  {go:()=>r?resume():SV.tut?career():SV.sel?tutStart():pick(1),quick,train,fig:()=>pick(0),troph,opt},'menu');
}
/** Figurenwahl */
function pick(firstTime){const lockd=!!SV.run;let g='';const dr=()=>{const c=CAST[SV.me],me=duel.F[0].fig;stage(true,bgOf(SV.me));title(c.name,c.line);show3([[me,g,0,0,-.10]]);G.sh={h:g?2.35:2.15,w:g==='arme'?1.9:g?1.35:1.15};
   show(`<div class="who">${CAST.map((q,i)=>`<button data-a="w" data-v="${i}" class="${i===SV.me?'on':''}" style="background:${q.bg[0]}" aria-label="${q.name}" ${lockd&&i!==SV.me?'disabled':''}><img alt="" src="assets/p${i}.webp"></button>`).join('')}</div>${lockd?'<p class="mut">Während eines Fests bleibst du bei dieser Figur.</p>':''}
   <h3>Hemd</h3><div class="sws"><button class="sw ${SV.shirt<0?'on':''}" data-a="h" data-v="-1" style="background:${c.shirt}" aria-label="Eigenes Hemd"></button>${SHIRTS.map((q,i)=>q[0]===c.shirt?'':`<button class="sw ${SV.shirt===i?'on':''}" data-a="h" data-v="${i}" style="background:${q[0]}" aria-label="${q[4]}"></button>`).join('')}</div>
   <div class="g2"><button class="b2" data-a="z">Zwilch: ${(SV.zw===2||!SV.zw&&c.zw!==LEINEN)?'braun':'Leinen'}</button><button class="b2" data-a="g">Siegergeste zeigen</button></div><button class="btn" data-a="x">${firstTime?'Mit '+c.name+' starten':'Fertig'}</button>`,
   {w:v=>{if(+v===SV.me)return;SV.me=+v;SV.shirt=-1;SV.zw=0;g='';save();OPP=foes(SV.me);mkMe();setOpp(OPP[0]);G.fig0();},h:v=>{SV.shirt=+v;save();mkMe();setOpp(G.o);G.fig0();},z:()=>{const n=(SV.zw===2||!SV.zw&&c.zw!==LEINEN);SV.zw=n?1:2;save();mkMe();G.fig0();},g:()=>{const L=['faeuste','faust','arme','knie'];g=L[(L.indexOf(g)+1)%4];duel.F[0].fig.setMood(g==='knie'?'jubel':g==='faust'?'biss':'lachen');dr();},x:()=>{SV.sel=1;save();firstTime?tutStart():menu();}},'fig');};G.fig0=()=>{duel.F[0].fig.setMood('ruhig');dr();};dr();}
function career(){title('');show(head('Karriere','Gewinn einen Kranz, um das nächste Fest freizuschalten.')+FESTE.map((f,i)=>{const lock=i>0&&!SV.done[FESTE[i-1].id],b=SV.best[f.id];return`<button class="fx ${lock?'lock':''}" data-a="f" data-v="${i}" ${lock?'disabled':''}><span class="im" style="background-image:url(assets/fest_${f.id}.webp)"></span><span><b>${f.n}</b><span>${f.g} Gänge ${f.o}</span></span><em>${SV.fs[f.id]?'Festsieg':SV.done[f.id]?'Kranz':lock?'Gesperrt':''}${b?`<br>${fm(b)}`:''}</em></button>`;}).join(''),{x:menu,f:i=>startFest(+i)},'full');}
async function startFest(i){const f=FESTE[i];SV.run={f:i,res:[]};save();G.mode='career';G.F=f;G.res=[];G.gi=0;audio.music(false);audio.alphorn();setMood(f.mood);ar.resetTracks();
  show(`<h2>${f.n}</h2><p class="mut">${f.g} Gänge ${f.o}.</p><div class="kp two2"><div><b>${fm(f.kr)}</b><span>Punkte für den Kranz</span></div><div><b>${fm(f.sg)}</b><span>Punkte für den Schlussgang</span></div></div><p>Wer den Schlussgang gewinnt, holt den Festsieg und als Preis: <b>${f.preis}</b>.</p><button class="btn" data-a="go">Zum 1. Gang</button>`,{go:()=>cut(intro)});}
async function resume(){const r=SV.run;G.mode='career';G.F=FESTE[r.f];G.res=r.res.slice();G.gi=G.res.length;audio.music(false);setMood(G.F.mood);cut(intro);}
function quick(){peek();let o=G.qo??4,m=G.qm||'gold';const M=[['morgen','Morgen'],['tag','Mittag'],['gold','Abendsonne'],['abend','Dämmerung']];const dr=()=>{const s=panel.querySelector('.scr')?.scrollLeft||0;show(head('Einzelgang')+`<h3>${ttl().g}</h3><div class="scr">${OPP.map((q,i)=>`<button data-a="o" data-v="${i}" class="${i===o?'on':''}"><b>${onm(q)}</b><span>${STYLE[q.st][fem()?'nf':'n']}</span><span class="dl">${dots(q.str)}</span></button>`).join('')}</div><h3>Stimmung</h3><div class="g4">${M.map(([k,n])=>`<button class="b2 ${k===m?'on':''}" data-a="m" data-v="${k}" style="font-size:15px;padding:6px 2px;font-stretch:80%">${n}</button>`).join('')}</div><button class="btn" data-a="go">Ins Sägemehl</button>`,{x:menu,o:v=>{o=G.qo=+v;dr();},m:v=>{m=G.qm=v;dr();},go:async()=>{G.mode='quick';G.qi=o;audio.music(false);setMood(m);cut(intro);}});panel.querySelector('.scr').scrollLeft=s;};dr();}
const peek=()=>{title('');const h=duel.F[0].fig.ch.eyeP.y;G.sh={h:.66,w:.72,ty:h+.03,F:20,sw:.05};};
function train(){peek();const dr=()=>{const s=panel.scrollTop;show(head('Training',`${SV.pts} ${SV.pts===1?'Trainingspunkt':'Trainingspunkte'} frei. Punkte gibt es für jeden Gang, am meisten für Plattwürfe und Kränze.`)+STATS.map(q=>{const l=SV.st[q.id],c=l+1;return`<div class="st"><b>${q.n}</b><span>${q.d}</span><div class="lv">${Array.from({length:10},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div><button data-a="u" data-v="${q.id}" ${l>=10||SV.pts<c?'disabled':''}>${l>=10?'Voll':c+(c===1?' Punkt':' Pkt')}</button></div>`;}).join('')+`<div class="g2"><button class="b2" data-a="tut">Übungsgang</button><button class="b2" data-a="rules">Regeln</button></div>`,{x:menu,tut:tutStart,rules:()=>rules(train),u:k=>{const c=SV.st[k]+1;if(SV.pts>=c){SV.pts-=c;SV.st[k]++;save();audio.gold();dr();}}});panel.scrollTop=s;};dr();}
const ACH=()=>[['Erster Sieg','Gewinne einen Gang',SV.win>0],['Plattwurf','Gewinne mit der Note 10.00',SV.platt>0],['Vier Schwünge','Gewinne mit Kurz, Hüfter, Brienzer und Übersprung',MOVES.every(m=>SV.mv[m.n])],['Bodenspezialist','Dreh fünf Gegner am Boden auf den Rücken',SV.boden>=5],['Konterkönig','Zehn perfekte Abwehren',SV.kont>=10],['Kranzgewinn','Hol deinen ersten Kranz',SV.kr>0],['Makellos','Gewinne alle Gänge eines Fests',SV.rein>0],['Alpenkönig','Gewinne das Eidgenössische',!!SV.fs.eidg]];
const CUP='<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8M10 18h4"/></svg>';
function troph(){title('');show(head('Gabentempel')+`<div class="kp"><div><b>${SV.kr}</b><span>Kränze</span></div><div><b>${SV.win}</b><span>Gänge gewonnen</span></div><div><b>${SV.platt}</b><span>Plattwürfe</span></div></div><h3>Preise</h3>${FESTE.map(f=>`<div class="tr ${SV.fs[f.id]?'':'no'}">${CUP}<div><b>${f.preis}</b><span>Festsieg ${f.n}</span></div></div>`).join('')}<h3>Auszeichnungen</h3>${ACH().map(a=>`<div class="tr ${a[2]?'':'no'}">${CUP}<div><b>${a[0]}</b><span>${a[1]}</span></div></div>`).join('')}`,{x:menu},'full');}
function opt(back=menu){if(typeof back!=='function')back=menu;const s=SV.set,b=(k,n)=>`<button class="b2 ${s[k]?'on':''}" data-a="t" data-v="${k}" aria-pressed="${s[k]}">${n} ${s[k]?'an':'aus'}</button>`;if(back===menu)peek();const dr=()=>show(head('Einstellungen')+`<div class="g3">${b('fx','Ton')}${b('mu','Musik')}${b('vib','Vibration')}</div><h3>Grafik</h3><div class="g4">${[['auto','Auto'],['hoch','Hoch'],['mittel','Mittel'],['tief','Tief']].map(([k,n])=>`<button class="b2 ${s.q===k?'on':''}" data-a="q" data-v="${k}">${n}</button>`).join('')}</div><p class="mut">Auto passt die Auflösung laufend an dein Handy an. Zuschauerzahl und Schatten ändern sich erst beim nächsten Start.</p><div class="g2"><button class="b2" data-a="rules">Regeln</button><button class="b2" data-a="del">Neu beginnen</button></div>`,{x:back,rules:()=>rules(()=>opt(back)),t:k=>{s[k]=!s[k];save();audio.set(s);if(k==='mu')audio.music(s.mu&&G.ph==='menu');if(k==='vib')vib(30);dr();},q:v=>{s.q=v;scale=1;save();resize();dr();},del:()=>show(`<h2>Alles zurücksetzen?</h2><p>Kränze, Training und Auszeichnungen gehen verloren. Das lässt sich nicht rückgängig machen.</p><button class="btn" data-a="y">Ja, neu beginnen</button><div class="g2" style="grid-template-columns:1fr"><button class="b2" data-a="n">Behalten</button></div>`,{y:()=>{const k=SV.set;Object.assign(SV,JSON.parse(JSON.stringify(DEF)),{set:k,sel:0});save();OPP=foes(SV.me);mkMe();setOpp(OPP[0]);menu();},n:()=>opt(back)})});dr();}
function rules(back=menu){show(head('So wird geschwungen')+`<p>Ein Gang ist gewonnen, wenn ${fem()?'deine':'dein'} ${ttl().g} mit beiden Schulterblättern im Sägemehl liegt.</p>
<h3>Druck aufbauen</h3><p>Tippe <b>Drücken</b>, bis der Balken oben blau wird. Jeder Tipp braucht Kraft (gelb). Weicht ${ttl().er} aus, drück nicht, sonst läufst du ins Leere.</p>
<h3>Ziehen</h3><p>Zieh genau dann, wenn ${ttl().er} drückt. Das hebelt ${ttl().ihn} aus und bringt viel Druck.</p>
<h3>Schwung ansetzen</h3><p>Hell heisst bereit, Gold heisst: passt perfekt zur Lage. Tippe, wenn der weisse Strich im farbigen Feld ist. Triffst du am Schluss Gold, ist es ein Plattwurf. Grün führt zum Bodenkampf.</p>
<table><thead><tr><th>Schwung</th><th>Druck</th><th>Passt</th></tr></thead><tbody>${MOVES.map(m=>`<tr><td><b>${m.n}</b></td><td>${m.min>0?'ab '+m.min:'immer'}</td><td>${fem()?m.tip.replace(' er ',' sie '):m.tip}</td></tr>`).join('')}</tbody></table>
<h3>Abwehren und Boden</h3><p>Greift ${ttl().er} an, tippe die rote Seite im richtigen Moment. Am Boden tippst du links und rechts abwechselnd.</p>
<h3>Noten</h3><table><tbody><tr><td>Plattwurf</td><td class="n">10.00</td></tr><tr><td>Sieg am Boden</td><td class="n">9.75</td></tr><tr><td>Gestellt, je nach Angriffen</td><td class="n">8.75 bis 9.25</td></tr><tr><td>Verloren mit oder ohne Angriff</td><td class="n">8.75 / 8.50</td></tr></tbody></table>`,{x:()=>back()},'full');}
// ---------- Gang
function intro(){
  const q=G.mode==='quick',o=OPP[q?G.qi:G.F.opp[G.gi]];if(G.o!==o||q)setOpp(o);G.sg=!q&&G.gi===G.F.g-1&&tot()>=G.F.sg;reset();G.ph='intro';G.free='';duel.mode='free';duel.blend=1;duel.yaw=1.45;duel.c.set(0,0,0);G.exT=G.sg?.6:.25;if(G.sg)audio.alphorn();
  const a=duel.F[0].fig,b=duel.F[1].fig,obg=o.star>=0?CAST[o.star].bg:['#f2ead8','#d9c7a4'];stage(true,bgOf(SV.me)+'|'+obg.join('|'));title('');a.setMood('fokus');b.setMood({D:'biss',L:'ruhig',T:'fokus'}[o.st]);show3([[a,'duell',-.40,0,.32],[b,'duell',.40,-.05,-.32]]);b.t=a.t+1.7;G.sh={h:1.22,w:1.62,ty:1.40,sw:.03,F:20};
  show(`<div class="vs"><b>${CAST[SV.me].name}</b><i>gegen</i><b>${first(o)}</b></div><div class="head"><div><p class="mut" style="margin:0">${q?'Einzelgang':G.sg?'Schlussgang':`${G.gi+1}. Gang, ${G.F.n}`}</p><h2>${onm(o)}</h2><p class="mut" style="margin-top:2px">${ttl().s} aus: ${o.f}</p></div><p class="dl" style="white-space:nowrap" aria-label="Stärke">${dots(o.str)}</p></div><p><b>${STYLE[o.st][fem()?'nf':'n']}.</b> ${STYLE[o.st].d(fem())}</p>${G.sg?`<p><b>Gewinnst du, bist du ${ttl().f}.</b></p>`:!q&&G.gi?`<p class="mut">Du hast ${fm(tot())} Punkte nach ${G.gi} ${G.gi===1?'Gang':'Gängen'}.</p>`:''}<button class="btn" data-a="go">Zusammengreifen</button>`,{go:()=>cut(fight)});
}
const dust0=()=>{for(const f of duel.F)f.fig.ch.uDust.value=f.fig.ch.dust;};
function reset(){G.p=G.vp=0;G.kr=100;G.t=G.sg?50:40;G.att=0;G.cool=2.4;G.lock=0;G.pullCd=0;G.q=G.gnd=G.rp=null;G.k=null;G.w=0;G.ts=1;G.refUp=0;G.taps=[];for(const f of duel.F)f.feet.L.on=f.feet.R.on=false;dust0();duel.belly=0;duel.gr.r=0;duel.st.p=0;}
function fight(){hide();$('#skip').hidden=true;$('#bars').className='';title('');unshow();stage(false);G.free='';G.ph='fight';duel.go('stance',.9);setOS('normal');$('#nMe').textContent=CAST[SV.me].name;$('#nOp').textContent=first(G.o);$('#dots2').innerHTML=dots(G.o.str).split('').map(c=>`<i class="${c==='●'?'on':''}"></i>`).join('');$('#gang').textContent=G.tut?'Übung':G.mode==='quick'?'Gang':G.sg?'Schlussgang':`${G.gi+1}. Gang`;setTimeout(()=>{if(G.ph==='fight'){toast('Guet!');audio.grab();audio.bell(1.3,.16);audio.roar(.25);vib(30);}},750);}
function replay(){G.ph='replay';G.rp={i:0,t:0,cut:true,l:false};duel.u=0;duel.blend=1;$('#bars').className='on';$('#skip').hidden=false;}
$('#skip').addEventListener('click',()=>{if(G.ph==='replay')jubel();});
/** Siegergeste nach gewonnenem Gang */
function jubel(){const w=G.w;if(!w||G.tut)return result();G.ph='res0';$('#skip').hidden=true;$('#bars').className='';G.ts=1;cut(()=>{G.ph='jubel';G.pt=0;G.rp=null;G.refUp=0;const f=duel.F[w>0?0:1].fig,L=G.note===10&&w>0?['knie','faeuste']:['faust','faeuste','arme'],g=L[Math.random()*L.length|0];f.setMood(g==='knie'?'jubel':g==='faust'?'wut':'lachen');duel.c.set(0,0,0);show3([[f,g,0,0,.25]]);f.root.position.y=.105;G.sh={h:g==='knie'?1.75:2.45,w:g==='arme'?1.95:1.5,ty:g==='knie'?.92:1.18,el:-.02,az:.10,F:34,sw:.16,at:V(0,.1,0)};audio.roar(.8);G.exT=w>0?1:.5;if(w>0)vib([20,40,20]);});}
function result(){
  G.ph='res0';$('#skip').hidden=true;$('#bars').className='';G.ts=1;cut(()=>{
    unshow();stage(false);G.ph='result';G.rp=null;G.refUp=0;G.free='wipe';duel.mode='free';duel.blend=1;duel.belly=0;duel.yaw=-1.15;for(const f of duel.F)f.feet.L.on=f.feet.R.on=false;G.exT=.4;const w=G.w,n=G.note,o=G.o,v=first(o),pts=w>0?(n===10?3:2):w===0?1:1;SV.pts+=pts;if(G.mode==='career'){SV.run.res=G.res;}save();
    const q=G.mode==='quick',last=!q&&G.gi>=G.F.g-1,tt=w>0?(n===10?'Plattwurf!':'Gewonnen!'):w<0?'Verloren':'Gestellt',tx=w>0?(n===10?`${v} liegt nach dem ${G.mv} platt auf dem Rücken. Du wischst ${ttl().ihn==='sie'?'ihr':'ihm'} das Sägemehl vom Rücken, so gehört es sich.`:`Nach dem ${G.mv} drehst du ${v} am Boden auf den Rücken.`):w<0?`${v} erwischt dich mit dem ${G.mv} und wischt dir das Sägemehl vom Rücken.`:G.att>1?'Keiner liegt. Deine Angriffe geben die bessere Note.':G.att?'Keiner liegt. Mit mehr Angriffen gibt es eine bessere Note.':'Keiner liegt. Ohne Angriff gibt es die tiefste Note.';
    show(`<div class="head"><h2>${tt}</h2><span class="big">${fm(n)}</span></div><p>${tx}</p><p class="mut">+${pts} ${pts===1?'Trainingspunkt':'Trainingspunkte'}${q?'':`, Total ${fm(tot())}`}</p><button class="btn" data-a="n">${q?'Revanche':last?'Zum Notenblatt':'Nächster Gang'}</button>${q||!last?`<div class="g2" style="grid-template-columns:1fr"><button class="b2" data-a="m">Zum Menü</button></div>`:''}`,{n:()=>{if(q)return cut(intro);G.gi++;last?cut(fest):cut(intro);},m:()=>cut(toMenu)});
  });
}
function toMenu(){for(const f of mates_){if(show_.some(q=>q[0]===f))unshow();f.root.removeFromParent();f.dispose();}mates_=[];menu();}
let MU=null;
function muni(on){if(on&&!MU){MU=ar.mkMuni();MU.scale.setScalar(.92);S.add(MU);}if(MU){MU.visible=on;MU.position.set(.55,.10,-1.75);MU.rotation.y=-.55;}}
/** Rangverkündigung: Festsieg auf den Schultern, Kranz in der Tracht, sonst nachdenklich */
function festShow(fs,k){const me=duel.F[0].fig;if(fs){const M=MATES[SV.me].map(i=>new Figure(CAST[i],512,'schwingen'));mates_=M;M.forEach(f=>f.setMood('lachen'));me.setMood('jubel');show3([[me,'getragen'],[M[0],'traeger'],[M[1],'traeger']]);carry(me,...M);for(const f of[me,...M])f.root.position.y=.105;G.sh={h:2.85,w:1.7,ty:1.52,el:-.01,az:.05,F:36,sw:.18};}
  else if(k){const t=tracht();t.setMood(SV.kr?'lachen':'geruehrt');show3([[t,'arme',0,0,0]]);t.root.position.y=.105;G.sh={h:2.05,w:1.95,ty:1.10,el:0,F:36,sw:.16};}
  else{me.setMood('muede');show3([[me,'',0,0,.1]]);me.root.position.y=.105;G.sh={h:2.05,w:1.4,ty:1.08,F:36};}}
function fest(){
  const f=G.F,t=tot(),k=t>=f.kr,fs=G.res.some(r=>r.sg&&r.w>0),rein=G.res.every(r=>r.w>0),nk=k&&!SV.done[f.id];G.ph='end';G.free='';G.rank=fs?2:k?1:0;duel.mode='free';duel.blend=1;duel.yaw=0;duel.c.set(0,0,0);for(const x of duel.F)x.feet.L.on=x.feet.R.on=false;G.exT=fs?1:k?.8:.2;G.cf=0;stage(false);title('');festShow(fs,k);SV.feste++;if(k){SV.kr++;SV.done[f.id]=1;SV.pts+=5;}if(fs){SV.fs[f.id]=1;SV.pts+=8;}if(rein)SV.rein++;SV.best[f.id]=Math.max(SV.best[f.id]||0,t);SV.run=null;save();
  if(k){audio.roar(1);audio.alphorn();if(SV.set.mu)setTimeout(()=>{if(G.ph==='end')audio.music(true);},4500);}muni(fs&&f.id==='eidg');const ni=FESTE.indexOf(f)+1,nx=FESTE[ni];
  show(`<div class="head"><h2>${fs?(f.id==='eidg'?`${ttl().k} im Sägemehl!`:ttl().f+'!'):k?'Kranz gewonnen!':'Ohne Kranz'}</h2><span class="big">${fm(t)}</span></div><p>${fs?`${f.preis} gehört dir, dazu der Kranz.`:k?'Der Eichenlaubkranz ist deiner.':`Dir fehlen ${fm(f.kr-t)} Punkte zum Kranz. Trainier und versuch es nochmals.`}${nk&&nx?` <b>${nx.n} freigeschaltet.</b>`:''}</p><button class="btn" data-a="t">Training${SV.pts?` (${SV.pts} Punkte)`:''}</button><div class="g2" style="grid-template-columns:1fr"><button class="b2" data-a="m">Zum Menü</button></div><table><thead><tr><th>Gang</th><th>${ttl().g}</th><th>Schwung</th><th></th><th class="n">Note</th></tr></thead><tbody>${G.res.map((r,i)=>`<tr><td>${r.sg?'SG':i+1}</td><td>${r.n}</td><td>${r.mv||'–'}</td><td class="sy">${r.w>0?'+':r.w<0?'−':'o'}</td><td class="n">${fm(r.note)}</td></tr>`).join('')}</tbody></table>`,{t:()=>cut(()=>{toMenu();train();}),m:()=>cut(toMenu)});panel.style.maxHeight='50%';acts._=0;
}
new MutationObserver(()=>{if(G.ph!=='end')panel.style.maxHeight='';}).observe(panel,{childList:true});
// ---------- Übungsgang
const TUT=[
 {t:'Druck aufbauen',h:'Drücken, Drücken, Drücken!',p:'Tippe schnell auf den roten Knopf, bis der Balken oben zur Hälfte blau ist.',b:'#push',os:'normal',ok:()=>G.p>22},
 {t:'Richtig ziehen',h:'Warte auf «Drückt!»',p:g=>`Oben steht immer, was ${g.er} gerade macht. Sobald dort «Drückt!» erscheint, tippst du Ziehen. So hebelst du ${g.ihn} aus.`,b:'#pull',os:'seq',ev:'pull'},
 {t:'Schwung ansetzen',h:'Tippe den Hüfter',p:'Gold heisst: Dieser Schwung passt jetzt. Tippe den Hüfter und dann «Jetzt!», wenn der weisse Strich im farbigen Feld ist.',b:'.mv[data-i="1"]',os:'wackelt',atk:1,pr:48,ev:'land'},
 {t:'Abwehren',h:'Gleich greift dein Gegner an',p:g=>`Gleich greift ${g.er} an. Tippe die rote Seite, wenn der weisse Strich im Feld ist.`,os:'normal',def:1,ev:'def'}];
const TUTG={t:'Bodenkampf',p:'Er liegt auf dem Bauch. Tippe abwechselnd links und rechts, bis der blaue Balken voll ist.'};
function tip(s,then){G.paused=true;$('#ctrl').hidden=true;memo.ctrl=null;show(`<h2>${s.t}</h2><p>${typeof s.p==='function'?s.p(ttl()):fem()?s.p.replace('Er liegt','Sie liegt'):s.p}</p><button class="btn" data-a="g">Los</button>`,{g:()=>{G.paused=false;last=performance.now();hide();then?.();}});}
function tutStart(){audio.init(SV.set);audio.music(false);cut(async()=>{setOpp(OPP[0]);G.mode='tut';G.sg=false;reset();duel.yaw=1.45;duel.c.set(0,0,0);duel.mode='free';G.tut={i:-1};fight();G.tut.w=1.3;});}
function tutNext(){const t=G.tut;t.i++;t.w=0;t.x=0;document.querySelectorAll('.pulse').forEach(e=>e.classList.remove('pulse'));if(t.i>=TUT.length){SV.tut=true;SV.pts+=2;save();audio.roar(.8);G.exT=.9;G.tut=null;G.ph='pin0';G.pt=-9e9;hide();show(`<h2>Bereit fürs Sägemehl</h2><p>Du kannst drücken, ziehen, ansetzen und abwehren. Zum Start gibt es 2 Trainingspunkte.</p><button class="btn" data-a="a">Zum Dorfschwinget</button><div class="g2" style="grid-template-columns:1fr"><button class="b2" data-a="m">Zum Menü</button></div>`,{a:()=>cut(()=>{menu();startFest(0);}),m:()=>cut(toMenu)});return;}
  const s=TUT[t.i];t.atk=s.atk;if(s.b)$(s.b).classList.add('pulse');if(s.pr)G.p=s.pr;setOS(s.os==='seq'?'normal':s.os);audio.good();tip(s);}
function tutOS(){const s=TUT[G.tut.i];if(!s)return setOS('normal');if(s.os==='seq'){const n={normal:'holt',holt:'drueckt',drueckt:'normal'}[G.os]||'normal';setOS(n);if(n==='drueckt')G.osT=2.2;return;}setOS(s.os);}
function tutUp(dt){const t=G.tut,s=TUT[t.i];if(t.w>0){t.w-=dt;if(t.w<=0)tutNext();return;}if(!s||G.ph!=='fight')return;if(s.pr)G.p=Math.max(G.p,s.pr);G.kr=Math.max(G.kr,55);if(s.ok?.())t.w=.7;if(s.def){t.x+=dt;if(t.x>2.2){t.x=0;G.q=null;oppAtk();G.q.dur=1.5;G.q.zw=.17;G.q.cw=.07;}}}
function tutEv(e){const t=G.tut;if(!t)return;const s=TUT[t.i];if(s&&s.ev===e&&!(t.w>0))t.w=1.0;}
// Im Übungsgang endet jeder Wurf wieder im Stand
function tutCheck(){if(G.tut&&(G.ph==='pin')&&G.pt>1.6){G.ph='fight';duel.go('stance',.9);duel.belly=0;G.p=0;G.refUp=0;setOS('normal');tutEv('land');}if(G.tut&&G.ph==='ground'&&G.gnd&&!G.tut.g){G.tut.g=1;tip(TUTG);}}
setInterval(()=>{if(G.tut)tutCheck();},100);
// ---------- Pause
function pause(){if(!['fight','qte','ground'].includes(G.ph)||G.paused)return;G.paused=true;audio.pause(true);$('#ctrl').hidden=true;memo.ctrl=null;const p=()=>show(`<h2>Pause</h2><button class="btn" data-a="g">Weiter</button><div class="g2"><button class="b2" data-a="r">Regeln</button><button class="b2" data-a="o">Einstellungen</button></div><div class="g2" style="grid-template-columns:1fr"><button class="b2" data-a="q">${G.tut?'Übung beenden':'Aufgeben und zum Menü'}</button></div>`,{g:unpause,r:()=>rules(p),o:()=>opt(p),q:()=>{if(G.tut){SV.tut=true;save();}else if(G.mode==='career'){G.res.push({n:onm(G.o),w:-1,note:lossN(),mv:'',sg:G.sg});SV.run.res=G.res;if(G.res.length>=G.F.g){unpause();G.ph='end';return cut(fest);}save();}unpause();cut(toMenu);}});p();}
function unpause(){G.paused=false;audio.pause(false);last=performance.now();hide();}
$('#pause').addEventListener('click',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.pause(true);}else if(!G.paused)audio.pause(false);});
window.goBack=()=>{if(G.paused){unpause();return true;}if(['fight','qte','ground'].includes(G.ph)){pause();return true;}if(!panel.hidden&&acts.x){acts.x();return true;}if(G.ph!=='menu'&&warm){cut(toMenu);return true;}return false;};
// ---------- Eingabe
const on=(s,f)=>$(s).addEventListener('pointerdown',e=>{e.preventDefault();audio.init(SV.set);f(e);});
on('#push',push);on('#pull',pull);on('#now',()=>tapQ(0));on('#tl',()=>G.ph==='ground'?tapG(-1):tapQ(-1));on('#tr',()=>G.ph==='ground'?tapG(1):tapQ(1));
$('#moves').addEventListener('pointerdown',e=>{const b=e.target.closest('.mv');if(b){e.preventDefault();atk(+b.dataset.i);}});
$('#gl').addEventListener('pointerdown',e=>{e.preventDefault();audio.init(SV.set);const s=e.clientX<innerWidth/2?-1:1;if(G.ph==='qte')tapQ(G.q.k==='atk'?0:s);else if(G.ph==='ground')tapG(s);else if(G.ph==='fight')push();else if(G.ph==='replay')jubel();else if(G.ph==='jubel'&&G.pt>.4)result();});
addEventListener('pointerdown',()=>{if(!audio.ready){audio.init(SV.set);if(G.ph==='menu'&&SV.set.mu)audio.music(true);}});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key;if(k==='Escape'){goBack();return;}if(!panel.hidden)return;const L=k==='ArrowLeft'||k==='a',Rr=k==='ArrowRight'||k==='d';if(G.ph==='qte'){if(G.q.k==='atk'){if(k===' '||k==='Enter'||L||Rr)tapQ(0);}else if(L)tapQ(-1);else if(Rr)tapQ(1);}else if(G.ph==='ground'){if(L)tapG(-1);if(Rr)tapG(1);}else if(G.ph==='fight'){if(k===' '||Rr)push();else if(L)pull();else if(+k>=1&&+k<=4)atk(+k-1);}else if(G.ph==='replay')jubel();else if(G.ph==='jubel')result();});
for(const n of['contextmenu','gesturestart','dblclick'])addEventListener(n,e=>e.preventDefault());
if(TEST)window.X={lights,replay,G,SV,GEST,jubel,pick,show3,stage,CAST,foes,mk:()=>{OPP=foes(SV.me);mkMe();setOpp(OPP[0]);},OPPS:()=>OPP,duel:()=>duel,cam,ar:()=>ar,menu,career,quick,train,troph,opt,rules,startFest,intro,fight,push,pull,atk,oppAtk,tapQ,tapG,fest,finish,setMood,HIT,setOS,update,camera,hud,qteUI,post:()=>post,S:()=>S,C:()=>C,R:()=>R,camSnap,tutStart,setOpp,FESTE,launch,cut};
boot();
