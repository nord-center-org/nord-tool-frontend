import test from "node:test";
import assert from "node:assert/strict";
import { CLIMAS_TRUCO, climaTruco, perfilLuzTruco } from "./climaTruco.ts";
import { escalaPorOrcamento } from "../../render/nordRender.ts";
import { NIVEIS } from "../../render/qualidadeNordRender.ts";

test("ambas mesas do catálogo têm iluminação própria e cenário legado é seguro",()=>{
  assert.equal(climaTruco("feltro"),CLIMAS_TRUCO.feltro);
  assert.equal(climaTruco("noite"),CLIMAS_TRUCO.noite);
  for(const t of [undefined,null,"paulista","__proto__","invalid"])assert.equal(climaTruco(t),CLIMAS_TRUCO.feltro);
  assert.notDeepEqual(CLIMAS_TRUCO.feltro.foco,CLIMAS_TRUCO.noite.foco);
  assert.notEqual(CLIMAS_TRUCO.feltro.chave,CLIMAS_TRUCO.noite.chave);
  assert.notDeepEqual(CLIMAS_TRUCO.feltro.madeira,CLIMAS_TRUCO.noite.madeira);
});
test("perfis limitam os buffers nos dois formatos sem remover cartas",()=>{
  for(const [w,h] of [[844,480],[390,844],[3840,2160]]){
    let ant=0;
    for(const nivel of NIVEIS){
      const p=perfilLuzTruco(nivel),escala=escalaPorOrcamento(w,h,3,p.pixels,p.dpr);
      assert.ok(w*h*escala**2<=p.pixels+.001);assert.ok(escala>=ant);assert.ok(p.sombra<=1024);ant=escala;
    }
  }
  assert.equal(perfilLuzTruco("baixa").sombra,0);
});
