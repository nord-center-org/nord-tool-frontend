import { test } from "node:test";
import assert from "node:assert/strict";
import { pistaDe, chaoEm, projetar } from "../../../../utils/games/kartNatalPistas.ts";
import { apoioKart, criarCacheApoioKart } from "./kartNatalApoio.ts";

test("apoio acompanha a pista inclinada, inclusive caixas da Neon e Espaco",()=>{
  for(const [id,i] of [["neon",100],["espaco",281]] as const){
    const p=pistaDe(id),t=p.tangentes[i],q=p.pontos[i];
    for(const l of [-2.7,-.9,.9,2.7]){
      const x=q.x-Math.sin(t)*l,z=q.z+Math.cos(t)*l;
      const a=apoioKart(p,x,z), esperado=projetar(p,i,x,z,chaoEm(p,i,x,z));
      assert.ok(a.valido); assert.ok(Math.hypot(a.x-esperado.x,a.y-esperado.y,a.z-esperado.z)<1e-6);
      assert.ok(a.y>chaoEm(p,i,x,z)+1);
      assert.ok(Math.abs(Math.hypot(a.nx,a.ny,a.nz)-1)<1e-8&&a.ny>0);
    }
  }
});

test("arena fica plana, fosso nao tem apoio e cache invalida entre pistas",()=>{
  assert.deepEqual(apoioKart(null,7,9),{x:7,y:0,z:9,nx:0,ny:1,nz:0,valido:true});
  const p=pistaDe("verde"),i=p.rampa!.buraco0+2,q=p.pontos[i]; assert.equal(apoioKart(p,q.x,q.z).valido,false);
  const cache=criarCacheApoioKart(), a=cache(p,7,9); assert.equal(cache(p,7,9),a);
  assert.notEqual(cache(pistaDe("neon"),7,9),a); assert.notEqual(cache(p,7,9),a);
});
