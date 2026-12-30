import {PERFIS_METEORO_WILDDRAW,tipoMeteoroWilddraw} from "../meteorosWilddraw.ts";
export type EventoVfxMeteoroWilddraw={x:number;y:number;r:number;t:number;visual?:number;efeitoVisual?:number};
export type EmissaoVfxMeteoroWilddraw={evento:EventoVfxMeteoroWilddraw;x:number;y:number;r:number};
/** Os efeitos de cena são objetos estáveis enquanto a animação vive. O WeakSet
 * nunca retém o evento removido e impede reemitir no mesmo pouso. Nesta primeira
 * etapa só o Fragmento Cadente usa a nova arte. Nenhum efeito causa dano. */
export function criarFilaVfxMeteoroWilddraw(){
 let vistos=new WeakSet<EventoVfxMeteoroWilddraw>();
 return {
  limpar(){vistos=new WeakSet();},
  coletar(eventos:readonly EventoVfxMeteoroWilddraw[],cota:number):EmissaoVfxMeteoroWilddraw[]{
   const out:EmissaoVfxMeteoroWilddraw[]=[],voo=PERFIS_METEORO_WILDDRAW.cadente.voo;
   for(const e of eventos){
    if(tipoMeteoroWilddraw(e.visual,e.efeitoVisual)!=="cadente"||![e.x,e.y,e.r,e.t].every(Number.isFinite)||e.r<.3||e.r>10||e.t<voo||vistos.has(e))continue;
    vistos.add(e);
    if(e.t>voo+.12||out.length>=Math.max(0,Math.min(1,cota)))continue;
    out.push({evento:e,x:e.x,y:e.y,r:e.r});
   }
   return out;
  },
 };
}
