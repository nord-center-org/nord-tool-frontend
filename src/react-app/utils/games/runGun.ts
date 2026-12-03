/** Run-and-gun lateral original: hordas mecanizadas, salvamento, caixas de arma e veículo blindado. */
import type {Dificuldade,Direcao} from "./bombas.ts";
export const RUN_TPS=60,RUN_COPA=120*RUN_TPS,RUN_CAMPANHA=240*RUN_TPS;
export type ModoRun="copa"|"campanha";
export type FaseRun="costa"|"ferrovia"|"fortaleza";
export type ArmaRun="base"|"pesada"|"chama"|"foguete"|"laser"|"escopeta";
export interface SoldadoRun{id:number;bot:Dificuldade|null;x:number;y:number;hp:number;vidas:number;pontos:number;resgatados:number;arma:ArmaRun;municao:number;granadas:number;recarga:number;blindagem:number;veiculo:boolean;respawn:number;vivo:boolean}
export interface InimigoRun{id:number;x:number;y:number;hp:number;tipo:"drone"|"mech"|"chefe";recarga:number}
export interface BalaRun{x:number;y:number;vx:number;vy:number;dano:number;dono:number;hostil:boolean;explosiva:boolean}
export interface EstadoRun{passo:number;restante:number;modo:ModoRun;fase:FaseRun;jogadores:SoldadoRun[];inimigos:InimigoRun[];balas:BalaRun[];prisioneiros:{x:number;y:number;valor:number}[];seed:number;terminou:boolean;vencedor:number|null}
export interface EntradaRun{x:number;y:number;tiro:boolean;granada:boolean;veiculo:boolean}
function aleatorio(e:EstadoRun){e.seed=(Math.imul(e.seed,1664525)+1013904223)>>>0;return e.seed/4294967296}
export function criarEstadoRun(o:{jogadores:number;modo:ModoRun;fase:FaseRun;seed:number;bots?:(Dificuldade|null)[]}):EstadoRun{const n=Math.max(1,Math.min(8,o.jogadores));return{passo:0,restante:o.modo==="copa"?RUN_COPA:RUN_CAMPANHA,modo:o.modo,fase:o.fase,jogadores:Array.from({length:n},(_,id)=>({id,bot:o.bots?.[id]??null,x:.18+(id%4)*.06,y:.72+(Math.floor(id/4)*.12),hp:100,vidas:3,pontos:0,resgatados:0,arma:"base",municao:0,granadas:3,recarga:0,blindagem:0,veiculo:false,respawn:0,vivo:true})),inimigos:[],balas:[],prisioneiros:[],seed:o.seed>>>0,terminou:false,vencedor:null}}
const DANO:Record<ArmaRun,number>={base:12,pesada:24,chama:15,foguete:36,laser:28,escopeta:32};
const PROJ:Record<ArmaRun,number>={base:.018,pesada:.022,chama:.012,foguete:.014,laser:.03,escopeta:.02};
export function entradaRun(d:Direcao|null,x:number|undefined,y:number|undefined,a:boolean,b:boolean):EntradaRun{return{x:x??(d==="direita"?1:d==="esquerda"?-1:0),y:y??(d==="baixo"?1:d==="cima"?-1:0),tiro:a,granada:b&&d!=="baixo",veiculo:b&&d==="baixo"}}
export function passoRun(e0:EstadoRun,ins:EntradaRun[]):EstadoRun{if(e0.terminou)return e0;const e:EstadoRun={...e0,jogadores:e0.jogadores.map(p=>({...p})),inimigos:e0.inimigos.map(x=>({...x})),balas:e0.balas.map(x=>({...x})),prisioneiros:e0.prisioneiros.map(x=>({...x}))};e.passo++;e.restante--;
if(e.passo%80===0&&e.inimigos.length<12)e.inimigos.push({id:e.passo,x:.98,y:.68+aleatorio(e)*.2,hp:e.passo%400===0?80:35,tipo:e.passo%400===0?"mech":"drone",recarga:40});
if(e.passo%600===0&&e.prisioneiros.length<2)e.prisioneiros.push({x:.55+aleatorio(e)*.3,y:.78,valor:100});
for(const p of e.jogadores){if(!p.vivo){if(p.respawn>0)p.respawn--;else if(p.vidas>0){p.vivo=true;p.hp=100;p.x=.18;p.y=.72;}continue;}let q=ins[p.id]??{x:0,y:0,tiro:false,granada:false,veiculo:false};if(p.bot){const target=e.inimigos[0];q={x:0,y:0,tiro:!!target,granada:!!target&&p.granadas>0&&p.recarga===0,veiculo:false};}
p.x=Math.max(.08,Math.min(.82,p.x+q.x*.006));p.y=Math.max(.52,Math.min(.9,p.y+q.y*.004));p.recarga=Math.max(0,p.recarga-1);
if(q.veiculo&&p.blindagem>0){p.veiculo=!p.veiculo;p.blindagem=p.veiculo?p.blindagem:0;}
if(q.granada&&p.granadas>0&&p.recarga===0){p.granadas--;p.recarga=45;e.balas.push({x:p.x,y:p.y-.05,vx:.012,vy:-.005,dano:45,dono:p.id,hostil:false,explosiva:true});}
if(q.tiro&&p.recarga===0){p.recarga=p.veiculo?6:12;const weapon=p.arma;if(weapon!=="base"&&p.municao<=0)p.arma="base";else if(weapon!=="base")p.municao--;e.balas.push({x:p.x+.025,y:p.y-.04,vx:PROJ[p.arma],vy:0,dano:DANO[p.arma]*(p.veiculo?1.5:1),dono:p.id,hostil:false,explosiva:p.arma==="foguete"});}
for(const r of e.prisioneiros)if(Math.hypot(r.x-p.x,r.y-p.y)<.07){p.resgatados++;p.pontos+=r.valor;r.x=9;}
}
e.prisioneiros=e.prisioneiros.filter(r=>r.x<2);
for(const en of e.inimigos){const alvo=e.jogadores.filter(p=>p.vivo).sort((a,b)=>Math.abs(en.x-a.x)-Math.abs(en.x-b.x))[0];if(!alvo)continue;en.x=Math.max(alvo.x+.06,en.x-.001);en.y+=Math.sign(alvo.y-en.y)*.0005;if(--en.recarga<=0){en.recarga=en.tipo==="chefe"?35:90;e.balas.push({x:en.x-.02,y:en.y-.04,vx:-.009,vy:Math.sign(alvo.y-en.y)*.001,dano:en.tipo==="chefe"?22:12,dono:en.id,hostil:true,explosiva:false});}}
for(const b of e.balas){b.x+=b.vx;b.y+=b.vy;if(!b.hostil){const en=e.inimigos.find(x=>Math.hypot(x.x-b.x,x.y-b.y)<.05);if(en){en.hp-=b.dano;b.x=3;if(en.hp<=0){const who=e.jogadores[b.dono];if(who){who.pontos+=en.tipo==="chefe"?250:35;if(aleatorio(e)<.18){who.arma=["pesada","chama","foguete","laser","escopeta"][Math.floor(aleatorio(e)*5)] as ArmaRun;who.municao=30;who.blindagem=who.blindagem||1;}}en.x=3;}}}else{const p=e.jogadores.find(x=>x.vivo&&Math.hypot(x.x-b.x,x.y-b.y)<.05);if(p){if(!p.veiculo)p.hp-=b.dano;else p.blindagem=Math.max(0,p.blindagem-1);b.x=-3;if(p.hp<=0){p.vivo=false;p.vidas--;p.respawn=120;if(p.vidas<=0)p.hp=0;}}}}
e.inimigos=e.inimigos.filter(x=>x.x<2&&x.hp>0);e.balas=e.balas.filter(b=>Math.abs(b.x)<2&&b.y>0&&b.y<1);
if(e.restante<=0||e.jogadores.every(p=>p.vidas<=0)){e.terminou=true;e.vencedor=[...e.jogadores].sort((a,b)=>b.pontos-a.pontos||b.resgatados-a.resgatados)[0]?.id??null;}
return e;}
