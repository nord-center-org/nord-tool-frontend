import assert from "node:assert/strict";
import {test} from "node:test";
import {Box3,Mesh,Vector3} from "three";
import {BIOMAS_BESTIARIO,carregarModeloBestiario,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {descartarModelo} from "./modeloBestiarioJardim.ts";

test("Recife de Madrepérola tem 11 modelos diferentes e ocupa a décima sexta posição",async()=>{
  assert.equal(BIOMAS_BESTIARIO.find(b=>b.id==="recife-madreperola")?.numero,16);
  const fichas=FICHAS_BESTIARIO["recife-madreperola"],formas=new Set<string>();
  assert.deepEqual(fichas.map(f=>f.classe),["simples","simples","simples","forte","forte","forte","distancia","elite","suporte","subchefe","chefe"]);
  for(const f of fichas){
    const g=await carregarModeloBestiario("recife-madreperola",f);
    const caixa=new Box3().setFromObject(g,true),s=caixa.getSize(new Vector3()).toArray();
    assert.equal(g.name,f.id);
    assert.ok(s.every(n=>Number.isFinite(n)&&n>.18),f.nome);
    assert.ok("flutua" in f?caixa.min.y>.25:Math.abs(caixa.min.y)<.08,f.nome);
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
});
