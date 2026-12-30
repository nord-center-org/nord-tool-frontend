import {BIOMAS_WILDDRAW,type BiomaLimiar,ehBiomaWilddraw} from "./catalogoBiomasWilddraw.ts";
import type {FichaEquipamento} from "./tiposEquipamentoWilddraw.ts";
export type MaterialForjaRegionalWilddraw="sucata-comum"| `fragmento:${BiomaLimiar}`;
export const materialDoBiomaWilddraw=(bioma:BiomaLimiar):MaterialForjaRegionalWilddraw=>"fragmento:"+bioma as MaterialForjaRegionalWilddraw;
export const MATERIAIS_FORJA_REGIONAIS_WILDDRAW=["sucata-comum",...BIOMAS_WILDDRAW.map(b=>materialDoBiomaWilddraw(b.id))] as const;
export const MAX_MATERIAL_FORJA_REGIONAL=99;
const materialNomes:Record<BiomaLimiar,string>={
 jardim:"Fibra de raiz",geada:"Vidro temperado",eclipse:"Lasca de basalto","brejo-sinos":"Bronze de sino","costa-afundada":"Madeira de casco","mina-ambar":"Resina mineral","desfiladeiro-sal":"Cristal de sal","forja-submersa":"Cobre de caldeira","picos-vidro":"Prisma lascado","deserto-cinza":"Tecido de cinza","falesias-cobre":"Cobre patinado","biblioteca-viva":"Fibra de pergaminho","campo-esporos":"Micélio curtido","bosque-invertido":"Cipó suspenso","bastilha-trovao":"Ferro de para-raios","recife-madreperola":"Nácar lapidado","salao-espelhos":"Prata de espelho","pomar-celeste":"Lenho de pomar","vale-ossadas":"Osso mineral","cratera-rubra":"Cerâmica vulcânica",
};
export const nomeMaterialForjaWilddraw=(m:MaterialForjaRegionalWilddraw)=>m==="sucata-comum"?"Ferragens comuns":materialNomes[m.slice(10) as BiomaLimiar];
type Receitas=Record<BiomaLimiar,[nome:string,tipo:"amuleto"|"anel",atributos:FichaEquipamento["atributos"],descricao:string]>;
const peças:Receitas={
 jardim:["Amuleto do raminho","amuleto",{vida:7,resistencia:2},"Raízes entrelaçadas num aro batido."],
 geada:["Anel da estufa","anel",{defesa:2,resistencia:2},"Vidro azul preso em metal fosco."],
 eclipse:["Amuleto da umbra","amuleto",{esquiva:2,resistencia:2},"Basalto polido com uma lua gravada."],
 "brejo-sinos":["Anel do badalo","anel",{vida:6,defesa:2},"Bronze de sino com engaste de couro."],
 "costa-afundada":["Amuleto da enseada","amuleto",{vida:7,velocidade:1},"Madeira de casco e cordão de cânhamo."],
 "mina-ambar":["Anel da resina","anel",{dano:2,vida:4},"Âmbar opaco incrustado em bronze."],
 "desfiladeiro-sal":["Amuleto da crosta","amuleto",{resistencia:3,vida:4},"Cristal protegido em trama de ferro."],
 "forja-submersa":["Anel do fole","anel",{defesa:3,dano:1},"Cobre reaproveitado das oficinas alagadas."],
 "picos-vidro":["Amuleto prismático","amuleto",{critico:3,esquiva:1},"Prisma pequeno numa gaiola de metal."],
 "deserto-cinza":["Anel da brasa fria","anel",{resistencia:3,esquiva:1},"Tecido endurecido cobre um aro de prata."],
 "falesias-cobre":["Amuleto do guincho","amuleto",{dano:2,defesa:1},"Cobre gravado com um gancho estilizado."],
 "biblioteca-viva":["Anel do lacre","anel",{critico:2,vida:6},"Lacre vermelho entre duas tiras de metal."],
 "campo-esporos":["Amuleto do micélio","amuleto",{vida:8,resistencia:1},"Fibras de fungo envernizadas."],
 "bosque-invertido":["Anel do pendão","anel",{velocidade:2,esquiva:2},"Cipó trançado e rebite simples."],
 "bastilha-trovao":["Amuleto da haste","amuleto",{dano:2,critico:2},"Ferro com marcas de relâmpago."],
 "recife-madreperola":["Anel da marola","anel",{defesa:2,vida:6},"Nácar oval em aro de cobre."],
 "salao-espelhos":["Amuleto da reflexão","amuleto",{esquiva:3,critico:1},"Fragmento prateado em forma de losango."],
 "pomar-celeste":["Anel da florada","anel",{vida:6,velocidade:2},"Lenho trabalhado com gravura de pétalas."],
 "vale-ossadas":["Amuleto do estrato","amuleto",{defesa:3,vida:4},"Osso mineral preso por anéis de ferro."],
 "cratera-rubra":["Anel da escória","anel",{dano:2,resistencia:2},"Cerâmica negra com veio vermelho."],
};
export type ReceitaForjaRegionalWilddraw={id:string;bioma:BiomaLimiar;produto:FichaEquipamento;materiais:Readonly<Partial<Record<MaterialForjaRegionalWilddraw,number>>>};
/** Contrato v1 imutável: a receita nunca produz uma ficha exclusiva de elite/chefe. */
export const RECEITAS_FORJA_REGIONAIS_WILDDRAW:readonly ReceitaForjaRegionalWilddraw[]=BIOMAS_WILDDRAW.map(b=>{
 const [nome,tipo,atributos,descricao]=peças[b.id],produto:FichaEquipamento={id:"forjado-"+b.id,nome,tipo,atributos,descricao,raridade:"incomum",bioma:b.id};
 return {id:"regional-v1:"+b.id,bioma:b.id,produto,materiais:{[materialDoBiomaWilddraw(b.id)]:2,"sucata-comum":1}};
});
export const EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW=RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(r=>r.produto);
export const receitaForjaRegionalWilddraw=(id:string)=>RECEITAS_FORJA_REGIONAIS_WILDDRAW.find(r=>r.id===id);
export const receitaDaFichaRegionalWilddraw=(ficha:string)=>RECEITAS_FORJA_REGIONAIS_WILDDRAW.find(r=>r.produto.id===ficha);
/** Desmontar elimina a unidade; reciclar uma peça fabricada perde ao menos um fragmento e toda sucata. */
export function materialDeDesmontagemWilddraw(f:FichaEquipamento):{material:MaterialForjaRegionalWilddraw;quantidade:1}|undefined{
 if(f.tipo==="familiar"||f.tipo==="familiarEquip"||f.fonte==="chefe"||f.raridade==="rara"||f.raridade==="epica")return undefined;
 if(ehBiomaWilddraw(f.bioma))return {material:materialDoBiomaWilddraw(f.bioma),quantidade:1};
 return {material:"sucata-comum",quantidade:1};
}
