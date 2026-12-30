import * as T from "three";
import {criarRigFamiliarPermanente,arnêsFamiliarPermanente} from "./rigFamiliarPermanenteWilddraw.ts";
/** Raposa baixa e ágil, pelagem de terra/ musgo vivo e cauda espessa. */
export function criarRaposaMusgoWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{osso,elipse,haste,curva,folha,olho,root}=r;
 const cabeca=osso("cabeça",[.22,0,.30]),cauda=osso("cauda",[-.26,0,.25]);
 const pernas=[] as T.Bone[];
 elipse("corpo alongado",[-.04,0,.22],[.30,.14,.15],"#885837");
 elipse("lombo coberto de musgo",[-.06,0,.30],[.26,.135,.093],"#64794a");
 elipse("peito felpudo",[.17,0,.23],[.12,.118,.15],"#d4c2a0");
 elipse("anca robusta",[-.20,0,.215],[.15,.132,.130],"#935d38");
 for(let i=0;i<9;i++){const x=-.25+i*.052;for(const l of [-1,1])folha("tufo de folhas", [x,l*.06,.344],[x-.055,l*.105,.362],.019,i%3===0?"#94a360":"#6d864c",root,.014);}
 elipse("pescoço",[.19,0,.29],[.115,.104,.11],"#a77447",cabeca);
 elipse("crânio raposa",[.28,0,.344],[.142,.117,.111],"#b27c4a",cabeca);
 elipse("focinho afilado",[.405,0,.308],[.103,.075,.067],"#cfb18a",cabeca);
 elipse("nariz", [.497,0,.321],[.027,.032,.023],"#342e28",cabeca,undefined,10);
 for(const l of [-1,1]){
  elipse("bochecha de pelo", [.33,l*.086,.281],[.077,.042,.063],"#ddd0ad",cabeca);
  haste("orelha triangular", [.23,l*.075,.388],[.235,l*.115,.554],.057,.008,"#885936",cabeca,5);
  haste("interior da orelha", [.259,l*.082,.409],[.256,l*.111,.525],.035,.003,"#cfae93",cabeca,5);
  olho([.345,l*.091,.363],l,"#dbb765",cabeca,.034);
  for(let k=0;k<3;k++){const z=.291+k*.011;curva("bigode",[ [.438,l*.061,z],[.424,l*.116,z+.006],[.412,l*.14,z+.008] ],.0028,.0009,"#76614c",cabeca,5,4);}
 }
 // Cauda distinta, sustentada e articulada; camadas de volume imitam pelo sem blocos.
 curva("raiz da cauda",[[-.24,0,.24],[-.36,0,.27],[-.49,0,.32]],.078,.092,"#986444",cauda,10,9);
 elipse("cauda volumosa",[-.475,0,.315],[.24,.116,.115],"#aa7951",cauda,[0,.20,0],14);
 elipse("ponta clara da cauda",[-.665,0,.344],[.10,.072,.074],"#d8c7a6",cauda,[0,.24,0]);
 for(const l of [-1,1])for(let k=0;k<4;k++)folha("pelo da cauda",[-.39-k*.075,l*.07,.37],[-.49-k*.074,l*.12,.385],.025,k<3?"#c19566":"#e5d9bc",cauda,.014);
 for(const x of [-.20,.19])for(const l of [-1,1]){
  const b=osso("pata "+x+" "+l,[x,l*.094,.20]);pernas.push(b);
  elipse("coxa", [x,l*.101,.166],[x>0?.052:.071,.048,.097],"#815637",b);
  haste("perna", [x,l*.10,.13],[x+.025,l*.104,.040],.034,.022,"#6b4e37",b);
  elipse("pata", [x+.047,l*.106,.027],[.046,.031,.026],"#544535",b,undefined,9);
 }
 if(equipada){arnêsFamiliarPermanente(r,[.205,0,.262],.097,.10,"#405b42","#b8ac79");for(const l of [-1,1]){folha("folha da coleira",[.18,0,.361],[.135,l*.067,.381],.026,"#9ec56f");}}
 return r.concluir(({tempo:t,andar,ataque})=>{
  const f=t*(5+andar*5),a=Math.max(0,ataque);
  root.position.z=Math.abs(Math.sin(f))*andar*.018;root.rotation.y=-a*.09;
  cabeca.rotation.y=.035*Math.sin(t*2)-a*.17;cabeca.rotation.z=.045*Math.sin(t*1.8)*(1-andar);
  cauda.rotation.z=.30*Math.sin(t*(2+andar*3))+.16*a;cauda.rotation.y=.09*Math.sin(t*2.1);
  pernas.forEach((p,i)=>{p.rotation.y=andar*.58*Math.sin(f+(i===0||i===3?0:Math.PI));});
 });
}
