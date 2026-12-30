import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,aplicarCartaLimiar,passoLimiar,potênciaLimiar,cadênciaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {cartaEvolucaoPoderWilddraw,poolEvolucaoPoderWilddraw,idEvolucaoElegivelWilddraw,validarEvolucoesPoderWilddraw,sanitizarEvolucaoPoderWilddraw} from "./evolucaoPoderWilddraw.ts";
import {CARTA_LIMIAR} from "./cartasLimiar.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
const familias=[["rocha","evo:rocha-forja","evo:rocha-caca"],["pulso","evo:pulso-corrente","evo:pulso-precisao"],["rompe","evo:rompe-forjado","evo:rompe-distante"],["reflete","evo:reflete-vigor","evo:reflete-proximo"]] as const;
function partida(nova=true){const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:true,evolucaoPoderV1:nova?true:undefined,raridadePoderV1:true});e.ofertas={};return e;}
function escolher(e:EstadoLimiar,id:string){e.ofertas[0]={id:e.sequência++,fonte:"nível",cartas:[id]};return aplicarCartaLimiar(e,e.jogadores[0],id);}
function nivel2(e:EstadoLimiar,base:string){assert.ok(escolher(e,base));assert.ok(escolher(e,base));}
test("quatro familias ganham níveis reais, dois ramos no III e níveis IV/V sem duplicar o ramo",()=>{
 for(const [base,a,b] of familias){
  for(const ramo of [a,b]){
   const e=partida(),j=e.jogadores[0];nivel2(e,base);
   const pool=poolEvolucaoPoderWilddraw(j,0,3).map(c=>c.id);assert.ok(pool.includes(a)&&pool.includes(b));assert.ok(!pool.includes(base));
   assert.equal(cartaEvolucaoPoderWilddraw(j,ramo)?.id,base);
   assert.ok(!aplicarCartaLimiar(e,j,ramo)); // requer oferta
   assert.ok(escolher(e,ramo));assert.equal(j.cartas.filter(c=>c===base).length,3);
   assert.ok(validarEvolucoesPoderWilddraw(j.evolucoesPoderV1,j.cartas));
   assert.ok(!escolher(e,a));assert.ok(!escolher(e,b));delete e.ofertas[0];
   assert.match(cartaEvolucaoPoderWilddraw(j,base)!.nome,/Nível 4/);
   for(let i=0;i<2&&idEvolucaoElegivelWilddraw(j,base);i++)assert.ok(escolher(e,base));
   assert.ok(!idEvolucaoElegivelWilddraw(j,base));
  }
 }
});
test("ramos alteram o dano, vida, cadência e atributos de projétil usados no motor",()=>{
 const a=partida(),b=partida();nivel2(a,"rocha");nivel2(b,"rocha");const x=a.jogadores[0],y=b.jogadores[0];assert.ok(escolher(a,"evo:rocha-forja"));assert.ok(escolher(b,"evo:rocha-caca"));
 assert.ok(x.teto>y.teto);assert.ok(potênciaLimiar(y,b.passo,true,"colosso")>potênciaLimiar(x,a.passo,true,"colosso"));
 assert.ok(potênciaLimiar(x,a.passo,true)>potênciaLimiar(y,b.passo,true));
 const p=partida(),q=partida();nivel2(p,"pulso");nivel2(q,"pulso");assert.ok(escolher(p,"evo:pulso-corrente"));assert.ok(escolher(q,"evo:pulso-precisao"));assert.ok(cadênciaLimiar(p.jogadores[0],p.passo)<cadênciaLimiar(q.jogadores[0],q.passo));assert.equal(q.jogadores[0].a.crítico,.12);
 const f=partida(),g=partida();nivel2(f,"rompe");nivel2(g,"rompe");assert.ok(escolher(f,"evo:rompe-forjado"));assert.ok(escolher(g,"evo:rompe-distante"));assert.equal(f.jogadores[0].a.perfurar,6);assert.equal(g.jogadores[0].a.perfurar,5);assert.ok(potênciaLimiar(g.jogadores[0],g.passo,true,"comum",13)>potênciaLimiar(f.jogadores[0],f.passo,true,"comum",13));
 const h=partida(),i=partida();nivel2(h,"reflete");nivel2(i,"reflete");assert.ok(escolher(h,"evo:reflete-vigor"));assert.ok(escolher(i,"evo:reflete-proximo"));assert.equal(h.jogadores[0].a.ricochete,5);assert.ok(potênciaLimiar(i.jogadores[0],i.passo,true,"comum",2)>potênciaLimiar(h.jogadores[0],h.passo,true,"comum",2));
});
test("escolhas normais conservam a arte, raridade, três opções e não repetem poder único",()=>{
 const e=partida(),j=e.jogadores[0];assert.ok(escolher(e,"brasa"));assert.ok(!idEvolucaoElegivelWilddraw(j,"brasa"));nivel2(e,"rocha");
 assert.equal(cartaEvolucaoPoderWilddraw(j,"evo:rocha-forja")!.raro,CARTA_LIMIAR.rocha.raro);
 assert.equal(cartaEvolucaoPoderWilddraw(j,"evo:rocha-forja")!.id,"rocha");
 for(let i=0;i<5;i++){e.ofertas[0]={id:1,fonte:"nível",cartas:["brasa","evo:rocha-forja","evo:rocha-caca"]};const o=sanitizarEvolucaoPoderWilddraw(j,e.ofertas[0].cartas,0);assert.deepEqual(o.cartas,["evo:rocha-forja","evo:rocha-caca"]);}
});
test("save conserva ramo, quadro só publica o do próprio jogador e rejeita combinações falsas",()=>{
 const e=partida();nivel2(e,"rocha");assert.ok(escolher(e,"evo:rocha-caca"));
 const s=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(s.jogadores[0].evolucoesPoderV1,{rocha:"rocha-caca"});assert.ok(!idEvolucaoElegivelWilddraw(s.jogadores[0],"evo:rocha-forja"));
 const q=desserializar(quadroLimiar(s,0)) as EstadoLimiar;assert.deepEqual(expandirQuadroLimiar(q)?.jogadores[0].evolucoesPoderV1,{rocha:"rocha-caca"});
 assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(s,1)))?.jogadores[0].evolucoesPoderV1,undefined);
 assert.equal(expandirQuadroLimiar({...q,tituloEvento:"Oficial"}),null);
 assert.equal(expandirQuadroLimiar({...q,ofertas:{0:{id:99,fonte:"nível",cartas:["evo:rocha-forja"]}}}),null);
 assert.equal(expandirQuadroLimiar({...q,jogadores:q.jogadores.map((j,k)=>k===0?{...j,evolucoesPoderV1:{rocha:"pulso-corrente"}}:j)}),null);
});
test("legado, competição, evento e bot preservam comportamento anterior",()=>{
 const e=partida(false);nivel2(e,"rocha");assert.ok(escolher(e,"rocha"));assert.ok(!escolher(e,"evo:rocha-caca"));
 for(const modo of ["arena","surto"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,evolucaoPoderV1:true,bots:[null]}).evolucaoPoderV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,evolucaoPoderV1:true,bots:["medio"]}).evolucaoPoderV1,undefined);
 const bot=partida();bot.jogadores[0].bot="medio";nivel2(bot,"rocha");assert.ok(!escolher(bot,"evo:rocha-forja"));
});
test("oferta real gerada pelo motor contém opções distintas e pode oferecer ramo",()=>{
 let apareceu=false;
 for(let seed=1;seed<=120&&!apareceu;seed++){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null,null],fluxoV2:true,combateV3:true,evolucaoPoderV1:true,raridadePoderV1:true});
  e.ofertas={};nivel2(e,"rocha");e.jogadores[0].fila=1;assert.ok(escolher(e,"pulso"));
  const o=e.ofertas[0];assert.equal(o.cartas.length,3);assert.equal(new Set(o.cartas).size,3);
  const r=o.cartas.find(x=>x.startsWith("evo:rocha"));if(r){apareceu=true;passoLimiar(e,[V,V]);assert.ok(e.ofertas[0].cartas.includes(r));assert.ok(aplicarCartaLimiar(e,e.jogadores[0],r));}
 }
 assert.ok(apareceu);
});