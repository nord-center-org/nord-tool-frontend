import {descricaoEspecialAmuletoWilddraw} from "../../../../utils/games/especialEquipamentoWilddraw.ts";
import {ARSENAL_WILDDRAW,ARMAS_FANTASIA_WILDDRAW,idPecaArmaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {lerLedgerFichasEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
import {EQUIPAMENTOS_CRISTALINOS_WILDDRAW} from "./catalogoCristalinoWilddraw.ts";
import {EQUIPAMENTOS_FAMILIARES_WILDDRAW,parceiroCompativelWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {lerLedgerFamiliaresPermanentesWilddraw,idItemFamiliarWilddraw,reciboFamiliarValido,mesmoReciboFamiliarWilddraw,type ReciboFamiliarPermanenteWilddraw} from "./ledgerFamiliaresPermanentesWilddraw.ts";
import {EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {chaveForjaRegionalWilddraw,interpretarForjaRegionalWilddraw,fichaDoReciboForjaWilddraw,idItemForjaRegionalWilddraw,reciboFabricacaoValido,mesmoReciboFabricacaoWilddraw,type ReciboFabricacaoRegionalWilddraw,type LeituraForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA,fichaRecompensaWilddraw,idRecompensaWilddraw,lerRecompensasWilddraw,reciboCapituloValido,mesmoReciboCapituloWilddraw,gravarRecompensaCapituloWilddraw,guardarPendenciaRecompensaWilddraw,limparPendenciaRecompensaWilddraw,lerPendenciasRecompensasWilddraw,type StorageRecompensasWilddraw,type ReciboCapituloWilddraw} from "./recompensasCapituloWilddraw.ts";
import {EQUIPAMENTOS_LOOT_BIOMAS} from "./catalogoLootBiomasWilddraw.ts";
import {lerLedgerLojaWilddraw,reciboLojaValido,saidaEquipamentoLojaWilddraw,idItemLojaWilddraw,mesmoReciboLojaWilddraw,type ReciboLojaWilddraw} from "./ledgerLojaWilddraw.ts";
export const SLOTS_EQUIPAMENTO = [
  ["arco","Arma"],["armaReserva","Arma reserva"],["cabeca","Cabeça"],["torso","Torso"],["maos","Mãos"],["pernas","Pernas"],["pes","Pés"],
  ["manto","Manto"],["amuleto","Amuleto"],["anel1","Anel I"],["anel2","Anel II"],
  ["familiar","Familiar permanente"],["familiarEquip","Equipamento de familiar"],
] as const;
export type SlotEquipamento = typeof SLOTS_EQUIPAMENTO[number][0];
export const ATRIBUTOS_EQUIPAMENTO = [["dano","Dano"],["vida","Vida"],["defesa","Defesa"],["velocidade","Velocidade"],["critico","Crítico"],["esquiva","Esquiva"],["resistencia","Resistência"],["familiar","Força do familiar"]] as const;
export type AtributosEquipamento=Partial<Record<typeof ATRIBUTOS_EQUIPAMENTO[number][0],number>>;
export type TipoEquipamento=Exclude<SlotEquipamento,"anel1"|"anel2"|"armaReserva">|"anel";
export type RaridadeEquipamento="comum"|"incomum"|"rara"|"epica";
export type FichaEquipamento={id:string; nome:string; tipo:TipoEquipamento; descricao:string; atributos:AtributosEquipamento; raridade?:RaridadeEquipamento; bioma?:string; fonte?:"elite"|"chefe"; visualBase?:string};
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
export type OrigemLootWilddraw={partida:string;vaga:number;capitulo:number;evento:number;bioma:string;fonte:"elite"|"chefe"};
const origemLootValida=(o:unknown):o is OrigemLootWilddraw=>{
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
export type ItemInventario={id:string; ficha:string; local:"bolsa"|"deposito"; favorito:boolean;origem?:OrigemLootWilddraw;compra?:ReciboLojaWilddraw;recompensa?:ReciboCapituloWilddraw;forja?:ReciboFabricacaoRegionalWilddraw;companheiro?:ReciboFamiliarPermanenteWilddraw};
export type InventarioWilddrawState={versao:1; itens:ItemInventario[]; equipados:Partial<Record<SlotEquipamento,string>>};
export const CAPACIDADE_INVENTARIO={bolsa:120,deposito:360} as const;
type Armazenamento=Pick<Storage,"getItem"|"setItem">;
const fichas=new Map([...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_ARSENAL_WILDDRAW,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_RECOMPENSA,...EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW,...EQUIPAMENTOS_FAMILIARES_WILDDRAW,...EQUIPAMENTOS_CRISTALINOS_WILDDRAW].map(f=>[f.id,{...f,descricao:f.descricao+descricaoEspecialAmuletoWilddraw(f.id)}]));
export const fichaEquipamento=(id:string)=>fichas.get(id);
const slots=new Set<string>(SLOTS_EQUIPAMENTO.map(s=>s[0]));
export function encaixaEquipamento(tipo:TipoEquipamento,slot:SlotEquipamento){return tipo==="anel"?slot==="anel1"||slot==="anel2":tipo==="arco"?slot==="arco"||slot==="armaReserva":tipo===slot;}
export function inventarioInicialWilddraw():InventarioWilddrawState{
  const itens=EQUIPAMENTOS_INICIAIS.map(f=>({id:"inicio:"+f.id,ficha:f.id,local:"bolsa" as const,favorito:false}));
  return {versao:1,itens,equipados:Object.fromEntries(EQUIPAMENTOS_INICIAIS.map((f,i)=>[f.tipo,itens[i].id]))};
}
export function interpretarInventarioWilddraw(valor:unknown):InventarioWilddrawState|null{
  if(!valor||typeof valor!=="object")return null;
  const o=valor as Partial<InventarioWilddrawState>;
  if(o.versao!==1||!Array.isArray(o.itens)||o.itens.length<EQUIPAMENTOS_INICIAIS.length||o.itens.length>CAPACIDADE_INVENTARIO.bolsa+CAPACIDADE_INVENTARIO.deposito||!o.equipados||typeof o.equipados!=="object")return null;
  const itens:ItemInventario[]=[]; const vistos=new Set<string>();const iniciais=new Set(EQUIPAMENTOS_INICIAIS.map(f=>f.id));
  const contagem={bolsa:0,deposito:0};
  for(const i of o.itens){
    if(!i||typeof i.id!=="string"||!fichas.has(i.ficha)||vistos.has(i.id)||!["bolsa","deposito"].includes(i.local)||typeof i.favorito!=="boolean")return null;
    const inicial=iniciais.has(i.ficha)&&i.id==="inicio:"+i.ficha&&i.origem===undefined&&i.compra===undefined&&i.recompensa===undefined&&i.forja===undefined&&i.companheiro===undefined;
    const loot=origemLootValida(i.origem)&&i.id===idLootWilddraw(i.origem)&&itemDeLootWilddraw(i.origem)?.id===i.ficha&&i.compra===undefined&&i.recompensa===undefined&&i.forja===undefined&&i.companheiro===undefined;
    const compra=reciboLojaValido(i.compra)&&i.id===idItemLojaWilddraw(i.compra)&&saidaEquipamentoLojaWilddraw(i.compra)===i.ficha&&i.origem===undefined&&i.recompensa===undefined&&i.forja===undefined&&i.companheiro===undefined;
    const recompensa=reciboCapituloValido(i.recompensa)&&i.id===idRecompensaWilddraw(i.recompensa)&&fichaRecompensaWilddraw(i.recompensa)?.id===i.ficha&&i.compra===undefined&&i.origem===undefined&&i.forja===undefined&&i.companheiro===undefined;
    const forja=reciboFabricacaoValido(i.forja)&&i.id===idItemForjaRegionalWilddraw(i.forja)&&fichaDoReciboForjaWilddraw(i.forja)?.id===i.ficha&&i.origem===undefined&&i.compra===undefined&&i.recompensa===undefined&&i.companheiro===undefined;
    const companheiro=reciboFamiliarValido(i.companheiro)&&i.id===idItemFamiliarWilddraw(i.companheiro)&&i.ficha===i.companheiro.produtoId&&i.origem===undefined&&i.compra===undefined&&i.recompensa===undefined&&i.forja===undefined;
    if(!inicial&&!loot&&!compra&&!recompensa&&!forja&&!companheiro)return null;
    if(++contagem[i.local]>CAPACIDADE_INVENTARIO[i.local])return null;
    vistos.add(i.id);itens.push({id:i.id,ficha:i.ficha,local:i.local,favorito:i.favorito,...(loot?{origem:{...i.origem!}}:{}),...(compra?{compra:{...i.compra!}}:{}),...(recompensa?{recompensa:{...i.recompensa!}}:{}),...(forja?{forja:{...i.forja!}}:{}),...(companheiro?{companheiro:{...i.companheiro!,prova:{...i.companheiro!.prova}}}:{})});
  }
  if(EQUIPAMENTOS_INICIAIS.some(f=>!vistos.has("inicio:"+f.id)))return null;
  const equipados:InventarioWilddrawState["equipados"]={};const usados=new Set<string>();
  for(const [s,id] of Object.entries(o.equipados)){
    const item=itens.find(i=>i.id===id);
    if(!slots.has(s)||!item||item.local!=="bolsa"||usados.has(item.id)||!encaixaEquipamento(fichas.get(item.ficha)!.tipo,s as SlotEquipamento))return null;
    usados.add(item.id);equipados[s as SlotEquipamento]=item.id;
  }
  const parceiro=itens.find(i=>i.id===equipados.familiar),gear=itens.find(i=>i.id===equipados.familiarEquip);
  if(gear&&!parceiroCompativelWilddraw(parceiro?.ficha,gear.ficha))return null;
  return {versao:1,itens,equipados};
}
const idValido=(id?:number):id is number=>Number.isSafeInteger(id)&&Number(id)>0;
export const EVENTO_INVENTARIO_WILDDRAW="nord:wilddraw:inventario:alterado";
export const chaveInventarioWilddraw=(id:number)=>"nord:wilddraw:equipamento:v1:"+id;
function storagePadrao(){try{return globalThis.localStorage;}catch{return undefined;}}
/** A compra é adquirida por um recibo do ledger, mesmo se uma aba antiga sobrescrever a cópia do inventário.
 * A leitura projeta exatamente um item por recibo; só persiste quando outra ação legítima salva o inventário. */
function inventarioBase(id:number,storage:Armazenamento):InventarioWilddrawState|null{
  const raw=storage.getItem(chaveInventarioWilddraw(id));
  return raw===null?inventarioInicialWilddraw():interpretarInventarioWilddraw(JSON.parse(raw));
}
/** Verifica a origem de cada peça desmontada contra os ledgers originais. A origem
 * de loot continua sendo a mesma prova local determinística do inventário v1. */
export function lerForjaRegionalValidadaWilddraw(id:number,storage:Pick<Storage,"getItem">,raw?:string):LeituraForjaRegionalWilddraw{
  try{
    const texto=raw??storage.getItem(chaveForjaRegionalWilddraw(id));if(texto===null)return interpretarForjaRegionalWilddraw(id,null,()=>undefined);
    const loja=lerLedgerLojaWilddraw(id,storage),recompensas=lerRecompensasWilddraw(id,storage),fichas=lerLedgerFichasEventoWilddraw(id,storage);
    const compras=new Map(loja.ok?loja.equipamentos.map(r=>[idItemLojaWilddraw(r),r]):[]);
    const direitos=new Map((recompensas??[]).map(r=>[idRecompensaWilddraw(r),r]));
    return interpretarForjaRegionalWilddraw(id,texto,(item,fabricados)=>{
      const base=inventarioInicialWilddraw();base.itens.push(item);
      const validado=interpretarInventarioWilddraw(base);if(!validado)return undefined;
      const i=validado.itens.at(-1)!;
      if(i.compra){const r=compras.get(i.id);if(!r||!mesmoReciboLojaWilddraw(i.compra,r))return undefined;}
      else if(i.recompensa){const r=direitos.get(i.id);if(!r||!mesmoReciboCapituloWilddraw(i.recompensa,r)||r.conta!==id)return undefined;}
      else if(i.forja){const r=fabricados.get(i.id);if(!r||!mesmoReciboFabricacaoWilddraw(i.forja,r)||r.conta!==id)return undefined;}
      else if(!i.origem)return undefined;
      return fichaEquipamento(i.ficha);
    },fichas.ok?fichas.saldos:new Map(),(edicao,dia)=>fichas.ok?fichas.ledger.operacoes.filter(r=>r.edicao===edicao&&r.dia<=dia).reduce((n,r)=>n+(r.tipo==="participacao"?r.quantidade:-r.custo),0):0);
  }catch{return {ok:false,motivo:"Não foi possível verificar a forja regional."};}
}
/** Valida uma prova histórica de peça da conta, mesmo depois de desmontada.
 * Loot v1 mantém sua origem determinística; as demais fontes possuem ledger
 * autoritativo local, nunca se aceita recibo pertencente a outra conta. */
export function validarFonteAprimoramentoWilddraw(id:number,storage:Pick<Storage,"getItem">,item:ItemInventario):FichaEquipamento|undefined{
  if(!item||!Number.isSafeInteger(id)||id<=0)return undefined;
  try{
    const base=inventarioInicialWilddraw(),indice=base.itens.findIndex(i=>i.id===item.id);
    if(indice>=0){base.itens[indice]=item; // não depende de estar equipado no checkpoint
      for(const [slot,e] of Object.entries(base.equipados))if(e===item.id)delete base.equipados[slot as SlotEquipamento];
    }else base.itens.push(item);
    const validado=interpretarInventarioWilddraw(base),i=validado?.itens.find(i=>i.id===item.id);if(!i)return undefined;
    if(i.compra){const l=lerLedgerLojaWilddraw(id,storage),r=l.ok?l.equipamentos.find(r=>idItemLojaWilddraw(r)===i.id):undefined;if(!r||!mesmoReciboLojaWilddraw(r,i.compra))return undefined;}
    else if(i.recompensa){const r=lerRecompensasWilddraw(id,storage)?.find(r=>idRecompensaWilddraw(r)===i.id);if(!r||r.conta!==id||!mesmoReciboCapituloWilddraw(r,i.recompensa))return undefined;}
    else if(i.forja){const l=lerForjaRegionalValidadaWilddraw(id,storage),r=l.ok?l.fabricados.get(i.id):undefined;if(!r||r.conta!==id||!mesmoReciboFabricacaoWilddraw(r,i.forja))return undefined;}
    else if(i.companheiro){const l=lerLedgerFamiliaresPermanentesWilddraw(id,storage),r=l.ok?l.adquiridos.get(i.ficha):undefined;if(!r||!mesmoReciboFamiliarWilddraw(r,i.companheiro))return undefined;}
    else if(!i.origem&&!i.id.startsWith("inicio:"))return undefined;
    return fichaEquipamento(i.ficha);
  }catch{return undefined;}
}
export function lerInventarioValidadoWilddraw(id:number|undefined,storage:Armazenamento|undefined=storagePadrao()):InventarioWilddrawState|null{
  if(!idValido(id)||!storage)return null;
  try{
    const base=inventarioBase(id,storage),ledger=lerLedgerLojaWilddraw(id,storage);
    const recompensas=lerRecompensasWilddraw(id,storage),forja=lerForjaRegionalValidadaWilddraw(id,storage);const parceiros=lerLedgerFamiliaresPermanentesWilddraw(id,storage);if(!base||!ledger.ok||!recompensas||!forja.ok||!parceiros.ok)return null;
    const compras=new Map(ledger.equipamentos.map(r=>[idItemLojaWilddraw(r),r]));
    for(const item of base.itens){if(item.compra){const r=compras.get(item.id);if(!r||!mesmoReciboLojaWilddraw(r,item.compra))return null;}}
    for(const item of base.itens)if(item.forja){const r=forja.fabricados.get(item.id);if(!r||!mesmoReciboFabricacaoWilddraw(item.forja,r))return null;}
    // Tombstones prevalecem sobre uma aba/checkpoint antigo, inclusive loot.
    base.itens=base.itens.filter(i=>!forja.desmontados.has(i.id));
    for(const [slot,idItem] of Object.entries(base.equipados))if(forja.desmontados.has(idItem!))delete base.equipados[slot as SlotEquipamento];
    for(const item of base.itens)if(item.companheiro){const r=parceiros.adquiridos.get(item.ficha);if(!r||!mesmoReciboFamiliarWilddraw(r,item.companheiro))return null;}
    const ids=new Set(base.itens.map(i=>i.id));
    for(const [itemId,r] of compras){
      if(ids.has(itemId)||forja.desmontados.has(itemId))continue;
      const local=base.itens.filter(i=>i.local==="bolsa").length<CAPACIDADE_INVENTARIO.bolsa?"bolsa":base.itens.filter(i=>i.local==="deposito").length<CAPACIDADE_INVENTARIO.deposito?"deposito":null;
      if(!local)break; // O recibo permanece pendente e nunca é perdido.
      base.itens.push({id:itemId,ficha:saidaEquipamentoLojaWilddraw(r)!,local,favorito:false,compra:r});ids.add(itemId);
    }
    const direitos=new Map(recompensas.map(r=>[idRecompensaWilddraw(r),r]));
    for(const item of base.itens)if(item.recompensa){const r=direitos.get(item.id);if(!r||!mesmoReciboCapituloWilddraw(item.recompensa,r))return null;}
    // Projetar os recibos pendentes sem deslocar peças existentes.
    for(const [itemId,r] of direitos){
      if(ids.has(itemId)||forja.desmontados.has(itemId))continue;
      const local=base.itens.filter(i=>i.local==="bolsa").length<CAPACIDADE_INVENTARIO.bolsa?"bolsa":base.itens.filter(i=>i.local==="deposito").length<CAPACIDADE_INVENTARIO.deposito?"deposito":null;
      if(!local)break;
      base.itens.push({id:itemId,ficha:fichaRecompensaWilddraw(r).id,local,favorito:false,recompensa:r});ids.add(itemId);
    }
    for(const [itemId,r] of forja.fabricados){
      if(ids.has(itemId)||forja.desmontados.has(itemId))continue;
      const local=base.itens.filter(i=>i.local==="bolsa").length<CAPACIDADE_INVENTARIO.bolsa?"bolsa":base.itens.filter(i=>i.local==="deposito").length<CAPACIDADE_INVENTARIO.deposito?"deposito":null;
      if(!local)break;
      base.itens.push({id:itemId,ficha:fichaDoReciboForjaWilddraw(r)!.id,local,favorito:false,forja:r});ids.add(itemId);
    }
    for(const r of parceiros.adquiridos.values()){
      const itemId=idItemFamiliarWilddraw(r);if(ids.has(itemId))continue;
      const local=base.itens.filter(i=>i.local==="bolsa").length<CAPACIDADE_INVENTARIO.bolsa?"bolsa":base.itens.filter(i=>i.local==="deposito").length<CAPACIDADE_INVENTARIO.deposito?"deposito":null;
      if(!local)break;
      base.itens.push({id:itemId,ficha:r.produtoId,local,favorito:false,companheiro:r});ids.add(itemId);
    }
    return base;
  }catch{return null;}
}
export function lerInventarioWilddraw(id?:number,storage:Armazenamento|undefined=storagePadrao()):InventarioWilddrawState{
  const estado=lerInventarioValidadoWilddraw(id,storage);
  if(estado)return estado;
  // Falha fechada sem esconder loot antigo legítimo; compras não verificadas não conferem atributos.
  if(idValido(id)&&storage)try{const base=inventarioBase(id,storage);if(base){
    const forja=lerForjaRegionalValidadaWilddraw(id,storage);if(!forja.ok)return inventarioInicialWilddraw();
    base.itens=base.itens.filter(i=>!i.compra&&!i.recompensa&&!i.forja&&!i.companheiro&&!forja.desmontados.has(i.id));
    for(const [s,i] of Object.entries(base.equipados))if(!base.itens.some(x=>x.id===i))delete base.equipados[s as SlotEquipamento];
    return base;
  }}catch{/* exibe somente kit */}
  return inventarioInicialWilddraw();
}
export type AcaoInventario={tipo:"equipar";id:string;slot:SlotEquipamento}|{tipo:"desequipar";slot:SlotEquipamento}|{tipo:"mover";id:string;local:"bolsa"|"deposito"}|{tipo:"favoritar";id:string;favorito:boolean};
export type ResultadoInventario={ok:true;estado:InventarioWilddrawState}|{ok:false;motivo:string;estado:InventarioWilddrawState};
export function alterarInventarioWilddraw(estado:InventarioWilddrawState,acao:AcaoInventario):ResultadoInventario{
  const negar=(motivo:string):ResultadoInventario=>({ok:false,motivo,estado});
  const novo=interpretarInventarioWilddraw(estado);if(!novo)return negar("Inventário inválido.");
  if(acao.tipo==="desequipar"){
    if(!slots.has(acao.slot))return negar("Espaço inválido.");
    delete novo.equipados[acao.slot];
    if(acao.slot==="familiar")delete novo.equipados.familiarEquip;
  }else{
    const item=novo.itens.find(i=>i.id===acao.id);if(!item)return negar("Item não encontrado.");
    const atual=Object.entries(novo.equipados).find(([,id])=>id===item.id)?.[0] as SlotEquipamento|undefined;
    if(acao.tipo==="favoritar"){item.favorito=acao.favorito;}
    else if(acao.tipo==="mover"){
      if(atual)return negar("Desequipe a peça antes de guardar.");
      if(item.local!==acao.local&&novo.itens.filter(i=>i.local===acao.local).length>=CAPACIDADE_INVENTARIO[acao.local])return negar("Armazenamento cheio.");
      item.local=acao.local;
    }else{
      if(item.local!=="bolsa"||!slots.has(acao.slot)||!encaixaEquipamento(fichas.get(item.ficha)!.tipo,acao.slot))return negar("Peça incompatível ou guardada no depósito.");
      if(acao.slot==="familiarEquip"){
        const parceiro=novo.itens.find(i=>i.id===novo.equipados.familiar);
        if(!parceiro||!parceiroCompativelWilddraw(parceiro.ficha,item.ficha))return negar("Equipe o familiar compatível primeiro.");
      }
      if(acao.slot==="familiar"){
        const gear=novo.itens.find(i=>i.id===novo.equipados.familiarEquip);
        if(gear&&!parceiroCompativelWilddraw(item.ficha,gear.ficha))delete novo.equipados.familiarEquip;
      }
      if(atual)delete novo.equipados[atual];
      novo.equipados[acao.slot]=item.id;
    }
  }
  return {ok:true,estado:novo};
}
/** Lê novamente antes de cada ação; falha de escrita não apresenta sucesso. Nenhuma carteira é acessada. */
export function executarAcaoInventarioWilddraw(id:number|undefined,acao:AcaoInventario,storage:Armazenamento|undefined=storagePadrao()):ResultadoInventario{
  const atual=lerInventarioWilddraw(id,storage);
  if(!idValido(id)||!storage)return {ok:false,motivo:"Entre na sua conta para guardar o equipamento.",estado:atual};
  if(!lerInventarioValidadoWilddraw(id,storage))return {ok:false,motivo:"Inventário ou histórico de compras inválido; alterações bloqueadas.",estado:atual};
  const resultado=alterarInventarioWilddraw(atual,acao);if(!resultado.ok)return resultado;
  try{storage.setItem(chaveInventarioWilddraw(id),JSON.stringify(resultado.estado));if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO_INVENTARIO_WILDDRAW,{detail:id}));return resultado;}
  catch{return {ok:false,motivo:"Não foi possível salvar neste aparelho. Nenhuma mudança foi confirmada.",estado:atual};}
}
export async function executarAcaoInventarioProtegidaWilddraw(id:number|undefined,acao:AcaoInventario,storage:Armazenamento|undefined=storagePadrao(),lock:LockEconomiaWilddraw|undefined=lockEconomiaPadraoWilddraw()):Promise<ResultadoInventario>{
  const negar=()=>({ok:false as const,motivo:"Inventário indisponível: não foi possível obter acesso protegido.",estado:lerInventarioWilddraw(id,storage)});
  if(!idValido(id)||!storage||!lock)return negar();
  try{return await lock(chaveEconomiaWilddraw(id),()=>executarAcaoInventarioWilddraw(id,acao,storage));}catch{return negar();}
}
export function atributosEquipadosWilddraw(estado:InventarioWilddrawState):AtributosEquipamento{
  const soma:AtributosEquipamento={};
  for(const id of new Set(Object.entries(estado.equipados).filter(([slot])=>slot!=="armaReserva").map(([,id])=>id))){
    const item=estado.itens.find(i=>i.id===id);const f=item&&fichaEquipamento(item.ficha);
    if(!f)continue;
    for(const [k] of ATRIBUTOS_EQUIPAMENTO)if(k!=="familiar"||!item?.companheiro)soma[k]=(soma[k]??0)+(f.atributos[k]??0);
  }
  return soma;
}
export type FiltroInventario={local:"bolsa"|"deposito";tipo:TipoEquipamento|"todos";favoritos:boolean;busca:string};
const normalizar=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
export function filtrarInventarioWilddraw(estado:InventarioWilddrawState,f:FiltroInventario):ItemInventario[]{
  const q=normalizar(f.busca.trim());
  return estado.itens.filter(i=>{const ficha=fichaEquipamento(i.ficha);return !!ficha&&i.local===f.local&&(!f.favoritos||i.favorito)&&(f.tipo==="todos"||ficha.tipo===f.tipo)&&(!q||normalizar(ficha.nome).includes(q));})
    .sort((a,b)=>Number(b.favorito)-Number(a.favorito)||fichaEquipamento(a.ficha)!.nome.localeCompare(fichaEquipamento(b.ficha)!.nome,"pt-BR"));
}
/** IDs de fichas efetivamente equipadas, nunca do depósito ou um prêmio inventado. */
export type EquipamentoVisualWilddraw=Partial<Record<SlotEquipamento,string>>;
export function aparenciaEquipamentosWilddraw(estado:InventarioWilddrawState):EquipamentoVisualWilddraw{
  const resultado:EquipamentoVisualWilddraw={};
  const valido=interpretarInventarioWilddraw(estado);if(!valido)return resultado;
  for(const [slot,id] of Object.entries(valido.equipados)){
    const item=valido.itens.find(i=>i.id===id);
    if(item)resultado[slot as SlotEquipamento]=item.ficha;
  }
  return resultado;
}

export type ContextoLootWilddraw={modo:string;ranqueado:boolean;evento:boolean;combateV3:boolean;humano:boolean};
export type ResultadoLootWilddraw=
  |{ok:true;estado:InventarioWilddrawState;status:"recebido"|"duplicado"|"sem-drop";item?:ItemInventario}
  |{ok:false;estado:InventarioWilddrawState;status:"invalido"|"cheio"|"falha";motivo:string};
export function concederLootWilddraw(estado:InventarioWilddrawState,origem:OrigemLootWilddraw,contexto:ContextoLootWilddraw):ResultadoLootWilddraw{
  const negar=(status:"invalido"|"cheio",motivo:string):ResultadoLootWilddraw=>({ok:false,estado,status,motivo});
  if((contexto.modo!=="expedicao"&&contexto.modo!=="sentinela")||contexto.ranqueado||contexto.evento||!contexto.combateV3||!contexto.humano||!origemLootValida(origem))return negar("invalido","Saque disponível apenas para jogador humano na campanha não ranqueada.");
  const novo=interpretarInventarioWilddraw(estado);if(!novo)return negar("invalido","Inventário inválido.");
  const id=idLootWilddraw(origem),ja=novo.itens.find(i=>i.id===id);
  if(ja)return {ok:true,status:"duplicado",estado:novo,item:ja};
  const ficha=itemDeLootWilddraw(origem);if(!ficha)return {ok:true,status:"sem-drop",estado:novo};
  const local=novo.itens.filter(i=>i.local==="bolsa").length<CAPACIDADE_INVENTARIO.bolsa?"bolsa":novo.itens.filter(i=>i.local==="deposito").length<CAPACIDADE_INVENTARIO.deposito?"deposito":null;
  if(!local)return negar("cheio","Mochila e depósito cheios. O saque não foi registrado; libere espaço primeiro.");
  const item:ItemInventario={id,ficha:ficha.id,local,favorito:false,origem:{...origem}};novo.itens.push(item);
  return {ok:true,status:"recebido",estado:novo,item};
}
/** Chamar somente no evento real de abate confirmado, jamais no render. O próprio item é recibo idempotente;
 * vendas/desmontagem futuras precisarão manter o recibo antes de remover a peça. A versão local não prova posse no servidor. */
export function registrarLootWilddraw(id:number|undefined,origem:OrigemLootWilddraw,contexto:ContextoLootWilddraw,storage:Armazenamento|undefined=storagePadrao()):ResultadoLootWilddraw{
  const atual=lerInventarioWilddraw(id,storage);
  if(!idValido(id)||!storage)return {ok:false,status:"invalido",estado:atual,motivo:"Entre na conta para guardar o saque."};
  if(!lerInventarioValidadoWilddraw(id,storage))return {ok:false,status:"falha",estado:atual,motivo:"Inventário ou histórico de compras inválido."};
  const forja=lerForjaRegionalValidadaWilddraw(id,storage);
  if(origemLootValida(origem)&&contexto.combateV3&&contexto.humano&&!contexto.ranqueado&&!contexto.evento&&["expedicao","sentinela"].includes(contexto.modo)&&forja.ok&&forja.desmontados.has(idLootWilddraw(origem)))return {ok:true,status:"duplicado",estado:atual};
  const r=concederLootWilddraw(atual,origem,contexto);if(!r.ok||r.status!=="recebido")return r;
  try{storage.setItem(chaveInventarioWilddraw(id),JSON.stringify(r.estado));if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO_INVENTARIO_WILDDRAW,{detail:id}));return r;}
  catch{return {ok:false,status:"falha",estado:atual,motivo:"Não foi possível guardar o saque neste aparelho."};}
}

export async function registrarLootProtegidoWilddraw(id:number|undefined,origem:OrigemLootWilddraw,contexto:ContextoLootWilddraw,storage:Armazenamento|undefined=storagePadrao(),lock:LockEconomiaWilddraw|undefined=lockEconomiaPadraoWilddraw()):Promise<ResultadoLootWilddraw>{
  const negar=()=>({ok:false as const,status:"falha" as const,motivo:"Saque pendente: inventário protegido indisponível.",estado:lerInventarioWilddraw(id,storage)});
  if(!idValido(id)||!storage||!lock)return negar();
  try{return await lock(chaveEconomiaWilddraw(id),()=>registrarLootWilddraw(id,origem,contexto,storage));}catch{return negar();}
}
type StatusRecompensa="invalido"|"falha"|"duplicado"|"recebido";
export type BloqueioRecompensaWilddraw=(nome:string,acao:()=>StatusRecompensa)=>Promise<StatusRecompensa>;
const bloqueioRecompensaPadrao:BloqueioRecompensaWilddraw=async(nome,acao)=>{
  const locks=globalThis.navigator?.locks;
  return locks?locks.request(nome,{mode:"exclusive"},acao):"falha";
};
/** Aceita o recibo emitido após a conclusão da simulação local e relê o ledger
 * sob exclusão mútua por conta. Sem trava, falha fechado e não sobrescreve. */
export async function registrarRecompensaCapituloWilddraw(id:number|undefined,recibo:ReciboCapituloWilddraw,storage:StorageRecompensasWilddraw|undefined=storagePadrao(),bloqueio:BloqueioRecompensaWilddraw=bloqueioRecompensaPadrao):Promise<StatusRecompensa>{
  if(!idValido(id)||!storage||!reciboCapituloValido(recibo)||recibo.conta!==id)return "invalido";
  guardarPendenciaRecompensaWilddraw(recibo,storage);
  try{
    return await bloqueio(chaveEconomiaWilddraw(id),()=>{
      if(!lerInventarioValidadoWilddraw(id,storage))return "falha";
      const status=gravarRecompensaCapituloWilddraw(id,recibo,storage);
      if(status==="recebido"||status==="duplicado")limparPendenciaRecompensaWilddraw(recibo,storage);
      if(status==="recebido"&&typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO_INVENTARIO_WILDDRAW,{detail:id}));
      return status;
    });
  }catch{return "falha";}
}

/** Reaplica somente provas locais que o motor já registrou antes de esperar a trava.
 * Não depende do checkpoint nem concede por abrir um capítulo. */
export async function recuperarRecompensasPendentesWilddraw(id?:number,storage:StorageRecompensasWilddraw|undefined=storagePadrao(),bloqueio:BloqueioRecompensaWilddraw=bloqueioRecompensaPadrao){
  if(!idValido(id)||!storage)return 0;
  let confirmadas=0;
  for(const r of lerPendenciasRecompensasWilddraw(id,storage)){
    const status=await registrarRecompensaCapituloWilddraw(id,r,storage,bloqueio);
    if(status==="recebido"||status==="duplicado")confirmadas++;
  }
  return confirmadas;
}
