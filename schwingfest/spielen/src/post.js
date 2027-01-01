// Ausgabe: Szene direkt zeichnen, darüber Comic-Effekte (Geschwindigkeitslinien, Blitz, Raster-Blende).
import * as THREE from 'three';
export class Post{
  constructor(R){this.R=R;const f=v=>({value:v});this.u={time:f(0),flash:f(0),rad:f(0),vig:f(0),fade:f(1),ctr:f(new THREE.Vector2(.5,.5)),asp:f(1),px:f(1),ink:f(new THREE.Vector3(.10,.06,.09))};
    this.sc=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:this.u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 v;uniform float time,flash,rad,vig,fade,asp,px;uniform vec2 ctr;uniform vec3 ink;float h(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec4 o=vec4(0.);vec2 p=(v-ctr)*vec2(asp,1.);float r=length(p),a=atan(p.y,p.x);
 if(rad>.01){float n=74.,k=a/6.28319*n,i=floor(k),f=abs(fract(k)-.5)*2.;float s=floor(time*14.),q=h(i+s*17.),st=mix(.30,.62,q)+(1.-rad)*.35;float w=clamp((r-st)*1.9,0.,.85)*(.35+.65*h(i*3.1+s));float e=1.-smoothstep(w-.06,w+.06,f);e*=step(.32,h(i*7.7+s*3.));o=vec4(q>.55?ink:vec3(1.),e*min(1.,rad*1.6)*.92);}
 o=mix(o,vec4(1.,.99,.95,1.),clamp(flash,0.,1.)*(1.-o.a*.0));
 if(fade<.999){vec2 g=gl_FragCoord.xy/px;float c=.7071;g=mat2(c,-c,c,c)*g/15.;float d=length(fract(g)-.5);float t=(1.-fade)*1.25-(v.y*.35);float R=clamp(t,0.,1.)*.78;float m=1.-smoothstep(R-.05,R+.05,d);m=max(m,smoothstep(.02,.0,fade));o=mix(o,vec4(ink,1.),m*step(.001,R));}
 gl_FragColor=o;}`});
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);this.q.frustumCulled=false;this.sc.add(this.q);}
  render(S,C){const R=this.R,u=this.u;R.render(S,C);if(u.rad.value>.01||u.flash.value>.002||u.fade.value<.999){const a=R.autoClear,s=R.shadowMap.autoUpdate;R.autoClear=false;R.shadowMap.autoUpdate=false;R.render(this.sc,this.cam);R.autoClear=a;R.shadowMap.autoUpdate=s;}}
}
