import test from "node:test";import assert from "node:assert/strict";
import {poseImpactoCriticoWilddraw} from "./impactoCriticoWilddraw.ts";
import {criarLimiar,passoLimiar} from "../../../../utils/games/limiar.ts";
const V={direcao:null,a:false,b:false} as const;
test("todos os críticos V3 sinalizam impacto sem depender de Voo de Sal",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:3,bots:[null],combateV3:true});
 passoLimiar(e,[{...V,a:true}]);const j=e.jogadores[0];j.cartas=[];j.a.crítico=1;
 e.monstros.splice(1);const m=e.monstros[0];m.x=j.x+1.3;m.y=j.y;m.vida=1000;
 let critico:ReturnType<typeof criarLimiar>["eventos"][number]|undefined;
 for(let i=0;i<50&&!critico;i++){passoLimiar(e,[V]);critico=e.eventos.find(x=>x.tipo==="impacto"&&!!x.impactoCritico);}
 assert.ok(critico&&critico.impactoCritico!>0);assert.equal(critico.criticoVisual,undefined);assert.ok(m.vida<1000);
});
test("pico de impacto escala com dano, termina e não exagera com dano infinito",()=>{
 const fraco=poseImpactoCriticoWilddraw(.12,10),forte=poseImpactoCriticoWilddraw(.12,80);
 assert.ok(forte.raio>fraco.raio);assert.ok(forte.faiscas[0].tam>fraco.faiscas[0].tam);
 assert.equal(poseImpactoCriticoWilddraw(.6,80).vivo,false);
 assert.equal(poseImpactoCriticoWilddraw(.01,999999).escala,1.9);
 assert.equal(poseImpactoCriticoWilddraw(.1,0).vivo,false);
});