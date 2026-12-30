import {test} from "node:test";
import assert from "node:assert/strict";
import {CARTAS_LIMIAR,CARTA_LIMIAR} from "./cartasLimiar.ts";
import {CATEGORIA_CARTA_WILDDRAW,cartaElegivelWilddraw,idCartaElegivelWilddraw,poolCartasElegiveisWilddraw,sanitizarOfertaCartasWilddraw,type EstadoEscolhaCartaWilddraw} from "./regrasRepeticaoCartasWilddraw.ts";
const vazio=():EstadoEscolhaCartaWilddraw=>({cartas:[],a:{},hp:70,teto:100,revives:0,escudo:0,infusões:[],aumentos:[],elixires:[],familiares:[],órbitas:[]});
const adquiri=(id:string):EstadoEscolhaCartaWilddraw=>{
 const p=vazio(),c=CARTA_LIMIAR[id],e=c.efeito;return {...p,cartas:[id],a:{...e.a},infusões:e.infunde?[e.infunde]:e.aprimora?[e.aprimora]:[],aumentos:e.aprimora?[e.aprimora]:[],elixires:e.poção?[e.poção]:[],familiares:e.familiar?[e.familiar]:e.a?.familiarRei?["prisma"]:[],órbitas:e.órbita?[e.órbita,e.órbita]:Array(e.a?.lua??0).fill("prisma"),revives:e.a?.segunda?1:0,escudo:e.a?.guarda?1:0};
};
test("100/100 cartas classificadas, toda carta inicial útil no contexto apropriado; desbloqueios usados nunca repetem",()=>{
 assert.equal(CARTAS_LIMIAR.length,100);
 assert.deepEqual(new Set(Object.keys(CATEGORIA_CARTA_WILDDRAW)),new Set(CARTAS_LIMIAR.map(c=>c.id)));
 for(const c of CARTAS_LIMIAR){
  assert.ok(cartaElegivelWilddraw(vazio(),c),c.id+" não aparece inicialmente");
  const esperado=CATEGORIA_CARTA_WILDDRAW[c.id]!=="única";
  assert.equal(cartaElegivelWilddraw(adquiri(c.id),c),esperado,c.id);
 }
 assert.equal(idCartaElegivelWilddraw(vazio(),"id-inexistente"),false);
});
test("fallback absoluto não retorna desbloqueios possuídos nem ignora raridade máxima",()=>{
 const p=vazio();p.cartas=CARTAS_LIMIAR.map(c=>c.id);
 for(const [min,max] of [[0,3],[1,3],[0,1],[2,2]]){
  const pool=poolCartasElegiveisWilddraw(p,min,max);
  assert.ok(pool.length>=3);
  assert.ok(pool.every(c=>c.raro<=max&&CATEGORIA_CARTA_WILDDRAW[c.id]!=="única"));
 }
});
test("infusões e elixires únicos, mas evolução elemental ainda aparece após selo",()=>{
 const p=vazio();
 p.infusões=["brasa","faísca","névoa","gelo"];
 for(const id of ["brasa","raio","veneno","gelo"])assert.equal(idCartaElegivelWilddraw(p,id),false);
 for(const id of ["solalto","tormenta","fungo","inverno"])assert.equal(idCartaElegivelWilddraw(p,id),true);
 p.aumentos=["brasa","faísca","névoa","gelo"];p.elixires=["brasa","faísca","névoa","gelo"];
 for(const id of ["solalto","tormenta","fungo","inverno","tbrasa","traio","tveneno","tgelo"])assert.equal(idCartaElegivelWilddraw(p,id),false);
});
test("famílias, órbitas e cargas repetem somente enquanto há espaço e efeito adicional",()=>{
 const p=vazio();
 p.familiares=Array(6).fill("prisma");assert.equal(idCartaElegivelWilddraw(p,"regente"),true);p.familiares=Array(7).fill("prisma");
 for(const id of ["regente","faroleiro","peteco","pbrasa","praio","pveneno","pgelo"])assert.equal(idCartaElegivelWilddraw(p,id),false);
 p.órbitas=Array(10).fill("prisma");assert.equal(idCartaElegivelWilddraw(p,"obrasa"),true);p.órbitas=Array(11).fill("prisma");
 assert.equal(idCartaElegivelWilddraw(p,"obrasa"),false);assert.equal(idCartaElegivelWilddraw(p,"orbconst"),true);p.órbitas=Array(12).fill("prisma");assert.equal(idCartaElegivelWilddraw(p,"orbconst"),false);
 assert.equal(idCartaElegivelWilddraw({...p,cartas:["umbral"],a:{guarda:1}},"umbral"),true);assert.equal(idCartaElegivelWilddraw({...p,a:{guarda:3}},"umbral"),false);
 assert.equal(idCartaElegivelWilddraw({...p,cartas:["retorno"],revives:1},"retorno"),true);assert.equal(idCartaElegivelWilddraw({...p,cartas:["retorno","retorno"],revives:0},"retorno"),false);
});
test("aumentos respeitam limites reais e permanecem elegíveis quando outro atributo melhora",()=>{
 const p=vazio();p.a={passo:1,cadência:2.88,esquiva:.4,crítico:.95,frente:3,perfurar:8,feixe:1,parede:50,ricochete:5,meteoroAcerto:1,meteoroAbate:1,abateDano:.49,abateCura:1,lâminaAcerto:1,lâminaAbate:1,potênciaPoção:9};
 for(const id of ["seda","pulso","asa","frente","rompe","quina","fratura","reflete","tresceu","quedaabate","sequência","recolhe","lacerto","labate","pomos","janela","colibri"])assert.equal(idCartaElegivelWilddraw(p,id),false,id);
 for(const id of ["rocha","sangue","quartzo","trindade","dado","sentinela","fechadura","coro"])assert.equal(idCartaElegivelWilddraw(p,id),true,id);
 p.hp=p.teto;assert.equal(idCartaElegivelWilddraw(p,"orvalho"),false);p.hp=1;assert.equal(idCartaElegivelWilddraw(p,"orvalho"),true);
 p.cartas=["colado","colado"];assert.equal(idCartaElegivelWilddraw(p,"colado"),false);
});
test("pool não muta atributos, inventário elemental nem cartas de cada jogador",()=>{
 const p=adquiri("brasa"),q=adquiri("gelo"),antes=JSON.stringify([p,q]);
 assert.ok(!poolCartasElegiveisWilddraw(p,0,3).some(c=>c.id==="brasa"));
 assert.ok(poolCartasElegiveisWilddraw(q,0,3).some(c=>c.id==="brasa"));
 assert.equal(JSON.stringify([p,q]),antes);
});

test("oferta restaurada retém ordem, seleção válida e elimina duplicações sem sorteio",()=>{
 const p=adquiri("trilha"),antes=JSON.stringify(p);
 assert.deepEqual(sanitizarOfertaCartasWilddraw(p,["rocha","trilha","sangue","rocha"],2),{cartas:["rocha","sangue"],indice:1,alterada:true});
 assert.deepEqual(sanitizarOfertaCartasWilddraw(p,["trilha","trilha"],1),{cartas:[],indice:0,alterada:true});
 assert.deepEqual(sanitizarOfertaCartasWilddraw(p,["rocha","sangue"],1),{cartas:["rocha","sangue"],indice:1,alterada:false});
 assert.equal(JSON.stringify(p),antes);
});
