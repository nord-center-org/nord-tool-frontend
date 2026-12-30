import {test} from "node:test";
import assert from "node:assert/strict";
import {validarConfig,CONFIG_PADRAO,salvarConfig,aoMudarConfig} from "./configControles.ts";
test("opacidade é ajustável e configurável sem quebrar configurações antigas",()=>{
  assert.equal(validarConfig(null).opacidade,55);
  assert.equal(validarConfig({opacidade:10}).opacidade,20);
  assert.equal(validarConfig({opacidade:130}).opacidade,100);
  assert.equal(validarConfig({opacidade:NaN}).opacidade,55);
  let recebida=0;
  const limpar=aoMudarConfig(c=>{recebida=c.opacidade});
  salvarConfig({...CONFIG_PADRAO,opacidade:35});
  limpar();assert.equal(recebida,35);
});
