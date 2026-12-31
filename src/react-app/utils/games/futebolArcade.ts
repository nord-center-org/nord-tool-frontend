/** Futebol arcade 2.5D: movimento assistido, posse, passe/chute carregado, carrinho e gol de ouro. */
import type {Dificuldade,Direcao} from "./bombas.ts";
import { leituraBot, limitarBot, sorteBot } from "./perfisBot.ts";
export const FUT_TPS=60,FUT_TEMPO=120*FUT_TPS;
export type ModoFut="partida"|"copa"|"coop";
export type CampoFut="gramado"|"society"|"praia";
export interface AtletaFut{id:number;bot:Dificuldade|null;time:0|1;x:number;y:number;vx:number;vy:number;angulo:number;carga:number;recarga:number;pontos:number;vivo:boolean}
export interface EstadoFut{passo:number;restante:number;modo:ModoFut;campo:CampoFut;jogadores:AtletaFut[];bola:{x:number;y:number;vx:number;vy:number;dono:number|null};goleiros:[number,number];gols:[number,number];terminou:boolean;vencedor:number|null;golDeOuro:boolean; /** Passos da prorrogação, opcional para saves anteriores. */ ouro?:number}
export interface EntradaFut{x:number;y:number;chute:boolean;carrinho:boolean}
export function criarEstadoFut(op:{jogadores:number;modo:ModoFut;campo:CampoFut;bots?:(Dificuldade|null)[]}):EstadoFut{const humanos=Math.max(1,Math.min(8,op.jogadores));const extras=op.modo==="coop"?Math.max(2,humanos):Math.max(0,2-humanos);const n=humanos+extras;return{passo:0,restante:FUT_TEMPO,modo:op.modo,campo:op.campo,jogadores:Array.from({length:n},(_,id)=>{const bot=id>=humanos?"medio":op.bots?.[id]??null;const time=(op.modo==="coop"?(id<humanos?0:1):id%2) as 0|1;return{id,bot,time,x:time===1?.72:.28,y:.2+(id%4)*.18,vx:0,vy:0,angulo:time===1?Math.PI:0,carga:0,recarga:0,pontos:0,vivo:true};}),bola:{x:.5,y:.5,vx:0,vy:0,dono:null},goleiros:[.5,.5],gols:[0,0],terminou:false,vencedor:null,golDeOuro:false}}
function wrap(e:EstadoFut,time:0|1){const best=e.jogadores.filter(p=>p.time===time).sort((a,b)=>b.pontos-a.pontos)[0];return best?.id??null}
function encerrar(e:EstadoFut,time:0|1|null){e.terminou=true;e.vencedor=time===null?null:wrap(e,time)}
/** Resultado consumido pelo motor e pela Copa, inclusive desempate sem gol. */
export function resultadoFut(e: EstadoFut, vagas: number) {
  if (!e.terminou) return null;
  const time = e.vencedor === null ? null : e.jogadores.find(p => p.id === e.vencedor)?.time ?? null;
  const vencedores = time === null ? [] : e.jogadores.filter(p => p.time === time && p.id < vagas).map(p => p.id);
  return { vencedor: vencedores[0] ?? null, vencedores, time, pontos: e.jogadores.map(p => p.pontos) };
}
export function entradaFut(d:Direcao|null,x:number|undefined,y:number|undefined,a:boolean,b:boolean):EntradaFut{return{x:x??(d==="direita"?1:d==="esquerda"?-1:0),y:y??(d==="baixo"?1:d==="cima"?-1:0),chute:a,carrinho:b}}
/** The closest teammate presses; the others get open instead of chasing in a pack. */
export function pensarBotFut(e: EstadoFut, p: AtletaFut): EntradaFut {
  if (!p.bot || !p.vivo) return { x:0,y:0,chute:false,carrinho:false };
  const { perfil, janela, reage } = leituraBot(e.passo,p.id,p.bot);
  const { bola } = e;
  const dono = e.jogadores.find(j=>j.id===bola.dono);
  const proprio = dono?.id===p.id;
  const lado = p.time===0 ? 1 : -1;
  const gol = lado===1 ? .98 : .02;
  const d=Math.hypot(bola.x-p.x,bola.y-p.y);
  const pressiona=!e.jogadores.some(j=>j.vivo && j.id!==p.id && j.time===p.time && (
    Math.hypot(bola.x-j.x,bola.y-j.y) + .025 < d ||
    (Math.abs(Math.hypot(bola.x-j.x,bola.y-j.y)-d)<.025 && j.id<p.id)));
  const aberto = dono?.time===p.time || !pressiona;
  const ala = (Math.floor(p.id/2)%3 - 1)*.22;
  const mira = Math.sign(ala || lado)*(.07 + perfil.erro*.06) + Math.sin(e.passo/57+p.id*1.6)*perfil.erro*.045;
  const x = proprio ? gol : aberto ? .5+(bola.x-.5)*.54 + (dono?.time===p.time ? lado*.22 : -lado*.12) : bola.x;
  const y = proprio ? .5+mira : aberto ? .5+ala+(bola.y-.5)*.25 : bola.y;
  const ganhouBola = bola.dono===p.id;
  const chuta = ganhouBola && (p.carga>0 ? p.carga<13+Math.floor(p.id%5*2+perfil.erro*8) :
    reage && Math.abs(gol-p.x)<.2 && Math.abs(p.y-.5)<.24 && sorteBot(p.id,janela)<perfil.iniciativa);
  return { x:limitarBot((x-p.x)*4)*perfil.ritmo, y:limitarBot((y-p.y)*4)*perfil.ritmo,
    chute:chuta, carrinho:reage && dono?.time!==undefined && dono.time!==p.time && d<.05 &&
      p.recarga===0 && sorteBot(p.id,janela,2)<perfil.iniciativa };
}

export function passoFut(e0:EstadoFut,ins:EntradaFut[]):EstadoFut{if(e0.terminou)return e0;const e:EstadoFut={...e0,jogadores:e0.jogadores.map(p=>({...p})),bola:{...e0.bola},goleiros:[...e0.goleiros] as [number,number],gols:[...e0.gols] as [number,number]};e.passo++;if(!e.golDeOuro)e.restante--;
for(const p of e.jogadores){if(!p.vivo)continue;const q=p.bot?pensarBotFut({ ...e, jogadores:e0.jogadores },p):ins[p.id]??{x:0,y:0,chute:false,carrinho:false};
if(p.bot&&e.bola.dono!==p.id)p.carga=0;
p.angulo=Math.atan2(q.y||Math.sin(p.angulo),q.x||Math.cos(p.angulo));p.vx+=q.x*.00036;p.vy+=q.y*.00036;const sp=Math.hypot(p.vx,p.vy);if(sp>.004){p.vx*=.004/sp;p.vy*=.004/sp;}p.vx*=.84;p.vy*=.84;p.x=Math.max(.025,Math.min(.975,p.x+p.vx));p.y=Math.max(.04,Math.min(.96,p.y+p.vy));p.carga=q.chute?Math.min(90,p.carga+1):p.carga;p.recarga=Math.max(0,p.recarga-1);
if(q.carrinho&&p.recarga===0){p.recarga=90;const o=e.jogadores.find(x=>x.time!==p.time&&Math.hypot(x.x-p.x,x.y-p.y)<.05);if(o){o.vx+=(o.x-p.x)*.15;o.vy+=(o.y-p.y)*.15;if(e.bola.dono===o.id)e.bola.dono=p.id;}}
if(e.bola.dono===null&&Math.hypot(e.bola.x-p.x,e.bola.y-p.y)<.028)e.bola.dono=p.id;
if(e.bola.dono===p.id){if(!q.chute&&p.carga>0){const a=p.angulo,charge=p.carga;e.bola.dono=null;e.bola.x=p.x+Math.cos(a)*.035;e.bola.y=p.y+Math.sin(a)*.035;e.bola.vx=Math.cos(a)*(.009+charge*.00015);e.bola.vy=Math.sin(a)*(.009+charge*.00015);p.pontos+=10;p.carga=0;}else{e.bola.x=p.x+Math.cos(p.angulo)*.025;e.bola.y=p.y+Math.sin(p.angulo)*.025;}}
}
for(let t=0;t<2;t++)e.goleiros[t]=Math.max(.38,Math.min(.62,e.goleiros[t]+Math.sign(e.bola.y-e.goleiros[t])*.0025));
if(e.bola.dono===null){e.bola.x+=e.bola.vx;e.bola.y+=e.bola.vy;const fric=e.campo==="praia"?.985:.99;e.bola.vx*=fric;e.bola.vy*=fric;if(e.bola.y<.03||e.bola.y>.97){e.bola.y=Math.max(.03,Math.min(.97,e.bola.y));e.bola.vy=-e.bola.vy*(e.campo==="society"?.9:.7);}
const fadiga=e.golDeOuro&&e.modo==="copa"?Math.min(1,(e.ouro??0)/(40*FUT_TPS)):0,defesa=.1*(1-fadiga*.75);if((e.bola.x<.015||e.bola.x>.985)&&e.bola.y>.38&&e.bola.y<.62){const team=e.bola.x<.5?1:0,keeper=e.goleiros[team];if(Math.abs(e.bola.y-keeper)<defesa){e.bola.vx=-e.bola.vx*.65;}else{e.gols[team]++;for(const p of e.jogadores)if(p.time===team)p.pontos+=100;const golden=e.golDeOuro;e.bola={x:.5,y:.5,vx:0,vy:0,dono:null};if(golden){encerrar(e,team);return e;}}}
if(e.bola.x<0||e.bola.x>1){e.bola.x=.5;e.bola.y=.5;e.bola.vx=0;e.bola.vy=0;}}
if(e.golDeOuro&&e.modo==="copa"){
  e.ouro=(e.ouro??0)+1;
  // Regra da Copa de Natal: aos 60 s, decide quem levou a bola ao campo adversário.
  if(e.ouro>=60*FUT_TPS){encerrar(e,Math.abs(e.bola.x-.5)<1e-6?null:e.bola.x>.5?0:1);return e;}
}
if(e.restante<=0){if(e.gols[0]===e.gols[1]&&e.modo==="copa")e.golDeOuro=true;else encerrar(e,e.gols[0]===e.gols[1]?null:e.gols[0]>e.gols[1]?0:1);}
return e;}
