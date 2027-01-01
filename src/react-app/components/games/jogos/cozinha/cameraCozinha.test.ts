import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { enquadrarCozinha, layoutCozinha, posicaoCozinhaVisual } from "./cameraCozinha.ts";

test("enquadra os oito cantos de ambas as cozinhas incluindo chef e rótulo em todas as telas",()=>{
  for(const largura of [13,26])for(const [w,h] of [[320,470],[390,730],[844,260],[700,580],[1280,600],[2600,300]]){
    const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);
    const l=layoutCozinha(largura,w,h);
    enquadrarCozinha(camera,l.largura,w/h,l.altura);
    for(const x of [0,l.largura])for(const y of [0,2.2])for(const z of [0,l.altura]){
      const p=new THREE.Vector3(x,y,z).project(camera);
      assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95&&Math.abs(p.z)<1,`${largura} ${w}×${h}: ${p.toArray()}`);
    }
  }
});

test("duelo empilha no retrato sem mudar estado nem sobrepor área das cozinhas",()=>{
  const l=layoutCozinha(26,390,730);
  assert.deepEqual(l,{empilhado:true,largura:13,altura:14.6});
  assert.deepEqual(posicaoCozinhaVisual(2.5,4.5,true),{x:2.5,z:4.5});
  const p=posicaoCozinhaVisual(15.5,4.5,true);assert.equal(p.x,2.5);assert.ok(Math.abs(p.z-12.1)<1e-9);
  assert.equal(layoutCozinha(26,844,350).empilhado,false);
  assert.deepEqual(posicaoCozinhaVisual(15.5,4.5,false),{x:15.5,z:4.5});
});
