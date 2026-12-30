import type {EstadoLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import type {BiomaBestiario} from "./catalogosBestiario.ts";
import {fichaDaPartida} from "./identidadeMobWilddraw.ts";
import {lerDescobertasWilddraw,chaveDescobertaWilddraw,contaValida,validos,type Tipo,type Escrita} from "./leituraDescobertasWilddraw.ts";
export {lerDescobertasWilddraw,chaveDescobertaWilddraw,type DescobertasWilddraw} from "./leituraDescobertasWilddraw.ts";
export function criarRegistradorDescobertasWilddraw(idUsuario?:number,storage?:Escrita){
  const antes=lerDescobertasWilddraw(idUsuario,storage);
  const conhecidos:Record<Tipo,Set<string>>={biomas:new Set(antes.biomas),mobs:new Set(antes.mobs),poderes:new Set(antes.poderes)};
  let bloqueado=!contaValida(idUsuario);
  function marcar(t:Tipo,v:string){
    if(bloqueado||!contaValida(idUsuario)||!validos[t].has(v)||conhecidos[t].has(v))return;
    try{
      const loja=storage??globalThis.localStorage;if(!loja){bloqueado=true;return;}
      loja.setItem(chaveDescobertaWilddraw(idUsuario,t,v),"1");conhecidos[t].add(v);
    }catch{bloqueado=true;}
  }
  function observar(e:EstadoLimiar,vaga:number,visiveis:ReadonlySet<number>,partidaReal:boolean){
    if(bloqueado||!partidaReal||!(e.fase==="batalha"||e.fase==="ofertas")||!validos.biomas.has(e.bioma))return;
    const eu=e.jogadores[vaga];if(!eu||eu.id!==vaga||eu.bot)return;
    marcar("biomas",e.bioma);
    for(const c of Array.isArray(eu.cartas)?eu.cartas:[])marcar("poderes",c);
    for(const m of e.monstros){
      if(m.vida<=0||!visiveis.has(m.id)||!Number.isSafeInteger(m.id)||!["muda","vesper","vigia","colosso"].includes(m.tipo))continue;
      const ficha=fichaDaPartida(e.bioma as BiomaBestiario,m.tipo,m.id,m.classe,m.variante);
      if(ficha)marcar("mobs",e.bioma+":"+ficha.id);
    }
  }
  return{observar};
}
