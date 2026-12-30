import test from "node:test";
import assert from "node:assert/strict";
import {inventarioInicialWilddraw,chaveInventarioWilddraw,fichaEquipamento,atributosEquipadosWilddraw,alterarInventarioWilddraw,type InventarioWilddrawState} from "./dadosInventarioWilddraw.ts";
import {creditarSaldoWilddraw,saldoWilddraw} from "./saldoWilddraw.ts";
import {atributosEquipadosComReforcosWilddraw,atributosReforcadosWilddraw,chaveReforcosWilddraw,custoReforcoWilddraw,executarReforcoWilddraw,niveisReforcosWilddraw,saldoDisponivelAposReforcosWilddraw,type LockReforcoWilddraw} from "./reforcosWilddraw.ts";
class LojaFake{
  dados=new Map<string,string>();
  get length(){return this.dados.size;}
  key(i:number){return [...this.dados.keys()][i]??null;}
  getItem(k:string){return this.dados.get(k)??null;}
  falha:"antes"|"depois"|null=null;
  setItem(k:string,v:string){
    if(this.falha==="antes")throw new Error("quota");
    this.dados.set(k,v);
    if(this.falha==="depois")throw new Error("retorno");
  }
}
function lockSerial():LockReforcoWilddraw{
  const filas=new Map<string,Promise<unknown>>();
  return <T>(chave:string,fn:()=>T|Promise<T>)=>{
    const p=(filas.get(chave)??Promise.resolve()).then(fn);
    filas.set(chave,p.catch(()=>undefined));return p;
  };
}
const id=1,itemId="inicio:arco-freixo",recibo=(n:number)=>n.toString(16).padStart(32,"0");
const preparar=(moedas=3000,estado:InventarioWilddrawState=inventarioInicialWilddraw())=>{
  const storage=new LojaFake(),lock=lockSerial();
  storage.setItem(chaveInventarioWilddraw(id),JSON.stringify(estado));
  storage.setItem("nord:wilddraw:saldo:v1:"+id,JSON.stringify({moedas:20,diamantes:5}));
  assert.ok(creditarSaldoWilddraw(id,"a".repeat(32),0,{moedas:moedas-20,diamantes:2},storage));
  return {storage,lock};
};
const pedir=(amb:ReturnType<typeof preparar>,n:number,nivelEsperado:number,item=itemId)=>executarReforcoWilddraw(id,{operacaoId:recibo(n),itemId:item,nivelEsperado},amb);
function disponivel(amb:ReturnType<typeof preparar>){
  const r=saldoDisponivelAposReforcosWilddraw(id,amb.storage);if(!r.ok)throw Error(r.motivo);return r.saldo;
}
function niveis(amb:ReturnType<typeof preparar>){
  const r=niveisReforcosWilddraw(id,amb.storage);if(!r.ok)throw Error(r.motivo);return r.niveis;
}
test("cada reforço real aumenta atributos só da peça; recibo e débito únicos, identidade por conta",async()=>{
  const amb=preparar(),original=[...amb.storage.dados.entries()];
  const r=await pedir(amb,1,0);assert.ok(r.ok&&r.status==="reforcado");
  const r2=await pedir(amb,1,0);assert.ok(r2.ok&&r2.status==="duplicado");
  assert.deepEqual(r.ok&&r.recibo,r2.ok&&r2.recibo);
  assert.deepEqual(disponivel(amb),{moedas:2920,diamantes:7});assert.equal(niveis(amb).get(itemId),1);
  assert.deepEqual(saldoWilddraw(id,amb.storage),{moedas:3000,diamantes:7});
  for(const [k,v] of original)assert.equal(amb.storage.getItem(k),v);
  assert.ok(!amb.storage.getItem(chaveReforcosWilddraw(2)));
  const base=atributosEquipadosWilddraw(inventarioInicialWilddraw()),novo=atributosEquipadosComReforcosWilddraw(inventarioInicialWilddraw(),niveis(amb));
  assert.equal(novo.dano,(base.dano??0)+1);assert.equal(novo.vida,base.vida);
  assert.ok(creditarSaldoWilddraw(id,"b".repeat(32),1,{moedas:40},amb.storage));
  assert.equal(disponivel(amb).moedas,2960);
});
test("níveis limitados, custos progressivos por raridade, atributos sem criar bônus novos",async()=>{
  const amb=preparar();const custos=[80,140,230,360,540];let gasto=0;
  for(let i=0;i<custos.length;i++){const r=await pedir(amb,i+10,i);assert.ok(r.ok);if(r.ok)assert.equal(r.recibo.moedas,custos[i]);gasto+=custos[i];}
  assert.equal(niveis(amb).get(itemId),5);assert.equal(disponivel(amb).moedas,3000-gasto);
  assert.equal((await pedir(amb,99,5)).ok,false);assert.equal(disponivel(amb).moedas,3000-gasto);
  const base=fichaEquipamento("arco-freixo")!,rara=fichaEquipamento("arco-raiz-antiga")!;
  assert.equal(custoReforcoWilddraw(rara,0),128);assert.equal(custoReforcoWilddraw(base,5),undefined);
  assert.deepEqual(atributosReforcadosWilddraw(base,5),{dano:9});assert.deepEqual(atributosReforcadosWilddraw(base,Infinity),{dano:4});
});
test("falha de gravação não desconta; resposta perdida confirma pelo mesmo recibo",async()=>{
  const amb=preparar();amb.storage.falha="antes";
  assert.equal((await pedir(amb,1,0)).ok,false);
  assert.equal(disponivel(amb).moedas,3000);assert.equal(niveis(amb).size,0);
  amb.storage.falha="depois";
  const r=await pedir(amb,1,0);assert.ok(r.ok);
  amb.storage.falha=null;
  const dup=await pedir(amb,1,0);assert.ok(dup.ok&&dup.status==="duplicado");
  assert.equal(disponivel(amb).moedas,2920);assert.equal(niveis(amb).get(itemId),1);
});
test("pedidos concorrentes disputam o mesmo nível: só um compra; ID reuse com item diferente não cobra",async()=>{
  const amb=preparar(100);
  const rs=await Promise.all([pedir(amb,1,0),pedir(amb,2,0)]);
  assert.equal(rs.filter(x=>x.ok).length,1);
  assert.ok(rs.some(x=>!x.ok&&x.status==="conflito"));
  assert.equal(disponivel(amb).moedas,20);
  const winner=rs.find(x=>x.ok);assert.ok(winner?.ok);
  assert.ok((await executarReforcoWilddraw(id,{operacaoId:winner.recibo.id,itemId:"inicio:capuz-linho",nivelEsperado:0},amb)).ok===false);
  assert.equal((await pedir(amb,3,1)).ok,false);assert.equal(disponivel(amb).moedas,20);
});
test("item inexistente, guardado no depósito ou inventário corrompido: nenhum gasto",async()=>{
  const inicial=inventarioInicialWilddraw(),des=alterarInventarioWilddraw(inicial,{tipo:"desequipar",slot:"arco"});
  assert.ok(des.ok);const deposito=alterarInventarioWilddraw(des.estado,{tipo:"mover",id:itemId,local:"deposito"});assert.ok(deposito.ok);
  const amb=preparar(3000,deposito.estado);
  assert.equal((await pedir(amb,1,0)).ok,false);
  assert.equal((await pedir(amb,2,0,"loot:fake")).ok,false);
  amb.storage.setItem(chaveInventarioWilddraw(id),"{corrompido");
  assert.equal((await pedir(amb,3,0)).ok,false);
  assert.equal(disponivel(amb).moedas,3000);assert.equal(niveis(amb).size,0);
});
test("histórico inválido bloqueia disponibilidade e compra, sem apagar dados",async()=>{
  const amb=preparar();amb.storage.setItem(chaveReforcosWilddraw(id),'{"v":1,"operacoes":[{"id":"x"}]}');
  const r=await pedir(amb,1,0);assert.equal(r.ok,false);
  assert.equal(saldoDisponivelAposReforcosWilddraw(id,amb.storage).ok,false);
  assert.equal(niveisReforcosWilddraw(id,amb.storage).ok,false);
  assert.equal(amb.storage.getItem(chaveReforcosWilddraw(id)),'{"v":1,"operacoes":[{"id":"x"}]}');
});
test("falha de lock bloqueia compra; não usa fallback inseguro",async()=>{
  const amb=preparar();
  const r=await executarReforcoWilddraw(id,{operacaoId:recibo(1),itemId,nivelEsperado:0},{...amb,lock:async()=>{throw new Error("bloqueado");}});
  assert.equal(r.ok,false);assert.equal(disponivel(amb).moedas,3000);assert.equal(niveis(amb).size,0);
});