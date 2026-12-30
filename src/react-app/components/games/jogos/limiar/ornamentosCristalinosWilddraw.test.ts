import assert from "node:assert/strict";
import test from "node:test";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {avatarComCosmeticoCristalinoWilddraw,cosmeticoDoAvatarWilddraw,cosmeticoDeAvatarSerializadoWilddraw} from "./cosmeticosVisuaisWilddraw.ts";
import {avatarComEquipamentosWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS,fichaEquipamento,type EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import {PRODUTOS_CRISTALINOS_WILDDRAW,cosmeticoCristalinoValido} from "./catalogoCristalinoWilddraw.ts";
import {avatarComBiotipoWilddraw} from "./perfilAvatarWilddraw.ts";
const kit:EquipamentoVisualWilddraw=Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,f.id]));
const cosmeticos=PRODUTOS_CRISTALINOS_WILDDRAW.filter(p=>p.tipo==="cosmetico").map(p=>p.id).filter(cosmeticoCristalinoValido);
test("três cosméticos são uma seleção visual allowlist e não fichas de atributos",()=>{
 const base=avatarComEquipamentosWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),"robusto"),kit,{torso:{nivel:5,encanto:"bastiao",gemas:["rubi"]}});
 for(const id of cosmeticos){assert.equal(fichaEquipamento(id),undefined);const v=avatarComCosmeticoCristalinoWilddraw(base,id);assert.equal(cosmeticoDoAvatarWilddraw(v),id);assert.deepEqual(v.equipamentosWilddraw,base.equipamentosWilddraw);assert.deepEqual(v.aprimoramentosWilddraw,base.aprimoramentosWilddraw);assert.equal(cosmeticoDeAvatarSerializadoWilddraw(JSON.stringify(v)),id);assert.equal(cosmeticoDoAvatarWilddraw(avatarComCosmeticoCristalinoWilddraw(v,"falso")),undefined);}
 assert.equal(cosmeticoDeAvatarSerializadoWilddraw('{"cosmeticoWilddraw":{"id":"cosmetico-manto-aurora"}}'),undefined);assert.equal(cosmeticoDeAvatarSerializadoWilddraw("{"),undefined);
});
test("cada cosmético preserva todas peças e gemas, inclusive sem equipamento e loot",()=>{
 for(const eq of [{},kit,{...kit,torso:"gibao-eclipse",cabeca:"capuz-penumbra",manto:"manto-espinheiro"}] as EquipamentoVisualWilddraw[]){
  const av=avatarComEquipamentosWilddraw(avatarPadrao(1),eq,{torso:{nivel:5,gemas:["rubi","onix","safira"]},cabeca:{nivel:5,gemas:["esmeralda"]},manto:{nivel:5,gemas:["ambar"]}});
  const normal=criarAvatarArqueiroWilddraw(av);
  for(const id of cosmeticos){const m=criarAvatarArqueiroWilddraw(avatarComCosmeticoCristalinoWilddraw(av,id));
   assert.equal(m.cosmetico,id);assert.deepEqual(m.equipamentos,normal.equipamentos);assert.deepEqual(m.aprimoramentos,normal.aprimoramentos);
   for(const [nome,n] of Object.entries(normal.estatisticas.partes))assert.equal(m.estatisticas.partes[nome],n,id+" "+nome);
   assert.ok(Object.keys(m.estatisticas.partes).some(n=>n.startsWith("cosmético ")));assert.ok(m.estatisticas.triangulos-normal.estatisticas.triangulos<2200);assert.equal(m.estatisticas.chamadas,1);m.destruir();
  }normal.destruir();
 }
});
test("duas joias raras equipam slots reais, duas mãos espelhadas; gemas e cosmético coexistem",()=>{
 const eq={...kit,amuleto:"amuleto-orvalho-cristalino",anel1:"anel-estrela-cinzenta",anel2:"anel-estrela-cinzenta"};
 assert.equal(fichaEquipamento(eq.amuleto)?.tipo,"amuleto");assert.equal(fichaEquipamento(eq.anel1)?.tipo,"anel");
 const a=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,eq,{amuleto:{nivel:4,gemas:["rubi","safira"],encanto:"bastiao"},anel1:{nivel:4,gemas:["onix","ambar"]},anel2:{nivel:4,gemas:["esmeralda","ametista"]}},"cosmetico-selo-festival");
 const p=a.estatisticas.partes;
 assert.ok(p["orvalho cristalino gota facetada"]>0);assert.ok(p["estrela cinzenta estrela de ônix"]>0);assert.ok(p["cosmético selo prisma central"]>0);
 for(const id of ["rubi","safira","onix","ambar","esmeralda","ametista"])assert.ok(p["aprimoramento gema "+id]>0,id);
 assert.equal(a.estatisticas.chamadas,1);a.destruir();
});
