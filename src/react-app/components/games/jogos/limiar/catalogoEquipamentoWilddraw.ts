import {descricaoEspecialAmuletoWilddraw} from "../../../../utils/games/especialEquipamentoWilddraw.ts";
import {ARSENAL_WILDDRAW,ARMAS_FANTASIA_WILDDRAW,idPecaArmaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {EQUIPAMENTOS_CRISTALINOS_WILDDRAW} from "./catalogoCristalinoWilddraw.ts";
import {EQUIPAMENTOS_FAMILIARES_WILDDRAW} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA} from "./catalogoRecompensasWilddraw.ts";
import {EQUIPAMENTOS_LOOT_BIOMAS} from "./catalogoLootBiomasWilddraw.ts";
import type {FichaEquipamento,OrigemLootWilddraw,TipoEquipamento,SlotEquipamento} from "./tiposEquipamentoWilddraw.ts";
export const EQUIPAMENTOS_INICIAIS:readonly FichaEquipamento[]=[
  {id:"arco-freixo",nome:"Arco de freixo",tipo:"arco",descricao:"Madeira flexível e corda de linho, o arco de todo viajante.",atributos:{dano:4}},
  {id:"capuz-linho",nome:"Capuz de linho",tipo:"cabeca",descricao:"Proteção leve contra vento e poeira.",atributos:{defesa:1}},
  {id:"gibao-couro",nome:"Gibão de couro",tipo:"torso",descricao:"Couro costurado e reforçado nos ombros.",atributos:{vida:8,defesa:2}},
  {id:"luvas-costura",nome:"Luvas de costura",tipo:"maos",descricao:"Palma firme para manter a corda sob controle.",atributos:{critico:1}},
  {id:"calcas-viagem",nome:"Calças de viagem",tipo:"pernas",descricao:"Tecido resistente para longas caminhadas.",atributos:{esquiva:1}},
  {id:"botas-vereda",nome:"Botas de vereda",tipo:"pes",descricao:"Sola de couro grosso para atravessar pedras e raízes.",atributos:{velocidade:1}},
  {id:"manto-viajante",nome:"Manto do viajante",tipo:"manto",descricao:"Lã pesada presa por um broche simples.",atributos:{resistencia:1}},
];
/** As novas armas são adquiridas pela loja histórica de moedas, não alteram o inventário inicial. */
export const EQUIPAMENTOS_ARSENAL_WILDDRAW:readonly FichaEquipamento[]=ARSENAL_WILDDRAW.map(arma=>{const p=ARMAS_FANTASIA_WILDDRAW[arma];return {id:idPecaArmaWilddraw(arma),nome:p.nome,tipo:"arco",descricao:p.classe==="corpo a corpo"?"Arma de combate próximo, com golpes reais na campanha.":p.classe==="magia"?"Canaliza energia a distância na campanha.":"Dispara ou arremessa projéteis a distância na campanha.",atributos:{dano:4},raridade:"comum"};});
/** Primeira coleção de loot. Cada peça deriva de uma criatura/bioma real. */
export const EQUIPAMENTOS_LOOT:readonly FichaEquipamento[]=[
  {id:"arco-raiz-antiga",nome:"Arco de raiz antiga",tipo:"arco",descricao:"Freixo retorcido pelas raízes das ruínas.",atributos:{dano:8,critico:2},raridade:"rara",bioma:"jardim",fonte:"chefe",visualBase:"arco-freixo"},
  {id:"manto-espinheiro",nome:"Manto do espinheiro",tipo:"manto",descricao:"Fibras resistentes do jardim selvagem.",atributos:{defesa:2,resistencia:3},raridade:"incomum",bioma:"jardim",fonte:"elite",visualBase:"manto-viajante"},
  {id:"botas-estufa",nome:"Botas da estufa",tipo:"pes",descricao:"Couro revestido e solas que agarram o gelo.",atributos:{velocidade:4,resistencia:2},raridade:"rara",bioma:"geada",fonte:"chefe",visualBase:"botas-vereda"},
  {id:"luvas-cristal",nome:"Luvas de cristal fosco",tipo:"maos",descricao:"Luva reforçada com pequenos fragmentos da estufa.",atributos:{critico:3,defesa:2},raridade:"incomum",bioma:"geada",fonte:"elite",visualBase:"luvas-costura"},
  {id:"gibao-eclipse",nome:"Gibão do eclipse",tipo:"torso",descricao:"Couro escurecido e costura de fio mineral.",atributos:{vida:14,defesa:5,resistencia:3},raridade:"epica",bioma:"eclipse",fonte:"chefe",visualBase:"gibao-couro"},
  {id:"capuz-penumbra",nome:"Capuz de penumbra",tipo:"cabeca",descricao:"Tecido denso encontrado nos monólitos.",atributos:{esquiva:3,resistencia:2},raridade:"incomum",bioma:"eclipse",fonte:"elite",visualBase:"capuz-linho"},
  ...EQUIPAMENTOS_LOOT_BIOMAS,
];
export const origemLootValida=(o:unknown):o is OrigemLootWilddraw=>{
  if(!o||typeof o!=="object")return false;
  const v=o as OrigemLootWilddraw;
  return typeof v.partida==="string"&&/^[0-9a-f]{32}$/.test(v.partida)&&Number.isInteger(v.vaga)&&v.vaga>=0&&v.vaga<=7&&Number.isSafeInteger(v.capitulo)&&v.capitulo>0&&Number.isSafeInteger(v.evento)&&v.evento>=0&&EQUIPAMENTOS_LOOT.some(f=>f.bioma===v.bioma&&f.fonte===v.fonte);
};
export const idLootWilddraw=(o:OrigemLootWilddraw)=>"loot:"+o.partida+":"+o.vaga+":"+o.capitulo+":"+o.evento;
export function itemDeLootWilddraw(o:OrigemLootWilddraw):FichaEquipamento|undefined{
  if(!origemLootValida(o))return undefined;
  const ficha=EQUIPAMENTOS_LOOT.find(f=>f.bioma===o.bioma&&f.fonte===o.fonte);
  if(o.fonte==="chefe")return ficha;
  // 18% das elites; hash somente cosmético/econômico, não consome o RNG de combate.
  let h=2166136261;
  for(const c of idLootWilddraw(o))h=Math.imul(h^c.charCodeAt(0),16777619);
  return (h>>>0)%100<18?ficha:undefined;
}
const fichas=new Map([...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_ARSENAL_WILDDRAW,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_RECOMPENSA,...EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW,...EQUIPAMENTOS_FAMILIARES_WILDDRAW,...EQUIPAMENTOS_CRISTALINOS_WILDDRAW].map(f=>[f.id,{...f,descricao:f.descricao+descricaoEspecialAmuletoWilddraw(f.id)}]));
export const fichaEquipamento=(id:string)=>fichas.get(id);
export function encaixaEquipamento(tipo:TipoEquipamento,slot:SlotEquipamento){return tipo==="anel"?slot==="anel1"||slot==="anel2":tipo==="arco"?slot==="arco"||slot==="armaReserva":tipo===slot;}
