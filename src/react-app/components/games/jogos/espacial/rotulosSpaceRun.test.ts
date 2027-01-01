import test from "node:test";
import assert from "node:assert/strict";
import { posicionarRotuloEspacial,type RotuloEspacial } from "./rotulosSpaceRun.ts";
test("Space Run: oito nomes próximos cabem sem sobrepor nos três enquadramentos",()=>{
 for(const [w,h] of [[382,214],[600,338],[640,360]]){
  for(const [x,y] of [[12,22],[w*.17,h*.25],[w-14,h-18],[w*.5,h*.5]]){
   const ocupados:RotuloEspacial[]=[];
   for(let i=0;i<8;i++){
    const a=posicionarRotuloEspacial(x+i*.3,y+i*.3,26+i,14,32,w,h,ocupados);
    assert.ok(a.x-a.meia>=-1e-9 && a.x+a.meia<=w+1e-9 && a.y>=32 && a.y+a.altura/2<=h+1e-9);
    assert.ok(ocupados.every(b=>Math.abs(a.x-b.x)>=a.meia+b.meia || Math.abs(a.y-b.y)>=(a.altura+b.altura)/2));
    ocupados.push(a);
   }
  }
 }
});
