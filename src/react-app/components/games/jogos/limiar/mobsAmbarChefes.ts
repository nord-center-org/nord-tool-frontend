import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {bloco,boca,bronze,cilindro,ferro,fuligem,marfim,ocre,resina,veio} from "./mobsAmbarFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){const j=new Group(),c=new Group();j.name="ambar:"+n;j.position.set(...p);c.position.copy(j.position).negate();j.add(c);pai.add(j);return c;}
export function guincho(g:Group){
 const corpo=junta(g,"guincho:corpo",[0,1.28,.12]),m=bancadaMob(corpo);
 bloco(m,[0,1.28,.12],[1.00,.81,.60],ferro,.06);
 const cab=bancadaMob(junta(corpo,"guincho:cabeca",[0,1.65,.20]));cab.ovo(fuligem,[0,1.84,.20],[.27,.26,.28]);bloco(cab,[0,1.83,.43],[.44,.102,.124],bronze,-.07);
 for(const s of [-1,1]){
   cab.olho(s*.113,1.85,.493,.042);
   bloco(m,[s*.51,1.40,.092],[.46,.24,.51],ocre,.08,s*.28);
   const braco=junta(corpo,"guincho:braco:"+s,[s*.60,1.39,.02]),b=bancadaMob(braco);
   b.galho(ferro,[[s*.60,1.39,.02,.173],[s*.90,1.05,.10,.167]]);
   const punho=bancadaMob(junta(braco,"guincho:punho:"+s,[s*.90,1.05,.10]));
   punho.galho(ferro,[[s*.90,1.07,.10,.169],[s*.97,.70,.27,.183]]);
   bloco(punho,[s*1.0,.61,.30],[.43,.44,.49],ferro,.34,s*.05);
   for(let i=0;i<3;i++)resina(punho,[s*(.84+i*.16),.68,.52],[.084,.15,.087],s*.16,i);
   const perna=junta(corpo,"guincho:perna:"+s,[s*.33,.99,0]),p=bancadaMob(perna);
   p.galho(ferro,[[s*.33,.99,0,.168],[s*.40,.55,s*.15,.167]]);
   const can=bancadaMob(junta(perna,"guincho:canela:"+s,[s*.40,.55,s*.15]));
   can.galho(ferro,[[s*.40,.58,s*.15,.174],[s*.48,.19,s*.18,.162]]);
   bloco(can,[s*.47,.126,s*.18+.15],[.42,.252,.71],fuligem);
   for(let i=0;i<4;i++)bloco(can,[s*(.34+i*.021),.20,s*.18+.50],[.11,.098,.08],bronze);
   cilindro(m,[s*.49,1.33,-.39],[.38,.38,.080],ferro,0,Math.PI/2);
 }
 const tambor=bancadaMob(junta(corpo,"guincho:tambor",[0,1.33,-.39]));
 cilindro(tambor,[0,1.33,-.39],[.305,.305,1.04],ocre,0,Math.PI/2);
 for(let i=0;i<10;i++)boca(tambor,[(i-4.5)*.084,1.33,-.39],.318,.029,i%2?"#98906f":"#7b735c",0,Math.PI/2);
 bloco(tambor,[.26,1.65,-.38],[.24,.04,.07],bronze);
 veio(m,[0,1.29,.43],1.4);
}
export function matriarca(g:Group){
 const corpo=junta(g,"matriarca:corpo",[0,1.08,-.15]),m=bancadaMob(corpo);
 m.ovo(fuligem,[0,.91,-.33],[.72,.53,.87]);m.ovo(ferro,[0,1.33,.31],[.50,.54,.49]);
 const cabeca=junta(corpo,"matriarca:cabeca",[0,1.45,.44]),cab=bancadaMob(cabeca);
 cab.ovo(fuligem,[0,1.73,.62],[.32,.29,.35]);m.ovo("#ad6029",[0,1.23,-.62],[.65,.48,.72],.22);
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=.64*Math.cos(a),z=-.60+.61*Math.sin(a);
   resina(m,[x,1.40+(i%3)*.10,z],[.173,.62+.11*(i%3),.176],-.42*Math.cos(a),a);
   m.rocha(ferro,[x,1.26,z],[.20,.23,.24],a);
 }
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     const z=.39-i*.52,x=1.24+Math.sin(i*1.03)*.24;
     const perna=junta(corpo,"matriarca:perna:"+s+":"+i,[s*.44,1.27,z]),p=bancadaMob(perna);
     p.galho(ferro,[[s*.44,1.27,z,.19],[s*.78,1.52-i*.07,z-.36,.162],[s*x,1.04-i*.15,z-.43,.151]],9);
     resina(p,[s*.80,1.58-i*.07,z-.36],[.151,.36,.16],-s*.42,i);
     const distal=bancadaMob(junta(perna,"matriarca:distal:"+s+":"+i,[s*x,1.04-i*.15,z-.43]));
     distal.galho(ferro,[[s*x,1.04-i*.15,z-.43,.151],[s*(x+.40),.235,z-.28,.076],[s*(x+.33),.026,z-.10,.033]],9);
     distal.rocha(ocre,[s*x,1.01-i*.15,z-.42],[.17,.21,.18],i*.2);
   }
   cab.galho(ocre,[[s*.21,1.92,.59,.11],[s*.42,2.16,.58,.080],[s*.51,2.56,.39,.020]],8);
   bancadaMob(junta(cabeca,"matriarca:presa:"+s,[s*.24,1.65,.71])).galho(marfim,[[s*.24,1.65,.71,.085],[s*.45,1.44,.90,.066],[s*.31,1.34,1.12,.022]],7);
   for(let j=0;j<3;j++)cab.olho(s*(.08+j*.088),1.78-j*.041,.894-j*.019,.051-j*.007,"#fdb64f");
 }
 resina(cab,[0,1.97,.59],[.18,.48,.17],.08);veio(m,[0,1.23,.76],1.35);
}
