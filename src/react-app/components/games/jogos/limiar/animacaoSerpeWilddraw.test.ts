import assert from "node:assert/strict";
import test from "node:test";
import { Box3,Mesh } from "three";
import { animacoesMob,controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";
import { montarMobGeada } from "./modeloBestiarioGeada.ts";

test("Serpe dos Dutos: onda na cauda, bote de mandíbula aberta e colapso articulado",()=>{
  const g=montarMobGeada("serpe-encanada"),tocar=controlarAnimacaoMob(g,"geada"),dur=animacoesMob(g.name,"geada");
  assert.ok(tocar&&dur);
  const p=(n:string)=>{const o=g.getObjectByName("serpe:"+n);assert.ok(o,n);return o;};
  const corpo=p("corpo"),cab=p("cabeca"),boca=p("mandibula"),elo=p("elo:3"),fole=p("fole");
  assert.ok(fole instanceof Mesh);
  const pts=fole.geometry.getAttribute("position"),e=elo.position.clone(),h=cab.position.clone(),p0=pts.getX(0);
  tocar("Caminhada",.36);const onda=elo.position.clone();
  assert.ok(onda.distanceTo(e)>.05&&Math.abs(pts.getX(0)-p0)>.04);
  tocar("Caminhada",.36+dur.Caminhada);assert.ok(elo.position.distanceTo(onda)<.001);
  tocar("Ataque",.53);assert.ok(cab.position.z<h.z-.3&&boca.rotation.x>.35);
  tocar("Ataque",.69);assert.ok(cab.position.z>h.z+.6&&boca.rotation.x>.60&&elo.position.distanceTo(e)<.08);
  tocar("Ataque",dur.Ataque);assert.ok(cab.position.distanceTo(h)<.001&&boca.rotation.x===0);
  tocar("Morte",dur.Morte);const c=new Box3().setFromObject(corpo,true);
  assert.ok(cab.position.y<.25&&Math.abs(c.min.y)<.002&&c.max.y<.75);
  const fim=cab.position.clone();tocar("Morte",3);assert.ok(cab.position.distanceTo(fim)<.001);
  tocar(undefined);assert.ok(cab.position.distanceTo(h)<.001&&Math.abs(pts.getX(0)-p0)<.001);
});
