import test from "node:test";
import assert from "node:assert/strict";
import { chaveSlot, QUANTIDADE_SLOTS, slotDeVersaoMaisNova, type SaveSlot } from "./slotsPartida.ts";

test("saves locais têm cinco slots distintos e separados por jogo e conta",()=>{
  const prefixo={conta:1,jogo:"tank"};
  const slots=Array.from({length:QUANTIDADE_SLOTS},(_,i)=>chaveSlot(prefixo,i+1));
  assert.equal(new Set(slots).size,5);
  assert.notEqual(slots[0],chaveSlot({conta:2,jogo:"tank"},1));
  assert.notEqual(slots[0],chaveSlot({conta:1,jogo:"kart"},1));
  assert.deepEqual(JSON.parse(chaveSlot({conta:2,jogo:"jogo:partida"},3)),[2,"jogo:partida",3]);
});

test("não admite conta anônima, identificador vazio nem slots fora do menu",()=>{
  assert.throws(()=>chaveSlot({conta:0,jogo:"tank"},1),/Slot inválido/);
  assert.throws(()=>chaveSlot({conta:1,jogo:" "},1),/Slot inválido/);
  for(const slot of [-1,0,1.3,6,NaN])assert.throws(()=>chaveSlot({conta:1,jogo:"tank"},slot),/Slot inválido/);
});

test("rollback protege cada cabeçalho dos slots nativos sem impedir versão atual",()=>{
  const atual:SaveSlot={slot:1,salvoEm:"2027-01-02T00:00:00.000Z",config:JSON.stringify([1,"regra",3]),dados:{versao:1,estado:{versao:1,corpo:"teste"}}};
  assert.equal(slotDeVersaoMaisNova(atual),false);
  assert.equal(slotDeVersaoMaisNova(null),false);
  assert.equal(slotDeVersaoMaisNova({...atual,config:JSON.stringify([2,"regra",3])}),true);
  assert.equal(slotDeVersaoMaisNova({...atual,dados:{versao:2,estado:{versao:1}}}),true);
  assert.equal(slotDeVersaoMaisNova({...atual,dados:{versao:1,estado:{versao:2}}}),true);
  assert.equal(slotDeVersaoMaisNova({...atual,config:"inválida",dados:null}),false);
  assert.equal(slotDeVersaoMaisNova({...atual,dados:{versao:1,estado:{versao:"2"}}}),false);
});
