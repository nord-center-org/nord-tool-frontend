import type {FichaEquipamento} from "./tiposEquipamentoWilddraw.ts";
import type {BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
export type FamiliarIdWilddraw="familiar-raposa-musgo"|"familiar-coruja-geada"|"familiar-gato-penumbra"|"familiar-sapo-sinos"|"familiar-raia-mare"|"familiar-besouro-ambar";
export type HabilidadeFamiliarWilddraw="dardo"|"geada"|"marca"|"cura"|"corrente"|"escudo";
export type FichaFamiliarPermanenteWilddraw={id:FamiliarIdWilddraw;nome:string;bioma:BiomaLimiar;descricao:string;habilidade:HabilidadeFamiliarWilddraw;descricaoHabilidade:string;intervalo:number;custo:180;produto:FichaEquipamento;equipamento:FichaEquipamento;custoEquipamento:120};
const fichas=[
 ["familiar-raposa-musgo","Raposa do musgo","jardim","Raposa de cauda folhada e patas leves.","dardo","Lança um dardo de raiz contra um inimigo próximo.",120,"equip-raposa-musgo","Coleira folhada","Couro fino e folhas de cobre."],
 ["familiar-coruja-geada","Coruja da geada","geada","Pequena coruja de plumagem branca e cristalina.","geada","Lança um pulso de gelo que fere e congela temporariamente.",160,"equip-coruja-geada","Fecho de cristal","Fecho de prata com cristal fosco."],
 ["familiar-gato-penumbra","Gato da penumbra","eclipse","Felino de olhos violetas e cauda de sombra.","marca","Marca um inimigo para receber mais dano por um curto período.",240,"equip-gato-penumbra","Silvo de ônix","Talismã gravado em ônix."],
 ["familiar-sapo-sinos","Sapo dos sinos","brejo-sinos","Sapo musgoso com uma pequena sineta.","cura","Restaura uma parcela modesta da vida quando o dono está ferido.",450,"equip-sapo-sinos","Badalo curativo","Badalo de bronze envolto em fibras."],
 ["familiar-raia-mare","Raia da maré","costa-afundada","Raia aérea de nadadeiras azuladas e cauda longa.","corrente","Afasta até dois inimigos próximos, sem empurrar chefes.",210,"equip-raia-mare","Arnês coral","Trama de cordão com pequenas contas coral."],
 ["familiar-besouro-ambar","Besouro de âmbar","mina-ambar","Besouro de carapaça dourada e reflexos minerais.","escudo","Concede um escudo se o dono estiver ferido e ameaçado, sem acumular.",900,"equip-besouro-ambar","Carapaça resinada","Lâminas polidas de resina mineral."],
] as const;
export const FAMILIARES_PERMANENTES_WILDDRAW:readonly FichaFamiliarPermanenteWilddraw[]=fichas.map(([id,nome,bioma,descricao,habilidade,descricaoHabilidade,intervalo,gear,gearNome,gearDescricao])=>({
 id,nome,bioma,descricao,habilidade,descricaoHabilidade,intervalo,custo:180,custoEquipamento:120,
 produto:{id,nome,tipo:"familiar",descricao,atributos:{familiar:8},raridade:"incomum",bioma},
 equipamento:{id:gear,nome:gearNome,tipo:"familiarEquip",descricao:gearDescricao,atributos:{familiar:4},raridade:"incomum",bioma}
}));
export const EQUIPAMENTOS_FAMILIARES_WILDDRAW=FAMILIARES_PERMANENTES_WILDDRAW.flatMap(f=>[f.produto,f.equipamento]);
export const familiarPermanenteWilddraw=(id:unknown)=>FAMILIARES_PERMANENTES_WILDDRAW.find(f=>f.id===id);
export const familiarDaPecaWilddraw=(id:unknown)=>FAMILIARES_PERMANENTES_WILDDRAW.find(f=>f.id===id||f.equipamento.id===id);
export const parceiroCompativelWilddraw=(familiar:unknown,gear:unknown)=>!!familiarPermanenteWilddraw(familiar)&&familiarPermanenteWilddraw(familiar)?.equipamento.id===gear;
export function ofertaFamiliarPermanenteWilddraw(id:string){
 const f=familiarDaPecaWilddraw(id);if(!f)return undefined;
 return {familiar:f,ficha:id===f.id?f.produto:f.equipamento,custo:id===f.id?f.custo:f.custoEquipamento};
}
