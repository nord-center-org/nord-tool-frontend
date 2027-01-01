import assert from "node:assert/strict";
import test from "node:test";
import { consumidoresDoBuild, eMidia } from "./ativos-games-build.mjs";
const p = "src/react-app/components/games/jogos/", g = "src/react-app/pages/Games.tsx", a = p+"kart/Menu.tsx", b = p+"runGun/Jogo.tsx";
const manifest = () => ({
  "index.html": {isEntry:true,file:"app.js",assets:["assets/fonte.woff2"],dynamicImports:["marketing"]},
  [g]:{file:"games.js",imports:["shared"],dynamicImports:[a,b,"menuComum"]}, menuComum:{file:"menu.js",assets:["assets/menu.hdr"]}, shared:{file:"shared.js",assets:["assets/common.webp"]},
  [a]:{isDynamicEntry:true,file:"kart.js",imports:["shared","index.html"],assets:["assets/track.glb.gz"],dynamicImports:["extras"]},
  extras:{file:"extra.js",assets:["assets/fire.ogg"],dynamicImports:["extras"]},
  [b]:{isDynamicEntry:true,file:"run.js",assets:["assets/run.png"]},
  marketing:{file:"marketing.js",assets:["assets/marketing.jpg"]},
});
test("build: atribui mídias comuns e opcionais sem incluir rota alheia",()=> {
  const r=consumidoresDoBuild(manifest(),["kart","run"]);assert.deepEqual(r.erros,[]);
  assert.deepEqual(r.arquivos,[{path:"assets/common.webp",consumidores:["kart","run"]},{path:"assets/fire.ogg",consumidores:["kart"]},{path:"assets/fonte.woff2",consumidores:["kart","run"]},{path:"assets/menu.hdr",consumidores:["kart","run"]},{path:"assets/run.png",consumidores:["run"]},{path:"assets/track.glb.gz",consumidores:["kart"]}]);
});
test("build: recusa entradas ou dependências ausentes/IDs não associados",()=>{
  const m=manifest();delete m[b];m[a].imports.push("missing");m[p+"inexistente/G.tsx"]={isDynamicEntry:true,file:"x.js"};
  const r=consumidoresDoBuild(m,["kart","run"]);assert.match(r.erros.join(),/ausente: missing/);assert.match(r.erros.join(),/sem entrada dinâmica: run/);assert.match(r.erros.join(),/ID conhecido/);
});
test("build: formatos comprimidos não escapam do orçamento",()=>{for(const x of ["a.glb.gz","a.woff2","a.ktx2","a.flac","a.webp.br","a.hdr","a.exr","a.tga","a.tiff","a.mid","a.midi"])assert.equal(eMidia(x),true);for(const x of ["entry.js","engine.wasm","script.ts"])assert.equal(eMidia(x),false);});
