import { BIOMAS_BESTIARIO,FICHAS_BESTIARIO,type BiomaBestiario } from "./catalogosBestiario.ts";
import { CARTAS_LIMIAR } from "../../../../utils/games/cartasLimiar.ts";
import type { EstadoLimiar } from "../../../../utils/games/limiar.ts";
import { fichaDaPartida } from "./identidadeMobWilddraw.ts";
export type DescobertasWilddraw={biomas:readonly string[];mobs:readonly string[];poderes:readonly string[]};
type Tipo=keyof DescobertasWilddraw;
type Consulta=Pick<Storage,"getItem">;
type Escrita=Consulta&Pick<Storage,"setItem">;
const BIOMAS=BIOMAS_BESTIARIO.map(b=>b.id),MOBS=BIOMAS.flatMap(b=>FICHAS_BESTIARIO[b].map(f=>b+":"+f.id)),PODERES=CARTAS_LIMIAR.map(c=>c.id);
const catalogo:Record<Tipo,readonly string[]>={biomas:BIOMAS,mobs:MOBS,poderes:PODERES};
const validos:Record<Tipo,ReadonlySet<string>>={biomas:new Set(BIOMAS),mobs:new Set(MOBS),poderes:new Set(PODERES)};
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const vazio=():DescobertasWilddraw=>({biomas:[],mobs:[],poderes:[]});
export const chaveDescobertaWilddraw=(id:number,tipo:Tipo,valor:string)=>"nord:wilddraw:descoberta:v1:"+id+":"+tipo+":"+valor;
/** Chaves individuais evitam sobrescrever descobertas de outra aba da própria conta. */
export function lerDescobertasWilddraw(idUsuario?:number,storage?:Consulta):DescobertasWilddraw{
  if(!contaValida(idUsuario))return vazio();
  try{
    const loja=storage??globalThis.localStorage;if(!loja)return vazio();
    const ler=(t:Tipo)=>catalogo[t].filter(v=>loja.getItem(chaveDescobertaWilddraw(idUsuario,t,v))==="1");
    return{biomas:ler("biomas"),mobs:ler("mobs"),poderes:ler("poderes")};
  }catch{return vazio();}
}
/** Fonte de verdade: quadro da própria vaga realmente exibido em uma partida.
 * O visualizador de coleção não cria registrador nem passa quadro de partida. */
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