import type {Entrada} from "../../../../utils/games/bombas.ts";
import {ticksPrefixoCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "./gravadorCampanhaEconomiaWilddraw.ts";
import {registrarQuadroCampanhaEconomiaWilddraw,LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {criarCampanhaEconomiaV2,passoCampanhaEconomiaV2,terminouCampanhaEconomiaV2,type RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";

/** V2 não restaura HP, inventário ou RNG de snapshot. Reexecuta entradas desde o
 * ticket congelado e reconstrói também a coleta de peças; ainda não ativa o hub. */
export function criarGravadorCampanhaEconomiaV2(regras:RegrasCampanhaEconomiaV2,prefixo:readonly QuadroCampanhaEconomiaWilddraw[]=[]){
 const total=ticksPrefixoCampanhaEconomiaWilddraw(prefixo);
 if(total===undefined)throw Error("Prefixo V2 inválido.");
 const x=criarCampanhaEconomiaV2(regras),q=prefixo.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw);
 for(const f of q)for(let i=0;i<f[0];i++)passoCampanhaEconomiaV2(x,f);
 let ticks=total,invalido=false;
 const terminou=()=>terminouCampanhaEconomiaV2(x);
 return {
  estado:x.estado,terminou,
  passo(entrada:Entrada|undefined,carta:string|null,especial=false){
   if(invalido||terminou()||ticks>=LIMITE_TICKS_ECONOMIA_WILDDRAW)throw Error("Partida encerrada ou limite excedido.");
   try{
    const f=registrarQuadroCampanhaEconomiaWilddraw(q,entrada,carta,especial);
    if(q.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw Error("Limite de quadros.");
    passoCampanhaEconomiaV2(x,f);ticks++;
   }catch(err){invalido=true;throw err;}
   return terminou();
  },
  checkpoint():PrefixoCampanhaEconomiaWilddraw{
   if(invalido)throw Error("Replay V2 inválido, não liquidável.");
   return {quadros:q.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw),ticks,terminou:terminou()};
  },
 };
}
