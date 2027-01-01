import test from "node:test";
import assert from "node:assert/strict";
import { novaPartidaCozinha } from "../../../../utils/games/cozinha.ts";
import { CLIMAS_COZINHA, fontesClimaCozinha, limitesClimaCozinha, particulasClimaCozinha, pixelsFundoCozinha, LADO_FUNDO_COZINHA } from "./climaCozinha.ts";
test("três luzes e atmosferas próprias das cozinhas existentes",()=>{
  assert.deepEqual(Object.keys(CLIMAS_COZINHA),["bistro","food","navio"]);
  assert.equal(new Set(Object.values(CLIMAS_COZINHA).map(c=>c.nome)).size,3);
  assert.equal(new Set(Object.values(CLIMAS_COZINHA).map(c=>c.chave)).size,3);
  for(const c of Object.values(CLIMAS_COZINHA))assert.ok(c.hemisferio>0&&c.exposicao>=1&&c.exposicao<=1.2);
});
test("efeitos só aparecem em fogo, cocção real ou panela queimada",()=>{
  const e=novaPartidaCozinha({modo:"duelo",tema:"bistro",semente:93,jogadores:Array.from({length:8},()=>({bot:"dificil"}))});
  assert.equal(fontesClimaCozinha(e).length,0);
  const [a,b,c]=e.celulas.filter(x=>x.tipo==="fogao");
  a.fogo=75;b.item={k:"panela",tomates:3,carne:false,coz:.6,queimado:false};c.item={k:"frigideira",tomates:0,carne:true,coz:1.6,queimado:true};
  const fontes=fontesClimaCozinha(e);
  assert.deepEqual(fontes.map(f=>f.tipo),["fogo","fumaca","vapor"]);
  assert.ok(fontes.every(f=>Number.isFinite(f.x+f.z)&&f.intensidade<=1));
  const antes=JSON.stringify(e);
  particulasClimaCozinha(fontes,"alta",1,false);
  assert.equal(JSON.stringify(e),antes);
});
test("limites por qualidade, prioridade de perigo, posições determinísticas e redução de movimento",()=>{
  const e=novaPartidaCozinha({modo:"duelo",tema:"navio",semente:93,jogadores:Array.from({length:8},()=>({bot:"dificil"}))});
  e.celulas.forEach(c=>{c.fogo=100;});
  const f=fontesClimaCozinha(e),a=["baixa","media","alta","ultra"] as const;
  for(const nivel of a){
    const cap=limitesClimaCozinha(nivel),p=particulasClimaCozinha(f,nivel,10,false);
    assert.equal(p.length,cap.particulas);assert.ok(p.every(x=>x.opacidade<=.49&&x.y>=1.2&&x.y<=2.04));
    assert.deepEqual(p,particulasClimaCozinha(f,nivel,10,false));
    assert.deepEqual(particulasClimaCozinha(f,nivel,1,true),particulasClimaCozinha(f,nivel,9,true));
  }
  assert.deepEqual(a.map(n=>limitesClimaCozinha(n).luzes),[0,1,2,3]);
});

test("fundo procedural sRGB opaco, centro mais claro e cantos preservados",()=>{
  const p=pixelsFundoCozinha("#101010","#606060"),lado=LADO_FUNDO_COZINHA;
  assert.equal(p.length,lado*lado*4);assert.deepEqual([...p.slice(0,4)],[16,16,16,255]);
  assert.ok(p[(32*lado+32)*4]>80);
  assert.deepEqual(p,pixelsFundoCozinha("#101010","#606060"));
});
