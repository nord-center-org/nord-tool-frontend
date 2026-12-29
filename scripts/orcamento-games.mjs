#!/usr/bin/env node
// Orçamento de JS e CSS gzip por jogo, etapa 307 do plano NordGames.
//
// Lê dist/.vite/manifest.json (build com --manifest) e, para cada jogo carregado sob demanda em Games.tsx, soma o
// tamanho gzip dos scripts e estilos que o navegador baixa:
//   fria   = app + página Games + o jogo, com todas as importações estáticas (primeira visita, nada em cache);
//   quente = só o que o jogo acrescenta depois de a página Games já estar aberta.
// Um jogo pode ter mais de uma entrada (menu e partida, por exemplo); conta a união de todas, sem repetir arquivo,
// porque o fluxo menu → partida pode baixar as duas. Modelos, texturas, áudio e tempo de abrir não entram aqui:
// ficam para o teste em aparelho real da etapa 310.
// Compara com o orçamento de scripts/orcamento-games.json e escreve a tabela no stdout e, no CI, no resumo do job.
//
// Uso: node scripts/orcamento-games.mjs [dist] [--estrito]
//   --estrito  sai com 1 se algum jogo passar do orçamento (sem ele, só avisa).
import { existsSync, readFileSync, appendFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";

const PASTA_JOGOS = "src/react-app/components/games/jogos/";
const PAGINA = "src/react-app/pages/Games.tsx";

/** Chaves de dependência alcançáveis a partir de `chave` que não existem no manifesto. */
export function dependenciasAusentes(manifest, chave, vistos = new Set(), ausentes = new Set()) {
  if (vistos.has(chave)) return ausentes;
  vistos.add(chave);
  const no = manifest[chave];
  if (!no) { ausentes.add(chave); return ausentes; }
  for (const dep of no.imports ?? []) dependenciasAusentes(manifest, dep, vistos, ausentes);
  return ausentes;
}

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

/** Entradas dinâmicas de cada jogo, agrupadas pela pasta do jogo. */
function entradasPorJogo(manifest) {
  const jogos = new Map();
  for (const [chave, no] of Object.entries(manifest)) {
    if (!no.isDynamicEntry || !chave.startsWith(PASTA_JOGOS)) continue;
    const jogo = chave.slice(PASTA_JOGOS.length).split("/")[0];
    if (!jogos.has(jogo)) jogos.set(jogo, []);
    jogos.get(jogo).push(chave);
  }
  return jogos;
}

/**
 * Problemas que tornariam a medição falsa: sem entrada da app ou da página Games, nenhum jogo, ou arquivo do
 * manifesto que não existe no build. Lista vazia quer dizer que dá para confiar nos números.
 */
export function validar(manifest, gzip, esperados = []) {
  const erros = [];
  const app = entradaApp(manifest);
  if (!app) erros.push("o manifesto não tem a entrada da app");
  if (!manifest[PAGINA]) erros.push(`o manifesto não tem a página ${PAGINA}`);
  const jogos = entradasPorJogo(manifest);
  if (!jogos.size) erros.push("nenhum jogo carregado sob demanda foi encontrado");
  const todos = new Set([...(app ? fecho(manifest, app) : []), ...fecho(manifest, PAGINA)]);
  for (const chaves of jogos.values()) for (const c of chaves) for (const a of fecho(manifest, c)) todos.add(a);
  const faltando = [...todos].filter(a => gzip(a) == null);
  if (faltando.length) erros.push(`${faltando.length} arquivo(s) do manifesto não estão no build, como ${faltando.slice(0, 3).join(", ")}`);
  const raizes = [app, PAGINA, ...[...jogos.values()].flat()].filter(Boolean);
  const ausentes = new Set();
  for (const r of raizes) if (manifest[r]) for (const d of dependenciasAusentes(manifest, r)) ausentes.add(d);
  if (ausentes.size) erros.push(`${ausentes.size} dependência(s) citada(s) no manifesto não existem nele, como ${[...ausentes].slice(0, 3).join(", ")}`);
  const semMedida = esperados.filter(j => !jogos.has(j));
  if (semMedida.length) erros.push(`${semMedida.length} de ${esperados.length} jogo(s) sem entrada no manifesto: ${semMedida.join(", ")}`);
  return erros;
}

export function calcular(manifest, gzip, orcamento) {
  const somar = s => [...s].reduce((t, a) => t + (gzip(a) ?? 0), 0);
  const base = new Set([...fecho(manifest, entradaApp(manifest)), ...fecho(manifest, PAGINA)]);
  const linhas = [];
  for (const [jogo, chaves] of entradasPorJogo(manifest)) {
    const proprios = new Set();
    for (const c of chaves) for (const a of fecho(manifest, c)) if (!base.has(a)) proprios.add(a);
    const quente = somar(proprios);
    const fria = somar(base) + quente;
    const limite = { ...orcamento.padrao, ...(orcamento.jogos?.[jogo] ?? {}) };
    const componente = chaves.length === 1 ? path.basename(chaves[0]) : `${chaves.length} entradas`;
    linhas.push({ jogo, componente, entradas: chaves.length, friaKb: fria / 1024, quenteKb: quente / 1024,
      passou: fria / 1024 > limite.friaKb || quente / 1024 > limite.quenteKb, limite });
  }
  return linhas.sort((a, b) => b.friaKb - a.friaKb);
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
  // Cada pasta em components/games/jogos é um jogo que precisa aparecer medido.
  const raizJogos = new URL(`../${PASTA_JOGOS}`, import.meta.url);
  const esperados = existsSync(raizJogos) ? readdirSync(raizJogos, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort() : [];
  const erros = validar(manifest, gzip, esperados);
  const linhas = erros.length ? [] : calcular(manifest, gzip, orcamento);
  const acima = linhas.filter(l => l.passou);
  const base = maioresDaBase(manifest, gzip).map(b => `| ${b.arquivo} | ${b.kb.toFixed(0)} |`).join("\n");
  const corpo = erros.length
    ? `A medição não é confiável e não foi feita:\n\n${erros.map(e => `- ${e}`).join("\n")}\n`
    : `${orcamento.referencia}\n\n${tabela(linhas)}\n\n${acima.length ? `${acima.length} jogo(s) acima do orçamento.` : "Todos dentro do orçamento."}\n\n### O que mais pesa na base (app e página Games)\n\n| Arquivo | KB gzip |\n|---|---:|\n${base}\n`;
  const texto = `## Orçamento de JS e CSS gzip dos games (etapa 307)\n\nSó scripts e estilos. Modelos, texturas, áudio e tempo de abrir são medidos no aparelho real, na etapa 310.\n\n${corpo}`;
  console.log(texto);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto);
  if (erros.length) console.error(`orcamento-games: ${erros.join("; ")}`);
  if (estrito && (acima.length || erros.length)) process.exit(1);
}
