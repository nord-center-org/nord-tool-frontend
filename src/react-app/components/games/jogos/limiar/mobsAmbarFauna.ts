import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {bloco,boca,brasa,bronze,ferro,fuligem,marfim,ocre,resina,veio} from "./mobsAmbarFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){
 const j=new Group(),conteudo=new Group();j.name="ambar:"+n;j.position.set(...p);conteudo.position.copy(j.position).negate();j.add(conteudo);pai.add(j);return conteudo;
}
export function besouro(g:Group){
 const corpo=junta(g,"besouro:corpo",[0,.29,0]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,.29,-.07],[.48,.32,.65]);
 const cabeca=junta(corpo,"besouro:cabeca",[0,.34,.32]),cab=bancadaMob(cabeca);cab.ovo(ferro,[0,.34,.49],[.26,.23,.24]);
 for(const s of [-1,1]){
   const asa=bancadaMob(junta(corpo,"besouro:elitro:"+s,[s*.06,.45,-.12]));
   asa.ovo(s===1?"#b77132":"#975529",[s*.24,.42,-.16],[.265,.285,.58],.21);
   resina(asa,[s*.23,.57,-.29],[.15,.21,.24],s*.38);
   for(let i=0;i<3;i++){
     const z=.28-i*.29,x=s*(.69+.09*(i%2));
     const pata=bancadaMob(junta(corpo,"besouro:pata:"+s+":"+i,[s*.34,.32,z]));
     pata.galho(ferro,[[s*.34,.32,z,.087],[x,.24,z-.13,.064],[x+s*.16,.024,z-.06,.017]],7);
   }
   const antena=bancadaMob(junta(cabeca,"besouro:antena:"+s,[s*.13,.45,.55]));
   antena.galho(fuligem,[[s*.13,.45,.55,.038],[s*.27,.56,.80,.024],[s*.42,.64,.84,.009]],6);
   cab.olho(s*.135,.40,.67,.044,"#f5c87e");
   for(let i=0;i<4;i++)asa.galho(bronze,[[s*.06,.675,-.51+i*.20,.018],[s*.24,.65,-.50+i*.20,.016],[s*.40,.49,-.48+i*.20,.015]],6);
 }
}
export function toupeira(g:Group){
 const corpo=junta(g,"toupeira:corpo",[0,.41,-.12]),m=bancadaMob(corpo);
 m.ovo("#5e4b47",[0,.41,-.22],[.51,.40,.67],-.29);
 const cabe=bancadaMob(junta(corpo,"toupeira:cabeca",[0,.34,.21]));
 cabe.ovo("#725747",[0,.34,.31],[.38,.30,.40],.36);
 cabe.ovo("#ba8570",[0,.25,.66],[.235,.126,.20]);cabe.ovo(fuligem,[0,.283,.806],[.093,.067,.072]);
 for(const s of [-1,1]){
   cabe.olho(s*.164,.40,.60,.028,"#cfaf72");
   const tras=bancadaMob(junta(corpo,"toupeira:tras:"+s,[s*.32,.32,-.36]));
   tras.ovo(ocre,[s*.35,.20,-.36],[.18,.16,.27]);
   const frente=bancadaMob(junta(corpo,"toupeira:frente:"+s,[s*.29,.34,.29]));
   frente.ovo("#725747",[s*.30,.31,.34],[.19,.21,.22],-.22);frente.ovo("#957667",[s*.39,.18,.47],[.224,.16,.29]);
   for(let i=0;i<4;i++)frente.galho(marfim,[[s*(.23+i*.10),.18,.59,.062],[s*(.25+i*.102),.091,.79,.051],[s*(.26+i*.107),.024,.91,.011]],7);
   for(let j=0;j<4;j++)cabe.galho(ocre,[[s*.13,.29+j*.022,.76,.011],[s*.30,.26+j*.031,.79,.006],[s*.42,.23+j*.041,.83,.002]],5);
   veio(m,[s*.35,.56,-.37],.67);
 }
}
export function morcego(g:Group){
 const corpo=junta(g,"morcego:corpo",[0,1.01,.03]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,1.01,.03],[.213,.38,.226]);
 const cab=bancadaMob(junta(corpo,"morcego:cabeca",[0,1.25,.12]));cab.ovo("#72574a",[0,1.32,.14],[.243,.21,.227]);
 for(const s of [-1,1]){
   cab.folha("#7f5544",[s*.12,1.43,.10],[s*.33,1.78,.16],[s*.31,1.70,.26],.09,bronze);
   cab.olho(s*.090,1.34,.323,.047,"#ffc266");
   const asa=bancadaMob(junta(corpo,"morcego:asa:"+s,[s*.11,1.27,.02]));
   asa.galho(ferro,[[s*.11,1.27,.02,.069],[s*.51,1.49,-.08,.056],[s*.93,1.64,-.17,.041],[s*1.29,1.50,-.30,.014]]);
   for(let j=0;j<4;j++){
     const x=.59+j*.237,y=.62+j*.19,z=-.52-j*.035;
     asa.folha(j%2?"#755646":"#583943",[s*.15,1.26,.035],[s*(.63+j*.16),1.50-j*.006,z*.60],[s*x,y,z],.20,bronze);
   }
   const pata=bancadaMob(junta(corpo,"morcego:pata:"+s,[s*.09,.89,.04]));
   pata.galho(ocre,[[s*.09,.89,.04,.053],[s*.20,.70,.12,.033],[s*.225,.61,.23,.014]],6);
 }
}
export function broca(g:Group){
 const corpo=junta(g,"broca:corpo",[0,.30,0]),m=bancadaMob(corpo);
 const pele=m.galho("#856455",[[.49,.22,-1.17,.15],[.27,.30,-.78,.22],[-.26,.37,-.33,.30],[-.34,.49,.22,.36],[.07,.65,.66,.365]],14);pele.name="ambar:broca:pele";
 for(let j=0;j<10;j++){
   const t=j/9,z=-1.08+1.55*t,x=.35-.68*Math.sin(t*2.46);
   const a=boca(m,[x,.25+.34*t,z],.154+.178*t,.057,j%3?fuligem:ocre,0,.56*Math.cos(t*3));a.name="ambar:broca:anel:"+j;
 }
 const cab=bancadaMob(junta(corpo,"broca:cabeca",[.04,.62,.64]));cab.ovo(ferro,[.04,.62,.64],[.38,.37,.38]);
 const ponta=bancadaMob(junta(g.getObjectByName("ambar:broca:cabeca")!.children[0] as Group,"broca:espiral",[.04,.62,.66]));
 for(let i=0;i<4;i++){
   const g=[] as [number,number,number,number][];
   for(let j=0;j<9;j++){const t=j/8,a=1.9*t+i*Math.PI/2,r=.32*(1-t)+.016;g.push([.04+r*Math.cos(a),.62+r*Math.sin(a),.66+t*.60,.071-.053*t]);}
   ponta.galho(i%2?brasa:bronze,g,6);
 }
 for(const s of [-1,1])bancadaMob(junta(corpo,"broca:patim:"+s,[s*.24,.17,.14])).ovo(fuligem,[s*.24,.17,.14],[.23,.17,.42]);
}
export function vagao(g:Group){
 const corpo=junta(g,"vagao:corpo",[0,.64,0]),m=bancadaMob(corpo);
 bloco(m,[0,.63,-.04],[1.29,.16,1.15],fuligem);
 for(const s of [-1,1]){
   bloco(m,[s*.64,.80,-.10],[.105,.36,1.17],ferro,0,-s*.14);
   for(const [i,z] of [-.47,.39].entries()){
     boca(m,[s*.713,.54,z],.225,.071,ferro,0,Math.PI/2);
     boca(m,[s*.75,.54,z],.103,.043,bronze,0,Math.PI/2);
     const pata=bancadaMob(junta(corpo,"vagao:pata:"+s+":"+i,[s*.55,.56,z]));
     pata.galho(ferro,[[s*.55,.56,z,.125],[s*.83,.38,z-.10,.119],[s*1.04,.07,z+.12,.044],[s*1.09,.025,z+.18,.021]]);
   }
 }
 m.ovo(fuligem,[0,.80,.18],[.53,.15,.38]);
 const bocaC=bancadaMob(junta(corpo,"vagao:mandibula",[0,.97,.25]));
 bloco(bocaC,[0,1.00,.43],[1.19,.12,.42],ferro,-.28);
 for(let i=0;i<7;i++){
   const x=(i-3)*.145;
   bocaC.rocha(marfim,[x,.90,.59],[.06,.104,.070],i);m.rocha(ocre,[x,.72,.57],[.05,.072,.070],i*.45);
   resina(m,[x,.91+(i%2)*.095,-.38+(i%3)*.16],[.15,.26+(i%3)*.12,.13],(i-3)*.23,i);
 }
 for(const s of [-1,1])bocaC.olho(s*.31,.997,.65,.058,"#fcc15b");
}
export function carneiro(g:Group){
 const corpo=junta(g,"carneiro:corpo",[0,.84,-.25]),m=bancadaMob(corpo);
 m.ovo("#8f7961",[0,.84,-.25],[.53,.44,.74]);
 const cab=bancadaMob(junta(corpo,"carneiro:cabeca",[0,.92,.32]));cab.ovo(fuligem,[0,.83,.52],[.299,.29,.307],.25);
 for(let i=0;i<20;i++){const a=i*2.40,z=-.64+(i%6)*.147;m.rocha(i%3?"#9f9076":"#766853",[Math.cos(a)*.41,.88+Math.abs(Math.sin(a))*.35,z],[.19,.16,.21],i);}
 for(const s of [-1,1]){
   const pontos=[] as [number,number,number,number][];
   for(let j=0;j<=12;j++){const t=j/12,a=1.2+5.1*t,r=.37-.22*t;pontos.push([s*(.22+.20*t),1.03+Math.sin(a)*r,.48+Math.cos(a)*r,.104*(1-t)+.012]);}
   cab.galho(bronze,pontos,9);cab.olho(s*.155,.84,.717,.043);
   for(const [i,z] of [-.61,.16].entries()){
     const perna=junta(corpo,"carneiro:perna:"+s+":"+i,[s*.28,.65,z]),p=bancadaMob(perna);
     p.galho(ferro,[[s*.28,.67,z,.13],[s*.30,.32,z-.06,.079]]);
     const canela=bancadaMob(junta(perna,"carneiro:canela:"+s+":"+i,[s*.30,.32,z-.06]));
     canela.galho(ferro,[[s*.30,.34,z-.06,.084],[s*.30,.093,z+.09,.06]]);
     bloco(canela,[s*.30,.073,z+.12],[.18,.146,.24],fuligem,0,s*.043);
   }
 }
}
