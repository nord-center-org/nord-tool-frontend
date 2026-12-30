import test from "node:test";import assert from "node:assert/strict";import {Box3} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {BESTIARIO_SAL} from "./bestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Senhora dobra patas, propaga duas ondas na coroa, golpeia alternadamente e colapsa; bioma completo",()=>{
 const g=montarMobSal("senhora-das-fendas"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:senhora:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.405);assert.ok(p("canela:-1:0").rotation.x<-.34);a("Ataque",.65);assert.ok(p("perna:-1:1").rotation.x<-.30&&Math.abs(p("perna:1:1").rotation.x)<.001);assert.notEqual(p("coroa:0").rotation.z,p("coroa:4").rotation.z);a("Ataque",1.41);assert.ok(p("perna:1:1").rotation.x<-.30);
 a("Morte",d.Morte);assert.ok(p("canela:1:0").rotation.z>.70&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);a(undefined);assert.equal(p("mascara").rotation.x,0);
 for(const f of BESTIARIO_SAL){const modelo=montarMobSal(f.id),ctrl=controlarAnimacaoMob(modelo,"desfiladeiro-sal"),tempo=animacoesMob(f.id,"desfiladeiro-sal");assert.ok(ctrl&&tempo&&tempo.Ataque&&tempo.Morte);ctrl("Ataque",tempo.Ataque*.5);ctrl("Morte",tempo.Morte);ctrl(undefined);}
});
