import test from "node:test";
import assert from "node:assert/strict";
import type {JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {criarCampanhaEconomiaV2,regrasCampanhaEconomiaV2Validas,cargaInicialEconomiaV2,passoCampanhaEconomiaV2,terminouCampanhaEconomiaV2,receitaCampanhaEconomiaV2,verificarReplayCampanhaEconomiaV2,type RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
import {registrarQuadroCampanhaEconomiaWilddraw,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {itemDeLootWilddraw,idLootWilddraw} from "./dadosInventarioWilddraw.ts";
const regras:RegrasCampanhaEconomiaV2={versao:"campanha-loot-v2",idPartida:"1234567890abcdef1234567890ab0002",raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1,repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:480};
test("ticket V2 separa 20 biomas, capítulos e carga do corpo do jogador; nega valores não catalogados",()=>{
 for(const b of BIOMAS_WILDDRAW)assert.ok(regrasCampanhaEconomiaV2Validas({...regras,bioma:b.id,capitulo:2}));
 for(const r of [{...regras,capitulo:0},{...regras,vagasLoot:481},{...regras,moedas:9000},{...regras,carga:{arco:"gibao-couro"}},{...regras,carga:{arco:"arco-freixo",vida:999}},{...regras,carga:{arco:"arco-freixo",familiar:"ave"}}])assert.equal(regrasCampanhaEconomiaV2Validas(r),false);
 const x=criarCampanhaEconomiaV2({...regras,bioma:"geada",capitulo:2,carga:{...regras.carga,arco:"arco-raiz-antiga",torso:"gibao-eclipse"}});
 assert.equal(x.estado.bioma,"geada");assert.equal(x.estado.andar,2);assert.equal((x.estado.jogadores[0] as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.aparencia.arco,"arco-raiz-antiga");
 const q:QuadroCampanhaEconomiaWilddraw[]=[];const f=registrarQuadroCampanhaEconomiaWilddraw(q,{direcao:null,a:false,b:false},x.estado.ofertas[0]?.cartas[0]??null);
 passoCampanhaEconomiaV2(x,f);const p=receitaCampanhaEconomiaV2(x,1);
 assert.deepEqual(p.loot,[]);assert.equal(p.moedas,0);assert.equal(p.conclusao,null);
});
function rodar(r:RegrasCampanhaEconomiaV2){
 const x=criarCampanhaEconomiaV2(r),quadros:QuadroCampanhaEconomiaWilddraw[]=[];
 let ticks=0;
 while(!terminouCampanhaEconomiaV2(x)&&ticks<60_000){
  const e=x.estado,j=e.jogadores[0],cart=e.ofertas[0]?.cartas[0]??null;
  const item=e.itens.filter(i=>i.tipo==="equipamento"||i.tipo==="moeda"||i.tipo==="diamante"||i.tipo==="coração"&&j.hp<j.teto*.7)
   .sort((a,b)=>Number(b.tipo==="equipamento")-Number(a.tipo==="equipamento")||Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
  const dx=item?item.x-j.x:0,dy=item?item.y-j.y:0,d=Math.hypot(dx,dy)||1;
  const f=registrarQuadroCampanhaEconomiaWilddraw(quadros,{direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:false},cart);
  passoCampanhaEconomiaV2(x,f);ticks++;
 }
 return {x,quadros,r:receitaCampanhaEconomiaV2(x,ticks)};
}
test("partida real terminal concede só loot coletado e receita determinística; prefixo não paga",()=>{
 const t=rodar(regras);assert.ok(t.r.terminou);assert.equal(t.r.capituloConcluido,true);assert.equal(t.x.estado.andar,2);assert.equal(t.x.estado.bioma,"bosque-invertido");assert.equal(t.r.moedas,1552);assert.equal(t.r.diamantes,9);assert.equal(t.r.loot.length,5);assert.equal(t.r.conclusao?.premio.xp,6);assert.equal(t.r.conclusao?.premio.moedas,20);assert.ok(t.r.loot.some(l=>l.origem.fonte==="chefe"));
 assert.deepEqual(verificarReplayCampanhaEconomiaV2(regras,t.quadros),t.r);
 assert.equal(t.r.loot.length,new Set(t.r.loot.map(l=>l.id)).size);
 for(const l of t.r.loot){assert.equal(l.id,idLootWilddraw(l.origem));assert.equal(l.ficha,itemDeLootWilddraw(l.origem)?.id);assert.equal(l.origem.vaga,0);assert.equal(l.origem.partida,regras.idPartida);}
 const prefixo=verificarReplayCampanhaEconomiaV2(regras,t.quadros.slice(0,1));assert.equal(prefixo.terminou,false);assert.equal(prefixo.moedas,0);assert.deepEqual(prefixo.loot,[]);assert.equal(prefixo.conclusao,null);
 assert.throws(()=>verificarReplayCampanhaEconomiaV2(regras,[...t.quadros,[1,0,0,0,null,false]]));
 console.log("V2 terminal real",JSON.stringify(t.r));
});
test("capítulos posteriores e repetição mantêm origem e bolsa cheia não recebe loot",()=>{
 const v={...regras,capitulo:3,bioma:"geada" as const,repeticao:true,vagasLoot:0};
 const t=rodar(v);assert.ok(t.r.terminou);assert.deepEqual(t.r.loot,[]);assert.equal(t.r.conclusao,null);
 assert.deepEqual(verificarReplayCampanhaEconomiaV2(v,t.quadros),t.r);
 console.log("V2 capitulo posterior real",JSON.stringify(t.r));
});
