// Aller Ton wird live erzeugt: Publikum, Aufprall, Treicheln, Alphorn, Ländler auf dem Örgeli.
let A=null,M,FX,MU,CR,crG,crF,noiseB,on={fx:true,mu:true};
export const audio={
  get ready(){return!!A;},
  init(o){Object.assign(on,o);if(A){A.resume?.();return;}const X=window.AudioContext||window.webkitAudioContext;if(!X)return;try{A=new X();}catch(e){return;}
    M=A.createDynamicsCompressor();M.threshold.value=-14;M.ratio.value=4;M.connect(A.destination);FX=A.createGain();MU=A.createGain();CR=A.createGain();for(const g of[FX,MU,CR])g.connect(M);
    const n=A.sampleRate*4;noiseB=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=noiseB.getChannelData(c);let b=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.35+b*4;}}
    // Publikum: Rauschen durch Vokal-Formanten, langsam moduliert
    crG=A.createGain();crG.gain.value=0;const src=A.createBufferSource();src.buffer=noiseB;src.loop=true;crF=[[420,2.2,.9],[820,3,.7],[1250,3.5,.35],[2600,2,.10]].map(([f,q,g],i)=>{const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const v=A.createGain();v.gain.value=g;src.connect(b).connect(v).connect(crG);const l=A.createOscillator(),lg=A.createGain();l.frequency.value=.13+i*.09;lg.gain.value=g*.3;l.connect(lg).connect(v.gain);l.start();return b;});src.start();crG.connect(CR);this.set(on);},
  set(o){Object.assign(on,o);if(!A)return;const t=A.currentTime;FX.gain.setTargetAtTime(on.fx?1:0,t,.05);CR.gain.setTargetAtTime(on.fx?1:0,t,.05);MU.gain.setTargetAtTime(on.mu?.5:0,t,.1);},
  pause(p){if(A)p?A.suspend():A.resume();},
  crowd(e){if(!A)return;const t=A.currentTime;crG.gain.setTargetAtTime(.05+e*e*.62,t,.25);crF[0].frequency.setTargetAtTime(420+e*230,t,.3);crF[1].frequency.setTargetAtTime(820+e*330,t,.3);},
  n(f,q,d,v,type='bandpass',at=0,f2){if(!A)return;const t=A.currentTime+at,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseB;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(FX);s.start(t,Math.random()*3);s.stop(t+d+.05);},
  o(f,d,v,type='sine',at=0,f2,out=FX,a=.005){if(!A)return;const t=A.currentTime+at,s=A.createOscillator(),g=A.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(g).connect(out||FX);s.start(t);s.stop(t+d+.05);},
  step(){this.n(1900+Math.random()*900,.8,.10,.05);this.n(220,.7,.08,.09,'lowpass');},
  push(){this.n(900,.7,.13,.13,'bandpass',0,400);this.o(95,.10,.16,'sine',0,60);},
  grab(){this.n(1500,.9,.18,.16,'bandpass',0,700);this.n(3200,1.2,.09,.07,'bandpass',.04);},
  grunt(p=1){if(!A)return;const t=A.currentTime,s=A.createOscillator(),g=A.createGain(),b=A.createBiquadFilter(),c=A.createBiquadFilter();s.type='sawtooth';const f=(105+Math.random()*28)*p;s.frequency.setValueAtTime(f*1.15,t);s.frequency.exponentialRampToValueAtTime(f*.72,t+.24);b.type='bandpass';b.frequency.value=560*p;b.Q.value=4;c.type='lowpass';c.frequency.value=1500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.27);s.connect(b).connect(c).connect(g).connect(FX);s.start(t);s.stop(t+.3);this.n(1200,.6,.2,.04);},
  tick(){this.o(660,.05,.05,'triangle');},
  good(){this.o(880,.16,.13,'triangle');this.o(1320,.22,.09,'triangle',.03);},
  gold(){[988,1319,1760,2637].forEach((f,i)=>this.o(f,.45,.10,'triangle',i*.035));this.bell(1.6,.12);},
  miss(){this.o(190,.25,.20,'triangle',0,95);this.n(400,.7,.2,.15,'lowpass');},
  warn(){this.o(440,.09,.12,'square');this.o(440,.09,.12,'square',.13);},
  slam(p=1){this.o(105,.55,.95*p,'sine',0,32);this.n(170,.6,.42,.9*p,'lowpass');this.n(2300,.5,.55,.30*p,'bandpass',.015,900);this.n(5200,.6,.35,.10*p,'bandpass',.05);},
  whoosh(){this.n(400,1.1,.55,.30,'bandpass',0,1700);},
  roar(p=1){this.n(700,.8,2.4,.34*p,'bandpass',0,950);this.n(1500,1.2,1.9,.15*p,'bandpass',.08);for(let i=0;i<26*p;i++)this.n(1300+Math.random()*1800,1.5,.05,.06,'bandpass',.2+Math.random()*2.2);if(p>.8)for(let i=0;i<7;i++)this.bell(.7+Math.random()*.9,.05+Math.random()*.05,.2+Math.random()*1.8);},
  ooh(){this.n(420,2.6,1.1,.34,'bandpass',0,300);this.n(760,3,.9,.18,'bandpass',0,560);},
  bell(k=1,v=.14,at=0){[1,2.02,2.74,3.76,5.1].forEach((r,i)=>this.o(410*k*r,1.5/(i*.6+1),v/(i+1),'sine',at,0,FX,.002));},
  alphorn(){if(!A)return;[[196,0,.8],[294,.75,.5],[392,1.2,.6],[494,1.75,1.0],[392,2.7,1.5]].forEach(([f,at,d])=>{const t=A.currentTime+at,g=A.createGain(),l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=1100;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.09);g.gain.setValueAtTime(.16,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);for(const[r,v]of[[1,1],[2,.45],[3,.28],[4,.12]]){const s=A.createOscillator(),q=A.createGain();s.frequency.value=f*r;s.type=r===1?'triangle':'sine';q.gain.value=v*.6;s.connect(q).connect(g);s.start(t);s.stop(t+d+.05);}g.connect(l).connect(FX);});},
  ui(){this.o(520,.06,.07,'triangle');this.n(2500,1,.04,.05);},
  count(){this.o(1200,.03,.04,'square');},
  // ---- eigener kleiner Ländler in G-Dur (3/4)
  music(p){if(!A)return;if(!p){clearInterval(this.mt);this.mt=0;return;}if(this.mt)return;
    const N={d:293.66,e:329.63,f:369.99,g:392,a:440,b:493.88,c:523.25,D:587.33,E:659.25,F:739.99,G:783.99,A:880,B:987.77};
    const mel='b.D|G.D|B..|A.G|F.D|c.F|A..|G.F|E.c|G.E|c.G|B.A|F.A|D.c|b.a|g.. |D.G|B.G|D..|E.D|c.a|F.a|D..|c.b|c.E|G.E|b.D|G.D|a.D|F.A|G..|G.. '.replace(/ /g,'').split('|');
    const ch='GGGGDDDDCCGGDDGGGGGGDDDDCCGGDDGG',bs={G:[98,146.8],D:[73.4,110],C:[130.8,98]},tr={G:[246.9,293.7,392],D:[220,261.6,370],C:[261.6,329.6,392]};
    const q=.30;let bar=0,next=A.currentTime+.1;const nt=(f,t,d,v,cut=2600)=>{const g=A.createGain(),l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.018);g.gain.setValueAtTime(v*.8,t+d*.75);g.gain.linearRampToValueAtTime(0,t+d);for(const dt of[-5,6]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(g);o.start(t);o.stop(t+d+.03);}g.connect(l).connect(MU);};
    const go=()=>{while(next<A.currentTime+.6){const m=mel[bar%32],c=ch[bar%32];nt(bs[c][bar&1],next,q*.9,.13,700);for(const k of[1,2])tr[c].forEach(f=>nt(f,next+k*q,q*.42,.028,1800));for(let i=0;i<3;i++){const h=m[i];if(h==='.')continue;let l=1;while(m[i+l]==='.')l++;const f=N[h];nt(f,next+i*q,q*l*.92,.075);nt(f*(c==='D'?.7937:.7937),next+i*q,q*l*.9,.022);}next+=q*3;bar++;}};go();this.mt=setInterval(go,250);},
};
