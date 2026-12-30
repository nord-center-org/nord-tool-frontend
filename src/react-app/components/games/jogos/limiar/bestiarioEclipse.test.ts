import assert from "node:assert/strict";
import {test} from "node:test";
import {Box3,Mesh,Vector3} from "three";
import {BIOMAS_BESTIARIO,carregarModeloBestiario,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {descartarModelo} from "./modeloBestiarioJardim.ts";

test("Ruínas do Eclipse tem 11 modelos e abre na terceira posição",async()=>{
  assert.deepEqual(BIOMAS_BESTIARIO.slice(0,3).map(b=>b.id),["jardim","geada","eclipse"]);
  const fichas=FICHAS_BESTIARIO.eclipse,silhuetas=new Set<string>();
  assert.deepEqual(fichas.map(f=>f.classe),["simples","simples","simples","forte","forte","forte","distancia","elite","suporte","subchefe","chefe"]);
  for(const f of fichas){
    const g=await carregarModeloBestiario("eclipse",f);
    const caixa=new Box3().setFromObject(g),dims=caixa.getSize(new Vector3()).toArray();
    assert.equal(g.name,f.id);
    assert.ok(dims.every(n=>Number.isFinite(n)&&n>.2),f.nome);
    assert.ok("flutua" in f?caixa.min.y>.25:Math.abs(caixa.min.y)<.24,f.nome);
    silhuetas.add(dims.map(n=>n.toFixed(2)).join(":"));
    let total=0;
    g.traverse(o=>{if(o instanceof Mesh){
      const p=o.geometry.getAttribute("position");
      assert.ok(p.array.every(Number.isFinite),f.nome);
      total+=(o.geometry.index?.count??p.count)/3;
    }});
    assert.ok(total>1000&&total<26000,`${f.nome}: ${total}`);
    descartarModelo(g);
  }
  assert.equal(silhuetas.size,11);
});
