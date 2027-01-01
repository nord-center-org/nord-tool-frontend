import test from "node:test";
import assert from "node:assert/strict";
import {novaCopa,registrarPartida,resumoDaCopa} from "./copa.ts";
import {lerDetalheCopa,dataCopaLocal,lerRegistrosCopa} from "./historicoCopa.ts";
let copa=novaCopa(3,["Ana","Beto","Cris"]);
for(const p of [[1,2,2],[2,1,3],[1,2,3]])copa=registrarPartida(copa,p);
const resumo={...resumoDaCopa(copa,"mista"),jogos:["bombas","kart","cartas"]};
const registro={id:1,nrRodadas:3,nrColocacao:1,dhCriacao:"2026-12-30T22:10:00",txResultado:JSON.stringify(resumo)};
test("histórico deriva tabela a partir de partidas persistidas e preserva jogos da Copa",()=>{
  const d=lerDetalheCopa(registro);assert.ok(d);
  assert.equal(d.classificacao[0].nome,"Ana");assert.equal(d.classificacao[0].pontos,27);
  assert.deepEqual(d.jogos,resumo.jogos);assert.deepEqual(d.partidas,copa.partidas);
});
test("registros corrompidos ficam sem detalhes em vez de fabricar placar",()=>{
  for(const r of [{...registro,txResultado:"x"},{...registro,nrRodadas:5},{...registro,nrColocacao:0},{...registro,txResultado:JSON.stringify({...resumo,partidas:[[1,3,3],...copa.partidas.slice(1)]})},{...registro,txResultado:JSON.stringify({...resumo,classificacao:resumo.classificacao.map(l=>({...l,pontos:999}))})},{...registro,txResultado:JSON.stringify({...resumo,jogos:["kart"]})}])assert.equal(lerDetalheCopa(r),null);
});
test("exibição de horário local não inventa fuso",()=>{
  assert.equal(dataCopaLocal("2026-12-30T22:10:00"),"30/12/2026 às 22:10");assert.equal(dataCopaLocal("inválida"),"Data indisponível");
});
test("envelope inválido não vira histórico vazio; detalhe legado ainda pode ser exibido como indisponível",()=>{
  assert.deepEqual(lerRegistrosCopa([]),[]);
  assert.deepEqual(lerRegistrosCopa([{...registro,txResultado:"legado"}]),[{...registro,txResultado:"legado"}]);
  assert.equal(lerRegistrosCopa([registro,registro]),null);
  assert.equal(lerRegistrosCopa([null]),null);
  assert.equal(lerRegistrosCopa(null),null);
});

test("data registrada valida calendário, fração e horário, sem inferir fuso",()=>{
  assert.equal(dataCopaLocal("2024-02-29T03:09:08.123456"),"29/02/2024 às 03:09");
  for(const v of ["2025-02-29T03:09","2026-13-01T03:09","2026-04-31T00:00","2026-01-01T24:00","2026-01-01T23:60","2026-01-01T23:00:60","2026-01-01T23:00extra","2026-01-01T23:00Z"])assert.equal(dataCopaLocal(v),"Data indisponível");
});
