import { test } from "node:test";
import assert from "node:assert/strict";
import { configLuzMesa, pintarLuzMesa } from "./luzMesaCartas.ts";
test("presets do feltro, neon e madeira têm iluminação própria e fallback seguro", () => {
  const mapas = ["feltro","neon","madeira"].map(m => configLuzMesa(m,"alta").cores);
  assert.equal(new Set(mapas.map(x=>JSON.stringify(x))).size,3);
  assert.deepEqual(configLuzMesa("__proto__","media"),configLuzMesa("feltro","media"));
  assert.deepEqual(configLuzMesa("feltro","__proto__" as "media"),configLuzMesa("feltro","media"));
});
test("quatro perfis retiram reflexos e sombras antes do conteúdo", () => {
  assert.deepEqual(["baixa","media","alta","ultra"].map(n => {
    const {sombra,rebote,brilhoExtra}=configLuzMesa("feltro", n as "media");
    return [sombra,rebote,brilhoExtra];
  }),[[false,false,false],[true,false,false],[true,true,false],[true,true,true]]);
});
test("pintura mantém estado e dimensão da cena, sem composição que afete cartas", () => {
  const calls:string[]=[];
  const grad={addColorStop:(n:number, c:string)=>{assert.ok(n>=0&&n<=1);assert.ok(c.length>0)}};
  const ctx={
    save:()=>calls.push("save"), restore:()=>calls.push("restore"),
    scale:(w:number,h:number)=>{assert.equal(w,390);assert.equal(h,844)},
    createRadialGradient:()=>grad,createLinearGradient:()=>grad,
    fillRect:(...xs:number[])=>{assert.deepEqual(xs,[0,0,1,1]);calls.push("fill")},
    strokeRect:()=>calls.push("stroke"),
  } as unknown as CanvasRenderingContext2D;
  pintarLuzMesa(ctx,390,844,"feltro",{centro:"#166534",borda:"#052e16",aro:"#78350f"},"alta");
  assert.deepEqual(calls,["save","fill","fill","fill","fill","fill","restore"]);
});
