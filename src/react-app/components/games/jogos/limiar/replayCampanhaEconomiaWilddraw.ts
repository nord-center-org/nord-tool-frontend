import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {DIRECOES,type Entrada} from "../../../../utils/games/bombas.ts";
import {aplicarCartaLimiar,criarLimiar,passoLimiar,especialEquipadoLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {fixarDificuldadeCapituloWilddraw} from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import {prepararConsequenciaArcoWilddraw} from "../../../../utils/games/consequenciaArcoWilddraw.ts";
import {inventarioInicialWilddraw} from "./dadosInventarioWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw} from "./atributosPermanentesWilddraw.ts";
import {registrarClasseDaCampanhaWilddraw} from "./classesHibridasWilddraw.ts";

/** Primeiro recorte de verificação econômica: Jardim, capítulo 1, equipamento inicial.
 * As regras vêm de um ticket do servidor, NÃO do snapshot, seed ou inventário do cliente.
 * Não verifica ranking, modo coop, loot, XP, melhorias adquiridas ou capítulos posteriores. */
export const VERSAO_REPLAY_ECONOMIA_WILDDRAW="campanha-inicial-v1" as const;
export const LIMITE_TICKS_ECONOMIA_WILDDRAW=60_000,LIMITE_QUADROS_ECONOMIA_WILDDRAW=30_000;
export type RegrasCampanhaEconomiaWilddraw={versao:typeof VERSAO_REPLAY_ECONOMIA_WILDDRAW;idPartida:string;raiz:number;sementeCombate:number;bioma:"jardim";capitulo:1};
export type QuadroCampanhaEconomiaWilddraw=[ticks:number,x:number,y:number,botoes:number,carta:string|null,especial:boolean];
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const invalido=()=>new Error("Replay econômico da campanha inválido.");
export function regrasCampanhaEconomiaValidas(v:unknown):v is RegrasCampanhaEconomiaWilddraw{
 return obj(v)&&Object.keys(v).length===6&&v.versao===VERSAO_REPLAY_ECONOMIA_WILDDRAW&&typeof v.idPartida==="string"&&/^[0-9a-f]{32}$/.test(v.idPartida)&&inteiro(v.raiz,0,0xffffffff)&&inteiro(v.sementeCombate,0,0xffffffff)&&v.bioma==="jardim"&&v.capitulo===1;
}
export function criarCampanhaEconomiaVerificavelWilddraw(regras:RegrasCampanhaEconomiaWilddraw):EstadoLimiar{
 if(!regrasCampanhaEconomiaValidas(regras))throw invalido();
 const e=criarLimiar({modo:"expedicao",bioma:regras.bioma,semente:regras.raiz,sementeCombate:regras.sementeCombate,
  capituloInicial:regras.capitulo,bots:[null],terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,fluxoV2:true,combateV3:true,
  impactoFlechaV1:true,subchefesV1:true,chefesFinaisV1:true,balanceamentoModoV1:true,defesaTipadaV1:true,raridadePoderV1:true,
  sinergiasPoderV1:true,classesHibridasV1:true,equilibrioLivreV1:true,elementosCombateV1:true,desafioOndaV1:true,limiteAtivosV1:true,
  especialEquipamentoV1:true,evolucaoPoderV1:true,objetivosCapituloV1:true,objetivosBiomaV1:true,
  ondasTaticasV1:true,objetivosBiomaAposAvancoV1:true,ondasTaticasAposAvancoV1:true,perigosCapituloV1:true});
 e.idPartidaSaldo=regras.idPartida;e.arcoNarrativoV1=true;
 const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,defesaTipadaV1:true,equilibrioLivreV1:true};
 const j=e.jogadores[0],aplicado=aplicarEquipamentoLocalWilddraw(j,inventarioInicialWilddraw(),new Map(),contexto);
 if(!aplicado)throw invalido();
 registrarClasseDaCampanhaWilddraw(e,j,{graus:{}},aplicado);fixarDificuldadeCapituloWilddraw(e);
 // Não configurar loot/recibos de capítulo/recorrentes: esse recorte credita apenas
 // moedas e diamantes efetivamente coletados pelo motor, sem inventar outros prêmios.
 return e;
}
const eixo=(x:number)=>Number.isFinite(x)?Math.round(Math.max(-1,Math.min(1,x))*127):0;
export function registrarQuadroCampanhaEconomiaWilddraw(q:QuadroCampanhaEconomiaWilddraw[],entrada:Entrada|undefined,carta:string|null,especial=false):QuadroCampanhaEconomiaWilddraw{
 const [dx,dy]=entrada?.direcao?DIRECOES[entrada.direcao]:[0,0];
 const x=eixo(entrada?.eixoX??dx),y=eixo(entrada?.eixoY??dy),b=Number(!!entrada?.a)+2*Number(!!entrada?.b),anterior=q.at(-1);
 if(!carta&&!especial&&anterior&&anterior[4]===null&&!anterior[5]&&anterior[1]===x&&anterior[2]===y&&anterior[3]===b){anterior[0]++;return anterior;}
 const novo:QuadroCampanhaEconomiaWilddraw=[1,x,y,b,carta,especial];q.push(novo);return novo;
}
export const terminouCampanhaEconomiaWilddraw=(e:EstadoLimiar)=>e.fase==="fim"||e.andar>1;
export function simularPassoCampanhaEconomiaWilddraw(e:EstadoLimiar,[,x,y,b,carta,especial]:QuadroCampanhaEconomiaWilddraw){
 if(terminouCampanhaEconomiaWilddraw(e))throw invalido();
 const j=e.jogadores[0];
 if(carta!==null){
  if(!e.ofertas[0]?.cartas.includes(carta))throw invalido();
  aplicarCartaLimiar(e,j,carta);
 }
 if(e.arcoNarrativoV1&&!e.arcoNarrativoFixadoV1&&e.fase==="batalha"&&(e.tempoCapitulo??0)===0)prepararConsequenciaArcoWilddraw(e,"nenhum");
 if(especial&&!especialEquipadoLimiar(e,j))throw invalido();
 passoLimiar(e,[{direcao:null,eixoX:x/127,eixoY:y/127,a:!!(b&1),b:!!(b&2)}],especial?0:undefined);
}
/** Resultado de receita só é liberado com uma partida encerrada; prefixos offline
 * podem ser guardados separadamente, mas não podem ser liquidados várias vezes. */
export function verificarReplayCampanhaEconomiaWilddraw(regras:RegrasCampanhaEconomiaWilddraw,quadros:unknown){
 if(!Array.isArray(quadros)||quadros.length<1||quadros.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw invalido();
 const e=criarCampanhaEconomiaVerificavelWilddraw(regras);let ticks=0;
 for(const q of quadros){
  if(!Array.isArray(q)||q.length!==6)throw invalido();
  const [n,x,y,b,c,esp]=q;
  if(!inteiro(n,1,LIMITE_TICKS_ECONOMIA_WILDDRAW-ticks)||!inteiro(x,-127,127)||!inteiro(y,-127,127)||!inteiro(b,0,3)||
   !(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c))||typeof esp!=="boolean"||esp&&n!==1)throw invalido();
  ticks+=n;
  for(let i=0;i<n;i++)simularPassoCampanhaEconomiaWilddraw(e,[n,x,y,b,c,esp]);
 }
 const j=e.jogadores[0],terminou=terminouCampanhaEconomiaWilddraw(e);
 if(!inteiro(j.moedas,0,1_000_000)||!inteiro(j.diamantes,0,1_000_000)||!inteiro(j.abates,0,1_000_000))throw invalido();
 return {terminou,capituloConcluido:e.andar>1,ticks,moedas:terminou?j.moedas:0,diamantes:terminou?j.diamantes:0,abates:terminou?j.abates:0};
}
