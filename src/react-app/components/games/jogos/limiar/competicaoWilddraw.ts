import {ehBiomaWilddraw,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import type {Dificuldade} from "../../../../utils/games/bombas.ts";

/**
 * Contrato PROPOSTO para competição versionada. Este módulo é puro e NÃO
 * autentica respostas, reserva tentativas, verifica replay ou entrega prêmio.
 * O backend autenticado é a única autoridade; o endpoint legado não satisfaz v2.
 */
export const CONTRATO_COMPETICAO_WILDDRAW="wilddraw-competicao-v2" as const;
export const PERFIL_COMPETITIVO_WILDDRAW="neutro-v1" as const;
export const MODOS_COMPETITIVOS_WILDDRAW=["expedicao","surto","selo","arena","objetivos","cerco","sentinela"] as const;
export type ModoCompetitivoWilddraw=typeof MODOS_COMPETITIVOS_WILDDRAW[number];
export const DIFICULDADES_COMPETITIVAS_WILDDRAW=["facil","medio","dificil"] as const satisfies readonly Dificuldade[];
export type RegraCompetitivaWilddraw=Readonly<{
  edicao:string;
  modo:ModoCompetitivoWilddraw;
  dificuldade:Dificuldade;
  versaoRegra:string;
  versaoMotor:string;
  bioma:BiomaLimiar;
  semente:number;
  limite:number|null;
  perfil:typeof PERFIL_COMPETITIVO_WILDDRAW;
}>;
const texto=(v:unknown,max=64):v is string=>typeof v==="string"&&v.length<=max&&/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(v);
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const objeto=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);
const tem=<T extends string>(valores:readonly T[],v:unknown):v is T=>typeof v==="string"&&valores.some(x=>x===v);
export function lerRegraCompetitivaWilddraw(v:unknown):RegraCompetitivaWilddraw|null{
  if(!objeto(v)||!texto(v.edicao)||!tem(MODOS_COMPETITIVOS_WILDDRAW,v.modo)||
     !tem(DIFICULDADES_COMPETITIVAS_WILDDRAW,v.dificuldade)||!texto(v.versaoRegra)||
     !texto(v.versaoMotor)||!ehBiomaWilddraw(v.bioma)||!inteiro(v.semente,0,0xffffffff)||
     !(v.limite===null||inteiro(v.limite,1,100000))||v.perfil!==PERFIL_COMPETITIVO_WILDDRAW)return null;
  return Object.freeze({edicao:v.edicao,modo:v.modo,dificuldade:v.dificuldade,versaoRegra:v.versaoRegra,
    versaoMotor:v.versaoMotor,bioma:v.bioma,semente:v.semente,limite:v.limite,perfil:v.perfil});
}
/** Tupla canônica, não concatenação ambígua. Alterações de versão, modalidade,
 * dificuldade OU parâmetros de simulação jamais compartilham a classificação. */
export function particaoRankingWilddraw(regra:RegraCompetitivaWilddraw):string{
  const r=lerRegraCompetitivaWilddraw(regra);
  if(!r)throw new TypeError("Regra competitiva inválida/incompleta");
  return JSON.stringify([CONTRATO_COMPETICAO_WILDDRAW,r.edicao,r.modo,r.dificuldade,
    r.versaoRegra,r.versaoMotor,r.bioma,r.semente,r.limite,r.perfil]);
}
const calendarioBrasilia=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit",calendar:"gregory",numberingSystem:"latn"});
function instante(v:unknown):number|null{
  // Nunca interpreta uma data local ambígua como hora do servidor.
  if(typeof v!=="string")return null;
  const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2}))$/.exec(v);
  if(!m)return null;
  const [ano,mes,dia,hora,minuto,segundo]=m.slice(1,7).map(Number);
  const dias=[31,ano%4===0&&(ano%100!==0||ano%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
  if(ano<100||mes<1||mes>12||dia<1||dia>dias[mes-1]||hora>23||minuto>59||segundo>59)return null;
  if(m[7]&&(Number(m[8])>14||Number(m[9])>59||Number(m[8])===14&&Number(m[9])!==0))return null;
  const n=Date.parse(v);return Number.isFinite(n)?n:null;
}
export function diaOficialBrasiliaWilddraw(agoraServidor:string):string{
  const n=instante(agoraServidor);
  if(n===null)throw new TypeError("Instante servidor inválido");
  const p=calendarioBrasilia.formatToParts(n);
  const parte=(t:Intl.DateTimeFormatPartTypes)=>p.find(x=>x.type===t)?.value??"";
  return parte("year")+"-"+parte("month")+"-"+parte("day");
}
/** Cota independe de modo/dificuldade/versão. Cada edição concede somente
 * uma tentativa oficial diária por jogador; trocar o filtro não cria outra. */
export function chaveCotaDiariaWilddraw(idUsuario:number,edicao:string,agoraServidor:string):string{
  if(!inteiro(idUsuario,1,Number.MAX_SAFE_INTEGER)||!texto(edicao))throw new TypeError("Conta/edição inválida");
  return JSON.stringify([idUsuario,edicao,diaOficialBrasiliaWilddraw(agoraServidor)]);
}

export type ReservaCompetitivaServidorWilddraw=Readonly<{
  contrato:typeof CONTRATO_COMPETICAO_WILDDRAW;
  idTentativa:string;
  idUsuario:number;
  regra:RegraCompetitivaWilddraw;
  particao:string;
  diaBrasilia:string;
  inicio:string;
  expiraEm:string;
  situacao:"ativa"|"finalizada"|"expirada";
}>;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Confere coerência estrutural da reserva já recebida de uma chamada
 * autenticada; NÃO prova a origem da resposta. O servidor revalida tudo. */
export function lerReservaCompetitivaWilddraw(v:unknown):ReservaCompetitivaServidorWilddraw|null{
  if(!objeto(v)||v.contrato!==CONTRATO_COMPETICAO_WILDDRAW||typeof v.idTentativa!=="string"||
     !UUID.test(v.idTentativa)||!inteiro(v.idUsuario,1,Number.MAX_SAFE_INTEGER)||
     typeof v.inicio!=="string"||typeof v.expiraEm!=="string"||typeof v.diaBrasilia!=="string"||typeof v.particao!=="string"||
     !tem(["ativa","finalizada","expirada"] as const,v.situacao))return null;
  const regra=lerRegraCompetitivaWilddraw(v.regra),ini=instante(v.inicio),fim=instante(v.expiraEm);
  if(!regra||ini===null||fim===null||fim<=ini||fim-ini>2*60*60*1000||
     v.particao!==particaoRankingWilddraw(regra)||v.diaBrasilia!==diaOficialBrasiliaWilddraw(v.inicio))return null;
  return Object.freeze({contrato:CONTRATO_COMPETICAO_WILDDRAW,idTentativa:v.idTentativa,idUsuario:v.idUsuario,
    regra,particao:v.particao,diaBrasilia:v.diaBrasilia,inicio:v.inicio,expiraEm:v.expiraEm,situacao:v.situacao});
}

export type IntencaoEntradaCompetitivaWilddraw=
  |{acao:"treinar";regra:RegraCompetitivaWilddraw;ranking:false;premio:false}
  |{acao:"solicitar-reserva";regra:RegraCompetitivaWilddraw;cota:string;particao:string}
  |{acao:"solicitar-retomada";idTentativa:string;regra:RegraCompetitivaWilddraw;particao:string}
  |{acao:"bloqueada";motivo:"regra-invalida"|"servidor-indisponivel"|"conta-invalida"|"edicao-encerrada"|"resposta-invalida"|"tentativa-usada"|"outra-particao";idTentativa?:string};

/**
 * Planeja UX, sem emitir tentativa oficial. Para oficial, a situação deve vir
 * do servidor autenticado v2, incluindo hora, edição ativa e reserva diária.
 * Um cliente não ganha nova chance alterando relógio, dificuldade ou versão.
 * Uma tentativa ainda ativa é retomável até seu vencimento (máximo 2h), mesmo
 * atravessando meia-noite, mas o servidor deve revalidar fechamento da edição.
 */
export function planejarEntradaCompetitivaWilddraw(op:{
  tipo:"treino"|"oficial";regra:unknown;idUsuario?:number;situacaoServidor?:unknown;
}):IntencaoEntradaCompetitivaWilddraw{
  const regra=lerRegraCompetitivaWilddraw(op.regra);
  if(!regra)return {acao:"bloqueada",motivo:"regra-invalida"};
  if(op.tipo==="treino")return {acao:"treinar",regra,ranking:false,premio:false};
  if(op.tipo!=="oficial")return {acao:"bloqueada",motivo:"resposta-invalida"};
  if(regra.edicao.startsWith("treino-"))return {acao:"bloqueada",motivo:"regra-invalida"};
  if(!inteiro(op.idUsuario,1,Number.MAX_SAFE_INTEGER))return {acao:"bloqueada",motivo:"conta-invalida"};
  const s=op.situacaoServidor;
  if(!objeto(s)||s.contrato!==CONTRATO_COMPETICAO_WILDDRAW)
    return {acao:"bloqueada",motivo:"servidor-indisponivel"};
  if(typeof s.agoraServidor!=="string"||instante(s.agoraServidor)===null||s.edicao!==regra.edicao||
     typeof s.edicaoAtiva!=="boolean"||typeof s.usouHoje!=="boolean"||!("reserva" in s))
    return {acao:"bloqueada",motivo:"resposta-invalida"};
  if(!s.edicaoAtiva)return {acao:"bloqueada",motivo:"edicao-encerrada"};
  const agora=instante(s.agoraServidor)!;
  const particao=particaoRankingWilddraw(regra);
  const dia=diaOficialBrasiliaWilddraw(s.agoraServidor);
  if(s.reserva!==null){
    const r=lerReservaCompetitivaWilddraw(s.reserva);
    if(!r||r.idUsuario!==op.idUsuario||r.regra.edicao!==regra.edicao||instante(r.inicio)!>agora)
      return {acao:"bloqueada",motivo:"resposta-invalida"};
    if(r.situacao==="ativa"&&instante(r.expiraEm)!>agora){
      if(r.particao!==particao)return {acao:"bloqueada",motivo:"outra-particao",idTentativa:r.idTentativa};
      return {acao:"solicitar-retomada",idTentativa:r.idTentativa,regra:r.regra,particao:r.particao};
    }
    if(r.diaBrasilia===dia)return {acao:"bloqueada",motivo:"tentativa-usada"};
  }
  if(s.usouHoje)return {acao:"bloqueada",motivo:"tentativa-usada"};
  return {acao:"solicitar-reserva",regra,cota:chaveCotaDiariaWilddraw(op.idUsuario,regra.edicao,s.agoraServidor),particao};
}

/** Separação de equipamento da conta e do kit obrigatório da própria regra.
 * A simulação deve criar atributos iniciais a partir da versão fixada pelo
 * servidor, nunca do inventário local. Cosméticos não alteram atributos. */
export function politicaEquipamentoCompetitivoWilddraw(){
  return Object.freeze({perfil:PERFIL_COMPETITIVO_WILDDRAW,aplicarInventarioConta:false,
    aplicarReliquiaConta:false,aplicarTalentosConta:false,aplicarConsumiveisConta:false,
    aplicarBonusParticipacao:false,permitirCosmeticoSemEfeito:true,creditarSaldoCampanha:false,
    desbloquearPremioLocal:false});
}

/** Constrói um pedido de simulação a partir da regra permitida, descartando
 * quaisquer campos externos da conta. Os números do kit inicial pertencem ao
 * motor/versionamento do servidor; este helper não inventa atributos. */
export function contextoNeutroCompetitivoWilddraw(regraServidor:unknown){
  const regra=lerRegraCompetitivaWilddraw(regraServidor);
  if(!regra)return null;
  return Object.freeze({regra,perfil:PERFIL_COMPETITIVO_WILDDRAW,
    kitInicial:"kit-definido-pela-versao-do-motor" as const,
    equipamentoDaConta:null,reliquiaDaConta:null,bonusDaConta:null,
    politica:politicaEquipamentoCompetitivoWilddraw()});
}
/** Guard de encaminhamento, não verificador de replay. Treino nunca cria
 * submissão; o cliente não envia pontos. A API deve recalcular o replay. */
export function prepararEnvioCompetitivoWilddraw(op:{
  tipo:"treino"|"oficial";idUsuario?:number;reservaServidor?:unknown;regra?:unknown;agoraServidor?:string;
}):{enviar:false}|{enviar:true;idTentativa:string;particao:string}{
  if(op.tipo!=="oficial"||!inteiro(op.idUsuario,1,Number.MAX_SAFE_INTEGER))return {enviar:false};
  const r=lerReservaCompetitivaWilddraw(op.reservaServidor),regra=lerRegraCompetitivaWilddraw(op.regra),agora=instante(op.agoraServidor);
  if(!r||!regra||regra.edicao.startsWith("treino-")||agora===null||r.idUsuario!==op.idUsuario||r.situacao!=="ativa"||
     r.particao!==particaoRankingWilddraw(regra)||instante(r.expiraEm)!<=agora||instante(r.inicio)!>agora)
    return {enviar:false};
  return {enviar:true,idTentativa:r.idTentativa,particao:r.particao};
}

/** Metadados para explicar o regulamento. O cliente NÃO determina vencedores,
 * limiares de participação ou concessão de itens; isso é fechamento server.
 * Limiares de desempenho precisam ser fixados/versionados pela edição. */
export function politicaPremiacaoCompetitivaWilddraw(tipo:"mensal"|"sazonal"){
  if(tipo!=="mensal"&&tipo!=="sazonal")throw new TypeError("Tipo de evento inválido");
  return Object.freeze({topo:tipo==="mensal"?3:5,participacao:"desempenho-verificado-servidor" as const,
    usoItens:"campanha" as const,efeitoRanking:false,autoridade:"servidor" as const});
}
