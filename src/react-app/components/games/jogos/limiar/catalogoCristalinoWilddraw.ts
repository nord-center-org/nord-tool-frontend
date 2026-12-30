import type {CosmeticoFichaEventoId} from "./tiposCosmeticosEventoWilddraw.ts";
import type {FichaEquipamento} from "./tiposEquipamentoWilddraw.ts";
export const EQUIPAMENTOS_CRISTALINOS_WILDDRAW:readonly FichaEquipamento[]=[
 {id:"amuleto-orvalho-cristalino",nome:"Amuleto de orvalho cristalino",tipo:"amuleto",descricao:"Gota de cristal lapidada em aro de prata.",atributos:{vida:8,resistencia:3},raridade:"rara"},
 {id:"anel-estrela-cinzenta",nome:"Anel da estrela cinzenta",tipo:"anel",descricao:"Estrela de ônix presa em prata escura.",atributos:{critico:3,esquiva:2},raridade:"rara"},
];
export const COSMETICOS_CONQUISTA_WILDDRAW=[
 {id:"cosmetico-brasao-guardiao",nome:"Brasão da aurora",titulo:"primeiro-guardiao",descricao:"Sol dourado e gema verde de um guardião libertado."},
 {id:"cosmetico-broche-arsenal",nome:"Broche do arsenal",titulo:"armas-tres",descricao:"Lâminas de prata cruzadas sobre couro azul."},
 {id:"cosmetico-insignia-audacia",nome:"Insígnia de audácia",titulo:"primeiro-desafio",descricao:"Losango de âmbar com borda de bronze."}
] as const;
export type CosmeticoConquistaId=typeof COSMETICOS_CONQUISTA_WILDDRAW[number]["id"];
export const cosmeticoConquistaWilddraw=(id:unknown)=>COSMETICOS_CONQUISTA_WILDDRAW.find(c=>c.id===id);
export type CosmeticoCristalinoId=CosmeticoConquistaId|"cosmetico-manto-aurora"|"cosmetico-aureola-lunar"|"cosmetico-selo-festival"|CosmeticoFichaEventoId;
export type ProdutoCristalinoWilddraw={id:string;nome:string;descricao:string;tipo:"cosmetico"|"equipamento";preco:number;estoque:number;moeda:"diamantes";calendario?:true};
export const PRODUTOS_CRISTALINOS_WILDDRAW:readonly ProdutoCristalinoWilddraw[]=[
 {id:"cosmetico-manto-aurora",nome:"Manto de aurora",descricao:"Ornamento de véus iridescentes; apenas visual.",tipo:"cosmetico",preco:3,estoque:1,moeda:"diamantes"},
 {id:"cosmetico-aureola-lunar",nome:"Diadema lunar",descricao:"Crescentes de prata sobre a cabeça; apenas visual.",tipo:"cosmetico",preco:4,estoque:1,moeda:"diamantes"},
 {id:"cosmetico-selo-festival",nome:"Selo dos portais",descricao:"Broche cristalino das festas dos reinos; apenas visual.",tipo:"cosmetico",preco:5,estoque:1,moeda:"diamantes",calendario:true},
 ...EQUIPAMENTOS_CRISTALINOS_WILDDRAW.map((f,i)=>({id:f.id,nome:f.nome,descricao:f.descricao,tipo:"equipamento" as const,preco:8+i,estoque:1,moeda:"diamantes" as const})),
];
export const produtoCristalinoWilddraw=(id:unknown)=>PRODUTOS_CRISTALINOS_WILDDRAW.find(p=>p.id===id);
export const cosmeticoCristalinoValido=(id:unknown):id is CosmeticoCristalinoId=>produtoCristalinoWilddraw(id)?.tipo==="cosmetico"||id==="cosmetico-insignia-mensal"||id==="cosmetico-lacre-sazonal"||!!cosmeticoConquistaWilddraw(id);
export const moedaDiamanteValida=(v:unknown)=>v===undefined||v==="diamantes";
export const custoReforcoCristalinoWilddraw=(nivel:number)=>3+nivel;
export const CUSTO_ENCANTO_CRISTALINO_WILDDRAW=3;
