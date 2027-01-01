/** Regras puras de quebra-blocos arcade. Cada vaga joga numa pista compartilhada e independente. */
import type { Direcao, Dificuldade } from "./bombas.ts";
import { perfilNpc } from "./perfilNpc.ts";

export const ARK_TPS=60;
export const ARK_DURACAO=120*ARK_TPS;
export type ModoArkanoid="duelo"|"muralha"|"copa";
export interface BolaArk {x:number;y:number;vx:number;vy:number;presa:boolean;perfurante:boolean}
export interface BlocoArk {x:number;y:number;hp:number;indestrutivel:boolean}
export interface JogadorArk {id:number;paddle:number;largura:number;bolas:BolaArk[];blocos:BlocoArk[];pontos:number;vidas:number;vivo:boolean;laserAte:number;expandidoAte:number}
export interface EstadoArk {passo:number;restante:number;modo:ModoArkanoid;jogadores:JogadorArk[];terminou:boolean;vencedor:number|null;evento:string}
export interface EntradaArk {x:number;acao:boolean}
function blocos(nivel=0):BlocoArk[]{const a:BlocoArk[]=[];for(let r=0;r<5;r++)for(let c=0;c<9;c++){const ind=(r===0&&c%4===0);a.push({x:.08+c*.105,y:.12+r*.065,hp:ind?0:1+(r<2&&c%3===0?1:0)+(nivel%3===2&&r===0?1:0),indestrutivel:ind});}return a;}
function bolaInicial():BolaArk{return{x:.5,y:.86,vx:0,vy:0,presa:true,perfurante:false};}
export function criarEstadoArk(op:{jogadores:number;modo:ModoArkanoid}):EstadoArk{const n=Math.max(1,Math.min(8,Math.floor(op.jogadores)||1));return{passo:0,restante:ARK_DURACAO,modo:op.modo,jogadores:Array.from({length:n},(_,id)=>({id,paddle:.5,largura:.18,bolas:[bolaInicial()],blocos:blocos(),pontos:0,vidas:3,vivo:true,laserAte:0,expandidoAte:0})),terminou:false,vencedor:null,evento:"Rebata a esfera e limpe a formação!"};}
export const formacaoLimpaArk=(p:JogadorArk):boolean=>p.blocos.every(b=>b.hp===0||b.indestrutivel);
function fim(e:EstadoArk){e.terminou=true;const top=[...e.jogadores].sort((a,b)=>b.pontos-a.pontos||b.vidas-a.vidas||a.id-b.id)[0];e.vencedor=top?.id??null;e.evento="Fim da rodada";}
export function passoArk(e0:EstadoArk,inputs:EntradaArk[]):EstadoArk{if(e0.terminou)return e0;const e:EstadoArk={...e0,jogadores:e0.jogadores.map(p=>({...p,bolas:p.bolas.map(b=>({...b})),blocos:p.blocos.map(b=>({...b}))}))};e.passo++;e.restante--;
for(const p of e.jogadores){if(!p.vivo)continue;
const jaLimpa=formacaoLimpaArk(p);
// A Copa é cronometrada; uma formação limpa fica encerrada sem penalizar as vidas restantes.
if(e.modo==="copa"&&jaLimpa)continue;
const input=inputs[p.id]??{x:0,acao:false};const eixo=Number.isFinite(input.x)?Math.max(-1,Math.min(1,input.x)):0;p.paddle=Math.max(p.largura/2,Math.min(1-p.largura/2,p.paddle+eixo*.018));if(e.passo>=p.expandidoAte)p.largura=.18;
for(const b of p.bolas){if(b.presa&&input.acao){b.presa=false;b.vx=(p.id%2?-.003:.003);b.vy=-.009;}
if(b.presa){b.x=p.paddle;b.y=.86;continue;}b.x+=b.vx;b.y+=b.vy;if(b.x<.025||b.x>.975){b.x=Math.max(.025,Math.min(.975,b.x));b.vx=-b.vx;}if(b.y<.06){b.y=.06;b.vy=Math.abs(b.vy);}
if(b.vy>0&&b.y>.84&&b.y<.91&&Math.abs(b.x-p.paddle)<p.largura/2+.018){const off=(b.x-p.paddle)/(p.largura/2);b.vx=Math.max(-.012,Math.min(.012,off*.009));b.vy=-Math.max(.007,Math.sqrt(.00015-b.vx*b.vx));}
let hit=false;for(const brick of p.blocos){if(brick.hp===0&&brick.indestrutivel===false)continue;if(b.x>brick.x-.047&&b.x<brick.x+.047&&b.y>brick.y-.02&&b.y<brick.y+.02){if(!brick.indestrutivel){brick.hp--;if(brick.hp===0)p.pontos+=10;}if(!b.perfurante)b.vy=-b.vy;hit=true;break;}}if(hit)continue;}
p.bolas=p.bolas.filter(b=>b.y<1.03);if(!p.bolas.length){p.vidas--;if(p.vidas<=0)p.vivo=false;else p.bolas=[bolaInicial()];}
if(p.vivo&&!jaLimpa&&formacaoLimpaArk(p))p.pontos+=250;
}
if(e.modo==="muralha"){
 const n=e.jogadores[0]?.blocos.length??0;
 for(let k=0;k<n;k++){const alvos=e.jogadores.map(p=>p.blocos[k]).filter(Boolean);const menor=alvos.filter(b=>!b.indestrutivel).reduce((m,b)=>Math.min(m,b.hp),Infinity);if(Number.isFinite(menor))for(const p of e.jogadores){const b=p.blocos[k];if(b&&!b.indestrutivel)b.hp=menor;}}
}
const acabou=e.modo==="muralha"
 ? e.jogadores.every(formacaoLimpaArk)
 : e.jogadores.some(p=>p.vivo&&formacaoLimpaArk(p));
if(e.jogadores.every(p=>!p.vivo)||e.restante<=0||(e.modo!=="copa"&&acabou))fim(e);return e;}
export function entradaArk(direcao:Direcao|null,eixoX:number|undefined,acao:boolean):EntradaArk{return{x:typeof eixoX==="number"&&Number.isFinite(eixoX)?eixoX:(direcao==="direita"?1:direcao==="esquerda"?-1:0),acao};}


export interface MemoriaArkNpc { proxima: number; alvo: number; guardouDesde: number | null }
export const memoriaArkNpc = (): MemoriaArkNpc => ({ proxima: 0, alvo: .5, guardouDesde: null });

/** Local de retorno com rebotes laterais. A decisão só usa bolas visíveis e é revista por intervalos. */
export function preverRetornoArk(b: BolaArk): number {
 const t = b.vy > .0001 ? Math.max(0, Math.min(180, (.845 - b.y) / b.vy)) : 0;
 const min = .025, largura = .95, periodo = largura * 2;
 const x = ((b.x + b.vx * t - min) % periodo + periodo) % periodo;
 return min + (x < largura ? x : periodo - x);
}

export function entradaNpcArk(p: JogadorArk, passo: number, nivel: Dificuldade, m: MemoriaArkNpc): EntradaArk {
 const perfil = perfilNpc(p.id, nivel);
 if (!p.vivo || !p.bolas.length) return { x: 0, acao: false };
 const servico = p.bolas.some(b => b.presa);
 if (servico) m.guardouDesde ??= passo;
 else m.guardouDesde = null;
 if (passo >= m.proxima) {
  const bola = p.bolas.filter(b => !b.presa && b.vy > 0).sort((a,b) => (.845-a.y)/a.vy - (.845-b.y)/b.vy)[0];
  const preferencia = perfil.estilo * (.04 + (1 - perfil.precisao) * .06);
  const destino = bola ? preverRetornoArk(bola) * perfil.precisao + bola.x * (1-perfil.precisao) + preferencia : .5 + preferencia * 2;
  m.alvo = Math.max(p.largura/2, Math.min(1 - p.largura/2, destino));
  m.proxima = passo + perfil.reacao;
 }
 const erro = m.alvo - p.paddle;
 const tolerancia = .011 + (1-perfil.precisao)*.018;
 const x = Math.abs(erro) < tolerancia ? 0 : Math.max(-1, Math.min(1, erro * (7 + perfil.precisao * 4)));
 return { x, acao: m.guardouDesde !== null && passo - m.guardouDesde >= 14 + Math.floor(perfil.cautela * 18) };
}
