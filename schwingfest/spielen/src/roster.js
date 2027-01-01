// Wer schwingt: die acht Hauptfiguren, dazu Gegnerinnen, Gegner und Kampfrichter. Alle erfunden.
import{CAST,LEINEN}from'./cast.js';
const BRAUN='#7a5138',LM={athlet:{noseT:-43,noseB:-54,mouth:-72,chin:-113},turner:{noseT:-43,noseB:-54,mouth:-72,chin:-115},stier:{noseT:-45,noseB:-55,mouth:-72,chin:-113},koloss:{noseT:-43,noseB:-56,mouth:-76,chin:-118},ref:{noseT:-46,noseB:-55,mouth:-76,chin:-113},schwingerin:{noseT:-29,noseB:-43,mouth:-62.5,chin:-102},baerin:{noseT:-31,noseB:-45,mouth:-64.5,chin:-103}};
/** Hemden: [Grund, Zierstreifen, Linie, Muster, Name] */
export const SHIRTS=[['#a9cdee','#274b86','#fdfaf0',1,'Hellblau'],['#2f62b0','#f4f1e6','#b9cdec',1,'Königsblau'],['#8f2636','#1f1219','#d79aa0',3,'Weinrot'],['#2f7a5a','#f3ecd6','#0f2b22',1,'Tannengrün'],['#f3efe4','#3a5f9e','#c9483a',2,'Turnerweiss'],['#5d2a63','#f0d9e6','#c08fc0',1,'Violett'],['#4a5560','#141a20','#aab6bf',1,'Schiefer'],['#d98a2b','#fdf3dc','#7a3f12',3,'Ocker']];
export const dress=(ch,i)=>i==null||i<0?ch:{...ch,shirt:SHIRTS[i][0],ed:SHIRTS[i][1],ed2:SHIRTS[i][2],pat:SHIRTS[i][3],under:null};
const mk=(b,v,sh,o={},f={})=>dress({...CAST[b],susp:null,tape:null,stub:0,v,...o,f:{...CAST[b].f,...LM[v],freck:0,...f}},sh);
const O=(n,f,st,str,ag,ch)=>({n,f,st,str,ag,ch,star:-1}),X=(i,f,st,str,ag)=>({n:CAST[i].name,f,st,str,ag,ch:CAST[i],star:i});
const beard=k=>({hairdo(...a){const L=CAST[k.h].hairdo.apply(this,a),B=CAST[3].hairdo.apply({...this},a);return k.b?[...L,B[1]]:L;},stub:k.b?2:k.s||0});
export const MEN=[
 O('Ruedi Gfeller','Emmental','D',.22,.22,mk(6,'stier',4,{hair:'#7a5330',skin:'#f2b793',stub:1,zw:LEINEN,head:1.25},{ruddy:.3,mouthType:'zu',curl:1})),
 O('Göpf Nägeli','Zürcher Oberland','L',.28,.25,mk(0,'athlet',2,{hair:'#d9ab55',skin:'#f6c5a0',eye:'#4d86b0',browC:'#b5883c'},{ruddy:.25,freck:5})),
 O('Sepp Zgraggen','Uri','T',.34,.35,mk(3,'turner',1,{hair:'#241a18',skin:'#d99f74',head:1.24},{mouthType:'zu'})),
 O('Kari Fankhauser','Entlebuch','D',.38,.3,mk(6,'koloss',6,{hair:'#8e5a2c',skin:'#efb08c',zw:LEINEN,...beard({h:6,b:1})},{mouthType:'zu',ruddy:.35})),
 X(0,'Entlebuch','T',.44,.45),
 O('Röbi Hasler','Fricktal','L',.48,.4,mk(5,'turner',3,{hair:'#a8481f',browC:'#8f3c1a',skin:'#f5c09c',stub:1,head:1.24,hairdo(...a){const L=CAST[5].hairdo.apply(this,a);return[L[0]];}},{bag:0,nl:0,foreh:0,crow:0,freck:5,noseBump:0})),
 O('Beat Hügli','Seeland','D',.53,.45,mk(6,'stier',7,{hair:'#c9a25e',browC:'#a37c3e',skin:'#f4bd98',zw:BRAUN,head:1.25},{mouthType:'zu',curl:-.4,cleft:0})),
 X(3,'Glarnerland','T',.57,.55),X(5,'Toggenburg','L',.62,.55),
 O('Noldi Zurbriggen','Oberwallis','D',.67,.55,mk(1,'koloss',3,{hair:'#2a2020',skin:'#d79b72',eye:'#6b4a26',stub:2},{ruddy:.2})),
 O('Franz Inderbitzin','Schwyz','T',.72,.65,mk(0,'turner',2,{hair:'#3a2a22',skin:'#e6ad84',eye:'#5b4a2e',stub:1,head:1.24},{ruddy:.1,mouthType:'zu',curl:-.6})),
 O('Chrigu Aebersold','Haslital','T',.78,.7,mk(3,'athlet',0,{hair:'#5a3a22',skin:'#efb88f',eye:'#4b7a8c',zw:LEINEN},{mouthType:'zu',curl:-.3})),
 X(6,'Nidwalden','D',.84,.7),X(1,'Emmental','L',.9,.8)];
export const WOMEN=[
 O('Sandra Gfeller','Emmental','D',.22,.22,mk(4,'schwingerin',4,{hair:'#8a5a36',browC:'#6d4526',skin:'#f6c7a6',eye:'#5a7f4c'},{freck:5})),
 O('Moni Nägeli','Zürcher Oberland','L',.28,.25,mk(7,'baerin',7,{hair:'#e0b456',browC:'#b58a38',skin:'#f8cbaa',eye:'#3f86b4'},{mouthType:'zu'})),
 X(2,'Uri','T',.34,.35),
 O('Käthi Fankhauser','Entlebuch','D',.38,.3,mk(2,'baerin',0,{hair:'#c0602c',browC:'#9a4a20',skin:'#f8caa9',eye:'#4f8a5a',zw:BRAUN},{freck:5,ruddy:.3})),
 O('Rahel Imfeld','Obwalden','T',.44,.45,mk(4,'schwingerin',2,{hair:'#2e2328',browC:'#231a1e',skin:'#eab58e',eye:'#6b4a2a'})),
 O('Bea Hasler','Fricktal','L',.48,.4,mk(7,'baerin',3,{hair:'#7d3a24',browC:'#6a2f1c',skin:'#f3bd99',eye:'#6a8a4f'},{mouthType:'zu'})),
 O('Nadja Hügli','Seeland','D',.53,.45,mk(4,'baerin',1,{hair:'#d8a94e',browC:'#a87f36',skin:'#f6c4a0',eye:'#4a7fae',zw:BRAUN},{ruddy:.25})),
 X(7,'Glarnerland','T',.57,.55),
 O('Anita Schläfli','Toggenburg','L',.62,.55,mk(2,'baerin',5,{hair:'#4a3024',browC:'#3a241a',skin:'#e9b38c',eye:'#7a5a30'})),
 O('Ursi Zurbriggen','Oberwallis','D',.67,.55,mk(7,'baerin',6,{hair:'#a39a8c',browC:'#857b6c',skin:'#edb592',eye:'#5d7f8c',zw:BRAUN},{mouthType:'zu',crow:1})),
 O('Heidi Inderbitzin','Schwyz','T',.72,.65,mk(4,'schwingerin',0,{hair:'#b5532a',browC:'#8f3f1e',skin:'#f7c8a8',eye:'#3f7d57'},{freck:5})),
 O('Martina Aebersold','Haslital','T',.78,.7,mk(7,'schwingerin',2,{hair:'#3b2a26',browC:'#2c1f1c',skin:'#efbb96',eye:'#5b4a2e'},{mouthType:'zu'})),
 O('Regula Krähenbühl','Oberaargau','D',.84,.7,mk(2,'baerin',6,{hair:'#cf9a4a',browC:'#9c7030',skin:'#f3bf9a',eye:'#4a6f9c',zw:BRAUN},{ruddy:.3})),
 X(4,'Schwarzsee','L',.9,.8)];
const SPARE=[mk(3,'turner',7,{hair:'#8a6a3c',skin:'#f1ba92',eye:'#4b7a8c',name:'Fredi Ambühl',head:1.24},{mouthType:'zu'}),mk(2,'schwingerin',3,{hair:'#93603a',browC:'#74492a',skin:'#f4c29f',eye:'#6a8a4f',name:'Trudi Ambühl'})];
/** Gegnerliste für die gewählte Figur; steht sie selbst drin, springt jemand anderes ein */
export const foes=me=>{const f=!!CAST[me].f.fem;return(f?WOMEN:MEN).map(o=>o.star===me?{...o,n:SPARE[+f].name,f:'Prättigau',star:-1,ch:SPARE[+f]}:o);};
export const REFC={...mk(5,'ref',-1,{shirt:'#fbf9f2',ed:null,pat:0,open:0,pocket:1,hair:'#a9a498',browC:'#8d877a',tr:{hose:'#26242c'},shoe:'#1f1c22',sport:0,head:1.22,dust:.3,hairdo(...a){return[CAST[5].hairdo.apply(this,a)[0]];}},{mouthType:'zu',curl:-.2}),name:'Kampfrichter'};
export const MATES={0:[6,1],1:[3,0],3:[6,1],5:[6,1],6:[3,0],2:[4,7],4:[7,2],7:[4,2]};
