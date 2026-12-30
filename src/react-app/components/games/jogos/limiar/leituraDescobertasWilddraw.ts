import { BIOMAS_BESTIARIO,FICHAS_BESTIARIO } from "./catalogosBestiario.ts";
import { CARTAS_LIMIAR } from "../../../../utils/games/cartasLimiar.ts";
export type DescobertasWilddraw={biomas:readonly string[];mobs:readonly string[];poderes:readonly string[]};
export type Tipo=keyof DescobertasWilddraw;
export type Consulta=Pick<Storage,"getItem">;
export type Escrita=Consulta&Pick<Storage,"setItem">;
const BIOMAS=BIOMAS_BESTIARIO.map(b=>b.id),MOBS=BIOMAS.flatMap(b=>FICHAS_BESTIARIO[b].map(f=>b+":"+f.id)),PODERES=CARTAS_LIMIAR.map(c=>c.id);
const catalogo:Record<Tipo,readonly string[]>={biomas:BIOMAS,mobs:MOBS,poderes:PODERES};
export const validos:Record<Tipo,ReadonlySet<string>>={biomas:new Set(BIOMAS),mobs:new Set(MOBS),poderes:new Set(PODERES)};
export const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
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
