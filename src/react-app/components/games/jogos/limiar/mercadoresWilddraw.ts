import {lerDescobertasWilddraw} from "./leituraDescobertasWilddraw.ts";
import {lerCampanhaWilddraw,listarCapitulosWilddraw} from "./campanhaWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {TODAS_OFERTAS_LOJA_WILDDRAW} from "./catalogoLojaWilddraw.ts";
export const MARCAS_REPUTACAO_MERCADOR=3;
type Leitura=Pick<Storage,"getItem"|"setItem">;
export type AcessoMercadorWilddraw={bioma:string;nome:string;descoberto:boolean;capitulos:number;marcas:number;liberado:boolean;motivo:string};
export function mercadoresWilddraw(conta:number|undefined,s:Leitura|undefined):AcessoMercadorWilddraw[]{
  const valido=typeof conta==="number"&&Number.isSafeInteger(conta)&&conta>0;
  const d=valido&&s?lerDescobertasWilddraw(conta,s):{biomas:[],mobs:[],poderes:[]};
  const c=valido&&s?lerCampanhaWilddraw(s,String(conta)):null;
  const concluidos=c&&s?listarCapitulosWilddraw(s,String(conta),c).filter(v=>v.capitulo<c.capitulo):[];
  const biomas=[...new Set(TODAS_OFERTAS_LOJA_WILDDRAW.filter(o=>"bioma" in o).map(o=>o.bioma))];
  return biomas.map(bioma=>{
    const nome=BIOMAS_WILDDRAW.find(b=>b.id===bioma)?.nome??bioma;
    const descoberto=d.biomas.includes(bioma),capitulos=concluidos.filter(v=>v.bioma===bioma).length,marcas=d.mobs.filter(m=>m.startsWith(bioma+":")).length;
    const liberado=descoberto&&(capitulos>0||marcas>=MARCAS_REPUTACAO_MERCADOR);
    return {bioma,nome,descoberto,capitulos,marcas,liberado,motivo:liberado?"Mercador confia no viajante.":!descoberto?"Descubra o bioma em uma partida.":"Conclua um capítulo neste bioma ou registre três espécies diferentes."};
  });
}
