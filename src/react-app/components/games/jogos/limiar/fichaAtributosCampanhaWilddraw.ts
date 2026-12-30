import {criarJogadorBaseLimiar,potênciaLimiar,chanceCriticoLimiar,chanceEsquivaLimiar,multiplicadorPassoLimiar} from "../../../../utils/games/limiar.ts";
import {aplicarEquipamentoLocalWilddraw,danoAposEquipamentoWilddraw,type BonusEquipamentoWilddraw,type ContextoEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {aplicarReliquiaWilddraw,ehTierReliquia,type TierReliquiaWilddraw} from "./reliquiasWilddraw.ts";
import {perfilArmaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import type {AtributosEquipamento,InventarioWilddrawState} from "./dadosInventarioWilddraw.ts";

/** A mesma inicialização e aplicação de equipamento do motor, sem gerar mapa, usar RNG,
 * conceder itens ou alterar armazenamento. Valores iniciais antes da primeira carta. */
export const CONTEXTO_FICHA_WILDDRAW:ContextoEquipamentoWilddraw=Object.freeze({modo:"expedicao",ranqueado:false,evento:false,combateV3:true,equilibrioLivreV1:true});
export function fichaAtributosCampanhaWilddraw(inventario:InventarioWilddrawState,niveis:ReadonlyMap<string,number>,evolucao?:BonusEquipamentoWilddraw,aprimoramentos?:ReadonlyMap<string,AtributosEquipamento>,reliquia?:TierReliquiaWilddraw){
 const j=criarJogadorBaseLimiar(0,null);j.equilibrioLivreV1=true;
 aplicarEquipamentoLocalWilddraw(j,inventario,niveis,CONTEXTO_FICHA_WILDDRAW,evolucao,aprimoramentos);
 if(ehTierReliquia(reliquia))aplicarReliquiaWilddraw(j,reliquia);
 const arma=perfilArmaWilddraw(j.armaV1),fisico=danoAposEquipamentoWilddraw(j,100,false,CONTEXTO_FICHA_WILDDRAW),elemental=danoAposEquipamentoWilddraw(j,100,true,CONTEXTO_FICHA_WILDDRAW);
 return {vida:j.teto,dano:potênciaLimiar(j,0,true)*arma.dano,velocidade:multiplicadorPassoLimiar(j)*100,defesa:100-fisico,critico:chanceCriticoLimiar(j,0)*100,esquiva:chanceEsquivaLimiar(j)*100,resistencia:fisico>0?(1-elemental/fisico)*100:0,familiar:(j.a.familiarForte??0)*100,arma:arma.nome};
}
export const ROTULOS_FICHA_WILDDRAW=[
 ["vida","Vida máxima","HP"],["dano","Dano inicial",""],["velocidade","Velocidade","%"],["defesa","Defesa geral","%"],
 ["critico","Crítico","%"],["esquiva","Esquiva","%"],["resistencia","Resist. elemental","%"],["familiar","Força familiar","%"],
] as const;
export const formatarAtributoFichaWilddraw=(n:number,unidade:string)=>new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1}).format(Math.max(0,n))+(unidade==="HP"?" HP":unidade);
