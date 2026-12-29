#!/usr/bin/env node
// Orçamento de peso por jogo, etapa 307 do plano NordGames.
//
// Lê dist/.vite/manifest.json (build com --manifest) e, para cada jogo carregado sob demanda em Games.tsx, soma o
// tamanho gzip do que o navegador baixa:
//   fria   = app + página Games + o jogo, com todas as importações estáticas (primeira visita, nada em cache);
//   quente = só o que o jogo acrescenta depois de a página Games já estar aberta.
// Compara com o orçamento de scripts/orcamento-games.json e escreve a tabela no stdout e, no CI, no resumo do job.
//
// Uso: node scripts/orcamento-games.mjs [dist] [--estrito]
//   --estrito  sai com 1 se algum jogo passar do orçamento (sem ele, só avisa).
import { existsSync, readFileSync, appendFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";

const PASTA_JOGOS = "src/react-app/components/games/jogos/";
const PAGINA = "src/react-app/pages/Games.tsx";

/** Arquivos (js e css) que a entrada puxa, com as importações estáticas, sem as dinâmicas. */
export function fecho(manifest, chave, vistos = new Set()) {
  const no = manifest[chave];
  if (!no || vistos.has(chave)) return new Set();
  vistos.add(chave);
  const arquivos = new Set([no.file, ...(no.css ?? [])]);
  for (const dep of no.imports ?? []) for (const a of fecho(manifest, dep, vistos)) arquivos.add(a);
  return arquivos;
}

/** Entrada da app: a chave com isEntry que é o index.html (ou a primeira entrada). */
function entradaApp(manifest) {
  if (manifest["index.html"]?.isEntry) return "index.html";
  return Object.keys(manifest).find(k => manifest[k].isEntry);
}

export function calcular(manifest, gzip, orcamento) {
  const somar = s => [...s].reduce((t, a) => t + (gzip(a) ?? 0), 0);
  const base = new Set([...fecho(manifest, entradaApp(manifest)), ...fecho(manifest, PAGINA)]);
  const linhas = [];
  for (const [chave, no] of Object.entries(manifest)) {
    if (!no.isDynamicEntry || !chave.startsWith(PASTA_JOGOS)) continue;
    const jogo = chave.slice(PASTA_JOGOS.length).split("/")[0];
    const proprios = [...fecho(manifest, chave)].filter(a => !base.has(a));
    const quente = somar(proprios);
    const fria = somar(base) + quente;
    const limite = { ...orcamento.padrao, ...(orcamento.jogos?.[jogo] ?? {}) };
    linhas.push({ jogo, componente: path.basename(chave), friaKb: fria / 1024, quenteKb: quente / 1024,
      passou: fria / 1024 > limite.friaKb || quente / 1024 > limite.quenteKb, limite });
  }
  // Um jogo pode ter mais de uma entrada (tela e motor): fica a mais pesada.
  const pior = new Map();
  for (const l of linhas) if (!pior.has(l.jogo) || l.friaKb > pior.get(l.jogo).friaKb) pior.set(l.jogo, l);
  return [...pior.values()].sort((a, b) => b.friaKb - a.friaKb);
}

/** Os arquivos que mais pesam no que todo jogo baixa (app e página Games), para saber onde cortar. */
export function maioresDaBase(manifest, gzip, n = 8) {
  const base = new Set([...fecho(manifest, entradaApp(manifest)), ...fecho(manifest, PAGINA)]);
  return [...base].map(a => ({ arquivo: a, kb: (gzip(a) ?? 0) / 1024 })).sort((x, y) => y.kb - x.kb).slice(0, n);
}

export function tabela(linhas) {
  const kb = v => v.toFixed(0);
  return ["| Jogo | Componente | Fria (KB gzip) | Quente (KB gzip) | Orçamento fria/quente | Situação |", "|---|---|---:|---:|---:|---|",
    ...linhas.map(l => `| ${l.jogo} | ${l.componente} | ${kb(l.friaKb)} | ${kb(l.quenteKb)} | ${l.limite.friaKb}/${l.limite.quenteKb} | ${l.passou ? "acima" : "ok"} |`)].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("orcamento-games.mjs")) {
  const args = process.argv.slice(2);
  const dist = args.find(a => !a.startsWith("--")) ?? "dist";
  const estrito = args.includes("--estrito");
  const arqManifest = path.join(dist, ".vite", "manifest.json");
  if (!existsSync(arqManifest)) {
    console.error(`orcamento-games: ${arqManifest} não existe. Rode o build com --manifest.`);
    process.exit(2);
  }
  const manifest = JSON.parse(readFileSync(arqManifest, "utf8"));
  const orcamento = JSON.parse(readFileSync(new URL("./orcamento-games.json", import.meta.url), "utf8"));
  const cache = new Map();
  const gzip = a => {
    if (!cache.has(a)) { const f = path.join(dist, a); cache.set(a, existsSync(f) ? gzipSync(readFileSync(f), { level: 9 }).length : null); }
    return cache.get(a);
  };
  const linhas = calcular(manifest, gzip, orcamento);
  const acima = linhas.filter(l => l.passou);
  const base = maioresDaBase(manifest, gzip).map(b => `| ${b.arquivo} | ${b.kb.toFixed(0)} |`).join("\n");
  const texto = `## Peso dos games (etapa 307)\n\n${orcamento.referencia}\n\n${tabela(linhas)}\n\n${acima.length ? `${acima.length} jogo(s) acima do orçamento.` : "Todos dentro do orçamento."}\n\n### O que mais pesa na base (app e página Games)\n\n| Arquivo | KB gzip |\n|---|---:|\n${base}\n`;
  console.log(texto);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto);
  if (estrito && acima.length) process.exit(1);
}
