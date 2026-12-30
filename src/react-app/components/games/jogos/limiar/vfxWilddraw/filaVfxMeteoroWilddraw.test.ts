import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaVfxMeteoroWilddraw} from "./filaVfxMeteoroWilddraw.ts";
import {EFEITO_FRAGMENTO_CADENTE} from "../poderFragmentoCadenteWilddraw.ts";
import {VISUAL_CHUVA} from "../poderChuvaWilddraw.ts";
const evento=()=>({x:2,y:3,r:1.85,t:0,efeitoVisual:EFEITO_FRAGMENTO_CADENTE});
test("meteoro: só no pouso visual, uma vez por objeto, não altera evento ou RNG",()=>{
 const f=criarFilaVfxMeteoroWilddraw(),e=evento();assert.deepEqual(f.coletar([e],1),[]);
 e.t=.24;const salvo=structuredClone(e);const r=f.coletar([e],1);assert.equal(r.length,1);assert.equal(r[0].evento,e);assert.deepEqual(e,salvo);assert.deepEqual(f.coletar([e],1),[]);
 const outro={...e};assert.equal(f.coletar([outro],1).length,1);f.limpar();assert.equal(f.coletar([outro],1).length,1);
});
test("meteoro: orçamento, efeitos antigos, inválidos e outros estilos usam fallback",()=>{
 const f=criarFilaVfxMeteoroWilddraw(),a={...evento(),t:.24},b={...a};
 assert.equal(f.coletar([a,b],8).length,1);assert.equal(f.coletar([b],1).length,0);
 const c={...a};assert.equal(f.coletar([c],0).length,0);assert.equal(f.coletar([c],1).length,0);
 assert.equal(f.coletar([{...a,t:.7},{...a,x:NaN},{...a,r:Infinity},{...a,efeitoVisual:0,visual:VISUAL_CHUVA}],1).length,0);
});
