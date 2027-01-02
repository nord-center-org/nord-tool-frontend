import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { criarModelosCarroCaos, criarPrediosCaos, geometriaCarroCaos, geometriaPredioCaos, geometriaCopaCaos, pixelsFachadaCaos, texturaFachadaCaos, texturaAsfaltoCaos, geometriaPavimentoCaos, PILOTO_CAOS } from "./modelosCaos.ts";
import { janelasCaos, chanfroPredioCaos } from "./luzCaos.ts";
import { novaPartidaCaos } from "../../../../utils/games/caos.ts";

test("carrocerias originais têm perfis diferentes, normais finitas e dimensões controladas", () => {
  const perfis = [];
  for (const tipo of ["rua","policia","sucata"] as const) {
    const m=geometriaCarroCaos(tipo);
    perfis.push(Array.from(m.corpo.attributes.position.array));
    for (const g of [m.corpo,m.cabine]) {
      assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite));
      assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite));
      assert.ok(g.index && g.index.count > 120 && g.index.count < 400);
      assert.ok(g.boundingBox!.min.y >= 0 && g.boundingBox!.max.x < 1.26 && g.boundingBox!.min.x > -1.26);
      const a=g.index!.array,n=g.attributes.normal;
      const i=a[0]; assert.ok(n.getY(i)<0, "normal inferior voltada para fora");
      g.dispose();
    }
  }
  assert.notDeepEqual(perfis[0],perfis[1]);
  assert.notDeepEqual(perfis[1],perfis[2]);
});

test("rodas, carroceria e luzes compartilham malhas e encaixam na carroceria", () => {
  const vidro=new T.MeshStandardMaterial(),metal=new T.MeshStandardMaterial(),pintura=new T.MeshStandardMaterial();
  const m=criarModelosCarroCaos(vidro,metal);
  const a=m.criar("rua",pintura),b=m.criar("rua",pintura);
  assert.equal(a.children.length,6);
  for(let i=0;i<a.children.length;i++)assert.equal((a.children[i] as T.Mesh).geometry,(b.children[i] as T.Mesh).geometry);
  for (const tipo of ["rua","policia","sucata"] as const) {
    const q=m.criar(tipo,pintura),box=new T.Box3().setFromObject(q);
    assert.ok(box.min.y>=-.03&&box.min.y<=0&&box.max.y<1.4);
    assert.ok(box.min.x>=-1.3&&box.max.x<=1.3&&box.min.z>=-.9&&box.max.z<=.9);
    const corpo=new T.Box3().setFromObject(q.children[0]),farol=new T.Box3().setFromObject(q.children[4]),lanterna=new T.Box3().setFromObject(q.children[5]);
    assert.ok(farol.min.x<=corpo.max.x+.01&&lanterna.max.x>=corpo.min.x-.01);
  }
  let descartes=0;(a.children[0] as T.Mesh).geometry.addEventListener("dispose",()=>descartes++);
  m.destruir();assert.equal(descartes,1);vidro.dispose();metal.dispose();pintura.dispose();
});

test("fachadas chanfradas e terraços instanciados preservam a pegada, sem mexer na cidade", () => {
  const e=novaPartidaCaos({modo:"corrida",cidade:"centro",semente:93,jogadores:[{bot:null}]});
  const geos=([0,1,2] as const).map(geometriaPredioCaos),mats=[new T.MeshStandardMaterial(),new T.MeshStandardMaterial(),new T.MeshStandardMaterial(),new T.MeshStandardMaterial()];
  const antes=JSON.stringify(e.predios);const cidade=criarPrediosCaos(e.predios,geos,mats,mats[0]);
  assert.equal(JSON.stringify(e.predios),antes);
  assert.ok(cidade.grupo.children.length<=13);
  assert.equal(cidade.grupo.children.reduce((n,m)=>n+(m as T.InstancedMesh).count,0),e.predios.length*2);
  const box=new T.Box3().setFromObject(cidade.grupo);
  assert.ok(box.min.y>=-1e-5&&box.max.y<=Math.max(...e.predios.map(p=>p.altura))+.65+1e-5);
  assert.ok(box.min.x>=0&&box.max.x<=154&&box.min.z>=0&&box.max.z<=154);
  let descartes=0;for(const m of cidade.grupo.children)(m as T.InstancedMesh).addEventListener("dispose",()=>descartes++);
  const n=cidade.grupo.children.length;cidade.destruir();assert.equal(descartes,n);assert.equal(cidade.grupo.children.length,0);
  for (const tipo of [0,1,2] as const) { const g=geometriaCopaCaos(tipo);g.computeBoundingBox();assert.equal(g.boundingBox!.min.y,0);assert.ok(g.boundingBox!.max.y>2);g.dispose(); }
  for(const g of geos)g.dispose();for(const m of mats)m.dispose();
});

test("todas as janelas têm suporte na face plana, mesmo com chanfros",()=>{
  for(const cidade of ["centro","porto","noite"] as const) {
    const e=novaPartidaCaos({modo:"corrida",cidade,semente:93,jogadores:[{bot:null}]});
    const j=janelasCaos(e.predios,cidade,true);assert.ok(j.length>100);
    for(const w of j) assert.ok(e.predios.some((p,i)=>{
      const ch=chanfroPredioCaos(i%3),bx=(p.x1-p.x0)*ch,bz=(p.z1-p.z0)*ch;
      return w.y+w.altura/2<=p.altura && (w.ang===0?
        (Math.abs(w.z-p.z0)<.02||Math.abs(w.z-p.z1)<.02)&&w.x-w.largura/2>=p.x0+bx-1e-6&&w.x+w.largura/2<=p.x1-bx+1e-6:
        (Math.abs(w.x-p.x0)<.02||Math.abs(w.x-p.x1)<.02)&&w.z-w.largura/2>=p.z0+bz-1e-6&&w.z+w.largura/2<=p.z1-bz+1e-6);
    }), "janela fora da área plana");
  }
});

test("piloto no assento fixo respeita seção da cabine, revestimento é determinístico",()=>{
  const {cabine,corpo}=geometriaCarroCaos("rua");
  const a= new T.PlaneGeometry(PILOTO_CAOS.largura,PILOTO_CAOS.altura).rotateY(-Math.PI/2).translate(PILOTO_CAOS.x,PILOTO_CAOS.y,0);
  const pos=a.attributes.position;
  for(let i=0;i<pos.count;i++){
    assert.ok(Math.abs(pos.getX(i)-PILOTO_CAOS.x)<1e-6);
    // Na seção entre -.40 e .05: piso .73–.75, teto 1.14–1.17, meia largura superior .38–.40.
    assert.ok(pos.getY(i)>=.75&&pos.getY(i)<=1.14);
    assert.ok(Math.abs(pos.getZ(i))<=.38);
  }
  assert.deepEqual(pixelsFachadaCaos(),pixelsFachadaCaos());const t=texturaFachadaCaos();
  assert.equal(t.image.width,64);assert.equal(t.repeat.x,4);assert.equal(t.repeat.y,7);
  assert.equal(t.wrapS,T.RepeatWrapping);t.dispose();a.dispose();cabine.dispose();corpo.dispose();
});
test("asfalto mantém escala de microgrão em ruas de comprimentos diferentes",()=>{
  const t=texturaAsfaltoCaos();
  assert.equal(t.image.width,64);assert.equal(t.wrapS,T.RepeatWrapping);
  for(const [w,h] of [[10,164],[164,10]]){
    const g=geometriaPavimentoCaos(w,h),uv=g.attributes.uv;
    assert.equal(Math.max(...Array.from({length:uv.count},(_,i)=>uv.getX(i)))-Math.min(...Array.from({length:uv.count},(_,i)=>uv.getX(i))),w/4);
    assert.equal(Math.max(...Array.from({length:uv.count},(_,i)=>uv.getY(i)))-Math.min(...Array.from({length:uv.count},(_,i)=>uv.getY(i))),h/4);g.dispose();
  }
  t.dispose();
});
test("64 cruzamentos têm UV mundial idêntico para as ruas sobrepostas",()=>{
  const amostrar=(g:T.BufferGeometry,cx:number,cz:number,x:number,z:number)=>{
    const p=g.attributes.position,uv=g.attributes.uv;
    return [uv.getX(0)+(x-cx-p.getX(0))/4,uv.getY(0)+(-z+cz-p.getY(0))/4];
  };
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*22,z=j*22,a=geometriaPavimentoCaos(10,164,x,77),b=geometriaPavimentoCaos(164,10,77,z);
    for(const [dx,dz] of [[0,0],[-4,-4],[4,4],[-4,4],[4,-4]]){
      assert.deepEqual(amostrar(a,x,77,x+dx,z+dz),amostrar(b,77,z,x+dx,z+dz));
    }
    a.dispose();b.dispose();
  }
});
test("rodas animam em sentidos opostos, somente dianteiras esterçam e a suspensão não desloca pneus",()=>{
  const vidro=new T.MeshStandardMaterial(),metal=new T.MeshStandardMaterial(),pintura=new T.MeshStandardMaterial();
  const modelos=criarModelosCarroCaos(vidro,metal),g=modelos.criar("rua",pintura);
  const pneus=g.children[2] as T.InstancedMesh,aros=g.children[3] as T.InstancedMesh;
  assert.equal(pneus.count,4);assert.equal(aros.count,4);
  const matriz=(m:T.InstancedMesh,i:number)=>{const a=new T.Matrix4();m.getMatrixAt(i,a);return a;};
  const iniciais=Array.from({length:4},(_,i)=>matriz(pneus,i));
  const piloto=new T.Object3D();piloto.position.set(PILOTO_CAOS.x,PILOTO_CAOS.y,0);g.add(piloto);
  for(let i=0;i<15;i++)modelos.animar(g,i*.05,.42,1/60,true,true);
  const frente=matriz(pneus,2),tras=matriz(pneus,0);
  assert.notDeepEqual(frente.elements,iniciais[2].elements);
  assert.notEqual(frente.elements[2],tras.elements[2]);
  for(let i=0;i<4;i++){
    const a=matriz(pneus,i),b=matriz(aros,i);
    assert.deepEqual(a.elements,b.elements);
    assert.ok(a.elements.every(Number.isFinite));
    assert.ok(Math.abs(a.elements[13]-.31)<1e-6);
  }
  assert.notEqual(g.children[0].rotation.x,0);
  assert.notEqual(piloto.rotation.x,0);
  modelos.reiniciar(g);
  iniciais.forEach((a,i)=>assert.deepEqual(matriz(pneus,i).elements,a.elements));
  assert.ok(Math.abs(g.children[0].rotation.x)<1e-9);assert.ok(Math.abs(piloto.rotation.x)<1e-9);
  modelos.animar(g,0,.1,1/60,false,true);
  const avanco=matriz(pneus,0).elements[1];modelos.reiniciar(g);
  modelos.animar(g,0,-.1,1/60,false,true);
  assert.ok(Math.abs(matriz(pneus,0).elements[1]+avanco)<1e-6);
  const antes=matriz(pneus,0);
  for(let i=0;i<15;i++)modelos.animar(g,0,-.1,1/60,false,false,true);
  assert.deepEqual(matriz(pneus,0).elements,antes.elements);
  let dispose=0;pneus.addEventListener("dispose",()=>dispose++);aros.addEventListener("dispose",()=>dispose++);
  modelos.descartar(g);modelos.destruir();assert.equal(dispose,2);
  vidro.dispose();metal.dispose();pintura.dispose();
});