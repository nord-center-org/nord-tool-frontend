import type {ImpactoFlechaWilddraw} from "../../../../../utils/games/impactoFlechaWilddraw.ts";

export type EventoVfxFlechaWilddraw={impactoFlechaV1?:ImpactoFlechaWilddraw;x:number;y:number;t:number};
export type EmissaoVfxFlechaWilddraw={chave:string;x:number;y:number;forca:number;dx:number;dy:number};
export function chaveVfxFlechaWilddraw(e:EventoVfxFlechaWilddraw){const i=e.impactoFlechaV1;if(!i)return "";return i.inicio+":"+e.x.toFixed(4)+":"+e.y.toFixed(4)+":"+i.dx.toFixed(3)+":"+i.dy.toFixed(3);}
/** O motor continua a única fonte de impactos. O orçamento é visual, não altera
 * o replay nem RNG; cada contato é emitido uma vez, impactos antigos não reaparecem. */
export function criarFilaVfxFlechaWilddraw(){
 const vistos=new Map<string,number>();let ultimoPasso=-1;
 function limpar(){vistos.clear();ultimoPasso=-1;}
 function coletar(eventos:readonly EventoVfxFlechaWilddraw[],passo:number,cota:number):EmissaoVfxFlechaWilddraw[]{
  if(!Number.isSafeInteger(passo)||passo<0)return [];
  if(passo<ultimoPasso)limpar();ultimoPasso=passo;
  for(const [k,p] of vistos)if(passo-p>75)vistos.delete(k);
  const out:EmissaoVfxFlechaWilddraw[]=[];
  for(const e of eventos){
   const i=e.impactoFlechaV1;if(!i?.critico||!Number.isFinite(e.x)||!Number.isFinite(e.y)||!Number.isFinite(e.t)||e.t<0||e.t>.12||!Number.isInteger(i.inicio)||i.inicio<0||i.inicio>passo||passo-i.inicio>9||!Number.isFinite(i.forca)||i.forca<.16||i.forca>1||!Number.isFinite(i.dx)||!Number.isFinite(i.dy)||Math.abs(Math.hypot(i.dx,i.dy)-1)>.015)continue;
   const chave=chaveVfxFlechaWilddraw(e);
   if(vistos.has(chave))continue;
   // Marcar também o que não coube: nenhuma emissão tardia no próximo quadro.
   vistos.set(chave,passo);
   if(out.length<Math.max(0,Math.min(4,cota)))out.push({chave,x:e.x,y:e.y,forca:i.forca,dx:i.dx,dy:i.dy});
  }
  return out;
 }
 return {coletar,limpar};
}
