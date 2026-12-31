import test from "node:test";
import assert from "node:assert/strict";
import {aparenciaEquipamentosWilddraw,atributosEquipadosWilddraw,alterarInventarioWilddraw,chaveInventarioWilddraw,executarAcaoInventarioWilddraw,filtrarInventarioWilddraw,inventarioInicialWilddraw,interpretarInventarioWilddraw,lerInventarioWilddraw,SLOTS_EQUIPAMENTO,CAPACIDADE_INVENTARIO} from "./dadosInventarioWilddraw.ts";
const store=()=>{const dados=new Map<string,string>();return {dados,getItem(k:string){return dados.get(k)??null;},setItem(k:string,v:string){dados.set(k,v);}};};
test("Kit inicial 7 peças, 13 slots (reserva começa vazia), capacidades amplas independentes; sem recompensas de ranking",()=>{
 const e=inventarioInicialWilddraw();assert.equal(e.itens.length,7);assert.equal(Object.keys(e.equipados).length,7);assert.equal(SLOTS_EQUIPAMENTO.length,13);assert.ok(SLOTS_EQUIPAMENTO.some(([slot])=>slot==="armaReserva"));assert.equal(e.equipados.armaReserva,undefined);assert.deepEqual(CAPACIDADE_INVENTARIO,{bolsa:120,deposito:360});assert.deepEqual(interpretarInventarioWilddraw(e),e);assert.equal(atributosEquipadosWilddraw(e).defesa,3);assert.equal(atributosEquipadosWilddraw(e).dano,4);
});
test("Desequipar, mover ao depósito, retirar, re-equipar recalculam atributos; favorito fica",()=>{
 const s=store();const id="inicio:arco-freixo";
 assert.equal(executarAcaoInventarioWilddraw(1,{tipo:"mover",id,local:"deposito"},s).ok,false);
 assert.equal(executarAcaoInventarioWilddraw(1,{tipo:"desequipar",slot:"arco"},s).ok,true);
 assert.equal(atributosEquipadosWilddraw(lerInventarioWilddraw(1,s)).dano,0);
 assert.equal(executarAcaoInventarioWilddraw(1,{tipo:"favoritar",id,favorito:true},s).ok,true);
 assert.equal(executarAcaoInventarioWilddraw(1,{tipo:"mover",id,local:"deposito"},s).ok,true);
 assert.equal(executarAcaoInventarioWilddraw(1,{tipo:"equipar",id,slot:"arco"},s).ok,false);
 let e=lerInventarioWilddraw(1,s);
 assert.equal(filtrarInventarioWilddraw(e,{local:"deposito",tipo:"arco",favoritos:true,busca:"FREIXO"}).length,1);
 assert.equal(filtrarInventarioWilddraw(e,{local:"bolsa",tipo:"arco",favoritos:true,busca:"FREIXO"}).length,0);
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"mover",id,local:"bolsa"},s).ok);
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"equipar",id,slot:"arco"},s).ok);
 e=lerInventarioWilddraw(1,s);assert.equal(atributosEquipadosWilddraw(e).dano,4);assert.equal(e.itens.find(i=>i.id===id)?.favorito,true);
});
test("Persistência por conta, operações relidas antes de gravar e não acessam saldo ou prêmio existente",()=>{
 const s=store();s.setItem("wilddraw-reliquia:1","premio");s.setItem("nord:wilddraw:saldo:v1:1","saldo");
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"desequipar",slot:"arco"},s).ok);
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"favoritar",id:"inicio:botas-vereda",favorito:true},s).ok);
 assert.equal(lerInventarioWilddraw(1,s).equipados.arco,undefined);assert.equal(lerInventarioWilddraw(2,s).equipados.arco,"inicio:arco-freixo");
 assert.equal(lerInventarioWilddraw(1,s).itens.find(i=>i.id==="inicio:botas-vereda")?.favorito,true);
 assert.equal(s.getItem("wilddraw-reliquia:1"),"premio");assert.equal(s.getItem("nord:wilddraw:saldo:v1:1"),"saldo");assert.equal(s.dados.size,3);
 assert.equal(executarAcaoInventarioWilddraw(undefined,{tipo:"desequipar",slot:"arco"},s).ok,false);
});
test("Dados forjados não geram itens; incompatibilidade não duplica/reequipa e gravação falha sem sucesso",()=>{
 const e=inventarioInicialWilddraw();
 assert.equal(alterarInventarioWilddraw(e,{tipo:"equipar",id:"inicio:arco-freixo",slot:"pes"}).ok,false);
 assert.equal(alterarInventarioWilddraw(e,{tipo:"equipar",id:"inventado",slot:"arco"}).ok,false);
 assert.equal(interpretarInventarioWilddraw({...e,itens:[...e.itens,{id:"extra",ficha:"arco-freixo",local:"bolsa",favorito:false}]}),null);
 assert.equal(interpretarInventarioWilddraw({...e,equipados:{...e.equipados,pes:"inicio:arco-freixo"}}),null);
 const s=store();s.setItem(chaveInventarioWilddraw(1),"{");assert.equal(lerInventarioWilddraw(1,s).itens.length,7);
 const falho={getItem:()=>null,setItem(){throw Error("quota");}};const r=executarAcaoInventarioWilddraw(1,{tipo:"desequipar",slot:"arco"},falho);assert.equal(r.ok,false);assert.equal(r.estado.equipados.arco,"inicio:arco-freixo");
});

test("Aparência recebe somente IDs das fichas equipadas, não da mochila ou depósito",()=>{
 const s=store();assert.equal(aparenciaEquipamentosWilddraw(lerInventarioWilddraw(1,s)).arco,"arco-freixo");
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"desequipar",slot:"arco"},s).ok);
 assert.equal(aparenciaEquipamentosWilddraw(lerInventarioWilddraw(1,s)).arco,undefined);
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"mover",id:"inicio:arco-freixo",local:"deposito"},s).ok);
 assert.equal(aparenciaEquipamentosWilddraw(lerInventarioWilddraw(1,s)).arco,undefined);
 assert.equal(Object.keys(aparenciaEquipamentosWilddraw(lerInventarioWilddraw(1,s))).length,6);
});
