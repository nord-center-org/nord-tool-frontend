import test from "node:test";
import assert from "node:assert/strict";
import { LUZ_MINA, FEIXE_MINA, HALO_MINA, pixelsFeixeMina, pixelsHaloMina, lampadasGaleria, limiteLuzesMina, clarãoMina } from "./luzMineracao.ts";
import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";
import type { MinaMineracao } from "./motorMineracao.ts";
test("Mina: três ambientes originais, feixes determinísticos com bordas transparentes", () => {
  const resultados = (Object.keys(LUZ_MINA) as MinaMineracao[]).map(m => {
    const p = pixelsFeixeMina(m), [w,h] = FEIXE_MINA;
    assert.equal(p.length,w*h*4); assert.deepEqual(p,pixelsFeixeMina(m));
    assert.equal(pixelsHaloMina(m).length,HALO_MINA*HALO_MINA*4);
    const a = p.filter((_,i)=>i%4===3);
    assert.ok(a.some(x=>x>30)); assert.ok(a.every(x=>x<=104));
    assert.ok(a.slice(0,w).every(x=>x===0));
    assert.ok(Array.from({length:h},(_,i)=>a[i*w+w-1]).every(x=>x===0));
    return p;
  });
  assert.notDeepEqual(resultados[0],resultados[1]);assert.notDeepEqual(resultados[1],resultados[2]);
});
test("Mina: lamparinas nunca ocupam rochas ou ficam sem parede de apoio; teto e espaçamento",()=>{
  const w=32,h=22,b=Array(w*h).fill(1);
  for(let y=4;y<h-1;y++) for(let x=2;x<w-2;x+=2) b[y*w+x]=0;
  const ls=lampadasGaleria(b,w,h,3);assert.ok(ls.length>0&&ls.length<=6);
  for(let i=0;i<ls.length;i++){const a=ls[i],x=Math.floor(a.x),y=Math.floor(a.y);
    assert.equal(b[y*w+x],0);assert.ok(b[y*w+x+a.lado]>0);
    assert.ok(ls.slice(0,i).every(o=>Math.hypot(a.x-o.x,a.y-o.y)>=3.2));
  }
  assert.deepEqual(lampadasGaleria(Array(w*h).fill(1),w,h,3),[]);
});
test("Mina: reduz efeitos na qualidade baixa e respeita redução de clarão",()=>{
 assert.deepEqual((["baixa","media","alta","ultra"] as NivelQualidade[]).map(limiteLuzesMina),[0,2,4,4]);
 assert.equal(clarãoMina(0,false),0);assert.equal(clarãoMina(NaN,false),0);
 assert.ok(clarãoMina(.35,true)<clarãoMina(.35,false));assert.ok(clarãoMina(100,false)<=.22);
});
