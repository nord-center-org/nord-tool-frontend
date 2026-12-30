import assert from "node:assert/strict";
import test from "node:test";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {avatarComEquipamentosWilddraw,aprimoramentosDeAvatarSerializadoWilddraw,aprimoramentosDoAvatarWilddraw,normalizarAprimoramentosAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import {criarArcoEsculpidoWilddraw} from "./arcoEsculpidoWilddraw.ts";
import {adornosDeAprimoramentoWilddraw,CORES_GEMAS_WILDDRAW,CORES_ENCANTOS_WILDDRAW} from "./ornamentosAprimoramentosWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,fichaEquipamento,type EquipamentoVisualWilddraw,type SlotEquipamento} from "./dadosInventarioWilddraw.ts";
import {EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {encaixesLiberadosWilddraw,ENCANTOS_WILDDRAW,type VisualAprimoramentosWilddraw,type GemaIdWilddraw} from "./catalogoAprimoramentosWilddraw.ts";

const kit:EquipamentoVisualWilddraw=Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,f.id]));
const material=(id:string)=>fichaEquipamento(id)!;
test("snapshots públicos preservam slot, gemas vazias e estados legados; descartam dados inválidos",()=>{
 const eq={...kit,torso:"gibao-eclipse"};
 const input={torso:{nivel:5,encanto:"bastiao",gemas:[null,"safira","rubi","onix"],idConta:123},arco:{nivel:700,encanto:"bastiao",gemas:["rubi"]},familiar:{nivel:5,gemas:["rubi"]}};
 const up=normalizarAprimoramentosAvatarWilddraw(input,eq);
 assert.deepEqual(up,{torso:{nivel:5,encanto:"bastiao",gemas:[null,"safira","rubi"]}});
 const av=avatarComEquipamentosWilddraw(avatarPadrao(1),eq,input);
 assert.deepEqual(aprimoramentosDoAvatarWilddraw(av),up);
 assert.deepEqual(aprimoramentosDeAvatarSerializadoWilddraw(JSON.stringify(av)),up);
 assert.deepEqual(aprimoramentosDeAvatarSerializadoWilddraw(JSON.stringify(avatarPadrao(1))),{});
 assert.deepEqual(aprimoramentosDeAvatarSerializadoWilddraw("{"),{});
});
test("cinco estágios aumentam acabamento real e seis talhes/quatro runas são diferentes",()=>{
 const assinatura=(a:ReturnType<typeof adornosDeAprimoramentoWilddraw>)=>a.map(p=>{const pos=p.geometria.getAttribute("position"),out=[p.nome,p.cor,Array.from(pos.array).slice(0,60)];p.geometria.dispose();return out;});
 let quantidade=0;
 for(let nivel=1;nivel<=5;nivel++){const a=adornosDeAprimoramentoWilddraw({nivel,gemas:[]} ,.022,"nivel");assert.ok(a.length>quantidade);quantidade=a.length;assinatura(a);}
 const g=Object.keys(CORES_GEMAS_WILDDRAW) as GemaIdWilddraw[];
 assert.equal(new Set(g.map(id=>JSON.stringify(assinatura(adornosDeAprimoramentoWilddraw({nivel:5,gemas:[id]},.02,"gema"))))).size,6);
 const e=ENCANTOS_WILDDRAW.map(f=>JSON.stringify(assinatura(adornosDeAprimoramentoWilddraw({nivel:5,gemas:[],encanto:f.id},.02,"encanto"))));
 assert.equal(e.length,Object.keys(CORES_ENCANTOS_WILDDRAW).length);assert.equal(new Set(e).size,4);
});
test("cada equipamento real recebe reforço em geometria sem alterar o conjunto de ossos",()=>{
 const faltando:string[]=[];
 for(const f of [...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_FORJA_REGIONAIS_WILDDRAW]){
  if(["arco","familiar","familiarEquip"].includes(f.tipo))continue;
  const slot=(f.tipo==="anel"?"anel1":f.tipo) as SlotEquipamento,eq={[slot]:f.id},encanto=ENCANTOS_WILDDRAW.find(e=>e.tipos.includes(f.tipo))?.id;
  const up:VisualAprimoramentosWilddraw={[slot]:{nivel:5,encanto,gemas:Array.from({length:encaixesLiberadosWilddraw(f,5)},(_,i)=>(["rubi","esmeralda","safira"] as const)[i])}};
  const normal=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,eq);
  const melhorado=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,eq,up);
  const partes=Object.keys(melhorado.estatisticas.partes);
  if(!partes.some(n=>n.startsWith("aprimoramento base"))||!partes.some(n=>n.startsWith("aprimoramento gema")))faltando.push(f.id); for(const gema of up[slot]!.gemas){if(gema&&!partes.includes("aprimoramento gema "+gema))faltando.push(f.id+":"+gema);}
  assert.equal(normal.estatisticas.ossos,melhorado.estatisticas.ossos);
  assert.equal(melhorado.estatisticas.chamadas,1);
  assert.ok(melhorado.estatisticas.triangulos-normal.estatisticas.triangulos<1800,f.id);
  normal.destruir();melhorado.destruir();
 }
 assert.deepEqual(faltando,[]);
});
test("arco e seus adornos seguem a curva sob tensão e permanecem limitados",()=>{
 for(const id of ["arco-freixo","arco-raiz-antiga","arco-campanario"]){
  const f=material(id),up={nivel:5,encanto:"predador" as const,gemas:Array.from({length:encaixesLiberadosWilddraw(f,5)},()=> "rubi" as const)},base=criarArcoEsculpidoWilddraw(id),m=criarArcoEsculpidoWilddraw(id,up);
  const a=m.grupo.children.filter(c=>c.name.startsWith("aprimoramento arco"));
  assert.equal(a.length,2+up.gemas.length);
  const p=a.map(c=>c.position.clone());m.atualizar({tensao:.95});
  assert.ok(a.some((c,i)=>c.position.distanceTo(p[i])>.001));assert.ok(m.triangulos-base.triangulos<2000);
  assert.ok(a.every(c=>Number.isFinite(c.position.length())));
  base.destruir();m.destruir();
 }
});
test("combinação de equipamento e ornamentos mantém uma malha e pesos válidos",()=>{
 const eq={...kit,torso:"gibao-eclipse",anel1:"forjado-geada",anel2:"forjado-brejo-sinos",amuleto:"forjado-jardim"};
 const up=Object.fromEntries(Object.entries(eq).map(([slot,id])=>[slot,{nivel:5,encanto:ENCANTOS_WILDDRAW.find(e=>e.tipos.includes(material(id).tipo))?.id,gemas:Array.from({length:encaixesLiberadosWilddraw(material(id),5)},()=>"rubi")}])) as VisualAprimoramentosWilddraw;
 const a=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,eq),b=criarAvatarArqueiroWilddraw(avatarPadrao(1),undefined,eq,up);
 assert.equal(b.estatisticas.chamadas,1);assert.ok(b.estatisticas.triangulos-a.estatisticas.triangulos<6500);
 assert.ok(Array.from(b.malha.geometry.getAttribute("position").array).every(Number.isFinite));
 const pesos=b.malha.geometry.getAttribute("skinWeight");for(let i=0;i<pesos.count;i++)assert.ok(Math.abs(pesos.getX(i)+pesos.getY(i)+pesos.getZ(i)+pesos.getW(i)-1)<1e-4);
 a.destruir();b.destruir();
});
