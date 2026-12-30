import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {apresentacaoItemWilddraw,compararEquipamentoWilddraw} from "./apresentacaoInventarioWilddraw.ts";
import {EQUIPAMENTOS_LOOT,fichaEquipamento,inventarioInicialWilddraw,type ItemInventario} from "./dadosInventarioWilddraw.ts";
test("raridade e origem reais em todo catálogo de loot, kit inicial não recebe origem fictícia",()=>{
 const rotulos={comum:"Comum",incomum:"Incomum",rara:"Rara",epica:"Épica"} as const;
 for(const f of EQUIPAMENTOS_LOOT){
  const bioma=BIOMAS_WILDDRAW.find(b=>b.id===f.bioma);assert.ok(bioma);assert.ok(f.fonte);
  const p=apresentacaoItemWilddraw(f);assert.equal(p.rotulo,rotulos[f.raridade??"comum"]);assert.equal(p.origem,(f.fonte==="chefe"?"Chefe":"Elite")+" · "+bioma.nome);
 }
 assert.equal(new Set(EQUIPAMENTOS_LOOT.map(f=>f.id)).size,EQUIPAMENTOS_LOOT.length);
 assert.deepEqual(apresentacaoItemWilddraw(fichaEquipamento("arco-freixo")!),{raridade:"comum",rotulo:"Comum",origem:"Kit inicial",capitulo:undefined});
});
test("comparação mostra exatamente diferença da peça que será substituída, incluindo perda",()=>{
 const estado=inventarioInicialWilddraw(),antes=JSON.stringify(estado);
 const loot:ItemInventario={id:"fixture",ficha:"capuz-penumbra",local:"bolsa",favorito:false};
 const c=compararEquipamentoWilddraw(estado,loot);
 assert.equal(c.length,1);assert.equal(c[0].equipado,"Capuz de linho");
 assert.deepEqual(c[0].linhas.map(l=>[l.id,l.de,l.para,l.delta]),[["defesa",1,0,-1],["esquiva",0,3,3],["resistencia",0,2,2]]);
 assert.equal(JSON.stringify(estado),antes);
 assert.deepEqual(compararEquipamentoWilddraw(estado,estado.itens.find(i=>i.ficha==="capuz-linho")!),[]);
});
test("espaço vazio compara a ficha contra zero",()=>{
 const estado=inventarioInicialWilddraw();delete estado.equipados.arco;
 const c=compararEquipamentoWilddraw(estado,{id:"fixture",ficha:"arco-raiz-antiga",local:"deposito",favorito:false});
 assert.equal(c[0].equipado,"Espaço vazio");assert.deepEqual(c[0].linhas.map(l=>l.delta),[8,2]);
});
