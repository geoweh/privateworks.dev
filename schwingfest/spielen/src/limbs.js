// Gliedmassen: sucht pro Bild für jedes Bein und jeden Arm eine Lage ohne Durchdringung und innerhalb der Gelenkgrenzen.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
const NA=24,NH=14,TB=['pelvis','spine1','spine2','spine3'];
const _p=V(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_n=V(),_q=Q(),_r=Q();
/** Momentaufnahme eines Körpers als Hindernis: Rumpf, Schenkel, Waden aus den echten Stoffradien, dazu Kopf, Füsse, Arme */
export class Body{
  constructor(r){this.r=r;this.S=[];for(const k in r.surf){const q=r.surf[k];for(const b of k==='torso'?TB:[k]){const i=TB.indexOf(b),t=k==='torso';let mr=0;for(const x of q.R)if(x>mr)mr=x;
      const lo=t&&i?(r.J[b].y+r.J[TB[i-1]].y)*.5+.03:-9,hi=t&&i<3?(r.J[TB[i+1]].y+r.J[b].y)*.5+.05:9,y0=Math.max(lo,q.a.y),y1=Math.min(hi,q.a.y+q.len),d=q.a.clone().sub(r.J[b]);
      this.S.push({k,b,q,t,lo,hi,mr,iq:Q(),m:V(),h:t?(y1-y0)*.5:q.len*.5,d,c:t?d.clone().addScaledVector(q.ax,(y0+y1)*.5-q.a.y):d.clone().addScaledVector(q.ax,q.len*.5),ay:q.a.y,on:true,own:k.slice(0,-1)==='thigh'||k.slice(0,-1)==='calf'?k.slice(-1):''});}}
    this.C=[];for(const s of'LR'){this.C.push({s,w:1,a:'foot'+s,b:'toe'+s,r:.040,on:true},{s,w:2,a:'uarm'+s,b:'farm'+s,r:.050,on:true},{s,w:2,a:'farm'+s,b:'hand'+s,r:.040,on:true});}
    this.hd=V();this.legs=1;}
  snap(){const r=this.r;for(const s of this.S){s.iq.copy(r.wq[s.b]).invert();s.m.copy(s.c).applyQuaternion(r.wq[s.b]).add(r.wp[s.b]);}
    this.hd.set(0,.075*(r.headS||1),.012*(r.headS||1)).applyQuaternion(r.wq.head).add(r.wp.head);return this;}
  /** nur Teile prüfen, die das Glied (Wurzel p, Reichweite R) überhaupt erreichen kann */
  near(p,R){for(const s of this.S){const l=s.h+s.mr+R;s.on=s.m.distanceToSquared(p)<l*l;}const w=this.r.wp;for(const c of this.C)c.on=seg(p,w[c.a],w[c.b])<R+c.r;}
  /** Abstand; what: 1 Rumpf+Kopf, 2 Beine, 3 alles; skip: eigenes Bein 'L'/'R' */
  sd(p,what,skip){let best=.13;for(const s of this.S){if(!s.on||(s.t?!(what&1):!(what&2)||s.own===skip))continue;const far=p.distanceToSquared(s.m),lim=s.h+s.mr+Math.max(best,0);if(far>lim*lim)continue;
      const q=s.q,w=this.r.wp[s.b];_p.copy(p).sub(w).applyQuaternion(s.iq).sub(s.d);const l=_p.dot(q.ax),t=l/q.len;if(s.t){const y=_p.y+s.ay;if(y<s.lo||y>s.hi)continue;}
      const over=t<0?-l:t>1?l-q.len:0,x=_p.dot(q.e1),y=_p.dot(q.e2),rr=Math.sqrt(x*x+y*y)||1e-5,h=cl(t,0,1)*(NH-1),H=Math.min(NH-2,h|0),fh=h-H,a=((Math.atan2(y,x)/6.2832+1)*NA)%NA,A=a|0,fa=a-A,A1=(A+1)%NA,R=q.R;
      const R0=(R[H*NA+A]*(1-fa)+R[H*NA+A1]*fa)*(1-fh)+(R[H*NA+NA+A]*(1-fa)+R[H*NA+NA+A1]*fa)*fh;let d=rr-R0;if(over>0)d=d>0?Math.hypot(d,over):(over>.04?over:Math.max(d,over-.05));if(d<best)best=d;}
    if(what&1){const d=p.distanceTo(this.hd)-this.r.headR;if(d<best)best=d;}return best;}
  /** Abstand zu Füssen (1) und Armen (2) als Kapseln */
caps(p,what,skip){let b=.13;const w=this.r.wp;for(const c of this.C)if(c.on&&(what&c.w)&&c.s!==skip){const d=seg(p,w[c.a],w[c.b])-c.r;if(d<b)b=d;}return b;}
}
function seg(p,a,b){const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=x*x+y*y+z*z||1e-6,t=cl(((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/l,0,1);const u=p.x-a.x-x*t,v=p.y-a.y-y*t,q=p.z-a.z-z*t;return Math.sqrt(u*u+v*v+q*q);}
/** Drehung child relativ zu parent auf höchstens m begrenzen (Ruhelage = 0) */
export function clampQ(par,ch,m){_q.copy(par).invert().multiply(ch);if(_q.w<0)_q.set(-_q.x,-_q.y,-_q.z,-_q.w);const a=2*Math.acos(Math.min(1,_q.w));if(a>m){_r.identity().slerp(_q,m/a);ch.copy(par).multiply(_r);}return a;}
const sq=x=>x>0?x*x:0;
function rad(r,k,t){const q=r.surf[k],H=Math.round(t*(NH-1));let s=0;for(let i=0;i<NA;i++)s+=q.R[H*NA+i];return s/NA;}
/** Koordinatensuche mit Warmstart. x: Variablen, st: Schrittweiten, f: Kosten */
function search(x,st,f,its,big,ph=0){if(its>4)ph=0;let c=f(x);
  if(big)for(let k=0;k<4;k++){let imp=false;for(const B of big){const o=x.slice();for(let i=0;i<x.length;i++)x[i]=B[i]===null?x[i]:B[i]+(B[i]===0?0:0);const n=f(x);if(n<c*.72-1e-5){c=n;imp=true;}else for(let i=0;i<x.length;i++)x[i]=o[i];}if(!imp)break;}
  for(let it=0;it<its;it++){const q=(it+ph)%3,m=q===0?1:q===1?.4:.15;for(let i=0;i<x.length;i++){if(!st[i])continue;for(const s of[1,-1]){const o=x[i];x[i]=o+s*st[i]*m;const n=f(x);if(n<c-1e-7){c=n;break;}x[i]=o;}}}
  return c;}
export class Limbs{
  constructor(f){this.f=f;this.r=f.r;this.body=new Body(f.r);this.leg={L:{x:[0,0,0,0],a:[0,0,0,0]},R:{x:[0,0,0,0],a:[0,0,0,0]}};this.arm={L:{x:[0,0,0,0,0,0],a:[0,0,0,0,0,0]},R:{x:[0,0,0,0,0,0],a:[0,0,0,0,0,0]}};this.fresh=true;this.n=0;
    const r=f.r;this.rt=[rad(r,'thighL',.45),rad(r,'thighL',.72),rad(r,'calfL',.06),rad(r,'calfL',.35),rad(r,'calfL',.7)];this.z={};for(const s of'LR')this.z[s]=r.J['calf'+s].clone().sub(r.J['thigh'+s]).normalize();}
  /** Bewegungen glätten: Ziel und Knick-Richtung laufen in Körperkoordinaten höchstens so schnell, wie es ein Mensch kann */
  ease(st,b,root,T,P,dt,v,w){const r=this.r,q=r.wq[b],iq=_eq.copy(q).invert();const t=V().copy(T).sub(r.wp[b]).applyQuaternion(iq);_a.copy(T).sub(root).normalize();const p=V().copy(P).addScaledVector(_a,-P.dot(_a)).normalize().applyQuaternion(iq);
    if(st.t&&!this.fresh&&dt>0){const d=_b.copy(t).sub(st.t),l=d.length(),m=v*dt+.10*l;if(l>m)t.copy(st.t).addScaledVector(d,m/l);const g=Math.acos(cl(p.dot(st.p),-1,1)),n=w*dt+.06*g;if(g>n){_c.crossVectors(st.p,p);if(_c.lengthSq()<1e-6)_c.copy(t);p.copy(st.p).applyQuaternion(_r.setFromAxisAngle(_c.normalize(),n));}}
    st.t=t.clone();st.p=p.clone();T.copy(t).applyQuaternion(q).add(r.wp[b]);P.copy(p).applyQuaternion(q);}
  /** Bein: W Knöchelziel, fq Fusslage, pole Knierichtung */
  solveLeg(s,W,fq,pole,opp,GY,o){const r=this.r,S=s==='L'?1:-1,st=this.leg[s],B=opp?opp.lim.body:NOB,me=this.body,ot=s==='L'?'R':'L',H=r.wp['thigh'+s],R=r.rest['leg'+s],pq=_piq.copy(r.wq.pelvis).invert(),rt=this.rt;
    B.near(H,R.lu+R.lf+.24);me.near(H,2);
    const base=V().copy(pole),T=V(),P=V(),ftq=Q(),k=r.wp['calf'+s],fo=r.wp['foot'+s],to=r.wp['toe'+s],fl=o.lim??.85,dv=o.dev??.16;
    const place=x=>{T.set(W.x+x[0],W.y+x[1],W.z+x[2]);if(T.y<GY+.055)T.y=GY+.055;_a.copy(T).sub(H).normalize();P.copy(base).applyQuaternion(_r.setFromAxisAngle(_a,x[3]));r.leg(s,T,ftq.copy(fq),P);clampQ(r.wq['calf'+s],ftq,fl);r.leg(s,T,ftq,P);};
    const cost=x=>{place(x);let c=dv*(x[0]*x[0]+x[1]*x[1]+x[2]*x[2])+.0022*x[3]*x[3];
      const t=(p,m,w,wt=1)=>{const g=GY+m-p.y;if(g>0)c+=1.6*g*g*wt;let d=B.sd(p,3)+.0;c+=sq(m-d)*w;d=B.caps(p,1);c+=sq(m-d)*w*.7;};
      t(_b.copy(H).lerp(k,.45),rt[0]*.86,.7);t(_b.copy(H).lerp(k,.75),rt[1]*.92,1);t(k,rt[2]*.98,1.1);t(_b.copy(k).lerp(fo,.38),rt[3],1.1);t(_b.copy(k).lerp(fo,.72),rt[4],1.1);t(fo,.050,1);
      _c.copy(to).sub(fo);t(_b.copy(fo).addScaledVector(_c,1.35),.030,1,1.4);{const h=_b.set(0,-r.J['foot'+s].y+.02,-.06).applyQuaternion(ftq).add(fo),g=GY+.012-h.y;if(g>0)c+=1.4*g*g;}
      // eigener Rumpf und anderes Bein
      c+=.9*sq(rt[2]*.6-me.sd(k,1))+.9*sq(rt[3]*.8-me.sd(_b.copy(k).lerp(fo,.4),1));if(o.other!==false){const w=r.wp,a=w['thigh'+ot],b=w['calf'+ot],e=w['foot'+ot];for(const[p,m]of[[k,rt[2]],[_b.copy(k).lerp(fo,.5),rt[3]],[_d.copy(fo),.045]]){c+=.9*sq(m*.9+rt[1]*.8-seg(p,a,b))+.9*sq(m*.9+rt[3]*.85-seg(p,b,e))+.7*sq(m*.8+.04-seg(p,e,w['toe'+ot]));}c+=.9*sq(rt[1]*1.55-seg(_b.copy(H).lerp(k,.8),a,b));}
      // Hüfte: Streckung, Spreizung, Kreuzung, Eindrehung; Knie
      const v=_e.copy(k).sub(H).normalize().applyQuaternion(pq);const ext=-v.z,ab=v.x*S;c+=.10*sq(v.y<.2?ext-.42:ext+.1)+.08*sq(ab-.80)+.08*sq(-ab-.38)+.10*sq(v.y-.80);
      _q.setFromUnitVectors(this.z[s],v);_f.set(0,0,1).applyQuaternion(_q);_g.copy(P).applyQuaternion(pq).addScaledVector(v,-_g.dot(v)).normalize();const tw=Math.acos(cl(_f.dot(_g),-1,1));c+=.020*sq(tw-.75);
      const L=T.distanceTo(H);c+=.5*sq(R.lu*.62-L)+.5*sq(L-(R.lu+R.lf));return c;};
    const c0=st.c??1,fr=this.fresh,big=(fr||c0>.0016)?BIGL:null;const go=fr||(this.n+(S>0?0:1))%2===0||c0>.004;if(go)st.c=search(st.x,o.plant?[.02,.02,.02,.3]:[.05,.05,.05,.3],cost,fr?9:c0<.0005?1:2,big,this.n>>1);
    let e=fr?1:1-Math.exp(-o.dt*20);if(!fr&&go&&c0>.0009&&cost(st.a)>st.c+.0009)e=Math.max(e,.55);for(let i=0;i<4;i++)st.a[i]+=(st.x[i]-st.a[i])*e;place(st.a);if(o.dt>0){this.ease(st,'pelvis',H,T,P,o.dt,4.2,13);if(T.y<GY+.055)T.y=GY+.055;r.leg(s,T,ftq.copy(fq),P);clampQ(r.wq['calf'+s],ftq,fl);if(st.q&&!fr)ftq.copy(st.q.slerp(ftq,1-Math.exp(-o.dt*22)));else st.q=ftq.clone();st.q.copy(ftq);r.leg(s,T,ftq,P);}}
  /** Arm: tgt(x) liefert Handziel, Fingerrichtung, Handrücken und Ellbogenpol */
  solveArm(s,tgt,opp,GY,o){const r=this.r,S=s==='L'?1:-1,st=this.arm[s],B=opp?opp.lim.body:null,me=this.body,sh=r.wp['uarm'+s],R=r.rest['arm'+s],cq=_piq.copy(r.wq.spine3).invert(),names=['uarm'+s,'farm'+s,'hand'+s],P=V(),K=r.wp['farm'+s],h=r.wp['hand'+s];let A=null;B?.near(sh,R.lu+R.lf+.30);me.near(sh,2);
    const place=x=>{A=tgt(x);if(A.T.y<GY+.03)A.T.y=GY+.03;_a.copy(A.T).sub(sh).normalize();P.copy(A.pole).applyQuaternion(_r.setFromAxisAngle(_a,x[3]));r.ik(A.T,P,names,R);};
    const cost=x=>{place(x);const hd=A.held;let c=.12*(x[0]*x[0]+x[1]*x[1]+x[2]*x[2])+.0014*x[3]*x[3]+.0013*x[4]*x[4]+.03*x[5]*x[5];
      const t=(p,m,own,w=1)=>{const g=GY+m-p.y;if(g>0)c+=1.4*g*g;if(B){c+=w*sq(m-B.sd(p,3));c+=.6*w*sq(m-B.caps(p,3));}if(own)c+=w*sq(m*.9-me.sd(p,3));};
      t(_b.copy(sh).lerp(K,.55),.050,false,.8);t(K,.050,true,1.1);t(_b.copy(K).lerp(h,.35),.046,true,1.1);t(_b.copy(K).lerp(h,.70),.040,true,1.1);t(h,.032,true,hd>.5?.8:1);if(hd<.98){t(_b.copy(h).addScaledVector(A.fd,.085),.028,true,1-hd);t(_b.copy(h).addScaledVector(A.fd,.155),.016,true,1-hd);}
      // Schulter: Oberarm nicht weit nach hinten oder quer durch die Brust
      const v=_e.copy(K).sub(sh).normalize().applyQuaternion(cq);c+=.05*sq(-v.z-.55)+.05*sq(-v.x*S-.45)+.04*sq(v.y-.92);
      _f.copy(h).sub(K).normalize();c+=.010*sq(.45-_f.dot(A.fd));const L=A.T.distanceTo(sh);c+=1.2*sq(L-(R.lu+R.lf-.004))*(1+3*hd)+3*sq(.19-L);return c;};
    const free=A=>0,g=o.grip,c0=st.c??1,fr=this.fresh,big=(fr||c0>.0012)?(g?BIGG:BIGA):null;const go=fr||(this.n+(S>0?1:0))%2===0||c0>.004;if(go)st.c=search(st.x,[g>.97?0:.05,g>.97?0:.05,g>.97?0:.05,.3,g>.02?.3:0,g>.02?.06:0],cost,fr?8:c0<.0005?1:2,big,this.n>>1);
    let e=fr?1:1-Math.exp(-o.dt*20);if(!fr&&go&&c0>.0009&&cost(st.a)>st.c+.0009)e=Math.max(e,.55);for(let i=0;i<6;i++)st.a[i]+=(st.x[i]-st.a[i])*e;place(st.a);if(o.dt>0){this.ease(st,'spine3',sh,A.T,P,o.dt,5.2,15);const k=fr||!st.fd?1:1-Math.exp(-o.dt*20),q=r.wq.spine3;for(const n of['fd','bk']){const v=_b.copy(A[n]).applyQuaternion(cq);if(!st[n])st[n]=v.clone();else{st[n].lerp(v,k);if(st[n].lengthSq()<.01)st[n].copy(v);st[n].normalize();}A[n].copy(st[n]).applyQuaternion(q);}st.g=st.g===undefined||fr?A.gp:st.g+(A.gp-st.g)*k;A.gp=st.g;}
    // Hand und Finger bleiben über dem Sägemehl
    if(A.T.y<GY+.035)A.T.y=GY+.035;{const lo=(GY+.018-A.T.y)/.17;if(A.fd.y<lo){A.fd.y=0;if(A.fd.lengthSq()<1e-4)A.fd.set(1,0,0);A.fd.normalize().multiplyScalar(Math.sqrt(1-lo*lo));A.fd.y=lo;}}return{...A,pole:P};}
}
const _eq=Q(),_piq=Q(),NOB={sd:()=>.3,caps:()=>.3,near(){}};
const N=null,BIGL=[[0,0,0,0],[0,0,0,.9],[0,0,0,-.9],[0,0,0,1.7],[0,0,0,-1.7],[N,.18,N,N],[.18,N,N,N],[-.18,N,N,N],[N,N,.18,N],[N,N,-.18,N],[N,.35,N,N]];
const BIGA=[[0,0,0,0,N,N],[0,0,0,1,N,N],[0,0,0,-1,N,N],[0,0,0,2,N,N],[0,0,0,-2,N,N],[.2,N,N,N,N,N],[-.2,N,N,N,N,N],[N,.2,N,N,N,N],[N,N,.2,N,N,N],[N,N,-.2,N,N,N]];
const BIGG=[[N,N,N,0,0,0],[N,N,N,1,N,N],[N,N,N,-1,N,N],[N,N,N,2,N,N],[N,N,N,-2,N,N],[N,N,N,0,.9,N],[N,N,N,0,-.9,N],[N,N,N,0,1.8,N],[N,N,N,0,-1.8,N],[N,N,N,0,2.7,N],[N,N,N,0,N,.2],[N,N,N,0,N,-.2]];
