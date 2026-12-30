import assert from "node:assert/strict";
import test from "node:test";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {avatarComEquipamentosWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {avatarComCosmeticoCristalinoWilddraw,cosmeticoDoAvatarWilddraw,cosmeticoDeAvatarSerializadoWilddraw} from "./cosmeticosVisuaisWilddraw.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS,fichaEquipamento,type EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import {cosmeticoCristalinoValido} from "./catalogoCristalinoWilddraw.ts";
const ids=["cosmetico-insignia-mensal","cosmetico-lacre-sazonal"] as const;
const kit=Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,f.id])) as EquipamentoVisualWilddraw;
test("prêmios de participação são apenas aparência validada; fichas não são cosméticos",()=>{
 const av=avatarComEquipamentosWilddraw(avatarPadrao(1),kit,{torso:{nivel:3,gemas:["onix"]}});
 for(const id of ids){assert.equal(cosmeticoCristalinoValido(id),true);assert.equal(fichaEquipamento(id),undefined);
  const v=avatarComCosmeticoCristalinoWilddraw(av,id);assert.equal(cosmeticoDoAvatarWilddraw(v),id);assert.deepEqual(v.equipamentosWilddraw,av.equipamentosWilddraw);assert.deepEqual(v.aprimoramentosWilddraw,av.aprimoramentosWilddraw);assert.equal(cosmeticoDeAvatarSerializadoWilddraw(JSON.stringify(v)),id);}
 for(const ficha of ["ficha-mensal","ficha-sazonal","cosmetico-falso"]){assert.equal(cosmeticoCristalinoValido(ficha),false);assert.equal(cosmeticoDoAvatarWilddraw(avatarComCosmeticoCristalinoWilddraw(av,ficha)),undefined);}
});
test("insígnia e lacre físico preservam todos os slots e suas gemas em kit, loot ou sem armadura",()=>{
 const nomes=["cosmético vigília estrela de safira","cosmético festival prisma de âmbar"];
 for(const eq of [{},kit,{...kit,manto:"manto-espinheiro",torso:"gibao-eclipse",amuleto:"amuleto-orvalho-cristalino"}] as EquipamentoVisualWilddraw[]){
  const av=avatarComEquipamentosWilddraw(avatarPadrao(1),eq,{torso:{nivel:5,encanto:"bastiao",gemas:["rubi","onix","safira"]},amuleto:{nivel:4,gemas:["esmeralda","ambar"]}});
  const base=criarAvatarArqueiroWilddraw(av);
  for(const [i,id] of ids.entries()){
   const a=criarAvatarArqueiroWilddraw(avatarComCosmeticoCristalinoWilddraw(av,id));assert.equal(a.cosmetico,id);assert.ok(a.estatisticas.partes[nomes[i]]>0);
   for(const [nome,n] of Object.entries(base.estatisticas.partes))assert.equal(a.estatisticas.partes[nome],n,nome);assert.deepEqual(a.equipamentos,base.equipamentos);assert.deepEqual(a.aprimoramentos,base.aprimoramentos);
   assert.equal(a.estatisticas.chamadas,1);assert.ok(a.estatisticas.triangulos-base.estatisticas.triangulos<1600);assert.ok(Array.from(a.malha.geometry.getAttribute("position").array).every(Number.isFinite));a.destruir();
  }base.destruir();
 }
});
