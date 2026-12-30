import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "./limiar.ts";
import {alvoImantadoSentinelaWilddraw,avancarItemSentinelaWilddraw} from "./atracaoSentinelaWilddraw.ts";
import {SENTINELA_WILDDRAW,CERCO_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
function partida(evento=SENTINELA_WILDDRAW,combate=true){
 const e=criarLimiar({modo:"surto",bioma:"jardim",semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:combate?true:undefined,evento,terrenoProcedural:true,campoNovo:true});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 passoLimiar(e,[V,V]);e.jogadores.forEach(j=>{j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];});return e;
}
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
test("magnet contínuo sem trocar alvo da moeda pessoal; poção retarget somente se alvo caiu",()=>{
 const js=[{id:0,x:1,y:1,hp:100},{id:1,x:14,y:9,hp:100}];
 const m={x:1,y:1,tipo:"moeda" as const,donoSaque:1,imantadoPara:0};const j=alvoImantadoSentinelaWilddraw(m,js)!;assert.equal(j.id,1);
 const d=dist(m,j);assert.equal(avancarItemSentinelaWilddraw(m,j),false);assert.ok(dist(m,j)<d&&dist(m,j)>d-1);
 js[1].hp=0;assert.equal(alvoImantadoSentinelaWilddraw(m,js)?.id,1);
 const p={x:13,y:9,tipo:"elixir" as const,imantadoPara:1};assert.equal(alvoImantadoSentinelaWilddraw(p,js)?.id,0);assert.equal(p.imantadoPara,0);
 js[1].hp=100;assert.equal(alvoImantadoSentinelaWilddraw(p,js)?.id,0);
});
test("Sentinela real atrai coração, elixir, moeda e diamante da extremidade antes de trocar onda",()=>{
 const e=partida(),a=e.jogadores[0],b=e.jogadores[1];a.hp=50;b.hp=50;e.monstros=[];e.pulsos=[];
 e.itens=[
 {id:91,x:1.6,y:1.6,tipo:"coração",até:e.passo+780,imantadoPara:0},
 {id:92,x:26,y:16,tipo:"elixir",até:e.passo+780,imantadoPara:1},
 {id:93,x:1.6,y:16,tipo:"moeda",quantidade:7,até:e.passo+1800,donoSaque:1,imantadoPara:1},
 {id:94,x:26,y:1.6,tipo:"diamante",quantidade:2,até:e.passo+1800,donoSaque:0,imantadoPara:0},
 ];
 const antes=dist(e.itens[0],a);passoLimiar(e,[V,V]);assert.equal(e.andar,1);assert.equal(e.itens.length,4);assert.ok(dist(e.itens[0],a)<antes);
 for(let i=0;i<250&&e.andar===1;i++)passoLimiar(e,[V,V]);
 assert.equal(e.andar,2);assert.equal(e.itens.length,0);assert.ok(a.hp>50);assert.ok(b.hp>50);assert.equal(a.moedas,0);assert.equal(b.moedas,7);assert.equal(a.diamantes,2);assert.equal(b.diamantes,0);
});
test("drop de abate real tem dono correto e pilha pessoal não mescla com outro dono",()=>{
 const e=partida(),j=e.jogadores[1],m=e.monstros[0];e.monstros=[m];m.vida=1;m.x=4;m.y=4;m.proximo=1e6;
 e.rng=()=>0;e.itens=[{id:99,x:4,y:4,tipo:"moeda",quantidade:17,até:1800,donoSaque:0,imantadoPara:0}];
 e.pulsos=[{id:100,x:3.9,y:4,sx:3.9,sy:4,vx:.1,vy:0,dono:j.id,dano:20,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.15}];
 passoLimiar(e,[V,V]);assert.ok(!e.monstros.length);
 assert.ok(e.itens.some(i=>i.tipo==="moeda"&&i.donoSaque===j.id&&i.imantadoPara===j.id));
 assert.equal(e.itens.find(i=>i.id===99)?.quantidade,17);
});
test("Cerco e Sentinela legado não atraem poção distante e não ganham nova regra de espera",()=>{
 for(const e of [partida(CERCO_WILDDRAW),partida(SENTINELA_WILDDRAW,false)]){
   e.itens=[{id:111,x:1.6,y:1.6,tipo:"elixir",até:e.passo+780}];
   passoLimiar(e,[V,V]);assert.equal(e.itens[0].x,1.6);assert.equal(e.itens[0].y,1.6);
 }
});
