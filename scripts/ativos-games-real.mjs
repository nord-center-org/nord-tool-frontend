import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { consumidoresDoBuild, eMidia } from "./ativos-games-build.mjs";
import { consumidoresPublicos, referenciasPublicas, midiasInline, eTextoPublico, consumidorPastaPublica, caminhosPublicosEmTexto } from "./ativos-games-publico.mjs";
const norm = p=>p.split(path.sep).join("/");
const dentro = (raiz,p)=>{const rel=path.relative(raiz,p);return rel!==""&&!rel.startsWith(`..${path.sep}`)&&rel!==".."&&!path.isAbsolute(rel);};
function lerSeguro(raiz,rel) {
  if (typeof rel!=="string" || rel.split("/").some(x=>!x||x===".."||x===".") || /[\\:\x00-\x1f]/.test(rel)) throw new Error(`path inválido: ${rel}`);
  const p=path.resolve(raiz,rel), r=realpathSync(raiz);
  if (!dentro(r,realpathSync(p)) || !lstatSync(p).isFile()) throw new Error(`arquivo inválido ou fora da raiz: ${rel}`);
  return readFileSync(p);
}
function listar(raiz,erros) {
  if(!existsSync(raiz)) return [];
  const itens=readdirSync(raiz,{recursive:true,withFileTypes:true});
  for(const d of itens)if(d.isSymbolicLink())erros.push(`symlink não elegível: ${norm(path.relative(raiz,path.join(d.parentPath,d.name)))}`);
  return itens.filter(d=>d.isFile()).map(d=>norm(path.relative(raiz,path.join(d.parentPath,d.name))));
}
const medir = (path,conteudo,consumidores)=>({path,bytes:conteudo.length,sha256:createHash("sha256").update(conteudo).digest("hex"),consumidores});
export function inventariarMidias({ repo, dist, ids, manifest }) {
  const erros=[],midias=[];
  if (!existsSync(path.join(repo,"public")) || !existsSync(dist)) return {erros:["raiz public ou dist ausente"],midias,fontes:[]};
  const build=consumidoresDoBuild(manifest,ids);erros.push(...build.erros);
  const publicos=listar(path.join(repo,"public"),erros);
  const distPlayer=listar(path.join(dist,"games-player"),erros).map(p=>`games-player/${p}`);
  const paths=[...new Set([...publicos,...distPlayer])];
  const refs=[], textos=new Map(), fila=[];
  const enfileirar=(p,consumidores)=>{
    if(!textos.has(p))textos.set(p,new Set());
    const vistos=textos.get(p), novos=consumidores.filter(id=>!vistos.has(id));
    if(novos.length){for(const id of novos)vistos.add(id);fila.push({path:p,consumidores:novos});}
  };
  for(const t of build.textos)enfileirar(t.path,t.consumidores);
  enfileirar("index.html",ids);
  // Todo script/CSS/HTML público do player é distribuído, mesmo quando não
  // consta no manifesto Vite (SNES e PS2 inclusive).
  for(const p of distPlayer.filter(eTextoPublico))enfileirar(p,consumidorPastaPublica(p,ids));
  while(fila.length){
    const t=fila.shift();
    try {
      const texto=lerSeguro(dist,t.path).toString("utf8");
      refs.push(...referenciasPublicas(texto,paths,t.consumidores));
      const origem=paths.includes(t.path)?t.path:null;
      for(const p of caminhosPublicosEmTexto(texto,paths,origem)){
        if(eMidia(p))refs.push({path:p,consumidores:t.consumidores});
        else if(eTextoPublico(p))enfileirar(p,t.consumidores);
      }
      for(const inline of midiasInline(texto)) erros.push(`mídia inline não registrada: ${t.path}, ${inline.mime}, ${inline.bytes} bytes`);
    } catch(e){erros.push(`${t.path}: ${e.message}`);}
  }
  const pub=consumidoresPublicos({paths,referencias:refs,ids});erros.push(...pub.erros);
  for(const a of pub.arquivos) {
    try { midias.push(medir(a.path,lerSeguro(dist,a.path.slice("public/".length)),a.consumidores)); }
    catch(e){erros.push(`${a.path}: ${e.message}`);}
  }
  for(const a of build.arquivos){
    try {midias.push(medir(`dist/${a.path}`,lerSeguro(dist,a.path),a.consumidores));}
    catch(e){erros.push(`${a.path}: ${e.message}`);}
  }
  // Fontes não distribuídas ficam no inventário separado; não fingir que são
  // bytes de download. O teste de catálogo vigente ainda as recusa por padrão.
  const roots=["src/react-app/components/games","src/react-app/utils/games"];
  const fontes=roots.flatMap(r=>listar(path.join(repo,r),erros).filter(eMidia).map(p=>`${r}/${p}`)).map(p=>{
    try {return medir(p,lerSeguro(repo,p),[]);}catch(e){erros.push(`${p}: ${e.message}`);return null;}
  }).filter(Boolean);
  return { erros:[...new Set(erros)],midias,fontes };
}
