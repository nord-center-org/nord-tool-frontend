import { test } from "node:test";
import assert from "node:assert/strict";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { construirSoloJardim, baseSolidaJardim, BASE_BARRANCO_JARDIM, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";

test("barrancos acompanham a borda contínua e não deixam pedras acima da fundação",()=>{
  const campo=criarCampoPartidaWilddraw(79,false,"jardim");
  const {geometria,rochas}=construirSoloJardim(campo);
  const p=geometria.getAttribute("position");
  const cotas=new Set<number>();
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    assert.ok(Number.isFinite(y));
    if(y<0)cotas.add(Math.round(y*100));
  }
  assert.ok(cotas.size>=45,"Talude deve ter inclinações e degraus orgânicos, não um só muro liso");
  assert.ok(rochas.length>8);
  for(const r of rochas){assert.ok(r.base<=baseSolidaJardim(campo,r.x,r.y)+.15);}
  const fora={x:-5,y:7};
  assert.equal(campo.solo(fora.x,fora.y),undefined,"o controle permanece dentro da área jogável");
  assert.ok(limiteVisualJardim(campo,fora.x,fora.y)>0,"terra continua visível fora da área jogável");
  assert.ok(baseSolidaJardim(campo,fora.x,fora.y)>BASE_BARRANCO_JARDIM);
  geometria.dispose();
});
