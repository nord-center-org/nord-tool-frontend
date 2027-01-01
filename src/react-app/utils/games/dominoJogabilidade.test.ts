import test from "node:test";
import assert from "node:assert/strict";
import { criarEstadoDomino, aplicarAcaoDomino, escolherJogadaBotDomino, podeEncaixarDomino, proximaRodadaDomino, type EstadoDomino } from "./domino.ts";

test("bot filtra a mão antes de escolher a maior peça: três travamentos E259",()=>{
  for (const [jogadores, semente, esperado] of [[2,1,"1-6"],[4,5,"3-6"],[8,6,"2-6"]] as const) {
    let e=criarEstadoDomino({jogadores,semente});
    assert.equal(e.inicial,0);
    const abrir=escolherJogadaBotDomino(e,0)!;e=aplicarAcaoDomino(e,abrir);assert.equal(e.proximo,1);
    let acao=escolherJogadaBotDomino(e,1);
    // A seed 1 reproduz o bloqueio após comprar do monte até obter peça legal.
    for(let i=0;acao?.tipo==="comprar"&&i<28;i++){e=aplicarAcaoDomino(e,acao);acao=escolherJogadaBotDomino(e,1);}
    assert.equal(acao?.tipo,"jogar");
    if(acao?.tipo!=="jogar")throw Error("encaixe ausente");
    assert.equal(e.maos[1][acao.indice].id,esperado);
    assert.ok(podeEncaixarDomino(e,1,acao.indice,acao.ponta));
    assert.notEqual(aplicarAcaoDomino(e,acao),e);
  }
});
test("a primeira peça e a ponta são validadas igualmente para interface e motor",()=>{
  const e=criarEstadoDomino({semente:1,jogadores:2}),j=e.inicial;
  const a=escolherJogadaBotDomino(e,j);
  assert.equal(a?.tipo,"jogar");
  if(a?.tipo!=="jogar")throw Error("sem abertura");
  assert.ok(podeEncaixarDomino(e,j,a.indice,"esquerda"));
  assert.equal(podeEncaixarDomino(e,j,a.indice,"invalida" as "direita"),false);
  assert.equal(aplicarAcaoDomino(e,{...a,ponta:"invalida" as "direita"}),e);
  assert.equal(podeEncaixarDomino(e,(j+1)%2,a.indice,"esquerda"),false);
  assert.equal(podeEncaixarDomino(e,j,-1,"esquerda"),false);
  for(let i=0;i<e.maos[j].length;i++)assert.equal(podeEncaixarDomino(e,j,i,"esquerda"),i===a.indice);
});
test("a heurística chega ao alvo mantendo 28 peças e sem estagnar",()=>{
  for(const jogadores of [2,4,6,8] as const)for(let seed=1;seed<=12;seed++){
    let e:EstadoDomino=criarEstadoDomino({jogadores,semente:seed}),s=seed;
    for(let i=0;i<3000&&!e.partidaFechada;i++){
      if(e.rodadaFechada){s=(Math.imul(s,1664525)+1013904223)>>>0;e=proximaRodadaDomino(e,s);continue;}
      const a=escolherJogadaBotDomino(e,e.proximo);assert.ok(a);
      const r=aplicarAcaoDomino(e,a);assert.notEqual(r,e);e=r;
      const ps=[...e.maos.flat(),...e.monte,...e.mesa];assert.equal(ps.length,28);assert.equal(new Set(ps.map(p=>p.id)).size,28);
    }
    assert.ok(e.partidaFechada&&Math.max(...e.placar)>=50);
  }
});
