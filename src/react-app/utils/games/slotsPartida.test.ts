import test from "node:test";
import assert from "node:assert/strict";
import { chaveSlot, QUANTIDADE_SLOTS } from "./slotsPartida.ts";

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
