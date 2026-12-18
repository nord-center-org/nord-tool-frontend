#!/usr/bin/env node
// Gate de vulnerabilidades do frontend (SPEC-03 E10).
//
// Uso:
//   node scripts/vulnerabilidades.mjs audit <saida.json>   reprova se o `npm audit --omit=dev --json` achou
//                                                          aviso high ou critical sem exceção válida
//   node scripts/vulnerabilidades.mjs excecoes             reprova se uma exceção de vulnerabilidades-excecoes.json
//                                                          ou .trivyignore não tem justificativa, não tem validade,
//                                                          venceu ou passa de 30 dias
//
// Regras (SPEC-03 P3): toda exceção tem o identificador (GHSA ou CVE), a justificativa e a data de validade, que fica
// a no máximo 30 dias de hoje; renovar é mudar a data com nova justificativa, uma vez só (revisão do PR).
// Os arquivos são lidos da pasta atual. Variável HOJE=AAAA-MM-DD troca a data de hoje (testes).
// Saída: 0 passa; 1 reprova; 2 uso errado.
import { existsSync, readFileSync } from "node:fs";

const PRAZO_MAXIMO = 30;
const BLOQUEIA = new Set(["high", "critical"]);
const IDENTIFICADOR = /^(CVE-\d{4}-\d{4,}|GHSA(-[23456789cfghjmpqrvwx]{4}){3})$/;
const ARQUIVO_AUDIT = "vulnerabilidades-excecoes.json";
const ARQUIVO_TRIVY = ".trivyignore";
const DIA = 24 * 60 * 60 * 1000;

function hoje() {
  const texto = process.env.HOJE || new Date().toISOString().slice(0, 10);
  return Date.parse(`${texto}T00:00:00Z`);
}

function conferirIdent(origem, ident, erros) {
  if (!IDENTIFICADOR.test(ident ?? "")) {
    erros.push(`${origem}: identificador inválido (${JSON.stringify(ident ?? null)}); use GHSA-xxxx-xxxx-xxxx ou CVE-AAAA-NNNN.`);
  }
}

function conferirData(origem, ident, data, erros) {
  if (!data) return erros.push(`${origem}: ${ident} sem data de validade.`);
  const quando = /^\d{4}-\d{2}-\d{2}$/.test(data) ? Date.parse(`${data}T00:00:00Z`) : NaN;
  if (Number.isNaN(quando)) return erros.push(`${origem}: ${ident} com data inválida (${data}).`);
  if (quando < hoje()) {
    erros.push(`${origem}: a exceção de ${ident} venceu em ${data}. Corrija a dependência ou renove com nova justificativa.`);
  } else if ((quando - hoje()) / DIA > PRAZO_MAXIMO) {
    erros.push(`${origem}: ${ident} vale até ${data}, mais de ${PRAZO_MAXIMO} dias a partir de hoje.`);
  }
}

/** Confere vulnerabilidades-excecoes.json e devolve os identificadores das exceções válidas. */
function lerExcecoesAudit(erros) {
  if (!existsSync(ARQUIVO_AUDIT)) return [];
  let dados;
  try {
    dados = JSON.parse(readFileSync(ARQUIVO_AUDIT, "utf8"));
  } catch (erro) {
    erros.push(`${ARQUIVO_AUDIT}: JSON inválido (${erro.message}).`);
    return [];
  }
  const lista = Array.isArray(dados?.excecoes) ? dados.excecoes : null;
  if (!lista) {
    erros.push(`${ARQUIVO_AUDIT}: falta a lista "excecoes".`);
    return [];
  }
  const validas = [];
  for (const regra of lista) {
    const antes = erros.length;
    conferirIdent(ARQUIVO_AUDIT, regra?.id, erros);
    if (!String(regra?.motivo ?? "").trim()) erros.push(`${ARQUIVO_AUDIT}: ${regra?.id} sem justificativa (motivo).`);
    conferirData(ARQUIVO_AUDIT, regra?.id, regra?.validade, erros);
    if (erros.length === antes) validas.push(regra.id);
  }
  return validas;
}

function conferirTrivy(erros) {
  if (!existsSync(ARQUIVO_TRIVY)) return;
  let anterior = "";
  for (const bruta of readFileSync(ARQUIVO_TRIVY, "utf8").split(/\r?\n/)) {
    const linha = bruta.trim();
    if (!linha) { anterior = ""; continue; }
    if (linha.startsWith("#")) { anterior = linha.replace(/^#+/, "").trim(); continue; }
    const [ident, ...resto] = linha.split(/\s+/);
    conferirIdent(ARQUIVO_TRIVY, ident, erros);
    if (!anterior) erros.push(`${ARQUIVO_TRIVY}: ${ident} sem justificativa (comentário na linha de cima).`);
    conferirData(ARQUIVO_TRIVY, ident, resto.find(p => p.startsWith("exp:"))?.slice(4), erros);
    anterior = "";
  }
}

function excecoes() {
  const erros = [];
  lerExcecoesAudit(erros);
  conferirTrivy(erros);
  for (const erro of erros) console.log(`::error::${erro}`);
  if (erros.length) return 1;
  console.log(`Exceções de vulnerabilidade: todas com justificativa e validade de até ${PRAZO_MAXIMO} dias.`);
  return 0;
}

function audit(caminho) {
  let dados;
  try {
    dados = JSON.parse(readFileSync(caminho, "utf8"));
  } catch (erro) {
    console.log(`::error::Não consegui ler a saída do npm audit (${erro.message}).`);
    return 1;
  }
  if (dados.error || !dados.vulnerabilities) {
    console.log(`::error::O npm audit não rodou: ${dados.error?.summary ?? "saída sem a lista de vulnerabilidades"}.`);
    return 1;
  }
  const erros = [];
  // Exceção vencida, sem justificativa ou longa demais não libera nada (o comando excecoes aponta o erro).
  const validas = new Set(lerExcecoesAudit(erros));
  const vistos = new Set();
  const bloqueantes = [];
  for (const [pacote, item] of Object.entries(dados.vulnerabilities)) {
    for (const aviso of item.via ?? []) {
      if (typeof aviso !== "object" || !BLOQUEIA.has(aviso.severity)) continue;
      const ident = String(aviso.url ?? "").split("/").pop() || String(aviso.source);
      const chave = `${pacote} ${ident}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const linha = `${pacote} (${item.range}): ${ident} ${aviso.severity} — ${aviso.title}`;
      if (validas.has(ident)) console.log(`Exceção aplicada: ${linha}`);
      else bloqueantes.push(linha);
    }
  }
  for (const linha of bloqueantes) console.log(`::error::Vulnerabilidade high/critical nas dependências de produção: ${linha}`);
  if (bloqueantes.length) {
    console.log(`npm audit: ${bloqueantes.length} bloqueante(s). Atualize a dependência ou registre a exceção em ${ARQUIVO_AUDIT}.`);
    return 1;
  }
  console.log("npm audit: nenhuma vulnerabilidade high/critical sem exceção nas dependências de produção.");
  return 0;
}

const [comando, ...args] = process.argv.slice(2);
let saida = 2;
if (comando === "audit" && args.length === 1) saida = audit(args[0]);
else if (comando === "excecoes" && args.length === 0) saida = excecoes();
else console.error("Uso: node scripts/vulnerabilidades.mjs audit <saida.json> | excecoes");
process.exitCode = saida;
