import test from "node:test";import assert from "node:assert/strict";import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobSal} from "./modeloBestiarioSal.ts";import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Ninho de cinco raízes alterna os apoios, infla antes do assobio e apaga ao tombar",()=>{
 const g=montarMobSal("ninho-do-assobio"),a=controlarAnimacaoMob(g,"desfiladeiro-sal"),d=animacoesMob(g.name,"desfiladeiro-sal");assert.ok(a&&d);const p=(n:string)=>g.getObjectByName("sal:ninho:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,alt=b.setFromObject(p("raiz:0"),true).min.y;
 a("Caminhada",.2875);assert.ok(b.setFromObject(p("raiz:0"),true).min.y-alt>.09);a("Ataque",.47);assert.ok(p("casca").scale.x>1.08);a("Ataque",.70);assert.ok(p("orificio:0").scale.x>1.06);
 a("Morte",d.Morte);assert.ok(p("corpo").rotation.z>1.4&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);let n=0;p("casca").traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissive.getHex()){n++;assert.equal(o.material.emissiveIntensity,0);}});assert.ok(n);
 a(undefined);assert.equal(p("casca").scale.x,1);
});
