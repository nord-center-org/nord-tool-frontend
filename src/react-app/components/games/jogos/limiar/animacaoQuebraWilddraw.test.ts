import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Quebra-Mar alterna oito patas, desfere pinça maior seguida da menor e tomba no casco",()=>{
 const g=montarMobCosta("caranguejo-da-mare"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:quebra:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",d.Caminhada/4);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.11);
 a("Ataque",.62);assert.ok(p("braco:1").rotation.x<-.77&&p("pinca:1:1").rotation.y>.46);
 a("Ataque",.86);assert.ok(p("pinca:1:1").rotation.y<-.30&&p("pinca:-1:1").rotation.y>.31);
 a("Ataque",1.16);assert.ok(p("braco:-1").rotation.x>.1);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>2.9&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").rotation.z,0);
});
