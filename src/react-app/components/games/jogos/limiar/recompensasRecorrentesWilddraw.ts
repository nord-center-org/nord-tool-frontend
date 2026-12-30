import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {ehBiomaWilddraw} from "./catalogoBiomasWilddraw.ts";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";

const zona="America/Sao_Paulo", limite=12000, max=(n:number,v:number)=>Number.isSafeInteger(n)&&n>=0&&n<=v;
const contaValida=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const idValido=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export const chaveRecorrentesWilddraw=(conta:number)=>"nord:wilddraw:recorrentes:v1:"+conta;
export const EVENTO_RECORRENTES_WILDDRAW="nord:wilddraw:recorrentes:alteradas";
export function diaRecorrentesWilddraw(data=new Date()){
 const partes=new Intl.DateTimeFormat("en-CA",{timeZone:zona,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(data);
 const p=(tipo:string)=>partes.find(x=>x.type===tipo)?.value??"";
 return `${p("year")}-${p("month")}-${p("day")}`;
}
function diaValido(d:unknown):d is string{if(typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const t=new Date(d+"T12:00:00Z");return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===d;}
export function semanaRecorrentesWilddraw(d:string){const t=new Date(d+"T12:00:00Z");t.setUTCDate(t.getUTCDate()-((t.getUTCDay()+6)%7));return t.toISOString().slice(0,10);}
type Visita={tipo:"visita";conta:number;dia:string};
type Partida={tipo:"partida";conta:number;dia:string;id:string;bioma:string;modo:"expedicao"|"surto";abates:number;passo:number;vitoria:boolean};
type Registro=Visita|Partida;
type Livro={v:1;registros:Registro[]};
type Progresso={partidas:number;abates:number;segundos:number;vitorias:number;biomas:Set<string>};
const progresso=():Progresso=>({partidas:0,abates:0,segundos:0,vitorias:0,biomas:new Set()});
function somar(p:Progresso,r:Partida){p.partidas++;p.abates+=r.abates;p.segundos+=Math.floor(r.passo/60);p.vitorias+=Number(r.vitoria);p.biomas.add(r.bioma);}
type Missao={id:string;titulo:string;meta:number;moedas:number;medir:(p:Progresso)=>number};
const diarias:Missao[]=[{id:"jogar",titulo:"Pelo reino",meta:1,moedas:10,medir:p=>p.partidas},{id:"abates",titulo:"Guardião da estrada",meta:12,moedas:15,medir:p=>p.abates},{id:"tempo",titulo:"Bravura em batalha",meta:120,moedas:15,medir:p=>p.segundos}];
const semanais:Missao[]=[{id:"jogar",titulo:"Companhia de aventureiros",meta:3,moedas:25,medir:p=>p.partidas},{id:"abates",titulo:"A ameaça dos portais",meta:90,moedas:35,medir:p=>p.abates},{id:"vitorias",titulo:"Vitória do reino",meta:1,moedas:30,medir:p=>p.vitorias}];
const conquistas:Missao[]=[{id:"abates",titulo:"Cem criaturas",meta:100,moedas:50,medir:p=>p.abates},{id:"jogar",titulo:"Veterano da estrada",meta:10,moedas:60,medir:p=>p.partidas},{id:"biomas",titulo:"Viajante dos mundos",meta:3,moedas:45,medir:p=>p.biomas.size}];
function registroValido(o:unknown,conta:number):o is Registro{
 if(!o||typeof o!=="object")return false;const r=o as Registro;
 if(r.conta!==conta||!diaValido(r.dia))return false;
 if(r.tipo==="visita")return Object.keys(r).length===3;
 return r.tipo==="partida"&&Object.keys(r).length===9&&idValido(r.id)&&ehBiomaWilddraw(r.bioma)&&["expedicao","surto"].includes(r.modo)&&max(r.abates,100000)&&r.abates>=1&&max(r.passo,60*60*24*60)&&r.passo>=1200&&typeof r.vitoria==="boolean";
}
export function lerLedgerRecorrentesWilddraw(conta:number,s:Pick<Storage,"getItem">):Livro|null{
 if(!contaValida(conta))return null;
 try{const raw=s.getItem(chaveRecorrentesWilddraw(conta)),l:unknown=raw===null?{v:1,registros:[]}:JSON.parse(raw);if(!l||typeof l!=="object")return null;const v=l as Livro;
  if(v.v!==1||Object.keys(v).length!==2||!Array.isArray(v.registros)||v.registros.length>limite)return null;
  const ids=new Set<string>();for(const r of v.registros){if(!registroValido(r,conta))return null;const k=r.tipo==="visita"?"visita:"+r.dia:r.id;if(ids.has(k))return null;ids.add(k);}return v;
 }catch{return null;}
}
function acumular(l:Livro){
 const visitas=new Set<string>(),dias=new Map<string,Progresso>(),semanas=new Map<string,Progresso>(),total=progresso();
 for(const r of l.registros){if(r.tipo==="visita"){visitas.add(r.dia);continue;}const w=semanaRecorrentesWilddraw(r.dia),d=dias.get(r.dia)??progresso(),s=semanas.get(w)??progresso();somar(d,r);somar(s,r);somar(total,r);dias.set(r.dia,d);semanas.set(w,s);}
 let moedas=visitas.size*10;for(const p of dias.values())for(const m of diarias)if(m.medir(p)>=m.meta)moedas+=m.moedas;for(const p of semanas.values())for(const m of semanais)if(m.medir(p)>=m.meta)moedas+=m.moedas;for(const m of conquistas)if(m.medir(total)>=m.meta)moedas+=m.moedas;
 return {visitas,dias,semanas,total,moedas};
}
/** Premio decorre do historico validado; nao existe botao que fabrica saldo, sequencia ou penalidade de ausencia. */
export function saldoRecorrentesWilddraw(conta:number,s:Pick<Storage,"getItem">){const l=lerLedgerRecorrentesWilddraw(conta,s);return l?acumular(l).moedas:0;}
export function consultarRecorrentesWilddraw(conta?:number,agora=new Date(),s:Pick<Storage,"getItem">|undefined=storagePadrao()){
 const dia=diaRecorrentesWilddraw(agora),semana=semanaRecorrentesWilddraw(dia),l=contaValida(conta)&&s?lerLedgerRecorrentesWilddraw(conta,s):null,a=acumular(l??{v:1,registros:[]});
 const cards=(ms:Missao[],p:Progresso)=>ms.map(({medir,...m})=>({...m,atual:Math.min(m.meta,medir(p)),recebida:medir(p)>=m.meta}));
 // A visita de hoje não apaga a última jornada anterior. Datas futuras não geram uma saudação falsa.
 const anterior=l?.registros.reduce<string|null>((d,r)=>r.dia<dia&&(!d||r.dia>d)?r.dia:d,null)??null;
 const diasEntre=anterior?(Date.parse(dia+"T12:00:00Z")-Date.parse(anterior+"T12:00:00Z"))/86400000:0;
 const permanentes=cards(conquistas,a.total);
 const retorno={deVolta:diasEntre>1,visitas:a.visitas.size,partidas:a.total.partidas,abates:a.total.abates,
  metasConcluidas:permanentes.filter(m=>m.recebida).length,metasTotal:permanentes.length};
 return {ok:!!l,dia,semana,moedas:a.moedas,visita:a.visitas.has(dia),diarias:cards(diarias,a.dias.get(dia)??progresso()),semanais:cards(semanais,a.semanas.get(semana)??progresso()),conquistas:permanentes,retorno};
}
type S=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length"|"removeItem">>;
const prefixoPendente=(c:number)=>"nord:wilddraw:recorrentes-pendentes:v1:"+c+":";
type Ambiente={storage?:S;lock?:LockEconomiaWilddraw;agora?:()=>Date};
function storagePadrao():S|undefined{try{return globalThis.localStorage;}catch{return undefined;}}
async function registrar(r:Registro,amb:Ambiente){
 const s=amb.storage??storagePadrao(),lock=amb.lock??lockEconomiaPadraoWilddraw();if(!s||!lock||!registroValido(r,r.conta))return false;
 const igual=(o:Registro)=>r.tipo==="visita"?o.tipo==="visita"&&o.dia===r.dia:o.tipo==="partida"&&o.id===r.id;
 try{return await lock(chaveEconomiaWilddraw(r.conta),()=>{const l=lerLedgerRecorrentesWilddraw(r.conta,s);if(!l)return false;const salvo=l.registros.find(igual);if(salvo&&JSON.stringify(salvo)===JSON.stringify(r))return true;
 let recibo=r;if(salvo){if(r.tipo!=="partida"||salvo.tipo!=="partida"||r.modo!==salvo.modo||r.bioma!==salvo.bioma)return false;
 if(r.passo<=salvo.passo&&r.abates<=salvo.abates&&(!r.vitoria||salvo.vitoria))return true;
 if(r.passo<salvo.passo||r.abates<salvo.abates||salvo.vitoria&&!r.vitoria)return false;
 recibo={...r,dia:salvo.dia};}
 if(!salvo&&l.registros.length>=limite)return false;const novo={v:1,registros:salvo?l.registros.map(o=>o===salvo?recibo:o):[...l.registros,recibo]};try{s.setItem(chaveRecorrentesWilddraw(r.conta),JSON.stringify(novo));}catch{/* confere resposta perdida */}const confirmado=lerLedgerRecorrentesWilddraw(r.conta,s)?.registros.find(igual);if(!confirmado||JSON.stringify(confirmado)!==JSON.stringify(recibo))return false;try{for(const evento of [EVENTO_RECORRENTES_WILDDRAW,"nord:wilddraw:reforcos:alterados"])globalThis.window?.dispatchEvent(new CustomEvent(evento,{detail:r.conta}));}catch{/* confirmado */}return true;});}catch{return false;}
}
export function registrarVisitaRecorrentesWilddraw(conta?:number,amb:Ambiente={}){return contaValida(conta)?registrar({tipo:"visita",conta,dia:diaRecorrentesWilddraw(amb.agora?.()??new Date())},amb):Promise.resolve(false);}
type Sessao={conta:number;id:string;bioma:string;agora:()=>Date;vitoria?:true;prova?:Partida};
const sessoes=new WeakMap<EstadoLimiar,Sessao>();
export function configurarRecorrentesWilddraw(e:EstadoLimiar,c:{conta?:number;local:number;previa:boolean;ranqueado:boolean;privada:boolean;evento:boolean;sentinela:boolean},agora=()=>new Date()){
 if(!contaValida(c.conta)||c.local!==0||c.previa||c.ranqueado||c.privada||c.evento&&!c.sentinela||!e.combateV3||!idValido(e.idPartidaSaldo)||e.jogadores.length!==1||e.jogadores[0].bot||e.fase==="fim"||!(e.modo==="expedicao"||e.modo==="surto"&&c.sentinela))return false;
 sessoes.set(e,{conta:c.conta,id:e.idPartidaSaldo,bioma:e.bioma,agora});return true;
}
/** Marcos de tempo real da simulacao; nao depende de uma derrota no modo infinito.
 * O mesmo ID aumenta os totais, nunca cria uma segunda partida. */
export function atualizarRecorrentesWilddraw(e:EstadoLimiar){const s=sessoes.get(e);if(!s||e.idPartidaSaldo!==s.id||e.jogadores.length!==1||e.jogadores[0].bot)return;
 const fim=e.fase==="fim",ant=s.prova,vitoria=!!(s.vitoria||ant?.vitoria||fim&&e.resultado===0||e.modo==="surto"&&e.chefes>0);if(!fim&&e.passo<(ant?.passo??0)+1200&&vitoria===!!ant?.vitoria)return;
 const r:Partida={tipo:"partida",conta:s.conta,dia:ant?.dia??diaRecorrentesWilddraw(s.agora()),id:s.id,bioma:s.bioma,modo:e.modo as Partida["modo"],abates:Math.max(ant?.abates??0,e.jogadores[0].abates??0),passo:e.passo,vitoria};
 if(registroValido(r,s.conta)&&(!ant||r.passo>=ant.passo))s.prova=r;
}
export function marcarVitoriaRecorrenteWilddraw(e:EstadoLimiar){const s=sessoes.get(e);if(s)s.vitoria=true;}
export const concluirRecorrentesWilddraw=atualizarRecorrentesWilddraw;
export function marcoRecorrentesWilddraw(e:EstadoLimiar){const p=sessoes.get(e)?.prova;return p?p.passo*2+Number(p.vitoria):0;}
export function cancelarRecorrentesWilddraw(e:EstadoLimiar){sessoes.delete(e);}
export async function registrarPartidaRecorrentesWilddraw(conta:number|undefined,e:EstadoLimiar,amb:Ambiente={}):Promise<"recebida"|"sem-prova"|"falha">{
 const r=sessoes.get(e)?.prova;if(!r||r.conta!==conta)return "sem-prova";
 const s=amb.storage??storagePadrao();if(!s)return "falha";const k=prefixoPendente(r.conta)+r.id;
 try{s.setItem(k,JSON.stringify(r));}catch{/* ainda tenta o livro atomico */}
 if(!await registrar(r,{...amb,storage:s}))return "falha";
 try{s.removeItem?.(k);}catch{/* recibo idempotente */}return "recebida";
}
export async function recuperarRecorrentesWilddraw(conta?:number,amb:Ambiente={}){
 const s=amb.storage??storagePadrao();if(!contaValida(conta)||!s)return;
 const prefix=prefixoPendente(conta),chaves:string[]=[];
 for(let i=0;i<(s.length??0);i++){const k=s.key?.(i);if(k?.startsWith(prefix)&&idValido(k.slice(prefix.length)))chaves.push(k);if(chaves.length>=128)break;}
 for(const k of chaves){try{const r:unknown=JSON.parse(s.getItem(k)??"null");if(!registroValido(r,conta)||r.tipo!=="partida"||prefix+r.id!==k)continue;if(await registrar(r,{...amb,storage:s}))s.removeItem?.(k);}catch{/* pendencia preservada */}}
}
