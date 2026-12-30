import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import {aro,casco,coral,cracas,ferro,lodo,madeira,marfim,tabua,verdete} from "./mobsCostaMateriais.ts";
function junta(pai:T.Group,n:string,p:[number,number,number]){const j=new T.Group(),g=new T.Group();j.name="costa:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;}
export function siri(raiz:T.Group){
  const corpo=junta(raiz,"siri:corpo",[0,.43,0]),m=bancadaMob(corpo);
  m.ovo(lodo,[0,.43,0],[.57,.29,.49]);casco(m,.69,-.03,.57,.95,6);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const z=.22-j*.31, p=junta(corpo,"siri:perna:"+s+":"+j,[s*.34,.46,z]);
      bancadaMob(p).galho(coral,[[s*.34,.46,z,.12],[s*(.65+j*.08),.32,z-.11,.105],[s*(.85+j*.08),.085,z+.13,.035],[s*(.90+j*.08),.02,z+.19,.015]],7);
    }
    const p=junta(corpo,"siri:braco:"+s,[s*.38,.41,.29]),b=bancadaMob(p);
    b.galho(coral,[[s*.38,.41,.29,.12],[s*.65,.46,.63,.125],[s*.60,.62,.81,.18]]);
    for(const j of [-1,1])bancadaMob(junta(p,"siri:pinca:"+s+":"+j,[s*.60,.60,.81])).galho(marfim,[[s*.60,.60,.81,.13],[s*.60+j*.11,.68,.98,.09],[s*.60+j*.063,.69,1.09,.024]]);
    const o=bancadaMob(junta(corpo,"siri:olho:"+s,[s*.19,.54,.36]));
    o.galho(verdete,[[s*.19,.54,.36,.047],[s*.26,.73,.57,.035]]);o.olho(s*.26,.74,.59,.058);
  }
  cracas(m,[.18,.59,.44]);
}

export function lesma(raiz:T.Group){
  const corpo=junta(raiz,"lesma:corpo",[0,0,0]),m=bancadaMob(corpo);
  m.ovo("#262e32",[0,.18,-.27],[.46,.18,1.03]);m.ovo("#405553",[0,.34,.30],[.36,.33,.77]);
  const cabeca=junta(corpo,"lesma:cabeca",[0,.31,.30]),b=bancadaMob(cabeca);
  b.ovo("#18252a",[0,.44,.67],[.30,.32,.33],-.34);
  for(const s of [-1,1]){
    const o=bancadaMob(junta(cabeca,"lesma:antena:"+s,[s*.14,.55,.77]));
    o.galho(lodo,[[s*.14,.55,.77,.079],[s*.22,.79,.88,.047],[s*.25,.99,1.03,.033]]);
    o.olho(s*.25,1,1.04,.071,"#b5daa1");
    for(let i=0;i<6;i++)bancadaMob(junta(corpo,"lesma:guelra:"+s+":"+i,[s*.30,.31,.28-i*.18])).folha(coral,[s*.30,.31,.28-i*.18],[s*.55,.56,.18-i*.18],[s*.51,.61,.05-i*.18],.10,"#693d46");
  }
  for(let i=0;i<7;i++)m.ovo("#507072",[.20*Math.sin(i*4.1),.36+.16*Math.cos(i*.2),.48-i*.16],[.061,.035,.10]);
}
export function garca(raiz:T.Group){
  const corpo=junta(raiz,"garca:corpo",[0,1.12,-.21]),m=bancadaMob(corpo);
  m.ovo("#667881",[0,1.12,-.21],[.34,.29,.58],-.21);
  const pescoco=junta(corpo,"garca:pescoco",[0,1.15,.11]),p=bancadaMob(pescoco);
  p.galho("#7b9699",[[0,1.15,.11,.21],[0,1.48,.33,.15],[0,1.66,.28,.115],[0,1.82,.47,.12]],10);
  const cabeca=bancadaMob(junta(pescoco,"garca:cabeca",[0,1.82,.47]));
  cabeca.ovo("#bec8ba",[0,1.84,.48],[.136,.121,.20]);
  cabeca.galho(madeira[2],[[0,1.82,.57,.105],[0,1.75,.82,.069],[0,1.55,1.18,.013]],6);
  aro(cabeca,[0,1.69,.48],.107,.016,ferro,Math.PI/2);
  for(const s of [-1,1]){
    cabeca.olho(s*.09,1.86,.61,.032);
    const z=s*.24,coxa=junta(corpo,"garca:coxa:"+s,[s*.14,1.02,-.16]),c=bancadaMob(coxa);
    c.galho(ferro,[[s*.14,1.02,-.16,.059],[s*.21,.55,z-.06,.043]]);
    const canela=junta(coxa,"garca:canela:"+s,[s*.21,.55,z-.06]),a=bancadaMob(canela);
    a.ovo(ferro,[s*.21,.55,z-.06],[.048,.05,.048]);
    a.galho(ferro,[[s*.21,.55,z-.06,.042],[s*.26,.10,z,.028]]);
    const pe=bancadaMob(junta(canela,"garca:pe:"+s,[s*.26,.10,z]));
    for(const dedo of [-1,0,1])pe.galho(ferro,[[s*.26,.10,z,.035],[s*.26+dedo*.12,.035,z+.22,.018],[s*.26+dedo*.17,.023,z+.28,.009]]);
    const asa=bancadaMob(junta(corpo,"garca:asa:"+s,[s*.23,1.25,.17]));
    for(let i=0;i<7;i++)asa.folha(i%2?"#8aa0a0":"#40555e",[s*.23,1.25,.17-i*.045],[s*(.56+i*.018),1.16-i*.047,-.15],[s*(.80-i*.035),.97-i*.052,-.68+i*.062],.10,"#475963");
    tabua(asa,[s*.127,1.08,-.51],[.14,.039,.72],.24,0,s*.32,2);
  }
}
