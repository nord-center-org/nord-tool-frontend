import {itemDeLootWilddraw,EQUIPAMENTOS_LOOT} from "./dadosInventarioWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {Color,SphereGeometry} from "three";
import {EQUIPAMENTOS_LOOT_BIOMAS,INSPIRACAO_LOOT_BIOMAS_WILDDRAW} from "./catalogoLootBiomasWilddraw.ts";
import {BESTIARIO_BREJO} from "./bestiarioBrejo.ts";
import {BESTIARIO_COSTA} from "./bestiarioCosta.ts";
import {BESTIARIO_FORJA} from "./bestiarioForja.ts";
import {BESTIARIO_PICOS} from "./bestiarioPicos.ts";
import {BESTIARIO_CRATERA} from "./bestiarioCratera.ts";
import {BESTIARIO_VALE} from "./bestiarioVale.ts";
import {BESTIARIO_POMAR} from "./bestiarioPomar.ts";
import {BESTIARIO_ESPELHOS} from "./bestiarioEspelhos.ts";
import {BESTIARIO_RECIFE} from "./bestiarioRecife.ts";
import {BESTIARIO_TROVAO} from "./bestiarioTrovao.ts";
import {BESTIARIO_BOSQUE} from "./bestiarioBosque.ts";
import {BESTIARIO_ESPOROS} from "./bestiarioEsporos.ts";
import {BESTIARIO_BIBLIOTECA} from "./bestiarioBiblioteca.ts";
import {BESTIARIO_COBRE} from "./bestiarioCobre.ts";
import {BESTIARIO_CINZA} from "./bestiarioCinza.ts";
import {BESTIARIO_SAL} from "./bestiarioSal.ts";
import {BESTIARIO_AMBAR} from "./bestiarioAmbar.ts";
import {ornamentosLootBiomasWilddraw,colorirLootBiomasWilddraw,ajustarMalhaLootBiomasWilddraw} from "./ornamentosLootBiomasWilddraw.ts";
import {criarArcoEsculpidoWilddraw} from "./arcoEsculpidoWilddraw.ts";
test("trinta e quatro fichas do lote têm origem real de elite/chefe, raridade e slots válidos",()=>{
 const biomas={"brejo-sinos":BESTIARIO_BREJO,"costa-afundada":BESTIARIO_COSTA,"mina-ambar":BESTIARIO_AMBAR,"desfiladeiro-sal":BESTIARIO_SAL,"forja-submersa":BESTIARIO_FORJA,"picos-vidro":BESTIARIO_PICOS,"deserto-cinza":BESTIARIO_CINZA,"falesias-cobre":BESTIARIO_COBRE,"biblioteca-viva":BESTIARIO_BIBLIOTECA,"campo-esporos":BESTIARIO_ESPOROS,"bosque-invertido":BESTIARIO_BOSQUE,"bastilha-trovao":BESTIARIO_TROVAO,"recife-madreperola":BESTIARIO_RECIFE,"salao-espelhos":BESTIARIO_ESPELHOS,"pomar-celeste":BESTIARIO_POMAR,"vale-ossadas":BESTIARIO_VALE,"cratera-rubra":BESTIARIO_CRATERA};
 assert.equal(EQUIPAMENTOS_LOOT_BIOMAS.length,34);assert.equal(new Set(EQUIPAMENTOS_LOOT_BIOMAS.map(x=>x.id)).size,34);
 for(const f of EQUIPAMENTOS_LOOT_BIOMAS){const bioma=biomas[f.bioma as keyof typeof biomas],id=INSPIRACAO_LOOT_BIOMAS_WILDDRAW[f.id as keyof typeof INSPIRACAO_LOOT_BIOMAS_WILDDRAW];
  assert.ok(bioma.some(m=>m.id===id&&m.classe===f.fonte),f.nome);assert.ok(f.visualBase&&f.raridade&&Object.values(f.atributos).every(n=>n>0&&n<=15));}
 for(const bioma of Object.keys(biomas)){assert.equal(EQUIPAMENTOS_LOOT_BIOMAS.filter(x=>x.bioma===bioma&&x.fonte==="elite").length,1);assert.equal(EQUIPAMENTOS_LOOT_BIOMAS.filter(x=>x.bioma===bioma&&x.fonte==="chefe").length,1);}
});
test("Brejo: manta tem fibras geométricas próprias, arco Campanário preserva grip e corda",()=>{
 const eq={manto:"manto-barqueiro"} as const,parts=ornamentosLootBiomasWilddraw(eq);
 assert.equal(parts.filter(p=>p.nome==="trama de junco").length,8);
 assert.equal(parts.filter(p=>p.nome==="franja de junco").length,13);
 assert.notDeepEqual(colorirLootBiomasWilddraw(eq,"capa de viagem",new Color("green"),0,.1,-.2).toArray(),new Color("green").toArray());
 for(const p of parts){assert.ok(Array.from(p.geometria.attributes.position.array).every(Number.isFinite));p.geometria.dispose();}
 assert.equal(ornamentosLootBiomasWilddraw({}).length,0);
 const a=criarArcoEsculpidoWilddraw("arco-campanario"),b=criarArcoEsculpidoWilddraw("arco-freixo");a.atualizar({pegada:.46,altura:.58,tensao:.8});b.atualizar({pegada:.46,altura:.58,tensao:.8});
 assert.deepEqual(a.grupo.position.toArray(),b.grupo.position.toArray());for(const lado of [-1,1])assert.deepEqual(a.ponta(lado),b.ponta(lado));
 assert.notDeepEqual(a.cores,b.cores);assert.ok(a.triangulos<4000);a.destruir();b.destruir();
});

test("Costa: placas navais, brasão de âncora e capuz com corda/costuras são geometrias próprias",()=>{
 const eq={torso:"gibao-lastro",cabeca:"capuz-naufragio"} as const,partes=ornamentosLootBiomasWilddraw(eq);
 assert.equal(partes.filter(p=>p.nome==="placa naval recurvada").length,3);
 for(const nome of ["haste do brasão de lastro","flancos do brasão de lastro","argola do brasão naval","cordão naval do capuz","costura de vela","nó naval"])assert.ok(partes.some(p=>p.nome===nome),nome);
 const g=new SphereGeometry(.15,14,9),original=Array.from(g.attributes.position.array);ajustarMalhaLootBiomasWilddraw(eq,"capuz de linho",g);assert.notDeepEqual(Array.from(g.attributes.position.array),original);g.dispose();
 assert.notDeepEqual(colorirLootBiomasWilddraw(eq,"placa peitoral",new Color("brown"),.1,.03,.4).toArray(),new Color("brown").toArray());
 for(const p of partes){assert.ok(Array.from(p.geometria.attributes.position.array).every(Number.isFinite));p.geometria.dispose();}
});
test("Mina: escamas nas quatro articulações e fóssil de âmbar na placa",()=>{
 const eq={maos:"luvas-escoria",torso:"gibao-resina"} as const,p=ornamentosLootBiomasWilddraw(eq);
 assert.equal(p.filter(x=>x.nome==="escama de escória").length,6);assert.equal(p.filter(x=>x.nome==="escama de falange").length,4);
 assert.equal(p.filter(x=>x.nome==="filamento fóssil").length,6);assert.ok(p.some(x=>x.nome==="âmbar de incrustação"));
 for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.dispose();}
 assert.notDeepEqual(colorirLootBiomasWilddraw(eq,"luva esculpida",new Color("brown"),.04,.02,.5).toArray(),new Color("brown").toArray());
});

test("catálogo integrado registra todos os drops novos e não sorteia chefes como elite",()=>{
 for(const ficha of EQUIPAMENTOS_LOOT){
  const base={partida:"1234567890abcdef1234567890abcdef",vaga:0,capitulo:1,evento:0,bioma:ficha.bioma!,fonte:ficha.fonte!};
  if(ficha.fonte==="chefe")assert.equal(itemDeLootWilddraw(base)?.id,ficha.id);
  else {const resultados=Array.from({length:100},(_,evento)=>itemDeLootWilddraw({...base,evento})?.id).filter(Boolean);assert.ok(resultados.length>0);assert.ok(resultados.every(id=>id===ficha.id));}
 }
});

test("Sal: manto em leque com penas talhadas e diadema estratificado preservam rosto",()=>{
 const eq={manto:"manto-penas-gesso",cabeca:"capuz-fendas"} as const,p=ornamentosLootBiomasWilddraw(eq);
 assert.equal(p.filter(x=>x.nome==="pena de gesso").length,27);
 assert.equal(p.filter(x=>x.nome==="escarpa lavrada").length,9);
 assert.ok(p.some(x=>x.nome==="diadema de argila"));
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<1300);
 const g=new SphereGeometry(.2,8,8),orig=Array.from(g.attributes.position.array);ajustarMalhaLootBiomasWilddraw(eq,"capa de viagem",g);assert.notDeepEqual(Array.from(g.attributes.position.array),orig);g.dispose();
});
test("Forja: par de câmaras por pé acima da sola e três condutos da hidra",()=>{
 const eq={pes:"botas-pressao",torso:"gibao-tres-fornalhas"} as const,p=ornamentosLootBiomasWilddraw(eq);
 assert.equal(p.filter(x=>x.nome==="êmbolo de amortecimento").length,4);
 assert.equal(p.filter(x=>x.nome==="conduto de caldeira").length,3);
 assert.equal(p.filter(x=>x.nome==="gaxeta de caldeira").length,3);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));if(x.osso==="peA"||x.osso==="peB"){x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.min.z>=-.074);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2500);
});
test("Picos: asa mineral com vinte lâminas e elmo com cordilheira posterior, sem ocultar o rosto",()=>{
 const eq={manto:"manto-grifo-espigao",cabeca:"elmo-cordilheira"} as const,p=ornamentosLootBiomasWilddraw(eq);
 assert.equal(p.filter(x=>x.nome==="lâmina prismática do grifo").length,20);
 assert.equal(p.filter(x=>x.nome==="espigão da cordilheira").length,5);
 assert.equal(p.filter(x=>x.nome==="cristal de têmpora posterior").length,6);
 assert.equal(p.filter(x=>x.nome==="cristal da orla").length,4);
 let tris=0;
 for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();
  assert.ok(x.geometria.boundingBox!.max.z<.55);if(x.nome==="espigão da cordilheira"||x.nome==="cristal de têmpora posterior")assert.ok(x.geometria.boundingBox!.max.x<.06);
  tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2300);
 for(const nome of ["capuz de linho","capa de viagem"]){const g=new SphereGeometry(.18,10,10),antes=Array.from(g.attributes.position.array);
  ajustarMalhaLootBiomasWilddraw(eq,nome,g);assert.notDeepEqual(Array.from(g.attributes.position.array),antes);g.dispose();}
});

test("Cinza: duas janelas esculpidas nas braçadeiras e portão dentado fechado no peito",()=>{
 const eq={maos:"braceadeiras-torre-caida",torso:"gibao-portao-faminto"} as const,p=ornamentosLootBiomasWilddraw(eq);
 assert.equal(p.filter(x=>x.nome==="janela basáltica da guarda").length,2);
 assert.equal(p.filter(x=>x.nome==="aduela da janela").length,14);
 assert.equal(p.filter(x=>x.nome==="placa lateral da guarda").length,12);
 assert.equal(p.filter(x=>x.nome==="aduela do portão").length,9);
 assert.equal(p.filter(x=>x.nome==="dente de arenito").length,7);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();
  if(x.osso==="torso"){assert.ok(x.geometria.boundingBox!.max.x<.24);assert.ok(x.geometria.boundingBox!.min.z>.30);}
  if(x.osso.startsWith("antebraco")){assert.ok(x.geometria.boundingBox!.max.x<.09);assert.ok(x.geometria.boundingBox!.max.z<.80);}
  tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<1800);
 for(const nome of ["placa peitoral","luva esculpida","braçadeira","correia de couro"])assert.notDeepEqual(colorirLootBiomasWilddraw(eq,nome,new Color("green"),.04,.02,.5).toArray(),new Color("green").toArray());
});

test("Cobre: penas gravadas na lã e cabine fechada com guias e contrapesos sustentados",()=>{
 const eq={manto:"manto-condor-cobre",torso:"gibao-cabine-tita"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["pena de cobre escurecido",14],["raque de cobre",14],["colar de lã do condor",13],["barra da gaiola",5],["contrapeso do titã",2]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.24);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<3000);
});

test("Biblioteca: escrita tátil nas têmporas e gola de páginas dobradas solidária ao gibão",()=>{
 const eq={cabeca:"capuz-indice-selado",torso:"gibao-paginas-serpe"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["escrita tátil em relevo",32],["lacre de cera",2],["página dobrada da serpe",18],["vinco encadernado",18]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.z<.66);if(x.osso==="cabeça")assert.ok(x.geometria.boundingBox!.max.x<.14);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<4000);
});

test("Esporos: teia tridimensional nas braçadeiras e seis copas apoiadas no chapéu, rosto aberto",()=>{
 const eq={maos:"luvas-teia-micelio",cabeca:"coroa-catedral-fungica"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["raio de micélio",16],["rede concêntrica",6],["lamela da catedral",24],["copa satélite",6]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso==="cabeça"){assert.ok(x.geometria.boundingBox!.min.z>.24);assert.ok(x.geometria.boundingBox!.max.z<.48);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<5200);
});

test("Bosque: botas de folhas com solado livre e oito raízes vivas, folhas presas à capa",()=>{
 const eq={pes:"botas-garca-galho",manto:"manto-raizes-suspensas"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["pena de folha da garça",12],["talão de galho",6],["raiz suspensa da anciã",8],["folha pendente enraizada",24]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso.startsWith("pe"))assert.ok(x.geometria.boundingBox!.min.z>-.074);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2700);
});

test("Trovão: perneiras pluviais articuladas e coroa de dez ameias com cristal preso por três braços",()=>{
 const eq={pernas:"perneiras-pantera-chuva",cabeca:"diadema-regente-raios"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["placa de chuva chanfrada",6],["calha de chuva",12],["ameia da coroa",10],["braço do para-raios",3]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso==="cabeça"){assert.ok(x.geometria.boundingBox!.min.z>.29);assert.ok(x.geometria.boundingBox!.max.z<.48);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2400);
});

test("Recife: costelas nacaradas, espirais laterais e valva com pérola engastada no coral",()=>{
 const eq={maos:"luvas-corcel-mares",torso:"couraca-perola-matriarca"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["costela de nácar",8],["espiral do corcel",4],["nervura da valva",11],["pérola central engastada",1],["ramo de coral",6]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso==="torso"){assert.ok(x.geometria.boundingBox!.max.x<.24);assert.ok(x.geometria.boundingBox!.min.z>.30);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<3000);
});

test("Espelhos: plumas de prata junto ao capuz e três painéis de azougue com molduras e máscara",()=>{
 const eq={cabeca:"capuz-cisne-camarote",torso:"gibao-triptico-dourado"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["pluma de prata do cisne",10],["joia de azougue",5],["painel de azougue",3],["moldura de trumeau",3],["fenda da máscara",2]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();assert.ok(x.geometria.boundingBox!.max.x<.24);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2400);
});

test("Pomar: seis aquedutos articulados e galhada com dois troncos, seis ramos e brotos",()=>{
 const eq={pernas:"perneiras-aqueduto",cabeca:"coroa-galhada-cascata"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["pedra do aqueduto",6],["aduela de água",30],["galhada viva principal",2],["ramo da galhada",6],["broto da galhada",6]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso==="cabeça")assert.ok(x.geometria.boundingBox!.max.z<.54);tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<3000);
});

test("Vale: placas de estrato curvas e duas presas afiladas, olhos desimpedidos",()=>{
 const eq={manto:"manto-dorso-estrato",cabeca:"elmo-colosso-antigo"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["placa vertebral fossilizada",5],["placa lateral de estrato",10],["escama do crânio",7],["presa arqueada do colosso",2]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.nome==="presa arqueada do colosso"){assert.ok(x.geometria.boundingBox!.max.x<.21);assert.ok(x.geometria.boundingBox!.min.z>.06);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<2600);
});

test("Cratera: manto de vinte plumas com pontas em brasa e caldeira com nove fissuras",()=>{
 const eq={manto:"manto-fenix-basalto",torso:"couraca-anciao-cratera"} as const,p=ornamentosLootBiomasWilddraw(eq);
 for(const [nome,n] of [["pluma de basalto",20],["ponta de brasa",20],["borda de basalto da caldeira",9],["fissura da caldeira",9]] as const)assert.equal(p.filter(x=>x.nome===nome).length,n);
 let tris=0;for(const x of p){assert.ok(Array.from(x.geometria.attributes.position.array).every(Number.isFinite));x.geometria.computeBoundingBox();if(x.osso==="torso"){assert.ok(x.geometria.boundingBox!.max.x<.24);assert.ok(x.geometria.boundingBox!.min.z>.30);}tris+=(x.geometria.index?.count??x.geometria.attributes.position.count)/3;x.geometria.dispose();}
 assert.ok(tris<3000);
 const g=new SphereGeometry(.18,10,10),antes=Array.from(g.attributes.position.array);ajustarMalhaLootBiomasWilddraw(eq,"capa de viagem",g);assert.notDeepEqual(Array.from(g.attributes.position.array),antes);g.dispose();
});
