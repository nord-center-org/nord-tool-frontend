import assert from "node:assert/strict";
import test from "node:test";
import {Box3} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Cavaleiro marcha com botas pesadas, ergue e desfere a âncora presa ao punho e cai após dobrar joelhos",()=>{
 const g=montarMobCosta("cavaleiro-do-lastro"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:lastro:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",d.Caminhada/4);assert.ok(p("canela:-1").rotation.x>.42&&Math.abs(p("canela:1").rotation.x)<.001);
 a("Ataque",.64);assert.ok(p("braco:-1").rotation.x<-1.5&&p("ancora").rotation.x>.37);
 a("Ataque",.88);assert.ok(p("corpo").position.z>.20&&p("braco:-1").rotation.x>-.4);
 a("Morte",.55);assert.ok(p("canela:-1").rotation.x>.8);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.x<-1.4&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("corpo").rotation.x,0);
});
