// Executar apenas depois de build com --manifest. --inventario é diagnóstico,
// nunca uma aprovação de origem. --verificar exige manifesto versionado na
// base REAL de Develop, e recusa se ausente (não inventa uma base vazia).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JOGOS } from "../src/react-app/utils/games/catalogo.ts";
import { inventariarMidias } from "./ativos-games-real.mjs";
import { validarManifestoMidias } from "./ativos-games.mjs";
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const ids=JOGOS.map(j=>j.id);
const MANIFESTO="qa/games-ativos/manifesto.json";
const args=process.argv.slice(2),modo=args[0],dist=path.resolve(repo,args[1]??"dist");
try {
 if(!["--inventario","--verificar"].includes(modo))throw new Error("Uso: node scripts/ativos-games-cli.mjs --inventario [dist] ou --verificar [dist] SHA_BASE");
 const manifest=JSON.parse(readFileSync(path.join(dist,".vite/manifest.json"),"utf8"));
 const r=inventariarMidias({repo,dist,ids,manifest});
 if(modo==="--inventario") {console.log(JSON.stringify({...r,diagnostico:true},null,2));if(r.erros.length)process.exitCode=1;}
 else {
  const sha=args[2];if(!/^[0-9a-f]{40}$/i.test(sha??""))throw new Error("SHA base completo obrigatório");
  const base=JSON.parse(execFileSync("git",["show",`${sha}:${MANIFESTO}`],{cwd:repo,encoding:"utf8"}));
  const atual=JSON.parse(readFileSync(path.join(repo,MANIFESTO),"utf8"));
  const v=validarManifestoMidias({midias:r.midias,registros:atual.registros,base:base.registros,ids});
  const erros=[...r.erros,...v.erros];
  if(atual.versao!==1||base.versao!==1)erros.push("versão de manifesto inválida");
  if(atual.diagnostico!==false)erros.push("manifesto de diagnóstico: não é autorização de mídia");console.log(JSON.stringify({...v,erros,fontesNaoDistribuidas:r.fontes},null,2));
  if(erros.length)process.exitCode=1;
 }
} catch(e){console.error(`Ativos Games: ${e.message}`);process.exitCode=1;}
