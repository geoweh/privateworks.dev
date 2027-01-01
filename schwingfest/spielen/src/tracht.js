// Kleidung: Schwingerhemd, Zwilch, Mutz, Frauentracht, Eichenkranz. Zeichnungen in Millimetern ab Gurthöhe.
import * as THREE from 'three';import{Pen,spline}from'./face2d.js';import{matOf,DATA}from'./rig.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),INK='#1b1218';
export const PW=520,PH=620,PX=260,PY=50;
const sheet=(k=2.6)=>new Pen(0,{w:PW*k|0,h:PH*k|0,k,ox:PX,oy:PY});
const tex=p=>{const t=new THREE.CanvasTexture(p.c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;};
const line=(p,pts,w,c,close)=>{const g=p.g;p.path(pts);if(close)g.closePath();g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.strokeStyle=c;g.stroke();};
const dot=(p,x,y,r,c,ink=1)=>{const g=p.g;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();if(ink){g.lineWidth=ink;g.strokeStyle=INK;g.stroke();}};
const edel=(p,x,y,r,c='#fffaf0',a0=0)=>{const g=p.g;for(const pass of[0,1])for(let i=0;i<8;i++){const a=a0+i*Math.PI/4,l=r*(i%2?.78:1.05),w=r*.17;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*1.7,l*.55,0,l);g.quadraticCurveTo(-w*1.7,l*.55,0,0);if(pass){g.fillStyle=c;g.fill();}else{g.lineWidth=1.8;g.strokeStyle=INK;g.stroke();}g.restore();}for(let i=0;i<6;i++)dot(p,x+Math.cos(i*1.047)*r*.17,y+Math.sin(i*1.047)*r*.17,r*.10,'#f1bd3c',0);dot(p,x,y,r*.10,'#c98d1f',0);};
const silver=(p,x,y,r)=>{dot(p,x,y,r,'#d9dde2',1.4);for(let i=0;i<8;i++)dot(p,x+Math.cos(i*.785)*r*.68,y+Math.sin(i*.785)*r*.68,r*.24,'#f8fafc',.5);dot(p,x,y,r*.36,'#ffffff',.8);};
const rose=(p,x,y,r,c,c2)=>{const g=p.g;for(const[a,l]of[[2.6,1.5],[.4,1.5],[-.7,1.4],[3.8,1.4]]){const e=[x+Math.cos(a)*r*l,y+Math.sin(a)*r*l];p.fill(spline([[x,y],[x+Math.cos(a+.45)*r,y+Math.sin(a+.45)*r],e,[x+Math.cos(a-.45)*r,y+Math.sin(a-.45)*r],[x,y]]),'#3f7a3c');p.ink([[x,y],e],[1,.4],INK);}dot(p,x,y,r,c,1.6);for(let i=0;i<5;i++){const a=i*1.257+.3;p.ink([[x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9],[x+Math.cos(a+.7)*r*.62,y+Math.sin(a+.7)*r*.62],[x+Math.cos(a+1.6)*r*.78,y+Math.sin(a+1.6)*r*.78]],[.3,1.5,.3],INK);}dot(p,x,y,r*.42,c2,1.2);p.ink([[x-r*.2,y],[x,y+r*.2],[x+r*.2,y-r*.05]],[.3,1.2,.3],INK);};
/** Schwingerhemd vorn/hinten */
export function shirtPrint(ch,H,Yn){const f=sheet(),b=sheet(),g=f.g,d=ch.open??80,ap=Yn-d;
  // offener Ausschnitt
  if(d>0){f.fill([[-46,Yn+46],[46,Yn+46],[30,Yn-2],[4,ap],[-4,ap],[-30,Yn-2]],ch.skin);if(ch.under)f.fill([[-60,Yn-8],[0,Yn-16],[60,Yn-8],[4,ap-4],[-4,ap-4]],ch.under);else if(!ch.f.fem)f.ink([[0,Yn-14],[1,Yn-d*.5],[0,ap+14]],[.2,1.4,.2],INK);
    for(const s of[1,-1]){f.fill([[s*30,Yn+4],[s*46,Yn-8],[s*17,ap+8],[s*4,ap]],ch.rev||ch.shirt);f.ink([[s*31,Yn+6],[s*20,Yn-d*.42],[s*4,ap]],[1.2,1.8,1.2],INK);f.ink([[s*46,Yn-6],[s*33,Yn-d*.42],[s*14,ap+6]],[.4,1.2,.4],INK);}}
  const top=d>0?ap:Yn+10;for(const x of[-13,13])f.ink([[x,top+(d>0?4:0)],[x,top/2],[x,-40]],[.8,1.1,.8],INK);
  for(let y=top-24;y>14;y-=74){dot(f,0,y,5.4,ch.btn||'#f4efe2',1.5);dot(f,-1.5,y,.7,INK,0);dot(f,1.5,y,.7,INK,0);}
  if(ch.pocket!==0){const x0=52,x1=118,y1=H-150,y0=y1-78;f.ink([[x0,y1],[x0+1,y0+10],[x0+8,y0],[(x0+x1)/2,y0-3]],[1,1.2,1.2,1],INK);f.ink([[(x0+x1)/2,y0-3],[x1-8,y0],[x1,y0+10],[x1,y1]],[1,1.2,1.2,1],INK);line(f,[[x0,y1],[x1,y1]],1.3,INK);line(f,[[x0,y1-11],[x1,y1-11]],.9,INK);}
  b.ink([[-150,H-62],[0,H-58],[150,H-62]],[.8,1.5,.8],INK);b.ink([[-9,H-60],[-6,H/2],[-10,20]],[1.2,.9,.2],INK);b.ink([[9,H-60],[6,H/2],[10,20]],[1.2,.9,.2],INK);
  if(ch.susp){const st=(p,pts)=>{line(p,pts,31,INK);line(p,pts,28,ch.susp);for(const o of[-9,9])line(p,pts.map(q=>[q[0]+o,q[1]]),.9,INK);};
    for(const s of[1,-1]){st(f,[[s*96,H+40],[s*92,H*.6],[s*84,26]]);f.fill([[s*84-17,34],[s*84+17,34],[s*84+13,8],[s*84-13,8]],'#c9ced4');line(f,[[s*84-17,34],[s*84+17,34],[s*84+13,8],[s*84-13,8]],1.6,INK,1);st(b,[[s*92,H+40],[s*46,H*.45],[s*34,-20]]);}}
  return[tex(f),tex(b)];}
/** Schwarzer Samtmutz mit Paspel, Edelweissstickerei und Silberknöpfen */
export function mutzPrint(ch,H,Yn){const f=sheet(),b=sheet(),t=ch.tr||{},p1=t.pasp||'#c8242c',lp='#36323f',ap=H*.43;
  f.fill([[0,ap],[92,Yn+84],[-92,Yn+84]],'#fbfaf6');line(f,[[-9,ap+18],[-9,Yn+20]],1,INK);line(f,[[9,ap+18],[9,Yn+20]],1,INK);for(let y=ap+40;y<Yn-6;y+=46)dot(f,0,y,3.4,'#ffffff',1.1);
  if(t.tie){const y=Yn-14;f.fill([[-15,y+15],[15,y+15],[9,y-9],[-9,y-9]],t.tie);f.fill([[-9,y-9],[9,y-9],[15,y-40],[0,y-52],[-15,y-40]],t.tie);line(f,[[-9,y-9],[9,y-9]],2,'#ffffff');}
  for(const s of[1,-1]){const L=[[0,ap],[s*120,H*.79],[s*92,H*.83],[s*122,H*.875],[s*86,Yn+88],[s*74,Yn+88],[s*70,Yn+40]];f.fill(L,lp);const o=L.slice(0,5);line(f,o,13,INK);line(f,o,10.5,p1);if(t.pasp!=='#ffffff'){line(f,o.map(q=>[q[0]*.945,q[1]+1]),3.2,'#ffffff');}
    line(f,[[0,ap],[s*70,Yn+40],[s*74,Yn+88]],2.2,INK);
    const x=s*78,y=H*.735;f.ink([[x,y],[x+s*6,y-24],[x-s*8,y-52]],[1.6,2.4,.6],'#c9b04a');f.ink([[x+s*4,y-22],[x+s*20,y-24],[x+s*24,y-8]],[.8,2.4,.4],'#c9b04a');f.ink([[x,y-34],[x-s*14,y-32],[x-s*18,y-20]],[.8,2.,.4],'#8fa05a');edel(f,x,y+4,17,'#fdfbf4',s*.2);
    for(const q of[[104,H*.80],[100,H*.86]])dot(f,s*q[0],q[1],4.4,'#e4e8ec',1.4);
    // Taschen
    const pk=(x0,x1,y)=>{const r=[[x0,y-14],[x0,y+4],[x1,y+7],[x1,y-11]];line(f,r,10,INK);line(f,r,7.5,p1);if(t.pasp!=='#ffffff')line(f,r,2.4,'#fff');};pk(s*98,s*158,H*.16);if(s>0)pk(104,154,H*.55);}
  const e=[[0,ap],[-17,ap-26],[-19,ap*.4],[-19,-46]];line(f,e,13,INK);line(f,e,10.5,p1);if(t.pasp!=='#ffffff')line(f,e.map(q=>[q[0]+3,q[1]]),3,'#fff');
  for(let i=0;i<5;i++)for(const x of[8,56])dot(f,x,ap-30-i*(ap-34)/4.6,5.2,'#e4e8ec',1.5),dot(f,x-1.4,ap-28.6-i*(ap-34)/4.6,1.5,'#ffffff',0);
  for(const s of[1,-1])b.ink([[s*88,H-20],[s*62,H*.5],[s*44,-30]],[1,1.8,1],'#0d0b12');b.ink([[0,H],[0,H*.5],[0,-30]],[1,1.6,1],'#0d0b12');line(b,[[-95,H+30],[0,H-22],[95,H+30]],11,p1);
  return[tex(f),tex(b)];}
/** Mieder mit Göller, Silberrosetten und Verschnürung */
export function miederPrint(ch,H,Yn){const f=sheet(),b=sheet(),t=ch.tr||{},Y=H*.60,wh='#fdfbf6';
  const neck=[[-235,H+60],[-235,Y+60],[-150,Y+80],[-104,Y+72],[-84,Y+14],[-60,Y],[0,Y-6],[60,Y],[84,Y+14],[104,Y+72],[150,Y+80],[235,Y+60],[235,H+60]];
  for(const[p,back]of[[f,0],[b,1]]){p.fill(back?[[-235,H+60],[-235,Y+60],[-150,Y+90],[-100,Y+84],[-72,Y+44],[0,Y+36],[72,Y+44],[100,Y+84],[150,Y+90],[235,Y+60],[235,H+60]]:neck,wh);for(let x=-56;x<=56;x+=9)p.ink([[x,Y+(back?46:4)],[x*.97,H*.76],[x*.92,Yn+16]],[.5,.9,.4],'#a79fb4');}
  // Träger
  for(const s of[1,-1])for(const p of[f,b]){const q=[[s*84,Y+8],[s*92,H*.80],[s*96,H+50]];line(p,q,25,INK);line(p,q,22,'#2a2631');}
  // Göller
  for(const p of[f,b]){const G=[[-92,H+60],[-90,Yn+18],[-62,Yn-26],[0,Yn-44],[62,Yn-26],[90,Yn+18],[92,H+60]];p.fill(spline(G),'#2a2631');line(p,spline(G),2,INK);for(let i=1;i<24;i++){const q=spline(G)[i*3+4];if(q)dot(p,q[0]*1.03,q[1]-3,3.2,'#2a2631',.9);}}
  for(const s of[1,-1])silver(f,s*58,Yn+6,11);silver(f,0,Yn-25,12);
  line(f,[[-84,Y+14],[-60,Y],[0,Y-6],[60,Y],[84,Y+14]],7,INK);line(f,[[-84,Y+14],[-60,Y],[0,Y-6],[60,Y],[84,Y+14]],3.4,t.lace||'#c8ccd4');
  // Einsatz und Verschnürung
  const n=5,yt=Y-24,yb=H*.10,xw=i=>44-i*3.4,yy=i=>yt-(yt-yb)*i/(n-1);f.fill([[-xw(0)+6,yt+12],[xw(0)-6,yt+12],[xw(4)-6,yb-14],[0,yb-46],[-xw(4)+6,yb-14]],t.latz||'#1c1922');
  if(t.latz2)for(let y=yb-10;y<yt+8;y+=17)for(let x=-24;x<=24;x+=16)edel(f,x+((y/17|0)%2)*8-4,y,5.4,t.latz2);
  for(let i=0;i<n-1;i++)for(const s of[1,-1]){const q=[[s*xw(i),yy(i)],[-s*xw(i+1),yy(i+1)]];line(f,q,3.8,INK);line(f,q,2.4,t.schnur||'#dfe3e8');}
  for(let i=0;i<n;i++)for(const s of[1,-1])silver(f,s*xw(i),yy(i),8.6);
  for(const s of[1,-1]){silver(f,s*90,H*.80,10);for(const o of[0,6]){const c=[[s*90,H*.79],[s*(104+o),H*.55],[s*(108+o*1.5),H*.30],[s*(100+o),H*.12]];line(f,spline(c),3.4,INK);line(f,spline(c),2,'#dfe3e8');}
    f.ink([[s*72,Y-6],[s*66,H*.35],[s*50,-20]],[1,1.8,1],'#0d0b12');b.ink([[s*70,Y+30],[s*54,H*.35],[s*36,-20]],[1,1.8,1],'#0d0b12');}
  if(t.rose){rose(f,18,Y+12,16,t.rose,t.rose2||'#8c1626');rose(f,42,Y+4,9,'#f3c6cf','#d98a9c');rose(f,-4,Y+2,8,'#f7e3c0','#dcae62');}
  return[tex(f),tex(b)];}
// ---------------------------------------------------------------- Geometrie
export class Tailor{
  constructor(rig,ch){this.r=rig;this.ch=ch;this.J=rig.J;this.v=DATA.variants[rig.vn];this.P=this.v.pos;this.bi=DATA.bi;}
  w(i,...n){let s=0;for(let j=0;j<4;j++){const b=DATA.si[i*4+j];for(const x of n)if(b===this.bi[x])s+=DATA.sw[i*4+j]/255;}return s;}
  armness(i){return this.w(i,'uarmL','uarmR','farmL','farmR','farm2L','farm2R','handL','handR');}
  /** Position entlang des Arms: 0 Schulter, 1 Ellbogen, 2 Handgelenk; liefert t und Achspunkt */
  arm(p,s){const J=this.J,a=J['uarm'+s],b=J['farm'+s],c=J['hand'+s],d1=b.clone().sub(a),d2=c.clone().sub(b),t1=p.clone().sub(a).dot(d1)/d1.lengthSq(),t2=p.clone().sub(b).dot(d2)/d2.lengthSq();return t2>0&&t1>.8?[1+t2,b.clone().addScaledVector(d2,t2)]:[t1,a.clone().addScaledVector(d1,t1)];}
  /** Radiustabelle um die Hochachse */
  tab(parts,y0,y1,zc,keep){const N=48,R=new Float32Array(N);for(const n of parts){const m=matOf(n);for(let i=m.v0;i<m.v1;i++){const x=this.P[i*3],y=this.P[i*3+1],z=this.P[i*3+2]-zc;if(y<y0||y>y1||(keep&&!keep(i)))continue;const a=((Math.atan2(x,z)/6.28319+1)*N+.5)%N|0,r=Math.hypot(x,z);if(r>R[a])R[a]=r;}}
    for(let k=0;k<N;k++)for(let a=0;a<N;a++)if(!R[a])R[a]=R[(a+1)%N]||R[(a+N-1)%N];for(let k=0;k<3;k++){const S=R.slice();for(let a=0;a<N;a++)R[a]=(2*S[a]+S[(a+1)%N]+S[(a+N-1)%N])/4;}
    return f=>{const x=((f/6.28319+2)*N)%N,i=x|0,t=x-i;return R[i%N]*(1-t)+R[(i+1)%N]*t;};}
  geo(P,U,U2,SI,SW,I){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(P,3));g.setIndex(I);
    // verschweisste Normalen
    const n=P.length/3,key=new Map(),id=new Int32Array(n);let c=0;for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e4)+'_'+Math.round(P[i*3+1]*2e4)+'_'+Math.round(P[i*3+2]*2e4);if(!key.has(k))key.set(k,c++);id[i]=key.get(k);}
    const A=new Float32Array(c*3),a=V(),b=V(),d=V();for(let t=0;t<I.length;t+=3){const[i,j,k]=[I[t],I[t+1],I[t+2]];a.fromArray(P,i*3);b.fromArray(P,j*3).sub(a);d.fromArray(P,k*3).sub(a);b.cross(d);for(const q of[i,j,k]){A[id[q]*3]+=b.x;A[id[q]*3+1]+=b.y;A[id[q]*3+2]+=b.z;}}
    const N=new Float32Array(n*3);for(let i=0;i<n;i++){a.fromArray(A,id[i]*3).normalize();a.toArray(N,i*3);}g.setAttribute('normal',F(N,3));
    const L=Array.from({length:c},()=>[]);for(let t=0;t<I.length;t+=3)for(let e=0;e<3;e++){const x=id[I[t+e]],y=id[I[t+(e+1)%3]];L[x].push(y);L[y].push(x);}
    let W=new Float32Array(c*3);for(let i=0;i<c;i++){a.fromArray(A,i*3).normalize().toArray(W,i*3);}for(let it=0;it<(this.sm??3);it++){const O=W.slice();for(let i=0;i<c;i++){let x=O[i*3]*2,y=O[i*3+1]*2,z=O[i*3+2]*2;for(const j of L[i]){x+=O[j*3];y+=O[j*3+1];z+=O[j*3+2];}const l=Math.hypot(x,y,z)||1;W[i*3]=x/l;W[i*3+1]=y/l;W[i*3+2]=z/l;}}
    const T=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)T[i*3+k]=W[id[i]*3+k];g.setAttribute('nt',F(T,3));
    g.setAttribute('uv',F(U,2));g.setAttribute('uvb',F(U2,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',F(SW,4));return g;}
  /** Vorhandenes Kleidungsstück verschieben */
  shell(part,keep,move,tag){const m=matOf(part),P=[],U=[],U2=[],SI=[],SW=[],I=[],mp=new Map(),p=V(),h=DATA;for(let t=m.start;t<m.start+m.count;t+=3){const q=[h.index[t],h.index[t+1],h.index[t+2]];if(!q.every(keep))continue;for(const i of q){if(!mp.has(i)){mp.set(i,P.length/3);p.fromArray(this.P,i*3);const u=move(p,i)||0;P.push(p.x,p.y,p.z);U.push(h.uv[i*2],h.uv[i*2+1]);U2.push(tag?tag(i):-1,u);for(let k=0;k<4;k++){SI.push(h.si[i*4+k]);SW.push(h.sw[i*4+k]/255);}}I.push(mp.get(i));}}return this.geo(P,U,U2,SI,SW,I);}
  /** Schlauch um den Arm von t0 bis t1, off(t,phi) = Abstand zum Arm */
  sleeve(s,t0,t1,off){const J=this.J,NT=26,NF=30,P=[],U=[],U2=[],SI=[],SW=[],I=[],R=new Float32Array(41),q=V();for(const n of['skin','shirt']){const m=matOf(n);for(let i=m.v0;i<m.v1;i++){if(this.w(i,'uarm'+s,'farm'+s,'farm2'+s,'hand'+s)<.75)continue;q.fromArray(this.P,i*3);const[t,c]=this.arm(q,s);if(t<0||t>2)continue;const k=Math.round(t*20),r=q.distanceTo(c);if(n==='skin'||t<.66)R[k]=Math.max(R[k],r);}}
    for(let k=0;k<9;k++)for(let i=0;i<41;i++)if(!R[i])R[i]=R[Math.min(40,i+1)]||R[Math.max(0,i-1)];for(let k=0;k<2;k++){const S=R.slice();for(let i=1;i<40;i++)R[i]=(S[i-1]+2*S[i]+S[i+1])/4;}
    const a=J['uarm'+s],b=J['farm'+s],c=J['hand'+s],bi=this.bi,at=t=>t<1?a.clone().lerp(b,t):b.clone().lerp(c,t-1);for(let i=0;i<=NT;i++){const t=t0+(t1-t0)*i/NT,p=at(t),d=at(t+.06).sub(at(t-.06)).normalize(),e1=V(0,0,1).addScaledVector(d,-d.z).normalize(),e2=V().crossVectors(d,e1),x=Math.max(0,Math.min(2,t))*20,k=Math.min(39,x|0),r0=R[k]+(R[k+1]-R[k])*(x-k);const f=Math.min(1,Math.max(0,(t-.72)/.56)),w=f*f*(3-2*f),f2=Math.min(1,Math.max(0,(t-1.45)/.2)),cl=Math.max(0,.18-t)/.36;
      for(let j=0;j<=NF;j++){const ph=j/NF*6.28319,r=r0+off((t-t0)/(t1-t0),ph);const v=p.clone().addScaledVector(e1,Math.cos(ph)*r).addScaledVector(e2,Math.sin(ph)*r);P.push(v.x,v.y,v.z);U.push(ph*.09,t*.3);U2.push((t-t0)/(t1-t0),ph);SI.push(t>1.45?bi['farm2'+s]:bi['clav'+s],bi['uarm'+s],bi['farm'+s],0);SW.push(t>1.45?f2:cl,(1-w)*(1-(t>1.45?0:cl)),t>1.45?1-f2:w,0);}}
    for(let i=0;i<NT;i++)for(let j=0;j<NF;j++){const x=i*(NF+1)+j,y=x+NF+1;I.push(x,x+1,y,y,x+1,y+1);}return this.geo(P,U,U2,SI,SW,I);}
  /** Rock oder Schürze: Ringe um die Hüfte */
  skirt(yT,yB,f0,f1,o){const zc=this.J.pelvis.z+.01,NF=Math.round(150*(f1-f0)/6.28319),NY=26,P=[],U=[],U2=[],SI=[],SW=[],I=[],R0=this.tab(['shirt'],yT-.0,yT+.05,zc,i=>this.armness(i)<.2),H=[];for(let j=0;j<=NY;j++){const y=yT-(yT-yB)*j/NY;H.push(this.tab(['hose'],y-.03,y+.03,zc));}
    const bi=this.bi,cir=[];for(let i=0;i<=NF;i++){const f=f0+(f1-f0)*i/NF;let m=0;for(let j=0;j<=NY;j++){const s=j/NY,y=yT-(yT-yB)*s,want=R0(f)+.012+.115*Math.pow(s,.55)+.105*s,hip=H[j](f)+.018;m=Math.max(m*.995,Math.max(want,hip));const pl=Math.sin(f*(o.pl||27)*1.)*(.003+.013*s)*(o.pa??1),r=m+o.off+pl;P.push(Math.sin(f)*r,y,Math.cos(f)*r+zc);U.push(f*.21,y);U2.push(s,f);const k=.62*Math.min(1,s*1.4),l=.5+.5*Math.max(-1,Math.min(1,Math.sin(f)*2.2));SI.push(bi.pelvis,bi.thighL,bi.thighR,0);SW.push(1-k,k*l,k*(1-l),0);}}
    for(let i=0;i<NF;i++)for(let j=0;j<NY;j++){const a=i*(NY+1)+j,b=a+NY+1;I.push(a,a+1,b,b,a+1,b+1);}return this.geo(P,U,U2,SI,SW,I);}
  /** Langes Gurtende, hängt vor der offenen Zwilchhose */
  tongue(){const yb=this.ch.beltY,m=matOf('zw'),L=.27,NS=22,P=[],U=[],U2=[],SI=[],SW=[],I=[],z=y=>{let r=-1;for(let i=m.v0;i<m.v1;i++){const x=this.P[i*3],yy=this.P[i*3+1];if(Math.abs(x-.02)<.035&&Math.abs(yy-y)<.02)r=Math.max(r,this.P[i*3+2]);}return r;};const Z=[];let zm=0;for(let i=0;i<=NS;i++){const y=yb+.012-L*i/NS;zm=Math.max(z(y)+.011,zm-.004);Z.push(zm+(i<4?.010:.004)+.010*Math.sin(i/NS*3.1));}
    const W=.0135,bi=this.bi;for(let i=0;i<=NS;i++){const t=i/NS,x=.010+.030*Math.pow(t,1.3)+.006*Math.sin(t*6),y=yb+.012-L*t,w=t>.93?W*(1-(t-.93)/.07*.75):W;for(const[u,dz]of[[-1,0],[1,0],[1,-.004],[-1,-.004]]){P.push(x+u*w,y,Z[i]+dz);U.push(u,t);U2.push(-1,0);SI.push(bi.pelvis,bi.thighL,0,0);SW.push(1-.25*t,.25*t,0,0);}}
    for(let i=0;i<NS;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;I.push(a,a+4,b,b,a+4,b+4);}this.sm=0;const g=this.geo(P,U,U2,SI,SW,I);this.sm=3;return g;}
}
/** Eichenkranz mit Eicheln, Abzeichen und Kranzband. S: Kopffläche */
export function wreath(S,ch){const gold=ch.f.fem,P=[],N=[],U=[],U2=[],I=[],A={P:[],N:[],I:[]},hb=ch.wh??20;let id=0;const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
  const el=az=>{const q=Math.abs(az)/180;return(ch.we??30)+7-q*q*17-q*6;};
  const leaf=(p,d,n,L,W)=>{const s=V().crossVectors(d,n).normalize(),b0=P.length/3,NS=16;id++;const w=t=>W*Math.pow(Math.sin(Math.PI*Math.min(1,.04+t*.96)),.62)*(.66+.34*Math.abs(Math.cos(t*Math.PI*3.1)))*(t<.12?t/.12*.6+.12:1);for(let i=0;i<=NS;i++){const t=i/NS;for(const u of[-1,-.5,0,.5,1]){const c=p.clone().addScaledVector(d,L*t).addScaledVector(s,u*w(t)).addScaledVector(n,.007*Math.sin(t*3)-.006*u*u+(t>.7?(t-.7)*.02:0));P.push(c.x,c.y,c.z);const m=n.clone().addScaledVector(s,u*.55).addScaledVector(d,(t-.4)*.5).normalize();N.push(m.x,m.y,m.z);U.push(u,t);U2.push((id*.618)%1,0);}}for(let i=0;i<NS;i++)for(let j=0;j<4;j++){const a=b0+i*5+j,b=a+5;I.push(a,b,a+1,b,b+1,a+1);}};
  for(const s of[1,-1])for(let i=0;i<11;i++){const az=s*(174-i*16.6);for(const k of[0,2,1]){const a2=az+(rnd()-.5)*8,p=S.p(a2,el(a2)+(k-1)*5,hb-(k===0?3:0)+rnd()*3),q=S.p(a2-s*9,el(a2-s*9)+(k-1)*10+(rnd()-.5)*7,hb+2),d=q.sub(p).normalize(),n=p.clone().sub(S.c).normalize();n.addScaledVector(d,-n.dot(d)).normalize();n.addScaledVector(V(0,1,0),.12*(k-1)).normalize();leaf(p,d,n,.050+rnd()*.008,.0175+rnd()*.003);}}
  // Eicheln
  const ball=(c,ax,L,R,cap)=>{const e1=V(ax.y,ax.z,ax.x).cross(ax).normalize(),e2=V().crossVectors(ax,e1),b0=A.P.length/3;for(let i=0;i<=10;i++)for(let j=0;j<=12;j++){const a=i/10*Math.PI,f=j/12*6.28319,x=Math.cos(a),r=Math.sin(a),k=cap?1:1;const n=ax.clone().multiplyScalar(x*R/L).addScaledVector(e1,r*Math.cos(f)).addScaledVector(e2,r*Math.sin(f)).normalize(),p=c.clone().addScaledVector(ax,x*L*k).addScaledVector(e1,r*Math.cos(f)*R).addScaledVector(e2,r*Math.sin(f)*R);A.P.push(p.x,p.y,p.z);A.N.push(n.x,n.y,n.z);}for(let i=0;i<10;i++)for(let j=0;j<12;j++){const a=b0+i*13+j,b=a+13;A.I.push(a,b,a+1,b,b+1,a+1);}};
  for(const s of[1,-1])for(const[a,e]of[[34,13],[47,16],[58,9],[70,15]]){const p=S.p(s*a,el(a)+e,hb+7),n=p.clone().sub(S.c).normalize(),ax=n.clone().multiplyScalar(.5).add(V(s*.5,.7,0)).normalize();ball(p,ax,.0125,.0078);}
  const mk=(P,N,U,U2,I)=>{const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(P,3));g.setAttribute('normal',F(N,3));g.setAttribute('nt',F(N,3));g.setAttribute('uv',F(U,2));g.setAttribute('uvb',F(U2,2));g.setIndex(I);return g;};
  // Kranzband
  const R={P:[],N:[],U:[],U2:[],I:[]},az=ch.ribbon??118;for(const[o,l]of[[0,.25],[13,.21]]){const p0=S.p(az+o,el(az)-4,hb+2),n=p0.clone().sub(S.c).setY(0).normalize(),s=V().crossVectors(V(0,1,0),n).normalize(),b0=R.P.length/3;for(let i=0;i<=24;i++){const t=i/24,c=p0.clone().addScaledVector(n,.020*Math.sin(t*2.2)+.014*Math.sin(t*7)*t).addScaledVector(V(0,-1,0),l*t).addScaledVector(V(0,0,1),.035*t);for(const u of[-1,-.34,.34,1]){const q=c.clone().addScaledVector(s,u*.017);R.P.push(q.x,q.y,q.z);R.N.push(n.x,n.y,n.z);R.U.push(u,t);R.U2.push(0,0);}}for(let i=0;i<24;i++)for(let j=0;j<3;j++){const a=b0+i*4+j,b=a+4;R.I.push(a,b,a+1,b,b+1,a+1);}}
  const z=new Array(A.P.length/3*2).fill(0);
  // Abzeichen
  const B={P:[],N:[],U:[],U2:[],I:[]},c=S.p(0,el(0)+1,hb+19),n=c.clone().sub(S.c).normalize(),up=V(0,1,0).addScaledVector(n,-n.y).normalize(),sd=V().crossVectors(up,n);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=c.clone().addScaledVector(sd,u*.0125).addScaledVector(up,v*.0125);B.P.push(q.x,q.y,q.z);B.N.push(n.x,n.y,n.z);B.U.push(u,v);B.U2.push(0,0);}B.I.push(0,1,2,0,2,3);
  return{leaf:mk(P,N,U,U2,I),acorn:mk(A.P,A.N,z,z,A.I),band:mk(R.P,R.N,R.U,R.U2,R.I),badge:mk(B.P,B.N,B.U,B.U2,B.I),gold};}
