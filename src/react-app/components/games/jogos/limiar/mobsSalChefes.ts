import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {camada,cinza,crista,rosa,sal,sombra} from "./mobsSalFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){const j=new Group(),c=new Group();j.name="sal:"+n;j.position.set(...p);c.position.copy(j.position).negate();j.add(c);pai.add(j);return c;}
export function obelisco(g:Group){
 const corpo=junta(g,"obelisco:corpo",[0,1.38,.20]);
 for(const s of [-1,1])for(const [i,z] of [-.46,.45].entries()){
   const x=s*(z>0?.86:.75),perna=junta(corpo,"obelisco:perna:"+s+":"+i,[x+s*.03,1.41,z-.01]),parte=bancadaMob(perna);
   camada(parte,[x+s*.03,1.41,z-.01],[.27,.48,.30],s*.31,z-.32,7);
   const inferior=junta(perna,"obelisco:inferior:"+s+":"+i,[x+s*.10,.91,z-.06]),b=bancadaMob(inferior);
   camada(b,[x+s*.12,.91,z-.06],[.24,.63,.25],-s*.18,z+.23,6);camada(b,[x,.31,z],[.28,.62,.28],s*.10,z,5);
 }
 const arco=junta(corpo,"obelisco:arco",[0,1.38,.20]),a=bancadaMob(arco);
 for(const s of [-1,1]){a.galho(cinza,[[s*.78,1.43,-.46,.21],[s*.91,1.53,-.12,.21],[s*.97,1.43,.31,.22]],9);for(let j=0;j<3;j++)camada(a,[s*(.82+j*.06),1.46,-.42+j*.32],[.23,.29,.22],s*.18,j*.42,6);}
 a.galho(cinza,[[-1.03,1.33,.19,.236],[-.79,1.87,.15,.214],[-.34,2.16,.11,.205],[.30,2.12,.11,.202],[.77,1.86,.16,.221],[1.04,1.31,.23,.23]],11);
 for(let i=0;i<11;i++){const t=i/10*Math.PI;camada(a,[Math.cos(t)*1.02,1.32+Math.sin(t)*.91,.20],[.198,.41,.275],t-Math.PI/2,Math.sin(i),5+i%2);}
 a.ovo(sombra,[0,1.99,.40],[.215,.13,.072]);a.olho(0,2.009,.47,.107,"#ffc093");
 crista(a,[-.53,2.08,.27],1.31);
}
export function senhora(g:Group){
 const corpo=junta(g,"senhora:corpo",[0,1.05,-.20]),m=bancadaMob(corpo);
 m.ovo(sombra,[0,1.05,-.20],[.81,.66,.75]);m.ovo(cinza,[0,1.54,.11],[.65,.57,.58]);
 for(const s of [-1,1])for(const [i,z] of [-.57,.46].entries()){
   const x=s*(z>0?.95:.76),perna=junta(corpo,"senhora:perna:"+s+":"+i,[s*.43,1.16,z]),p=bancadaMob(perna);
   p.galho(sombra,[[s*.43,1.16,z,.27],[x,.84,z-.12,.25]]);
   const can=bancadaMob(junta(perna,"senhora:canela:"+s+":"+i,[x,.84,z-.12]));
   can.galho(sombra,[[x,.86,z-.12,.25],[x+s*.27,.48,z+.09,.218],[x+s*.32,.18,z+.22,.12]],9);
   camada(can,[x+s*.21,.43,z+.190],[.302,.79,.30],s*.23,z,5);camada(can,[x+s*.39,.106,z+.29],[.232,.210,.27],s*.13,z+.52,5);
 }
 for(let i=0;i<13;i++){
   const a=.28+i/12*(Math.PI*1.55),x=Math.cos(a)*.91,z=Math.sin(a)*.71-.26,y=1.84+(i%3)*.16;
   const p=bancadaMob(junta(corpo,"senhora:coroa:"+i,[x,y-.30,z]));
   camada(p,[x,y,z],[.205,.71+(i%4)*.25,.23],.56*x,a,6);
   if(i%2===0)crista(p,[x,2.22+(i%3)*.17,z],.95);
 }
 const rosto=bancadaMob(junta(corpo,"senhora:mascara",[0,1.60,.48]));rosto.ovo(sal,[0,1.71,.619],[.42,.44,.20],-.15);
 rosto.galho(rosa,[[-.32,1.83,.730,.072],[0,1.77,.816,.068],[.32,1.83,.730,.071]],7);
 rosto.galho(sombra,[[.12,2.02,.718,.019],[.043,1.88,.793,.021],[.12,1.73,.814,.023],[-.045,1.56,.792,.017],[-.08,1.39,.751,.010]],6);
 for(const s of [-1,1])for(let i=0;i<3;i++)camada(rosto,[s*(.215+i*.11),1.44-i*.074,.671],[.105,.44,.133],s*(.27+i*.19),i*.38,5);
}
