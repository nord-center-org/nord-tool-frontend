import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {criarLimiar,aplicarCartaLimiar,passoLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {registrarQuadro,LIMITE_TICKS_EVENTO,type QuadroEvento} from "./replayEventoWilddraw.ts";
import {CONTRATO_COMPETICAO_WILDDRAW,PERFIL_COMPETITIVO_WILDDRAW,lerRegraCompetitivaWilddraw,particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
import type {Entrada} from "../../../../utils/games/bombas.ts";

/** Motor de competicao fechado: nao importa avatar, inventario, poderes, save,
 * saldo ou RNG do cliente. V1 e V3 continuam com seus respectivos pins. */
export const MOTOR_COMPETICAO_V2="wilddraw-competicao-motor-v2.1" as const;
export const REGRA_COMPETICAO_V2="evento-neutro-v2.1" as const;
const dificuldade={facil:{hp:115,vidaInimigos:.85},medio:{hp:100,vidaInimigos:1},dificil:{hp:85,vidaInimigos:1.2}} as const;
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
function invalido():never{throw Error("Replay competitivo V2 invalido.");}
/** Primeira fatia: modalidades finitas realmente ofertadas pelo calendario.
 * Nao autoriza arena, objetivos ou cerco infinito como se fossem o mesmo modo. */
export function regraCompeticaoV2Suportada(v:unknown):RegraCompetitivaWilddraw|null{
 const r=lerRegraCompetitivaWilddraw(v);
 if(!r||r.versaoMotor!==MOTOR_COMPETICAO_V2||r.versaoRegra!==REGRA_COMPETICAO_V2||!(r.modo==="selo"||r.modo==="surto")||!inteiro(r.limite,1,10))return null;
 return r;
}
export type SessaoCompeticaoV2Wilddraw={estado:EstadoLimiar;regra:RegraCompetitivaWilddraw;ticks:number;maiorId:number;encerrada:boolean;invalida:boolean};
function ajustarMonstros(x:SessaoCompeticaoV2Wilddraw){
 const f=dificuldade[x.regra.dificuldade].vidaInimigos;let maior=x.maiorId;
 for(const m of x.estado.monstros)if(m.id>x.maiorId){
  const max=Math.max(1,Math.round(m.max*f));m.vida=Math.min(max,m.vida*max/Math.max(1,m.max));m.max=max;maior=Math.max(maior,m.id);
 }
 x.maiorId=maior;
}
export function criarCompeticaoV2Wilddraw(v:unknown):SessaoCompeticaoV2Wilddraw{
 const r=regraCompeticaoV2Suportada(v);if(!r||!(r.modo==="selo"||r.modo==="surto")||r.limite===null)return invalido();
 const estado=criarLimiar({modo:r.modo,bioma:r.bioma,semente:r.semente,sementeCombate:r.semente,fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,bots:[null],evento:{id:"ranking-v2",nome:"Desafio oficial",edicao:r.edicao,limite:r.limite}});
 const j=estado.jogadores[0];j.hp=j.teto=dificuldade[r.dificuldade].hp;
 const x={estado,regra:r,ticks:0,maiorId:-1,encerrada:false,invalida:false};ajustarMonstros(x);return x;
}
export function passoCompeticaoV2Wilddraw(x:SessaoCompeticaoV2Wilddraw,q:QuadroEvento){
 if(x.encerrada||x.invalida||x.ticks>=LIMITE_TICKS_EVENTO)return invalido();
 const [,a,b,btn,carta]=q;
 try{
  const e=x.estado;
  if(carta!==null){if(!e.ofertas[0]?.cartas.includes(carta))return invalido();aplicarCartaLimiar(e,e.jogadores[0],carta);}
  passoLimiar(e,[{direcao:null,eixoX:a/127,eixoY:b/127,a:!!(btn&1),b:!!(btn&2)}]);x.ticks++;ajustarMonstros(x);
  // Cap competitivo de tempo, nao modifica o modo infinito casual.
  x.encerrada=e.fase==="fim"||x.ticks===LIMITE_TICKS_EVENTO;
 }catch(err){x.invalida=true;throw err;}
 return x.encerrada;
}
export function validarQuadrosCompeticaoV2Wilddraw(v:unknown,aceitaVazio=false):v is QuadroEvento[]{
 if(!Array.isArray(v)||v.length>LIMITE_TICKS_EVENTO||!v.length&&!aceitaVazio)return false;
 let ticks=0;for(const q of v){if(!Array.isArray(q)||q.length!==5)return false;const [n,a,b,btn,c]=q;
  if(!inteiro(n,1,LIMITE_TICKS_EVENTO-ticks)||!inteiro(a,-127,127)||!inteiro(b,-127,127)||!inteiro(btn,0,3)||!(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c)))return false;ticks+=n;}
 return true;
}
export function resultadoCompeticaoV2Wilddraw(x:SessaoCompeticaoV2Wilddraw){
 if(x.invalida||!inteiro(x.estado.jogadores[0].pontos,0,2147483647))return invalido();
 return {contrato:CONTRATO_COMPETICAO_WILDDRAW,particao:particaoRankingWilddraw(x.regra),perfil:PERFIL_COMPETITIVO_WILDDRAW,concluido:x.encerrada,pontuacao:x.encerrada?x.estado.jogadores[0].pontos:0};
}
export function criarGravadorCompeticaoV2Wilddraw(regra:unknown,prefixo:unknown=[]){
 if(!validarQuadrosCompeticaoV2Wilddraw(prefixo,true))return invalido();
 const x=criarCompeticaoV2Wilddraw(regra),quadros=prefixo.map(q=>[...q] as QuadroEvento);
 for(const q of quadros)for(let i=0;i<q[0];i++)passoCompeticaoV2Wilddraw(x,q);
 return {estado:x.estado,terminou:()=>x.encerrada,ticks:()=>x.ticks,
  passo(entrada:Entrada|undefined,carta:string|null){
   if(x.encerrada||x.invalida)return invalido();
   const q=registrarQuadro(quadros,entrada,carta);return passoCompeticaoV2Wilddraw(x,q);
  },
  checkpoint:()=>{if(x.invalida)return invalido();return quadros.map(q=>[...q] as QuadroEvento);},
  resultado:()=>resultadoCompeticaoV2Wilddraw(x)};
}
export function verificarReplayCompeticaoV2Wilddraw(regra:unknown,quadros:unknown){
 if(!validarQuadrosCompeticaoV2Wilddraw(quadros))return invalido();
 return criarGravadorCompeticaoV2Wilddraw(regra,quadros).resultado();
}
