import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {anelSal,camada,cinza,crista,rosa,sal,sombra} from "./mobsSalFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){const j=new Group(),c=new Group();j.name="sal:"+n;j.position.set(...p);c.position.copy(j.position).negate();j.add(c);pai.add(j);return c;}
export function lagartixa(g:Group){
 const corpo=junta(g,"lagartixa:corpo",[0,.233,-.12]),m=bancadaMob(corpo);
 m.ovo(cinza,[0,.233,-.12],[.31,.216,.55]);
 const cab=bancadaMob(junta(corpo,"lagartixa:cabeca",[0,.24,.30]));cab.ovo(sal,[0,.24,.43],[.26,.16,.26]);
 m.galho(rosa,[[0,.21,-.52,.15],[.20,.15,-.88,.122],[.49,.10,-1.13,.076],[.63,.08,-1.04,.023]]).name="sal:lagartixa:cauda";
 for(const s of [-1,1]){
   cab.olho(s*.171,.287,.597,.052,"#c8a586");
   for(const [i,z] of [-.37,.19].entries()){
     const pata=junta(corpo,"lagartixa:pata:"+s+":"+i,[s*.22,.23,z]),p=bancadaMob(pata);
     p.galho(cinza,[[s*.22,.23,z,.083],[s*.43,.17,z-.11,.071],[s*.52,.046,z+.10,.042]]);
     for(let j=0;j<5;j++){const a=j*.48-1,x=s*(.54+.17*Math.cos(a)),t=z+.1+.17*Math.sin(a);
       p.galho(sal,[[s*.52,.051,z+.1,.028],[x,.025,t,.016]],5);p.ovo(sal,[x,.022,t],[.045,.019,.038]);
     }
   }
 }
 for(let i=0;i<8;i++)m.rocha(i%2?rosa:sal,[.07*Math.cos(i*2),.418-i*.004,.30-i*.12],[.07,.043,.075],i);
}
export function lebre(g:Group){
 const corpo=junta(g,"lebre:corpo",[0,.53,-.11]),m=bancadaMob(corpo);
 m.ovo("#c9c1b2",[0,.53,-.11],[.40,.47,.52],-.29);m.ovo(sal,[0,.41,-.57],[.14,.145,.14]);
 const cabeca=junta(corpo,"lebre:cabeca",[0,.76,.23]),cab=bancadaMob(cabeca);
 cab.ovo(sal,[0,.88,.35],[.25,.27,.25],-.23);cab.ovo(sombra,[0,.80,.578],[.058,.041,.038]);
 for(const s of [-1,1]){
   cab.olho(s*.139,.925,.529,.05,"#b79d8a");
   const o=bancadaMob(junta(cabeca,"lebre:orelha:"+s,[s*.12,1.01,.31]));
   o.folha(sal,[s*.12,1.01,.31],[s*.29,1.51,.20],[s*.20,1.62,-.17],.139,rosa);
   o.folha(rosa,[s*.12,1.085,.325],[s*.29,1.47,.24],[s*.21,1.56,-.095],.096,"#be938b");
   const tras=junta(corpo,"lebre:tras:"+s,[s*.28,.40,-.28]),t=bancadaMob(tras);
   t.ovo("#c2b4a3",[s*.28,.28,-.28],[.215,.26,.31]);
   bancadaMob(junta(tras,"lebre:pe:"+s,[s*.23,.13,-.20])).ovo(sal,[s*.23,.09,-.02],[.13,.09,.30]);
   const frente=bancadaMob(junta(corpo,"lebre:frente:"+s,[s*.16,.63,.18]));
   frente.galho(cinza,[[s*.16,.63,.18,.076],[s*.21,.31,.27,.058],[s*.24,.115,.39,.039]]);
   frente.ovo(sal,[s*.24,.062,.435],[.077,.062,.145]);
 }
}
export function ninho(g:Group){
 const corpo=junta(g,"ninho:corpo",[0,.66,-.09]);
 const casca=junta(corpo,"ninho:casca",[0,.66,-.09]),c=bancadaMob(casca);
 camada(c,[0,.66,-.09],[.53,.71,.52],-.18,.39,9);
 for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
   const raiz=bancadaMob(junta(corpo,"ninho:raiz:"+i,[c*.24,.48,s*.24]));
   raiz.galho(sombra,[[c*.24,.48,s*.24,.102],[c*.47,.37,s*.47,.065],[c*.53,.15,s*.55,.051],[c*.67,.026,s*.62,.019]]);
 }
 for(const [i,[x,y,z,r]] of [[-.21,.80,.34,.131],[.11,.62,.36,.149],[.28,.79,.27,.081],[-.05,.92,.30,.077]].entries()){
   const b=bancadaMob(junta(casca,"ninho:orificio:"+i,[x,y,z]));
   b.ovo(sombra,[x,y,z],[r,r,.036]);anelSal(b,[x,y,z+.017],r*.97,.036,y>.86?rosa:sal);
 }
 c.olho(.10,.623,.397,.043,"#ffa986");crista(c,[-.19,.94,.06],.90);
}
export function bisao(g:Group){
 const corpo=junta(g,"bisao:corpo",[0,.96,-.21]),m=bancadaMob(corpo);
 m.ovo("#8d7973",[0,.96,-.21],[.54,.54,.87]);m.ovo(sombra,[0,1.02,.43],[.48,.53,.51]);
 const cab=bancadaMob(junta(corpo,"bisao:cabeca",[0,1.04,.56]));
 for(let j=0;j<7;j++){const a=j*Math.PI/3.5;camada(cab,[.42*Math.cos(a),1.22+.32*Math.sin(a),.32],[.23,.64+.08*(j%3),.41],-.67*Math.cos(a),a,6);}
 cab.ovo("#85808a",[0,.86,.91],[.33,.26,.36],.35);cab.ovo(sal,[0,.74,1.11],[.287,.16,.19]);
 for(const s of [-1,1]){
   cab.galho(sal,[[s*.29,1.19,.67,.132],[s*.55,1.22,.67,.116],[s*.69,1.37,.66,.071],[s*.73,1.59,.70,.021]]);
   cab.olho(s*.166,.97,1.105,.046,"#f5c2ae");cab.ovo(sombra,[s*.104,.757,1.277],[.049,.034,.022]);
   for(const [i,z] of [-.66,.26].entries()){
     const p=junta(corpo,"bisao:perna:"+s+":"+i,[s*.31,.79,z]);
     bancadaMob(p).galho(cinza,[[s*.31,.79,z,.148],[s*.36,.42,z-.05,.122]]);
     const c=bancadaMob(junta(p,"bisao:canela:"+s+":"+i,[s*.36,.42,z-.05]));
     c.galho(cinza,[[s*.36,.44,z-.05,.122],[s*.38,.143,z+.022,.09]]);
     camada(c,[s*.38,.09,z+.056],[.138,.176,.161],0,s*.14,5);
   }
 }
}
export function centopeia(g:Group){
 for(let i=0;i<9;i++){
   const x=Math.sin(i*.53)*.652,z=.93-i*.245,y=.42-.016*i;
   const seg=junta(g,"centopeia:seg:"+i,[x,y,z]),m=bancadaMob(seg);
   m.ovo(sombra,[x,y,z],[.31-i*.013,.235,.29]);
   camada(m,[x,y+.16,z],[.30-i*.009,.27,.27],.24*Math.cos(i*.52),i*.37,4);
   for(const s of [-1,1]){
     const p=bancadaMob(junta(seg,"centopeia:pata:"+s+":"+i,[x+s*.20,y,z]));
     p.galho(cinza,[[x+s*.20,y,z,.072],[x+s*.39,.215,z-.10,.056],[x+s*.48,.021,z+.14,.009]],7);
     if(i===0){m.olho(s*.151,.463,1.15,.059);bancadaMob(junta(seg,"centopeia:antena:"+s,[s*.16,.54,1.11])).galho(sal,[[s*.16,.54,1.11,.041],[s*.27,.68,1.34,.027],[s*.37,.69,1.53,.007]]);}
   }
 }
}
