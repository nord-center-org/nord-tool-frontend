import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR, gerarBaseAvatar, gerarOpcoesAvatar, lerConfigBaseAvatar, sementeAvatar } from "./configBaseAvatar.ts";
import { aplicarOclusaoAvatar, posicaoRepouso, refinarMateriaisAvatar } from "./acabamentoAvatar3d.ts";

await carregarCorpoHumano();
const livre={rosto:false,cabelo:false,roupa:false};
const pele=(raiz:T.Object3D)=>raiz.getObjectByName("NordTool | anatomia humana") as T.Mesh;

test("a oclusão escurece dobras sem contaminar a cor compartilhada da pele",()=>{
  const a=montarBaseAvatarBlender({...CONFIG_BASE_AVATAR,cabelo:"curto",aparencia:{estiloRoupa:"casual"}});
  const antes=Float32Array.from(pele(a.raiz).geometry.getAttribute("color").array);
  aplicarOclusaoAvatar(a.raiz);
  const ao=pele(a.raiz).geometry.userData.oclusaoAvatar as Float32Array;
  assert.equal(ao.length,13380);
  const media=ao.reduce((s,v)=>s+v,0)/ao.length;
  assert.ok(media>.45&&media<.95,`média ${media}`);
  assert.ok(Math.min(...ao)<.45,"alguma dobra precisa ficar escura");
  const b=montarBaseAvatarBlender({...CONFIG_BASE_AVATAR,cabelo:"curto"});
  assert.deepEqual(Float32Array.from(pele(b.raiz).geometry.getAttribute("color").array),antes);
  for(const m of [a,b])m.dispose();
});

test("pele, olhos e roupa viram materiais físicos sem perder o shader do Estúdio",()=>{
  const m=montarBaseAvatarBlender({...CONFIG_BASE_AVATAR,aparencia:{estiloRoupa:"social"}});
  const original=(pele(m.raiz).material as T.Material[])[0];
  const descartar=refinarMateriaisAvatar(m.raiz);
  const nova=(pele(m.raiz).material as T.Material[])[0] as T.MeshPhysicalMaterial;
  assert.ok(nova.isMeshPhysicalMaterial);
  assert.ok("PHYSICAL" in (nova.defines??{}));
  assert.ok(nova.sheen>0);
  assert.equal(nova.onBeforeCompile,original.onBeforeCompile);
  assert.equal(nova.customProgramCacheKey(),original.customProgramCacheKey());
  assert.ok((m.raiz.getObjectByName("Olho esquerdo") as T.Mesh).material instanceof T.MeshPhysicalMaterial);
  descartar();m.dispose();
});

test("o movimento de repouso mexe tronco e cabeça e deixa os pés no chão",()=>{
  let pe=0,cabeca=0,peito=0;
  for(let t=0;t<40;t+=.25){
    pe=Math.max(pe,posicaoRepouso(new T.Vector3(.1,.01,.05),t).distanceTo(new T.Vector3(.1,.01,.05)));
    cabeca=Math.max(cabeca,posicaoRepouso(new T.Vector3(0,1.66,.09),t).distanceTo(new T.Vector3(0,1.66,.09)));
    peito=Math.max(peito,posicaoRepouso(new T.Vector3(0,1.30,.10),t).distanceTo(new T.Vector3(0,1.30,.10)));
  }
  assert.ok(pe<.0006,`pé ${pe}`);
  assert.ok(cabeca>.004&&cabeca<.03,`cabeça ${cabeca}`);
  assert.ok(peito>.002&&peito<.02,`peito ${peito}`);
  assert.ok(posicaoRepouso(new T.Vector3(0,1.66,.09),3,0).distanceTo(new T.Vector3(0,1.66,.09))<1e-9);
});

test("as opções geradas se repetem com a mesma semente e só usam valores válidos",()=>{
  const a=gerarOpcoesAvatar(CONFIG_BASE_AVATAR,livre,6,7), b=gerarOpcoesAvatar(CONFIG_BASE_AVATAR,livre,6,7);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a[0],a[1]);
  for(const c of gerarOpcoesAvatar(CONFIG_BASE_AVATAR,livre,60,3)){
    const lido=lerConfigBaseAvatar(JSON.stringify(c));
    assert.deepEqual(lido.aparencia,c.aparencia);
    assert.equal(lido.cabelo,c.cabelo);assert.equal(lido.pele,c.pele);assert.equal(lido.roupa,c.roupa);
    for(const v of Object.values(c.medidas))assert.ok(v!>=6&&v!<=94);
    assert.ok(c.aparencia.estiloRoupa,"o personagem gerado sempre sai vestido");
    if(c.aparencia.tracos==="masculino"){assert.ok(c.medidas.genero!>60);assert.equal(c.aparencia.batom,"nenhum");}
    else assert.equal(c.aparencia.barba,"nenhuma");
    if(c.aparencia.estiloRoupa==="social")assert.equal(c.aparencia.calcado,"social");
  }
});

test("as travas mantêm o rosto e o cabelo escolhidos",()=>{
  const base=gerarBaseAvatar(CONFIG_BASE_AVATAR,livre,sementeAvatar(11));
  const novo=gerarBaseAvatar(base,{rosto:true,cabelo:true,roupa:false},sementeAvatar(12));
  assert.equal(novo.pele,base.pele);assert.equal(novo.cabelo,base.cabelo);assert.equal(novo.corCabelo,base.corCabelo);
  assert.equal(novo.aparencia.tracos,base.aparencia.tracos);assert.equal(novo.medidas.nariz,base.medidas.nariz);
});

test("a maior parte dos cabelos gerados tem cor natural",()=>{
  const fantasia=new Set(["azul","rosa","roxo","verde"]);
  const lista=gerarOpcoesAvatar(CONFIG_BASE_AVATAR,livre,400,5);
  const naturais=lista.filter(c=>!fantasia.has(c.corCabelo)).length/lista.length;
  assert.ok(naturais>.88,`${naturais}`);
});
