import test from "node:test";
import assert from "node:assert/strict";
import {criarCampanhaEconomiaVerificavelWilddraw,registrarQuadroCampanhaEconomiaWilddraw,simularPassoCampanhaEconomiaWilddraw,terminouCampanhaEconomiaWilddraw,verificarReplayCampanhaEconomiaWilddraw,type QuadroCampanhaEconomiaWilddraw,type RegrasCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
const regras:RegrasCampanhaEconomiaWilddraw={versao:"campanha-inicial-v1",idPartida:"1234567890abcdef1234567890abcdef",raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1};
test("prefixo não gera receita e regras não aceitam saldo, modo, equipamento ou capítulo enviados",()=>{
 const e=criarCampanhaEconomiaVerificavelWilddraw(regras),q:QuadroCampanhaEconomiaWilddraw[]=[];
 const carta=e.ofertas[0].cartas[0];const f=registrarQuadroCampanhaEconomiaWilddraw(q,{direcao:null,a:false,b:false},carta);
 simularPassoCampanhaEconomiaWilddraw(e,f);
 const out=verificarReplayCampanhaEconomiaWilddraw(regras,q);assert.equal(out.terminou,false);assert.equal(out.moedas,0);
 for(const r of [{...regras,moedas:9999},{...regras,modo:"arena"},{...regras,capitulo:2},{...regras,sementeCombate:-1}])
  assert.throws(()=>verificarReplayCampanhaEconomiaWilddraw(r as RegrasCampanhaEconomiaWilddraw,q));
 for(const r of [[[1,0,0,0,"inexistente",false]],[[2,0,0,0,carta,false]],[[60001,0,0,0,null,false]],[[1,0,0,0,null,true]],[[1,0,0,0,null,false,999]]])assert.throws(()=>verificarReplayCampanhaEconomiaWilddraw(regras,r));
});
test("partida real de motor até fim com entradas quantizadas produz receita reproduzível; nada após terminal",()=>{
 const e=criarCampanhaEconomiaVerificavelWilddraw(regras),q:QuadroCampanhaEconomiaWilddraw[]=[];
 let ticks=0;
 while(!terminouCampanhaEconomiaWilddraw(e)&&ticks<60_000){
  const j=e.jogadores[0],c=e.ofertas[0]?.cartas[0]??null;
  // Um jogador simples procura a moeda no chão quando disponível, não altera o estado.
  const moeda=e.itens.filter(i=>i.tipo==="moeda").sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
  const dx=moeda?moeda.x-j.x:0,dy=moeda?moeda.y-j.y:0,l=Math.hypot(dx,dy)||1;
  const f=registrarQuadroCampanhaEconomiaWilddraw(q,{direcao:null,eixoX:dx/l,eixoY:dy/l,a:false,b:false},c);
  simularPassoCampanhaEconomiaWilddraw(e,f);ticks++;
 }
 assert.ok(terminouCampanhaEconomiaWilddraw(e),"run must terminate");
 const r=verificarReplayCampanhaEconomiaWilddraw(regras,q),j=e.jogadores[0];
 assert.ok(r.terminou);assert.equal(r.ticks,ticks);assert.equal(r.moedas,j.moedas);assert.equal(r.diamantes,j.diamantes);assert.equal(r.abates,j.abates);assert.ok(r.abates>0);
 assert.ok(r.moedas>0,"fixture must actually collect coins");
 assert.throws(()=>verificarReplayCampanhaEconomiaWilddraw(regras,[...q,[1,0,0,0,null,false]]));
 console.log("receita real derivada",r);
});

test("IDs portugueses legítimos são reexecutados, inclusive raça familiar",()=>{
 const e=criarCampanhaEconomiaVerificavelWilddraw(regras),q:QuadroCampanhaEconomiaWilddraw[]=[];
 const entrada={direcao:null,eixoX:.431,eixoY:-.21,a:false,b:false};
 for(let i=0;i<481;i++){const f=registrarQuadroCampanhaEconomiaWilddraw(q,entrada,e.ofertas[0]?.cartas[0]??null);simularPassoCampanhaEconomiaWilddraw(e,f);}
 assert.ok(q.some(f=>f[4]==="raçafam"));assert.equal(verificarReplayCampanhaEconomiaWilddraw(regras,q).ticks,481);
});
