// Executor de referência do contrato dos motores (SPEC-40 E011), em Node. O exe faz o mesmo em Rust; este serve aos
// testes de contrato e de falha, que todo motor novo tem de passar (node scripts/motores/executar.mjs <motor.json>).
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { lerEvento, PRAZO_CANCELAR_MS, validarManifesto, VERSAO_CONTRATO } from "./contrato.mjs";

/** Confere manifesto e hash; devolve o caminho absoluto do executável. */
export async function prepararMotor(caminhoManifesto) {
  const manifesto = JSON.parse(await readFile(caminhoManifesto, "utf8"));
  const erros = validarManifesto(manifesto);
  if (erros.length) throw new Error(`manifesto inválido: ${erros.join("; ")}`);
  const pasta = resolve(dirname(caminhoManifesto));
  const executavel = resolve(pasta, manifesto.executavel);
  if (!executavel.startsWith(pasta + sep)) throw new Error("executável fora da pasta do motor");
  const hash = createHash("sha256").update(await readFile(executavel)).digest("hex");
  if (hash !== manifesto.sha256) throw new Error("sha256 do executável não confere com o manifesto");
  return { manifesto, executavel };
}

/**
 * Roda uma tarefa. `comando` e `argumentos` iniciam o executável (ex.: node motor.mjs nos testes).
 * Resolve sempre com { ok, saida | erro: { codigo, mensagem }, eventos } e apaga a pasta temporária.
 */
export async function executarMotor({ comando, argumentos = [], entrada, tempoMaximoMs, sinal, aoEvento = () => {}, prazoCancelarMs = PRAZO_CANCELAR_MS }) {
  const pastaTemp = await mkdtemp(join(tmpdir(), "nordtool-motor-"));
  const eventos = [];
  let final = null;
  let ultimoProgresso = -1;
  const filho = spawn(comando, [...argumentos, "--nordtool-contrato", String(VERSAO_CONTRATO)], {
    cwd: pastaTemp, env: { PATH: process.env.PATH ?? "", NORDTOOL_TEMP: pastaTemp }, stdio: ["pipe", "pipe", "pipe"], windowsHide: true,
  });
  let encerrar;
  const fim = new Promise(r => { encerrar = r; });
  const terminar = (resultado, matar = false) => {
    if (!final) final = resultado;
    if (matar) filho.kill("SIGKILL");
  };
  let prazoMorte = null;
  const pedirCancelamento = (codigo, mensagem) => {
    if (final) return;
    final = { ok: false, erro: { codigo, mensagem } };
    try { filho.stdin.write(JSON.stringify({ tipo: "cancelar" }) + "\n"); } catch { /* stdin já fechado */ }
    prazoMorte = setTimeout(() => filho.kill("SIGKILL"), prazoCancelarMs);
  };
  const relogio = setTimeout(() => pedirCancelamento("TEMPO_ESGOTADO", "o motor passou do tempo máximo"), tempoMaximoMs);
  const aoAbortar = () => pedirCancelamento("CANCELADO", "cancelado por quem pediu");
  if (sinal?.aborted) aoAbortar(); else sinal?.addEventListener("abort", aoAbortar, { once: true });

  let resto = "";
  filho.stdout.setEncoding("utf8");
  filho.stdout.on("data", parte => {
    resto += parte;
    let i;
    while ((i = resto.indexOf("\n")) >= 0) {
      const linha = resto.slice(0, i).replace(/\r$/, "");
      resto = resto.slice(i + 1);
      if (!linha.trim()) continue;
      const lido = lerEvento(linha);
      if (lido.falha) { terminar({ ok: false, erro: { codigo: "CONTRATO", mensagem: lido.falha } }, true); continue; }
      const e = lido.evento;
      if (eventos.some(x => x.tipo === "resultado" || x.tipo === "erro")) { terminar({ ok: false, erro: { codigo: "CONTRATO", mensagem: "evento depois do fim" } }, true); continue; }
      if (e.tipo === "progresso") {
        if (e.porcentagem < ultimoProgresso) { terminar({ ok: false, erro: { codigo: "CONTRATO", mensagem: "progresso voltando" } }, true); continue; }
        ultimoProgresso = e.porcentagem;
      }
      eventos.push(e);
      aoEvento(e);
    }
    if (Buffer.byteLength(resto) > 1024 * 1024) terminar({ ok: false, erro: { codigo: "CONTRATO", mensagem: "linha maior que o limite" } }, true);
  });
  filho.stderr.resume();
  filho.stdin.on("error", () => {});
  filho.on("error", erro => { terminar({ ok: false, erro: { codigo: "FALHA_INTERNA", mensagem: `não abriu: ${erro.message}` } }); encerrar(); });
  filho.on("close", codigoSaida => {
    if (!final) {
      const ultimo = eventos.at(-1);
      if (ultimo?.tipo === "erro") final = { ok: false, erro: { codigo: ultimo.codigo, mensagem: ultimo.mensagem } };
      else if (ultimo?.tipo === "resultado" && codigoSaida === 0) final = { ok: true, saida: ultimo.saida };
      else if (codigoSaida === 0) final = { ok: false, erro: { codigo: "CONTRATO", mensagem: "saiu com 0 sem resultado" } };
      else final = { ok: false, erro: { codigo: "FALHA_INTERNA", mensagem: `saiu com código ${codigoSaida}` } };
    }
    encerrar();
  });
  filho.stdin.write(JSON.stringify({ tipo: "tarefa", id: "t1", entrada }) + "\n");

  await fim;
  clearTimeout(relogio);
  clearTimeout(prazoMorte);
  sinal?.removeEventListener("abort", aoAbortar);
  await rm(pastaTemp, { recursive: true, force: true });
  return { ...final, eventos, pastaTemp };
}
