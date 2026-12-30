import {desafioMensalWilddraw} from "./eventosWilddraw.ts";
import {CONTRATO_COMPETICAO_WILDDRAW,PERFIL_COMPETITIVO_WILDDRAW,lerRegraCompetitivaWilddraw,particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
import {MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2,criarCompeticaoV2Wilddraw,passoCompeticaoV2Wilddraw,validarQuadrosCompeticaoV2Wilddraw,resultadoCompeticaoV2Wilddraw} from "./replayCompeticaoV2Wilddraw.ts";
import {registrarQuadro,LIMITE_TICKS_EVENTO,type QuadroEvento} from "./replayEventoWilddraw.ts";
import type {Entrada} from "../../../../utils/games/bombas.ts";

export const MOTOR_COMPETICAO_V22="wilddraw-competicao-motor-v2.2" as const;
export const REGRA_COMPETICAO_V22="evento-mensal-tematico-v2.2" as const;
type EfeitoMensal=Readonly<{nome:string;dano:number;movimento:number;vidaInimigos:number}>;
type TemaMensal=Readonly<{par:EfeitoMensal;impar:EfeitoMensal}>;
const efeito=(nome:string,dano:number,movimento:number,vidaInimigos:number):EfeitoMensal=>Object.freeze({nome,dano,movimento,vidaInimigos});
/** Each month has two alternating fixed stage rules, independent of account and
 * random buff rolls. The active rule modifies the same simulation as replay. */
const TEMAS:readonly TemaMensal[]=[
 {impar:efeito("Geada cortante",1.16,.82,1.08),par:efeito("Aurora veloz",.92,1.16,.92)},
 {impar:efeito("Máscara frágil",.86,1.18,.90),par:efeito("Sombras densas",1.08,.86,1.16)},
 {impar:efeito("Raízes fortes",1.24,.90,1.18),par:efeito("Heras corredoras",.92,1.22,.94)},
 {impar:efeito("Degelo instável",.88,1.10,1.04),par:efeito("Gelo restaurado",1.14,.80,.96)},
 {impar:efeito("Arco juramentado",1.30,.84,1.15),par:efeito("Voto de silêncio",.82,1.15,.85)},
 {impar:efeito("Brasas inquietas",1.12,1.08,1.22),par:efeito("Carvão frio",.90,.94,.88)},
 {impar:efeito("Sinos de inverno",.84,.92,.92),par:efeito("Gelo ressonante",1.18,1.04,1.22)},
 {impar:efeito("Monólitos fortes",1.10,.88,1.30),par:efeito("Pedra quebrada",.80,1.20,.84)},
 {impar:efeito("Raízes ancestrais",1.15,1.10,1.14),par:efeito("Passagem estreita",.92,.76,.94)},
 {impar:efeito("Cerco de gelo",.90,.86,.92),par:efeito("Vento da fortaleza",1.22,1.18,1.28)},
 {impar:efeito("Lua velada",.80,1.24,.86),par:efeito("Lua revelada",1.28,.90,1.25)},
 {impar:efeito("Colheita abundante",1.08,1.02,1.03),par:efeito("Últimos frutos",.94,1.14,1.18)},
];
function invalido():never{throw Error("Replay competitivo mensal V2.2 inválido.");}
export function regraCompeticaoV22Suportada(v:unknown):RegraCompetitivaWilddraw|null{
 const r=lerRegraCompetitivaWilddraw(v);
 if(!r||r.versaoMotor!==MOTOR_COMPETICAO_V22||r.versaoRegra!==REGRA_COMPETICAO_V22)return null;
 const m=/^mensal-(20[0-9]{2})-(0[1-9]|1[012])$/.exec(r.edicao);if(!m)return null;
 const c=desafioMensalWilddraw(new Date(Date.UTC(Number(m[1]),Number(m[2])-1,15,12)));
 if(c.evento.edicao!==r.edicao||c.modo!==r.modo||c.bioma!==r.bioma||c.evento.semente!==r.semente||c.evento.limite!==r.limite)return null;
 return r;
}
export function temaCompeticaoV22Wilddraw(r:RegraCompetitivaWilddraw,etapa:number){
 if(!regraCompeticaoV22Suportada(r)||!Number.isSafeInteger(etapa)||etapa<1)return invalido();
 return TEMAS[Number(r.edicao.slice(-2))-1][etapa%2===0?"par":"impar"];
}
export type SessaoCompeticaoV22Wilddraw={interno:ReturnType<typeof criarCompeticaoV2Wilddraw>;regra:RegraCompetitivaWilddraw;tema:TemaMensal;maiorIdTema:number;etapa:number};
function aplicarTema(x:SessaoCompeticaoV22Wilddraw){
 const e=x.interno.estado,etapa=Math.max(1,e.andar),t=x.tema[etapa%2===0?"par":"impar"];
 // Disable random replacements for this rule only, keeping the old pinned
 // engine unchanged. A stage rule covers the whole stage, not elapsed wall time.
 e.ultimaOndaModificada=e.onda??etapa;
 if(x.etapa!==etapa||!e.modificadorOnda||e.modificadorOnda.nome!==t.nome)e.modificadorOnda={nome:t.nome,tipo:t.dano<1||t.movimento<1?"debuff":"buff",ate:e.passo+LIMITE_TICKS_EVENTO+1,dano:t.dano,movimento:t.movimento};
 x.etapa=etapa;
 let maior=x.maiorIdTema;
 for(const m of e.monstros)if(m.id>x.maiorIdTema){
  const max=Math.max(1,Math.round(m.max*t.vidaInimigos));m.vida=Math.min(max,m.vida*max/Math.max(1,m.max));m.max=max;maior=Math.max(maior,m.id);
 }
 x.maiorIdTema=maior;
}
export function criarCompeticaoV22Wilddraw(v:unknown):SessaoCompeticaoV22Wilddraw{
 const r=regraCompeticaoV22Suportada(v);if(!r)return invalido();
 const interno=criarCompeticaoV2Wilddraw({...r,versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2});
 const x={interno,regra:r,tema:TEMAS[Number(r.edicao.slice(-2))-1],maiorIdTema:-1,etapa:0};aplicarTema(x);return x;
}
export function passoCompeticaoV22Wilddraw(x:SessaoCompeticaoV22Wilddraw,q:QuadroEvento){
 aplicarTema(x);const terminou=passoCompeticaoV2Wilddraw(x.interno,q);if(!terminou)aplicarTema(x);return terminou;
}
export function resultadoCompeticaoV22Wilddraw(x:SessaoCompeticaoV22Wilddraw){
 const v=resultadoCompeticaoV2Wilddraw(x.interno);
 return {...v,contrato:CONTRATO_COMPETICAO_WILDDRAW,perfil:PERFIL_COMPETITIVO_WILDDRAW,particao:particaoRankingWilddraw(x.regra)};
}
export function criarGravadorCompeticaoV22Wilddraw(regra:unknown,prefixo:unknown=[]){
 if(!validarQuadrosCompeticaoV2Wilddraw(prefixo,true))return invalido();
 const x=criarCompeticaoV22Wilddraw(regra),quadros=prefixo.map(q=>[...q] as QuadroEvento);
 for(const q of quadros)for(let i=0;i<q[0];i++)passoCompeticaoV22Wilddraw(x,q);
 return {estado:x.interno.estado,terminou:()=>x.interno.encerrada,ticks:()=>x.interno.ticks,
  passo(entrada:Entrada|undefined,carta:string|null){if(x.interno.encerrada||x.interno.invalida)return invalido();return passoCompeticaoV22Wilddraw(x,registrarQuadro(quadros,entrada,carta));},
  checkpoint:()=>{if(x.interno.invalida)return invalido();return quadros.map(q=>[...q] as QuadroEvento);},
  resultado:()=>resultadoCompeticaoV22Wilddraw(x)};
}
export function verificarReplayCompeticaoV22Wilddraw(regra:unknown,quadros:unknown){
 if(!validarQuadrosCompeticaoV2Wilddraw(quadros))return invalido();
 return criarGravadorCompeticaoV22Wilddraw(regra,quadros).resultado();
}
