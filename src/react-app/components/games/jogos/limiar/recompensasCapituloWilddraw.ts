import type {FichaEquipamento} from "./dadosInventarioWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {TICKS_CHEFE} from "../../../../utils/games/combateWilddraw.ts";

// Recompensas de campanha, distintas das peças exclusivas de elite/chefe.
export const EQUIPAMENTOS_RECOMPENSA:readonly FichaEquipamento[]=[
  {id:"amuleto-travessia",nome:"Amuleto da travessia",tipo:"amuleto",descricao:"Uma lembrança dos capítulos concluídos, gravada nas oficinas de viagem.",atributos:{vida:4,resistencia:1},raridade:"comum"},
  {id:"anel-merito",nome:"Anel do mérito",tipo:"anel",descricao:"Aro de cobre lavrado entregue aos viajantes que concluem uma jornada.",atributos:{dano:1,critico:1},raridade:"comum"},
  {id:"anel-abrigado",nome:"Anel do abrigo",tipo:"anel",descricao:"Pedra polida e aro de metal simples, oferecidos pelo guia após a travessia.",atributos:{defesa:1,esquiva:1},raridade:"comum"},
];
export type PremioConclusaoWilddraw={v:1;xp:number;moedas:number};
export const premioConclusaoWilddraw=(capitulo:number):PremioConclusaoWilddraw=>({v:1,xp:6+Math.min(10,Math.floor((capitulo-1)/5)*2),moedas:20+Math.min(40,(capitulo-1)*2)});
export type ReciboCapituloWilddraw={conta:number;capitulo:number;partida:string;vaga:number;bioma:string;tempo:number;passo:number;premio?:PremioConclusaoWilddraw};
export type StorageRecompensasWilddraw=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"length"|"key"|"removeItem">>;
const idsBiomas=new Set<string>(BIOMAS_WILDDRAW.map(b=>b.id));
export const fichaRecompensaWilddraw=(r:Pick<ReciboCapituloWilddraw,"capitulo">)=>EQUIPAMENTOS_RECOMPENSA[(r.capitulo-1)%EQUIPAMENTOS_RECOMPENSA.length];
export const idRecompensaWilddraw=(r:Pick<ReciboCapituloWilddraw,"capitulo">)=>"recompensa:capitulo:"+r.capitulo;
export const chaveRecompensasWilddraw=(conta:number)=>"nord:wilddraw:recompensas:v1:"+conta;
export function reciboCapituloValido(r:unknown):r is ReciboCapituloWilddraw{
  if(!r||typeof r!=="object")return false;const v=r as ReciboCapituloWilddraw;
  const chaves=Object.keys(r);if(chaves.length!==(v.premio===undefined?7:8)||chaves.some(k=>!["conta","capitulo","partida","vaga","bioma","tempo","passo","premio"].includes(k)))return false;
  if(v.premio!==undefined){const p=v.premio,esperado=premioConclusaoWilddraw(v.capitulo);if(!p||typeof p!=="object"||Object.keys(p).length!==3||p.v!==1||p.xp!==esperado.xp||p.moedas!==esperado.moedas)return false;}
  return Number.isSafeInteger(v.conta)&&v.conta>0&&Number.isSafeInteger(v.capitulo)&&v.capitulo>0&&
    typeof v.partida==="string"&&/^[0-9a-f]{32}$/.test(v.partida)&&Number.isInteger(v.vaga)&&v.vaga>=0&&v.vaga<=7&&idsBiomas.has(v.bioma)&&
    Number.isSafeInteger(v.tempo)&&v.tempo>=TICKS_CHEFE&&Number.isSafeInteger(v.passo)&&v.passo>=v.tempo;
}
export function mesmoReciboCapituloWilddraw(a:ReciboCapituloWilddraw,b:ReciboCapituloWilddraw){
  return a.conta===b.conta&&a.capitulo===b.capitulo&&a.partida===b.partida&&a.vaga===b.vaga&&a.bioma===b.bioma&&a.tempo===b.tempo&&a.passo===b.passo&&a.premio?.v===b.premio?.v&&a.premio?.xp===b.premio?.xp&&a.premio?.moedas===b.premio?.moedas;
}
export function lerRecompensasWilddraw(conta:number,storage:Pick<Storage,"getItem">):ReciboCapituloWilddraw[]|null{
  if(!Number.isSafeInteger(conta)||conta<=0)return null;
  try{
    const raw=storage.getItem(chaveRecompensasWilddraw(conta)),o=raw===null?{v:1,recibos:[]}:JSON.parse(raw);
    if(o?.v!==1||!Array.isArray(o.recibos)||o.recibos.length>10000)return null;
    const ids=new Set<number>(),recibos:ReciboCapituloWilddraw[]=[];
    for(const r of o.recibos){
      if(!reciboCapituloValido(r)||r.conta!==conta||ids.has(r.capitulo))return null;
      ids.add(r.capitulo);recibos.push(r);
    }
    return recibos;
  }catch{return null;}
}
/** O mesmo recibo que concede o item concede moedas; sem crédito em outro registro.
 * Recibos antigos não ganham moedas retroativamente. */
export function saldoConclusoesCapituloWilddraw(conta:number,storage:Pick<Storage,"getItem">){return (lerRecompensasWilddraw(conta,storage)??[]).reduce((s,r)=>Math.min(Number.MAX_SAFE_INTEGER,s+(r.premio?.moedas??0)),0);}
export function moedasConclusaoNaPartidaWilddraw(conta:number|undefined,partida:string|undefined,vaga:number,storage:Pick<Storage,"getItem">){
  if(!conta||!partida||!Number.isInteger(vaga)||vaga<0)return 0;
  return (lerRecompensasWilddraw(conta,storage)??[]).filter(r=>r.partida===partida&&r.vaga===vaga).reduce((s,r)=>Math.min(Number.MAX_SAFE_INTEGER,s+(r.premio?.moedas??0)),0);
}
/** Ledger local: o mesmo capítulo de outra tentativa nunca substitui o primeiro recibo.
 * Chamado pelo motor após a conclusão comprovada localmente; não é prova de posse no servidor.
 */
export function gravarRecompensaCapituloWilddraw(conta:number,r:ReciboCapituloWilddraw,storage:StorageRecompensasWilddraw){
  if(!reciboCapituloValido(r)||r.conta!==conta)return "invalido" as const;
  const recibos=lerRecompensasWilddraw(conta,storage);
  if(!recibos)return "falha" as const;
  if(recibos.some(a=>a.capitulo===r.capitulo))return "duplicado" as const;
  if(recibos.length>=10000)return "falha" as const;
  try{storage.setItem(chaveRecompensasWilddraw(conta),JSON.stringify({v:1,recibos:[...recibos,r]}));return "recebido" as const;}catch{return "falha" as const;}
}

const prefixoPendente=(conta:number)=>"nord:wilddraw:recompensa-pendente:v1:"+conta+":";
const chavePendente=(r:ReciboCapituloWilddraw)=>prefixoPendente(r.conta)+r.capitulo+":"+r.partida;
export function guardarPendenciaRecompensaWilddraw(r:ReciboCapituloWilddraw,storage:StorageRecompensasWilddraw){
  if(!reciboCapituloValido(r))return false;
  try{
    const chave=chavePendente(r);
    if(storage.getItem(chave)===null&&storage.key){
      let n=0;for(let i=0;i<(storage.length??0);i++)if(storage.key(i)?.startsWith(prefixoPendente(r.conta))&&++n>=1000)return false;
    }
    storage.setItem(chave,JSON.stringify(r));return true;
  }catch{return false;}
}
export function limparPendenciaRecompensaWilddraw(r:ReciboCapituloWilddraw,storage:StorageRecompensasWilddraw){
  try{storage.removeItem?.(chavePendente(r));}catch{/* ledger já garante idempotência */}
}
export function lerPendenciasRecompensasWilddraw(conta:number,storage:StorageRecompensasWilddraw):ReciboCapituloWilddraw[]{
  const pendentes:ReciboCapituloWilddraw[]=[];
  if(!Number.isSafeInteger(conta)||conta<=0||!storage.key)return pendentes;
  try{
    for(let i=0;i<(storage.length??0)&&pendentes.length<1000;i++){
      const k=storage.key(i);if(!k?.startsWith(prefixoPendente(conta)))continue;
      try{
        const r=JSON.parse(storage.getItem(k)??"null");
        if(reciboCapituloValido(r)&&r.conta===conta&&k===chavePendente(r))pendentes.push(r);
      }catch{/* entrada inválida não concede equipamento */}
    }
  }catch{/* storage indisponível */}
  return pendentes;
}
