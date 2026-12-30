import * as T from "three";
import {criarRigFamiliarPermanente,type PontoFamiliar} from "./rigFamiliarPermanenteWilddraw.ts";
/** Gato da Penumbra: pantera pequena, passos furtivos, cauda curva e olhos de luar. */
export function criarGatoPenumbraWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{osso,elipse,haste,curva,olho,root,add}=r;
 const cabeca=osso("cabeça",[.19,0,.28]),cauda=osso("cauda",[-.24,0,.28]),patas=[] as T.Bone[];
 elipse("silhueta felina",[-.04,0,.25],[.275,.106,.128],"#383546",root,[0,-.08,0],15);
 elipse("ombro do felino",[.15,0,.25],[.133,.115,.14],"#434052");
 elipse("anca de felino",[-.23,0,.255],[.118,.115,.126],"#51465e");
 elipse("peito de penumbra",[.197,0,.219],[.10,.087,.111],"#6c6176");
 elipse("cabeça redonda",[.26,0,.348],[.133,.116,.115],"#4b455b",cabeca,undefined,15);
 elipse("queixo e focinho",[.337,0,.311],[.064,.078,.057],"#81728c",cabeca);
 for(const l of [-1,1]){
  haste("orelha curta",[.214,l*.072,.404],[.211,l*.118,.525],.059,.006,"#3e354b",cabeca,5);
  haste("interior da orelha",[.24,l*.075,.423],[.235,l*.115,.499],.032,.003,"#9b819a",cabeca,5);
  olho([.307,l*.088,.373],l,"#b3a0d9",cabeca,.038);
  elipse("almofada de bigode",[.36,l*.035,.313],[.048,.048,.035],"#8b7c91",cabeca,undefined,9);
  for(let k=0;k<3;k++){const z=.30+k*.012;curva("bigode prateado",[[.369,l*.045,z],[.367,l*.112,z+.001],[.353,l*.137,z+.007]],.0025,.00075,"#c6b9c8",cabeca,6,4);}
  // Marcas curvas de luar, moldadas sobre o lombo, não cristais genéricos.
  for(let k=0;k<4;k++){
   const x=.075-k*.092;
   curva("marca de penumbra",[[x,l*.052,.355],[x-.023,l*.092,.319],[x-.045,l*.105,.276]],.007,.0035,"#927ab0",root,7,4);
  }
 }
 add("nariz felino",new T.OctahedronGeometry(.027).scale(.62,1,.62).translate(.392,0,.333),"#4a344d",cabeca);
 curva("cauda arqueada",[[-.239,0,.28],[-.361,0,.29],[-.47,0,.36],[-.50,.02,.53],[-.46,.075,.63],[-.38,.10,.64]],.045,.018,"#4a4057",cauda,24,9);
 elipse("ponta de cauda",[-.38,.10,.64],[.019,.019,.019],"#4a4057",cauda,undefined,8);
 for(const x of [-.192,.145])for(const l of [-1,1]){
  const b=osso("pata "+x+" "+l,[x,l*.078,.235]);patas.push(b);
  curva("perna flexível",[[x,l*.079,.24],[x-.025*(x<0?1:-1),l*.084,.145],[x+.035,l*.089,.04]],.040,.022,"#403748",b,10,8);
  elipse("pata arredondada",[x+.055,l*.09,.025],[.049,.032,.026],"#61546b",b,undefined,9);
 }
 if(equipada){
  const cord:PontoFamiliar[]=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI*2;cord.push([.195,.095*Math.cos(a),.282+.096*Math.sin(a)]);}
  curva("fita violeta do silvo",cord,.013,.013,"#45314e",root,18,5);
  add("silvo de ônix",new T.CylinderGeometry(.024,.027,.082,8).rotateZ(-.7).translate(.288,.03,.206),"#292d39");
  elipse("ponteira do silvo",[.307,.03,.231],[.027,.028,.018],"#a99a8b",root,undefined,8);
 }
 return r.concluir(({tempo:t,andar,ataque})=>{
  const f=t*(4+andar*7),a=Math.max(0,ataque);
  root.position.z=.012*Math.abs(Math.sin(f))*andar-.026*a;root.rotation.y=-.035*Math.sin(f)*andar+a*.10;
  cabeca.rotation.z=.075*Math.sin(t*1.7)*(1-a);cabeca.rotation.y=.04*Math.cos(t*1.8)-a*.16;cauda.rotation.z=.26*Math.sin(t*2.7)-a*.15;cauda.rotation.y=.10*Math.sin(t*1.55);
  patas.forEach((p,i)=>p.rotation.y=andar*.58*Math.sin(f+(i===0||i===3?0:Math.PI))+(a*.16*(i>1?1:-1)));
 });
}
