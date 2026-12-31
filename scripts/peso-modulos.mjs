#!/usr/bin/env node
// Peso de cada módulo do NordTool em todo PR (SPEC-40 E004).
//
// Lê dist/.vite/manifest.json (build com --manifest) e mede, em JS e CSS gzip:
//   base    = o que a casca da app baixa antes de qualquer tela (index.html com as importações estáticas);
//   módulo  = cada página carregada sob demanda (src/react-app/pages/*), só o que ela acrescenta à base.
// Compara com scripts/orcamento-modulos.json (limite da base e limite padrão por módulo, com exceções nomeadas) e
// escreve a tabela no stdout e, no CI, no resumo do job, do mais pesado para o mais leve. O consumo do exe parado
// (memória, CPU e tempo de abrir) é medido no job do Windows (E012), não aqui.
//
// Uso: node scripts/peso-modulos.mjs [dist] [--estrito] [--json <saida>]
//   --estrito  sai com 1 se a base ou algum módulo passar do orçamento (sem ele, só avisa).
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";

const PASTA_PAGINAS = "src/react-app/pages/";

/** Arquivos (js e css) que a entrada puxa, com as importações estáticas, sem as dinâmicas. */
export function fecho(manifest, chave, vistos = new Set()) {
  const no = manifest[chave];
  if (!no || vistos.has(chave)) return new Set();
  vistos.add(chave);
  const arquivos = new Set([no.file, ...(no.css ?? [])]);
  for (const dep of no.imports ?? []) for (const a of fecho(manifest, dep, vistos)) arquivos.add(a);
  return arquivos;
}

/** Nome do módulo pela página: src/react-app/pages/Controle_de_chaves.tsx → Controle_de_chaves. */
export function nomeModulo(chave) {
  return chave.slice(PASTA_PAGINAS.length).replace(/\.(t|j)sx?$/, "");
}

/** Base e módulos, em bytes gzip, a partir do manifesto e de uma função que dá o tamanho gzip de um arquivo. */
export function medir(manifest, tamanho) {
  const somar = arquivos => [...arquivos].reduce((t, a) => t + tamanho(a), 0);
  const base = fecho(manifest, "index.html");
  const modulos = Object.entries(manifest)
    .filter(([chave, no]) => no.isDynamicEntry && chave.startsWith(PASTA_PAGINAS) && !chave.slice(PASTA_PAGINAS.length).includes("/"))
    .map(([chave]) => ({ nome: nomeModulo(chave), bytes: somar([...fecho(manifest, chave)].filter(a => !base.has(a))) }))
    .sort((a, b) => b.bytes - a.bytes || a.nome.localeCompare(b.nome));
  return { base: somar(base), modulos };
}

/** Itens acima do orçamento: a base e cada módulo, com o limite próprio ou o padrão, em kB. */
export function conferir({ base, modulos }, orcamento) {
  const acima = [];
  const kb = b => b / 1024;
  if (kb(base) > orcamento.baseKb) acima.push({ nome: "base", kb: kb(base), limite: orcamento.baseKb });
  for (const m of modulos) {
    const limite = orcamento.excecoes?.[m.nome]?.kb ?? orcamento.moduloKb;
    if (kb(m.bytes) > limite) acima.push({ nome: m.nome, kb: kb(m.bytes), limite });
  }
  return acima;
}

function tabela({ base, modulos }, orcamento, acima) {
  const f = b => `${(b / 1024).toFixed(1)} kB`;
  const marca = nome => (acima.some(a => a.nome === nome) ? "⚠️ acima" : "ok");
  const linhas = [
    "### Peso dos módulos (JS e CSS gzip, SPEC-40 E004)", "",
    `Base da app: **${f(base)}** (limite ${orcamento.baseKb} kB) ${marca("base")}`, "",
    "| Módulo | Acrescenta à base | Limite | |", "| --- | ---: | ---: | --- |",
    ...modulos.map(m => `| ${m.nome} | ${f(m.bytes)} | ${orcamento.excecoes?.[m.nome]?.kb ?? orcamento.moduloKb} kB | ${marca(m.nome)} |`),
  ];
  return linhas.join("\n") + "\n";
}

function principal(argumentos) {
  const estrito = argumentos.includes("--estrito");
  const iJson = argumentos.indexOf("--json");
  const saidaJson = iJson >= 0 ? argumentos[iJson + 1] : null;
  const dist = argumentos.find((a, i) => !a.startsWith("--") && (iJson < 0 || i !== iJson + 1)) ?? "dist";
  const caminho = path.join(dist, ".vite", "manifest.json");
  if (!existsSync(caminho)) {
    console.error(`peso-modulos: ${caminho} não existe; rode o build com --manifest.`);
    return 2;
  }
  const manifest = JSON.parse(readFileSync(caminho, "utf8"));
  const orcamento = JSON.parse(readFileSync(new URL("./orcamento-modulos.json", import.meta.url), "utf8"));
  const cache = new Map();
  const tamanho = arquivo => {
    if (!cache.has(arquivo)) cache.set(arquivo, gzipSync(readFileSync(path.join(dist, arquivo))).length);
    return cache.get(arquivo);
  };
  const medida = medir(manifest, tamanho);
  const acima = conferir(medida, orcamento);
  const texto = tabela(medida, orcamento, acima);
  process.stdout.write(texto);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto);
  if (saidaJson) writeFileSync(saidaJson, JSON.stringify(medida) + "\n");
  for (const a of acima) console.log(`${estrito ? "::error" : "::warning"}::${a.nome}: ${a.kb.toFixed(1)} kB, acima do limite de ${a.limite} kB`);
  return estrito && acima.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(principal(process.argv.slice(2)));
