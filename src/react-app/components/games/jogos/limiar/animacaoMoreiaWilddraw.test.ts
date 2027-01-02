import assert from "node:assert/strict";
import test from "node:test";
import {Box3,Mesh} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Moreia ondula a pele sem separar do escovém, abre a mandíbula para o bote e desaba sobre a base",()=>{
 const g=montarMobCosta("moreia-do-escovem"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:moreia:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,orig=p("cabeca").position.clone(),pele=p("pele") as Mesh,buf=pele.geometry.getAttribute("position"),pos=Float32Array.from(buf.array);
 a("Caminhada",d.Caminhada/4);assert.ok(p("cabeca").position.distanceTo(orig)>.08);assert.ok(Math.abs(buf.getX(0)-pos[0])<.04);
 a("Ataque",.43);assert.ok(p("mandibula").rotation.x>.41&&p("cabeca").rotation.x<-.31);
 a("Ataque",.64);assert.ok(p("cabeca").rotation.x>.37);
 a("Morte",d.Morte);assert.ok(p("cabeca").position.y<orig.y-.45&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.ok(p("cabeca").position.distanceTo(orig)<.001&&buf.array.every((v,i)=>Math.abs(v-pos[i])<.00001));
});
