// Figuren: lädt chars.bin, baut Skinned Meshes und löst Posen (FK-Wirbelsäule + IK-Gliedmassen).
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
export let DATA=null;
export function parseChars(buf){
  const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n;
  const A=(T,off,len)=>new T(buf.slice(o+off,o+off+len*T.BYTES_PER_ELEMENT));
  h.index=A(Uint32Array,h.index,h.ni);h.uv=A(Float32Array,h.uv,h.nv*2);h.uv2=A(Float32Array,h.uv2,h.nv*2);h.si=A(Uint8Array,h.si,h.nv*4);h.sw=A(Uint8Array,h.sw,h.nv*4);
  for(const k in h.variants){const v=h.variants[k];const p=A(Uint16Array,v.pos,h.nv*3),f=new Float32Array(h.nv*3);for(let i=0;i<f.length;i++){const c=i%3;f[i]=v.lo[c]+p[i]/65535*(v.hi[c]-v.lo[c]);}v.pos=f;v.nrm=A(Int8Array,v.nrm,h.nv*3);v.nt=A(Int8Array,v.nt,h.nv*3);v.ao=A(Uint8Array,v.ao,h.nv);}
  h.ref=A(Int16Array,h.ref,(h.mats.find(m=>m.name==='beard').v1-h.mats.find(m=>m.name==='beard').v0+h.mats.find(m=>m.name==='hair').v1-h.mats.find(m=>m.name==='hair').v0)*3);h.morph.d=h.morph.d.map(([a,b])=>[A(Int16Array,a,h.morph.nv*3),A(Int8Array,b,h.morph.ns*3)]);
  h.bi={};h.bones.forEach((b,i)=>h.bi[b]=i);
  return DATA=h;
}
const geoCache={},headCache={};
const HEAD=['skin','teeth','lash','eye'];
function base(v,a,b){const h=DATA,g=new THREE.BufferGeometry(),n=b-a;
  g.setAttribute('position',new THREE.BufferAttribute(v.pos.subarray(a*3,b*3),3));g.setAttribute('normal',new THREE.BufferAttribute(v.nrm.subarray(a*3,b*3),3,true));
  g.setAttribute('nt',new THREE.BufferAttribute(v.nt.subarray(a*3,b*3),3,true));g.setAttribute('uv',new THREE.BufferAttribute(h.uv.subarray(a*2,b*2),2));g.setAttribute('ao',new THREE.BufferAttribute(v.ao.subarray(a,b),1,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(h.si.subarray(a*4,b*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(h.sw.subarray(a*4,b*4),4,true));g.boundingSphere=new THREE.Sphere(V(0,1,0),3);return g;}
export const matOf=n=>DATA.mats.find(m=>m.name===n);
export function geometry(vn){ // Körper ohne Kopfteile
  if(geoCache[vn])return geoCache[vn];const h=DATA,g=base(h.variants[vn],0,h.nv);g.setAttribute('uvb',new THREE.BufferAttribute(h.uv2,2));g.setIndex(new THREE.BufferAttribute(h.index,1));
  h.mats.forEach((m,i)=>{if(!HEAD.includes(m.name)&&m.name!=='hair'&&m.name!=='beard')g.addGroup(m.start,m.count,i);});return geoCache[vn]=g;
}
export function morphArr(k,a,b,nrm){const [d,n]=DATA.morph.d[k],o=new Float32Array((b-a)*3);if(!nrm){const e=Math.min(b,DATA.morph.nv);for(let i=a*3;i<e*3;i++)o[i-a*3]=d[i]/5e5;}else{const e=Math.min(b,DATA.morph.ns);for(let i=a*3;i<e*3;i++)o[i-a*3]=n[i]/100;}return o;}
function headGeometry(vn){
  if(headCache[vn])return headCache[vn];const h=DATA,vs=HEAD.map(matOf),v1=Math.max(...vs.map(m=>m.v1)),g=base(h.variants[vn],0,v1);g.setIndex(new THREE.BufferAttribute(h.index,1));vs.forEach(m=>g.addGroup(m.start,m.count,h.mats.indexOf(m)));
  if(h.morph.names.length){g.morphAttributes.position=[];g.morphAttributes.normal=[];}for(let k=0;k<h.morph.names.length;k++){g.morphAttributes.position.push(new THREE.BufferAttribute(morphArr(k,0,v1),3));g.morphAttributes.normal.push(new THREE.BufferAttribute(morphArr(k,0,v1,1),3));}g.morphTargetsRelative=true;return headCache[vn]=g;
}
// ---- Körperoberfläche als Radius-Tabellen (Ruhelage) für Kollisionen
const NA=24,NH=14,surfCache={};
export const SEG=['torso','thighL','thighR','calfL','calfR'];
function surfaces(vn){
  if(surfCache[vn])return surfCache[vn];const h=DATA,v=h.variants[vn],J=k=>V(...v.joints[k]),out={};
  const def={torso:[V(0,J('thighL').y-.02,(J('pelvis').z+J('spine3').z)/2-.0),V(0,J('neck').y-.01,(J('pelvis').z+J('spine3').z)/2),['shirt','zw','belt','collar'],['pelvis','spine1','spine2','spine3','clavL','clavR','thighL','thighR']]};
  for(const s of'LR'){def['thigh'+s]=[J('thigh'+s),J('calf'+s),['zw','hose'],['thigh'+s,'pelvis','calf'+s]];def['calf'+s]=[J('calf'+s),J('foot'+s),['hose'],['calf'+s]];}
  for(const k in def){const[a,b,ms,bs]=def[k],ax=b.clone().sub(a),len=ax.length();ax.divideScalar(len);const e1=V(0,0,1).addScaledVector(ax,-ax.z).normalize(),e2=V().crossVectors(ax,e1),R=new Float32Array(NA*NH),bi=bs.map(x=>h.bi[x]),q=V();
    for(const mn of ms){const m=matOf(mn);for(let i=m.v0;i<m.v1;i++){let w=0;for(let j=0;j<4;j++)if(bi.includes(h.si[i*4+j]))w+=h.sw[i*4+j];if(w<140)continue;q.set(v.pos[i*3],v.pos[i*3+1],v.pos[i*3+2]);if(k!=='torso'&&(k.endsWith('L')?q.x<.0:q.x>.0))continue;q.sub(a);const t=q.dot(ax)/len;if(t<-.05||t>1.05)continue;const x=q.dot(e1),y=q.dot(e2),r=Math.hypot(x,y),A=(Math.round((Math.atan2(y,x)/6.2832+1)*NA))%NA,H=Math.min(NH-1,Math.max(0,Math.round(t*(NH-1))));if(r>R[H*NA+A])R[H*NA+A]=r;}}
    for(let it=0;it<4;it++)for(let H=0;H<NH;H++)for(let A=0;A<NA;A++)if(!R[H*NA+A]){let s=0,c=0;for(const[x,y]of[[H,A+1],[H,A-1],[H+1,A],[H-1,A]]){if(x<0||x>=NH)continue;const z=R[x*NA+(y+NA)%NA];if(z){s+=z;c++;}}if(c)R[H*NA+A]=s/c;}
    out[k]={a,ax,len,e1,e2,R};}
  return surfCache[vn]=out;
}
const _a=V(),_b=V(),_c=V(),_m=new THREE.Matrix4(),_q=Q();
/** Quaternion, die Achsenpaar (d0,p0) auf (d1,p1) dreht */
function frameQ(d,p,out){_a.copy(d).normalize();_b.copy(p).addScaledVector(_a,-p.dot(_a));if(_b.lengthSq()<1e-8)_b.set(_a.y,_a.z,_a.x).addScaledVector(_a,-(_a.y*_a.x+_a.z*_a.y+_a.x*_a.z));_b.normalize();_c.crossVectors(_a,_b);_m.makeBasis(_a,_b,_c);return out.setFromRotationMatrix(_m);}
const E=new THREE.Euler();
export const eul=(p,y,r,out=Q())=>out.setFromEuler(E.set(p,y,r,'YXZ'));

export class Rig{
  constructor(vn,mats){
    const h=DATA,J=h.variants[vn].joints;this.vn=vn;this.J={};for(const k in J)this.J[k]=V(...J[k]);
    this.bones=h.bones.map((b,i)=>{const o=new THREE.Bone();o.name=b;return o;});
    this.root=new THREE.Group();this.bones.forEach(b=>this.root.add(b));
    const inv=h.bones.map(b=>new THREE.Matrix4().makeTranslation(-J[b][0],-J[b][1],-J[b][2]));
    this.skel=new THREE.Skeleton(this.bones,inv);
    this.mesh=new THREE.SkinnedMesh(geometry(vn),mats);this.mesh.bind(this.skel,new THREE.Matrix4());this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;
    this.root.add(this.mesh);
    const hm=mats.map(m=>m);this.head=new THREE.SkinnedMesh(headGeometry(vn),hm);this.head.bind(this.skel,new THREE.Matrix4());this.head.frustumCulled=false;this.head.castShadow=this.head.receiveShadow=true;this.root.add(this.head);
    this.mi=this.head.morphTargetInfluences;this.surf=surfaces(vn);this.headR=.112;
    this.b={};h.bones.forEach((n,i)=>this.b[n]=this.bones[i]);
    this.hipH=this.J.pelvis.y;const j=this.J;
    this.rest={};
    for(const s of'LR'){
      const S=s==='L'?1:-1;
      this.rest['arm'+s]={u:j['farm'+s].clone().sub(j['uarm'+s]),f:j['hand'+s].clone().sub(j['farm'+s]),h:j['fing1'+s].clone().sub(j['hand'+s])};
      this.rest['leg'+s]={u:j['calf'+s].clone().sub(j['thigh'+s]),f:j['foot'+s].clone().sub(j['calf'+s])};
      const A=this.rest['arm'+s],L=this.rest['leg'+s];
      for(const o of[A,L]){o.lu=o.u.length();o.lf=o.f.length();}
      // Pole in Ruhelage: Ellbogen nach hinten, Knie nach vorn
      A.pole=V(0,0,-1);L.pole=V(0,0,1);
      A.uq=frameQ(A.u,A.pole,Q()).invert();A.fq=frameQ(A.f,A.pole,Q()).invert();
      // Hand: Fingerrichtung + Handrücken
      const across=j['thumb'+s].clone().sub(j['fing1'+s]);A.back=V().crossVectors(A.h,across).multiplyScalar(-S).normalize();if(A.back.y<-.2&&false)A.back.negate();
      A.hq=frameQ(A.h,A.back,Q()).invert();
      L.uq=frameQ(L.u,L.pole,Q()).invert();L.fq=frameQ(L.f,L.pole,Q()).invert();
    }
    this.wp={};this.wq={};h.bones.forEach(b=>{this.wp[b]=V();this.wq[b]=Q();});
    this.anchors={};
  }
  /** Weltpunkt eines Ruhelage-Punkts p, der an Knochen b hängt */
  at(b,p,out=V()){return out.copy(p).sub(this.J[b]).applyQuaternion(this.wq[b]).add(this.wp[b]);}
  child(b,par){this.wp[b].copy(this.J[b]).sub(this.J[par]).applyQuaternion(this.wq[par]).add(this.wp[par]);}
  /** Pose in Weltkoordinaten: {hip:V3, hipQ:Quat, sp:[pitch,yaw,roll], hd:[p,y,r], clav:{L,R}} */
  torso(o){
    const w=this.wq,p=this.wp;p.pelvis.copy(o.hip);w.pelvis.copy(o.hipQ);
    const S=o.sp,ks=[.3,.36,.34];['spine1','spine2','spine3'].forEach((b,i)=>{const par=i?'spine'+i:'pelvis';this.child(b,par);w[b].copy(w[par]).multiply(eul(S[0]*ks[i],S[1]*ks[i],S[2]*ks[i],_q));});
    this.child('neck','spine3');w.neck.copy(w.spine3).multiply(eul(o.hd[0]*.45,o.hd[1]*.4,o.hd[2]*.4,_q));
    this.child('head','neck');w.head.copy(w.neck).multiply(eul(o.hd[0]*.55,o.hd[1]*.6,o.hd[2]*.6,_q));
    for(const s of'LR'){this.child('clav'+s,'spine3');const c=o.clav?.[s]||[0,0,0];w['clav'+s].copy(w.spine3).multiply(eul(c[0],c[1],c[2],_q));this.child('uarm'+s,'clav'+s);this.child('thigh'+s,'pelvis');}
  }
  /** Zwei-Knochen-IK. T Ziel, P Pol (Richtung, Welt) */
  ik(T,Pd,names,R){
    const w=this.wq,p=this.wp,A=p[names[0]],d=_t1.copy(T).sub(A);let L=d.length();const mx=R.lu+R.lf-.004,mn=Math.abs(R.lu-R.lf)+.05;
    if(L<1e-5){d.set(0,-1,0);L=1e-5;}d.divideScalar(L);L=Math.min(mx,Math.max(mn,L));
    const ca=(R.lu*R.lu+L*L-R.lf*R.lf)/(2*R.lu*L),a=Math.acos(Math.min(1,Math.max(-1,ca)));
    const pl=_t2.copy(Pd).addScaledVector(d,-Pd.dot(d));if(pl.lengthSq()<1e-6)pl.set(d.z,d.x,d.y).addScaledVector(d,-(d.z*d.x+d.x*d.y+d.y*d.z));pl.normalize();
    const u=_t3.copy(d).multiplyScalar(Math.cos(a)).addScaledVector(pl,Math.sin(a));
    const K=p[names[1]].copy(A).addScaledVector(u,R.lu),F=_t4.copy(A).addScaledVector(d,L),f=_t5.copy(F).sub(K);
    const side=names[0][0]==='u'?1:1; // Pol zeigt beim Gelenk nach aussen
    w[names[0]].copy(frameQ(u,pl,_q2)).multiply(R.uq);w[names[1]].copy(frameQ(f,pl,_q2)).multiply(R.fq);
    p[names[2]].copy(F);return f;
  }
  leg(s,foot,fq,pole){const R=this.rest['leg'+s];this.ik(foot,pole,['thigh'+s,'calf'+s,'foot'+s],R);this.wq['foot'+s].copy(fq);this.child('toe'+s,'foot'+s);this.wq['toe'+s].copy(fq);}
  /** Arm: Handgelenkziel, Pol, Fingerrichtung+Handrücken (Welt), Griff 0..1 */
  arm(s,T,pole,fd,bk,grip,mx){
    const R=this.rest['arm'+s],w=this.wq,p=this.wp,S=s==='L'?1:-1;(this.grip||(this.grip={}))[s]=grip;
    const f=this.ik(T,pole,['uarm'+s,'farm'+s,'hand'+s],R);
    const hq=w['hand'+s];if(fd)hq.copy(frameQ(fd,bk,_q2)).multiply(R.hq);else hq.copy(w['farm'+s]);
    if(mx){ // Handgelenk: Beugung begrenzen, Verdrehung um den Unterarm bleibt erlaubt
      const fd1=_t1.copy(R.h).normalize().applyQuaternion(hq),fa=_t2.copy(f).normalize(),c=Math.min(1,Math.max(-1,fd1.dot(fa))),a=Math.acos(c);if(a>mx){const ax=_t3.crossVectors(fd1,fa);if(ax.lengthSq()>1e-8)hq.premultiply(_q4.setFromAxisAngle(ax.normalize(),a-mx));}}
    // Unterarm-Verdrehung auf halbem Weg zur Hand
    this.child('farm2'+s,'farm'+s);const fw=w['farm'+s],rel=_q3.copy(fw).invert().multiply(hq),ax=_t1.copy(R.f).normalize(),dt=rel.x*ax.x+rel.y*ax.y+rel.z*ax.z;
    _q4.set(ax.x*dt,ax.y*dt,ax.z*dt,rel.w);const ln=Math.hypot(_q4.x,_q4.y,_q4.z,_q4.w);if(ln>1e-4)_q4.set(_q4.x/ln,_q4.y/ln,_q4.z/ln,_q4.w/ln);else _q4.identity();if(_q4.w<0)_q4.set(-_q4.x,-_q4.y,-_q4.z,-_q4.w);
    w['farm2'+s].copy(fw).multiply(_q5.identity().slerp(_q4,.62));w['farm'+s].multiply(_q5.identity().slerp(_q4,.2));
    // Finger krümmen um die Querachse
    const ac=_t2.crossVectors(R.h,R.back).normalize();
    this.child('fing1'+s,'hand'+s);w['fing1'+s].copy(hq).multiply(_q.setFromAxisAngle(ac,-grip*1.25));
    this.child('fing2'+s,'fing1'+s);w['fing2'+s].copy(w['fing1'+s]).multiply(_q.setFromAxisAngle(ac,-grip*1.75));
    this.child('thumb'+s,'hand'+s);w['thumb'+s].copy(hq).multiply(_q.setFromAxisAngle(ac,-grip*.7));
  }
  /** Abstand zur Körperoberfläche (negativ = innen). n erhält die Richtung nach aussen (Welt). */
  sd(p,n,skipLegs){
    let best=9;const S=this.surf;
    for(const k in S){if(skipLegs&&k!=='torso')continue;const q=S[k];
      const bs=k==='torso'?TB:[k];
      for(const b of bs){_s1.copy(p).sub(this.wp[b]).applyQuaternion(_sq.copy(this.wq[b]).invert()).add(this.J[b]).sub(q.a);const t=_s1.dot(q.ax)/q.len;
        if(k==='torso'){const y=_s1.y+q.a.y,i=TB.indexOf(b),lo=i?(this.J[b].y+this.J[TB[i-1]].y)*.5+.03:-9,hi=i<3?(this.J[TB[i+1]].y+this.J[b].y)*.5+.05:9;if(y<lo||y>hi)continue;}
        const over=t<0?-t*q.len:t>1?(t-1)*q.len:0;const x=_s1.dot(q.e1),y=_s1.dot(q.e2),r=Math.hypot(x,y)||1e-5,h=Math.min(1,Math.max(0,t))*(NH-1),H=Math.min(NH-2,h|0),fh=h-H,a=((Math.atan2(y,x)/6.2832+1)*NA)%NA,A=a|0,fa=a-A,A1=(A+1)%NA,G=(u,v)=>q.R[u*NA+v%NA];
        const rr=(G(H,A)*(1-fa)+G(H,A1)*fa)*(1-fh)+(G(H+1,A)*(1-fa)+G(H+1,A1)*fa)*fh;let d=r-rr;if(over>0)d=d>0?Math.hypot(d,over):(over>.04?over:Math.max(d,over-.05));
        if(d<best){best=d;if(n){n.copy(q.e1).multiplyScalar(x/r).addScaledVector(q.e2,y/r).applyQuaternion(this.wq[b]);}}}}
    const hd=_s1.set(0,.075*(this.headS||1),.012*(this.headS||1)).applyQuaternion(this.wq.head).add(this.wp.head),dh=p.distanceTo(hd)-this.headR;if(dh<best){best=dh;if(n)n.copy(p).sub(hd).normalize();}
    return best;
  }
  flush(){for(const b in this.b){this.b[b].position.copy(this.wp[b]);this.b[b].quaternion.copy(this.wq[b]);}}
}
const TB=['pelvis','spine1','spine2','spine3'],_s1=V(),_sq=Q();
const _t1=V(),_t2=V(),_t3=V(),_t4=V(),_t5=V(),_q2=Q(),_q3=Q(),_q4=Q(),_q5=Q();
