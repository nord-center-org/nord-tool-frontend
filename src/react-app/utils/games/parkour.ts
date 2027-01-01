/** Parkour 2.5D de corrida: simulação determinística, checkpoints, buffer de salto e dash aéreo. */
import type {Dificuldade,Direcao} from "./bombas.ts";
export const PARKOUR_TPS=60,PARKOUR_TEMPO=120*PARKOUR_TPS;
export type ModoParkour="corrida"|"copa"|"coop";
export type CursoParkour="templo"|"canyon"|"fabrica";
export interface ObstaculoParkour{x:number;tipo:"muro"|"fosso"|"serra"}
export interface CorredorParkour{id:number;bot:Dificuldade|null;x:number;altura:number;vy:number;velocidade:number;checkpoint:number;ultimaTerra:number;bufferSalto:number;dashAte:number;dashRecarga:number;penalidade:number;terminou:boolean;tempoChegada:number|null;pontos:number}
export interface EstadoParkour{passo:number;restante:number;modo:ModoParkour;curso:CursoParkour;jogadores:CorredorParkour[];obstaculos:ObstaculoParkour[];terminou:boolean;vencedor:number|null}
export interface EntradaParkour{x:number;jump:boolean;dash:boolean}
const CHECKS=[.3,.62,.88],OBSTACULOS:ObstaculoParkour[]=[{x:.18,tipo:"fosso"},{x:.36,tipo:"muro"},{x:.52,tipo:"serra"},{x:.69,tipo:"fosso"},{x:.84,tipo:"muro"}];
export function criarEstadoParkour(op:{jogadores:number;modo:ModoParkour;curso:CursoParkour;bots?:(Dificuldade|null)[]}):EstadoParkour{return{passo:0,restante:PARKOUR_TEMPO,modo:op.modo,curso:op.curso,terminou:false,vencedor:null,obstaculos:OBSTACULOS.map(x=>({...x})),jogadores:Array.from({length:Math.max(1,Math.min(8,op.jogadores))},(_,id)=>({id,bot:op.bots?.[id]??null,x:0,altura:0,vy:0,velocidade:0,checkpoint:0,ultimaTerra:0,bufferSalto:0,dashAte:0,dashRecarga:0,penalidade:0,terminou:false,tempoChegada:null,pontos:0}))}}
export function entradaParkour(d:Direcao|null,x:number|undefined,a:boolean,b:boolean):EntradaParkour{return{x:x===undefined?(d==="direita"?1:d==="esquerda"?-1:0):Number.isFinite(x)?x:0,jump:a||d==="cima",dash:b}}
const PERFIL_PARKOUR: Record<Dificuldade, { ritmo: number; antecipa: number; erro: number }> = {
  facil: { ritmo: .81, antecipa: 12, erro: 3 },
  medio: { ritmo: .92, antecipa: 14, erro: 2 },
  dificil: { ritmo: 1, antecipa: 14, erro: .65 },
};

function alturaObstaculo(o: ObstaculoParkour) {
  return o.tipo === "muro" ? .12 : o.tipo === "serra" ? .07 : .035;
}

/** Escolhe o ponto do salto pela velocidade, altura do obstáculo e ritmo individual. */
export function pensarBotParkour(e: EstadoParkour, p: CorredorParkour): EntradaParkour {
  if (!p.bot || p.terminou || p.penalidade > 0) return { x: 0, jump: false, dash: false };
  const nivel = p.bot;
  const perfil = PERFIL_PARKOUR[nivel];
  const ritmo = perfil.ritmo - (.5 + .5 * Math.sin(e.passo / 33 + p.id * 2.3)) * (nivel === "dificil" ? .035 : .08);
  const obstaculo = e.obstaculos.find(o => o.x >= p.x);
  if (!obstaculo) return { x: ritmo, jump: false, dash: false };
  const distancia = obstaculo.x - p.x;
  const noChao = p.altura <= .0001;
  const erro = Math.sin(p.id * 13.1 + obstaculo.x * 102.9) * perfil.erro;
  const alturaMinima = alturaObstaculo(obstaculo);
  const antecedencia = perfil.antecipa + erro + (obstaculo.tipo === "muro" ? 3 : obstaculo.tipo === "serra" ? 1 : 0);
  const velocidadeBase = .0022 * ritmo;
  const jump = noChao && distancia <= velocidadeBase * antecedencia;
  // Nunca dá dash no chão rumo ao obstáculo: espera ganhar altura suficiente.
  const dash = !noChao && e.passo >= p.dashRecarga && (nivel === "dificil" || nivel === "medio" && obstaculo.tipo === "fosso")
    && p.altura > alturaMinima + .025 && p.vy > 0 && distancia > 0 && distancia < .055;
  return { x: ritmo, jump, dash };
}

export function passoParkour(e0:EstadoParkour,ins:EntradaParkour[]):EstadoParkour{if(e0.terminou)return e0;const e:EstadoParkour={...e0,jogadores:e0.jogadores.map(p=>({...p}))};e.passo++;e.restante--;
for(const p of e.jogadores){if(p.terminou)continue;let input=ins[p.id]??{x:0,jump:false,dash:false};
if(p.bot)input=pensarBotParkour(e,p);
if(p.penalidade>0){p.penalidade--;continue;}
if(input.jump)p.bufferSalto=8;else p.bufferSalto=Math.max(0,p.bufferSalto-1);
const noChao=p.altura<=0.0001;if(noChao){p.altura=0;p.vy=0;p.ultimaTerra=e.passo;p.dashRecarga=Math.min(p.dashRecarga,e.passo);}
if(p.bufferSalto>0&&(noChao||e.passo-p.ultimaTerra<=6)){p.vy=.018;p.bufferSalto=0;}
if(input.dash&&p.dashRecarga<=e.passo){p.dashAte=e.passo+18;p.dashRecarga=e.passo+90;}
p.vy-=.00065;p.altura=Math.max(0,p.altura+p.vy);
const eixo=Number.isFinite(input.x)?input.x:0;const speed=eixo===0?.0012:Math.max(-.0008,Math.min(.0035,eixo*.0022));p.velocidade=speed*(p.dashAte>e.passo?2.5:1);const antes=p.x;p.x=Math.max(0,p.x+p.velocidade);
for(const o of e.obstaculos){if(antes<=o.x&&p.x>=o.x&&p.altura<alturaObstaculo(o)){p.x=Math.max(p.checkpoint,o.x-.07);p.altura=0;p.vy=0;p.penalidade=120;p.pontos=Math.max(0,p.pontos-50);break;}}
for(const c of CHECKS)if(antes<c&&p.x>=c)p.checkpoint=c;
p.pontos+=Math.round(Math.max(0,p.velocidade)*10000);if(p.x>=1){p.x=1;p.terminou=true;p.tempoChegada=e.passo;p.pontos+=500;}
}
const fin=e.jogadores.filter(p=>p.terminou).sort((a,b)=>(a.tempoChegada??Infinity)-(b.tempoChegada??Infinity));
if(e.modo==="coop"&&e.jogadores.every(p=>p.terminou)){e.terminou=true;e.vencedor=0;}
else if(e.modo!=="coop"&&fin.length){e.terminou=true;e.vencedor=fin[0].id;}
else if(e.restante<=0){e.terminou=true;e.vencedor=[...e.jogadores].sort((a,b)=>b.x-a.x||b.pontos-a.pontos)[0]?.id??null;}
return e;}

/** O placar de avanço da simulação permanece; solo e coop não ganham vitória sem concluir o percurso. */
export function resultadoParkour(e:EstadoParkour){
 if(!e.terminou)return null;
 const todos=e.jogadores.every(j=>j.terminou),coop=e.modo==="coop",solo=e.jogadores.length===1;
 return {vencedor:(coop||solo)&&!todos?null:e.vencedor,vencedores:coop?(todos?e.jogadores.map(j=>j.id):[]):undefined,pontos:e.jogadores.map(j=>j.pontos)};
}
