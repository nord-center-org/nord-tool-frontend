import test from "node:test";import assert from "node:assert/strict";
import { consumidoresPublicos, referenciasPublicas, midiasInline } from "./ativos-games-publico.mjs";
const ids=["kart","limiar","run"];
test("público: todos arquivos do player entram, inclusive não referenciados",()=>{
  const paths=["games-player/capas/kart.jpg","games-player/capas/1945-esquadrao.svg","games-player/wilddraw/kit.glb.gz","games-player/nord-edition.jpg","games-player/snes/runtime/engine.wasm","assets/team/alheio.webp"];
  const r=consumidoresPublicos({paths,referencias:[],ids});assert.deepEqual(r.erros,[]);
  assert.deepEqual(r.arquivos.map(x=>[x.path,x.consumidores]),[["public/games-player/capas/1945-esquadrao.svg",["run"]],["public/games-player/capas/kart.jpg",["kart"]],["public/games-player/nord-edition.jpg",ids.slice().sort()],["public/games-player/wilddraw/kit.glb.gz",["limiar"]]]);
});
test("público: mídia compartilhada fora da raiz, referência ausente e ROM falham/entram",()=>{
  const paths=["icones/icone-32.png","games-player/snes/rom.sfc", "games-player/snes/rom.sfc.gz", "games-player/ps2/jogo.iso.br","games-player/capas/naoexiste.jpg"];
  const referencias=referenciasPublicas(`<img src="/icones/icone-32.png?v=8"><img src="/games-player/missing.webp">`,paths,["run"]);
  const r=consumidoresPublicos({paths,referencias,ids});assert.deepEqual(r.arquivos,[{path:"public/icones/icone-32.png",consumidores:["run"]}]);assert.match(r.erros.join(),/ausente/);assert.match(r.erros.join(),/ROM/);assert.match(r.erros.join(),/rom\.sfc\.gz/);assert.match(r.erros.join(),/jogo\.iso\.br/);assert.match(r.erros.join(),/sem ID/);
});
test("público: consumidor compartilhado soma todos usos, sem duplicação",()=>{
  const path="texturas/grid.png";const r=consumidoresPublicos({paths:[path],referencias:[{path,consumidores:["kart"]},{path,consumidores:["kart","limiar"]}],ids});assert.deepEqual(r.arquivos,[{path:`public/${path}`,consumidores:["kart","limiar"]}]);
});

test("público: mídia inline embutida é detectada, prefixo procedural vazio não",()=>{
  const r=midiasInline(`url("data:image/png;base64,AAAA") 'data:font/woff2;base64,AAA=' 'data:image/png;base64,'`);
  assert.equal(r.length,2);assert.equal(r[0].mime,"data:image/png;base64");assert.ok(r[0].bytes>4);
});
test("público: template que codifica SVG em runtime não é arquivo inline",()=>{
  assert.equal(midiasInline('`data:image/svg+xml;charset=utf-8,${e}`').length,0);
  assert.equal(midiasInline('`data:image/svg+xml,%3Csvg${e}`').length,1);
});
test("público: capa Wilddraw portal conserva ID limiar; alias não generaliza",()=>{
 const r=consumidoresPublicos({paths:["games-player/capas/wilddraw-portal.jpg","games-player/capas/wilddraw-outro.jpg"],referencias:[],ids});assert.deepEqual(r.arquivos,[{path:"public/games-player/capas/wilddraw-portal.jpg",consumidores:["limiar"]}]);assert.match(r.erros.join(),/wilddraw-outro.*sem ID/);
});
