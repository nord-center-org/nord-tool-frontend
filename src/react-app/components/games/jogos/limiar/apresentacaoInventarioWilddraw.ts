import {ATRIBUTOS_EQUIPAMENTO,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,type FichaEquipamento,type ItemInventario,type InventarioWilddrawState,type RaridadeEquipamento} from "./dadosInventarioWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
const ROTULOS:Record<RaridadeEquipamento,string>={comum:"Comum",incomum:"Incomum",rara:"Rara",epica:"Épica"};
export function apresentacaoItemWilddraw(ficha:FichaEquipamento,item?:ItemInventario){
 const raridade=ficha.raridade??"comum";
 const bioma=BIOMAS_WILDDRAW.find(b=>b.id===ficha.bioma)?.nome;
 const fonte=ficha.fonte==="chefe"?"Chefe":ficha.fonte==="elite"?"Elite":undefined;
 return {raridade,rotulo:ROTULOS[raridade],origem:item?.companheiro?"Companhia regional"+(bioma?" · "+bioma:""):item?.forja?"Forja regional"+(bioma?" · "+bioma:""):item?.recompensa?"Recompensa de capítulo":item?.compra?(item.compra.tipo==="forja"?"Forja":"Mercador"):fonte&&bioma?fonte+" · "+bioma:"Kit inicial",capitulo:item?.recompensa?.capitulo??item?.origem?.capitulo};
}
/** Compara somente a peça que seria substituída, nunca soma inventário ou altera atributo real. */
export function compararEquipamentoWilddraw(estado:InventarioWilddrawState,item:ItemInventario){
 const ficha=fichaEquipamento(item.ficha);if(!ficha)return [];
 const atual=SLOTS_EQUIPAMENTO.find(([s])=>estado.equipados[s]===item.id)?.[0];
 return SLOTS_EQUIPAMENTO.filter(([s])=>encaixaEquipamento(ficha.tipo,s)&&s!==atual).map(([slot,nome])=>{
  const equipado=estado.itens.find(i=>i.id===estado.equipados[slot]),anterior=equipado&&fichaEquipamento(equipado.ficha);
  const linhas=ATRIBUTOS_EQUIPAMENTO.map(([id,rotulo])=>{const de=anterior?.atributos[id]??0,para=ficha.atributos[id]??0;return {id,rotulo,de,para,delta:para-de};}).filter(l=>l.de!==0||l.para!==0);
  return {slot,nome,equipado:anterior?.nome??"Espaço vazio",linhas};
 });
}
