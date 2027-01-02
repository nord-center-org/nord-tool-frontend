
import {test} from "node:test";import assert from "node:assert/strict";
import {tipoLaminaVooWilddraw,poseLaminaVooWilddraw,alvosDaLaminaWilddraw,DURACAO_LAMINA_VOO,PERFIS_LAMINA_VOO,type TipoLaminaVoo} from "./laminasVooWilddraw.ts";
import {criarLimiar,aplicarCartaLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {serializar,desserializar} from "../../../../utils/games/espelho.ts";
import {EFEITO_ELIXIR_ESTILHACOS} from "./poderElixirEstilhacosWilddraw.ts";
import {LAMINA_IRMA,LAMINA_TEMPERA,LAMINA_ESCRITA} from "./visuaisLaminaWilddraw.ts";
test("oito tipos de lâmina viajam a partir da mão e atingem a posição real",()=>{
 const origem={x:2,y:4},destino={x:6,y:4};
 for(const tipo of Object.keys(PERFIS_LAMINA_VOO) as TipoLaminaVoo[]){
  const ini=poseLaminaVooWilddraw(tipo,0,origem,[destino],2),voo=poseLaminaVooWilddraw(tipo,.12,origem,[destino],2);
  assert.equal(ini.laminas[0].x,origem.x);assert.equal(ini.laminas[0].y,origem.y);
  assert.ok(voo.laminas[0].x>origem.x&&voo.laminas[0].x<destino.x);
  assert.ok(voo.laminas[0].rastro.length>0);
  const impacto=poseLaminaVooWilddraw(tipo,.35,origem,[destino],2);assert.ok(impacto.cortes.some(k=>Math.hypot(k.x-destino.x,k.y-destino.y)<.8));
  const fim=poseLaminaVooWilddraw(tipo,DURACAO_LAMINA_VOO+1,origem,[destino],2);
  assert.equal(fim.laminas.length+fim.cortes.length+fim.centelhas.length,0);
 }
});
test("lâmina irmã e escrita elemental preservam multiplicidade visual e infusões; guarda sem alvo continua radial",()=>{
 const p={x:3,y:4},alvo={x:7,y:4};
 const v=poseLaminaVooWilddraw("lanterna",.1,p,[alvo],2,LAMINA_IRMA|LAMINA_ESCRITA,["#ff8440","#8beafa"]);
 assert.equal(v.laminas.length,2);assert.deepEqual(v.laminas.map(k=>k.fio),["#ff8440","#8beafa"]);
 assert.ok(poseLaminaVooWilddraw("lanterna",.1,p,[alvo],2,LAMINA_TEMPERA).laminas[0].fio.startsWith("#ff"));
 const g=poseLaminaVooWilddraw("guarda",.12,p,[],2);
 assert.ok(g.laminas.length>=4&&g.laminas.some(k=>k.x>p.x)&&g.laminas.some(k=>k.x<p.x));
 assert.deepEqual(alvosDaLaminaWilddraw(p,p,2,[{x:4,y:4},{x:12,y:3}],true),[{x:4,y:4}]);
});
test("alvos registrados no próprio laço de dano sem atingir os que estão fora; espelho mantém versões antigas",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:36,fluxoV2:true}),j=e.jogadores[0],v={direcao:null,a:false,b:false} as const;
 aplicarCartaLimiar(e,j,"lpoção");passoLimiar(e,[v]);const m=e.monstros[0];m.x=j.x+1.7;m.y=j.y;m.vida=5000;m.frio=99999;
 const fora={...m,id:9001,x:j.x+4.2,y:j.y,vida:5000};e.monstros=[m,fora];e.barreiras=[];j.hp=50;j.cdPulso=99999;
 e.itens=[{id:999,x:j.x,y:j.y,tipo:"elixir",até:e.passo+200}];passoLimiar(e,[v]);
 const ev=e.eventos.find(ev=>ev.efeitoVisual===EFEITO_ELIXIR_ESTILHACOS)!;assert.ok(ev);
 assert.equal(ev.dono,j.id);assert.equal(ev.deX,j.x);assert.equal(ev.deY,j.y);assert.equal(tipoLaminaVooWilddraw(ev.visual,ev.efeitoVisual,ev.laminaVisual),"estilhacos");
 assert.equal(ev.alvosLamina?.length,1);assert.ok(Math.abs(ev.alvosLamina![0].x-m.x)<.015);
 assert.ok(m.vida<5000);assert.equal(fora.vida,5000);
 const v2=desserializar(serializar(ev)) as typeof ev;assert.deepEqual(v2.alvosLamina,ev.alvosLamina);
 const {alvosLamina,...antigo}=v2;assert.equal(tipoLaminaVooWilddraw(antigo.visual,antigo.efeitoVisual,antigo.laminaVisual),"estilhacos");
 assert.ok(expandirQuadroLimiar(desserializar(quadroLimiar(e,0))));
 assert.ok(alvosLamina);
});
