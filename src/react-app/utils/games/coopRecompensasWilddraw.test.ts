import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {SENTINELA_WILDDRAW,CERCO_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
const entrada=(e:EstadoLimiar,desconectado=-1)=>e.jogadores.map(j=>({...V,...(j.id===desconectado?{desconectado:true as const}:{})}));
function partida(bots:Parameters<typeof criarLimiar>[0]["bots"],evento?:typeof SENTINELA_WILDDRAW){
 const e=criarLimiar({modo:evento?"surto":"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots,fluxoV2:true,combateV3:true,recompensasCoopV1:true,evento});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 passoLimiar(e,entrada(e));
 for(const j of e.jogadores){j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];j.hp=100;}
 return e;
}
function abater(e:EstadoLimiar,classe:"elite"|"simples"="elite",desconectado=-1){
 const m=e.monstros[0];assert.ok(m);m.vida=1;m.x=4;m.y=4;m.proximo=1e6;m.classe=classe;
 // Preserve another enemy so the test can inspect drops before transitions.
 e.monstros=e.monstros.slice(0,2);e.rng=()=>0;e.pulsos=[{id:100000,x:3.9,y:4,sx:3.9,sy:4,vx:.1,vy:0,dono:0,dano:20,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.15}];
 passoLimiar(e,entrada(e,desconectado));
 assert.ok(!e.monstros.includes(m));
}
const moedas=(e:EstadoLimiar)=>e.itens.filter(i=>i.tipo==="moeda");
test("grupo de 2/4/8 aumenta dificuldade real, recompensa individual sem mudar a regra solo",()=>{
 const solo=partida([null]);const vida=solo.monstros[0].max,n=solo.monstros.length;
 for(const size of [2,4,8]){
  const e=partida(Array.from({length:size},()=>null));assert.ok(e.monstros[0].max>vida);assert.ok(e.monstros.length>n);abater(e);
  assert.deepEqual(moedas(e).map(i=>i.donoSaque).sort((a,b)=>a!-b!),Array.from({length:size},(_,i)=>i));
  assert.ok(e.itens.filter(i=>i.tipo==="diamante").every(i=>i.donoSaque!==undefined));
 }
 abater(solo);assert.ok(moedas(solo).every(i=>i.donoSaque===undefined));
});
test("moedas pessoais não transferem a outro jogador próximo; quadro mantém saldo das vagas",()=>{
 const e=partida([null,null]);abater(e);const a=e.jogadores[0],b=e.jogadores[1];
 const i=moedas(e).find(i=>i.donoSaque===1)!;assert.ok(i); const qa=expandirQuadroLimiar(quadroLimiar(e,0)),qb=expandirQuadroLimiar(quadroLimiar(e,1));assert.ok(qa&&qb);assert.ok(qa.itens.every(i=>i.donoSaque===undefined||i.donoSaque===0));assert.ok(qb.itens.every(i=>i.donoSaque===undefined||i.donoSaque===1));
 e.itens=[i];const valor=i.quantidade??1;
 a.x=i.x;a.y=i.y;b.x=20;b.y=12;passoLimiar(e,entrada(e));
 assert.equal(a.moedas,0);assert.ok(e.itens.includes(i));
 b.x=i.x;b.y=i.y;passoLimiar(e,entrada(e));assert.equal(b.moedas,valor);assert.equal(a.moedas,0);
 const q=expandirQuadroLimiar(quadroLimiar(e,1));assert.ok(q);assert.equal(q.jogadores[1].moedas,valor);assert.equal(q.jogadores[0].moedas,0);
});
test("aliado desconectado e bot não recebem novos drops; existentes não são roubados",()=>{
 const e=partida([null,null,null,"facil" as const]);abater(e,"elite",2);
 assert.deepEqual(moedas(e).map(i=>i.donoSaque).sort(),[0,1]);assert.equal(e.jogadores[2].controleTemporarioV1,true); const acompanhado=partida([null,"facil"]);abater(acompanhado);assert.deepEqual(moedas(acompanhado).map(i=>i.donoSaque),[0]);
});
test("Sentinela e Cerco casual protegem loot nominal; evento e replay não ativam",()=>{
 for(const evento of [SENTINELA_WILDDRAW,CERCO_WILDDRAW]){
  const e=partida([null,null],evento);abater(e);assert.equal(e.recompensasCoopV1,true);assert.deepEqual(moedas(e).map(i=>i.donoSaque).sort(),[0,1]);
 }
 const opt={modo:"expedicao" as const,bioma:"jardim" as const,semente:2,bots:[null,null],fluxoV2:true as const,combateV3:true as const,recompensasCoopV1:true as const};
 assert.equal(criarLimiar({...opt,capituloReplay:true}).recompensasCoopV1,undefined);
 assert.equal(criarLimiar({...opt,modo:"surto",evento:{...SENTINELA_WILDDRAW,edicao:"mensal-2026-12"}}).recompensasCoopV1,undefined);
 assert.equal(criarLimiar({...opt,modo:"arena"}).recompensasCoopV1,undefined);
});
