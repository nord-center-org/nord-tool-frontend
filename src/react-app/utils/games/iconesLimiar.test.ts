import assert from "node:assert/strict";
import { test } from "node:test";
import { CARTAS_LIMIAR } from "./cartasLimiar.ts";
import { iconeCartaLimiar } from "./iconesLimiar.ts";

test("cada aumento do Wilddraw tem um glifo desenhado, inconfundível inclusive sem cor",()=>{
  const fallback=iconeCartaLimiar("sem-carta");
  const traços=new Set<string>();
  for(const carta of CARTAS_LIMIAR){
    const icone=iconeCartaLimiar(carta.id);
    assert.notEqual(icone,fallback,carta.id);
    assert.ok(/^#[\da-f]{6}$/i.test(icone.cor),carta.id);
    assert.ok(icone.paths.length>0,carta.id);
    for(const caminho of icone.paths)assert.match(caminho,/^[Mm][\d .,+-]+[\d .,+MmLlHhVvCcSsQqTtAaZz-]*$/,carta.id);
    traços.add(icone.paths.join(" "));
  }
  assert.equal(traços.size,CARTAS_LIMIAR.length);
});

test("ids desconhecidos e propriedades de protótipo compartilham o mesmo fallback seguro",()=>{
  const icone=iconeCartaLimiar("");
  for(const id of ["__proto__","constructor","toString","inventado"]){
    assert.equal(iconeCartaLimiar(id),icone);
  }
  assert.ok(Object.isFrozen(icone));
  assert.ok(Object.isFrozen(icone.paths));
});
