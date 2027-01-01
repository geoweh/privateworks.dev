// Comic-Darstellung: Flächenfarben mit gezeichneten Schatten, Tuschekonturen, Haarsträhnen, Posen.
import * as THREE from 'three';import{DATA,Rig,matOf,eul}from'./rig.js';import{drawFace,FS,FX,FY}from'./face2d.js';import{Tailor,shirtPrint,mutzPrint,miederPrint,wreath,PW,PH,PX,PY}from'./tracht.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h).convertLinearToSRGB(),D2=Math.PI/180;
export const G={uTint:{value:V(1,1,1)},uShade:{value:V(1,1,1)},uL:{value:V(-.55,.62,.56).normalize()},uSt:{value:0},uDpr:{value:2.6},uRes:{value:new THREE.Vector2(1,1)},uLW:{value:1},tFs:{value:null},tFh:{value:null},tFz:{value:null},tE:{value:null}};
// ---- Edelweissmuster, gestochen gezeichnet
export function edelTex(px=1024){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,px,px);
  const fl=(x,y,r,a)=>{for(const ox of[-px,0,px])for(const oy of[-px,0,px]){g.save();g.translate(x+ox,y+oy);g.rotate(a);
    for(const pass of[0,1])for(let i=0;i<9;i++){g.save();g.rotate(i*Math.PI*2/9+(i%2)*.08);const l=r*(i%2?.86:1.06),w=r*.17;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(w*1.5,-l*.35,w*1.2,-l*.8,0,-l);g.bezierCurveTo(-w*1.2,-l*.8,-w*1.5,-l*.35,0,0);if(!pass){g.lineWidth=px*.012;g.strokeStyle='#0000ff';g.stroke();}else{g.fillStyle='#ff0000';g.fill();}g.restore();}
    for(let i=0;i<7;i++){const q=i?r*.17:0,t=i*Math.PI/3;g.beginPath();g.arc(Math.cos(t)*q,Math.sin(t)*q,r*.085,0,7);g.fillStyle='#00ff00';g.fill();}
    g.restore();}};
  fl(px*.25,px*.25,px*.17,.1);fl(px*.75,px*.75,px*.17,.5);
  for(const[x,y,a]of[[.75,.25,.4],[.25,.75,-.5]])for(const s of[-1,1]){g.save();g.translate(x*px,y*px);g.rotate(a);g.beginPath();g.moveTo(0,px*.05);g.quadraticCurveTo(s*px*.055,0,s*px*.018,-px*.055);g.quadraticCurveTo(0,-px*.01,0,px*.05);g.fillStyle='#b00000';g.fill();g.restore();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t;}
const REG=`float sst(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float regH(vec3 r){float x=abs(r.x),y=r.y,z=r.z;float f=uHl.x-.007*exp(-(x/.022)*(x/.022))-max(x-.050,0.)*.5;float l=f+(-.022-f)*sst(-.034,-.066,z);l=l+(-.080-l)*sst(-.088,-.118,z);vec2 e=vec2((y+.022)/.034,(z+.088)/.020);return (y-l)/.02-exp(-dot(e,e))*step(.060,x)*3.5;}
float regB(vec3 r){float x=abs(r.x),y=r.y,z=r.z;float t=(x<.030?-.055:-.055-clamp((x-.030)/.012,0.,1.)*.020)+clamp((-z-.030)/.05,0.,1.)*.062;float w=-.150+clamp(-z/.08,0.,1.)*.03;return min(min((t-y)/.012,(y-w)/.02),(z+.085)/.012);}`;
const SK=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 nt;varying vec3 vR,vRN,vN,vT,vP;varying vec2 vU,vU2;
#ifdef CLOTH
attribute vec2 uvb;
#endif
#ifdef FIST
uniform vec4 uFa;uniform vec4 uFb;uniform vec2 uFi;uniform vec4 uHa,uHb;varying float vFg;
#endif
`;
const SKM=`vec3 transformed=position;vec3 objectNormal=normal;vec3 tn=nt;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#ifdef USE_SKINNING
tn=(skinMatrix*vec4(tn,0.)).xyz;
#endif
#include <skinning_vertex>
vR=position;vRN=normal;
#ifdef FIST
vFg=0.;for(int i=0;i<4;i++){float id=skinIndex[i];if(id==uFa.x||id==uFa.y||(id==uFa.z&&distance(position,uHa.xyz)>uHa.w))vFg+=skinWeight[i]*uFi.x;if(id==uFb.x||id==uFb.y||(id==uFb.z&&distance(position,uHb.xyz)>uHb.w))vFg+=skinWeight[i]*uFi.y;}
#endif
vU=uv;vU2=vec2(-1.);
#ifdef CLOTH
vU2=uvb;
#endif
vN=normalize(normalMatrix*objectNormal);vT=normalize(normalMatrix*tn);
vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);vP=mvPosition.xyz;`;
export const VS=SK.replace('#include <skinning_pars_vertex>','#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>')+`void main(){${SKM}
gl_Position=projectionMatrix*mvPosition;vec3 transformedNormal=vN;vec4 worldPosition=modelMatrix*vec4(transformed,1.);
#include <shadowmap_vertex>
}`;
const COMMON=`uniform vec3 uL,uTint,uShade;uniform float uSt,uDpr,uLW;uniform vec2 uRes;uniform vec3 uHl;`;
const LIB=`float dots(vec2 p,float per,float a){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p/per;vec2 g=fract(p)-.5;return length(g);}
float hatch(vec2 p,float per,float a){float c=cos(a),s=sin(a);float q=(c*p.x+s*p.y)/per;return abs(fract(q)-.5)*2.;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* k Grundfarbe, l Licht 0..1, l2 zweite Stufe, ink deckende Tusche, rim Kantenlicht, kind: 0 Haut 1 Stoff 2 Haar 3 Leder */
vec3 tone(vec3 k,float l,float l2,float rim,float kind,float rich){
  vec2 p=gl_FragCoord.xy/uDpr;vec3 c;
  if(uSt<.5){ // Klare Linie
    vec3 s=k*mix(vec3(.80,.74,.80),vec3(.86,.72,.70),step(kind,.5));c=mix(s,k,l);
  }else if(uSt<1.5){ // Serie: warme Lichter, violette Schatten, Kantenlicht, Rasterverlauf
    vec3 s=k*mix(vec3(.60,.52,.78),vec3(.80,.52,.56),step(kind,.5));vec3 d=s*vec3(.70,.62,.86);
    c=mix(mix(d,s,l2),mix(k,k*vec3(1.05,1.02,.94)+.015,rich),l);
    float r=dots(p,3.6,.6);float g=(1.-l)*l2;c=mix(c,d,g*smoothstep(.02,-.02,r-.36*(1.-rich))*.38);
    c=mix(c,min(vec3(1.),k*1.18+vec3(.16,.13,.08)),rim*.9*(1.-l));
  }else if(uSt<2.5){ // Tusche: harte schwarze Schatten mit Schraffur
    float g=lum(k);k=mix(vec3(g)*vec3(1.04,1.,.90),k,.66);k=k*.94+vec3(.05,.045,.03);vec3 s=k*vec3(.72,.68,.70);c=mix(s,k,l);
    float w=1.-l2;float h=hatch(p,3.4,.72);float dk=smoothstep(.10,-.10,h-w*1.35+.18)*step(.02,w);c=mix(c,vec3(.075,.06,.075),dk);
  }else{ // Manga: Grau mit Raster, Rot als einzige Farbe
    float red=smoothstep(.22,.40,k.r-max(k.g,k.b));float g=lum(k);g=kind<.5?1.:smoothstep(.02,.80,g);vec3 b=vec3(mix(.10,1.,g));if(g>.30&&g<.86&&kind>.5){float r=dots(p,2.9,.785);b=mix(vec3(1.),vec3(.12),smoothstep(.06,-.06,r-.60*sqrt(1.-g)));}
    if(kind>.5)b=mix(b,vec3(.86,.12,.10),red);
    float r=dots(p,2.9,.785);vec3 s=mix(b,b*.0+vec3(.10),smoothstep(.06,-.06,r-.27)*step(.3,lum(b)));c=mix(s,b,l);c=mix(vec3(.08),c,mix(1.,l2,step(.5,kind)));
  }
  return c*mix(uTint*uShade,uTint,l);}
vec3 inkCol(vec3 k){return uSt<.5?mix(k*.20,vec3(.10,.07,.07),.55):uSt<1.5?k*k*vec3(.26,.17,.30)+vec3(.05,.02,.05):vec3(.06,.045,.055);}`;
export const FHD=`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vR,vRN,vN,vT,vP;varying vec2 vU,vU2;uniform vec3 c1,c2,c3;uniform vec4 uA;uniform sampler2D tF;
${COMMON}${REG}${LIB}
uniform sampler2D tPf,tPb;uniform float uBy,uDust;
vec4 printed(){vec2 q=vec2(vR.x*1000.+260.,(vR.y-uBy)*1000.+50.)/vec2(520.,620.);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);vec4 a=texture2D(tPf,q),b=texture2D(tPb,q);return vRN.z>0.?a:b;}
vec3 dust(vec3 o,vec2 u,float hv){if(uDust<=0.)return o;vec2 g=u*210.;vec2 i=floor(g);float h=h21(i);vec2 c=vec2(.3+.4*h21(i+7.),.3+.4*h21(i+3.));float d=length((fract(g)-c)*vec2(1.,.55+h));float ud=min(uDust,1.),um=max(0.,uDust-1.);float m=smoothstep(.45-.35*um,.85-.35*um,vn(u*9.)+hv);float a=(1.-smoothstep(.15,.24+.05*um,d))*step(1.-(.30+.35*um)*m,h21(i+11.))*ud*smoothstep(1.1,.35,max(fwidth(g.x),fwidth(g.y)));return mix(o,vec3(.95,.80,.55),a);}
/* Hemdmuster: Zierstreifen mit Edelweiss und Ranken */
vec3 weave(vec3 k,vec3 a,vec3 b,vec2 u,float id){float W=id<1.5?.037:id<2.5?.021:.030;float x=(fract(u.x/W)-.5)*W;float fw=fwidth(u.x)*.7+fwidth(u.y)*.15+.00005;
  if(id<1.5){float y=(fract(u.y/.031)-.5)*.031;vec2 p=vec2(x,y);float r=length(p),t=atan(p.y,p.x);float fl=r-.0066*(.52+.48*abs(cos(t*4.)));float y2=(fract(u.y/.031+.5)-.5)*.031;vec2 q=vec2(abs(x),y2);q-=vec2(.0026,.0012);float c=.77,sn=.64;q=mat2(c,-sn,sn,c)*q;float lf=length(q*vec2(1.,2.5))-.0040;float st=max(abs(x)-.00045,abs(y2)-.0085);
    float o=1.-smoothstep(-fw,fw,min(min(fl,lf),st));float ln2=1.-smoothstep(.0005-fw,.0005+fw,abs(abs(x)-.0110));float ds=step(.35,fract(u.y/.0052));k=mix(k,b,ln2*ds*.85);k=mix(k,a,o);k=mix(k,b*1.05,1.-smoothstep(.0014-fw,.0014+fw,r));}
  else if(id<2.5){float o=1.-smoothstep(.0011-fw,.0011+fw,abs(x));float z=(fract(u.y/.0085)-.5);o*=.55+.45*step(abs(z),.32);k=mix(k,a,o);k=mix(k,b,(1.-smoothstep(.0004-fw,.0004+fw,abs(abs(x)-.0052)))*.8);}
  else{float j=floor(u.x/W);float y=(fract(u.y/.034+mod(j,2.)*.5)-.5)*.034;float r=length(vec2(x,y)),t=atan(y,x);float fl=r-.0060*(.50+.50*abs(cos(t*4.)));k=mix(k,a,1.-smoothstep(-fw,fw,fl));k=mix(k,b,1.-smoothstep(.0014-fw,.0014+fw,r));k=mix(k,b,(1.-smoothstep(.00035-fw,.00035+fw,abs(abs(x)-W*.5)))*.55);}
  return k;}
mat3 tbnU(vec3 N,vec3 P,vec2 uv){vec3 a=dFdx(P),b=dFdy(P);vec2 s=dFdx(uv),t=dFdy(uv);vec3 q=cross(b,N),r=cross(N,a);vec3 X=q*s.x+r*t.x,Y=q*s.y+r*t.y;float d=max(dot(X,X),dot(Y,Y));float k=d==0.?0.:inversesqrt(d);return mat3(X*k,Y*k,N);}
float ln(float d,float w){return 1.-smoothstep(w-fwidth(d)*.7,w+fwidth(d)*.7,abs(d));}
void lit(vec3 n,float bias,float e,out float l,out float l2,out float rim){float d=dot(n,uL)+bias;float w=max(e,fwidth(d)*.8);l=smoothstep(-w,w,d-(uSt<.5?-.10:.10));l2=smoothstep(-w,w,d-(uSt<1.5?-.38:-.13));
  vec3 v=normalize(-vP);float f=1.-max(0.,dot(n,v));rim=smoothstep(.70,.74,f)*smoothstep(.0,.1,dot(n,normalize(vec3(.8,.25,-.35))));}
`;
export function mat(kind,ch,cloth,extra={}){
  const U={...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...G,tPf:{value:ch.pr?.[0]||null},tPb:{value:ch.pr?.[1]||null},uBy:{value:ch.beltY||1},uDust:ch.uDust||(ch.uDust={value:ch.dust||0}),c1:{value:C(ch.skin)},c2:{value:C('#fff')},c3:{value:C('#fff')},uA:{value:new THREE.Vector4()},tF:{value:null},uHl:{value:V(ch.hl??.060,ch.stub||0,ch.bald?1:0)},...extra};
  let body='';
  if(kind==='skin'){
    Object.assign(U,{c2:{value:C(ch.hair)},c3:{value:C(ch.eye)},tA:{value:null},tB:{value:null},uEye:ch.uEye,uGz:ch.uGz,uCl:ch.uCl,tC:{value:null},uIr:{value:ch.f.fem?8.6:7.0}});U.uA.value.x=ch.f.fem?.88:.72;
    Object.assign(U,ch.fist);U.uTape={value:ch.tapeP||new THREE.Vector4()};U.uTapeD={value:ch.tapeD||new THREE.Vector4()};body=`if(vFg>.5)discard;vec3 k=c1;vec3 e=vR-vec3(0.,uEye.yz);vec2 q=e.xy*1000.;vec2 fu=(q+vec2(${FX}.,${FY}.))/${FS}.;float fr=step(-.075,e.z)*step(abs(q.x),100.)*step(-130.,q.y);
      float onHead=step(-.135,e.y)*step(abs(vR.x),.14);
      float tp=0.;if(uTape.w!=0.){float tx=dot(vR-uTape.xyz,uTapeD.xyz);if(vR.x*uTape.w>.2&&tx>uTapeD.w-.026&&tx<uTapeD.w+.026){k=vec3(.97,.95,.90);tp=1.;}}
      float haz=atan(e.x,e.z+.095)*.10;float hr=regH(e)+.26*(vn(vec2(haz*620.,3.))-.5)*(.4+1.2*vn(vec2(haz*130.,8.)))+.30*(vn(vec2(haz*70.,2.))-.5),hw=fwidth(hr);float cap=(1.-uHl.z)*onHead*smoothstep(-hw,hw,hr)*step(.0,e.y+.09);
      vec4 F=vec4(0.);float eyeA=0.;vec3 un=k;
      // Bartschatten
      if(uHl.y>0.){float b=regB(e)+(uHl.y>1.5?.35*(abs(fract(e.x*170.+e.y*60.)-.5)*2.-.6):0.);float bw=fwidth(b);float bm=onHead*smoothstep(-bw,bw,b);k=mix(k,uHl.y>1.5?c2*.80:mix(k,c2*.75+vec3(.12,.12,.16),.42),bm*min(1.,uHl.y));}
      float kd=0.,hs=0.;if(cap>0.){vec2 hu=vec2(haz+e.y*.30,e.y-abs(haz)*.15)/vec2(.0046,.0105);hu.x+=.5*mod(floor(hu.y),2.);vec2 hi=floor(hu),hf=fract(hu)-.5;float hh=h21(hi);hf.x+=(hh-.5)*.5;float hq=.16*max(0.,1.-abs(hf.y)*1.9);float hww=fwidth(hu.x)*.6;hs=(1.-smoothstep(hq-hww,hq+hww,abs(hf.x+hf.y*.25)))*step(.18,hh)*cap*smoothstep(1.2,.25,hww*2.);k=mix(k,c2*uA.x,cap);kd=cap;}
      if(fr>.5){F=mix(texture2D(tA,fu),texture2D(tC,fu),uCl);eyeA=texture2D(tB,fu).r*(1.-uCl);}
      float l,l2,rim;vec3 n=normalize(vT);if(fr<.5||e.y<-.12)n=normalize(mix(n,normalize(vN),onHead>.5?.0:.45));
      lit(n,onHead>.5?.14+.55*smoothstep(40.,18.,abs(q.x))*smoothstep(-98.,-70.,q.y)*step(.0,e.z+.03):0.,.012,l,l2,rim);
      float sh=getShadowMask();float neck=smoothstep(-.092,-.112,e.y+max(0.,-e.z)*.5);sh=onHead>.5?mix(1.,sh,neck):sh;l*=smoothstep(.35,.6,sh);
      // Haarschatten auf der Stirn
      if(uHl.z<.5&&onHead>.5){float h2=regH(e+vec3(-.004,.0075,0.));l*=1.-smoothstep(-hw,hw,h2)*step(-.06,e.z)*step(0.,e.y)*(1.-cap);}
      if(eyeA>.003){float s=sign(q.x);vec2 p=vec2(q.x-s*uEye.x,q.y)-uGz;float r=length(p),w=fwidth(r);vec3 ey=mix(vec3(.985,.975,.95),vec3(.84,.83,.89),smoothstep(1.4,2.2,q.y-uGz.y*.0+abs(p.x)*.0));
        float ir=1.-smoothstep(uIr-w,uIr+w,r);vec3 ic=mix(c3*1.25+.10,c3*.55,smoothstep(-uIr,uIr*.7,p.y));float a=atan(p.y,p.x);ic=mix(ic,c3*1.5+.12,smoothstep(.62,.9,sin(a*13.+sin(a*5.)*1.5))*smoothstep(uIr*.42,uIr*.6,r)*step(p.y,1.)*.55);
        ic=mix(ic,vec3(.05,.03,.05),smoothstep(uIr*.80,uIr*.88,r));ic=mix(ic,vec3(.04,.025,.04),1.-smoothstep(uIr*.44-w,uIr*.44+w,r));if(uSt>2.5)ic=vec3(lum(ic)*.8);
        ey=mix(ey,ic,ir);float g=length((p-vec2(-uIr*.34,uIr*.40))*vec2(1.,.86));ey=mix(ey,vec3(1.),1.-smoothstep(uIr*.27-w,uIr*.27+w,g));g=length(p-vec2(uIr*.36,-uIr*.42));ey=mix(ey,vec3(1.),(1.-smoothstep(uIr*.13-w,uIr*.13+w,g))*.9);
        k=mix(k,ey,eyeA);}
      vec3 fc=F.a>.003?F.rgb/F.a:vec3(0.);float dark=smoothstep(.34,.20,lum(fc));k=mix(k,fc,F.a*(1.-dark));
      float ll=mix(l,1.,eyeA*.6);vec3 o=tone(k,ll,max(l2,onHead*(uSt>1.5&&uSt<2.5?eyeA:1.)),rim*(1.-eyeA),kd*2.,0.);
      if(uSt>2.5){if(F.a>.01){float g=lum(fc),rd=smoothstep(.12,.30,fc.r-max(fc.g,fc.b))*step(fc.b,fc.g+.12);vec3 m=mix(vec3(g>.75?1.:g>.5?.80:.16),g>.36?vec3(.93,.45,.40):vec3(.45,.05,.05),rd);o=mix(o,m,F.a*(1.-dark)*.9);}if(eyeA>.5)o=k;}
      o=mix(o,inkCol(c2),hs*.62);
      if(tp>.5){float tx=dot(vR-uTape.xyz,uTapeD.xyz)-uTapeD.w;float w=fwidth(tx);o=mix(o,inkCol(c1),1.-smoothstep(.0008-w*.6,.0008+w*.6,min(abs(abs(tx)-.0252),abs(tx-.004-.010*sin(vR.y*70.)))));}
      if(uDust>1.)o=dust(o,vR.xy*.9+vR.zz*.4,-.05);
      o=mix(o,fc,F.a*dark);
      if(cap<.5&&onHead>.5&&uHl.z<.5)o=mix(o,inkCol(c2),.0);
      gl_FragColor=vec4(o,1.);`;
  }else if(kind==='flesh'){body=`vec3 n=normalize(vT);float l,l2,rim;lit(n,0.,.012,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());gl_FragColor=vec4(tone(c1,l,l2,rim,0.,0.),1.);`;
  }else if(kind==='shirt'||kind==='collar'||kind==='cuff'){
    U.c1.value=C(ch.shirt);U.c2.value=C(ch.ed||ch.shirt);U.uA.value.set(ch.ed?1:0,ch.short||0,0,0);U.tF=G.tFs;
    U.uA.value.set(ch.pat??1,0,0,0);U.c3.value=C(ch.ed2||ch.ed||ch.shirt);
    body=`vec3 k=c1;${kind==='collar'?'vec2 pu=vec2(vU.x*.46,vU.y*.05);':'vec2 pu=vU;'}if(uA.x>.5)k=weave(k,c2,c3,pu,uA.x);float pa=0.;vec3 pc=vec3(0.);${kind==='shirt'?'if(vU2.x>=0.){vec4 P=printed();pa=P.a;pc=pa>.003?P.rgb/pa:vec3(0.);}':''}float dk=smoothstep(.17,.12,lum(pc));k=mix(k,pc,pa*(1.-dk));
      vec3 N=normalize(vT);float ff=gl_FrontFacing?1.:-1.;vec3 n=N*ff;${kind==='shirt'?`vec3 m=texture2D(tF,vU2).xyz*2.-1.;n=normalize(tbnU(n,vP,vU2)*vec3(m.xy*uFo,m.z));`:''}
      float l,l2,rim;lit(n,0.,.02,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());
      vec3 o=tone(k,l,l2,rim,1.,0.);vec3 ik=inkCol(c1);
      ${kind==='shirt'?`float cv=(texture2D(tF,vU2+vec2(.006,0.)).x-texture2D(tF,vU2-vec2(.006,0.)).x)+(texture2D(tF,vU2+vec2(0.,.006)).y-texture2D(tF,vU2-vec2(0.,.006)).y);o=mix(o,ik,smoothstep(.20,.30,cv)*uInk*(1.-pa*(1.-dk)));`:''}
      o=mix(o,pc,pa*dk);o=dust(o,vU,.10);if(ff<0.)o*=vec3(.62,.58,.68);gl_FragColor=vec4(o,1.);`;U.tEd=G.tE;U.uFo={value:ch.fold??1.5};U.uInk={value:.85};
  }else if(kind==='zw'){
    U.c1.value=C(ch.zw);U.tF=G.tFz;U.uInk={value:0};
    body=`vec3 k=c1;vec3 m=texture2D(tF,vU2).xyz*2.-1.;vec3 n=normalize(tbnU(normalize(vT),vP,vU2)*vec3(m.xy*.8,m.z));float l,l2,rim;lit(n,0.,.02,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());
      float fw=fwidth(vU.x)+fwidth(vU.y);float t=hatch(vec2(vU.x+vU.y*.8,0.),.0085,0.),t2=hatch(vec2(vU.x-vU.y*.8,0.),.0085,0.);float vis=smoothstep(.0045,.0012,fw);k*=1.-vis*(uSt>2.5?0.:1.)*(.13*smoothstep(.30,.10,t)+.13*smoothstep(.30,.10,t2)*(1.-l*.6));
      float dy=uBy-.020-vR.y;float slt=vRN.z>-.2&&vR.z>0.?(.0235*pow(max(0.,sin(3.14159*clamp((dy+.012)/.165,0.,1.))),.75)-abs(vR.x-.002)):-1.;float sw=fwidth(vR.x)*.8;float inn=smoothstep(-sw,sw,slt);k=mix(k,c2,inn);
      vec3 o=tone(k,l,l2,rim,1.,0.);vec3 ik=inkCol(c1);{float gx=vU.x/.0125,gi=floor(gx),gl=.018+.045*h21(vec2(gi,3.));float gd=abs(fract(gx)-.5+.12*sin(vU.y*60.+gi))*.0125,gw=.0011*max(0.,1.-dy/gl);float ga=(1.-smoothstep(gw-fwidth(vU.x)*.7,gw+fwidth(vU.x)*.7,gd))*step(-.01,dy)*step(dy,gl);o=mix(o,ik,ga*.9*(1.-inn));}
      o=mix(o,ik,smoothstep(.0022+sw,.0012,abs(slt))*step(0.,dy+.012)*step(dy,.150));float cv=(texture2D(tF,vU2+vec2(.007,0.)).x-texture2D(tF,vU2-vec2(.007,0.)).x)+(texture2D(tF,vU2+vec2(0.,.007)).y-texture2D(tF,vU2-vec2(0.,.007)).y);o=mix(o,ik,smoothstep(.20,.30,cv)*uInk);
      if(vRN.z>.55&&dy>.150&&dy<.24)o=mix(o,ik,ln(vR.x-.002,.0007));if(vRN.z<-.1)o=mix(o,ik,ln(vR.x,.0006));o=dust(o,vU,.16);gl_FragColor=vec4(o,1.);`;U.c2.value=C(ch.hose);
  }else if(kind==='hose'){
    U.c1.value=C(ch.hose);U.tF=G.tFh;
    U.uA.value.x=ch.beltY;body=`if(vR.y>uA.x)discard;vec3 k=c1;vec3 m=texture2D(tF,vU2).xyz*2.-1.;float ff=gl_FrontFacing?1.:-1.;vec3 n=normalize(tbnU(normalize(vT)*ff,vP,vU2)*vec3(m.xy*1.1,m.z));float l,l2,rim;lit(n,0.,.02,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());gl_FragColor=vec4(dust(tone(k,l,l2,rim,1.,0.),vU,.20),1.);`;
  }else if(kind==='belt'||kind==='shoe'){
    U.c1.value=C(kind==='belt'?(ch.belt||'#7a3f1c'):ch.shoe);
    body=`vec3 k=c1;vec3 n=normalize(vT);float l,l2,rim;lit(n,0.,.015,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());${kind==='shoe'?'float so=1.-smoothstep(.024,.025,vR.y);k=mix(k,uA.y>1.5?vec3(.94,.92,.87):k*.38+.03,so);':'float bk=step(abs(vR.x),.030)*step(.35,vRN.z);float inn=step(abs(vR.x),.020)*step(abs(vU.y-.5),.9);k=mix(k,vec3(.93,.76,.32),bk);'}
      float sp=smoothstep(.93,.95,dot(n,normalize(uL+vec3(0.,0.,1.))));vec3 o=tone(k,l,l2,rim,3.,0.);o=mix(o,mix(k,vec3(1.),.45),sp*l);${kind==='shoe'?'float lc=step(.05,vRN.y)*step(.055,vR.y)*step(.03,vR.z);float zz=mod(vR.z,.017)-.0085;if(uA.y>1.5){float sx=abs(vRN.x);float st=ln(mod(vR.z*1.0+vR.y*.55,.030)-.015,.0042)*step(.55,sx)*step(.032,vR.y)*step(vR.y,.072)*step(-.02,vR.z)*step(vR.z,.075);o=mix(o,vec3(.97,.96,.93),st*l);o=mix(o,vec3(.95,.94,.90),lc*ln(zz,.0021)*step(abs(abs(vR.x)-uA.x),.019));}else if(uA.y<.5)o=mix(o,vec3(.97,.92,.80),lc*ln(zz,.0021)*step(abs(abs(vR.x)-uA.x),.021));else{vec2 bq=vec2(abs(abs(vR.x)-uA.x)-.016,abs(vR.z-uA.z)-.011);float bd=max(bq.x,bq.y),bw=fwidth(vR.z)+.0002;float on=step(.2,vRN.y);o=mix(o,vec3(.10,.06,.09),on*(1.-smoothstep(.002-bw,.002+bw,bd)));o=mix(o,vec3(.88,.90,.93),on*(1.-smoothstep(-bw,bw,bd))*smoothstep(-.0048-bw,-.0048+bw,bd));}':'float ed=ln(abs(vR.x)-.030,.0009)*step(.35,vRN.z);o=mix(o,inkCol(c1),ed);'}gl_FragColor=vec4(o,1.);`;U.uA.value.set(ch.fx||.115,ch.schnalle||(ch.sport?2:0),ch.eyeP.z-.005,0);
  }else if(kind==='stoff'){const o=extra.o||{};delete U.o;U.c1.value=C(o.c);U.c2.value=C(o.c2||o.c);U.c3.value=C(o.c3||o.c);U.uA.value.set(o.pat||0,o.velvet||0,o.hemY??-9,o.hemT??9); // Trachtenstoff
    body=`vec3 k=c1;float dk=0.,pa=0.;vec3 pc=vec3(0.);float ff=gl_FrontFacing?1.:-1.;vec3 n=normalize(vT)*ff;vec3 ik=inkCol(c1);float ex=0.;
      ${o.print?'if(vU2.x<0.){vec4 P=printed();pa=P.a;pc=pa>.003?P.rgb/pa:vec3(0.);dk=smoothstep(.115,.085,lum(pc));}':''}
      if(uA.x>.5&&uA.x<1.5){vec2 u=vec2(vU2.y*.33,vU.y)/.056;vec2 i=floor(u);for(int a=0;a<2;a++){vec2 q=u+vec2(float(a)*.5,float(a)*.5);vec2 j=floor(q),p=(fract(q)-.5)*vec2((.21+.27*vU2.x)/.33,1.);float t=atan(p.y,p.x)+h21(j)*6.;float r=length(p);float w=fwidth(r);float d=r-.23*(.72+.28*cos(t*5.));k=mix(k,c2,1.-smoothstep(-w,w,d));k=mix(k,c3,1.-smoothstep(.05-w,.05+w,r));vec2 z=p-vec2(.23,-.20);float e=length(z*vec2(1.,2.2)+vec2(0.,z.x*1.2))-.10;k=mix(k,c2,(1.-smoothstep(-w,w,e))*.8);}}
      if(uA.x>1.5&&uA.x<2.5){float x=fract(vU2.y*6.);k=mix(k,c2,step(.62,x));k=mix(k,c3,step(.78,x)*step(x,.84));}
      if(uA.x>2.5){vec2 u=vec2(vU2.y*.24,vU.y)/.030;vec2 f=abs(fract(u)-.5);k=mix(k,c2,.55*step(f.x,.14)+.45*step(f.y,.14));k=mix(k,c3,max(step(abs(f.x-.32),.025),step(abs(f.y-.32),.025)));}
      k=mix(k,pc,pa*(1.-dk));
      float l,l2,rim;lit(n,0.,.02,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());float cl=pa*(1.-dk);
      vec3 vv=normalize(-vP);float fr=1.-max(0.,dot(n,vv));
      vec3 o=tone(k,l,l2,rim*(1.-uA.y),1.,0.);if(uA.y>.5){float g=smoothstep(.47,.52,fr+.10*(vn(vR.xy*vec2(26.,9.))-.5))*(1.-cl);o=mix(o,k*1.55+vec3(.05,.045,.075),g*(.35+.65*l));}
      ${o.pleat?`{float a=vU2.y*${(o.pleat/6.28319).toFixed(3)};float gi=floor(a),x=abs(fract(a)-.5);float w=fwidth(a)*.7;float th=.055*smoothstep(0.,.25,vU2.x)*(1.-.5*vU2.x)+.012;o=mix(o,ik,(1.-smoothstep(th-w,th+w,x))*smoothstep(0.,.10,h21(vec2(gi,2.))-.10+.0*vU2.x)*step(vU2.x,.55+.45*h21(vec2(gi,5.))));}`:''}
      ${o.puff?`{float a=vU2.y*3.6;float gi=floor(a),x=abs(fract(a)-.5+.10*sin(vU2.x*9.+gi*2.));float e=min(vU2.x,1.-vU2.x);float len=.16+.20*h21(vec2(gi,step(.5,vU2.x)));float th=.10*max(0.,1.-e/len);float w=fwidth(a)*.7;o=mix(o,ik,(1.-smoothstep(th-w,th+w,x))*step(.004,th)*.9);}`:''}
      ${o.band?`{float d=${o.band==='y'?'vR.y-uA.z':'(uA.w-vU2.x)*.30'};float w=fwidth(d);float on=step(d,.0105);o=mix(o,tone(c2,l,l2,0.,1.,0.),1.-smoothstep(.0085-w,.0085+w,d));o=mix(o,ik,(1.-smoothstep(.0010-w*.6,.0010+w*.6,abs(d-.0088))));${o.c3?'o=mix(o,tone(c3,l,l2,0.,1.,0.),1.-smoothstep(.0013-w,.0013+w,abs(d-.0055)));':''}}`:''}
      o=mix(o,pc,pa*dk);if(ff<0.)o*=vec3(.55,.52,.62);gl_FragColor=vec4(o,1.);`;
  }else if(kind==='leaf'){const o=extra.o;delete U.o;U.c1.value=C(o.c);U.c2.value=C(o.c2);
    body=`vec3 k=mix(c1,c2,vU2.x*.9);vec3 n=normalize(vN);float l,l2,rim;lit(n,.12,.02,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());vec3 o=tone(k,l,l2,rim,3.,0.);vec3 ik=inkCol(k)*.8;float w=fwidth(vU.x)*.8;${o.gold?'o=mix(o,vec3(1.,.97,.80),smoothstep(.80,.84,dot(n,normalize(uL+vec3(0.,0.,.9))))*l*.85);':''}
      float e=1.-abs(vU.x);o=mix(o,ik,1.-smoothstep(.12-w,.12+w,e));o=mix(o,ik,(1.-smoothstep(.05-w,.05+w,abs(vU.x)))*step(vU.y,.86)*.85);float v=abs(fract(vU.y*5.-abs(vU.x)*.9)-.5);float vw=fwidth(vU.y*5.)+fwidth(vU.x);o=mix(o,ik,(1.-smoothstep(.05-vw*.5,.05+vw,v))*step(abs(vU.x),.72)*.45);gl_FragColor=vec4(o,1.);`;
  }else if(kind==='band'){body=`float ff=gl_FrontFacing?1.:-1.;vec3 n=normalize(vN)*ff;float ax=abs(vU.x);vec3 k=mix(vec3(.80,.12,.14),vec3(.98,.97,.94),step(ax,.45));float fr=step(.90,vU.y);k=mix(k,vec3(.95,.74,.24),fr);float l,l2,rim;lit(n,.55,.02,l,l2,rim);l2=1.;l=max(l,.55);vec3 o=tone(k,l,l2,0.,1.,0.);float w=fwidth(vU.x)*.8;vec3 ik=vec3(.12,.05,.07);o=mix(o,ik,1.-smoothstep(.09-w,.09+w,1.-ax));o=mix(o,ik,fr*(1.-smoothstep(.10,.22,abs(fract(vU.x*4.)-.5)*2.))*.8);float wy=fwidth(vU.y);o=mix(o,ik,1.-smoothstep(.006-wy*.5,.006+wy*.5,abs(vU.y-.90)));o=mix(o,ik*2.,step(ax,.30)*step(.46,fract(vU.y*26.))*step(.35,vU.y)*step(vU.y,.80)*step(.3,h21(vec2(floor(vU.x*9.),floor(vU.y*26.))))*.75);gl_FragColor=vec4(o,1.);`;
  }else if(kind==='badge'){body=`float a=max(abs(vU.x),abs(vU.y));vec3 k=vec3(.80,.10,.14);float w=fwidth(vU.x);float cr=min(max(abs(vU.x)-.16,abs(vU.y)-.52),max(abs(vU.y)-.16,abs(vU.x)-.52));k=mix(k,vec3(1.),1.-smoothstep(-w,w,cr));k=mix(k,vec3(.86,.88,.91),smoothstep(.72-w,.72+w,a));k=mix(k,vec3(.1,.04,.06),smoothstep(.88-w,.88+w,a));gl_FragColor=vec4(k,1.);`;
  }else if(kind==='strap'){U.c1.value=C(ch.belt);body=`vec3 n=normalize(vN);float l,l2,rim;lit(n,.1,.015,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());vec3 o=tone(c1,l,l2,rim,3.,0.);vec3 ik=inkCol(c1);float w=fwidth(vU.x)*.8;o=mix(o,ik,(1.-smoothstep(.05-w,.05+w,abs(abs(vU.x)-.72)))*.5);float h=length(vec2(vU.x*.0135,(fract(vU.y*9.)-.5)*.03));float wh=fwidth(vU.x)*.0135;o=mix(o,ik,(1.-smoothstep(.0024-wh,.0024+wh,h))*step(.30,vU.y)*step(vU.y,.90));gl_FragColor=vec4(o,1.);`;
  }else if(kind==='hair'){ // Strähnen
    U.c1.value=C(ch.hair);if(extra.col)U.c1.value=C(extra.col.value);
    body=`vec3 k=c1*(1.+.10*(vU2.x-.5));vec3 n=normalize(vT);float ff=gl_FrontFacing?1.:-1.;n*=ff;float l,l2,rim;lit(n,.02+.12*(vU2.x-.5),.014,l,l2,rim);l*=smoothstep(.35,.6,getShadowMask());
      float fine=step(vU2.y,-.5);vec3 h=normalize(uL+vec3(0.,.15,1.));float hd=dot(normalize(vT),h);float ax=abs(vU.x+.15*(vU2.x-.5));float zz=.030*abs(sin(vU.x*4.+vU2.x*20.));float hl=smoothstep(.0,.012,hd-(.900+.05*ax+zz))*(1.-smoothstep(.0,.012,hd-(.975-.03*ax-zz)))*step(ax,.62)*step(.25,fract(vU2.x*5.3)+.1);
      vec3 o=tone(k,l,l2,rim,2.,0.);o=mix(o,uSt>2.5?vec3(1.):min(vec3(1.),k*1.32+.07),hl*l*(uSt<.5?.6:.9));
      vec3 ik=inkCol(c1);float a=0.;for(int i=0;i<3;i++){float f=float(i);if(fine>.5&&i!=1)continue;float c=-.55+.52*f+.18*sin(vU2.x*37.+f*2.1);float s0=.08+.20*fract(vU2.x*7.3+f*.37),s1=.62+.33*fract(vU2.x*3.1+f*.61);float t=clamp((vU.y-s0)/(s1-s0),0.,1.);float w=sin(t*3.14159)*.040;float d=vU.x-c*(1.-.25*vU.y);float fw=fwidth(d);a=max(a,(1.-smoothstep(w-fw*.6,w+fw*.6,abs(d)))*step(.001,w)*smoothstep(0.,.02,w));}
      o=mix(o,ik,a*(uSt<.5?.55:uSt<1.5?.75:.95));if(ff<0.)o*=.7;gl_FragColor=vec4(o,1.);`;
  }
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FHD+(kind==='skin'?'varying float vFg;uniform vec4 uTape,uTapeD;uniform sampler2D tA,tB,tC;uniform vec3 uEye;uniform vec2 uGz;uniform float uCl,uIr;':'')+(kind==='shirt'||kind==='collar'?'uniform sampler2D tEd;uniform float uFo,uInk;':'')+(kind==='zw'?'uniform float uInk;':'')+`void main(){${body}}`,lights:true,side:['shirt','collar','hose','hair','stoff','leaf','band','badge'].includes(kind)?THREE.DoubleSide:THREE.FrontSide,defines:{...(cloth?{CLOTH:1}:{}),...(kind==='skin'?{FIST:1}:{})}});
  for(const k in G)m.uniforms[k]=G[k];return m;
}
/** Tuschekontur: nach aussen geschobene Rückseite, Breite in Bildschirmpunkten */
export function hull(kind,ch,cloth,w=1){
  const fi=kind==='skin'&&ch.fist;const U={...G,...(fi||{}),c1:{value:C({skin:ch.skin,hair:ch.hair,shirt:ch.shirt,collar:ch.shirt,zw:ch.zw,hose:ch.hose,belt:ch.belt||'#7a3f1c',shoe:ch.shoe}[kind]||'#333')},uW:{value:w},uTop:{value:kind==='hose'?ch.beltY:9},uEye:ch.uEye,uHl:{value:V(.06,0,0)}};
  return new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,defines:{...(cloth?{CLOTH:1}:{}),...(kind==='skin'&&ch.fist?{FIST:1}:{})},vertexShader:SK+COMMON+`uniform float uW;uniform vec3 uEye;void main(){${SKM}
    vec4 cp=projectionMatrix*mvPosition;vec2 s=vN.xy;float sl=length(s);s/=max(sl,.30);float pxm=projectionMatrix[1][1]/cp.w*uRes.y*.5/uDpr; // css-px je Meter
    float w=uW*uLW*pow(clamp(pxm/330.,.35,9.),.55)*mix(1.35,.72,clamp(dot(vN,uL)*.5+.5,0.,1.));
    ${kind==='skin'?`vec3 e=(position-vec3(0.,uEye.yz))*1000.;if(abs(e.x)<75.&&e.y>-130.&&e.z>-60.){float x=abs(e.x);float ey=smoothstep(26.,18.,length(vec2(x-uEye.x,e.y)*vec2(.8,1.)));float mo=smoothstep(40.,30.,length(vec2(e.x,(e.y-uEye.y*0.+72.)*2.0)));float no=smoothstep(26.,20.,length(vec2(e.x,(e.y+54.)*2.2)));w*=1.-max(max(ey,mo),no);}`:''}
    cp.xy+=s*w*2.*uDpr/uRes*cp.w;cp.z+=.00012*cp.w;gl_Position=cp;}`,
    fragmentShader:COMMON+'uniform vec3 c1;uniform float uTop;varying vec3 vR;'+LIB.replace('uniform','uniform')+(fi?'varying float vFg;':'')+'void main(){'+(fi?'if(vFg>.45)discard;':'')+'if(vR.y>uTop)discard;gl_FragColor=vec4(inkCol(c1),1.);}'});
}
// ---- Kopfoberfläche als Kugelraster, damit Haare jeder Figur genau aufliegen
function headSurf(rig,ch){const h=DATA,v=h.variants[rig.vn].pos,NA=96,NE=48,R=new Float32Array(NA*NE),c=V(0,ch.eyeP.y+.022,ch.eyeP.z-.095);
  for(const n of['skin','hair']){const m=matOf(n);for(let i=m.v0;i<m.v1;i++){const x=v[i*3]-c.x,y=v[i*3+1]-c.y,z=v[i*3+2]-c.z;if(y<-.17||Math.abs(x)>.12)continue;const r=Math.hypot(x,y,z);if(Math.abs(x)>.078&&y<.02&&y>-.09)continue;const a=((Math.atan2(x,z)/6.28319+1)*NA)%NA|0,e=Math.min(NE-1,(Math.asin(y/r)/Math.PI+.5)*NE|0);if(r>R[e*NA+a])R[e*NA+a]=r;}}
  for(let k=0;k<40;k++){let miss=0;const S=R.slice();for(let e=0;e<NE;e++)for(let a=0;a<NA;a++)if(!S[e*NA+a]){let s=0,n=0;for(const[x,y]of[[e,a+1],[e,a-1],[e+1,a],[e-1,a]]){if(x<0||x>=NE)continue;const z=S[x*NA+(y+NA)%NA];if(z){s+=z;n++;}}if(n)R[e*NA+a]=s/n;else miss=1;}if(!miss)break;}
  for(let k=0;k<2;k++){const S=R.slice();for(let e=1;e<NE-1;e++)for(let a=0;a<NA;a++)R[e*NA+a]=(S[e*NA+a]*2+S[e*NA+(a+1)%NA]+S[e*NA+(a+NA-1)%NA]+S[(e+1)*NA+a]+S[(e-1)*NA+a])/6;}
  const r=(az,el)=>{const A=((az/360+10)*NA-.5)%NA,E=Math.max(0,Math.min(NE-1.001,(el/180+.5)*NE-.5)),a=A|0,e=E|0,fa=A-a,fe=E-e,g=(i,j)=>R[i*NA+j%NA];return(g(e,a)*(1-fa)+g(e,a+1)*fa)*(1-fe)+(g(Math.min(NE-1,e+1),a)*(1-fa)+g(Math.min(NE-1,e+1),a+1)*fa)*fe;};
  return{c,r,p(az,el,mm){if(el>90){el=180-el;az+=180;}const q=r(az,el)+mm/1000,a=az*D2,e=el*D2;return V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(q).add(c);}};}
/** Strähnen: Liste {p:[[az,el,mm]…]|w:[Vector3…], b:Breite mm, d:Dicke mm, t0:Anfangsbreite, tip} */
export function locksGeo(L,surf){const P=[],N=[],T=[],U=[],U2=[],I=[],NS=(L[0]&&L[0].fine)?11:22,NC=(L[0]&&L[0].fine)?6:10;
  L.forEach((o,li)=>{const pts=o.w||o.p.map(q=>surf.p(q[0],q[1],q[2])),cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'),id=((li*.61803)%1),b0=P.length/3;let pr=null;
    for(let i=0;i<=NS;i++){const t=i/NS,p=cv.getPoint(t),d=cv.getTangent(t),rad=o.n?o.n.clone():p.clone().sub(surf.c);rad.addScaledVector(d,-rad.dot(d)).normalize();if(pr&&rad.dot(pr)<0)rad.negate();pr=rad.clone();const s=V().crossVectors(d,rad).normalize();
      const t0=o.t0??.55,tip=o.tip??.3,W=(t<tip?t0+(1-t0)*Math.sin(t/tip*1.5708):Math.pow(Math.max(0,1-Math.pow((t-tip)/(1-tip),o.pw||2.2)),.8)),w=o.b/2000*Math.max(.02,W),h=o.d/2000*Math.max(.03,Math.pow(W,.7));
      for(let j=0;j<=NC;j++){const a=j/NC*6.28319,cx=Math.cos(a),cy=Math.sin(a),yy=cy>0?cy*1.25:cy*.6;const q=p.clone().addScaledVector(s,cx*w).addScaledVector(rad,yy*h);P.push(q.x,q.y,q.z);const n=s.clone().multiplyScalar(cx/w).addScaledVector(rad,cy/(h*(cy>0?1.25:.6))).normalize();N.push(n.x,n.y,n.z);const g=o.n?rad:q.clone().sub(surf.c).normalize();const tn=n.clone().lerp(g,o.rn??.55).normalize();T.push(tn.x,tn.y,tn.z);U.push(cx,t);U2.push(id,o.fine?-1:li);}}
    for(let i=0;i<NS;i++)for(let j=0;j<NC;j++){const a=b0+i*(NC+1)+j,b=a+NC+1;I.push(a,b,a+1,b,b+1,a+1);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('nt',new THREE.Float32BufferAttribute(T,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('uvb',new THREE.Float32BufferAttribute(U2,2));g.setIndex(I);return g;}
/** Zopf aus drei verschlungenen Strängen als Folge blattförmiger Glieder */
export function braid(path,b0,b1,n,side){const cv=new THREE.CatmullRomCurve3(path),L=[],sf=typeof side==='function'?side:()=>side;for(let i=0;i<n;i++){const t=(i+.2)/n*.93,t2=Math.min(1,t+1.75/n),s=i%2?1:-1,b=(b0+(b1-b0)*t);const p=cv.getPoint(t),q=cv.getPoint(t2),d=cv.getTangent(t);side=sf(p);const u=V().crossVectors(d,side).normalize();const k=b/1000;
    L.push({w:[p.clone().addScaledVector(u,s*k*.62).addScaledVector(side,-k*.05),p.clone().lerp(q,.45).addScaledVector(u,s*k*.40).addScaledVector(side,k*.22),q.clone().addScaledVector(u,-s*k*.12).addScaledVector(side,k*.02)],b:b*.92,d:b*.72,t0:.35,tip:.42,pw:2.6,n:side.clone(),rn:.25});}return L;}
export class Figure{
  constructor(ch,texPx=2048,outfit='schwingen'){ch={...ch,...(outfit==='tracht'?ch.tracht:{}),f:{...ch.f}};this.outfit=outfit;const TR=outfit==='tracht',RI=outfit==='richter';ch.dust=TR?0:(ch.dust??.9);ch.uDust={value:ch.dust};this.ch=ch;this.px=texPx;const h=DATA,v=h.variants[ch.v],me=matOf('eye');let ex=0,ey=0,ez=0,n=0;for(let i=me.v0;i<me.v1;i++)if(v.pos[i*3]>0){ex+=v.pos[i*3];ey+=v.pos[i*3+1];ez+=v.pos[i*3+2];n++;}
    ch.eyeP=V(ex/n,ey/n,ez/n);{const m=matOf('belt');let y=0;for(let i=m.v0;i<m.v1;i++)y+=v.pos[i*3+1];ch.beltY=y/(m.v1-m.v0);ch.hipY=v.joints.pelvis[1];}ch.uEye={value:V(ex/n*1000,ey/n,ez/n)};ch.uGz={value:new THREE.Vector2()};ch.uCl={value:0};ch.f.ex=ex/n*1000+(ch.f.dx||0);ch.uEye.value.x=ch.f.ex;ch.f.skin=ch.skin;ch.f.browC=ch.browC||ch.hair;
    {const b=h.bi,q=s=>new THREE.Vector4(b['fing1'+s],b['fing2'+s],b['thumb'+s],-1),p=null;const jj=v.joints,hq=s=>{const a=V(...jj['hand'+s]);return new THREE.Vector4(a.x,a.y,a.z,a.distanceTo(V(...jj['d12'+s]))*.70);};ch.fist={uHa:{value:hq('L')},uHb:{value:hq('R')},uFa:{value:q('L')},uFb:{value:q('R')},uFi:{value:new THREE.Vector2(1,1)}};}
    if(ch.tape&&!TR){const s=ch.tape,a=V(...v.joints['farm'+s]),b=V(...v.joints['hand'+s]),d=b.clone().sub(a),L=d.length();d.normalize();ch.tapeP=new THREE.Vector4(a.x,a.y,a.z,s==='L'?1:-1);ch.tapeD=new THREE.Vector4(d.x,d.y,d.z,L-.030);}
    {const m=matOf('collar');let y=9;for(let i=m.v0;i<m.v1;i++)if(v.pos[i*3+2]>.02&&Math.abs(v.pos[i*3])<.02)y=Math.min(y,v.pos[i*3+1]);const H=(v.joints.neck[1]-ch.beltY)*1000,Yn=(y-ch.beltY)*1000;ch.pr=(TR?(ch.f.fem?miederPrint:mutzPrint):shirtPrint)(ch,H,Yn);}
    const vis=new THREE.MeshBasicMaterial();vis.visible=false;const off=RI?['zw','belt','hose']:TR?['shirt','zw','belt',...(ch.f.fem?[]:['hose'])]:[];const cl=m=>['shirt','hose','zw','collar','belt','shoe'].includes(m);
    const bald=ch.bald;this.mats=h.mats.map(m=>{const k=m.name;if(['teeth','lash','hair','beard','collar'].includes(k)||off.includes(k))return vis;if(k==='eye')return this.skinM;const x=mat(k,ch,cl(k));if(k==='skin')this.skinM=x;return x;});this.mats[h.mats.findIndex(m=>m.name==='eye')]=this.skinM;
    // Augen + Haut sind im Kopfnetz, das keine zweite UV hat
    this.rig=new Rig(ch.v,this.mats);const r=this.rig;r.mesh.material=this.mats;this.root=r.root;
    const hm=h.mats.map(m=>['teeth','lash','hair','beard','eye','collar'].includes(m.name)||off.includes(m.name)?vis:hull(m.name,ch,cl(m.name),m.name==='skin'?1.05:m.name==='collar'?.9:1.15));
    for(const src of[r.mesh,r.head]){const o=new THREE.SkinnedMesh(src.geometry,hm);o.bind(r.skel,new THREE.Matrix4());o.frustumCulled=false;if(src===r.head){o.morphTargetInfluences=r.mi;}o.renderOrder=-1;r.root.add(o);}
    this.fm={L:[],R:[]};r.headR=.112*(ch.head||1.1)*.96;r.headS=ch.head||1.1;for(const s of'LR')this.fistMesh(ch,r,s);this.surf=headSurf(r,ch);this.collar(TR?{...ch,shirt:ch.f.fem?'#2a2631':'#fbfaf6',pat:0}:ch,r);this.dress(ch,r,TR,RI);this.hairG=[];
    const add=(L,col,hw=.80,pv=null)=>{if(!L.length)return;const g=locksGeo(L,this.surf);g.translate(-r.J.head.x,-r.J.head.y,-r.J.head.z);let par=r.b.head;if(pv){const o=pv.p.clone().sub(r.J.head);g.translate(-o.x,-o.y,-o.z);par=new THREE.Group();par.position.copy(o);r.b.head.add(par);this.zopf={g:par,d:pv.d.clone().normalize(),n:pv.p.clone().sub(this.surf.c).normalize()};}const c2=col?{...ch,hair:col}:ch;const a=new THREE.Mesh(g,mat('hair',c2,1)),b=new THREE.Mesh(g,hull('hair',c2,1,hw));a.castShadow=a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;par.add(a,b);};
    ch.reg=p=>{const x=Math.abs(p.x),y=p.y-ch.eyeP.y,z=p.z-ch.eyeP.z,S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);},f=(ch.hl??.060)-.007*Math.exp(-(x/.022)*(x/.022))-Math.max(x-.050,0)*.5;let l=f+(-.022-f)*S(-.034,-.066,z);l=l+(-.080-l)*S(-.088,-.118,z);const e1=(y+.022)/.034,e2=(z+.088)/.020;return(y-l)/.02-Math.exp(-(e1*e1+e2*e2))*(x>.060?3.5:0);};
    for(const[L,c,hw,pv]of ch.hairdo.call(ch,this.surf,V,braid,r,ch))add(L,c,hw,pv);
    this.tex={};this.setMood('ruhig');
    r.torso({hip:r.J.pelvis,hipQ:new THREE.Quaternion(),sp:[0,0,0],hd:[0,0,0]});r.b.head.scale.setScalar(ch.head||1.1);for(const s of'LR')for(const b of['hand','fing1','fing2','thumb'])r.b[b+s].scale.setScalar(ch.hand||1.06);
    this.blink=2;this.bl=0;this.gx=this.gy=0;this.t=Math.random()*9;this.update(0,0,0);
  }
  /** Geschlossene Faust: vier Finger einzeln eingerollt, Daumen quer darüber */
  fistMesh(ch,r,s){const J=r.J,A=r.rest['arm'+s],h=J['d31'+s].clone().sub(J['hand'+s]).normalize(),bk=A.back.clone();bk.addScaledVector(h,-bk.dot(h)).normalize();const f=ch.f.fem?.90:1.04,ac=V().crossVectors(h,bk).normalize();if(J['d21'+s].clone().sub(J['d51'+s]).dot(ac)<0)ac.negate(); // ac zeigt zum Zeigefinger
    const o=J['d31'+s],P=[],N=[],U=[],I=[];const tube=(pts,rad)=>{const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'),NS=30,NC=14,b0=P.length/3,L=cv.getLength();for(let i=0;i<=NS;i++){const t=i/NS,p=cv.getPoint(t),d=cv.getTangent(t),e1=V().copy(ac).addScaledVector(d,-ac.dot(d));if(e1.lengthSq()<.02)e1.copy(bk).addScaledVector(d,-bk.dot(d));e1.normalize();const e2=V().crossVectors(d,e1),l=t*L,R0=rad(t),q=Math.min(l,L-l),c=q<R0?Math.sqrt(Math.max(0,1-Math.pow(1-q/R0,2))):1;for(let j=0;j<=NC;j++){const a=j/NC*6.28319,n=e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),x=p.clone().addScaledVector(n,R0*Math.max(.05,c));if(q<R0)n.multiplyScalar(c).addScaledVector(d,(l<L/2?-1:1)*Math.sqrt(1-c*c)).normalize();P.push(x.x,x.y,x.z);N.push(n.x,n.y,n.z);U.push(t,a);}}
      for(let i=0;i<NS;i++)for(let j=0;j<NC;j++){const a=b0+i*(NC+1)+j,b=a+NC+1;I.push(a,a+1,b,b,a+1,b+1);}};
    const at=(x,y,z)=>o.clone().addScaledVector(h,x).addScaledVector(bk,y).addScaledVector(ac,z),wd=.0195*f;const len={2:.96,3:1.04,4:.98,5:.80};let pth;
    for(let n=2;n<=5;n++){const z=(3.35-n)*wd,R=(n===5?.0092:.0106)*f,l=len[n]*f,x0=n===5?-.010:n===2?-.004:0;tube([at(x0-.020,.000,z),at(x0-.002,.001,z),at(x0+.013*l,-.006,z),at(x0+.0175*l,-.018*l,z),at(x0+.012*l,-.0305*l,z),at(x0-.002,-.0325*l,z),at(x0-.014,-.028*l,z)],t=>R*(1.06-.14*t));}
    const c=.0118*f;tube([at(-.010,-.017,.034*f),at(-.012,-.018,0),at(-.012,-.016,-.030*f)],t=>.0165*f);{const d1=J['d11'+s],d2=J['d12'+s],e=d1.clone().lerp(d2,-.85);tube([e,d1.clone(),d1.clone().lerp(d2,.6),d2.clone().addScaledVector(bk,-.004)],t=>f*(.0178+.0022*Math.sin(t*3.0)));}tube([at(-.088,-.012,.012*f),at(-.066,-.017,.020*f),at(-.044,-.023,.027*f),at(-.026,-.027,.029*f)],t=>f*(.0150+.0060*Math.sin(t*3.0)));tube([at(-.058,-.022,.030*f),at(-.034,-.033,.036*f),at(-.010,-.0415,.029*f),at(.004,-.0445,.012*f),at(.004,-.0445,-.008*f)],t=>c*(1.14-.24*t));
    const g=new THREE.BufferGeometry();for(let i=0;i<P.length;i+=3){P[i]-=J['hand'+s].x;P[i+1]-=J['hand'+s].y;P[i+2]-=J['hand'+s].z;}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('nt',g.attributes.normal);g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    // Umlaufsinn prüfen
    {const a=V(...P.slice(I[90]*3,I[90]*3+3)),b=V(...P.slice(I[91]*3,I[91]*3+3)),c2=V(...P.slice(I[92]*3,I[92]*3+3)),n=V().crossVectors(b.sub(a),c2.sub(a)),m=V(...N.slice(I[90]*3,I[90]*3+3));if(n.dot(m)<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;}}
    g.setIndex(I);const m=mat('flesh',ch),e=hull('hand',{...ch,uEye:ch.uEye},0,.85);e.uniforms.c1.value=C(ch.skin);for(const x of[m,e]){const q=new THREE.Mesh(g,x);q.castShadow=q.receiveShadow=x===m;q.frustumCulled=false;r.b['hand'+s].add(q);this.fm[s].push(q);}}
  part(g,m,hw,col,head){const r=this.rig,out=[];const e=hw?hull('stoff',{...this.ch},1,hw):null;if(e)e.uniforms.c1.value=C(col);for(const x of e?[m,e]:[m]){const o=head?new THREE.Mesh(g,x):new THREE.SkinnedMesh(g,x);o.frustumCulled=false;o.castShadow=o.receiveShadow=x===m;if(head)r.b.head.add(o);else{o.bind(r.skel,new THREE.Matrix4());r.root.add(o);}out.push(o);}return out;}
  capMesh(ch,r){const S=this.surf,P=[],U=[],U2=[],I=[],NA=40,NE=9;for(let e=0;e<=NE;e++)for(let a=0;a<=NA;a++){const az=a/NA*360,el=18+(90-18)*e/NE-(e===0?4:0)*Math.cos(az*D2),p=S.p(az,Math.min(89.9,el),13+6*Math.sin(e/NE*3));P.push(p.x,p.y,p.z);U.push(a/NA,e/NE);U2.push(-1,0);}for(let e=0;e<NE;e++)for(let a=0;a<NA;a++){const i=e*(NA+1)+a,j=i+NA+1;I.push(i,i+1,j,j,i+1,j+1);}
    const b0=P.length/3;for(let k=0;k<=5;k++)for(let a=0;a<=16;a++){const az=(a/16-.5)*110,p=S.p(az,17-k*1.4,12),f=k/5*(.075*Math.cos((a/16-.5)*2.6));P.push(p.x,p.y-.012*k/5,p.z+f);U.push(a/16,k/5);U2.push(-1,0);}for(let k=0;k<5;k++)for(let a=0;a<16;a++){const i=b0+k*17+a,j=i+17;I.push(i,j,i+1,i+1,j,j+1);}
    const g=this.tail.geo(P,U,U2,P.map(()=>0).slice(0,P.length/3*4).concat(new Array(P.length/3).fill(0)),new Array(P.length/3*4).fill(0).map((_,i)=>i%4?0:1),I);const o=r.J.head;g.translate(-o.x,-o.y,-o.z);this.part(g,mat('stoff',ch,1,{o:{c:ch.cap}}),1.0,ch.cap,1);}
  dress(ch,r,TR,RI){const T=this.tail=new Tailor(r,ch),by=ch.beltY,fem=ch.f.fem,t=ch.tr||{},st=o=>mat('stoff',ch,1,{o});
    const pants=()=>{const zc=r.J.pelvis.z+.01;this.part(T.shell('hose',()=>true,PANTS(T,r,zc),null),st({c:t.hose||'#5a3f2c'}),1.2,t.hose||'#5a3f2c');};if(RI){pants();return;}
    if(ch.cap)this.capMesh(ch,r);
    if(!TR){this.part(T.tongue(),mat('strap',ch,1),1,ch.belt);return;}
    const zc=r.J.pelvis.z+.01,hem=by-(fem?-.012:.030),tb=T.tab(['shirt'],by+.045,by+.085,zc,i=>T.armness(i)<.2);
    const flare=(p,o)=>{if(p.y<by+.075){const f=Math.atan2(p.x,p.z-zc),R=tb(f)+o,k=Math.min(1,(by+.075-p.y)/.035),cr=Math.hypot(p.x,p.z-zc),nr=cr+(R-cr)*k;p.x=Math.sin(f)*nr;p.z=zc+Math.cos(f)*nr;if(p.y<by+.02)p.y=Math.max(hem,hem+(p.y-(by-.045))/.065*(by+.02-hem));}};
    if(fem){
      this.part(T.shell('shirt',i=>T.armness(i)<.45,(p,i)=>{const c=Math.hypot(p.x,p.z-zc)||1;p.x*=1+.003/c;p.z+=(p.z-zc)/c*.003;flare(p,.002);}),st({c:'#2a2631',velvet:1,print:1}),1.15,'#1c1922');
      for(const s of'LR')this.part(T.sleeve(s,.02,1.12,(u,f)=>.004+.046*Math.pow(Math.sin(Math.PI*Math.min(1,.10+u*.86)),.72)*(1+.05*Math.sin(f*11))),st({c:'#fdfbf6',puff:1}),1.1,'#cfc8da');
      for(const s of'LR')this.part(T.sleeve(s,1.07,1.19,(u,f)=>.006+.010*u+.003*Math.sin(f*14)*u),st({c:'#fdfbf6',band:'t',hemT:1,c2:t.lace||'#e9e6f0'}),.9,'#cfc8da');
      const yB=ch.skirtY??.36;this.part(T.skirt(by+.020,yB,-Math.PI,Math.PI,{off:0,pl:30}),st({c:t.rock,c2:t.rock2,c3:t.rock3,pat:t.rockP||0,pleat:84}),1.2,t.rock);
      this.part(T.skirt(by+.026,yB+.045,-1.18,1.18,{off:.012,pl:17,pa:.7}),st({c:t.schurz,c2:t.schurz2,c3:t.schurz3,pat:t.schurzP||1,pleat:66}),1.1,t.schurz);
    }else{
      pants();
      this.part(T.shell('shirt',()=>true,(p,i)=>{const a=T.armness(i),s=p.x>0?'L':'R';if(a>.3){const[tt,c]=T.arm(p,s),d=p.clone().sub(c),k=Math.min(1,(a-.3)/.4),u=Math.max(0,Math.min(1,tt/.72));p.addScaledVector(d.normalize(),k*(.010+.026*Math.sin(Math.PI*Math.pow(u,.8))));}else{const c=Math.hypot(p.x,p.z-zc)||1;p.x+=p.x/c*.007;p.z+=(p.z-zc)/c*.007;}flare(p,.017);},i=>{if(T.armness(i)<.5)return -1;const q=V().fromArray(T.P,i*3);return Math.max(0,Math.min(1,T.arm(q,q.x>0?'L':'R')[0]/.74));}),st({c:'#2b2733',velvet:1,print:1,band:'y',hemY:hem,c2:t.pasp||'#c8242c',c3:t.pasp==='#ffffff'?null:'#ffffff'}),1.2,'#1a1720');
      for(const s of'LR')this.part(T.sleeve(s,.50,1.52,(u,f)=>.010+.024*Math.sin(Math.PI*Math.pow(u,1.15))*(1+.10*Math.sin(f*7+u*5))-(u>.93?(u-.93)*.10:0)),st({c:'#fbfaf6',puff:1}),1.1,'#cfc8da');
    }
    const W=wreath(this.surf,ch),o=r.J.head,mv=g=>g.translate(-o.x,-o.y,-o.z);
    this.part(mv(W.leaf),mat('leaf',ch,1,{o:W.gold?{c:'#dfa22e',c2:'#f5d57c',gold:1}:{c:'#3f8a3a',c2:'#86b04a'}}),0,'',1);{const m=mat('hair',{...ch,hair:'#eba52a'},1);this.part(mv(W.acorn),m,.8,'#b87414',1);}this.part(mv(W.band),mat('band',ch,1),0,'',1);if(!W.gold)this.part(mv(W.badge),mat('badge',ch,1),0,'',1);}
  /** Hemdkragen: Steg um den Hals, umgelegte Blätter mit Spitzen vorn */
  collar(ch,r){const h=DATA,v=h.variants[ch.v].pos,J=r.J,NA=64,mc=matOf('collar'),ms=matOf('skin'),c=V(0,0,J.neck.z+.012),rl=new Float32Array(NA),yl=new Float32Array(NA),cn=new Float32Array(NA),ye=ch.eyeP.y,yn=ye-.128,rn=new Float32Array(NA);
    const bin=(x,z)=>((Math.atan2(x,z-c.z)/6.28319+1)*NA+.5)%NA|0;
    for(let i=mc.v0;i<mc.v1;i++){const a=bin(v[i*3],v[i*3+2]);rl[a]+=Math.hypot(v[i*3],v[i*3+2]-c.z);yl[a]+=v[i*3+1];cn[a]++;}
    for(let i=ms.v0;i<ms.v1;i++){const y=v[i*3+1];if(Math.abs(y-yn)<.012&&Math.abs(v[i*3])<.095&&v[i*3+2]<ch.eyeP.z-.015){const a=bin(v[i*3],v[i*3+2]);rn[a]=Math.max(rn[a],Math.hypot(v[i*3],v[i*3+2]-c.z));}}
    for(let a=0;a<NA;a++)if(cn[a]){rl[a]/=cn[a];yl[a]/=cn[a];}
    const fix=(A)=>{for(let k=0;k<20;k++)for(let a=0;a<NA;a++)if(!A[a])A[a]=A[(a+1)%NA]||A[(a+NA-1)%NA]||0;for(let k=0;k<5;k++){const S=A.slice();for(let a=0;a<NA;a++)A[a]=(S[a]*2+S[(a+1)%NA]+S[(a+NA-1)%NA])/4;}};fix(rl);fix(yl);fix(rn);
    const at=(A,f)=>{const x=((f/6.28319+1)*NA)%NA,i=x|0,t=x-i;return A[i%NA]*(1-t)+A[(i+1)%NA]*t;};
    const P=[],U=[],SI=[],SW=[],I=[],NU=72,NV=13,g0=.20;const bn=h.bi.neck,bs=h.bi.spine3;
    for(let i=0;i<=NU;i++){const u=i/NU,f=g0+(6.28319-2*g0)*u,ff=Math.min(f,6.28319-f),fr=Math.exp(-Math.pow((ff-g0)/.55,2)),bk=(1-Math.cos(f))/2;const R0=at(rl,f)-.004,Y0=at(yl,f)-.006,RT=Math.min(R0-.004,Math.max(at(rn,f)*.97+.007,.052)),YT=Math.max(Y0+.016,yn-.030+bk*.026-fr*.016);
      const tip=fr*fr,RL=Math.max(R0+.004,RT+.020)+tip*.016,YL=Math.min(YT-.030,Y0+.002)-tip*.034;const s=Math.sign(3.14159-f);
      for(let j=0;j<=NV;j++){let R,Y,w;if(j<=4){const t=j/4;R=R0+(RT-R0)*Math.pow(t,.8);Y=Y0+(YT-Y0)*t;w=t*.5;}else{const t=(j-4)/(NV-4);R=RT+(RL-RT)*Math.pow(t,.7)+.006*Math.sin(t*3.14);Y=YT+.004*Math.sin(Math.min(1,t*3)*3.14159)+(YL-YT)*t;w=.5*(1-t);}
        const f2=f+s*(j>4?tip*.16*(j-4)/(NV-4):0);P.push(Math.sin(f2)*R,Y,Math.cos(f2)*R+c.z);U.push(u,j/NV);SI.push(bn,bs,0,0);SW.push(w,1-w,0,0);}}
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;I.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('nt',g.attributes.normal.clone());g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('uvb',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2).fill(-1),2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
    const m=mat('collar',ch,1),e=hull('collar',ch,1,1.0);for(const x of[m,e]){const o=new THREE.SkinnedMesh(g,x);o.bind(r.skel,new THREE.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=x===m;r.root.add(o);}}
  dispose(){this.dropTex();for(const t of this.ch.pr)t.dispose();this.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of[].concat(o.material))m.dispose();}});}
  dropTex(){for(const k in this.tex)this.tex[k].forEach(t=>t.dispose());this.tex={};}
  mkMood(n){if(this.tex[n])return this.tex[n];const mk=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1;};return t;};const a=drawFace(this.ch.f,n,false,this.px),b=drawFace(this.ch.f,n,true,this.px/2);const q=this.tex[n]=[mk(a.face),mk(a.mask),mk(b.face)];if(Figure.R)for(const t of q)Figure.R.initTexture(t);return q;}
  /** eine noch fehlende Miene zeichnen; true, solange etwas zu tun war */
  prep(L){for(const n of L)if(!this.tex[n]){this.mkMood(n);return true;}return false;}
  setMood(n){if(this.mood===n&&this.tex[n])return;this.mood=n;const[a,b,c]=this.mkMood(n),U=this.skinM.uniforms;U.tA.value=a;U.tB.value=b;U.tC.value=c;}
  handFix(s,g){const r=this.rig,J=r.J;const hs=this.ch.hand||1.06,p=r.wp;for(const[c,q]of[['fing1','hand'],['fing2','fing1'],['thumb','hand']])p[c+s].copy(J[c+s]).sub(J[q+s]).multiplyScalar(hs).applyQuaternion(r.wq[q+s])
        .add(p[q+s]);const cl=Math.max(0,g-.5)*2;if(cl>0){const Rr=r.rest['arm'+s],hq=r.wq['hand'+s],ac=V().crossVectors(Rr.h,Rr.back).normalize(),across=J['thumb'+s].clone().sub(J['fing1'+s]).projectOnVector(ac).normalize();
        const from=J['ttip'+s]&&0||J['thumb'+s].clone().sub(J['hand'+s]).normalize(),to=Rr.h.clone().normalize().multiplyScalar(.35).addScaledVector(across,-.75).addScaledVector(Rr.back,-.62).normalize();const q0=new THREE.Quaternion().setFromUnitVectors(from,to);r.wq['thumb'+s].copy(hq).multiply(new THREE.Quaternion().slerp(q0,cl*(this.ch.th??.72)));}}
  /** Rossschwanz hängt der Schwerkraft nach, bleibt aber ausserhalb von Kopf und Nacken */
  swing(dt){const z=this.zopf;if(!z)return;const q=_zq.copy(this.rig.wq.head).invert(),t=_zv.set(0,-1,0).applyQuaternion(q);t.x+=.45;t.z-=.15;t.normalize();for(let i=0;i<2;i++){const k=t.dot(z.n);if(k<-.40)t.addScaledVector(z.n,-.40-k).normalize();}
    z.g.quaternion.slerp(q.setFromUnitVectors(z.d,t),dt>0?1-Math.exp(-dt*8):1);}
  /** Nach einer Kampfpose: Fäuste, Finger, Blinzeln, Blick */
  live(dt,gx=0,gy=0){const r=this.rig;for(const s of'LR'){const g=r.grip?.[s]??.4,fi=g>.6;this.ch.fist.uFi.value[s==='L'?'x':'y']=fi?1:0;for(const x of this.fm[s])x.visible=fi;this.handFix(s,g);}
    const k=1-Math.exp(-dt*9);this.gx+=(gx-this.gx)*k;this.gy+=(gy-this.gy)*k;this.blink-=dt;if(this.blink<0){this.blink=2+Math.random()*3.5;this.bl=.13;}this.bl-=dt;this.ch.uCl.value=this.bl>0?1:0;this.ch.uGz.value.set(this.gx*3.6,this.gy*2.2);this.swing(dt);r.flush();}
  /** Haltung + kleines Leben: Atmen, Blinzeln, Blick */
  update(dt,lx,ly){const r=this.rig,J=r.J,t=this.t+=dt,br=Math.sin(t*1.7),G2=this.gest&&GEST[this.gest],o=G2?G2(br,t,this.ch):this.ch.pose(br,t,V);const g=1-Math.exp(-dt*7);this.gx+=(lx-this.gx)*g;this.gy+=(ly-this.gy)*g;
    this.blink-=dt;if(this.blink<0){this.blink=2.2+Math.random()*3.5;this.bl=.15;}this.bl-=dt;this.ch.uCl.value=this.bl>0?1:0;this.ch.uGz.value.set(this.gx*3.6,this.gy*2.2);
    const hip=J.pelvis.clone();hip.x+=o.hip?.[0]||0;hip.y+=(o.hip?.[1]||0);hip.z+=o.hip?.[2]||0;
    r.torso({hip,hipQ:eul(...(o.hq||[0,0,0])),sp:o.sp||[0,0,0],hd:[(o.hd?.[0]||0)-this.gy*.16,(o.hd?.[1]||0)+this.gx*.42,o.hd?.[2]||0],clav:o.clav});
    for(const s of'LR'){const k=s==='L'?1:-1,q=o['f'+s]||[0,0,0];const L=o['l'+s];if(L)r.leg(s,V(L.p[0]*k,L.p[1],L.p[2]),eul(L.q[0],k*L.q[1],k*(L.q[2]||0)),V(L.k[0]*k,L.k[1],L.k[2]).normalize());else{const f=J['foot'+s].clone();f.x+=k*q[0];f.z+=q[1];r.leg(s,f,eul(0,k*q[2],0),V(k*.25+Math.sin(k*q[2]),0,1).normalize());}
      const A=o['a'+s],fi=(A.g??.8)>.6;this.ch.fist.uFi.value[s==='L'?'x':'y']=fi?1:0;for(const x of this.fm[s])x.visible=fi;const sh=r.wp['uarm'+s],W=(a)=>V(a[0]*k,a[1],a[2]);let T;if(A.hip)T=r.wp.pelvis.clone().add(W(A.hip));else if(A.abs)T=W(A.abs);else T=sh.clone().add(W(A.sh));
      if(A.hip||A.clear){const n=V(),d=r.sd(T,n,false),c=A.clear??.05;if(d<c)T.addScaledVector(n,c-d);}
      r.arm(s,T,W(A.pole),A.fd?W(A.fd).normalize():null,A.bk?W(A.bk).normalize():null,A.g??.8);this.handFix(s,A.g??.8);}
    this.swing(dt);r.flush();}
}

const _zq=new THREE.Quaternion(),_zv=V();
// ---- Siegergesten
const UP=(x,y,z)=>({sh:[x,y,z],pole:[1,-.55,-.10],fd:[-.12,1,.05],bk:[.35,0,-1],g:1});
export const GEST={
  faeuste:(b,t)=>{const p=Math.abs(Math.sin(t*4.2));return{sp:[-.12,0,0],hd:[-.12,0,.03],hip:[0,.0-.012*p,0],aL:UP(.235,.33+.05*p,.06),aR:UP(.235,.33+.05*p,.06),fL:[.06,.02,.32],fR:[.06,-.02,.32],clav:{L:[0,0,.26],R:[0,0,-.26]}};},
  faust:(b,t)=>{const p=Math.max(0,Math.sin(t*4.6));return{hq:[0,.16,0],sp:[-.03,.14,.03],hd:[-.10,-.10,-.05],aR:{sh:[.13,.05+.05*p,.27],pole:[.9,-1,.05],fd:[-.05,1,-.12],bk:[.35,.1,1],g:1},aL:{sh:[.30,-.36,.20],pole:[.6,-.2,-1],fd:[.35,-.75,.55],bk:[.55,.65,.25],g:.22},fL:[.07,.05,.35],fR:[.05,-.03,.30],clav:{R:[0,0,-.06]}};},
  arme:(b,t)=>{const p=Math.sin(t*2.2);return{hq:[0,-.05,0],sp:[-.10,.03*p,0],hd:[-.10,0,.05*p],aL:{sh:[.50,.10+.02*p,.17],pole:[.1,-1,-.35],fd:[1,.16,.32],bk:[-.12,-.25,-1],g:.14},aR:{sh:[.50,.10-.02*p,.17],pole:[.1,-1,-.35],fd:[1,.16,.32],bk:[-.12,-.25,-1],g:.14},fL:[.07,.0,.35],fR:[.07,.04,.35],clav:{L:[0,0,.10],R:[0,0,-.10]}};},
  duell:(b,t,c)=>({hq:[.04,0,0],sp:[.10+b*.010,0,0],hd:[-.10,0,0],aL:{sh:[.13,-.36,.24],pole:[1,-.3,-.5],fd:[-.30,.10,1],bk:[.7,.7,0],g:.95,clear:.06},aR:{sh:[.13,-.36,.24],pole:[1,-.3,-.5],fd:[-.30,.10,1],bk:[.7,.7,0],g:.95,clear:.06},fL:[.06,.04,.3],fR:[.06,-.04,.3]}),
  getragen:(b,t,c)=>{const p=Math.abs(Math.sin(t*4)),y=c.seat;const lg={p:[.285,y-.485,.36],q:[.45,.15],k:[.35,1,1]};return{hip:[0,y-c.hipY+.010*p,-.09],hq:[-.10,0,0],sp:[.04,0,0],hd:[-.06,0,.03],aL:UP(.225,.33+.05*p,.06),aR:UP(.225,.33+.05*p,.06),lL:lg,lR:lg,clav:{L:[0,0,.26],R:[0,0,-.26]}};},
  traeger:(b,t,c)=>{const s=c.side,y=c.seat,x=c.cx,inn={abs:[-(x-.225),y-.215,.405],pole:[.4,-1,-.2],fd:[-.30,.80,.50],bk:[.75,.1,.65],g:.46},out={abs:[-(x-.345),y-.30,.445],pole:[1,-.9,.1],fd:[-1,.10,.18],bk:[.1,.1,1],g:.42};const I={...inn,abs:[(x-.225),inn.abs[1],inn.abs[2]]};
    const o={sp:[.02,-s*.05,0],hd:[-.06,s*.10,-s*.10],fL:[.06,.02,.30],fR:[.06,-.02,.30]};/* s=1: steht rechts im Bild, innerer Arm ist R */if(s>0){o.aR=I;o.aL={...out,abs:[-(x-.345),out.abs[1],out.abs[2]]};}else{o.aL=I;o.aR={...out,abs:[-(x-.345),out.abs[1],out.abs[2]]};}return o;},
  knie:(b,t,c)=>{const p=Math.abs(Math.sin(t*4.4)),h=c.kn??.545;return{hip:[0,h-c.hipY,-.03],hq:[-.10,0,0],sp:[-.16,.08,0],hd:[-.24,-.04,.05],aL:UP(.215,.36+.05*p,.03),aR:{sh:[.29,.12+.05*p,.16],pole:[.8,-1,-.2],fd:[-.10,1,.05],bk:[.5,0,-1],g:1},lL:{p:[.23,.130,-.46],q:[1.25,.12],k:[.30,-1,.55]},lR:{p:[.23,.130,-.46],q:[1.25,.12],k:[.30,-1,.55]},clav:{L:[0,0,.24],R:[0,0,-.12]}};},
};

const PANTS=(T,r,zc)=>(p,i)=>{const s=p.x>0?'L':'R',J=r.J,a=J['thigh'+s],c=J['calf'+s],q=J['foot'+s];const w=T.w(i,'thigh'+s,'calf'+s,'foot'+s);const y=p.y,ax=y>c.y?a.clone().lerp(c,Math.max(0,(a.y-y)/(a.y-c.y))):c.clone().lerp(q,Math.min(1,(c.y-y)/(c.y-q.y)));const dx=p.x-ax.x,dz=p.z-ax.z,l=Math.hypot(dx,dz)||1,k=Math.min(1,Math.max(0,(a.y-y)/.18)),o=.010+k*.010+Math.max(0,(c.y-y))*.085;{const n=Math.hypot(p.x,p.z-zc)||1,q0=1-k,wx=p.x/n*.013*q0,wz=(p.z-zc)/n*.013*q0;p.x+=dx/l*o*k+wx;p.z+=dz/l*o*k+wz;if(k>.3){if(s==='L')p.x=Math.max(p.x,.006);else p.x=Math.min(p.x,-.006);}}if(p.y<.20)p.y-=(.20-p.y)*.55;};
/** Sägemehlfleck mit Schlagschatten */
export function ground(ch){const g=new THREE.CircleGeometry(1.15,72);g.rotateX(-Math.PI/2);g.setAttribute('nt',g.attributes.normal.clone());
  const U={...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...G,c1:{value:C('#ecc98a')},c2:{value:C('#c08a48')},c3:{value:C('#fff')},uA:{value:new THREE.Vector4()},tF:{value:null},uHl:{value:V()}};
  const m=new THREE.ShaderMaterial({uniforms:U,lights:true,vertexShader:VS,fragmentShader:FHD+`void main(){vec2 p=vR.xz;float a=atan(p.y,p.x);float R=.86+.05*sin(a*3.+1.)+.035*sin(a*7.+2.)+.05*vn(vec2(cos(a),sin(a))*2.6+4.)+.006*sin(a*11.);float r=length(p*vec2(.94,1.12));float w=fwidth(r);if(r>R+w)discard;
    vec3 k=c1;vec2 q=p*30.;vec2 i=floor(q);float s=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 j=i+vec2(x,y);float h=h21(j);vec2 c=j+vec2(h,fract(h*17.3));vec2 d=q-c;float t=h*6.28;d=mat2(cos(t),-sin(t),sin(t),cos(t))*d;float e=length(d*vec2(1.,3.4));if(h>.45)s=max(s,1.-smoothstep(.22,.30,e));}
    float sh=smoothstep(.35,.6,getShadowMask());vec3 o=k;vec3 ik=inkCol(c1);if(uSt>2.5){o=vec3(1.);o=mix(o,vec3(.2),s*.8);float dt=dots(gl_FragCoord.xy/uDpr,2.9,.785);o=mix(o,vec3(.1),(1.-sh)*smoothstep(.06,-.06,dt-.33));}else{o=mix(o,c2,s*.8);o=mix(o*(uSt>1.5?vec3(.40,.34,.36):uSt>.5?vec3(.66,.52,.66):vec3(.80,.72,.72)),o,sh);}
    o=mix(o,ik,smoothstep(R-.012-w,R-.012+w,r));gl_FragColor=vec4(o,1.);}`});for(const k in G)m.uniforms[k]=G[k];
  const o=new THREE.Mesh(g,m);o.receiveShadow=true;return o;}

/** Siegerin oder Sieger auf den Schultern von zwei Kameraden */
export function carry(win,a,b){const cx=.455,top=f=>f.rig.J.uarmL.y+.075,seat=(top(a)+top(b))/2+.095;for(const[f,s]of[[a,1],[b,-1]]){f.ch.side=s;f.ch.seat=seat;f.ch.cx=cx;f.gest='traeger';f.root.position.set(s*cx,0,0);f.root.rotation.y=0;}win.ch.seat=seat;win.gest='getragen';win.root.position.set(0,0,0);return seat;}
