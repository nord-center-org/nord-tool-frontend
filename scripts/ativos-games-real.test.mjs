import assert from "node:assert/strict"; import test from "node:test";
import { mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync } from "node:fs";
import os from "node:os";import path from "node:path";
import { inventariarMidias } from "./ativos-games-real.mjs";
function fixture(t){
 const tmp=realpathSync(os.tmpdir()),r=mkdtempSync(path.join(tmp,"nord-e005-test-")),repo=path.join(r,"repo"),dist=path.join(r,"dist");
 t.after(()=>{if(path.dirname(r)===tmp&&path.basename(r).startsWith("nord-e005-test-"))rmSync(r,{recursive:true,force:true});});
 const write=(root,p,v)=>{const f=path.join(root,p);mkdirSync(path.dirname(f),{recursive:true});writeFileSync(f,v);};
 write(repo,"public/games-player/capas/kart.jpg","capa");write(repo,"src/react-app/components/games/jogos/kart/prova.webp","fonte");
 write(dist,"games-player/capas/kart.jpg","capa");write(dist,"assets/shared.woff2","fonte2");write(dist,"index.html","<html></html>");write(dist,"app.js","app");write(dist,"games.js","games");write(dist,"kart.js","kart");
 const manifest={"index.html":{file:"app.js",isEntry:true,assets:["assets/shared.woff2"]},"src/react-app/pages/Games.tsx":{file:"games.js"},"src/react-app/components/games/jogos/kart/Jogo.tsx":{file:"kart.js",isDynamicEntry:true}};
 return {repo,dist,manifest,ids:["kart"],write};
}
test("inventário real usa bytes do dist e separa fonte não empacotada",t=>{
 const f=fixture(t),r=inventariarMidias(f);assert.deepEqual(r.erros,[]);assert.deepEqual(r.midias.map(x=>[x.path,x.bytes]),[["public/games-player/capas/kart.jpg",4],["dist/assets/shared.woff2",6]]);assert.equal(r.fontes[0].bytes,5);assert.equal(r.midias[0].sha256.length,64);
});
test("inventário real detecta mídia nova no dist, arquivo ausente, inline e path fora",t=>{
 const f=fixture(t);f.write(f.dist,"games-player/kart/extra.hdr","hdr");f.write(f.dist,"kart.js",`const x="data:image/png;base64,AABB"`);f.manifest["index.html"].assets.push("../fora.png","assets/missing.png");
 const r=inventariarMidias(f);assert.ok(r.midias.some(x=>x.path.endsWith("extra.hdr")));assert.match(r.erros.join(),/inline/);assert.match(r.erros.join(),/path inválido/);assert.match(r.erros.join(),/missing.png/);
});

test("inventário real cobre scripts públicos e referências transitivas fora do player",t=>{
 const f=fixture(t);f.write(f.dist,"games-player/kart/player.js",`import "/shared/outro.js"; const u="/shared/cover.png";`);
 f.write(f.repo,"public/shared/outro.js",`const x="data:image/png;base64,AABB";const p="./texture.png";`);f.write(f.dist,"shared/outro.js",`const x="data:image/png;base64,AABB";const p="./texture.png";`);
 for(const n of ["cover.png","texture.png"]){f.write(f.repo,`public/shared/${n}`,"arte");f.write(f.dist,`shared/${n}`,"arte");}
 const r=inventariarMidias(f);assert.ok(r.midias.some(x=>x.path==="public/shared/cover.png"));assert.ok(r.midias.some(x=>x.path==="public/shared/texture.png"));assert.match(r.erros.join(),/inline.*shared\/outro.js/);
});
test("inventário real cobre caminho relativo nu e url CSS sem aspas",t=>{
 const f=fixture(t);f.write(f.dist,"games-player/kart/player.html",`<link href="/shared/style.css"><script src="/shared/menu.js"></script>`);
 for(const root of [f.repo+"/public",f.dist]){
   f.write(root,"shared/menu.js",`const p="texture.png"`);f.write(root,"shared/style.css",`main {background:url(./tile.hdr)} .bad {background:url(missing.webp)}`);
   f.write(root,"shared/texture.png","arte");f.write(root,"shared/tile.hdr","hdr");
 }
 const r=inventariarMidias(f);assert.ok(r.midias.some(x=>x.path==="public/shared/texture.png"));assert.ok(r.midias.some(x=>x.path==="public/shared/tile.hdr"));assert.match(r.erros.join(),/missing.webp/);
});
test("inventário real acompanha ícones do webmanifest e favicon implícito",t=>{
 const f=fixture(t);f.write(f.dist,"index.html",`<link rel="manifest" href="/manifest.webmanifest?v=8">`);
 for(const root of [f.repo+"/public",f.dist]){f.write(root,"manifest.webmanifest",`{"icons":[{"src":"/icones/app.png"}]}`);f.write(root,"icones/app.png","icone");f.write(root,"favicon.ico","fav");}
 const r=inventariarMidias(f);assert.ok(r.midias.some(x=>x.path==="public/icones/app.png"));assert.ok(r.midias.some(x=>x.path==="public/favicon.ico"));assert.deepEqual(r.erros,[]);
});