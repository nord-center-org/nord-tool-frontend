import {estilosAuraWilddraw} from "./visuaisItensEAurasWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {poseItemWilddraw,poseAuraWilddraw} from "./visuaisItensEAurasWilddraw.ts";
test("drops têm cor, brilho e partículas próprias por classe, com escala e altura legíveis",()=>{
  const tipos=["moeda","diamante","coração","elixir"];
  const cores=new Set<string>();
  for(const tipo of tipos){
    const p=poseItemWilddraw(tipo,1.2,4);cores.add(p.cor);
    assert.ok(p.altura>=.25&&p.altura<=.355);assert.ok(p.escala>.2);assert.ok(p.brilho>=.64&&p.brilho<=1);
    assert.ok(p.particulas.length>=2&&p.particulas.length<=4);
    assert.notDeepEqual(p,poseItemWilddraw(tipo,1.3,4));
    assert.notDeepEqual(p,poseItemWilddraw(tipo,1.2,5));
    assert.deepEqual(p,poseItemWilddraw(tipo,1.2,4));
    for(const k of p.particulas)assert.ok(k.op>=0&&k.op<=1&&k.z>=0&&k.z<=.8);
  }
  assert.equal(cores.size,tipos.length);
  assert.equal(poseItemWilddraw("diamante",0,0).particulas.length,4);
});
test("auras têm dois aros baixos e runas distintas por status, sem expansão excessiva",()=>{
  const tipos=["escudo","buff","debuff","cura","brasa","faisca","gelo","nevoa","esquiva","imune","base","quartzo","trindade","erosao","raiz","umbral","silencio","quietude","acordo","estase","seda"];
  const cores=new Set<string>();
  for(const tipo of tipos){
    const p=poseAuraWilddraw(tipo,5,2,.8);cores.add(p.cor);
    assert.equal(p.aneis.length,2);assert.ok(p.marcas.length>=3&&p.marcas.length<=5);
    assert.ok(p.raio>=.63&&p.raio<=1.01);assert.ok(p.aneis.every(k=>k.z<=.075&&k.op>=0&&k.op<=1));
    assert.ok(p.marcas.every(k=>k.z<.37&&k.op<=1&&Math.hypot(k.x,k.y)<=1.02));
    assert.notDeepEqual(p,poseAuraWilddraw(tipo,5.1,2,.8));
  }
  assert.equal(cores.size,tipos.length);
  assert.deepEqual(poseAuraWilddraw("faísca",6,1,1),poseAuraWilddraw("faisca",6,1,1));
  assert.notEqual(poseAuraWilddraw("buff",6,1,1).giro,poseAuraWilddraw("debuff",6,1,1).giro);
});

test("auras seguem estados reais e limitam a sobreposição",()=>{
  assert.deepEqual(estilosAuraWilddraw({},100),[]);
  assert.deepEqual(estilosAuraWilddraw({escudo:4,cartas:["trindade"]},100),["escudo","trindade"]);
  assert.deepEqual(estilosAuraWilddraw({escudo:4,sedaAte:200,estaseAte:300},100,{tipo:"debuff",ate:101}),["debuff","estase"]);
  assert.deepEqual(estilosAuraWilddraw({escudo:4,sedaAte:99},100,{tipo:"debuff",ate:100}),["escudo"]);
});
