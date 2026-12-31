import type {AtributosEquipamento,FichaEquipamento,OrigemLootWilddraw,SlotEquipamento,TipoEquipamento} from "./tiposEquipamentoWilddraw.ts";
export type GemaIdWilddraw="rubi"|"safira"|"esmeralda"|"ambar"|"ametista"|"onix";
export type EncantoIdWilddraw="predador"|"bastiao"|"vitalidade"|"passo";
export const MAX_GEMA_WILDDRAW=99;
type GemaWilddraw={id:GemaIdWilddraw;nome:string;descricao:string;cor:string;atributos:AtributosEquipamento};
export const GEMAS_WILDDRAW:readonly GemaWilddraw[]=[
 {id:"rubi",nome:"Rubi",descricao:"Talhe rubro que reforça o impacto.",cor:"#e96f67",atributos:{dano:1}},
 {id:"safira",nome:"Safira",descricao:"Pedra azul que abranda efeitos elementais.",cor:"#79b9ee",atributos:{resistencia:1}},
 {id:"esmeralda",nome:"Esmeralda",descricao:"Veios verdes de vitalidade.",cor:"#78cd94",atributos:{vida:3}},
 {id:"ambar",nome:"Âmbar",descricao:"Resina dourada que favorece precisão crítica.",cor:"#e4b45c",atributos:{critico:1}},
 {id:"ametista",nome:"Ametista",descricao:"Cristal violeta de leveza e esquiva.",cor:"#b891ef",atributos:{esquiva:1}},
 {id:"onix",nome:"Ônix",descricao:"Pedra escura que reforça a proteção.",cor:"#a0a6b8",atributos:{defesa:1}},
];
type EncantoWilddraw={id:EncantoIdWilddraw;nome:string;descricao:string;atributos:AtributosEquipamento;tipos:readonly TipoEquipamento[]};
export const ENCANTOS_WILDDRAW:readonly EncantoWilddraw[]=[
 {id:"predador",nome:"Predador",descricao:"Marca de precisão e impacto.",atributos:{dano:2,critico:1},tipos:["arco","maos","anel","familiar","familiarEquip","amuleto"]},
 {id:"bastiao",nome:"Bastião",descricao:"Selo que endurece a proteção.",atributos:{defesa:2,resistencia:1},tipos:["cabeca","torso","manto","maos","amuleto","anel"]},
 {id:"vitalidade",nome:"Vitalidade",descricao:"Selo de fôlego e resistência.",atributos:{vida:4,resistencia:1},tipos:["cabeca","torso","manto","pernas","amuleto","anel","familiarEquip"]},
 {id:"passo",nome:"Passo veloz",descricao:"Marca que suaviza a movimentação.",atributos:{velocidade:1,esquiva:1},tipos:["pes","pernas","manto","anel","amuleto","familiar"]},
];
export const gemaWilddraw=(id:unknown)=>GEMAS_WILDDRAW.find(g=>g.id===id);
export const encantoWilddraw=(id:unknown)=>ENCANTOS_WILDDRAW.find(e=>e.id===id);
export const custoEncantoWilddraw=(f:FichaEquipamento)=>({comum:100,incomum:130,rara:160,epica:200}[f.raridade??"comum"]);
export function encaixesLiberadosWilddraw(f:FichaEquipamento,nivel:number){
 if(!Number.isInteger(nivel)||nivel<2||nivel>5)return 0;
 const raridade=f.raridade??"comum";
 return 1+(nivel>=4&&raridade!=="comum"?1:0)+(nivel>=5&&raridade==="epica"?1:0);
}
export const maxEncaixesWilddraw=(f:FichaEquipamento)=>encaixesLiberadosWilddraw(f,5);
export type VisualAprimoramentoWilddraw={nivel:number;encanto?:EncantoIdWilddraw;gemas:readonly (GemaIdWilddraw|null)[]};
export type VisualAprimoramentosWilddraw=Partial<Record<SlotEquipamento,VisualAprimoramentoWilddraw>>;
export type EstoqueGemasWilddraw=Record<GemaIdWilddraw,number>;
export const gemasVaziasWilddraw=()=>Object.fromEntries(GEMAS_WILDDRAW.map(g=>[g.id,0])) as EstoqueGemasWilddraw;
/** Sorteio econômico independente do RNG de combate. Mesmo baú, mesma gema,
 * mesmo recibo em todas as tentativas. Diamantes de moeda não são gemas. */
export function gemaDoSaqueWilddraw(o:OrigemLootWilddraw):GemaIdWilddraw|undefined{
 let h=2166136261;
 for(const c of "gema:"+o.partida+":"+o.vaga+":"+o.capitulo+":"+o.evento+":"+o.bioma+":"+o.fonte)h=Math.imul(h^c.charCodeAt(0),16777619);
 const v=h>>>0;if(o.fonte==="elite"&&v%100>=35)return undefined;
 return GEMAS_WILDDRAW[Math.floor(v/100)%GEMAS_WILDDRAW.length].id;
}
