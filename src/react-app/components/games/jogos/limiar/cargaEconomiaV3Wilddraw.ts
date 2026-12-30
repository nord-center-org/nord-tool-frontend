import {ATRIBUTOS_EQUIPAMENTO,EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,type AtributosEquipamento,type EquipamentoVisualWilddraw,type SlotEquipamento} from "./dadosInventarioWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA} from "./recompensasCapituloWilddraw.ts";
import {EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {atributosPecaAprimoradaWilddraw} from "./reforcosWilddraw.ts";
import {encaixesLiberadosWilddraw,encantoWilddraw,gemaWilddraw,type EncantoIdWilddraw,type GemaIdWilddraw,type VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {bonusDosAtributosWilddraw,type SnapshotEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";

/** Contrato interno proposto para um ticket novo (V3). Não é um comando do jogador.
 * O servidor deve congelar esta carga após verificar posse, reforços, gemas e recibos.
 * Não altera o verificador nem os tickets V1/V2 existentes. */
export type PecaOficialV3Wilddraw={ficha:string;nivel:number;encanto:EncantoIdWilddraw|null;gemas:readonly (GemaIdWilddraw|null)[]};
export type CargaOficialV3Wilddraw=Partial<Record<SlotEquipamento,PecaOficialV3Wilddraw>>;
const oficiais=new Set([...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_RECOMPENSA,...EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW].map(f=>f.id));
const slots=new Set<string>(SLOTS_EQUIPAMENTO.map(s=>s[0]).filter(s=>s!=="familiar"&&s!=="familiarEquip"));
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export function validarCargaOficialV3Wilddraw(v:unknown):CargaOficialV3Wilddraw|undefined{
 if(!obj(v)||!Object.hasOwn(v,"arco")||Object.keys(v).length>slots.size||Object.keys(v).some(s=>!slots.has(s)))return;
 const carga:CargaOficialV3Wilddraw={};
 for(const [slot,peca] of Object.entries(v)){
  if(!obj(peca)||Object.keys(peca).length!==4||typeof peca.ficha!=="string"||!oficiais.has(peca.ficha)||typeof peca.nivel!=="number"||!Number.isInteger(peca.nivel)||peca.nivel<0||peca.nivel>5||!Array.isArray(peca.gemas))return;
  const f=fichaEquipamento(peca.ficha);if(!f||!encaixaEquipamento(f.tipo,slot as SlotEquipamento)||peca.gemas.length!==encaixesLiberadosWilddraw(f,peca.nivel))return;
  const e=peca.encanto===null?null:encantoWilddraw(peca.encanto);if(e===undefined||e&&(peca.nivel<1||!e.tipos.includes(f.tipo)))return;
  const gemas:(GemaIdWilddraw|null)[]=[];for(const g of peca.gemas){const gema=g===null?null:gemaWilddraw(g);if(gema===undefined)return;gemas.push(gema?.id??null);}
  carga[slot as SlotEquipamento]={ficha:f.id,nivel:peca.nivel,encanto:e?.id??null,gemas};
 }
 return carga;
}
function somar(a:AtributosEquipamento,b:AtributosEquipamento){for(const [k] of ATRIBUTOS_EQUIPAMENTO)a[k]=(a[k]??0)+(b[k]??0);}
function atributosPeca(p:PecaOficialV3Wilddraw){
 const f=fichaEquipamento(p.ficha)!;const a:AtributosEquipamento={};
 const e=encantoWilddraw(p.encanto);if(e)somar(a,e.atributos);
 for(const id of p.gemas){const g=gemaWilddraw(id);if(g)somar(a,g.atributos);}
 return atributosPecaAprimoradaWilddraw(f,p.nivel,a);
}
/** Calcula apenas dados puros; a aplicação fica no mecanismo de criação do motor V3. */
export function snapshotCargaOficialV3Wilddraw(v:unknown):SnapshotEquipamentoWilddraw|undefined{
 const carga=validarCargaOficialV3Wilddraw(v);if(!carga)return;
 const aparencia:EquipamentoVisualWilddraw={},aprimoramentos:VisualAprimoramentosWilddraw={},a:AtributosEquipamento={},r:AtributosEquipamento={};
 for(const [slot] of SLOTS_EQUIPAMENTO){const p=carga[slot];if(!p)continue;aparencia[slot]=p.ficha;
  if(p.nivel>0)aprimoramentos[slot]={nivel:p.nivel,...(p.encanto?{encanto:p.encanto}:{}),gemas:p.gemas};
  const b=atributosPeca(p);if(slot!=="armaReserva")somar(a,b);if(slot!=="arco")somar(r,b);
 }
 const bonus=bonusDosAtributosWilddraw(a,true);
 return {v:1,vaga:0,aparencia,bonus,...(aparencia.armaReserva?{bonusPrincipal:bonus,bonusReserva:bonusDosAtributosWilddraw(r,true)}:{}),...(Object.keys(aprimoramentos).length?{aprimoramentos}:{})};
}
