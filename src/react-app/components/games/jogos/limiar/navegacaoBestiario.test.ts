import {test} from "node:test";
import assert from "node:assert/strict";
import {cartasBestiario,criaturasDoBioma,navegarBestiario} from "./navegacaoBestiario.ts";
import {BIOMAS_BESTIARIO} from "./catalogosBestiario.ts";
import {CLASSES_BESTIARIO,type ClasseBestiario} from "./bestiarioJardim.ts";
test("setas percorrem os 220 mobs na ordem global nos dois sentidos",()=>{
  const cartas=cartasBestiario("todos");assert.equal(cartas.length,220);
  for(const [i,c] of cartas.entries()){
    assert.deepEqual(navegarBestiario(c.bioma.id,c.f.id,"todos",1),cartas[(i+1)%220]);
    assert.deepEqual(navegarBestiario(c.bioma.id,c.f.id,"todos",-1),cartas[(i+219)%220]);
  }
});
test("todos os filtros sincronizam as criaturas do bioma e a navegação global",()=>{
  for(const tipo of Object.keys(CLASSES_BESTIARIO) as ClasseBestiario[]){
    const cartas=cartasBestiario(tipo);
    for(const [i,c] of cartas.entries()){
      assert.equal(c.f.classe,tipo);
      assert.deepEqual(navegarBestiario(c.bioma.id,c.f.id,tipo,1),cartas[(i+1)%cartas.length]);
    }
    for(const b of BIOMAS_BESTIARIO){
      const criaturas=criaturasDoBioma(b.id,tipo);
      assert.equal(criaturas.length,["simples","forte"].includes(tipo)?3:1);
      assert.ok(criaturas.every(f=>f.classe===tipo));
    }
  }
});