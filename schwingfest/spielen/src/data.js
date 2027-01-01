// Gegner, Feste, Schwünge, Ausbau
export const STYLE={
  D:{n:'Drücker',nf:'Drückerin',d:g=>`Stemmt sich mit voller Kraft rein. Zieh, wenn ${g?'sie':'er'} drückt.`,pd:.42,pl:.08,pz:.08,pa:.20,ax:1},
  L:{n:'Lauerer',nf:'Lauerin',d:g=>`Weicht aus und kontert. Nicht blind drücken, sondern überraschen.`,pd:.16,pl:.30,pz:.24,pa:.16,ax:1},
  T:{n:'Techniker',nf:'Technikerin',d:g=>`Setzt oft und schnell an. Bleib bereit zum Abwehren.`,pd:.22,pl:.12,pz:.14,pa:.34,ax:1.5}};
export const FESTE=[
 {id:'dorf',n:'Dorfschwinget',o:'auf der Matte hinter der Käserei',mood:'morgen',g:4,opp:[0,1,2,3],kr:37.5,sg:27.75,preis:'Treichel',need:0},
 {id:'kanton',n:'Kantonalfest',o:'vor vollen Rängen',mood:'tag',g:6,opp:[2,3,4,5,6,7],kr:56.5,sg:46.75,preis:'Rind Flora',need:1},
 {id:'berg',n:'Bergschwinget',o:'im Abendlicht unter den Gipfeln',mood:'gold',g:6,opp:[4,6,7,8,9,10],kr:56.75,sg:47,preis:'Fohlen Blitz',need:2},
 {id:'eidg',n:'Eidgenössisches',o:'um den Königstitel',mood:'abend',g:8,opp:[5,7,8,9,10,11,12,13],kr:75.5,sg:65.5,preis:'Muni Alpenkönig',need:3}];
export const MOVES=[
 {id:'kurz',n:'Kurz',min:20,cost:20,z:.105,dur:1.0,fit:'drueckt',tip:'wenn er drückt',i:'<path d="M12 20V6M6 11l6-6 6 6M5 21h14"/>'},
 {id:'huefter',n:'Hüfter',min:35,cost:22,z:.12,dur:1.05,fit:'wackelt',tip:'wenn er wackelt',i:'<path d="M5 15a7.500 7.500 0 1 1 4 5.600M5 21v-6h6"/>'},
 {id:'brienzer',n:'Brienzer',min:50,cost:26,z:.135,dur:1.12,fit:'muede',tip:'wenn er müde ist',i:'<path d="M20 18c0-8-3-13-8-13S4 9 4 14M8 11l-4 4-3-4"/>'},
 {id:'uebersprung',n:'Übersprung',min:-101,cost:24,z:.075,dur:.80,fit:'lauert,setzt',tip:'wenn er lauert oder ansetzt',i:'<path d="M3 18l6-9 4 5 7-10M14 4h6v6"/>'}];
export const OMV=[['kurz','Kurz'],['huefter','Hüfter'],['haken','Wyberhaken'],['kurz','Bur'],['haken','Fussstich'],['brienzer','Brienzer'],['uebersprung','Übersprung']];
export const OSL={normal:['Hält dagegen',''],holt:['Holt Schwung …','o'],drueckt:['Drückt! Ziehen','r'],muede:['Ist müde','g'],lauert:['Lauert','b'],wackelt:['Wackelt!','y'],zieht:['Weicht aus. Nicht drücken','p'],setzt:['Setzt an!','r']};
export const OSM={normal:1,holt:.8,drueckt:1.75,muede:.25,lauert:.55,wackelt:0,zieht:.3,setzt:1.25};
export const STATS=[
 {id:'kraft',n:'Kraft',d:'Jedes Drücken schiebt mehr'},
 {id:'technik',n:'Technik',d:'Grösseres Trefferfeld beim Schwung'},
 {id:'ausdauer',n:'Ausdauer',d:'Kraft lädt schneller auf'},
 {id:'stand',n:'Standfestigkeit',d:'Leichter abwehren und befreien'}];
