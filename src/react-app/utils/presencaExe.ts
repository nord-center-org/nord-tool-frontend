/**
 * Sinal de presença do NordTool para Windows (SPEC-40 E013, parte 1): com a pessoa logada no Exe, manda um sinal a
 * cada minuto para o painel Meu computador (E014) e para o app Android saber qual computador está aberto.
 * Fica no lado da tela, sem comando nativo novo: o id e o nome do computador moram no armazenamento local do Exe, e
 * a versão vem do próprio Tauri.
 */
import type { Invocar } from "./appExe";

export const CHAVE_APARELHO = "nordtool.exe.aparelho";
export const CHAVE_NOME = "nordtool.exe.nome";
export const NOME_PADRAO = "Computador com Windows";
export const INTERVALO_MS = 60_000;

const ID_VALIDO = /^[A-Za-z0-9-]{8,64}$/;
const VERSAO_VALIDA = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;

export interface Presenca {
  cdAparelho: string;
  nmAparelho: string;
  cdVersao: string;
  cdPlataforma: "exe";
}

type Guardado = Pick<Storage, "getItem" | "setItem">;

/** O mesmo id em todo sinal deste computador; criado no primeiro uso. */
export function idDoAparelho(guardado: Guardado | undefined, novoId: () => string = () => crypto.randomUUID()): string {
  const atual = guardado?.getItem(CHAVE_APARELHO) ?? null;
  if (atual && ID_VALIDO.test(atual)) return atual;
  const id = novoId();
  try { guardado?.setItem(CHAVE_APARELHO, id); } catch { /* sem armazenamento: um id novo a cada abertura */ }
  return id;
}

/** O nome que a pessoa deu a este computador, ou o padrão. */
export function nomeDoComputador(guardado: Guardado | undefined): string {
  const nome = (guardado?.getItem(CHAVE_NOME) ?? "").trim();
  return nome ? nome.slice(0, 60) : NOME_PADRAO;
}

/** Grava o nome (1 a 60 caracteres); devolve o nome que ficou. */
export function gravarNomeDoComputador(guardado: Guardado | undefined, nome: string): string {
  const limpo = nome.trim().slice(0, 60);
  if (limpo) {
    try { guardado?.setItem(CHAVE_NOME, limpo); } catch { /* fica o nome anterior */ }
  }
  return nomeDoComputador(guardado);
}

/** A versão do Exe (tauri.conf.json), pelo comando de app que o Tauri já libera em core:default. */
export async function versaoDoExe(invocar: Invocar): Promise<string> {
  try {
    const v = await invocar("plugin:app|version");
    return typeof v === "string" && VERSAO_VALIDA.test(v) ? v : "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export async function montarPresenca(invocar: Invocar, guardado: Guardado | undefined): Promise<Presenca> {
  return {
    cdAparelho: idDoAparelho(guardado),
    nmAparelho: nomeDoComputador(guardado),
    cdVersao: await versaoDoExe(invocar),
    cdPlataforma: "exe",
  };
}

/** Comandos que o celular ou o site podem pedir ao Exe (lista fechada, igual à do backend) e o comando nativo de cada um. */
export const COMANDOS_EXE: Record<string, string> = { MOSTRAR_NORDTOOL: "companheiro_mostrar" };

/** Roda os comandos que vieram na resposta do sinal; ignora o que não está na lista e segue se um falhar. */
export async function executarComandos(invocar: Invocar, resposta: unknown): Promise<string[]> {
  const pedidos = (resposta as { cdComandos?: unknown } | null)?.cdComandos;
  if (!Array.isArray(pedidos)) return [];
  const feitos: string[] = [];
  for (const c of new Set(pedidos.filter((x): x is string => typeof x === "string"))) {
    const nativo = COMANDOS_EXE[c];
    if (!nativo) continue;
    try { await invocar(nativo); feitos.push(c); } catch { /* permissão desligada nas Configurações ou falha: fica no registro do Exe */ }
  }
  return feitos;
}

/**
 * Manda o sinal agora e a cada minuto até a função devolvida ser chamada. Falha de rede só espera o próximo sinal;
 * `enviar` recebe a presença montada de novo a cada vez, para um nome trocado aparecer no sinal seguinte.
 */
export function iniciarPresenca(
  invocar: Invocar,
  guardado: Guardado | undefined,
  enviar: (p: Presenca) => Promise<unknown>,
  relogio: { setInterval: typeof setInterval; clearInterval: typeof clearInterval } = globalThis,
): () => void {
  let parado = false;
  const sinal = async () => {
    if (parado) return;
    try {
      await executarComandos(invocar, await enviar(await montarPresenca(invocar, guardado)));
    } catch { /* sem rede: tenta no próximo minuto */ }
  };
  void sinal();
  const id = relogio.setInterval(() => { void sinal(); }, INTERVALO_MS);
  return () => { parado = true; relogio.clearInterval(id); };
}
