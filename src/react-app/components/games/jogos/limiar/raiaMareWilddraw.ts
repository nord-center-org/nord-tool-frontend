import * as T from "three";
import {criarRigFamiliarPermanente} from "./rigFamiliarPermanenteWilddraw.ts";
/** Raia da Maré: membranas volumétricas contínuas, natação aérea e cauda articulada. */
export function criarRaiaMareWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{osso,elipse,curva,root,add}=r;
 const asas=[] as T.Bone[],cauda=osso("cauda",[-.264,0,.28]);
 elipse("disco central da raia",[-.03,0,.31],[.31,.215,.105],"#548c97",root,[0,-.08,0],16);
 elipse("ventre de maré",[.015,0,.27],[.267,.182,.068],"#c4d6c4",root,undefined,15);
 function wing(l:number){
  const pos:number[]=[],idx:number[]=[],n=14,m=18;
  // Seções fechadas em torno da corda, afinando até a ponta e com borda de fuga curva.
  for(let i=0;i<=n;i++){
   const u=i/n,y=l*(.105+.61*u),xFrente=.24-.36*u*u,xTras=-.29+.24*u-.095*Math.sin(Math.PI*u);
   const meio=(xFrente+xTras)/2,rx=Math.max(.009,(xFrente-xTras)/2),rz=.070*(1-u)**.85+.003,z=.31+.105*u*u;
   for(let k=0;k<m;k++){const a=k/m*Math.PI*2;pos.push(meio+rx*Math.cos(a),y,z+rz*Math.sin(a));}
  }
  for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m,c=a+m,d=b+m;idx.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 for(const l of [-1,1]){
  const b=osso("nadadeira "+l,[-.025,l*.116,.31]);asas.push(b);
  add("nadadeira costal",wing(l),l===1?"#548e99":"#518996",b);
  // Três riscos curvados e manchas claras acompanham o perfil da membrana.
  for(let k=0;k<3;k++){
   const u=.19+k*.20,y=l*(.105+.61*u),z=.31+.105*u*u+.07*(1-u)**.85;
   curva("veio claro da água",[[.05,y-.035*l,z],[.012,y,z+.002],[-.055,y+.034*l,z]],.008,.003,"#8cc7c2",b,7,4);
  }
  for(let k=0;k<4;k++){
   const u=.13+k*.17,y=l*(.105+.61*u),z=.31+.105*u*u+.07*(1-u)**.85;
   elipse("pinta nacarada",[-.06+.018*Math.sin(k*2),y,z],[.020,.022,.007],"#bedacb",b,undefined,8);
  }
  curva("lóbulo cefálico",[[.18,l*.104,.31],[.30,l*.115,.32],[.38,l*.14,.36]],.037,.024,"#5f9c9e",root,12,8);
  elipse("ponta do lóbulo",[.38,l*.14,.36],[.023,.024,.024],"#5f9c9e",root,undefined,8);
  elipse("olho lateral",[.215,l*.139,.348],[.043,.036,.035],"#375b61",root,undefined,10);
  elipse("íris", [.224,l*.163,.354],[.023,.018,.023],"#efcb87",root,undefined,9);
  elipse("pupila", [.232,l*.174,.356],[.012,.008,.013],"#1a333a",root,undefined,8);
  for(let k=0;k<4;k++)curva("fenda branquial",[[.035-k*.052,l*.075,.232],[.010-k*.052,l*.125,.24]],.006,.004,"#6f978f",root,5,4);
 }
 curva("boca de raia",[[.28,-.083,.28],[.304,0,.269],[.28,.083,.28]],.006,.006,"#45686d",root,8,5);
 curva("cauda fina",[[-.265,0,.31],[-.40,0,.30],[-.59,0,.32],[-.79,.04,.36],[-.92,.06,.38]],.036,.008,"#3b747f",cauda,25,7);
 elipse("ponta da cauda",[-.92,.06,.38],[.009,.009,.009],"#3b747f",cauda,undefined,6);
 if(equipada){
  const pts:[number,number,number][]=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI*2;pts.push([-.015,.183*Math.cos(a),.303+.108*Math.sin(a)]);}
  curva("arnês de coral",pts,.016,.016,"#bc7b61",root,20,6);
  elipse("sela de nácar",[-.015,0,.411],[.080,.066,.018],"#cbd7c5",root,undefined,12);
  for(const l of [-1,1]){curva("ramo de coral",[[-.02,l*.028,.425],[-.061,l*.068,.463],[-.032,l*.094,.478]],.017,.006,"#d59a7a",root,8,6);curva("bifurcação coral",[[-.052,l*.06,.451],[-.086,l*.065,.481]],.012,.004,"#dbab86",root,5,5);}
 }
 return r.concluir(({tempo:t,andar,ataque})=>{
  const f=t*(3.2+andar*3);root.position.z=.065*Math.sin(t*2.5)+ataque*.045;root.rotation.y=.08*Math.sin(f)-ataque*.16;
  asas.forEach((b,i)=>{const l=i===0?-1:1;b.rotation.x=l*(.06+.39*Math.sin(f+i*.13)+ataque*.19);b.rotation.z=l*.08*Math.cos(f);});
  cauda.rotation.z=.22*Math.sin(f-.8);cauda.rotation.y=.12*Math.sin(f-1.1);
 });
}
