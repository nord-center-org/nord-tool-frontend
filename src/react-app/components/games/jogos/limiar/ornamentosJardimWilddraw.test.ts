import assert from "node:assert/strict";
import test from "node:test";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { calcadaDasPontesJardim, desgasteDeTrilhaJardim, lajesGastasJardim } from "./ornamentosJardimWilddraw.ts";

test("Jardim: as lajes variam conforme a semente, sem mudar a planta", () => {
  const mapas = [11, 29, 87].map(semente => criarCampoPartidaWilddraw(semente, false, "jardim"));
  assert.equal(new Set(mapas.map(c => c.tipo)).size, 3);
  const lajes = mapas.map(c => lajesGastasJardim(c));
  for (const [i, c] of mapas.entries()) {
    assert.deepEqual(lajes[i], lajesGastasJardim(c));
    assert.ok(lajes[i].length >= 85 && lajes[i].length <= 320);
    assert.ok(lajes[i].every(s => c.classe(s.x, s.y) === "trilha"));
    assert.ok(lajes[i].every(s => desgasteDeTrilhaJardim(c, s.x, s.y) >= .38));
  }
  assert.equal(new Set(lajes.map(s => JSON.stringify(s))).size, 3);
});

test("Jardim: cada laje assenta pelo ponto mais baixo, fora de água e colisões", () => {
  for (const semente of [11, 29, 87, 190, 391, 999]) {
    for (const sentinela of [false, true]) {
      const campo=criarCampoPartidaWilddraw(semente,sentinela,"jardim");
      if(sentinela)assert.equal(campo.aberto,true);
      for(const p of lajesGastasJardim(campo)){
        const cos=Math.cos(p.g),sin=Math.sin(p.g);
        const apoios=[[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
          const dx=a*p.a/2,dy=b*p.b/2;
          return campo.solo(p.x+dx*cos+dy*sin,p.y-dx*sin+dy*cos);
        });
        assert.ok(apoios.every(z=>z!==undefined));
        assert.ok(p.h-p.c*.49 < Math.min(...apoios as number[]));
        assert.ok(p.h+p.c*.49 > Math.min(...apoios as number[]));
      }
    }
  }
});

test("Jardim: cada travessia recebe pedras e a Sentinela continua sem pontes", () => {
  for (const semente of [29, 87, 190, 391]) {
    const campo=criarCampoPartidaWilddraw(semente,false,"jardim");
    const calcada=calcadaDasPontesJardim(campo);
    for(const t of campo.pontes)
      assert.ok(calcada.filter(p=>Math.abs((campo.horizontal?p.x:p.y)-t)<1.6).length>=20);
    for(const p of calcada)assert.notEqual(campo.solo(p.x,p.y),undefined);
  }
  assert.deepEqual(calcadaDasPontesJardim(criarCampoPartidaWilddraw(29,true,"jardim")),[]);
});
