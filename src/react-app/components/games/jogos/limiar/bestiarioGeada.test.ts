import assert from "node:assert/strict";
import {test} from "node:test";
import {Box3,Mesh,Vector3} from "three";
import {BIOMAS_BESTIARIO,carregarModeloBestiario,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {descartarModelo} from "./modeloBestiarioJardim.ts";

test("Estufas de Geada entra como segundo catálogo, com 11 criaturas originais",async()=>{
  assert.deepEqual(BIOMAS_BESTIARIO.slice(0,2).map(b=>[b.id,b.numero]),[["jardim",1],["geada",2]]);
  const fichas=FICHAS_BESTIARIO.geada,formas=new Set<string>();
  assert.deepEqual(fichas.map(f=>f.classe),["simples","simples","simples","forte","forte","forte","distancia","elite","suporte","subchefe","chefe"]);
  for(const f of fichas){
    const g=await carregarModeloBestiario("geada",f);
    const caixa=new Box3().setFromObject(g),s=caixa.getSize(new Vector3()).toArray();
    assert.equal(g.name,f.id);
    assert.ok(s.every(n=>Number.isFinite(n)&&n>.2),f.nome);
    assert.ok("flutua" in f?caixa.min.y>.25:Math.abs(caixa.min.y)<.22,f.nome);
    formas.add(s.map(n=>n.toFixed(2)).join(":"));
    let tri=0;
    g.traverse(o=>{if(o instanceof Mesh){
      const p=o.geometry.getAttribute("position");
      assert.ok(p.array.every(Number.isFinite),f.nome);
      tri+=(o.geometry.index?.count??p.count)/3;
    }});
    assert.ok(tri>1200&&tri<26000,`${f.nome}: ${tri}`);
    descartarModelo(g);
  }
  assert.equal(formas.size,11);
  await assert.rejects(carregarModeloBestiario("geada",FICHAS_BESTIARIO.jardim[0]));
});
