import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Afogado alterna pernas e balanço da rede, arma os dois braços e cai de bruços",()=>{
 const g=montarMobCosta("afogado-do-cais"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:afogado:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",d.Caminhada/4);assert.ok(p("canela:-1").rotation.x>.4&&Math.abs(p("canela:1").rotation.x)<.001);assert.notEqual(p("rede:0").rotation.x,p("rede:5").rotation.x);
 a("Caminhada",d.Caminhada*.75);assert.ok(p("canela:1").rotation.x>.4);
 a("Ataque",.43);assert.ok(p("braco:1").rotation.x>.47);
 a("Ataque",.67);assert.ok(p("braco:1").rotation.x<-1.18);
 a("Ataque",d.Ataque);assert.equal(p("braco:1").rotation.x,0);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.x>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").rotation.x,0);
});
