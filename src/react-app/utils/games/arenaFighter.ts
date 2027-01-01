/** Arena fighter 2.5D: combate original em plano XY com energia, transformação, projéteis, orbes e ring-out. */
import type {Dificuldade,Direcao} from "./bombas.ts";
import { leituraBot, limitarBot, sorteBot } from "./perfisBot.ts";
export const FIGHT_TPS=60,FIGHT_TEMPO=99*FIGHT_TPS;
export type ModoFight="versus"|"copa";
export type ArenaFight="vulcao"|"glaciar"|"industria";
export type ElementoFight="brasa"|"folha"|"mar";
export interface Lutador{ id:number;bot:Dificuldade|null;elemento:ElementoFight;x:number;z:number;y:number;vx:number;vz:number;vy:number;hp:number;dano:number;energia:number;stocks:number;fora:boolean;respawn:number;invulneravel:number;ataqueAte:number;especialAte:number;transformAte:number;aPrev:boolean;bPrev:boolean;pontos:number}
export interface ProjetilFight{dono:number;x:number;z:number;y:number;vx:number;vz:number;vida:number;dano:number}
export interface EstadoFight{passo:number;restante:number;modo:ModoFight;arena:ArenaFight;jogadores:Lutador[];projeteis:ProjetilFight[];orbes:{x:number;z:number}[];seed:number;terminou:boolean;vencedor:number|null}
export interface EntradaFight{x:number;z:number;jump:boolean;attack:boolean;special:boolean}
const ELEMS:ElementoFight[]=["brasa","folha","mar"];
function rng(e:EstadoFight){e.seed=(Math.imul(e.seed,1664525)+1013904223)>>>0;return e.seed/4294967296}
export function criarEstadoFight(o:{jogadores:number;modo:ModoFight;arena:ArenaFight;seed:number;bots?:(Dificuldade|null)[]}):EstadoFight{return{passo:0,restante:FIGHT_TEMPO,modo:o.modo,arena:o.arena,jogadores:Array.from({length:Math.max(1,Math.min(8,o.jogadores))},(_,id)=>({id,bot:o.bots?.[id]??null,elemento:ELEMS[id%3],x:(id%2?-1:1)*(id>=4?.76:.55),z:(id%4)*.22-.33,y:0,vx:0,vz:0,vy:0,hp:100,dano:0,energia:0,stocks:3,fora:false,respawn:0,invulneravel:0,ataqueAte:0,especialAte:0,transformAte:0,aPrev:false,bPrev:false,pontos:0})),projeteis:[],orbes:[],seed:o.seed>>>0,terminou:false,vencedor:null}}
const vantagem=(a:ElementoFight,b:ElementoFight)=>a==="brasa"&&b==="folha"||a==="folha"&&b==="mar"||a==="mar"&&b==="brasa"?1.2:a===b?1:.85;
export function entradaFight(d:Direcao|null,x:number|undefined,z:number|undefined,a:boolean,b:boolean):EntradaFight{return{x:x===undefined?(d==="direita"?1:d==="esquerda"?-1:0):Number.isFinite(x)?x:0,z:z===undefined?(d==="baixo"?1:d==="cima"?-1:0):Number.isFinite(z)?z:0,jump:d==="cima",attack:a,special:b}}
/** Decisions follow a personal cadence. Approach, circle, then commit instead of hopping every frame. */
export function pensarBotFight(e: EstadoFight, p: Lutador): EntradaFight {
  const neutro = { x:0, z:0, jump:false, attack:false, special:false };
  if (!p.bot || p.fora) return neutro;
  const { perfil, janela, reage } = leituraBot(e.passo, p.id, p.bot);
  const alvo = e.jogadores.reduce<Lutador | undefined>((a,o) => o.id !== p.id && !o.fora &&
    (!a || Math.hypot(o.x-p.x,o.z-p.z) < Math.hypot(a.x-p.x,a.z-p.z)) ? o : a, undefined);
  if (!alvo) return neutro;
  const dx = alvo.x-p.x, dz = alvo.z-p.z, distancia = Math.hypot(dx,dz);
  const sinal = p.id%2 ? -1 : 1;
  const lateral = sinal * (.025 + perfil.erro*.04) * Math.sin(e.passo/48+p.id*2);
  const recuar = distancia < .08 && p.ataqueAte > e.passo + 6;
  const rumo = recuar ? -.55 : distancia > .125 ? 1 : .28;
  const bordaX = Math.abs(p.x) > .87 ? -Math.sign(p.x)*.5 : 0;
  const bordaZ = Math.abs(p.z) > .72 ? -Math.sign(p.z)*.5 : 0;
  const x = limitarBot((dx*rumo-dz*lateral*3)*10+bordaX)*perfil.ritmo;
  const z = limitarBot((dz*rumo+dx*lateral*3)*10+bordaZ)*perfil.ritmo;
  const tentativa = reage && sorteBot(p.id,janela) < perfil.iniciativa;
  const ataque = tentativa && p.ataqueAte <= e.passo && distancia < .15 + (sorteBot(p.id,janela,1)-.5)*perfil.erro*.13;
  const alcance = p.transformAte>0 ? .33 : .48;
  const alinhado = Math.abs(dz)<.075 && (p.x<0 ? dx>0 : dx<0);
  const especial = tentativa && !ataque && p.especialAte<=e.passo &&
    ((p.energia>=100 && p.transformAte===0) || (distancia<alcance && (p.transformAte>0 || alinhado)));
  const ameaca = e.projeteis.some(b=>b.dono!==p.id && Math.abs(b.z-p.z)<.12 && Math.abs(b.x-p.x)<.2 && (p.x-b.x)*b.vx>0);
  return { x,z, attack:ataque, special:especial, jump:tentativa && p.y===0 && (ameaca || (distancia<.28 && sorteBot(p.id,janela,2)<.11)) };
}

export function passoFight(e0:EstadoFight,ins:EntradaFight[]):EstadoFight{if(e0.terminou)return e0;const e:EstadoFight={...e0,jogadores:e0.jogadores.map(p=>({...p})),projeteis:e0.projeteis.map(p=>({...p})),orbes:e0.orbes.map(p=>({...p}))};e.passo++;e.restante--;
for(const p of e.jogadores){if(p.fora){if(p.respawn>0)p.respawn--;else if(p.stocks>0){p.x=p.id%2?-.6:.6;p.z=0;p.y=0;p.vx=0;p.vz=0;p.vy=0;p.dano=0;p.hp=100;p.fora=false;p.invulneravel=e.passo+120;}continue;}// invulneravel é um prazo absoluto no relógio da partida, não uma contagem regressiva.
p.transformAte=Math.max(0,p.transformAte-1);
const bruto=p.bot?pensarBotFight({ ...e, jogadores:e0.jogadores, projeteis:e0.projeteis },p):ins[p.id]??{x:0,z:0,jump:false,attack:false,special:false};const q={...bruto,x:Number.isFinite(bruto.x)?bruto.x:0,z:Number.isFinite(bruto.z)?bruto.z:0};
const a=q.attack&&!p.aPrev,b=q.special&&!p.bPrev;p.aPrev=q.attack;p.bPrev=q.special;
p.vx+=q.x*.0005;p.vz+=q.z*.0005;const speed=p.transformAte>0?.009:.006;const sp=Math.hypot(p.vx,p.vz);if(sp>speed){p.vx*=speed/sp;p.vz*=speed/sp;}p.vx*=.78;p.vz*=.78;p.x+=p.vx;p.z+=p.vz;
if(q.jump&&p.y===0)p.vy=.016;p.vy-=.0007;p.y=Math.max(0,p.y+p.vy);
if(a&&p.ataqueAte<=e.passo){p.ataqueAte=e.passo+24;const t=e.jogadores.filter(o=>o.id!==p.id&&!o.fora&&Math.hypot(o.x-p.x,o.z-p.z)<.16&&Math.abs(o.y-p.y)<.25).sort((u,v)=>Math.hypot(u.x-p.x,u.z-p.z)-Math.hypot(v.x-p.x,v.z-p.z))[0];if(t&&t.invulneravel<=e.passo){const dmg=(p.transformAte>0?20:10)*vantagem(p.elemento,t.elemento);t.dano+=dmg;t.hp-=dmg;t.vx+=Math.sign(t.x-p.x)*.003;t.vz+=Math.sign(t.z-p.z)*.002;p.energia=Math.min(100,p.energia+12);p.pontos+=25;}}
if(b&&p.especialAte<=e.passo){if(p.energia>=100&&p.transformAte===0){p.energia=0;p.transformAte=360;p.invulneravel=e.passo+30;}else if(p.transformAte>0){for(const t of e.jogadores)if(t.id!==p.id&&!t.fora&&Math.hypot(t.x-p.x,t.z-p.z)<.35&&t.invulneravel<=e.passo){t.dano+=25;t.hp-=25;t.vx+=Math.sign(t.x-p.x)*.006;p.pontos+=50;}p.especialAte=e.passo+90;}else{const dir=p.x<0?1:-1;e.projeteis.push({dono:p.id,x:p.x,z:p.z,y:p.y+.1,vx:dir*.014,vz:0,vida:90,dano:14});p.especialAte=e.passo+75;}}
if(p.hp<=0||Math.abs(p.x)>1.08||Math.abs(p.z)>.95||p.y<-.15){p.stocks--;p.fora=true;p.respawn=p.stocks>0?90:0;p.pontos-=40;}
for(const o of e.orbes)if(Math.hypot(p.x-o.x,p.z-o.z)<.08){p.energia=Math.min(100,p.energia+35);o.x=99;}
}
e.orbes=e.orbes.filter(o=>o.x<2);if(e.passo%300===0&&e.orbes.length<3)e.orbes.push({x:rng(e)*1.4-.7,z:rng(e)*1.2-.6});
for(const b of e.projeteis){b.x+=b.vx;b.z+=b.vz;b.vida--;const t=e.jogadores.find(p=>p.id!==b.dono&&!p.fora&&Math.hypot(p.x-b.x,p.z-b.z)<.07&&Math.abs(p.y+.1-b.y)<.25&&p.invulneravel<=e.passo);if(t){t.hp-=b.dano;t.dano+=b.dano;e.jogadores[b.dono].energia=Math.min(100,e.jogadores[b.dono].energia+18);e.jogadores[b.dono].pontos+=35;b.vida=0;}}
e.projeteis=e.projeteis.filter(b=>b.vida>0&&Math.abs(b.x)<1.2);
const vivos=e.jogadores.filter(p=>!p.fora||p.stocks>0);if(e.jogadores.length>1&&vivos.length<=1)e.terminou=true;if(e.restante<=0)e.terminou=true;
if(e.terminou)e.vencedor=[...e.jogadores].sort((a,b)=>b.stocks-a.stocks||b.pontos-a.pontos||a.dano-b.dano)[0]?.id??null;
return e;}
