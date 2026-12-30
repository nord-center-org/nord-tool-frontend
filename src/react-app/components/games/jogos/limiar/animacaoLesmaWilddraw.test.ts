import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Lesma se alonga em ondas, retrai e lança a cabeça, perde a tensão e murcha rente ao piso",()=>{
 const g=montarMobCosta("lesma-de-breia"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:lesma:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,orig=p("cabeca").position.z;
 a("Caminhada",d.Caminhada/4);assert.ok(p("corpo").scale.z>1.07&&p("cabeca").position.z>orig);
 a("Caminhada",d.Caminhada*.75);assert.ok(p("corpo").scale.z<.93&&p("cabeca").position.z<orig);
 a("Ataque",.47);assert.ok(p("cabeca").rotation.x<-.26);
 a("Ataque",.76);assert.ok(p("cabeca").rotation.x>.29);
 a("Ataque",d.Ataque);assert.equal(p("corpo").scale.z,1);
 a("Morte",d.Morte);assert.ok(p("corpo").scale.y<.52&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").scale.y,1);
});
