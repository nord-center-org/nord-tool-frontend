import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Cuspideira alterna apoios e dispara três funis por ordem sem flutuar na morte",()=>{
 const g=montarMobAmbar("cuspideira-de-resina"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:cuspideira:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.31);assert.ok(b.setFromObject(p("pata:-1:0"),true).min.y-b.setFromObject(p("pata:1:0"),true).min.y>.08);
 a("Ataque",.46);assert.ok(p("funil:-1").rotation.x<-.15&&p("funil:1").rotation.x>0);
 a("Ataque",.84);assert.ok(p("funil:0").rotation.x<-.15);
 a("Ataque",1.22);assert.ok(p("funil:1").rotation.x<-.15);
 a("Ataque",d.Ataque);assert.equal(p("resina:1").scale.x,1);a("Morte",d.Morte);assert.equal(p("resina:0").scale.x,0);assert.ok(Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("resina:0").scale.x,1);
});
