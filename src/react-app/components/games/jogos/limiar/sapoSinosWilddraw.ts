import * as T from "three";
import {criarRigFamiliarPermanente} from "./rigFamiliarPermanenteWilddraw.ts";
/** Sapo dos sinos: anfíbio atarracado, membranas reais, saltos com apoio e saco vocal. */
export function criarSapoSinosWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{osso,elipse,curva,folha,root,add}=r;
 const cabeca=osso("cabeça",[.14,0,.24]),saco=osso("saco vocal",[.20,0,.15]),patas=[] as T.Bone[];
 elipse("corpo sapo",[-.06,0,.23],[.25,.218,.16],"#68884c",root,undefined,16);
 elipse("barriga clara",[.025,0,.148],[.208,.165,.106],"#b9b77b",root,undefined,14);
 elipse("cabeça larga",[.15,0,.266],[.20,.222,.125],"#7b9c5b",cabeca,undefined,16);
 elipse("mandíbula",[.227,0,.188],[.145,.197,.056],"#c0c386",cabeca,undefined,14);
 elipse("saco de canto",[.22,0,.124],[.112,.120,.085],"#c8bd74",saco,undefined,14);
 curva("linha da boca",[[.26,-.164,.203],[.345,-.080,.205],[.36,0,.206],[.345,.080,.205],[.26,.164,.203]],.0055,.0055,"#475638",cabeca,14,5);
 for(const l of [-1,1]){
  elipse("olho saliente",[.155,l*.132,.365],[.082,.085,.081],"#60814b",cabeca,undefined,13);
  elipse("íris dourada",[.219,l*.149,.379],[.047,.061,.052],"#d3c57b",cabeca,undefined,12);
  elipse("pupila horizontal",[.255,l*.158,.380],[.014,.037,.021],"#28332b",cabeca,undefined,10);
  elipse("reflexo da pupila",[.267,l*.150,.393],[.009,.016,.010],"#f6e6b4",cabeca,undefined,7);
  elipse("narina",[.328,l*.066,.275],[.014,.019,.009],"#425e36",cabeca,undefined,7);
  const traseira=osso("perna traseira "+l,[-.18,l*.145,.19]);patas.push(traseira);
  elipse("coxa recolhida",[-.15,l*.218,.143],[.15,.099,.112],"#6a8146",traseira,[0,-.32,l*.25],14);
  curva("canela saltadora",[[-.24,l*.229,.115],[-.31,l*.247,.065],[-.185,l*.260,.026]],.055,.023,"#839653",traseira,11,8);
  for(let k=-1;k<=1;k++){const y=l*.260+k*.041;curva("dedo de pé", [[-.185,l*.26,.029],[-.11,y,.019],[-.063,y+.012*l,.019]],.014,.006,"#7e9051",traseira,8,5);if(k<1)folha("membrana do pé",[-.17,l*.26,.028],[-.071,y+.020,.020],.027,"#b0a66a",traseira,.003);}
  const dianteira=osso("braço dianteiro "+l,[.155,l*.135,.18]);patas.push(dianteira);
  curva("braço de apoio",[[.15,l*.14,.20],[.20,l*.17,.11],[.25,l*.198,.025]],.047,.020,"#71924f",dianteira,10,8);
  for(let k=-1;k<=1;k++)curva("dedo de mão",[[.25,l*.198,.025],[.29,l*.198+k*.023,.018],[.323,l*.198+k*.027,.014]],.011,.006,"#a6ad65",dianteira,6,5);
 }
 for(let i=0;i<8;i++){const x=-.19+(i%4)*.095,y=(i<4?-1:1)*(.072+.018*(i%2));elipse("manchas do brejo",[x,y,.356-Math.abs(x)*.19],[.027,.036,.012],i%3?"#4f7447":"#c4b975",root,undefined,8);}
 if(equipada){curva("cordão de couro",[[.03,-.138,.27],[.16,-.184,.205],[.26,0,.167],[.16,.184,.205],[.03,.138,.27]],.013,.013,"#765f42",root,12,5);
  const bell=new T.CylinderGeometry(.025,.046,.064,12);bell.translate(.337,0,.143);add("badalo curativo",bell,"#c1a35e",root);const aro=new T.TorusGeometry(.042,.006,5,12).translate(.337,0,.111);add("borda bronze",aro,"#e7c78b");elipse("lingueta do sino",[.337,0,.097],[.012,.012,.016],"#6c6d4c",root,undefined,8);
 }
 return r.concluir(({tempo:t,andar,ataque})=>{
  const ciclo=(t*2.2)%1,salto=Math.sin(Math.PI*ciclo)**2*andar;
  root.position.z=.11*salto;root.scale.set(1+.04*salto,1-.035*salto,1-.06*(1-salto)*andar);
  cabeca.rotation.y=-.09*salto-.08*ataque;cabeca.rotation.z=.045*Math.sin(t*1.6)*(1-andar);
  saco.scale.set(1+.24*ataque,1+.35*ataque,1+.32*ataque);patas.forEach((p,i)=>{p.rotation.y=i%2===0?.7*salto-.18*andar:-.44*salto;});
 });
}
