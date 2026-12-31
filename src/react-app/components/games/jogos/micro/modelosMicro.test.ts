import test from "node:test";
import * as T from "three";
import assert from "node:assert/strict";
import { geometriaMonopostoMicro, geometriaBoxMicro, geometriaCopaMicro, geometriaMarcoMicro, locaisDecorMicro, uvFaixaMicro, geometriaPainelBoxMicro, FAMILIA_MICRO } from "./modelosMicro.ts";
import { MICRO_PISTAS, MICRO_MEIA_PISTA, desvioPistaMicro } from "../../../../utils/games/microCorrida.ts";

test("monoposto original: cinco famílias com UV e silhueta de corrida, rodas apoiadas e pivot no centro",()=>{
  const model=geometriaMonopostoMicro();assert.equal(Object.keys(model).length,5);
  let tris=0;
  for(const g of Object.values(model)){g.computeBoundingBox();const b=g.boundingBox!;assert.ok(b.min.y>=-.000001&&b.max.y<=.036);assert.ok(b.min.x>=-.033&&b.max.x<=.033);assert.ok(b.min.z>=-.019&&b.max.z<=.019);assert.equal(g.attributes.uv.count,g.attributes.position.count);assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite));tris+=(g.index?.count??g.attributes.position.count)/3;g.dispose();}
  assert.ok(tris<1700, String(tris));
});
test("vinte pistas mapeiam cinco famílias cenográficas com formas contínuas apoiadas",()=>{
  assert.deepEqual(new Set(Object.keys(FAMILIA_MICRO)),new Set(MICRO_PISTAS));
  for(const f of new Set(Object.values(FAMILIA_MICRO))){const box=geometriaBoxMicro(f),copa=geometriaCopaMicro(f),marco=geometriaMarcoMicro(f);for(const g of[box.tronco,box.cobertura,copa,marco]){g.computeBoundingBox();assert.ok(g.boundingBox!.min.y>=-.000001);assert.equal(g.attributes.uv.count,g.attributes.position.count);assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite));g.dispose();}}
});

test("props apoiados não invadem pit central, faixa da pista ou outros props nas vinte pistas",()=>{
  for(const pista of MICRO_PISTAS){const lugares=locaisDecorMicro(pista);assert.ok(lugares.length>=2,pista);for(const [i,l] of lugares.entries()){
    for(let j=0;j<96;j++){const t=j*Math.PI/48,x=l.x+Math.cos(t)*l.raio,y=l.z+Math.sin(t)*l.raio;assert.ok(Math.hypot(x,y)>=.13-1e-8,pista);assert.ok(desvioPistaMicro(pista,x+.5,y+.5)<=-MICRO_MEIA_PISTA,pista);}
    assert.ok(lugares.slice(i+1).every(q=>Math.hypot(l.x-q.x,l.z-q.z)>=l.raio+q.raio+.004-1e-9));
  }}
});

test("UVs dos dois tipos de faixa têm área, inclusive parede vertical na costura angular",()=>{
  for(const data of [[.15,0,.2,.18,0,.21,.18,0,.18],[-.3,0,.001,-.3,0,-.001,-.3,.02,-.001],[-.3,0,.001,-.3,.02,-.001,-.3,.02,.001]]){
    const [a,b,c,d,e,f]=uvFaixaMicro(data);assert.ok(Math.abs((c-a)*(f-b)-(e-a)*(d-b))>1e-8);assert.ok([a,b,c,d,e,f].every(Number.isFinite));
  }
});
test("portas e janelas seguem a fachada inclinada sem flutuar",()=>{
  const m=new T.MeshBasicMaterial({side:T.DoubleSide}), box=geometriaBoxMicro("garagem"), parede=new T.Mesh(box.tronco,m);
  for(const [x0,x1,y0,y1] of [[-.36,.36,.04,.31],[-.41,-.21,.35,.47],[.21,.41,.35,.47]]){
    const g=geometriaPainelBoxMicro(x0,x1,y0,y1), painel=new T.Mesh(g,m);
    for(const t of [.15,.5,.85])for(const v of [.15,.5,.85]){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*v;const r=new T.Raycaster(new T.Vector3(x,y,-2),new T.Vector3(0,0,1));const a=r.intersectObject(painel)[0],b=r.intersectObject(parede)[0];assert.ok(a&&b);assert.ok(Math.abs(b.distance-a.distance-.008)<1e-6, `${b.distance-a.distance}`);}
    g.dispose();
  }box.tronco.dispose();box.cobertura.dispose();m.dispose();
});
