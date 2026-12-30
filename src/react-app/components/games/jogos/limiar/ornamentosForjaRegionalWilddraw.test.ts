import test from "node:test";
import assert from "node:assert/strict";
import {ornamentosForjaRegionalWilddraw} from "./ornamentosForjaRegionalWilddraw.ts";
import {normalizarEquipamentoVisualAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW,receitaDaFichaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
test("Jardim: amuleto real do raminho, duas raízes trançadas e suspensão física",()=>{
 const f=receitaDaFichaRegionalWilddraw("forjado-jardim");assert.equal(f?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-jardim"});assert.equal(p.filter(x=>x.nome==="fibra de raiz entrelaçada").length,2);assert.equal(p.filter(x=>x.nome==="aro batido do raminho").length,1);
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.21);assert.ok(x.geometria.boundingBox!.min.z>.52);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1200);
 assert.equal(ornamentosForjaRegionalWilddraw({amuleto:"nao-autorizado"}).length,0);
});

test("Geada: anel de vidro facetado, duas garras e anéis nas duas mãos sem alterar a pegada",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-geada")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-geada",anel2:"forjado-geada"});assert.equal(p.filter(x=>x.nome==="vidro azul facetado").length,2);
 for(const o of ["maoA","maoB"])assert.equal(p.filter(x=>x.osso===o).length,5);
 for(const x of p){x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.072);assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.dispose();}
});

test("eclipse: disco de basalto com lua esculpida",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-eclipse")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-eclipse"});assert.ok(p.some(x=>x.nome==="lua de umbra"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("brejo-sinos: badalo de bronze e couro",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-brejo-sinos")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-brejo-sinos"});assert.ok(p.some(x=>x.nome==="badalo miniatura"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("costa-afundada: madeira naval e cordão de cânhamo",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-costa-afundada")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-costa-afundada"});assert.ok(p.some(x=>x.nome==="fragmento de casco"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("mina-ambar: resina opaca em bronze",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-mina-ambar")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-mina-ambar"});assert.ok(p.some(x=>x.nome==="resina fossilizada"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("desfiladeiro-sal: cristal protegido por trama de ferro",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-desfiladeiro-sal")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-desfiladeiro-sal"});assert.ok(p.some(x=>x.nome==="cristal de crosta"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("forja-submersa: cobre de caldeira com fole sanfonado",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-forja-submersa")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-forja-submersa"});assert.ok(p.some(x=>x.nome==="fole de cobre"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("picos-vidro: prisma alongado em gaiola de metal",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-picos-vidro")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-picos-vidro"});assert.ok(p.some(x=>x.nome==="prisma lapidado"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("deserto-cinza: aro de prata envolvido em tecido de cinza",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-deserto-cinza")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-deserto-cinza"});assert.ok(p.some(x=>x.nome==="trama de cinza"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("falesias-cobre: cobre gravado com gancho de guincho",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-falesias-cobre")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-falesias-cobre"});assert.ok(p.some(x=>x.nome==="gancho esculpido"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("biblioteca-viva: lacre vermelho engastado em dois filetes metálicos",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-biblioteca-viva")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-biblioteca-viva"});assert.ok(p.some(x=>x.nome==="lacre em cera"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("campo-esporos: fibras de micélio envernizadas em roseta",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-campo-esporos")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-campo-esporos"});assert.ok(p.some(x=>x.nome==="fibra de micélio"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("bosque-invertido: cipó trançado com rebite",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-bosque-invertido")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-bosque-invertido"});assert.ok(p.some(x=>x.nome==="trança de cipó"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("bastilha-trovao: haste de ferro marcada por relâmpago",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-bastilha-trovao")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-bastilha-trovao"});assert.ok(p.some(x=>x.nome==="marca de relâmpago"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("recife-madreperola: nácar oval com nervuras e aro de cobre",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-recife-madreperola")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-recife-madreperola"});assert.ok(p.some(x=>x.nome==="nácar oval"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("salao-espelhos: prata de espelho em losango",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-salao-espelhos")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-salao-espelhos"});assert.ok(p.some(x=>x.nome==="fragmento prateado"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("pomar-celeste: lenho de pomar com pétalas gravadas",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-pomar-celeste")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-pomar-celeste"});assert.ok(p.some(x=>x.nome==="pétala da florada"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("vale-ossadas: osso mineral preso a anéis de ferro",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-vale-ossadas")?.produto.tipo,"amuleto");
 const p=ornamentosForjaRegionalWilddraw({amuleto:"forjado-vale-ossadas"});assert.ok(p.some(x=>x.nome==="osso mineral lapidado"));
 let tris=0;for(const x of p){assert.equal(x.osso,"torso");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.22);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("cratera-rubra: cerâmica vulcânica negra com veio vermelho",()=>{
 assert.equal(receitaDaFichaRegionalWilddraw("forjado-cratera-rubra")?.produto.tipo,"anel");
 const p=ornamentosForjaRegionalWilddraw({anel1:"forjado-cratera-rubra"});assert.ok(p.some(x=>x.nome==="veio vermelho"));
 let tris=0;for(const x of p){assert.equal(x.osso,"maoA");assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.075);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}assert.ok(tris<1500);
});

test("Catálogo integral: 20 saídas reconhecidas no avatar, duas mãos independentes e combinação dentro do orçamento",()=>{
 assert.equal(RECEITAS_FORJA_REGIONAIS_WILDDRAW.length,20);
 for(const r of RECEITAS_FORJA_REGIONAIS_WILDDRAW){
  const slot=r.produto.tipo==="anel"?"anel1":"amuleto",eq=normalizarEquipamentoVisualAvatarWilddraw({[slot]:r.produto.id})!;
  assert.equal(eq[slot],r.produto.id);const p=ornamentosForjaRegionalWilddraw(eq);assert.ok(p.length>=3,r.produto.id);
  for(const x of p)x.geometria.dispose();
 }
 const eq=normalizarEquipamentoVisualAvatarWilddraw({amuleto:"forjado-campo-esporos",anel1:"forjado-pomar-celeste",anel2:"forjado-geada"})!;
 const p=ornamentosForjaRegionalWilddraw(eq);assert.equal(new Set(p.map(x=>x.osso)).size,3);
 const tris=p.reduce((n,x)=>{const q=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();return n+q;},0);assert.ok(tris<3000);
 assert.deepEqual(normalizarEquipamentoVisualAvatarWilddraw({amuleto:"forjado-geada",anel1:"forjado-jardim"}),{});
});