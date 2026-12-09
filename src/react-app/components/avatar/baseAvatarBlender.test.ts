import test from "node:test";
import assert from "node:assert/strict";
import { geometriaBaseAvatarBlender } from "./baseAvatarBlender.ts";

test("a base aprovada mantém os 13.380 vértices e a malha fechada na pose de braços",()=>{
  const neutra=geometriaBaseAvatarBlender();
  const erguida=geometriaBaseAvatarBlender({}, {}, true);
  const a=neutra.getAttribute("position"), b=erguida.getAttribute("position");
  assert.equal(a.count,13380);
  assert.equal(neutra.index?.count,26756*3);
  assert.deepEqual(neutra.index?.array,erguida.index?.array);
  let central=0,bordas=0;
  for(let i=0;i<a.count;i++){
    const d=Math.hypot(a.getX(i)-b.getX(i),a.getY(i)-b.getY(i),a.getZ(i)-b.getZ(i));
    assert.ok(Number.isFinite(d));
    if(Math.abs(a.getX(i))<.055&&a.getY(i)<1.3)central=Math.max(central,d);
    if(Math.abs(a.getX(i))>.23&&d>.05)bordas++;
  }
  assert.ok(central<.002, "elevar braços não pode deformar a linha central do tronco");
  assert.ok(bordas>100,"é preciso mover a geometria real, não apenas a câmera");
  neutra.dispose();erguida.dispose();
});
test("o ajuste de altura deforma a mesma malha",()=>{
  const baixa=geometriaBaseAvatarBlender({alturaCorpo:10});
  const alta=geometriaBaseAvatarBlender({alturaCorpo:90});
  baixa.computeBoundingBox();alta.computeBoundingBox();
  assert.equal(baixa.getAttribute("position").count,alta.getAttribute("position").count);
  assert.ok(alta.boundingBox!.max.y-baixa.boundingBox!.max.y>.1);
  baixa.dispose();alta.dispose();
});
