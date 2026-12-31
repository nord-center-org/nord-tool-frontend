// Contrato comum dos motores externos (SPEC-40 E011), versão 1.
//
// Motor é um programa separado que o NordTool roda para uma tarefa pesada ou de licença incompatível (GPL e AGPL
// só entram assim, E009). O contrato vale para todo motor e para qualquer anfitrião (o exe em Rust, este executor em
// Node nos testes):
//
// Manifesto (motor.json, ao lado do executável)
//   id, nome, versao, licenca (SPDX), fonte (https da fonte oficial), sha256 (do executável, conferido antes de rodar),
//   executavel (caminho relativo, sem ".."), permissoes (da lista fechada da E002), tempoMaximoSeg (1 a 86400).
//
// Processo separado e pasta temporária
//   O anfitrião cria uma pasta temporária só da tarefa, roda o executável com ela como pasta atual e em
//   NORDTOOL_TEMP, passa --nordtool-contrato 1 e apaga a pasta no fim, com sucesso, erro ou cancelamento.
//
// Entrada (stdin, uma linha JSON)       {"tipo":"tarefa","id":"...","entrada":{...}}
// Cancelar (stdin, a qualquer momento) {"tipo":"cancelar"}; o motor tem PRAZO_CANCELAR_MS para sair, senão é morto.
// Saída (stdout, uma linha JSON por evento; nada além disso):
//   {"tipo":"progresso","porcentagem":0-100,"mensagem"?}
//   {"tipo":"aviso","mensagem"}
//   {"tipo":"resultado","saida":{...}}                      último evento de um sucesso, com código de saída 0
//   {"tipo":"erro","codigo":CODIGOS_ERRO,"mensagem"}        último evento de uma falha
// stderr é só registro, nunca mostrado como erro.
//
// Falha de contrato (o anfitrião encerra o motor e devolve o erro CONTRATO): linha que não é JSON ou evento
// desconhecido no stdout, progresso fora de 0-100 ou voltando, evento depois do resultado ou do erro, saída 0 sem
// resultado, mais de MAX_LINHA_BYTES numa linha.
export const VERSAO_CONTRATO = 1;
export const PRAZO_CANCELAR_MS = 5000;
export const MAX_LINHA_BYTES = 1024 * 1024;
export const CODIGOS_ERRO = ["ENTRADA_INVALIDA", "SEM_PERMISSAO", "FALHA_INTERNA", "CANCELADO", "TEMPO_ESGOTADO", "CONTRATO"];
export const PERMISSOES = [
  "arq.ler", "arq.escrever", "arq.lixeira", "nuvem", "rede", "rede.local", "cofre", "tela", "midia", "clip", "entrada",
  "atalho", "janelas", "processos", "sistema.ler", "sistema.alterar", "admin", "motor", "usb", "navegador",
  "android.notificacao", "android.acessibilidade", "android.sobrepor", "android.servico",
];

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SHA256 = /^[a-f0-9]{64}$/;

/** Lista de problemas do manifesto; vazia quando ele vale. */
export function validarManifesto(m) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return ["manifesto não é um objeto"];
  const erros = [];
  const texto = (campo, max = 200) => {
    if (typeof m[campo] !== "string" || !m[campo].trim() || m[campo].length > max) erros.push(`${campo} ausente ou inválido`);
  };
  if (typeof m.id !== "string" || !ID.test(m.id) || m.id.length > 64) erros.push("id deve ser minúsculo, com hífens");
  texto("nome");
  texto("versao", 64);
  texto("licenca", 200);
  if (typeof m.fonte !== "string" || !/^https:\/\/[^\s/]+\/\S*$/.test(m.fonte)) erros.push("fonte deve ser o https da fonte oficial");
  if (typeof m.sha256 !== "string" || !SHA256.test(m.sha256)) erros.push("sha256 deve ter 64 caracteres hexadecimais minúsculos");
  const exe = m.executavel;
  if (typeof exe !== "string" || !exe || /^([a-zA-Z]:|[\\/])/.test(exe) || exe.split(/[\\/]/).some(p => p === ".." || p === ""))
    erros.push("executavel deve ser caminho relativo, sem \"..\"");
  if (!Array.isArray(m.permissoes) || m.permissoes.some(p => !PERMISSOES.includes(p)) || new Set(m.permissoes).size !== m.permissoes.length)
    erros.push("permissoes deve ser lista sem repetição da lista fechada da E002");
  if (!Number.isInteger(m.tempoMaximoSeg) || m.tempoMaximoSeg < 1 || m.tempoMaximoSeg > 86400) erros.push("tempoMaximoSeg deve ser inteiro de 1 a 86400");
  return erros;
}

/** Lê uma linha do stdout do motor. Devolve { evento } ou { falha } com o motivo. */
export function lerEvento(linha) {
  if (Buffer.byteLength(linha) > MAX_LINHA_BYTES) return { falha: "linha maior que o limite" };
  let e;
  try { e = JSON.parse(linha); } catch { return { falha: "linha que não é JSON no stdout" }; }
  if (!e || typeof e !== "object" || Array.isArray(e)) return { falha: "evento que não é objeto" };
  const mensagemOk = v => v === undefined || (typeof v === "string" && v.length <= 2000);
  switch (e.tipo) {
    case "progresso":
      if (typeof e.porcentagem !== "number" || !(e.porcentagem >= 0 && e.porcentagem <= 100) || !mensagemOk(e.mensagem)) return { falha: "progresso inválido" };
      return { evento: { tipo: "progresso", porcentagem: e.porcentagem, ...(e.mensagem ? { mensagem: e.mensagem } : {}) } };
    case "aviso":
      if (typeof e.mensagem !== "string" || !mensagemOk(e.mensagem)) return { falha: "aviso sem mensagem" };
      return { evento: { tipo: "aviso", mensagem: e.mensagem } };
    case "resultado":
      if (!e.saida || typeof e.saida !== "object") return { falha: "resultado sem saida" };
      return { evento: { tipo: "resultado", saida: e.saida } };
    case "erro":
      if (!CODIGOS_ERRO.includes(e.codigo) || e.codigo === "CONTRATO" || typeof e.mensagem !== "string" || !mensagemOk(e.mensagem)) return { falha: "erro com código ou mensagem inválidos" };
      return { evento: { tipo: "erro", codigo: e.codigo, mensagem: e.mensagem } };
    default:
      return { falha: `evento desconhecido (${String(e.tipo).slice(0, 40)})` };
  }
}
