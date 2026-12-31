#!/usr/bin/env node
// Licenças das dependências (SPEC-40 E009, princípio 6: só licença compatível com produto comercial).
//
// Uso:
//   node scripts/licencas.mjs conferir          reprova se uma dependência de produção do package-lock.json (ou do
//                                               src-tauri, com --cargo) tem licença proibida, ou a revisar sem exceção
//   node scripts/licencas.mjs gerar <saida>     grava o JSON dos créditos (nome, versão, licença), lido pela tela Créditos
//   --cargo                                     inclui os crates do src-tauri (precisa do cargo instalado)
//
// Classes: permitida (MIT, Apache-2.0, BSD…), revisar (LGPL, MPL, fonte, sem licença declarada) e proibida (GPL, AGPL,
// SSPL). "A OR B" vale a melhor alternativa; "A AND B", a pior. Revisar só passa com exceção em licencas-excecoes.json,
// com o motivo; proibida não passa nunca: motor com GPL ou AGPL roda como programa separado (contrato da E011).
// Saída: 0 passa; 1 reprova; 2 uso errado.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const PERMITIDAS = new Set([
  "MIT", "MIT-0", "ISC", "0BSD", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "Zlib", "Unlicense", "CC0-1.0",
  "BSL-1.0", "Unicode-3.0", "Unicode-DFS-2016", "CC-BY-4.0", "Python-2.0", "PSF-2.0", "BlueOak-1.0.0", "WTFPL", "OFL-1.1",
]);
const PROIBIDAS = /^(A?GPL|SSPL|EUPL|OSL|CC-BY-NC|CC-BY-SA|CC-BY-ND)/i;
const ORDEM = { permitida: 0, revisar: 1, proibida: 2 };

/** Classe de uma expressão SPDX simples (com OR, AND e parênteses). */
export function classificar(expressao) {
  const texto = (expressao ?? "").trim();
  if (!texto) return "revisar";
  const semParenteses = texto.replace(/^\((.*)\)$/, "$1");
  if (semParenteses !== texto) return classificar(semParenteses);
  const ou = dividir(texto, "OR");
  if (ou.length > 1) return ou.map(classificar).reduce((a, b) => (ORDEM[a] <= ORDEM[b] ? a : b));
  const e = dividir(texto, "AND");
  if (e.length > 1) return e.map(classificar).reduce((a, b) => (ORDEM[a] >= ORDEM[b] ? a : b));
  const id = texto.replace(/\s+WITH\s+.*$/i, "").replace(/\+$/, "").trim();
  if (PERMITIDAS.has(id)) return "permitida";
  if (PROIBIDAS.test(id)) return "proibida";
  return "revisar";
}

/** Divide no operador só fora de parênteses. */
function dividir(texto, operador) {
  const partes = [];
  let nivel = 0, inicio = 0;
  const alvo = ` ${operador} `;
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === "(") nivel++;
    else if (texto[i] === ")") nivel--;
    else if (nivel === 0 && texto.startsWith(alvo, i)) { partes.push(texto.slice(inicio, i)); inicio = i + alvo.length; i += alvo.length - 1; }
  }
  partes.push(texto.slice(inicio));
  return partes.map(p => p.trim()).filter(Boolean);
}

/** Dependências de produção do package-lock (sem as de desenvolvimento). */
export function dependenciasNpm(lock) {
  return Object.entries(lock.packages ?? {})
    .filter(([caminho, p]) => caminho && !p.dev && !p.devOptional && !p.link)
    .map(([caminho, p]) => ({ origem: "npm", nome: caminho.replace(/^.*node_modules\//, ""), versao: p.version ?? "", licenca: normalizar(p.license) }));
}

/** Crates do src-tauri, pelo cargo metadata (só os que entram no exe). */
export function dependenciasCargo(metadata) {
  const raiz = metadata.resolve?.root;
  return (metadata.packages ?? [])
    .filter(p => p.id !== raiz)
    .map(p => ({ origem: "cargo", nome: p.name, versao: p.version, licenca: normalizar(p.license?.replace(/\//g, " OR ")) }));
}

function normalizar(licenca) {
  if (typeof licenca === "string") return licenca.trim();
  if (licenca && typeof licenca === "object" && typeof licenca.type === "string") return licenca.type;
  return "";
}

/** A exceção vale para o nome exato ou para um prefixo terminado em *. */
export function excecaoDe(excecoes, nome) {
  return excecoes.find(e => (e.pacote.endsWith("*") ? nome.startsWith(e.pacote.slice(0, -1)) : nome === e.pacote));
}

export function conferir(dependencias, excecoes) {
  const erros = [];
  for (const e of excecoes) {
    if (!e.pacote || !e.motivo || e.motivo.trim().length < 15) erros.push(`licencas-excecoes.json: exceção de ${JSON.stringify(e.pacote ?? null)} sem motivo.`);
  }
  for (const d of dependencias) {
    const classe = classificar(d.licenca);
    if (classe === "permitida") continue;
    const rotulo = `${d.origem} ${d.nome}@${d.versao} (${d.licenca || "sem licença declarada"})`;
    if (classe === "proibida") erros.push(`${rotulo}: licença proibida dentro do NordTool. Troque a dependência ou rode como motor separado (E011).`);
    else if (!excecaoDe(excecoes, d.nome)) erros.push(`${rotulo}: licença a revisar. Confira e registre em licencas-excecoes.json, com o motivo.`);
  }
  return erros;
}

function ler(caminho) {
  return JSON.parse(readFileSync(caminho, "utf8"));
}

function dependencias(comCargo) {
  const lista = dependenciasNpm(ler("package-lock.json"));
  if (comCargo && existsSync("src-tauri/Cargo.toml")) {
    const saida = execFileSync("cargo", ["metadata", "--format-version", "1", "--locked", "--manifest-path", "src-tauri/Cargo.toml"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    lista.push(...dependenciasCargo(JSON.parse(saida)));
  }
  return lista;
}

function principal(argumentos) {
  const comCargo = argumentos.includes("--cargo");
  const [comando, saida] = argumentos.filter(a => a !== "--cargo");
  if (comando === "conferir") {
    const excecoes = existsSync("licencas-excecoes.json") ? ler("licencas-excecoes.json").excecoes ?? [] : [];
    const erros = conferir(dependencias(comCargo), excecoes);
    for (const erro of erros) console.error(erro);
    console.log(erros.length ? `Licenças: ${erros.length} problema(s).` : "Licenças: todas as dependências de produção conferidas.");
    return erros.length ? 1 : 0;
  }
  if (comando === "gerar" && saida) {
    const lista = dependencias(comCargo)
      .map(({ origem, nome, versao, licenca }) => ({ origem, nome, versao, licenca: licenca || "sem licença declarada" }))
      .sort((a, b) => a.nome.localeCompare(b.nome) || a.origem.localeCompare(b.origem));
    const unicos = lista.filter((d, i) => i === 0 || d.nome !== lista[i - 1].nome || d.versao !== lista[i - 1].versao || d.origem !== lista[i - 1].origem);
    writeFileSync(saida, JSON.stringify({ geradoEm: new Date().toISOString().slice(0, 10), dependencias: unicos }) + "\n");
    console.log(`Créditos: ${unicos.length} dependências em ${saida}.`);
    return 0;
  }
  console.error("uso: node scripts/licencas.mjs conferir|gerar <saida> [--cargo]");
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(principal(process.argv.slice(2)));
