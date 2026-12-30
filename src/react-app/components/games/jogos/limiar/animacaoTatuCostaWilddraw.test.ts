import assert from "node:assert/strict";
import test from "node:test";
import {Box3,Mesh} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Tatu alterna diagonais e ondula placas, recolhe cabeça e investe, tomba deixando patas recolhidas",()=>{
 const g=montarMobCosta("tatu-dos-destrocos"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:tatu:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,orig=p("cabeca").position.z;
 const buf=(p("cauda") as Mesh).geometry.getAttribute("position"),arr=Float32Array.from(buf.array);
 a("Caminhada",d.Caminhada/4);assert.ok(p("pata:-1:0").rotation.x<-.20&&p("pata:1:1").rotation.x<-.20);assert.notEqual(p("placa:0").rotation.x,p("placa:5").rotation.x);assert.ok(buf.array.some((v,i)=>Math.abs(v-arr[i])>.01));
 a("Ataque",.48);assert.ok(p("cabeca").position.z<orig-.18);
 a("Ataque",.68);assert.ok(p("corpo").position.z>.08);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.5&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("cabeca").position.z,orig);assert.ok(buf.array.every((v,i)=>Math.abs(v-arr[i])<.00001));
});
