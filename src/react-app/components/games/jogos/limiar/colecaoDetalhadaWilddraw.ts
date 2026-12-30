import {BIOMAS_BESTIARIO,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {lerDiarioCombateWilddraw} from "./registroDiarioCombateWilddraw.ts";
import {lerDescobertasWilddraw} from "./descobertasWilddraw.ts";
import {lerSegredosWilddraw} from "./registroSegredosWilddraw.ts";
import {lerSinergiasWilddraw} from "./sinergiasDescobertasWilddraw.ts";
import {lerForjaRegionalValidadaWilddraw} from "./dadosInventarioWilddraw.ts";
import {lerLedgerLojaWilddraw} from "./ledgerLojaWilddraw.ts";
import {lerLedgerRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW,nomeMaterialForjaWilddraw,MATERIAIS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {SINERGIAS_WILDDRAW} from "../../../../utils/games/sinergiasWilddraw.ts";
type S=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
export function colecaoDetalhadaWilddraw(conta?:number,s=storagePadrao()){
 const valido=typeof conta==="number"&&Number.isSafeInteger(conta)&&conta>0&&!!s;
 const combate=lerDiarioCombateWilddraw(conta,s),d=lerDescobertasWilddraw(conta,s),segredos=lerSegredosWilddraw(conta,s),fusoes=new Set(lerSinergiasWilddraw(conta,s)),vistos=new Set(d.mobs),poderes=new Set(d.poderes);
 const forja=valido?lerForjaRegionalValidadaWilddraw(conta!,s!):null,loja=valido?lerLedgerLojaWilddraw(conta!,s!):null,provas=valido?lerLedgerRecorrentesWilddraw(conta!,s!):null;
 const registros=provas?.registros.filter(r=>r.tipo==="partida")??[];
 const fabricados=forja?.ok?[...forja.fabricados.values()]:[];
 const arco=loja?.ok?loja.ledger.operacoes.filter(r=>r.tipo==="forja"&&r.produto==="arco-freixo").length:0;
 const receitas=[{id:"arco-freixo",nome:"Arco de freixo",quantidade:arco},...RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(r=>({id:r.id,nome:r.produto.nome,quantidade:fabricados.filter(f=>f.receitaId===r.id).length}))];
 const materiais:{id:string;nome:string;quantidade:number}[]=forja?.ok?MATERIAIS_FORJA_REGIONAIS_WILDDRAW.map(id=>({id,nome:nomeMaterialForjaWilddraw(id),quantidade:forja.materiais[id]})):[];
 if(loja?.ok)materiais.push({id:"madeira-freixo",nome:"Madeira de freixo",quantidade:loja.materiais["madeira-freixo"]},{id:"fio-linho",nome:"Fio de linho",quantidade:loja.materiais["fio-linho"]});
 const familias=BIOMAS_BESTIARIO.map(b=>{
   const fichas=FICHAS_BESTIARIO[b.id].map(f=>{const id=b.id+":"+f.id,n=combate.fichas.get(id)??{encontros:0,vitorias:0};return {id:f.id,nome:f.nome,visto:vistos.has(id),...n};});
   return {id:b.id,nome:b.nome,visitado:d.biomas.includes(b.id),vistos:fichas.filter(f=>f.visto).length,total:fichas.length,encontros:fichas.reduce((n,f)=>n+f.encontros,0),vitorias:fichas.reduce((n,f)=>n+f.vitorias,0),segredos:segredos.filter(r=>r.bioma===b.id).length,fichas};
 });
 return {ok:combate.ok,forjaOk:!!forja?.ok&&!!loja?.ok,partidasOk:!!provas,total:combate.total,partidas:registros.length,partidasVitoriosas:registros.filter(r=>r.vitoria).length,familias,receitas,materiais,poderes:CARTAS_LIMIAR.filter(c=>poderes.has(c.id)).map(c=>({id:c.id,nome:c.nome})),fusoes:SINERGIAS_WILDDRAW.filter(f=>fusoes.has(f.id)).map(f=>({id:f.id,nome:f.nome,cartas:f.cartas}))};
}
