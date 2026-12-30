import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {aro,bronze,casco,coral,cracas,lodo,marfim,tabua,verdete} from "./mobsCostaMateriais.ts";
function junta(pai:T.Group,n:string,p:[number,number,number]){const j=new T.Group(),g=new T.Group();j.name="costa:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;}
export function quebraMar(raiz:T.Group){
 const corpo=junta(raiz,"quebra:corpo",[0,.69,-.17]),m=bancadaMob(corpo);
 m.ovo("#475655",[0,.69,-.17],[.85,.48,.79]);casco(m,1.14,-.23,.87,1.54,8);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=.42-i*.33,p=bancadaMob(junta(corpo,"quebra:pata:"+s+":"+i,[s*.60,.73,z]));
   p.galho(i%2?"#664e43":coral,[[s*.60,.73,z,.17],[s*(1.02+i*.105),.70,z-.13,.14],[s*(1.27+i*.10),.27,z-.23,.083],[s*(1.42+i*.11),.022,z-.12,.026]],8);
   p.rocha(verdete,[s*(1.02+i*.105),.71,z-.13],[.16,.15,.16],i);
  }
  const k=s===1?1:.66,x=s*(.83+k*.33),br=junta(corpo,"quebra:braco:"+s,[s*.53,.69,.38]),b=bancadaMob(br);
  b.galho(coral,[[s*.53,.69,.38,.20],[s*.79,.63,.68,.19],[x,.63+k*.10,1.04,.27*k]]);
  b.ovo("#995f49",[x,.69,1.10],[.41*k,.31*k,.38*k]);
  for(const j of [-1,1]){
   const pin=bancadaMob(junta(br,"quebra:pinca:"+s+":"+j,[x+j*.25*k,.73,1.19]));
   pin.galho("#a57961",[[x+j*.25*k,.73,1.19,.16*k],[x+j*.36*k,.76,1.53,.13*k],[x+j*.081*k,.80,1.80,.028*k]],8);
   for(let i=0;i<3;i++)pin.rocha(marfim,[x+j*.22*k,.76,1.37+i*.12*k],[.065*k,.082*k,.061*k]);
  }
  const o=bancadaMob(junta(corpo,"quebra:olho:"+s,[s*.28,.86,.46]));
  o.galho(verdete,[[s*.28,.86,.46,.067],[s*.40,1.19,.61,.045]]);o.olho(s*.40,1.20,.64,.085,"#ffd582");
 }
 for(let i=0;i<4;i++)cracas(m,[(i-1.5)*.34,1.09,.49-i*.07],1.1);
}
export function rainha(raiz:T.Group){
 const corpo=junta(raiz,"rainha:corpo",[0,1.13,-.06]),m=bancadaMob(corpo);
 m.ovo("#34565c",[0,1.13,-.06],[.75,.67,.59]);const cab=junta(corpo,"rainha:cabeca",[0,1.45,.27]),h=bancadaMob(cab);h.ovo("#446e6a",[0,1.80,.27],[.49,.50,.41]);casco(m,1.76,-.25,1.06,1.88,9);
 for(let i=0;i<6;i++){
  const a=(i+.5)*Math.PI/3,c=Math.cos(a),s=Math.sin(a),p=junta(corpo,"rainha:tentaculo:"+i,[c*.41,.99,s*.42]),b=bancadaMob(p);
  b.galho(i%2?"#3c6b70":"#385157",[[c*.41,.99,s*.42,.26],[c*.82,.49,s*.83,.235],[c*1.36,.16,s*1.25,.175],[c*1.76,.093,s*1.52,.087],[c*1.93,.20,s*1.57,.013]],10);
  for(let j=0;j<4;j++){const t=.61+j*.24;aro(b,[c*t,.53-j*.108,s*t+.14],.065-j*.006,.027,"#a67d6a",.24);}
 }
 for(const s of [-1,1]){
  const x=s*.39,y=s<0?3.02:2.73;
  m.galho("#80634e",[[x,1.72,-.37,.105],[x+s*.10,2.32,-.30,.073],[x+s*.19,y,-.21,.044]],8);
  tabua(m,[x+s*.12,2.48,-.25],[.64,.085,.085],0,.12,s*.20,1);
  for(let i=0;i<4;i++){
   const j=(i-1.5)*.13,p=bancadaMob(junta(corpo,"rainha:vela:"+s+":"+i,[x+j,2.48,-.25]));
   p.folha(i%2?"#a49370":"#847e64",[x+j,2.48,-.25],[x+j+s*.09,2.29,-.13],[x+j+i*.01+s*.03,2.11+i*.013,-.11],.085,marfim);
  }
  m.galho("#ac9875",[[x+s*.12,2.48,-.24,.014],[s*.76,2.09,-.03,.012],[s*.98,1.51,.27,.007]],5);
  h.olho(s*.176,1.89,.636,.072,"#90eecc");cracas(m,[s*.63,1.65,.58]);
 }
 for(let i=0;i<5;i++){
  const x=(i-2)*.128;
  h.rocha(bronze,[x,2.14+Math.abs(i-2)*.045,.54],[.079,.129,.066],x*2.2);
  bancadaMob(junta(cab,"rainha:barba:"+i,[x,1.70,.60])).galho(lodo,[[x,1.70,.60,.089],[x*1.28,1.56,.71,.061],[x*1.48,1.29,.80+(i%2)*.10,.016]]);
 }
 aro(h,[0,2.09,.59],.131,.037,verdete);h.gema("#8ee8d0",[0,2.09,.623],[.071,.10,.068]).name="costa:rainha:gema";
}
