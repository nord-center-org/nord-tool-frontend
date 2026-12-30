import type {Entrada} from "../../../../utils/games/bombas.ts";
import {ticksPrefixoCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "./gravadorCampanhaEconomiaWilddraw.ts";
import {registrarQuadroCampanhaEconomiaWilddraw,LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {criarCampanhaEconomiaV4,passoCampanhaEconomiaV4,terminouCampanhaEconomiaV4,type RegrasCampanhaEconomiaV4} from "./replayCampanhaEconomiaV4Wilddraw.ts";

/** V4 não restaura HP, inventário ou RNG de snapshot. Reexecuta entradas desde o
 * ticket congelado e reconstrói também a coleta de peças; ainda não ativa o hub. */
export function criarGravadorCampanhaEconomiaV4(regras:RegrasCampanhaEconomiaV4,prefixo:readonly QuadroCampanhaEconomiaWilddraw[]=[]){
 const total=ticksPrefixoCampanhaEconomiaWilddraw(prefixo);
 if(total===undefined)throw Error("Prefixo V4 inválido.");
 const x=criarCampanhaEconomiaV4(regras),q=prefixo.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw);
 for(const f of q)for(let i=0;i<f[0];i++)passoCampanhaEconomiaV4(x,f);
 let ticks=total,invalido=false;
 const terminou=()=>terminouCampanhaEconomiaV4(x);
 return {
  estado:x.exec.exec.estado,terminou,
  passo(entrada:Entrada|undefined,carta:string|null,especial=false){
   if(invalido||terminou()||ticks>=LIMITE_TICKS_ECONOMIA_WILDDRAW)throw Error("Partida encerrada ou limite excedido.");
   try{
    const f=registrarQuadroCampanhaEconomiaWilddraw(q,entrada,carta,especial);
    if(q.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw Error("Limite de quadros.");
    passoCampanhaEconomiaV4(x,f);ticks++;
   }catch(err){invalido=true;throw err;}
   return terminou();
  },
  checkpoint():PrefixoCampanhaEconomiaWilddraw{
   if(invalido)throw Error("Replay V4 inválido, não liquidável.");
   return {quadros:q.map(v=>[...v] as QuadroCampanhaEconomiaWilddraw),ticks,terminou:terminou()};
  },
 };
}
