import { test } from "node:test";
import assert from "node:assert/strict";
import { prepararDiagnostico, type CategoriaDiagnostico } from "./diagnosticoOperacao.ts";
import type { ResumoJogo } from "./telemetriaGames.ts";
const exemplo: ResumoJogo = { jogo:"caos", versao:"1", tela:"celular", fpsMediana:45, fpsPior5:20, cargaMsMediana:2200, partidas:3, quedas:1 };
test("feedback canônico sem consentimento não expõe métricas",()=>{
  const p=prepararDiagnostico("caos","falha",exemplo,false);
  assert.deepEqual(p,{esquema:1,jogo:"caos",categoria:"falha",metricas:null});
  assert.equal(prepararDiagnostico("nome-usuario","falha",null,false),null);
  assert.equal(prepararDiagnostico("caos","identificador" as CategoriaDiagnostico,null,false),null);
});
test("resumo opt-in permite somente campos agregados mesmo com campos adicionais",()=>{
  const p=prepararDiagnostico("caos","desempenho",{...exemplo,conta:"QA123",url:"/privado",nome:"QA"} as ResumoJogo,true);
  assert.deepEqual(p?.metricas,{versao:"1",tela:"celular",fpsMediana:45,fpsPior5:20,cargaMsMediana:2200,partidas:3,quedas:1});
  assert.equal(JSON.stringify(p).includes("QA"),false);
});
test("outro jogo, contagem contraditória e formato inválido não vazam métricas",()=>{
  assert.equal(prepararDiagnostico("limiar","reconexao",exemplo,true)?.metricas,null);
  assert.equal(prepararDiagnostico("caos","falha",{...exemplo,quedas:4},true)?.metricas,null);
  assert.equal(prepararDiagnostico("caos","falha",{...exemplo,versao:"QA123"},true)?.metricas,null);
  assert.equal(prepararDiagnostico("caos","falha",{...exemplo,fpsPior5:60},true)?.metricas,null);
  assert.equal(prepararDiagnostico("caos","falha",{...exemplo,fpsMediana:NaN},true)?.metricas?.fpsMediana,null);
});
