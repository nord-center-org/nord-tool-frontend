import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh,MeshStandardMaterial,Vector3 } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobEclipse } from "./modeloBestiarioEclipse.ts";

test("Urna: braços alternados, dois anéis de golpes defasados e barro apoiado sem brilho",()=>{
  const g=montarMobEclipse("tentaculo-urna"),tocar=controlarAnimacaoMob(g,"eclipse"),dur=animacoesMob(g.name,"eclipse");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("urna:"+n);assert.ok(o,n);return o;};
  const casco=p("casco"),luz=p("luz"),base=g.getObjectByName("urna:corpo")!.position.clone();
  assert.ok(luz instanceof Mesh&&luz.material instanceof MeshStandardMaterial);
  const pontas=[0,1,3].map(i=>{const m=p("braco:"+i);assert.ok(m instanceof Mesh);const a=m.geometry.getAttribute("position");
    return ()=>new Vector3().fromBufferAttribute(a,a.count-4);});
  g.updateWorldMatrix(true,true);const piso=new Box3().setFromObject(g,true).min.y;
  tocar("Caminhada",.37);assert.ok(pontas[0]().y>pontas[2]().y+.10);
  const apoio=pontas[0]();tocar("Caminhada",.37+dur.Caminhada);assert.ok(apoio.distanceTo(pontas[0]())<.001);
  tocar("Ataque",.55);const enrolado=pontas[0]();assert.ok(luz.material.emissiveIntensity>1);
  tocar("Ataque",.80);assert.ok(pontas[0]().length()>enrolado.length()+.19);
  const jovem=pontas[1]();tocar("Ataque",.96);assert.ok(pontas[1]().length()>jovem.length()+.07);
  tocar("Ataque",dur.Ataque);assert.ok(p("corpo").position.distanceTo(base)<.001);
  tocar("Morte",dur.Morte);casco.updateWorldMatrix(true,true);
  assert.ok(Math.abs(new Box3().setFromObject(casco,true).min.y-piso)<.004&&luz.material.emissiveIntensity===0);
  const repouso=pontas[0]();tocar("Morte",3.5);assert.ok(repouso.distanceTo(pontas[0]())<.001);
  tocar(undefined);assert.ok(p("corpo").position.distanceTo(base)<.001);
});
