import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Siri alterna os seis apoios, abre e fecha ambas as pinças, tomba e retorna à pose inicial",()=>{
 const g=montarMobCosta("sirizinho-do-casco"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:siri:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.215);assert.ok(b.setFromObject(p("perna:-1:0"),true).min.y-b.setFromObject(p("perna:1:0"),true).min.y>.07);
 a("Caminhada",.645);assert.ok(b.setFromObject(p("perna:1:0"),true).min.y-b.setFromObject(p("perna:-1:0"),true).min.y>.07);
 a("Ataque",.36);assert.ok(p("pinca:1:1").rotation.y>.35);
 a("Ataque",.55);assert.ok(p("pinca:1:1").rotation.y<-.12);
 a("Ataque",d.Ataque);assert.equal(p("braco:1").rotation.x,0);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>2&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").rotation.z,0);
});
