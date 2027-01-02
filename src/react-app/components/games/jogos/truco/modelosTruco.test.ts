import test from "node:test";
import assert from "node:assert/strict";
import { geometriasCartaTruco, geometriaMesaTruco, graoPapelTruco, pontosCartaTruco, texturaPapelTruco, LADO_PAPEL_TRUCO } from "./modelosTruco.ts";

test("carta: corpo chanfrado com espessura e superfície de papel plana dentro do contorno",()=>{
  const {corpo,face}=geometriasCartaTruco();
  corpo.computeBoundingBox();face.computeBoundingBox();
  const b=corpo.boundingBox!,f=face.boundingBox!;
  assert.ok(b.max.z-b.min.z>.30);
  assert.equal(f.max.z-f.min.z,0);
  assert.ok(b.max.x>f.max.x&&b.max.y>f.max.y);
  for(const g of [corpo,face]){for(const v of g.getAttribute("normal").array)assert.ok(Number.isFinite(v));g.dispose();}
});
test("mesa: perfil contínuo com cima e base, UV finito e limitado",()=>{
  const g=geometriaMesaTruco(),b=g.boundingBox!;
  assert.ok(b.max.z>2&&b.min.z<-2&&b.max.x>.99&&b.min.x<-.99);
  for(const v of g.getAttribute("uv").array)assert.ok(Number.isFinite(v)&&v>=-1e-5&&v<=1.00001);
  for(const v of g.getAttribute("normal").array)assert.ok(Number.isFinite(v));
  g.dispose();
});
test("papel: textura original determinística opaca, sem dados de carta ou jogador",()=>{
  const a=graoPapelTruco(),b=graoPapelTruco();
  assert.deepEqual(a,b);assert.equal(a.length, LADO_PAPEL_TRUCO**2*4);
  assert.ok(new Set(a.filter((_,i)=>i%4===0)).size>10);
  for(let i=0;i<a.length;i+=4){assert.equal(a[i],a[i+1]);assert.equal(a[i],a[i+2]);assert.equal(a[i+3],255);}
  const t=texturaPapelTruco();assert.equal(t.image.width,64);t.dispose();
});

test("pintas impressas correspondem ao valor sem alterar o domínio",()=>{
  for(const v of ["2","3","4","5","6","7"]){const p=pontosCartaTruco(v);assert.equal(p.length,Number(v));assert.equal(new Set(p.map(x=>x.join(","))).size,p.length);assert.ok(p.every(([x,y])=>Math.abs(x)<.30&&Math.abs(y)<.30));}
  for(const v of ["A","J","Q","K"])assert.deepEqual(pontosCartaTruco(v),[[0,0]]);
});
