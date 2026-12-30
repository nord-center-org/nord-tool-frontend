import {poseReacaoFlechaWilddraw} from "../../../../utils/games/impactoFlechaWilddraw.ts";
import {golpeChefeFinalWilddraw} from "../../../../utils/games/chefesFinaisWilddraw.ts";
import {golpeSubchefeWilddraw,areasEspecialSubchefeWilddraw,linhasEspecialSubchefeWilddraw} from "../../../../utils/games/subchefesWilddraw.ts";
import {COR_EL} from "../../../../utils/games/cartasLimiar.ts";
import type {EstadoLimiar,MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {amostrarAtaqueInimigoWilddraw} from "../../../../utils/games/ataquesInimigosWilddraw.ts";
export type AvisoAtaqueMobWilddraw={x:number;y:number;dx:number;dy:number;r:number;op:number;cor:string;tipo:"golpe"|"disparo";fr:number;linhas?:ReturnType<typeof linhasEspecialSubchefeWilddraw>};
export function avisosAtaqueMobWilddraw(e:EstadoLimiar,passo:number):AvisoAtaqueMobWilddraw[]{
 const avisos:AvisoAtaqueMobWilddraw[]=[];let capacidade=168;
 const especialAtivo=(m:MonstroLimiar)=>!!(m.ataqueV1?.especialSubchefeV1||m.ataqueV1?.especialChefeV1||m.chefeFinalV1&&m.chefeFinalV1.transicaoAte>passo);const ordem=e.subchefesV1||e.chefesFinaisV1?[...e.monstros.filter(especialAtivo),...e.monstros.filter(m=>!especialAtivo(m))]:e.monstros;
 for(const m of ordem){if(m.vida<=0||avisos.length>=24)continue;
  if(e.chefesFinaisV1&&m.classe==="chefe"&&m.chefeFinalV1&&m.chefeFinalV1.transicaoAte>passo){
    const fr=1-Math.min(1,(m.chefeFinalV1.transicaoAte-passo)/42),r=1.5+fr*.7;
    const linhas=Array.from({length:24},(_,i)=>({x:m.x+Math.cos(i*Math.PI/12)*r,y:m.y+Math.sin(i*Math.PI/12)*r,tx:m.x+Math.cos((i+1)*Math.PI/12)*r,ty:m.y+Math.sin((i+1)*Math.PI/12)*r}));
    if(linhas.length<=capacidade){capacidade-=linhas.length;avisos.push({x:m.x,y:m.y,dx:1,dy:0,r,op:.85,cor:"#fff0bd",tipo:"golpe",fr,linhas});}continue;
  }
  if(m.frio>passo)continue;const a=amostrarAtaqueInimigoWilddraw(m.ataqueV1,passo);if(!a)continue;
  const chefa=e.chefesFinaisV1&&m.classe==="chefe"?m.ataqueV1?.especialChefeV1:undefined,sub=e.subchefesV1&&m.classe==="subchefe"?m.ataqueV1?.especialSubchefeV1:undefined;const especial=chefa??sub;
  if(especial){
    const g=chefa?golpeChefeFinalWilddraw(e.bioma,chefa.indice):golpeSubchefeWilddraw(e.bioma,sub!.indice),linhas=linhasEspecialSubchefeWilddraw(areasEspecialSubchefeWilddraw(g,especial,a.dx,a.dy));
    if(linhas.length>capacidade)continue;capacidade-=linhas.length;
    avisos.push({x:m.x,y:m.y,dx:a.dx,dy:a.dy,r:g.r,op:a.preparo?.50+.45*a.fr:.90*(1-a.fr),cor:a.preparo?"#ffc078":g.elemento?COR_EL[g.elemento]:"#f4a388",tipo:a.projetil?"disparo":"golpe",fr:a.fr,linhas});continue;
  }
  if(!a.preparo)continue;
  // O rig corporal é o aviso principal. Uma marca curta no chão esclarece a direção sem cobrir a arena.
  const r=m.tipo==="colosso"?1.45:m.classe==="elite"?.85:m.classe==="forte"?.72:.55,cor=a.projetil?"#e8bc7f":"#f4a388";
  const custo=a.projetil?3:7;if(custo>capacidade)continue;capacidade-=custo;
  avisos.push({x:m.x,y:m.y,dx:a.dx,dy:a.dy,r,op:.3+.63*a.fr,cor,tipo:a.projetil?"disparo":"golpe",fr:a.fr});
 }
 return avisos;
}
export function linhasAvisoAtaqueWilddraw(v:AvisoAtaqueMobWilddraw){if(v.linhas)return v.linhas;
 const a=Math.atan2(v.dy,v.dx),linhas:{x:number;y:number;tx:number;ty:number}[]=[];
 if(v.tipo==="disparo"){const r=.8+v.fr*1.05;for(let i=0;i<3;i++){const d=.18+i*r*.29;linhas.push({x:v.x+v.dx*d,y:v.y+v.dy*d,tx:v.x+v.dx*(d+r*.15),ty:v.y+v.dy*(d+r*.15)});}}
 else{const r=v.r*(.65+v.fr*.35);for(let i=0;i<7;i++){const x=a-.72+i*1.44/7,y=a-.72+(i+1)*1.44/7;linhas.push({x:v.x+Math.cos(x)*r,y:v.y+Math.sin(x)*r,tx:v.x+Math.cos(y)*r,ty:v.y+Math.sin(y)*r});}}
 return linhas;
}
export function pintarAvisosMob2dWilddraw(ctx:CanvasRenderingContext2D,avisos:readonly AvisoAtaqueMobWilddraw[],u:number){
 ctx.save();ctx.lineCap="round";for(const v of avisos){ctx.globalAlpha=v.op;ctx.strokeStyle=v.cor;ctx.lineWidth=v.linhas?Math.max(2,.052*u):Math.max(1,.034*u);for(const l of linhasAvisoAtaqueWilddraw(v)){ctx.beginPath();ctx.moveTo(l.x*u,l.y*u);ctx.lineTo(l.tx*u,l.ty*u);ctx.stroke();}}ctx.restore();
}
/** Silhueta do modo sem WebGL reage ao mesmo tempo de preparação e impacto. */
export function corpoMob2dWilddraw(m:MonstroLimiar,passo:number){
 const a=amostrarAtaqueInimigoWilddraw(m.ataqueV1,passo);
 const r=m.tipo==="colosso"?.81:m.tipo==="vigia"?.46:.31,cor=m.tipo==="colosso"?"#e989a5":m.tipo==="vesper"?"#83dfd6":"#b5bc74";
 const compr=a?.preparo?1-.23*a.fr:a?1+.24*Math.sin(Math.PI*a.fr):1;
 const hit=poseReacaoFlechaWilddraw(m.impactoFlechaV1,passo),f=a?Math.atan2(a.dy,a.dx):hit.pulso>.01?Math.atan2(hit.y,hit.x):0;
 return {r,cor,compr:compr*hit.escala,f,ativo:!!a||hit.pulso>.01,preparo:!!a?.preparo};
}
