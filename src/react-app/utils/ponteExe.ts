/**
 * Configurações → NordTool para Windows → Permissões e registro (SPEC-40 E007). Os comandos ponte_* ficam em
 * src-tauri/src/bandeja.rs e a regra em src-tauri/src/ponte.rs; aqui só a leitura e os textos da tela.
 */
import type { Invocar } from "./appExe";
import { EXPLORADOR_ESCRITA_DISPONIVEL } from "./explorador.ts";

export interface PermissaoExe { modulo: string; nome: string; etapa: string; permissao: string; ligada: boolean }
export interface EntradaRegistro { id: number; quando: number; modulo: string; permissao: string; resumo: string; desfazer: { tipo: string } | null; desfeita: boolean }

/** O que cada permissão da E002 libera, em português simples (embalagem-e-permissoes.md). */
const NOMES: Record<string, string> = {
  "arq.ler": "Ler arquivos e pastas", "arq.escrever": "Criar e alterar arquivos", "arq.lixeira": "Mandar para a lixeira",
  nuvem: "Falar com o NordTool", rede: "Acessar a internet", "rede.local": "Rede local", cofre: "Cofre do Windows",
  tela: "Capturar a tela", midia: "Câmera e microfone", clip: "Área de transferência", entrada: "Simular mouse e teclado",
  atalho: "Atalho global", janelas: "Posicionar janelas", processos: "Abrir e encerrar programas",
  "sistema.ler": "Ler o sistema", "sistema.alterar": "Mudar configurações do Windows", admin: "Ações de administrador",
  motor: "Rodar motores externos", usb: "Pendrive e aparelhos USB", navegador: "Guardar dados no navegador",
};

export const nomeDaPermissao = (p: string) => NOMES[p] ?? p;

const lista = <T,>(v: unknown, ok: (x: Record<string, unknown>) => boolean): T[] =>
  Array.isArray(v) ? (v.filter(x => x && typeof x === "object" && ok(x as Record<string, unknown>)) as T[]) : [];

export function lerPermissoes(v: unknown): PermissaoExe[] {
  return lista<PermissaoExe>(v, x => typeof x.modulo === "string" && typeof x.permissao === "string" && typeof x.ligada === "boolean");
}

export function lerRegistro(v: unknown): EntradaRegistro[] {
  return lista<EntradaRegistro>(v, x => typeof x.id === "number" && typeof x.quando === "number" && typeof x.resumo === "string");
}

/** Agrupa as permissões por módulo, na ordem em que vieram. */
export function porModulo(ps: PermissaoExe[]): { modulo: string; nome: string; etapa: string; permissoes: PermissaoExe[] }[] {
  const grupos = new Map<string, { modulo: string; nome: string; etapa: string; permissoes: PermissaoExe[] }>();
  for (const p of ps) {
    const g = grupos.get(p.modulo) ?? { modulo: p.modulo, nome: p.nome, etapa: p.etapa, permissoes: [] };
    g.permissoes.push(p);
    grupos.set(p.modulo, g);
  }
  return [...grupos.values()];
}

/** "31/12 14:05", no horário de Brasília. */
export function quandoFoi(segundos: number): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    .format(new Date(segundos * 1000)).replace(",", "");
}

export const podeDesfazer = (e: EntradaRegistro) => !!e.desfazer && !e.desfeita
  && (EXPLORADOR_ESCRITA_DISPONIVEL || (e.desfazer.tipo === "atalho" || e.desfazer.tipo === "inicio"));

export async function buscarPonte(invocar: Invocar): Promise<{ permissoes: PermissaoExe[]; registro: EntradaRegistro[] }> {
  const [p, r] = await Promise.all([invocar("ponte_permissoes"), invocar("ponte_registro")]);
  return { permissoes: lerPermissoes(p), registro: lerRegistro(r) };
}
