import * as T from "three";
import {criarRigFamiliarPermanente,type PontoFamiliar} from "./rigFamiliarPermanenteWilddraw.ts";
/** Coruja da Geada: discos faciais de neve, plumagem em leques e asa com dobradiça viva. */
export function criarCorujaGeadaWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{elipse,osso,folha,haste,curva,root,add}=r;
 const cabeca=osso("cabeça",[.10,0,.52]),cauda=osso("cauda",[-.20,0,.335]);
 const asas=[] as T.Bone[];
 elipse("corpo aerodinâmico",[-.05,0,.40],[.23,.166,.22],"#718b9b");
 elipse("peito marmorizado",[.105,0,.375],[.145,.148,.194],"#cedbd9");
 for(let k=0;k<4;k++)for(let s=-2;s<=2;s++){
  const z=.257+k*.067, y=s*.044;
  elipse("mancha de penugem",[.220-Math.abs(y)*.40,y,z],[.028,.014,.023],k%2?"#b4c8cd":"#e6e6db",root,undefined,7);
 }
 elipse("cabeça redonda",[.075,0,.595],[.175,.177,.155],"#8da6b4",cabeca);
 for(const l of [-1,1]){
  elipse("disco facial",[.195,l*.075,.595],[.065,.090,.100],"#e6eee6",cabeca,[0,.08,l*.13],14);
  elipse("círculo orbital",[.247,l*.070,.609],[.018,.061,.061],"#536c7b",cabeca,undefined,12);
  elipse("íris glaciar",[.260,l*.070,.611],[.013,.049,.049],"#aad6e9",cabeca,undefined,12);
  elipse("pupila olhos",[.272,l*.070,.612],[.008,.026,.030],"#223544",cabeca,undefined,10);
  elipse("reflexo olhos",[.280,l*.058,.628],[.005,.011,.010],"#fff4d8",cabeca,undefined,7);
  haste("penacho de gelo",[.055,l*.115,.674],[.02,l*.153,.777],.043,.002,"#98b8c6",cabeca,6);
  const b=osso("asa "+l,[-.03,l*.133,.42]);asas.push(b);
  // Coberteiras em relevo e sete rémiges sobre a mesma estrutura. Nunca placas soltas.
  elipse("ombro da asa",[-.055,l*.21,.435],[.175,.134,.057],"#809cac",b,[0,.08,l*.06]);
  for(let i=0;i<7;i++){
   const a:PontoFamiliar=[.082-i*.042,l*(.18+i*.037),.43];
   const f:PontoFamiliar=[-.10-i*.033,l*(.43+i*.043),.407-i*.006];
   folha("rémige "+i,a,f,.040-i*.0015,i%2?"#b4d4df":"#91b9cd",b,.035);
   curva("ráquis", [a,[(a[0]+f[0])/2,(a[1]+f[1])/2,.452],f],.005,.0015,"#d8e9ec",b,7,4);
  }
  for(let i=0;i<4;i++)folha("coberteira primária", [.09-i*.062,l*.17,.462],[-.03-i*.06,l*(.28+i*.032),.45],.032,"#738b9c",b,.014);
  const perna=osso("garra "+l,[-.02,l*.078,.245]);
  haste("perna de ave",[-.04,l*.075,.27],[.015,l*.079,.178],.029,.018,"#a5a18e",perna,6);
  for(let k=-1;k<=1;k++)curva("dedo curvo",[[.015,l*.079+k*.013,.18],[.06,l*.079+k*.018,.165],[.075,l*.079+k*.018,.148]],.011,.005,"#66594b",perna,5,5);
 }
 const bico=new T.ConeGeometry(.035,.086,7);bico.rotateZ(-Math.PI/2);bico.translate(.296,0,.57);add("bico marfim",bico,"#b99554",cabeca);
 for(let i=-2;i<=2;i++)folha("pena de cauda",[-.20,i*.035,.33],[-.42,i*.052,.28],.045,i%2?"#67869c":"#acc9d7",cauda,.025);
 if(equipada){const c=new T.OctahedronGeometry(.055);c.scale(.65,1,1.2);c.translate(.259,0,.42);add("fecho de cristal",c,"#91d4ed");curva("tira de plumagem",[[.12,-.13,.42],[.217,-.05,.40],[.26,0,.405],[.217,.05,.40],[.12,.13,.42]],.012,.012,"#c4b791",root,10,5);}
 return r.concluir(({tempo:t,andar,ataque})=>{
  const f=t*(6+andar*4),a=Math.max(0,ataque),queda=.07*Math.sin(f);
  root.position.z=.035*Math.sin(t*3.4)+queda*.45+a*.035;root.rotation.y=.025*Math.sin(t*2.7)-a*.15;
  asas.forEach((b,i)=>{const l=i===0?-1:1;b.rotation.x=l*(.24+.55*Math.sin(f)*(1-a*.45));b.rotation.z=l*(-.16+.10*Math.sin(f+.6)-a*.18);});
  cabeca.rotation.z=.25*Math.sin(t*1.05)*(1-a);cabeca.rotation.y=-.16*a+.025*Math.cos(t*2);cauda.rotation.y=.10*Math.cos(f+.5)+a*.15;
 });
}
