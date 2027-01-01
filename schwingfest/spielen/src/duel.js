// Zweikampf-Animation: Griff-Stellung, Schritte, fünf Schwünge, Bodenkampf, Handschlag.
import * as THREE from 'three';
import{eul}from'./rig.js';import{Limbs,clampQ}from'./limbs.js';const NOCC=14;const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),PI=Math.PI;
export const GY=.108;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t);};
const sn=(t,s=0)=>Math.sin(t*1.7+s*5.1)*.5+Math.sin(t*3.1+s*2.3)*.3+Math.sin(t*5.3+s*7.7)*.2;
// Pose: Hüfte p, Rotation r (Nick,Gier,Roll), Wirbelsäule s, Kopf h, Füsse (x,y,z,Gier,Nick), Griffgewicht g, freie Hände a (brustbezogen), Beine frei lf + hüftbezogene Füsse
const BASE={p:[.10,.80,-.47],r:[.42,0,0],s:[.62,0,0],h:[-.30,.12,0],fL:[.30,0,-.62,.25,0],fR:[-.10,0,-.36,-.15,0],g:[1,1],aL:[.35,-.35,.35],aR:[-.35,-.35,.35],lf:0,lL:[.16,-.78,.05],lR:[-.16,-.78,.05]};
const flip=P=>({...P,p:[-P.p[0],P.p[1],-P.p[2]],r:[P.r[0],P.r[1]+PI,P.r[2]],fL:[-P.fL[0],P.fL[1],-P.fL[2],P.fL[3]+PI,P.fL[4]],fR:[-P.fR[0],P.fR[1],-P.fR[2],P.fR[3]+PI,P.fR[4]]});
export const STAND=(x,z,yaw,o={})=>({p:[x,.955,z],r:[0,yaw,0],s:[.02,0,0],h:[.02,0,0],fL:[x+Math.cos(yaw)*.17,0,z-Math.sin(yaw)*.17,yaw+.2,0],fR:[x-Math.cos(yaw)*.17,0,z+Math.sin(yaw)*.17,yaw-.2,0],g:[0,0],aL:[.33,-.46,.10],aR:[-.33,-.46,.10],lf:0,lL:BASE.lL,lR:BASE.lR,...o});
export const clone=P=>JSON.parse(JSON.stringify(P));
const H=PI/2;
/** Endlage: L liegt (Hüfte lx,lz, Kopfrichtung ha), W kniet daneben (Seite sd) und drückt */
function pin(lx,lz,ha,sd,top=false){
  const hx=Math.sin(ha),hz=Math.cos(ha),cx=lx+hx*(top?.36:.27),cz=lz+hz*(top?.36:.27);let sx=hz*sd,sz=-hx*sd;if(top){sx=-hx*.95;sz=-hz*.95;}
  const k=top?.62:.54,wx=cx+sx*k,wz=cz+sz*k,yw=Math.atan2(-sx,-sz),px=-sz,pz=sx;
  return{p:[wx,.50,wz],r:[top?.95:.92,yw,0],s:[.36,0,0],h:[-.62,top?.3:.45*sd,0],fL:[wx+sx*.52+px*.25,.10,wz+sz*.52+pz*.25,yw,1.15],fR:[wx+sx*.46-px*.25,.10,wz+sz*.46-pz*.25,yw,1.15],g:[0,0],aL:[.30,.0,.42],aR:[-.30,.0,.42],lf:0,on:top?{L:['opp','torso',.80,null,[-.2,.2,1],.16],R:['opp','torso',.80,null,[.2,.2,1],.16]}:{L:['opp','torso',sd>0?.30:.86,null,[.1,.2,1],.16],R:['opp','torso',sd>0?.86:.30,null,[-.1,.2,1],.16]}};
}
const lie=(x,z,ha,o={})=>({p:[x,.155,z],r:[-H,ha+PI,0],s:[.10,0,0],h:[.25,.2,0],lf:1,lL:[.27,-.76,-.03],lR:[-.20,-.55,-.05],g:[0,0],aL:[.58,-.02,.02],aR:[-.55,.10,.05],...o});
/** Schwünge: Schlüsselbilder (t, W, L). b = Zeitpunkte der Takte, land = Aufprall */
export const THROWS={
 kurz:{b:[.34,.72],land:1.34,end:1.75,k:[
  {t:0},
  {t:.34,W:{p:[.05,.70,-.27],r:[.12,.10,0],s:[.62,0,0],h:[-.15,.1,0],fR:[-.10,0,.10,0,0],fL:[.28,0,-.34,.3,0]},L:{p:[-.09,.84,.36],r:[.50,PI,0],s:[.70,0,0],fL:[-.27,.0,.44,PI+.2,0],fR:[.12,0,.62,PI,.5]}},
  {t:.72,W:{p:[.02,.93,-.13],r:[-.22,.2,0],s:[-.10,.1,0],h:[-.25,.2,0]},L:{p:[-.02,1.22,.26],r:[.70,PI,.10],s:[.35,0,0],h:[-.4,0,0],lf:1,lL:[.22,-.66,-.30],lR:[-.18,-.60,-.42]}},
  {t:1.04,W:{p:[.02,.95,-.08],r:[-.05,.5,0],s:[.1,.35,-.1],fR:[-.02,0,.30,.4,0]},L:{p:[.22,1.22,.42],r:[-.45,PI+.35,1.05],s:[.2,0,.2],lL:[.34,-.55,.05],lR:[-.16,-.70,-.10],g:[.4,1]}},
  {t:1.34,W:{p:[.20,.66,.18],r:[.85,.35,0],s:[.45,0,0],fR:[-.02,0,.32,.4,0],fL:[.34,.06,-.42,.3,.7]},L:lie(.22,.66,0,{lL:[.36,-.45,.45],lR:[-.22,-.55,.40],h:[.45,0,0]})},
  {t:1.75,W:pin(.22,.70,0,-1),L:lie(.22,.70,0)}]},
 huefter:{b:[.38,.78],land:1.40,end:1.85,k:[
  {t:0},
  {t:.38,W:{p:[-.01,.72,-.20],r:[.25,1.35,0],s:[.50,.35,0],h:[.0,.4,0],fR:[-.06,0,.14,1.3,0],fL:[.26,0,-.26,1.2,0]},L:{p:[-.08,.86,.32],r:[.62,PI,0],s:[.55,0,0],fL:[-.24,0,.40,PI,0],fR:[.10,.02,.60,PI,.6]}},
  {t:.78,W:{p:[-.02,.80,-.05],r:[.70,2.45,0],s:[.55,.3,0],h:[.1,.3,0],fR:[-.20,0,.12,2.4,0],fL:[.24,0,.02,2.5,0]},L:{p:[-.03,1.13,.07],r:[1.42,PI,0],s:[.45,0,0],h:[-.2,0,0],lf:1,lL:[.24,-.72,-.18],lR:[-.18,-.76,-.05]}},
  {t:1.08,W:{p:[-.02,.84,.02],r:[1.0,2.85,0],s:[.6,.2,0],fL:[.24,0,-.05,2.8,0]},L:{p:[.02,1.24,-.38],r:[2.85,PI,0],s:[.5,0,0],h:[.4,0,0],lL:[.26,-.66,.28],lR:[-.20,-.72,.05],g:[.3,1]}},
  {t:1.40,W:{p:[.02,.70,-.22],r:[1.12,PI,0],s:[.55,0,0],fL:[.24,0,-.10,PI,0],fR:[-.20,.03,.16,PI,.5]},L:lie(.03,-.98,0,{r:[3*H,PI,0],lL:[.32,-.40,.52],lR:[-.24,-.55,.44],h:[.5,0,0],g:[0,.6]})},
  {t:1.85,W:pin(.03,-.98,0,1),L:lie(.03,-.98,0,{r:[3*H,PI,0]})}]},
 brienzer:{b:[.36,.80],land:1.52,end:2.15,k:[
  {t:0},
  {t:.36,W:{p:[.10,.68,-.38],r:[.30,0,0],s:[.72,.1,0],fR:[-.10,0,-.05,0,0]},L:{p:[-.09,.90,.40],r:[.80,PI,0],s:[.75,0,0],h:[.1,0,0]}},
  {t:.80,W:{p:[.05,.32,-.10],r:[-.35,.05,0],s:[.35,0,0],h:[.3,0,0],fL:[.24,0,.34,0,-.2],fR:[-.18,0,.40,0,-.2]},L:{p:[-.02,.96,.30],r:[1.50,PI,0],s:[.65,0,0],h:[.4,0,0],lf:1,lL:[.22,-.74,-.12],lR:[-.18,-.78,.0]}},
  {t:1.16,W:{p:[.05,.12,-.05],r:[-1.05,.05,0],s:[.3,0,0],h:[.5,0,0],fL:[.24,.22,.36,0,-.4],fR:[-.18,.30,.38,0,-.4]},L:{p:[.0,1.02,-.42],r:[2.75,PI,0],s:[.7,0,0],h:[.6,0,0],lL:[.24,-.66,.24],lR:[-.18,-.72,.14]}},
  {t:1.52,W:{p:[.10,.13,-.22],r:[-1.35,.35,.25],s:[.25,0,0],h:[.2,0,0],fL:[.32,.10,.22,0,0],fR:[-.12,.32,.28,0,0]},L:lie(.0,-1.22,0,{r:[3*H,PI,0],lL:[.30,-.40,.55],lR:[-.24,-.52,.46],h:[.5,0,0],g:[.4,.6]})},
  {t:1.80,W:{p:[.42,.42,-.55],r:[.2,PI+.2,.7],s:[.4,.2,0],h:[0,0,0],fL:[.30,.08,-.05,PI,.8],fR:[.62,.08,-.02,PI,.9],g:[1,1]}},
  {t:2.15,W:pin(.0,-1.22,0,1),L:lie(.0,-1.22,0,{r:[3*H,PI,0]})}]},
 uebersprung:{b:[.24],land:1.02,end:1.45,k:[
  {t:0},
  {t:.24,W:{p:[-.05,.90,-.20],r:[.30,.95,0],s:[.45,.3,0],fR:[-.22,.10,.30,.9,-.2],fL:[.22,0,-.22,.9,.3]},L:{p:[-.10,.84,.36],r:[.55,PI,0],s:[.62,0,0]}},
  {t:.50,W:{p:[-.08,.88,-.02],r:[.62,1.75,.1],s:[.40,.35,0],fR:[-.42,.34,.42,1.7,.7],fL:[.20,0,.0,1.8,0]},L:{p:[-.06,1.0,.26],r:[1.0,PI-.3,-.55],s:[.5,0,-.2],lf:1,lL:[.34,-.66,-.18],lR:[-.02,-.70,-.40],h:[0,0,0]}},
  {t:.76,W:{p:[-.02,.84,-.02],r:[.95,2.3,0],s:[.5,.2,0],fR:[-.44,.62,.10,2.2,1.1],fL:[.20,0,.0,2.2,0]},L:{p:[.12,.98,-.18],r:[2.3,PI-.4,-.5],s:[.45,0,-.1],lL:[.34,-.60,.18],lR:[-.12,-.72,-.12],g:[.3,1]}},
  {t:1.02,W:{p:[.05,.66,-.12],r:[1.1,2.6,0],s:[.5,0,0],fR:[-.24,.10,.30,2.6,.8],fL:[.26,0,.02,2.6,0]},L:lie(.20,-.80,.25,{r:[3*H,PI+.25,0],lL:[.36,-.44,.46],lR:[-.22,-.60,.40],h:[.5,0,0],g:[0,.6]})},
  {t:1.45,W:pin(.20,-.80,.25,1),L:lie(.20,-.80,.25,{r:[3*H,PI+.25,0]})}]},
 haken:{b:[.32],land:1.02,end:1.45,k:[
  {t:0},
  {t:.32,W:{p:[.05,.78,-.20],r:[.30,.12,0],s:[.42,0,0],fR:[.0,.04,.46,.2,0],fL:[.26,0,-.32,.2,0]},L:{p:[-.08,.82,.42],r:[.18,PI,0],s:[.45,0,0],h:[-.2,0,0]}},
  {t:.66,W:{p:[.03,.84,.02],r:[.68,.1,0],s:[.35,0,0],fR:[.12,.42,.52,.2,.3],fL:[.24,0,-.16,.2,.3]},L:{p:[-.03,.74,.62],r:[-.55,PI,.12],s:[.35,0,0],h:[.4,0,0],lf:.8,lL:[.24,-.70,.32],lR:[-.20,-.56,.55]}},
  {t:1.02,W:{p:[.03,.58,.30],r:[1.0,.05,0],s:[.35,0,0],fR:[-.12,.05,-.10,0,.6],fL:[.26,.03,-.22,.1,.6]},L:lie(-.02,.86,0,{lL:[.36,-.46,.46],lR:[-.34,-.48,.44],h:[.5,0,0]})},
  {t:1.45,W:pin(-.02,.86,0,1,true),L:lie(-.02,.86,0,{lL:[.47,-.50,.0],lR:[-.45,-.48,.0]})}]}};
for(const n in THROWS){let w=clone(BASE),l=flip(clone(BASE));for(const k of THROWS[n].k){w=k.W={...w,...(k.W||{})};l=k.L={...l,...(k.L||{})};}}
const qa=Q(),qb=Q();
export function mix(A,B,t,O={}){
  const arr=(k)=>{const a=A[k],b=B[k],o=O[k]&&O[k]!==a&&O[k]!==b?O[k]:(O[k]=[]);for(let i=0;i<a.length;i++)o[i]=lp(a[i],b[i],t);};
  for(const k of['p','s','h','fL','fR','g','aL','aR','lL','lR'])arr(k);O.lf=lp(A.lf,B.lf,t);
  O.on=t>.55?B.on:(t<.45?A.on:null);for(const k of['fd','bk','pl','gp'])O[k]=t>.5?B[k]:A[k];(O.q||(O.q=Q())).copy(A.q||eul(...A.r,qa)).slerp(B.q||eul(...B.r,qb),t);O.r=A.r;return O;
}
function sample(T,u,k,O){const K=T.k;let i=0;while(i<K.length-2&&u>K[i+1].t)i++;const a=K[i],b=K[i+1],f=cl((u-a.t)/(b.t-a.t));const e=b.t===T.land?f*f*.55+f*.45:(a.t===T.land?1-Math.pow(1-f,2):sm(f)*.6+f*.4);mix(a[k],b[k],e,O);
  // Flugbahn: bei Landung beschleunigen
  return O;}
const t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),t6=V(),q1=Q(),q2=Q(),UP=V(0,1,0);
export class Fighter{
  constructor(rig,look){this.r=rig;this.look=look;this.k=rig.hipH/.98;this.P=clone(BASE);this.out={};this.feet={L:{p:V(),y:0,t:1},R:{p:V(),y:0,t:1}};this.free={L:V(),R:V()};this.init=false;this.lim=new Limbs(this);this.rel={L:0,R:0};this.rw={L:0,R:0};
    this.off=V();this.bt=1.45;this.sw={L:0,R:0};this.hs={L:null,R:null};const T=rig.surf.torso,by=(rig.J.thighL.y+.098-T.a.y)/T.len;this.beltT=by;
    // Griffpunkte liegen auf der echten Stoffoberfläche: [Segment, Höhe 0..1, Winkel]
    this.anch={belt:['torso',by+.02,2.05],cuff:['thighR',.70,.95]};}
  /** Punkt + Normale auf der Oberfläche in Weltkoordinaten */
  surf(seg,t,a,P,N){
    const r=this.r,q=r.surf[seg],H=cl(t)*13,h=Math.min(12,H|0),fh=H-h,A=((a/6.2832+2)*24)%24,i=A|0,fa=A-i,G=(u,v)=>q.R[u*24+v%24];
    const R=(G(h,i)*(1-fa)+G(h,i+1)*fa)*(1-fh)+(G(h+1,i)*(1-fa)+G(h+1,i+1)*fa)*fh;const c=Math.cos(a),s=Math.sin(a);
    N.copy(q.e1).multiplyScalar(c).addScaledVector(q.e2,s);P.copy(q.a).addScaledVector(q.ax,t*q.len).addScaledVector(N,R);
    let b=seg;if(seg==='torso'){b='pelvis';for(const k of['spine1','spine2','spine3'])if(P.y>r.J[k].y+.0)b=k;}
    P.sub(r.J[b]).applyQuaternion(r.wq[b]).add(r.wp[b]);N.applyQuaternion(r.wq[b]);return b;}
  /** Winkel am Segment, der zu einem Weltpunkt zeigt */
  angTo(seg,t,W){const r=this.r,q=r.surf[seg];let b=seg;if(seg==='torso'){b='pelvis';const y=q.a.y+t*q.len;for(const k of['spine1','spine2','spine3'])if(y>r.J[k].y)b=k;}
    const v=_h1.copy(W).sub(r.wp[b]).applyQuaternion(_hq.copy(r.wq[b]).invert()).add(r.J[b]).sub(q.a);return Math.atan2(v.dot(q.e2),v.dot(q.e1));}
  dispose(){this.r.root.removeFromParent();}
}
export class Duel{
  constructor(ar){this.ar=ar;this.c=V();this.yaw=.6;this.F=[null,null];this.mode='stance';this.T=0;this.u=0;this.th=null;this.sw=0;this.lead=0;this.st={p:0,o:'normal',jolt:0,ojolt:0};this.off=[0,0,0,0,0,0];this.ooff=[0,0,0,0,0,0];this.blend=1;this.from=[null,null];this.gr={r:0,sh:0};this.vel=V();}
  set(i,f){this.F[i]=f;}
  /** aktuelle Posen einfrieren und weich in den neuen Modus überblenden */
  go(mode,bt=.25){this.from=this.F.map(f=>f&&f.last?clone2(f.last):null);this.blend=bt>0?0:1;if(!(bt>0))for(const f of this.F)if(f)f.lim.fresh=true;this.bt=bt;if(mode!==this.mode)for(const f of this.F)if(f)f.rw={L:0,R:0};this.mode=mode;this.mt=0;}
  startThrow(name,att){ // att: 0 Spieler, 1 Gegner
    this.th=THROWS[name];this.tn=name;this.att=att;this.u=0;this.landed=false;this.flat=true;this.belly=0;this.go('throw',.16);}
  world(p,o=t6){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return o.set(this.c.x+p[0]*c+p[2]*s,p[1]+GY,this.c.z-p[0]*s+p[2]*c);}
  /** Rümpfe und Köpfe so weit auseinanderschieben, dass sich nichts durchdringt */
  settle(f,P){ // Liegende Körper berühren das Sägemehl, egal wie schwer der Schwinger ist
    const w=1-cl((P.p[1]-.17)/.14);if(P.p[1]>1.15&&w<=0)return;this.apply(f,P,null,0,false,true);let lo=9;for(const t of ROWS)for(let a=0;a<8;a++){f.surf('torso',t,a*.7854,_p1,_n2);if(_p1.y<lo)lo=_p1.y;}for(const h of HP){_p1.set(h[0],h[1],h[2]).multiplyScalar(f.r.headS||1).applyQuaternion(f.r.wq.head).add(f.r.wp.head);if(_p1.y<lo)lo=_p1.y;}for(const q of'LR')lo=Math.min(lo,f.r.wp['thigh'+q].y-.095);const g=GY-.012-lo;f.off.y+=g>0?g:g*w;}
  separate(A,PA,B,PB,dt){
    const stance=this.mode==='stance',near=t1.set(PA.p[0]-PB.p[0],PA.p[1]-PB.p[1],PA.p[2]-PB.p[2]).length()<1.5;
    if(!near){A.off.multiplyScalar(.8);B.off.multiplyScalar(.8);return;}
    // wer weicht: im Stand beide, sonst der Fliegende bzw. der Obere
    let wa=.5,wb=.5;if(!stance){const ha=PA.p[1],hb=PB.p[1];if(Math.max(ha,hb)<.36||Math.min(ha,hb)<.36){wa=ha>hb?1:0;wb=1-wa;}else{wa=PA.lf>PB.lf?1:PA.lf<PB.lf?0:.5;wb=1-wa;}}
    A.off.multiplyScalar(.93);B.off.multiplyScalar(.93);
    for(let it=0;it<3;it++){
      this.apply(A,PA,null,0,false,true);this.apply(B,PB,null,0,false,true);const v=_h2.set(0,0,0);let W=0,mx=0;
      for(const[f,o,sg]of[[A,B,1],[B,A,-1]]){
        const test=(p,tol)=>{const d=o.r.sd(p,_n1,true);if(d<-tol){const e=-d-tol;v.addScaledVector(_n1,sg*e*e);W+=e*e;if(e>mx)mx=e;}};
        for(const t of ROWS)for(let a=0;a<8;a++){f.surf('torso',t,a*.7854,_p1,_n2);test(_p1,.022);}
        for(const h of HP)test(_p1.set(h[0],h[1],h[2]).multiplyScalar(f.r.headS||1).applyQuaternion(f.r.wq.head).add(f.r.wp.head),.004);
        for(const q of'LR')test(_p1.copy(f.r.wp['uarm'+q]),-.045);
      }
      if(mx<.002||W<1e-9)break;v.divideScalar(W);if(stance){v.y*=.15;}else if(v.y<0&&wa+wb===1&&Math.min(PA.p[1],PB.p[1])<.36)v.y=Math.abs(v.y)*.3;const l=v.length();if(l<.05)break;v.multiplyScalar(Math.min(.16,mx*.75)/l);
      A.off.addScaledVector(v,wa);B.off.addScaledVector(v,-wb);for(const f of[A,B])if(f.off.length()>.34)f.off.setLength(.34);
    }
  }
  apply(f,P,opp,dt,stepping,torsoOnly,legsOnly){
    // P in Paar-Koordinaten -> Welt
    const r=f.r,k=f.k,yq=q1.setFromAxisAngle(UP,this.yaw);const hq=q2.copy(yq).multiply(P.q||eul(...P.r,qa));const hip=this.world([P.p[0],P.p[1]*lp(1,k,cl(P.p[1]/.7)),P.p[2]],t1).clone().add(f.off);
    if(!legsOnly)r.torso({hip,hipQ:hq.clone(),sp:P.s,hd:P.h});if(torsoOnly)return;
    const fwd=t2.set(0,0,1).applyQuaternion(r.wq.pelvis).clone(),rt=t3.set(1,0,0).applyQuaternion(r.wq.pelvis).clone(),dn=t4.set(0,-1,0).applyQuaternion(r.wq.pelvis).clone();
    for(const s of'LR'){const S=s==='L'?1:-1,F=P['f'+s],ah=r.J['foot'+s].y;let W=this.world([F[0],F[1],F[2]],t5).clone(),yw=this.yaw+F[3],pt=F[4];
      if(stepping){const ft=f.feet[s],ot=f.feet[s==='L'?'R':'L'];if(!ft.on){ft.p.copy(W);ft.y=yw;ft.on=true;ft.t=1;}
        if(ft.t<1){ft.t=Math.min(1,ft.t+dt/ft.d);const e=sm(ft.t);ft.p.lerpVectors(ft.a,ft.b.copy(W),e);ft.p.y=GY+Math.sin(ft.t*PI)*.075;ft.y=lp(ft.ya,yw,e);ft.pt=Math.sin(ft.t*PI)*.45*(1-ft.t);if(ft.t>=1){this.ar.stamp(ft.p.x,ft.p.z,.075,.75,.13,ft.y);this.ar.puff(ft.p,1,.28,.28);this.ar.burst(ft.p,3,.35);this.onStep?.();}}
        else{const d=Math.hypot(ft.p.x-W.x,ft.p.z-W.z);if((d>.15||Math.abs(ft.y-yw)>.5)&&ot.t>=1||d>.34){ft.t=0;ft.a=ft.p.clone();ft.b=W.clone();ft.ya=ft.y;ft.d=.20+Math.min(.12,d*.2);}}
        W=ft.p.clone();yw=ft.y;pt=ft.pt||0;}
      else{f.feet[s].on=false;}
      W.y+=ah;const fq=eul(pt,yw,0).clone();W.y+=Math.sin(Math.max(0,pt))*.12;const pole=t2.copy(fwd).multiplyScalar(.9).addScaledVector(rt,S*.32);if(P.lf<.5){pole.x+=Math.sin(yw)*.5;pole.z+=Math.cos(yw)*.5;}
      if(P.lf>0){const l=P['l'+s],L=t5.set(l[0]*1.02,l[1]*k,l[2]).applyQuaternion(r.wq.pelvis).add(r.wp.pelvis);L.y=Math.max(L.y,GY+.06);W.lerp(L,P.lf);
        // Fuss folgt dem Unterschenkel
        const p2=t2.copy(fwd).addScaledVector(rt,S*.45);r.leg(s,W,fq,p2);fq.slerp(q1.copy(r.wq['calf'+s]).multiply(eul(.45,0,0,qb)),P.lf);f.lim.solveLeg(s,W,fq,p2.clone(),opp,GY,{dt});}
      else f.lim.solveLeg(s,W,fq,pole.clone(),opp,GY,{dt,plant:stepping,dev:stepping?.9:.16});}
  }
  hands(f,P,opp,dt=.016){
    const r=f.r,cq=r.wq.spine3,cp=r.wp.spine3;
    for(const s of'LR'){const S=s==='L'?1:-1,a=P['a'+s],free=_a1.set(a[0],a[1]+.18,a[2]).applyQuaternion(cq).add(cp),sh=r.wp['uarm'+s];
      const fd0=_a3.copy(free).sub(sh).normalize(),bk0=_a4.set(S*.5,.8,.1).applyQuaternion(cq),pole0=_a5.set(S*.9,-.35,-.35).applyQuaternion(cq);
      if(P.fd)fd0.set(...P.fd[s]).applyQuaternion(cq).normalize();if(P.bk)bk0.set(...P.bk[s]).applyQuaternion(cq);if(P.pl)pole0.set(...P.pl[s]).applyQuaternion(cq);
      const C=P.on&&P.on[s],gw=P.g[s==='L'?0:1]*(1-sm(f.rel[s])),has=C||(gw>.01&&opp),out={T:_a2,fd:_c1,bk:_c2,pole:_c3,held:0,gp:P.gp??.45},side=s==='L';
      const o=C?(C[0]==='me'?f:opp):opp,A=!has?null:C?[C[1],C[2],C[3]??o.angTo(C[1],C[2],sh)]:side?o.anch.cuff:[o.anch.belt[0],o.anch.belt[1],1.45];
      /** x: freie Verschiebung (3), Ellbogen, Griffwinkel, Griffhöhe */
      const tgt=x=>{const T=out.T.copy(free),fd=out.fd.copy(fd0),bk=out.bk.copy(bk0),pole=out.pole.copy(pole0);T.x+=x[0];T.y+=x[1];T.z+=x[2];out.held=0;out.gp=P.gp??.45;
        if(has){const Sf=_b1,N=_b2,seg=A[0];o.surf(seg,cl(A[1]+x[5],.02,.98),A[2]+x[4],Sf,N);const dir=_b3.copy(Sf).sub(sh),dist=dir.length();dir.normalize();
          // Finger laufen in Richtung des Unterarms über die Oberfläche
          const F=_b4;if(C&&C[4])F.set(...C[4]).applyQuaternion(cq);else if(!C&&side){F.copy(o.r.surf[seg].ax).applyQuaternion(o.r.wq[seg]).multiplyScalar(.8).add(dir);}else if(!C)F.set(0,-.55,0).applyQuaternion(o.r.wq.pelvis).add(dir);else F.copy(dir);
          F.addScaledVector(N,-F.dot(N));if(F.lengthSq()<1e-4)F.set(0,-1,0).addScaledVector(N,N.y);F.normalize();
          const bl=!C&&!side,W=_b5.copy(Sf).addScaledVector(N,bl?.040:.034).addScaledVector(F,bl?-.088:-.078);if(bl)F.addScaledVector(N,-.30).normalize();const e=(C?1:gw)*cl((1.06-dist)/.20);
          T.lerp(W,e);fd.lerp(F,e).normalize();bk.lerp(N,e).normalize();out.held=e;out.gp=lp(out.gp,C?(C[5]??.2):(side?.86:.95),e);
          if(!C){if(side)pole.lerp(_b3.set(S*.8,-.05,-.1).applyQuaternion(cq),e);else pole.lerp(_b3.set(S*.9,.45,-.15).applyQuaternion(cq),e);}}
        return out;};
      const a1=f.lim.solveArm(s,tgt,opp,GY,{dt,grip:has?(C?1:gw):0});
      // Griff lösen, wenn er nur noch durch einen Körper hindurch möglich wäre
      if(!C&&P.g[s==='L'?0:1]>.01){const c=f.lim.arm[s].c,st=this.mode==='stance';f.rw[s]=Math.max(0,f.rw[s]-dt);if(!st&&c>.0085&&!f.lim.fresh)f.rw[s]=9;f.rel[s]=cl(f.rel[s]+(f.rw[s]>0?dt*9:-dt*3));}
      r.arm(s,a1.T,a1.pole,a1.fd,a1.bk,a1.gp,1.15);}
  }
  stancePose(i,dt){
    const f=this.F[i],P=clone2(BASE),T=this.T,me=i===0,o=me?this.off:this.ooff,m=this.st.p*(me?1:-1),j=me?this.st.jolt:this.st.ojolt,ef=.4+.6*Math.abs(this.st.p);
    P.p[2]+=o[0]+.05*m+j*.075+.012*sn(T*1.6,i);P.p[1]+=o[1]-.03*Math.max(0,m)+.018*Math.max(0,-m)-.02*j+.008*sn(T*2.2,i+3);P.p[0]+=.02*sn(T*.9,i+7);
    P.r[0]+=o[2]*.5+.10*m+.05*j+.02*sn(T*2,i+2);P.r[2]+=o[4]+.03*sn(T*1.1,i+9);P.r[1]+=o[3]+.05*sn(T*.8,i+5);
    P.s[0]+=o[2]*.6+.02*Math.sin(T*(3.2+2*ef)+i)+.05*j;P.s[1]+=-o[3]*.6+.05*sn(T*1.3,i+4);P.s[2]+=.03*sn(T*1.2,i+6);P.h[0]+=-.10*m+o[5]+.05*sn(T*1.5,i);P.h[1]+=.08*sn(T,i+1);
    const tr=.004*ef;P.p[0]+=Math.sin(T*41+i)*tr*.5;P.s[2]+=Math.sin(T*37+i*2)*tr;
    P.fL[2]+=o[0]*.7+.04*m;P.fR[2]+=o[0]*.9+.05*m+j*.02;P.fL[2]+=.05*sn(T*.5,i+11);P.fR[0]+=.05*sn(T*.45,i+13);
    return i===0?P:flip(P);
  }
  update(dt){
    this.T+=dt;this.mt+=dt;const[A,B]=this.F;if(!A||!B)return;const st=this.st;this.blend=Math.min(1,this.blend+dt/Math.max(.001,this.bt||.2));let PA,PB,step=false;
    if(this.mode==='stance'){
      const k=1-Math.exp(-dt*7);for(let i=0;i<6;i++){this.off[i]=lp(this.off[i],(st.off||Z)[i],k);this.ooff[i]=lp(this.ooff[i],(OS[st.o]||Z)[i],k);}
      st.jolt*=Math.exp(-dt*8);st.ojolt*=Math.exp(-dt*6);
      const drive=(st.p-(this.lp??0))*.9;this.lp=lp(this.lp??0,st.p,1-Math.exp(-dt*2.5));const f=t1.set(Math.sin(this.yaw),0,Math.cos(this.yaw));this.vel.lerp(t2.copy(f).multiplyScalar(drive+.10*sn(this.T*.35,2)+st.jolt*.15-st.ojolt*.12).addScaledVector(this.c,-.10),1-Math.exp(-dt*4));this.c.addScaledVector(this.vel,dt);this.c.y=0;const cr=this.c.length();if(cr>3)this.c.multiplyScalar(3/cr);
      this.yaw+=dt*(.16*sn(this.T*.22,5)+.05);PA=this.stancePose(0,dt);PB=this.stancePose(1,dt);step=true;
    }else if(this.mode==='throw'){
      const T=this.th;PA=sample(T,this.u,'W',A.tmp||(A.tmp={}));PB=sample(T,this.u,'L',B.tmp||(B.tmp={}));
      if(this.belly>0){const L=PB;const e=this.belly*sm((this.u-T.b[T.b.length-1])/(T.land-T.b[T.b.length-1]));L.q.multiply(q1.setFromAxisAngle(UP,PI*e));L.p[1]+=.03*e;L.s=L.s.map(v=>v*(1-e));L.h[0]=lp(L.h[0],-.45,e);L.lL=[lp(L.lL[0],.26,e),lp(L.lL[1],-.80,e),lp(L.lL[2],.0,e)];L.lR=[lp(L.lR[0],-.24,e),lp(L.lR[1],-.70,e),lp(L.lR[2],.22,e)];L.aL=[lp(L.aL[0],.40,e),lp(L.aL[1],.12,e),lp(L.aL[2],.22,e)];L.aR=[lp(L.aR[0],-.42,e),lp(L.aR[1],.06,e),lp(L.aR[2],.24,e)];}
      if(this.att===1)[PA,PB]=[turn(PB),turn(PA)];
    }else if(this.mode==='ground'){ // L liegt, Drehung gr.r 0 Bauch ..1 Rücken
      const T=this.th,W=mix(T.k[T.k.length-1].W,T.k[T.k.length-1].W,0,A.tg||(A.tg={})),L=mix(T.k[T.k.length-1].L,T.k[T.k.length-1].L,0,B.tg||(B.tg={}));const r=this.gr.r,s=this.gr.sh,e=1-r,t=this.T;
      L.q.multiply(q1.setFromAxisAngle(UP,PI*e+.10*s*Math.sin(t*9)));L.p[1]+=.03*e+Math.sin(r*PI)*.13+.015*s*Math.abs(Math.sin(t*7));L.h=[lp(.25,-.5,e)+.1*s*Math.sin(t*6),.3*s*Math.sin(t*5),0];L.s=[lp(.1,-.18,e),.12*s*Math.sin(t*8),.15*s*Math.sin(t*6.5)];
      L.lL=[lp(.30,.28,e),lp(-.66,-.76,e)+.08*s*Math.sin(t*7),lp(.30,.05,e)];L.lR=[lp(-.24,-.24,e),lp(-.76,-.62,e)+.10*s*Math.sin(t*7+2),lp(.10,.30,e)];L.aL=[lp(.58,.40,e),lp(-.02,.16,e),lp(.02,.24,e)];L.aR=[lp(-.55,-.44,e),lp(.10,.0,e),lp(.05,.28,e)];
      {const m=Math.sin(r*PI);L.aL=L.aL.map((v,i)=>lp(v,[.17,-.26,.27][i],m));L.aR=L.aR.map((v,i)=>lp(v,[-.17,-.20,.27][i],m));}
      W.p[1]+=.05*Math.sin(r*PI)+.02*s*Math.sin(t*8);W.s=[W.s[0]+.05*s*Math.sin(t*7),W.s[1]+.10*s*Math.sin(t*4.4),0];W.g=[0,0];
      PA=W;PB=L;if(this.att===1)[PA,PB]=[turn(PB),turn(PA)];
    }else if(this.mode==='free'){PA=this.pose[0];PB=this.pose[1];step=!!this.freeStep;}
    if(this.blend<1&&this.from[0]&&this.from[1]){const e=sm(this.blend);PA=mix(this.from[0],PA,e,A.bl||(A.bl={}));PB=mix(this.from[1],PB,e,B.bl||(B.bl={}));if(this.mode!=='stance')step=false;}
    for(const[f,P]of[[A,PA],[B,PB]]){f.last=P;}
    this.separate(A,PA,B,PB,dt);this.settle(A,PA);this.settle(B,PB);this.apply(A,PA,null,0,false,true);this.apply(B,PB,null,0,false,true);const a=A.lim.body,b=B.lim.body;a.snap();b.snap();
    for(let n=A.lim.fresh||B.lim.fresh?2:1;n--;){this.apply(A,PA,B,dt,step,false,true);a.snap();this.apply(B,PB,A,dt,step,false,true);b.snap();}
    this.hands(A,PA,B,dt);this.hands(B,PB,A,dt);A.lim.fresh=B.lim.fresh=false;A.lim.n++;B.lim.n++;for(const f of[A,B])f.fig.live(dt,f.gx||0,f.gy||0);
  }
  occl(){this.F.forEach((f,i)=>{const w=f.r.wp,L=[[w.pelvis,.21,0,.02],[w.spine2,.19],[w.spine3,.215,0,.12],[w.head,.12,0,.08],[w.calfL,.085],[w.calfR,.085],[w.farmL,.065],[w.farmR,.065],[w.footL,.075],[w.footR,.075],[mid(w.thighL,w.calfL,0),.125],[mid(w.thighR,w.calfR,1),.125],[mid(w.calfL,w.footL,2),.07],[mid(w.calfR,w.footR,3),.07]];
    const o=this.F[1-i].look.occ,a=this.ar.occA;L.forEach(([p,r,x,y],k)=>{o[k].set(p.x,p.y+(y||0),p.z,r);a[k+i*NOCC].copy(o[k]);});});}
  mid(){return t1.copy(this.F[0].r.wp.pelvis).add(this.F[1].r.wp.pelvis).multiplyScalar(.5).clone();}
}
const _a1=V(),_a2=V(),_a3=V(),_a4=V(),_a5=V(),_b1=V(),_b2=V(),_b3=V(),_b4=V(),_b5=V(),_c1=V(),_c2=V(),_c3=V(),_c4=V(),_c5=V(),_c6=V(),_h1=V(),_h2=V(),_n1=V(),_n2=V(),_p1=V(),_hq=Q();
const ROWS=[.12,.3,.48,.64,.8,.93],HP=[[0,.075,.115],[.085,.07,.02],[-.085,.07,.02],[0,.17,.01],[0,.0,.085],[0,.08,-.09]],HANDP=[[0,.034],[.085,.030],[.15,.018]];
const _mi=[V(),V(),V(),V()],mid=(a,b,i)=>_mi[i].copy(a).add(b).multiplyScalar(.5);
const Z=[0,0,0,0,0,0];
// Haltung verrät die Absicht: [vor, hoch, neigen, drehen, rollen, kopf]
const OS={normal:Z,holt:[-.10,-.05,-.12,0,0,-.05],drueckt:[.07,-.06,.20,0,0,.12],muede:[-.04,.05,-.05,0,.05,.35],lauert:[-.05,-.09,-.06,.12,0,-.2],wackelt:[-.07,.07,-.35,.12,.17,-.15],zieht:[-.15,-.03,-.16,0,0,-.1],setzt:[.05,-.07,.02,.42,0,.05]};
function clone2(P){const o={};for(const k in P){const v=P[k];o[k]=Array.isArray(v)?v.slice():v&&v.isQuaternion?v.clone():v;}return o;}
const _yq=new THREE.Quaternion().setFromAxisAngle(UP,PI);
function turn(P){const o=clone2(P);o.p[0]*=-1;o.p[2]*=-1;o.q=_yq.clone().multiply(P.q||eul(...P.r));for(const k of['fL','fR']){o[k][0]*=-1;o[k][2]*=-1;o[k][3]+=PI;}return o;}
