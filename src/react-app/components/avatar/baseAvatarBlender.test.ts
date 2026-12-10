import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { DELTA_BRACOS_BASE } from "./deltaBracosBase.ts";
import { geometriaBaseAvatarBlender, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";

test("a base aprovada mantém os 13.380 vértices e a malha fechada na pose de braços",()=>{
  const neutra=geometriaBaseAvatarBlender();
  const erguida=geometriaBaseAvatarBlender({}, {}, true);
  const a=neutra.getAttribute("position"), b=erguida.getAttribute("position");
  assert.equal(a.count,13380);
  assert.equal(neutra.index?.count,26756*3);
  assert.deepEqual(neutra.index?.array,erguida.index?.array);
  const faces=neutra.index!.array, arestas=new Map<number,number>();
  for(let i=0;i<faces.length;i+=3)for(let j=0;j<3;j++){
    const u=faces[i+j],v=faces[i+(j+1)%3];
    const id=Math.min(u,v)*a.count+Math.max(u,v);
    arestas.set(id,(arestas.get(id)??0)+1);
  }
  assert.ok([...arestas.values()].every(n=>n===2),"nenhuma fenda ou face órfã na pele");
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


test("refino vindo do Blender altera só a transição dos braços",()=>{
  const g=geometriaBaseAvatarBlender();
  const rest=g.getAttribute("referenciaRoupa");
  const atual=g.getAttribute("position");
  const delta=new DataView(Uint8Array.from(atob(DELTA_BRACOS_BASE),c=>c.charCodeAt(0)).buffer);
  assert.equal(delta.byteLength % 8,0);
  assert.ok(delta.byteLength>800);
  let ultimo=-1;
  for(let i=0;i<delta.byteLength;i+=8){
    const v=delta.getUint16(i,true);
    assert.ok(v>ultimo&&v<rest.count);
    ultimo=v;
    assert.ok(Math.abs(rest.getX(v))>.15&&rest.getY(v)>1.01&&rest.getY(v)<1.46);
    assert.ok(Math.hypot(atual.getX(v)-rest.getX(v),atual.getY(v)-rest.getY(v),atual.getZ(v)-rest.getZ(v))<.00162);
  }
  g.dispose();
});

test("os olhos neutros preenchem a órbita e a pálpebra encobre a borda",()=>{
  const m=montarBaseAvatarBlender();
  try{
    const pele=m.raiz.children[0] as T.Mesh;
    const olhos=["Olho esquerdo","Olho direito"].map(nome=>m.raiz.getObjectByName(nome)!);
    assert.ok(olhos.every(o=>o instanceof T.Mesh));
    const ray=new T.Raycaster();
    for(const [i,x] of [-.0327,.0327].entries()){
      ray.set(new T.Vector3(x,1.6222,.3),new T.Vector3(0,0,-1));
      const [centro]=ray.intersectObject(olhos[i]);
      const [orbita]=ray.intersectObject(pele);
      assert.ok(centro&&orbita&&centro.distance < orbita.distance-.020);
      ray.set(new T.Vector3(x,1.631,.3),new T.Vector3(0,0,-1));
      const [superior]=ray.intersectObject(olhos[i]);
      const [lid]=ray.intersectObject(pele);
      assert.ok(lid&&(!superior||lid.distance<superior.distance));
    }
  }finally{ m.dispose(); }
});

test("a cor regional da pele permanece a mesma ao editar ou posar",()=>{
  const g=geometriaBaseAvatarBlender();
  const pose=geometriaBaseAvatarBlender({alturaCorpo:75,ombros:35},{olhos:"piscando"},true);
  const a=g.getAttribute("color"),b=pose.getAttribute("color");
  assert.deepEqual(a.array,b.array);
  assert.ok(a.array.every(n=>Number.isFinite(n)&&n>.55&&n<1.25));
  assert.ok(a.getY(495)<.93);
  g.dispose();pose.dispose();
});
