import { type Ponto, type JogadorLimiar, type FonteLimiar, type EstadoLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { type Atributos } from "./cartasLimiar.ts";
import { type Dificuldade } from "./bombas.ts";
import { type ModoBalanceadoWilddraw } from "./balanceamentoModoWilddraw.ts";
import { type CategoriaFeedbackWilddraw } from "../../components/games/jogos/limiar/feedbackWilddraw.ts";
import { sortearModificadorWilddraw } from "./combateWilddraw.ts";
import { oferecerDesafioOndaWilddraw } from "./acontecimentoWilddraw.ts";
import { permitePoderNoLimiteWilddraw } from "./limitePoderesWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { obstaculosDestrutiveisWilddraw } from "./destruicaoWilddraw.ts";
import { pontoSeguroPerigosWilddraw } from "./perigosCapituloWilddraw.ts";

export const LARGURA_LIMIAR = 28, ALTURA_LIMIAR = 18;

export const perto=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);

export const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x));

export const soma=(p:JogadorLimiar,k:keyof Atributos)=>p.a[k]??0;

export const chanceEsquivaLimiar=(p:JogadorLimiar)=>Math.min(.4,soma(p,"esquiva"));

export const chanceCriticoLimiar=(p:JogadorLimiar,passo:number)=>Math.min(1,.05+soma(p,"crítico")+(p.frenesi>passo?.18:0));

export const multiplicadorPassoLimiar=(p:JogadorLimiar)=>1+Math.min(1,soma(p,"passo"));

export const viva=(j:JogadorLimiar)=>j.hp>0;

export const fonteCor:Record<FonteLimiar,string>={abertura:"#96eed8","nível":"#95d9fb",roleta:"#ffd283",vigia:"#dfa7fb","ônus":"#ff969b",orvalho:"#a1f5ad",arena:"#f0b9ff",guardiao:"#ffdaa2"};

export const COR_FONTE_LIMIAR=fonteCor;

export const TÍTULO_FONTE:Record<FonteLimiar,string>={abertura:"Talismã de partida","nível":"Novo nível",roleta:"Roda dos Ecos",vigia:"Vigia do Véu","ônus":"Guia do Ônus",orvalho:"Fonte do Orvalho",arena:"Sorteio da Arena",guardiao:"Recompensa do guardião"};

export function criarJogadorBaseLimiar(i:number, bot:Dificuldade|null):JogadorLimiar {
  return {id:i,bot,x:14+Math.cos(i*Math.PI/4)*2.3,y:12+Math.sin(i*Math.PI/4)*1.6,hp:100,teto:100,cargasEsquiva:2,cartas:[],a:{},infusões:[],aumentos:[],familiares:[],órbitas:[],elixires:[],
    nível:1,xp:0,pontos:0,abates:0,aAntes:false,bAntes:false,índice:0,fila:0,ritmo:0,passoParado:0,estáAndando:false,cdPulso:0,invulnerável:0,escudo:0,revives:0,quedouEm:0,resgate:0,
    bônusAbate:0,bônusAté:0,golpeAté:0,frenesi:0,sinal:0,dashAte:0,dashX:0,dashY:0,dashCd:0};
}

export function nota(e:EstadoLimiar,p:Ponto,texto:string,dono?:number,feedbackV1?:CategoriaFeedbackWilddraw){ e.eventos.push({tipo:"nota",x:p.x,y:p.y,texto,dono,...(feedbackV1?{feedbackV1}:{})}); }

export function curar(e:EstadoLimiar,j:JogadorLimiar,n:number){ if(!viva(j)||n<=0)return;const delta=Math.min(j.teto-j.hp,n);j.hp+=delta;if(delta>=1)e.eventos.push({tipo:"cura",x:j.x,y:j.y,dono:j.id,texto:String(Math.round(delta)),feedbackV1:"cura"}); }

export const permitePoderLimiar=(e:EstadoLimiar,j:JogadorLimiar,id:string)=>!e.limiteAtivosV1||!e.combateV3||e.modo!=="expedicao"||!!e.tituloEvento||!!j.bot||permitePoderNoLimiteWilddraw(j.cartas,id);

export function modoBalanceadoLimiar(e:EstadoLimiar):ModoBalanceadoWilddraw|undefined{
  if(!e.combateV3||!e.fluxoV2)return;
  if(e.modo==="surto"&&e.cercoInfinito&&e.sentinela&&e.tituloEvento==="Sentinela")return "sentinela";
  if(e.modo==="surto"&&e.cercoInfinito&&!e.sentinela&&e.tituloEvento==="Cerco")return "cerco";
  if(e.modo==="objetivos"&&e.rotaObjetivos&&!e.tituloEvento)return "objetivos";
  if(e.modo==="selo"&&e.provaRelicarioV1&&!e.tituloEvento)return "relicario";
}

export const seráChefe=(e:EstadoLimiar)=>e.modo==="expedicao"&&e.combateV3?false:e.modo==="expedicao"||e.cercoInfinito?e.andar%5===0:e.andar===e.limite||(!e.combateV3&&(e.modo==="surto"||e.modo==="selo")&&e.andar%4===0);

export function atualizarModificadorOnda(e:EstadoLimiar){
  const mod=sortearModificadorWilddraw(e.onda??1,e.passo,e.ultimaOndaModificada??0,e.rng);
  if(mod){e.modificadorOnda=mod;e.ultimaOndaModificada=e.onda;oferecerDesafioOndaWilddraw(e,mod);for(const j of e.jogadores)if(viva(j))nota(e,j,mod.nome,j.id,mod.tipo==="debuff"?"perigo":"info");}
}

export function seguroEmboscada(e:EstadoLimiar,p:Ponto){
  const mapa=mapaDaPartidaWilddraw(e);
  return p.x>=.55&&p.x<=LARGURA_LIMIAR-.55&&p.y>=.55&&p.y<=ALTURA_LIMIAR-.55&&(!mapa||mapa.anda(p.x,p.y,.55))&&
    e.jogadores.filter(viva).every(j=>perto(j,p)>=3.6)&&!e.monstros.some(m=>m.vida>0&&perto(m,p)<1.2)&&
    !obstaculosDestrutiveisWilddraw(e).some(o=>o.tipo==="pedra"&&perto(o,p)<o.r+.55)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,p);
}
