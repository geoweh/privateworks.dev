// Gezeichnete Gesichter: alles in Millimetern, Ursprung zwischen den Augen, y nach oben.
export const FS=260,FX=130,FY=150; // Fläche der Zeichnung
const lerp=(a,b,t)=>a+(b-a)*t;
export function spline(p,n=14){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)));}}o.push(p[p.length-1]);return o;}
export class Pen{
  constructor(px,o){if(o){this.c=document.createElement('canvas');this.c.width=o.w;this.c.height=o.h;this.g=this.c.getContext('2d');this.g.setTransform(o.k,0,0,-o.k,o.ox*o.k,o.h-o.oy*o.k);return;}this.c=document.createElement('canvas');this.c.width=this.c.height=px;this.g=this.c.getContext('2d');const k=px/FS;this.g.setTransform(k,0,0,-k,FX*k,px-FY*k);}
  path(p){const g=this.g;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));}
  fill(p,col,a=1){this.path(p);this.g.globalAlpha=a;this.g.fillStyle=col;this.g.closePath();this.g.fill();this.g.globalAlpha=1;}
  /** Tuschestrich mit an- und abschwellender Breite */
  ink(pts,ws,col){const p=spline(pts),n=p.length,L=[],R=[];const W=t=>{const x=t*(ws.length-1),i=Math.min(ws.length-2,x|0),f=x-i,s=f*f*(3-2*f);return lerp(ws[i],ws[i+1],s)/2;};
    for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=W(i/(n-1));L.push([p[i][0]-dy*w,p[i][1]+dx*w]);R.push([p[i][0]+dy*w,p[i][1]-dx*w]);}
    this.fill([...L,...R.reverse()],col);}
}
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('');};
export const MOOD={
  ruhig:{},
  lachen:{lid:.78,low:.35,brow:1.6,ang:-1,mouth:'lachen',cheek:1},
  jubel:{shut:1,low:.5,brow:-2.6,ang:3.4,mouth:'schrei',furrow:1,cheek:1,big:1.18},
  geruehrt:{lid:.80,low:.42,brow:2.4,ang:-6.2,mouth:'bebt',cheek:1,tears:1},
  schmerz:{shut:1,low:.3,brow:-1.6,ang:-1.5,mouth:'zaehne',furrow:1},
  muede:{lid:.58,low:.1,brow:2.2,ang:-3.6,mouth:'oh',big:.86,sweat:1},
  fokus:{lid:.74,low:.22,brow:-3.2,ang:3.8,furrow:1},
  wut:{lid:.72,low:.25,brow:-4.2,ang:5.5,mouth:'schrei',furrow:1},
  biss:{lid:.62,low:.35,brow:-3.6,ang:4.6,mouth:'zaehne',furrow:1},
  staunen:{lid:1.22,brow:5.5,ang:-1.5,mouth:'oh',iris:.86}};
/** f: Gesichtsdaten der Figur, m: Stimmung, closed: Augen zu */
export function drawFace(f,moodName,closed,px=2048,style={}){closed=closed||!!MOOD[moodName].shut;
  const P=new Pen(px),M=new Pen(px>>1),m={lid:1,low:0,brow:0,ang:0,iris:1,...f.base,...MOOD[moodName]};if(moodName==='ruhig'&&f.calm)Object.assign(m,f.calm);
  const mouth=m.mouth||f.mouthType||'zu',I=style.ink||'#1d1210',sk=f.skin,sh=mix(sk,'#8a3a3a',.32),lw=style.lw||1;
  const E=f.eye,X=f.ex,fem=f.fem;
  M.g.fillStyle='#000';M.g.save();M.g.setTransform(1,0,0,1,0,0);M.g.fillRect(0,0,px,px);M.g.restore();
  // Wangenton
  const bl=(x,y,rx,ry,a,c)=>{const g=P.g;g.save();g.translate(x,y);g.scale(rx,ry);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,'0'));r.addColorStop(1,c+'00');g.fillStyle=r;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore();};
  for(const s of[1,-1])bl(s*(X+8),f.noseB*.72,17,11,(f.blush??.28)*(m.cheek?1.3:1),'#e0523f');
  bl(0,f.noseT,11,8,(f.blush??.28)*.8,'#e0523f');
  if(f.ruddy)for(const s of[1,-1])bl(s*(X+15),f.noseB*.95,25,22,f.ruddy*(m.cheek?1.25:1),'#d8412f');
  // Schatten unter Braue, Nase, Unterlippe
  for(const s of[1,-1]){const u=(a,b)=>[s*(X+a),b];
    const w=E.w,h=E.h*(closed?0:m.lid),t=E.tilt,lo=-E.h*(.80-m.low*.7);
    const up=closed?[u(-w*.96,-2.4),u(-w*.4,-4.6),u(w*.25,-5.2),u(w*.98,-2.4+t*.4)]:[u(-w*.98,-2.2),u(-w*.62,h*.62),u(-w*.05,h),u(w*.55,h*.80+t*.3),u(w,t*.75)];
    const dn=[u(w,t*.75),u(w*.62,lo*.72),u(0,lo),u(-w*.6,lo*.72-.4),u(-w*.98,-2.2)];
    const by=E.h+f.brow.y+m.brow;
    // Lidschatten
    P.fill(spline([u(-w*1.02,1),u(-w*.7,by-5),u(0,by-3.2),u(w*.85,by-5),u(w*1.12,2+t),u(w*.6,h*.8+t*.3),u(0,h),u(-w*.7,h*.6)]),sh,fem?.24:.42);
    if(!closed){const o=[...spline(up),...spline(dn)];M.fill(o,'#ff0000');
      // Lidschatten auf dem Augapfel
      }
    if(!closed){P.ink([u(-w*1.02,-2.6),u(-w*.62,h*.62+.3),u(-w*.05,h+.4),u(w*.55,h*.80+t*.3+.5),u(w*1.02,t*.75+.2),u(w*1.16,t+(fem?2.6:.2))],[.7,1.9*lw,2.5*lw,2.7*lw,2.1*lw,.2],I);
      P.ink([u(w*.98,t*.7),u(w*.62,lo*.74),u(w*.05,lo-.1),u(-w*.45,lo*.8)],[.9,.95*lw,.6*lw,.15],I);
      P.ink([u(-w*1.0,-2.2),u(-w*1.14,-3.4)],[1.1,.2],I);}
    else P.ink([u(-w*1.0,-2.2),u(-w*.4,-4.8),u(w*.25,-5.4),u(w,-2.6+t*.4),u(w*1.14,-1+t*.5)],[.6,2.*lw,2.4*lw,2.*lw,.2],I);
    // Lidfalte
    const cr=h+(fem?3.0:3.3)-(closed?-3:0);P.ink([u(-w*.62,cr*.80),u(0,cr+.6),u(w*.62,cr*.86+t*.4),u(w*1.02,t+2.5)],[.15,.75*lw,.7*lw,.15],I);
    if(E.lash)for(const[k,l]of[[.62,4.2],[.84,5.6],[1.04,5.8]]){const y0=k>1?t*.8:h*(k<.7?.76:.42)+t*.4;P.ink([u(w*k,y0),u(w*k+l*.45,y0+l*.42),u(w*k+l*.8,y0+l)],[1.5,1.,.15],I);}
    if(f.bag)P.ink([u(-w*.75,lo-3.2),u(-w*.1,lo-5.4),u(w*.5,lo-4.6)],[.15,.8*f.bag,.15],I);
    if(m.cheek)P.ink([u(-w*.55,lo-3.4),u(w*.1,lo-4.4),u(w*.8,lo-2.6)],[.15,.8,.15],I);
    if(closed&&m.shut)for(const[a,b,c]of[[1.5,4,8],[2.5,0,9],[1.5,-4,8]])P.ink([u(w+a,b-1),u(w+a+c*.5,b*1.35-1),u(w+a+c,b*2-1)],[1.1,.8,.1],I);
    if((f.crow||(m.cheek&&!fem))&&!m.shut)for(const[a,b,c]of[[3,4,7],[4,.5,8],[3,-3.5,7]])P.ink([u(w+a,b),u(w+a+c*.5,b+(b-1)*.18),u(w+a+c,b+(b-1)*.5)],[.7,.5,.1],I);
    // Braue: volle, spitz auslaufende Form mit Haarstrichen
    const B=f.brow,a=B.ang+m.ang,bi=by-a*.75,q=(k,d)=>{const x=lerp(-w*1.02-(m.furrow?1.6:0),w*1.28*B.len,k),y=lerp(bi,by+B.arch*.2+a*.42,k)+Math.sin(Math.pow(k,1.25)*Math.PI)*B.arch-(k>.7?(k-.7)*(k-.7)*B.arch*9:0);return u(x,y+d);};
    const th=k=>B.th*(fem?1:1.2)*(k<.12?.72+k*2.3:Math.pow(1-(k-.12)/.88,.62)),ks=Array.from({length:22},(_,i)=>i/21),bc=f.browC;
    P.fill([...ks.map(k=>q(k,th(k)*.52)),...ks.slice().reverse().map(k=>q(k,-th(k)*.48))],bc);
    for(let i=0;i<(B.hair||7);i++){const k=.04+i*.115,l=.13;P.ink([q(k,-th(k)*.36),q(k+l*.5,th(k)*.02),q(k+l,th(Math.min(1,k+l))*.40)],[.1,.55,.1],mix(bc,I,.65));}
    P.ink([q(.0,-th(0)*.5),q(.35,-th(.35)*.5),q(.7,-th(.7)*.5),q(1,0)],[.3,.9*lw,.8*lw,.2],I);
    // Zornfalten
    if(m.furrow)P.ink([[s*4.4,by-7],[s*3.2,by-1],[s*4.6,by+5]],[.2,1.2*lw,.15],I);
    if(f.furrow&&!m.furrow)P.ink([[s*4.2,by-6],[s*3.4,by-1.5],[s*4.2,by+2]],[.15,.7,.1],I);
    if(m.tears){const tx=w*.25;P.fill(spline([u(tx-2.4,lo-1),u(tx-3.6,lo-13),u(tx-1,lo-19),u(tx+2.4,lo-13),u(tx+2.2,lo-1)]),'#bfe6f7',.95);P.ink([u(tx-2.4,lo-1),u(tx-3.6,lo-13),u(tx-1,lo-19),u(tx+2.4,lo-13),u(tx+2.2,lo-1)],[.3,.8,1.1,.8,.3],'#3c7f9c');P.fill(spline([u(tx-1.6,lo-8),u(tx-2,lo-13),u(tx-1,lo-14),u(tx-.6,lo-9)]),'#ffffff');}
    if(m.sweat||mouth==='zaehne'&&!m.shut)for(const[x,y]of s>0?[[X+w*.4,by+13]]:[[X-w*.1,by+17],[X+w*1.25,-9]]){const q=[[s*x,y+5],[s*x-1.9,y-.4],[s*x,y-2.4],[s*x+1.9,y-.4],[s*x,y+5]];P.fill(spline(q),'#cfeefb',.95);P.ink(q,[.3,.8,1,.8,.3],'#3c7f9c');}
    // Nasolabialfalte
    const nl=f.nl||0,ex=mouth==='zu'||(mouth==='bebt'&&fem)?0:fem?.55:1;if(nl||ex)P.ink([[s*(f.noseW+2.5),f.noseB+5],[s*(f.noseW+8+ex*2),f.noseB-4],[s*(f.noseW+10+ex*4),f.mouth+3-ex*2]],[.15,(.55+nl*.5+ex*.35)*lw,.12],I);
    if(f.freck)for(const[x,y,r]of[[14,-19,.75],[19,-22,.9],[24,-18,.7],[22,-27,.7],[29,-23,.85],[17,-27,.6],[33,-19,.6],[27,-30,.6]]){P.g.beginPath();P.g.arc(s*x+(s>0?0:1.4),y+f.freck-(s>0?0:1.2),r,0,7);P.g.fillStyle=mix(sk,'#a5482a',.62);P.g.fill();}
  }
  // Nase
  const nT=f.noseT,nB=f.noseB,nw=f.noseW;
  P.fill(spline([[-nw*.92,nB+4.5],[-nw*.55,nB+.2],[0,nB-1.6],[nw*.55,nB+.2],[nw*.92,nB+4.5],[nw*.35,nB+3.6],[0,nB+2.2],[-nw*.35,nB+3.6]]),sh,.8);
  P.fill(spline([[2.5,nB-3],[6,nB-4.2],[4.6,nB-8.5],[1.6,nB-9.5],[1.2,nB-6]]),sh,.38);
  for(const s of[1,-1]){P.ink([[s*nw*.30,nB+1.4],[s*nw*.52,nB+3.1],[s*nw*.78,nB+2.0]],[.2,(fem?1.5:2.1)*lw,.3],I);
    P.ink([[s*nw*.84,nB+1.6],[s*nw*1.05,nB+5],[s*nw*.95,nB+9.4],[s*nw*.74,nB+11.4]],[.2,(fem?.7:1.05)*lw,.8*lw,.1],I);}
  P.ink([[-nw*.32,nB+.6],[0,nB-1.4],[nw*.32,nB+.6]],[.15,.95*lw,.15],I);
  if(!fem)P.ink([[nw*.42,nT+22],[nw*.50,nT+12],[nw*.62,nT+4.5]],[.1,.75*lw,.1],I);
  if(f.noseBump)P.ink([[-6,nT+19],[0,nT+21],[6.5,nT+18.4]],[.12,.7,.1],I);
  // Mund
  const my=f.mouth,mw=f.mouthW,lip=f.lip,Tn='#fbf6ec',dk='#4a1218',tg='#d8604f';
  const lipU=(y)=>[[-mw,y],[-mw*.55,y+2.2],[-mw*.18,y+3.6],[0,y+2.6],[mw*.18,y+3.6],[mw*.55,y+2.2],[mw,y]];
  if(mouth==='zu'){const c=m.curl??f.curl??1.2,k=m.skew??f.skew??0,L=[[-mw,my+c-k],[-mw*.55,my-.5],[-mw*.16,my+.2],[0,my-.6],[mw*.16,my+.2],[mw*.55,my-.4+k*.4],[mw,my+c+k*1.4]];
    if(lip){P.fill([...spline([[-mw*.88,my+c*.5],[-mw*.45,my+2.8],[-mw*.14,my+4.8],[0,my+3.8],[mw*.14,my+4.8],[mw*.45,my+2.8],[mw*.88,my+c*.5]]),...spline(L.slice(1,6).reverse())],lip);P.fill([...spline(L.slice(1,6)),...spline([[mw*.70,my-1.2],[mw*.36,my-5.6],[0,my-6.8],[-mw*.36,my-5.6],[-mw*.70,my-1.2]])],mix(lip,'#ffffff',.12));P.fill(spline([[-3,my-2.6],[1,my-2.2],[5,my-2.8],[1,my-3.8]]),'#ffffff',.55);}
    else P.fill(spline([[-mw*.6,my+.6],[-mw*.18,my+3.6],[0,my+2.7],[mw*.18,my+3.6],[mw*.6,my+.6],[0,my-.4]]),sh,.45);
    P.ink(L,[.5,1.3*lw,1.7*lw,1.25*lw,1.7*lw,1.4*lw,.6],I);
    for(const s of[1,-1])P.ink([[s*mw+s*.2,my+c+(s>0?k*1.4:-k)+1.5],[s*(mw+1.6),my+c+(s>0?k*1.4:-k)-.4],[s*(mw+1.2),my+c+(s>0?k*1.4:-k)-2.6]],[.12,1.15*lw,.12],I);
    P.ink([[-mw*.36,my-8.2],[0,my-9.4],[mw*.36,my-8.2]],[.15,1.15*lw,.15],I);if(!lip)P.fill(spline([[-mw*.42,my-8],[0,my-9],[mw*.42,my-8],[mw*.2,my-11.4],[-mw*.2,my-11.4]]),sh,.42);
  }else if(mouth==='bebt'){const L=[[-mw*1.02,my-3.2],[-mw*.6,my+1.2],[-mw*.22,my+.2],[0,my+1.4],[mw*.22,my+.2],[mw*.6,my+1.2],[mw*1.02,my-3.2]];if(lip)P.fill([...spline(L),...spline([[mw*.75,my-3.4],[mw*.3,my-6],[-mw*.3,my-6],[-mw*.75,my-3.4]])],lip);P.ink(L,[.5,1.6,1.3,1.8,1.3,1.6,.5],I);P.ink([[-mw*.42,my-8],[0,my-7.2],[mw*.42,my-8]],[.15,1.3,.15],I);for(const s of[1,-1]){P.ink([[s*mw*.55,my-13],[s*mw*.3,my-15.5],[s*mw*.12,my-13.6]],[.15,.8,.15],I);P.ink([[s*(mw+2),my+1.5],[s*(mw+3.4),my-3],[s*(mw+1.4),my-6.5]],[.15,1.1,.15],I);}
  }else{
    const w=(m.big||1)*mw*({lachen:1.16,schrei:1.0,zaehne:1.12,oh:.62}[mouth]),up={lachen:[3.4,-1,-1.6],schrei:[-1,3.2,4],zaehne:[-1.2,2.6,3],oh:[0,4,5]}[mouth],dp={lachen:-15,schrei:-19,zaehne:-7.5,oh:-19}[mouth]*(m.big||1);
    const U=[[-w,my+up[0]],[-w*.55,my+up[1]],[0,my+up[2]],[w*.55,my+up[1]],[w,my+up[0]]],sq=mouth==='zaehne'?.92:mouth==='schrei'?.86:.70,D=[[w,my+up[0]],[w*sq,my+dp*.55],[w*.42,my+dp*.96],[0,my+dp],[-w*.42,my+dp*.96],[-w*sq,my+dp*.55],[-w,my+up[0]]];
    if(mouth==='oh'){U.length=0;D.length=0;const ry=-dp*.62,cy=my-2;for(let i=0;i<=12;i++){const t=Math.PI-i/12*Math.PI;U.push([Math.cos(t)*w,cy+Math.sin(t)*ry*.8]);D.push([-Math.cos(t)*w,cy-Math.sin(t)*ry]);}}
    const sh2=[...spline(U),...spline(D)];
    if(lip){const g=P.g;g.save();P.path(sh2);g.closePath();g.lineWidth=4.2;g.lineJoin='round';g.strokeStyle=lip;g.stroke();g.restore();}
    P.fill(sh2,dk);const g=P.g;g.save();P.path(sh2);g.closePath();g.clip();
    if(mouth==='zaehne'){P.fill([[-w,my+9],[w,my+9],[w,my-14],[-w,my-14]],Tn);P.ink([[-w,my-2.6],[0,my-1.8],[w,my-2.6]],[.5,1.1,.5],I);for(let i=-4;i<=4;i++)P.ink([[i*w*.215,my+6],[i*w*.21,my-10]],[.35,.5,.35],mix(Tn,I,.55));}
    else if(mouth!=='oh'){const d=mouth==='lachen'?6.6:5.4;P.fill([...spline(U),[w,my+up[1]-d*.55],...spline([[w*.8,my+up[1]-d],[0,my+up[2]-d-.6],[-w*.8,my+up[1]-d]])],Tn);P.ink([[-w*.84,my+up[1]-d+.4],[0,my+up[2]-d-.6],[w*.84,my+up[1]-d+.4]],[.3,.8,.3],I);for(const i of[-2,-1,0,1,2])P.ink([[i*w*.23,my+up[2]+1],[i*w*.225,my+up[2]-d]],[.1,.34,.1],mix(Tn,I,.5));P.fill(spline([[-w*.6,my+dp*1.05],[-w*.3,my+dp*.62],[0,my+dp*.70],[w*.3,my+dp*.62],[w*.6,my+dp*1.05],[0,my+dp*1.2]]),tg);if(mouth==='schrei')P.fill([[-w*.5,my+dp*.86],[w*.5,my+dp*.86],[w*.4,my+dp*1.1],[-w*.4,my+dp*1.1]],Tn);}
    g.restore();P.ink([...U],[1.2*lw,1.7*lw,1.4*lw,1.7*lw,1.2*lw],I);P.ink(D,[1.2,1.1*lw,1.5*lw,1.8*lw,1.5*lw,1.1*lw,1.2],I);
    P.ink([[-w*.34,my+dp-5],[0,my+dp-6],[w*.34,my+dp-5]],[.15,1.1*lw,.15],I);
  }
  if(f.cleft)P.ink([[0,f.chin+15],[.7,f.chin+10],[0,f.chin+6]],[.15,1.1,.12],I);
  if(f.foreh)for(const[y,w,d]of[[31,24,1.6],[39,28,2.2],[47,21,1.4]].slice(0,f.foreh))P.ink([[-w,y-d],[-w*.4,y+d*.4],[0,y-.3],[w*.45,y+d*.5],[w,y-d]],[.1,.75,.45,.75,.1],I);
  if(f.scar)P.ink(f.scar,[.2,1.1,.8,.2],mix(sk,'#a03a30',.7));
  if(f.plaster){const g=P.g;g.save();g.translate(...f.plaster);g.rotate(-.16);const r=(x,y,w,h,c)=>{g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,2);g.fillStyle=c;g.fill();g.lineWidth=.7;g.strokeStyle=I;g.stroke();};r(0,0,20,7,'#e9c39a');r(0,0,7,7,'#f6e2c6');g.restore();}
  return{face:P.c,mask:M.c};
}
