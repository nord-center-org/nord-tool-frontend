import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw.ts";
import { lerKitDoBlender,montarComPecasDoBlender } from "./cenaBiomaWilddraw.ts";

import { coordenadaIlha, gerarTerrenoWilddraw, percursoLigacao, pontoIlha } from "./terrenoWilddraw.ts";

function evidencias(raiz:T.Object3D){
  let faces=0, cores=0, matrizes=0, primeiros=0;
  raiz.traverse(no=>{
    if(!(no instanceof T.Mesh))return;
    const g=no.geometry,p=g.getAttribute("position");
    faces+=(g.index?.count??p.count)/3;
    const c=g.getAttribute("color");
    if(c)cores+=c.count;
    matrizes++;
    for(let i=0;i<p.count;i+=83)primeiros+=p.getX(i)*.51+p.getY(i)*.37+p.getZ(i)*.61;
  });
  return {faces,cores,matrizes,primeiros};
}

test("os vinte biomas mantêm as peças e cores do Blender nas variações",async()=>{
  const loader=new GLTFLoader();
  for(const b of BIOMAS_WILDDRAW){
    const raw=readFileSync(`public/games-player/wilddraw/${b.asset}.glb`);
    const orig=await loader.parseAsync(Uint8Array.from(raw).buffer,"");
    const kit=lerKitDoBlender(orig.scene,b.id);
    assert.ok(kit.camadas.some(c=>c.solo)&&kit.camadas.some(c=>c.pedacos.length>0),b.id);
    const a=evidencias(montarComPecasDoBlender(kit,30)),rep=evidencias(montarComPecasDoBlender(kit,30));
    const novo=evidencias(montarComPecasDoBlender(kit,87023));
    assert.deepEqual(a,rep,b.id);
    for(const f of [a,novo]){
      assert.ok(f.faces>700 && f.faces<400000,b.id);
      assert.ok(f.cores>0&&f.matrizes<=kit.camadas.length+1,b.id);
    }
    assert.notEqual(a.primeiros,novo.primeiros,b.id);
  }
});

test("topologia nova por semente, com conexões contínuas entrando nas duas margens",()=>{
  let viu4=false;
  for(const {id} of BIOMAS_WILDDRAW)for(let seed=0;seed<192;seed++){
    const f=gerarTerrenoWilddraw(seed,id);
    assert.deepEqual(f,gerarTerrenoWilddraw(seed,id));
    assert.notDeepEqual(f,gerarTerrenoWilddraw(seed+4,id));
    if(f.tipo===3)assert.equal(f.ilhas.length,1);
    if(f.tipo===2)assert.ok(f.ilhas.length>=3);
    if(f.tipo===1)assert.ok(f.ilhas[1].y-f.ilhas[0].y>.35);
    viu4 ||= f.ilhas.length===4;
    const unidos=new Set([0]);
    for(const l of f.ligacoes){
      assert.ok(unidos.has(l.a)&&!unidos.has(l.b));
      unidos.add(l.b);
      const a=f.ilhas[l.a],b=f.ilhas[l.b],ponte=percursoLigacao(a,b,l);
      for(const [t,ilha] of [[0,a],[1,b]] as const){
        for(const lado of [-l.largura/2,0,l.largura/2]){
          const [x,y,z]=ponte(t,lado),c=coordenadaIlha(ilha,x,z);
          assert.ok(c.t<.96,"a travessia entra na margem, não só encosta");
          const solo=pontoIlha(ilha,c.a,c.t)[1];
          assert.ok(y>=solo&&y-solo<.14,"o piso encontra o terreno na cabeceira");
        }
      }
      for(let j=1;j<81;j++){
        const p=ponte((j-1)/80),q=ponte(j/80);
        assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<.18,"piso sem quebra");
      }
    }
    assert.equal(unidos.size,f.ilhas.length);
  }
  assert.ok(viu4);
});

test("Jardim não transplanta detrito elevado sem base ou estrutura de apoio",async()=>{
  const raw=readFileSync("public/games-player/wilddraw/jardim-ruinas.glb");
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,"");
  const seeds=[17,30,70,141,183,251];
  const montar=(raiz:T.Object3D)=>seeds.map(seed=>evidencias(montarComPecasDoBlender(lerKitDoBlender(raiz,"jardim"),seed)));
  const esperado=montar(scene);
  const detrito=new T.Mesh(new T.BoxGeometry(.07,.07,.07),new T.MeshStandardMaterial());
  detrito.name="04 Fragmento solto";
  detrito.position.set(5,1.9,3);
  scene.add(detrito);
  assert.deepEqual(montar(scene),esperado);
});

test("na Mina de Âmbar todos os dormentes mantêm contato com a primeira ilha",async()=>{
  const raw=readFileSync("public/games-player/wilddraw/mina-ambar.glb");
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,"");
  const kit=lerKitDoBlender(scene,"mina-ambar");
  for(let seed=16;seed<40;seed++){
    const arte=montarComPecasDoBlender(kit,seed);
    const p=(arte.children[1] as T.Mesh).geometry.getAttribute("position");
    const ilha=gerarTerrenoWilddraw(seed,"mina-ambar").ilhas[0];
    let cursor=0, dormentes=0;
    for(const f of kit.camadas[1].pedacos){
      const ehDormente=f.topo-f.base<.11 && f.peso>.61 && f.peso<.85;
      if(ehDormente){
        let contato=Infinity;
        for(let j=cursor;j<cursor+f.vertices.length;j++){
          const uv=coordenadaIlha(ilha,p.getX(j),p.getZ(j));
          assert.ok(uv.t<1,"dormente com projeção fora do terreno");
          const solo=pontoIlha(ilha,uv.a,uv.t)[1];
          contato=Math.min(contato,p.getY(j)-solo);
        }
        assert.ok(contato<.015 && contato>-.09,"dormente sem apoio ou abaixo do piso");
        dormentes++;
      }
      cursor+=f.vertices.length;
    }
    assert.ok(dormentes>=18);
  }
});
