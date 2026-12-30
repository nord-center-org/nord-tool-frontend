import assert from "node:assert/strict";
import {test} from "node:test";
import {Color} from "three";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import {materialKitWilddraw,aplicarAcabamentoKitWilddraw,type MaterialKitWilddraw} from "./acabamentoKitWilddraw.ts";
import {inventarioInicialWilddraw,aparenciaEquipamentosWilddraw} from "./dadosInventarioWilddraw.ts";
const kit=aparenciaEquipamentosWilddraw(inventarioInicialWilddraw());
test("material exclusivo do kit, nunca afeta pele, cabelo, roupa sem peça ou loot raro",()=>{
 const casos=[["capuz de linho","linho"],["capa de viagem","la"],["placa peitoral","couro"],["luva esculpida","couro"],["perna anatômica A","canvas"],["bota","couro"],["sola","sola"],["broche","bronze"]] as const;
 for(const [nome,material] of casos){assert.equal(materialKitWilddraw(kit,nome),material);assert.equal(materialKitWilddraw({},nome),undefined);assert.equal(materialKitWilddraw(undefined,nome),undefined);}
 for(const nome of ["face","pele","nariz","cabelo","mão base","braço anatômico A","olhos","língua","polegar"])assert.equal(materialKitWilddraw(kit,nome),undefined);
 assert.equal(materialKitWilddraw({...kit,cabeca:"capuz-penumbra"},"capuz de linho"),undefined);
 assert.equal(materialKitWilddraw({...kit,pes:"botas-estufa"},"bota"),undefined);
 assert.equal(materialKitWilddraw({...kit,manto:"manto-espinheiro"},"capa de viagem"),undefined);
});
test("acabamentos estáveis, distintos, finitos, não alteram a cor original",()=>{
 const base=new Color("#ad8767"),origem=base.clone();
 assert.equal(aplicarAcabamentoKitWilddraw(undefined,base,.23,.16,.51),base);
 const diferentes=new Set<string>();
 for(const material of ["linho","couro","la","canvas","sola","bronze"] as MaterialKitWilddraw[]){
  const a=aplicarAcabamentoKitWilddraw(material,base,.23,.16,.51),b=aplicarAcabamentoKitWilddraw(material,base,.23,.16,.51);assert.equal(a.getHexString(),b.getHexString());diferentes.add(a.getHexString());
  const pontos=new Set<string>();for(let i=0;i<25;i++){const c=aplicarAcabamentoKitWilddraw(material,base,i*.012,.13,i*.017);assert.ok([c.r,c.g,c.b].every(n=>Number.isFinite(n)&&n>=0));pontos.add(c.getHexString());}assert.ok(pontos.size>3,material);
 }assert.equal(diferentes.size,6);assert.deepEqual(base,origem);
});
test("microtextura usa coordenadas de repouso e classe por vértice; sem equipamento mantém material padrão",()=>{
 const vestido=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,kit),base=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,{});
 try{
  const g=vestido.malha.geometry,n=g.getAttribute("position").count,classes=g.getAttribute("wdMaterial");
  assert.equal(classes.count,n);assert.equal(g.getAttribute("wdCoord").count,n);
  assert.ok(g.getAttribute("wdCoord").array.every(Number.isFinite));
  assert.deepEqual([...new Set(classes.array)].sort(),[0,1,2,3,4,5,6]);
  assert.equal(vestido.estatisticas.chamadas,1);assert.equal(base.estatisticas.chamadas,1);
  assert.equal(base.malha.geometry.getAttribute("wdMaterial"),undefined);
  assert.equal(base.malha.geometry.getAttribute("wdCoord"),undefined);
 }finally{vestido.destruir();base.destruir();}
});