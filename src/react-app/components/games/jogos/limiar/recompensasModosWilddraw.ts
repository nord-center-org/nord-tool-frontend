import type {EstadoLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {lockEconomiaPadraoWilddraw} from "./lockEconomiaWilddraw.ts";
import {MODOS_PREMIOS_WILDDRAW,contaValida,inteiro,idValido,storagePadrao,chavePendente,maxEtapas,maxPontos,provaValida,combinar,guardar,type ModoPremioWilddraw,type Prova,type Ambiente} from "./ledgerPremiosModosWilddraw.ts";
export {MODOS_PREMIOS_WILDDRAW,premiosModosWilddraw,saldoPremiosModosWilddraw,temMaestriaModoWilddraw,recuperarPremiosModosWilddraw,type ModoPremioWilddraw} from "./ledgerPremiosModosWilddraw.ts";
type Sessao={conta:number;modo:ModoPremioWilddraw;partida:string;andar:number;prova?:Prova};
const sessoes=new WeakMap<EstadoLimiar,Sessao>();
function modoDo(e:EstadoLimiar):ModoPremioWilddraw|undefined{
 if(e.modo==="expedicao"&&!e.tituloEvento&&!e.capituloReplay&&!e.dificuldadeCapituloV1?.desafio)return "campanha";
 if(e.modo==="surto"&&e.cercoInfinito)return e.sentinela?"sentinela":e.missaoCercoV1?"cerco":undefined;
 if(e.modo==="objetivos"&&e.rotaObjetivos&&!e.tituloEvento)return "objetivos";
 if(e.modo==="selo"&&e.provaRelicarioV1&&!e.tituloEvento)return "relicario";
 if(e.modo==="arena"&&e.arenaPveV1&&!e.tituloEvento)return "arena";
}
/** Prova local: somente o próprio motor casual solo, nenhuma concessão a eventos, treino, espelhos ou economia oficial. */
export function configurarPremiosModosWilddraw(e:EstadoLimiar,c:{conta?:number;local:number;previa:boolean;ranqueado:boolean;privada:boolean;treino:boolean;desafio:boolean;evento?:string}){
 const modo=modoDo(e);
 if(!contaValida(c.conta)||c.local!==0||c.previa||c.ranqueado||c.privada||c.treino||c.desafio||!e.combateV3||!e.fluxoV2||e.jogadores.length!==1||e.jogadores[0].bot||!idValido(e.idPartidaSaldo)||!modo||e.fase==="fim"||c.evento!==undefined&&c.evento!=="sentinela"&&c.evento!=="cerco-infinito")return false;
 sessoes.set(e,{conta:c.conta,modo,partida:e.idPartidaSaldo,andar:e.andar});return true;
}
/** Chamado após passo real: avanço de etapa ou vitória final. A restauração não concede retroativos. */
export function observarPremiosModosWilddraw(e:EstadoLimiar){
 const s=sessoes.get(e);if(!s||s.partida!==e.idPartidaSaldo||s.modo!==modoDo(e)||e.jogadores.length!==1||e.jogadores[0].bot)return;
 const avance=e.andar>s.andar,final=e.fase==="fim"&&e.vitória;
 if(!avance&&!final)return;
 const etapas=Math.min(maxEtapas,final?e.andar:e.andar-1),pontos=Math.min(maxPontos,Math.max(0,Math.floor(e.jogadores[0].pontos)));
 s.andar=e.andar;
 if(!inteiro(etapas,maxEtapas)||!inteiro(pontos,maxPontos)||etapas<1)return;
 const p=MODOS_PREMIOS_WILDDRAW[s.modo],marca=combinar(s.prova,{etapas,pontos,maestria:etapas>=p.etapas[2]&&pontos>=p.pontos});
 s.prova={...marca,conta:s.conta,modo:s.modo,partida:s.partida};
}
export const marcoPremiosModosWilddraw=(e:EstadoLimiar)=>{const p=sessoes.get(e)?.prova;return p?String(p.etapas)+":"+p.pontos+":"+p.maestria:"";};
export async function registrarPremiosModosWilddraw(conta:number|undefined,e:EstadoLimiar,amb:Ambiente={}){
 const p=sessoes.get(e)?.prova,s=amb.storage??storagePadrao(),lock=amb.lock??lockEconomiaPadraoWilddraw();
 if(!p||p.conta!==conta||!s||!lock)return false;
 const k=chavePendente(p);try{const v:unknown=JSON.parse(s.getItem(k)??"null");if(provaValida(v)&&v.conta===p.conta&&v.modo===p.modo&&v.partida===p.partida)s.setItem(k,JSON.stringify({...p,...combinar(v,p)}));else s.setItem(k,JSON.stringify(p));}catch{/* tenta livro atômico */}
 if(!await guardar(p,s,lock))return false;
 try{if(s.getItem(k)===JSON.stringify(p))s.removeItem?.(k);}catch{/* registro idempotente */}return true;
}
