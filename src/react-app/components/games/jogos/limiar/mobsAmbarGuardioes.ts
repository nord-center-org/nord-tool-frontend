import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {boca,bronze,cilindro,ferro,fuligem,marfim,ocre,resina,veio} from "./mobsAmbarFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){const j=new Group(),c=new Group();j.name="ambar:"+n;j.position.set(...p);c.position.copy(j.position).negate();j.add(c);pai.add(j);return c;}
export function cuspideira(g:Group){
 const corpo=junta(g,"cuspideira:corpo",[0,.40,-.10]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,.38,-.10],[.67,.37,.59]);m.ovo("#874536",[0,.59,.08],[.47,.49,.49]);
 for(let i=-1;i<=1;i++){
   const x=i*.366,y=1.12-Math.abs(i)*.13,z=.20+Math.abs(i)*.12;
   const cor=i?"#865441":"#ad7552";
   const funil=junta(corpo,"cuspideira:funil:"+i,[x*.48,.60,.06]),f=bancadaMob(funil);
   f.galho(cor,[[x*.48,.60,.06,.112],[x,.89,.16,.106],[x,y,z+.30,.16]],11);
   boca(f,[x,y,z+.30],.141,.045,marfim,-.26);
   f.ovo("#452720",[x,y,z+.295],[.115,.113,.043]);
   resina(bancadaMob(junta(funil,"cuspideira:resina:"+i,[x,y-.015,z+.315])),[x,y-.015,z+.315],[.07,.10,.064],.08);
 }
 for(const s of [-1,1]){
   for(const [i,z] of [-.39,.34].entries()){
     const pata=bancadaMob(junta(corpo,"cuspideira:pata:"+s+":"+i,[s*.46,.45,z]));
     pata.galho(ferro,[[s*.46,.45,z,.15],[s*.72,.24,z-.12,.11],[s*.90,.048,z+.05,.043]]);
     pata.ovo(ocre,[s*.83,.086,z+.062],[.15,.086,.19]);
   }
   m.olho(s*.31,.63,.426,.055);
 }
}
export function escorpiao(g:Group){
 const corpo=junta(g,"escoria:corpo",[0,.39,-.05]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,.39,-.05],[.58,.34,.76]);
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     const z=.36-i*.28;
     const p=bancadaMob(junta(corpo,"escoria:pata:"+s+":"+i,[s*.35,.46,z]));
     p.galho(ferro,[[s*.35,.46,z,.102],[s*(.76+i*.045),.35,z+.06,.085],[s*(1.0+i*.07),.039,z+.20,.019]],7);
     m.rocha(ocre,[s*(.39+i*.014),.48,z],[.23,.14,.22],i*.36);
   }
   const braco=junta(corpo,"escoria:braco:"+s,[s*.31,.44,.46]),b=bancadaMob(braco);
   b.galho(ferro,[[s*.31,.44,.46,.17],[s*.65,.55,.69,.155],[s*.78,.47,.96,.15]]);
   b.ovo(ferro,[s*.80,.48,.99],[.26,.18,.27]);
   for(const j of [-1,1])bancadaMob(junta(braco,"escoria:pinca:"+s+":"+j,[s*.79+j*.12,.48,1.03])).galho(ocre,[[s*.79+j*.12,.48,1.03,.13],[s*.79+j*.23,.52,1.26,.087],[s*.79+j*.06,.52,1.47,.017]],7);
   m.olho(s*.115,.50,.60,.051);
 }
 const pontos=[[0,.54,-.60,.254],[0,.75,-.96,.226],[0,1.17,-1.16,.18],[0,1.52,-.91,.158],[0,1.66,-.52,.12],[0,1.55,-.20,.10],[0,1.32,.012,.021]] as [number,number,number,number][];
 const cauda=junta(corpo,"escoria:cauda",[0,.54,-.60]),c=bancadaMob(cauda);
 c.galho(ferro,pontos,10).name="ambar:escoria:pele";
 for(let i=1;i<pontos.length-1;i++){
   const [x,y,z,r]=pontos[i],placa=bancadaMob(junta(cauda,"escoria:placa:"+i,[x,y,z]));
   placa.rocha(i%2?"#706153":"#514c4a",[x,y,z],[r*1.25,r*1.25,r*1.23],i);veio(placa,[x,y+.13,z],.50);
 }
}
export function faroleiro(g:Group){
 const corpo=junta(g,"faroleiro:corpo",[0,1.14,0]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,1.14,0],[.35,.46,.253]);
 const cab=bancadaMob(junta(corpo,"faroleiro:cabeca",[0,1.53,.02]));cab.ovo("#71695c",[0,1.74,.02],[.265,.29,.223]);cab.ovo("#232629",[0,1.71,.209],[.175,.125,.036]);
 const bracos=junta(corpo,"faroleiro:bracos",[0,1.42,0]),b=bancadaMob(bracos);
 for(const s of [-1,1]){
   cab.olho(s*.074,1.72,.244,.030,"#efc86d");
   const coxa=junta(corpo,"faroleiro:coxa:"+s,[s*.17,.94,0]);
   bancadaMob(coxa).galho(ocre,[[s*.17,.94,0,.131],[s*.23,.56,s*.20,.10]]);
   const can=bancadaMob(junta(coxa,"faroleiro:canela:"+s,[s*.23,.56,s*.20]));
   can.galho(ocre,[[s*.23,.58,s*.20,.10],[s*.27,.17,s*.30,.067]]);can.ovo(ferro,[s*.27,.10,s*.30+.075],[.112,.103,.208]);
   b.galho(ferro,[[s*.27,1.42,0,.123],[s*.41,1.15,.12,.083],[s*.43,1.25,.52,.058],[s*.18,1.32,.64,.05]]);
 }
 const z=.65;
 cilindro(b,[0,1.34,z],[.205,.18,.115],bronze);cilindro(b,[0,.82,z],[.19,.22,.105],bronze);
 boca(b,[0,1.43,z],.097,.021,ferro);
 const luz=b.ovo("#ffc058",[0,1.05,z],[.105,.181,.106],0,true);luz.name="ambar:faroleiro:luz";luz.material=luz.material.clone();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,x=.191*Math.cos(a),p=z+.191*Math.sin(a);b.galho(ferro,[[x,.87,p,.024],[x*1.10,1.11,z+(p-z)*1.10,.022],[x,1.31,p,.023]],6);}
}
