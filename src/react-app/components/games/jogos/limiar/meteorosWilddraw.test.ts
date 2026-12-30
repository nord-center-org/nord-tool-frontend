
import {test} from "node:test";import assert from "node:assert/strict";
import {PERFIS_METEORO_WILDDRAW,poseMeteoroWilddraw,tipoMeteoroWilddraw,duracaoMeteoroWilddraw,type EstiloMeteoroWilddraw} from "./meteorosWilddraw.ts";
import {VISUAL_CHUVA} from "./poderChuvaWilddraw.ts";
import {VISUAL_PEDRAS} from "./poderPedrasWilddraw.ts";
import {VISUAL_CONSTELACAO} from "./poderConstelacaoWilddraw.ts";
import {EFEITO_FRAGMENTO_CADENTE} from "./poderFragmentoCadenteWilddraw.ts";
import {EFEITO_ELIXIR_RUBRO} from "./poderElixirRubroWilddraw.ts";
import {EFEITO_ELIXIR_DOURADO} from "./poderElixirDouradoWilddraw.ts";
import {EFEITO_ELIXIR_POLAR} from "./poderElixirPolarWilddraw.ts";
import {EFEITO_ELIXIR_VIOLETA} from "./poderElixirVioletaWilddraw.ts";
const perfis=Object.entries(PERFIS_METEORO_WILDDRAW) as [EstiloMeteoroWilddraw,(typeof PERFIS_METEORO_WILDDRAW)[EstiloMeteoroWilddraw]][];
test("oito meteoros distintos mantêm parâmetros de arte e atualizam sem RNG",()=>{
 const estilos=[tipoMeteoroWilddraw(VISUAL_CONSTELACAO),tipoMeteoroWilddraw(VISUAL_PEDRAS),tipoMeteoroWilddraw(VISUAL_CHUVA|VISUAL_PEDRAS),tipoMeteoroWilddraw(0,EFEITO_FRAGMENTO_CADENTE),tipoMeteoroWilddraw(0,EFEITO_ELIXIR_RUBRO),tipoMeteoroWilddraw(0,EFEITO_ELIXIR_DOURADO),tipoMeteoroWilddraw(0,EFEITO_ELIXIR_POLAR),tipoMeteoroWilddraw(0,EFEITO_ELIXIR_VIOLETA)];
 assert.equal(new Set(estilos).size,8);assert.equal(estilos[2],"chuva");assert.equal(tipoMeteoroWilddraw(0,0),undefined);
 assert.equal(duracaoMeteoroWilddraw(0,EFEITO_ELIXIR_POLAR),PERFIS_METEORO_WILDDRAW.polar.duracao);
 assert.equal(new Set(perfis.map(([,p])=>p.corpo)).size,8);
 assert.deepEqual(poseMeteoroWilddraw("chuva",.18,2.2,787),poseMeteoroWilddraw("chuva",.18,2.2,787));
});
test("cada meteoro acelera até o solo, com segmentos da cauda contínuos e clarão no impacto real",()=>{
 for(const [estilo,p] of perfis){
  const inicial=poseMeteoroWilddraw(estilo,0,2.2,871),a=poseMeteoroWilddraw(estilo,p.voo*.25,2.2,871),b=poseMeteoroWilddraw(estilo,p.voo*.5,2.2,871),c=poseMeteoroWilddraw(estilo,p.voo*.75,2.2,871);
  assert.equal(inicial.ancora,1);assert.ok(a.nucleos[0].z>b.nucleos[0].z&&b.nucleos[0].z>c.nucleos[0].z,estilo);
  assert.ok(a.nucleos[0].z-b.nucleos[0].z < b.nucleos[0].z-c.nucleos[0].z,estilo);
  assert.ok(Math.hypot(a.nucleos[0].x-c.nucleos[0].x,a.nucleos[0].y-c.nucleos[0].y)>.5,estilo);
  assert.deepEqual(a.rastro[0].b,a.rastro[1].a,estilo);
  assert.ok(a.rastro[0].raio>a.rastro.at(-1)!.raio);
  const impacto=poseMeteoroWilddraw(estilo,p.voo+.07,2.2,871);
  assert.ok(impacto.ondas.length>=1&&impacto.estilhacos.length>=1&&impacto.clarão>0,estilo);
 }
});
test("dois núcleos convergem com deslocamento próprio, sem duplicar o gatilho do dano",()=>{
 const p=PERFIS_METEORO_WILDDRAW.chuva,v=poseMeteoroWilddraw("chuva",.12,2.2,871);
 assert.equal(v.nucleos.length,2);assert.ok(v.nucleos[0].x<0&&v.nucleos[1].x>0);
 const depois=poseMeteoroWilddraw("chuva",p.voo+.08,2.2,871);assert.equal(depois.nucleos.length,0);assert.ok(depois.ondas.length>=2);
});
test("dissipação encerra todos os elementos, até em alta carga, e os estilhaços voltam ao solo",()=>{
 for(const [estilo,p] of perfis){
  for(const carga of [1,12,30]){
   const a=poseMeteoroWilddraw(estilo,p.voo+.18,2.2,777,carga),b=poseMeteoroWilddraw(estilo,p.duracao+.01,2.2,777,carga);
   assert.ok(a.estilhacos.every(k=>k.z>=0&&k.tam>0));
   assert.equal(b.nucleos.length+b.rastro.length+b.ondas.length+b.estilhacos.length+b.poeira.length,0,estilo);
   assert.equal(b.terra,0);
  }
 }
 const a=poseMeteoroWilddraw("constelacao",.14,2.2,11,1),b=poseMeteoroWilddraw("constelacao",.14,2.2,11,30);
 assert.ok(b.rastro.length<a.rastro.length);
});