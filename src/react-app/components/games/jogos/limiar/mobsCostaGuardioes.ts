import * as T from "three";
import {CylinderGeometry} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {aro,bronze,coral,cracas,ferro,lodo,marfim,pino,tabua,verdete} from "./mobsCostaMateriais.ts";
function junta(pai:T.Group,n:string,p:[number,number,number]){const j=new T.Group(),g=new T.Group();j.name="costa:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;}
export function afogado(raiz:T.Group){
 const corpo=junta(raiz,"afogado:corpo",[0,1.19,.02]),m=bancadaMob(corpo);
 m.ovo(lodo,[0,1.19,.02],[.37,.48,.25]);
 const h=bancadaMob(junta(corpo,"afogado:cabeca",[0,1.49,.05]));
 h.ovo("#3c4d47",[0,1.65,.05],[.28,.32,.29]);
 h.ovo("#132529",[0,1.63,.28],[.19,.19,.062]);h.olho(-.055,1.64,.34,.031,"#86e4d0");
 for(const s of [-1,1]){
  const c=junta(corpo,"afogado:coxa:"+s,[s*.19,1.05,.02]),cm=bancadaMob(c);
  cm.galho("#4c5350",[[s*.19,1.05,.02,.16],[s*.28,.61,s*.09,.135]]);
  const k=junta(c,"afogado:canela:"+s,[s*.28,.61,s*.09]),km=bancadaMob(k);
  km.ovo("#4c5350",[s*.28,.61,s*.09],[.135,.14,.135]);km.galho("#4c5350",[[s*.28,.61,s*.09,.129],[s*.27,.16,s*.21,.101]]);
  bancadaMob(junta(k,"afogado:pe:"+s,[s*.27,.16,s*.21])).ovo(ferro,[s*.27,.13,s*.21+.11],[.14,.13,.24]);
  const br=junta(corpo,"afogado:braco:"+s,[s*.25,1.46,.03]),bm=bancadaMob(br);
  bm.galho(verdete,[[s*.25,1.46,.03,.17],[s*.43,1.03,s*.16,.13]]);
  const ante=bancadaMob(junta(br,"afogado:ante:"+s,[s*.43,1.03,s*.16]));
  ante.ovo(verdete,[s*.43,1.03,s*.16],[.12,.13,.12]);ante.galho(verdete,[[s*.43,1.03,s*.16,.12],[s*.56,.66,.30+s*.15,.074]]);
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.108,c=bancadaMob(junta(corpo,"afogado:rede:"+i,[x*.66,1.57,-.10]));
  for(const sinal of [-1,1])c.galho("#a29168",[[x*.66,1.57,-.10,.018],[x+sinal*.10,1.18,-.30,.013],[x*1.23,.67+(i%3)*.10,-.39,.012]],5);
  c.ovo(i%2?"#bb633f":ferro,[x*1.17,.72+(i%3)*.10,-.37],[.042,.081,.049]);
 }
 cracas(m,[.25,1.39,.18]);
}
export function moreia(raiz:T.Group){
  const base=junta(raiz,"moreia:base",[0,.15,0]),m=bancadaMob(base);
  for(let i=0;i<5;i++)tabua(m,[(i-2)*.25,.15,0],[.233,.30,1.24],0,0,0,i);
  aro(m,[0,.56,.25],.42,.10,ferro);
  aro(m,[0,.56,.30],.348,.031,verdete);
  m.galho("#416f65",[[0,.58,.20,.24],[.16,.77,.34,.26],[.36,1.04,.65,.205],[-.10,1.42,.61,.17],[-.42,1.47,.93,.17]],12).name="costa:moreia:pele";
  const cabeça=junta(base,"moreia:cabeca",[-.42,1.47,.93]),h=bancadaMob(cabeça);
  h.ovo(lodo,[-.45,1.43,.97],[.22,.17,.31],.39);
  h.galho(verdete,[[-.42,1.47,.91,.105],[-.43,1.55,1.20,.097],[-.43,1.58,1.30,.043]]);
  const b=bancadaMob(junta(cabeça,"moreia:mandibula",[-.42,1.38,.98]));
  b.galho("#829985",[[-.42,1.38,.98,.092],[-.42,1.30,1.19,.067],[-.42,1.29,1.31,.031]]);
  for(const s of [-1,1]){
    h.olho(-.45+s*.143,1.50,1.07,.044,"#ffba59");
    for(let i=0;i<5;i++)h.galho(marfim,[[-.44+s*.064,1.53,1.1+i*.042,.024],[-.44+s*.068,1.47,1.12+i*.042,.005]],5);
  }
  cracas(m,[.54,.30,.62]);
}
export function tatu(raiz:T.Group){
  const corpo=junta(raiz,"tatu:corpo",[0,.53,-.19]),m=bancadaMob(corpo);
  m.ovo(lodo,[0,.53,-.19],[.50,.42,.88]);
  const h=bancadaMob(junta(corpo,"tatu:cabeca",[0,.43,.49]));
  h.ovo(verdete,[0,.43,.60],[.31,.25,.39]);
  m.galho(verdete,[[0,.44,-.78,.20],[.18,.36,-1.15,.15],[.40,.19,-1.45,.095],[.62,.15,-1.51,.027]]).name="costa:tatu:cauda";
  for(let i=0;i<8;i++){
    const z=.66-i*.201,w=.52*(.83+.20*Math.sin(i*.49)),p=bancadaMob(junta(corpo,"tatu:placa:"+i,[0,.58,z]));
    for(let j=-3;j<=3;j++){
      const ang=j*.29;tabua(p,[Math.sin(ang)*w,.58+Math.cos(ang)*w,z],[.16,.10,.25],-.23,0,-ang,i+j+4);
    }
    aro(p,[0,.56,z+.063],w,.023,i%2?ferro:verdete);
  }
  for(const s of [-1,1]){
    for(const [i,z] of [-.64,.37].entries()){
      const c=junta(corpo,"tatu:pata:"+s+":"+i,[s*.28,.55,z]),p=bancadaMob(c);
      p.galho(lodo,[[s*.28,.55,z,.18],[s*.49,.24,z+.09,.124],[s*.54,.105,z+.26,.076]]);
      for(let k=0;k<3;k++)p.galho(marfim,[[s*.44+s*k*.08,.10,z+.24,.036],[s*.44+s*k*.08,.02,z+.45,.012]],5);
    }
    h.olho(s*.155,.50,.87,.051);
  }
}
export function ostra(raiz:T.Group){
 const corpo=junta(raiz,"ostra:corpo",[0,.42,-.55]),m=bancadaMob(corpo),t=bancadaMob(junta(corpo,"ostra:valva",[0,.49,-.52]));
 for(let i=0;i<10;i++){
  const f=i/9,a=(f-.5)*2.43,x=Math.sin(a)*.94,z=Math.cos(a)*.70;
  t.galho(i%2?"#92907f":"#5e7b7b",[[0,.49,-.52,.098],[x*.58,.80+.10*Math.sin(a*2),z*.37,.16],[x,.90+Math.cos(a)*.39,z-.21,.116],[x*1.13,.93+Math.cos(a)*.37,z,.037]]);
  m.galho(i%2?"#746e61":"#ab967d",[[0,.42,-.55,.102],[x*.58,.22,z*.37,.161],[x,.19,z,.12],[x*1.11,.27,z+.28,.04]]);
 }
 bancadaMob(junta(corpo,"ostra:manto",[0,.48,.03])).ovo(coral,[0,.48,.03],[.65,.26,.53]);
 for(const [i,x] of [-.34,0,.34].entries()){
  const p=bancadaMob(junta(corpo,"ostra:sifao:"+i,[x,.42,.16]));
  p.galho(lodo,[[x,.42,.16,.134],[x,.56,.49,.125],[x,.68,.68,.109]]);
  aro(p,[x,.68,.69],.097,.038,verdete,-.26);
  p.ovo("#7cd4c8",[x,.68,.702],[.067,.055,.018],0,true).name="costa:ostra:luz:"+i;
 }
 cracas(m,[-.66,.20,.56],.7);
}
export function cavaleiro(raiz:T.Group){
 const corpo=junta(raiz,"lastro:corpo",[0,1.29,0]),m=bancadaMob(corpo),h=bancadaMob(junta(corpo,"lastro:elmo",[0,1.65,.021]));
 m.ovo(verdete,[0,1.29,0],[.45,.46,.32]);h.ovo(bronze,[0,1.89,.021],[.31,.33,.29]);
 aro(h,[0,1.86,.277],.20,.056,ferro);
 h.ovo("#172d35",[0,1.86,.293],[.163,.163,.038]);h.ovo("#72a9a8",[-.06,1.91,.331],[.065,.046,.012],-.1);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;pino(h,[.199*Math.cos(a),1.86+.199*Math.sin(a),.333],.026);}
 for(const s of [-1,1]){
  const c=junta(corpo,"lastro:coxa:"+s,[s*.24,.98,0]),cm=bancadaMob(c);
  cm.galho(ferro,[[s*.24,.98,0,.19],[s*.28,.57,s*.11,.18]]);
  const t=junta(c,"lastro:canela:"+s,[s*.28,.57,s*.11]),tm=bancadaMob(t);
  tm.ovo(ferro,[s*.28,.57,s*.11],[.18,.18,.18]);tm.galho(ferro,[[s*.28,.57,s*.11,.174],[s*.29,.18,s*.19,.148]]);
  bancadaMob(junta(t,"lastro:bota:"+s,[s*.29,.18,s*.19])).ovo(bronze,[s*.29,.154,s*.19+.15],[.21,.154,.31]);
  const br=junta(corpo,"lastro:braco:"+s,[s*.43,1.41,0]),bm=bancadaMob(br);
  bm.ovo(bronze,[s*.456,1.47,0],[.25,.22,.25]);bm.galho(verdete,[[s*.43,1.41,0,.177],[s*.53,1.14,.053,.16]]);
  const an=junta(br,"lastro:ante:"+s,[s*.53,1.14,.053]),am=bancadaMob(an);
  am.ovo(verdete,[s*.53,1.14,.053],[.16,.16,.16]);am.galho(verdete,[[s*.53,1.14,.053,.16],[s*.61,.87,.30,.133]]);
  m.malha(new CylinderGeometry(.105,.105,.63,12),ferro,[s*.30,1.35,-.32]);
  if(s===-1){
   const a=bancadaMob(junta(an,"lastro:ancora",[-.61,.87,.30])),x=-.65,z=.44;
   a.galho(ferro,[[x,1.24,z,.059],[x,.67,z,.073],[x,.30,z,.083]]);
   aro(a,[x,1.29,z],.096,.037,ferro);
   a.galho(ferro,[[x-.39,.52,z,.053],[x-.24,.28,z,.088],[x,.22,z,.083],[x+.24,.28,z,.088],[x+.40,.52,z,.047]]);
   for(const k of [-1,1])a.rocha(bronze,[x+k*.40,.52,z],[.116,.14,.082],k*.15);
  }
 }
}
export function medusa(raiz:T.Group){
 const corpo=junta(raiz,"medusa:corpo",[0,1.53,0]),m=bancadaMob(corpo);
 m.ovo("#426b72",[0,1.53,0],[.71,.40,.66]);m.ovo("#84cec2",[0,1.37,0],[.66,.091,.61],0,true).name="costa:medusa:luz";
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
  m.galho(i%2?"#5fa195":"#af886e",[[c*.50,1.42,s*.49,.045],[c*.67,1.12,s*.65,.033],[c*.49+.13,.79,s*.49,.026],[c*.30+.043,.46+(i%3)*.1,s*.36,.011]],7,i%3===0).name="costa:medusa:tentaculo:"+i;
  m.galho("#8bad9f",[[0,1.91,0,.013],[c*.34,1.84,s*.32,.02],[c*.69,1.57,s*.62,.018]]);
  if(i%2===0){
   const p=bancadaMob(junta(corpo,"medusa:boia:"+i,[c*.56,1.4,s*.51]));
   p.galho("#a18b66",[[c*.56,1.4,s*.51,.022],[c*.81,1.18,s*.78,.019],[c*.95,1.47,s*.88,.019]],5);
   p.ovo("#b56546",[c*.95,1.48,s*.88],[.126,.24,.126]);aro(p,[c*.95,1.49,s*.88],.127,.027,marfim,Math.PI/2);
  }
 }
}
