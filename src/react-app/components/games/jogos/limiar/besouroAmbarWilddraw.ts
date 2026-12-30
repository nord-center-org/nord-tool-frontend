import * as T from "three";
import {criarRigFamiliarPermanente} from "./rigFamiliarPermanenteWilddraw.ts";
/** Besouro de Âmbar: casco contínuo bipartido, seis patas articuladas e escudo de resina. */
export function criarBesouroAmbarWilddraw(equipada=false){
 const r=criarRigFamiliarPermanente(),{osso,elipse,curva,haste,root,add}=r;
 const cabeca=osso("cabeça",[.21,0,.17]),antenas=[] as T.Bone[],patas=[] as T.Bone[],elitros=[] as T.Bone[];
 elipse("abdômen quitinoso",[-.08,0,.17],[.28,.17,.126],"#6c4b2d",root,undefined,14);
 elipse("tórax", [.125,0,.20],[.13,.16,.121],"#a37138",root,undefined,14);
 elipse("cabeça de escaravelho",[.245,0,.165],[.12,.120,.092],"#835d37",cabeca,undefined,12);
 function casco(l:number){
  const pts:number[]=[],idx:number[]=[],n=15,m=13;
  for(let i=0;i<=n;i++){
   const u=i/n,x=.115-.44*u,w=Math.max(.009,.205*Math.sin(Math.PI*(.08+.92*u))**.68),h=.138*Math.sin(Math.PI*(.09+.91*u))**.70;
   for(let j=0;j<=m;j++){const a=j/m*Math.PI/2;pts.push(x,l*(.008+w*Math.sin(a)),.184+h*Math.cos(a));}
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 for(const l of [-1,1]){
  const e=osso("élitro "+l,[.105,l*.025,.224]);elitros.push(e);add("élitro âmbar",casco(l),l===1?"#d39a4d":"#be853d",e);
  for(let k=1;k<=4;k++){
   const ps:[number,number,number][]=[];const a=k/5*Math.PI/2;
   for(let i=0;i<=12;i++){const u=.04+.94*i/12,w=.205*Math.sin(Math.PI*(.08+.92*u))**.68,h=.138*Math.sin(Math.PI*(.09+.91*u))**.70;ps.push([.115-.44*u,l*(.008+w*Math.sin(a)),.184+h*Math.cos(a)+.004]);}
   curva("nervura de resina "+k,ps,.006,.0035,k%2?"#f0c77a":"#9e6938",e,15,5);
  }
  elipse("olho composto",[.278,l*.095,.187],[.047,.029,.048],"#302c26",cabeca,undefined,11);
  elipse("reflexo facetado",[.292,l*.115,.202],[.013,.009,.015],"#d2ba79",cabeca,undefined,8);
  const a=osso("antena "+l,[.29,l*.075,.21],cabeca);a.position.sub(cabeca.position);antenas.push(a);
  curva("antena articulada",[[.292,l*.076,.207],[.36,l*.095,.263],[.42,l*.14,.28]],.014,.008,"#705139",a,10,6);
  elipse("ponta sensorial",[.423,l*.145,.28],[.023,.018,.017],"#bb945f",a,undefined,8);
  curva("mandíbula",[[.32,l*.055,.146],[.36,l*.077,.136],[.38,l*.030,.128]],.022,.008,"#62452c",cabeca,8,6);
  for(let i=0;i<3;i++){const x=.12-i*.14,b=osso("perna "+l+" "+i,[x,l*.087,.16]);patas.push(b);
   haste("fêmur de inseto",[x,l*.083,.16],[x-.045,l*.20,.10],.027,.022,"#886139",b,7);
   curva("tíbia articulada",[[x-.045,l*.20,.10],[x+.01,l*.251,.034],[x+.055,l*.265,.024]],.019,.009,"#62452f",b,10,6);
   elipse("tarso",[x+.06,l*.264,.022],[.028,.015,.014],"#53412c",b,undefined,7);
  }
 }
 if(equipada){
  const gs=[[-.05,0,.322],[-.15,0,.329],[.035,0,.308]] as const;
  for(const [i,p] of gs.entries()){const g=new T.OctahedronGeometry(.06-i*.008).scale(.90,.65,.45).translate(p[0],p[1],p[2]);add("núcleo de carapaça resinada",g,i%2?"#e7ba64":"#be8d52");}
  curva("aro da carapaça",[[-.30,0,.21],[-.20,-.145,.26],[.06,-.12,.26],[.12,0,.32],[.06,.12,.26],[-.20,.145,.26],[-.30,0,.21]],.016,.016,"#b28d52",root,24,6);
 }
 return r.concluir(({tempo:t,andar,ataque})=>{
  const f=t*(5+andar*6);root.position.z=.012*Math.abs(Math.sin(f))*andar;root.rotation.y=.035*Math.sin(f)*andar-ataque*.06;
  patas.forEach((b,i)=>{b.rotation.y=andar*.38*Math.sin(f+(i%2===0?0:Math.PI));b.rotation.z=andar*.16*Math.cos(f+i*.8);});
  antenas.forEach((b,i)=>{b.rotation.z=(i===0?-1:1)*(.12*Math.sin(t*4+i)+ataque*.18);b.rotation.y=.08*Math.cos(t*4);});
  elitros.forEach((b,i)=>b.rotation.x=(i===0?-1:1)*ataque*.105);cabeca.rotation.y=-ataque*.12;
 });
}
