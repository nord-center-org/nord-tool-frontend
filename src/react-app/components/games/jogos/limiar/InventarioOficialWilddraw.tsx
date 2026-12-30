import {useMemo,useState} from "react";
import {Shield,Package,Archive,LockKeyhole} from "lucide-react";
import type {PerfilEconomiaV2Wilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,type SlotEquipamento} from "./dadosInventarioWilddraw";
import {Arte} from "./InventarioWilddraw";

export type AcaoInventarioOficialWilddraw=
 |{tipo:"equipar";slot:SlotEquipamento;item:string}
 |{tipo:"desequipar";slot:SlotEquipamento}
 |{tipo:"mover";item:string;destino:"BOLSA"|"DEPOSITO"};
const SLOTS=SLOTS_EQUIPAMENTO.filter(([s])=>s!=="familiar"&&s!=="familiarEquip");
export default function InventarioOficialWilddraw({perfil,bloqueado,agir}:{perfil:PerfilEconomiaV2Wilddraw;bloqueado:boolean;agir:(a:AcaoInventarioOficialWilddraw)=>void}){
 const [local,setLocal]=useState<"BOLSA"|"DEPOSITO"|"PENDENTE">("BOLSA"),[escolhido,setEscolhido]=useState<string|null>(null);
 const itens=useMemo(()=>perfil.itens.filter(i=>i.local===local),[perfil.itens,local]);
 const item=itens.find(i=>i.id===escolhido),ficha=item?fichaEquipamento(item.ficha):undefined;
 const atribuicoes=Object.entries(perfil.equipados),equipado=!!item&&atribuicoes.some(([,id])=>id===item.id);
 const slotsDisponiveis=ficha?SLOTS.filter(([slot])=>encaixaEquipamento(ficha.tipo,slot)):[];
 const [preferido,setPreferido]=useState<SlotEquipamento|null>(null);
 const slot=slotsDisponiveis.find(([s])=>s===preferido)?.[0]??slotsDisponiveis[0]?.[0];
 return <details className="rounded-xl border border-amber-600/40 bg-[#1e1712] p-3">
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Shield size={16}/> Equipamentos oficiais ({perfil.itens.length})</summary>
  {bloqueado&&<p className="flex gap-2 items-center text-xs mt-2 text-amber-200"><LockKeyhole size={14}/> A carga fica congelada durante a tentativa.</p>}
  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
   {SLOTS.map(([s,rotulo])=>{const i=perfil.itens.find(i=>i.id===perfil.equipados[s]),f=i?fichaEquipamento(i.ficha):undefined;return <div key={s} className="rounded-lg border border-amber-800/70 p-2 flex items-center gap-2 min-w-0">
    <div className="w-9 h-9 shrink-0">{f?<Arte tipo={f.tipo} id={f.id}/>:<Shield className="text-amber-800/70" size={30}/>}</div>
    <div className="min-w-0"><p className="text-xs text-amber-200">{rotulo}</p><p className="text-xs break-words">{f?.nome??"Vazio"}</p>{f&&<button disabled={bloqueado} onClick={()=>agir({tipo:"desequipar",slot:s})} className="text-xs underline disabled:opacity-40">Retirar</button>}</div>
   </div>;})}
  </div>
  <div role="group" aria-label="Armazenamento oficial" className="flex gap-1 mt-3 flex-wrap">
   {([["BOLSA","Bolsa",Package],["DEPOSITO","Depósito",Archive],["PENDENTE","Pendente",LockKeyhole]] as const).map(([v,r,Icone])=><button key={v} aria-pressed={local===v} onClick={()=>{setLocal(v);setEscolhido(null);}} className={"flex gap-1 items-center text-xs rounded-lg px-3 py-2 border "+(local===v?"border-amber-300 bg-amber-950":"border-amber-900") }><Icone size={14}/>{r} ({perfil.itens.filter(i=>i.local===v).length})</button>)}
  </div>
  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3 max-h-56 overflow-y-auto" role="group" aria-label="Itens oficiais">
   {itens.map(i=>{const f=fichaEquipamento(i.ficha);return f&&<button key={i.id} data-item-oficial={i.id} aria-pressed={i.id===escolhido} onClick={()=>setEscolhido(i.id)} className={"p-2 rounded-lg border text-xs min-h-20 "+(i.id===escolhido?"border-amber-300 bg-amber-950":"border-amber-900")}>
    <div className="h-10 w-10 mx-auto"><Arte tipo={f.tipo} id={f.id}/></div><span className="block break-words">{f.nome}</span>{atribuicoes.some(([,id])=>id===i.id)&&<span className="block text-amber-300">Equipado</span>}</button>;})}
   {!itens.length&&<p className="col-span-full text-xs text-amber-100/70 p-2">Nenhum item neste local.</p>}
  </div>
  {item&&ficha&&<div className="rounded-lg border border-amber-800 p-3 mt-2">
   <h3 className="font-semibold text-sm text-amber-200">{ficha.nome}</h3><p className="text-xs">{ficha.descricao}</p>
   <div className="flex gap-2 flex-wrap mt-2">
    {!equipado&&local==="BOLSA"&&slot&&<><select aria-label="Slot oficial" value={slot} onChange={e=>setPreferido(e.target.value as SlotEquipamento)} className="text-xs rounded bg-[#33251a] p-2">{slotsDisponiveis.map(([s,r])=><option key={s} value={s}>{r}{perfil.equipados[s]?" (substituir)":""}</option>)}</select><button className="aq-gold" disabled={bloqueado} onClick={()=>agir({tipo:"equipar",slot,item:item.id})}>Equipar</button></>}
    {!equipado&&local==="BOLSA"&&<button className="aq-gold" disabled={bloqueado} onClick={()=>agir({tipo:"mover",item:item.id,destino:"DEPOSITO"})}>Guardar</button>}
    {!equipado&&local!=="BOLSA"&&<button className="aq-gold" disabled={bloqueado} onClick={()=>agir({tipo:"mover",item:item.id,destino:"BOLSA"})}>Retirar para bolsa</button>}
   </div>
  </div>}
 </details>;
}
