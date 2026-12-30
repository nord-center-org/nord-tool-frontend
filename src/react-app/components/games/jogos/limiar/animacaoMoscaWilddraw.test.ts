import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh,MeshStandardMaterial,Vector3} from "three";
import {montarMobBrejo} from "./modeloBestiarioBrejo.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Mosca: asas defasadas, carga luminosa, estol e pouso",()=>{
 const g=montarMobBrejo("mosca-lamparina"),tocar=controlarAnimacaoMob(g,"brejo-sinos"),dur=animacoesMob(g.name,"brejo-sinos");assert.ok(tocar&&dur);
 const p=(n:string)=>{const o=g.getObjectByName("mosca-lamparina:"+n);assert.ok(o,n);return o;};
 const asa=p("asa:1:0"),atras=p("asa:1:1"),luz=p("luz");assert.ok(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial);
 const base=luz.material.emissiveIntensity,corpo=p("corpo"),pos=corpo.getWorldPosition(new Vector3());
 tocar("Caminhada",.12);assert.ok(Math.abs(asa.rotation.z-atras.rotation.z)>.12);
 tocar("Ataque",.87);assert.ok(luz.material.emissiveIntensity>base*2);
 tocar("Morte",dur.Morte);g.updateWorldMatrix(true,true);assert.ok(luz.material.emissiveIntensity<.001);assert.ok(Math.abs(new Box3().setFromObject(g,true).min.y-.025)<.003);
 tocar(undefined);g.updateWorldMatrix(true,true);assert.ok(corpo.getWorldPosition(new Vector3()).distanceTo(pos)<.001);
});
